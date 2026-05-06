# Feature Ownership Matrix (ADR-1)

**Purpose:** Clarify which features are owned by multiple roles and where code lives  
**Scope:** Tournament management features that span creator + admin + spectator  
**Rationale:** Multi-role features can cause code duplication or unclear responsibility. This matrix prevents "orphaned" features and ensures single implementation with multiple entry points.

---

## Pattern: Single Implementation, Multiple Access Paths

**Principle:**
- Feature logic lives in ONE place (e.g., `components/features/schedule/`)
- Access from multiple routes: `(creator)/...` → ScheduleEditor, `(admin)/...` → ScheduleEditor
- RBAC guards in components determine what each role can do
- Server-side validation enforces rules (role checking is defense-in-depth)

---

## Feature Ownership Map

| Feature | Epic | FRs | Creator | Admin | Spectator | Code Location | Primary Owner |
|---------|------|-----|---------|-------|-----------|---------------|---------------|
| **View Tournament** | Spectator Browse | 59-65 | ✅ Read | ✅ Read | ✅ Read | `(spectator)/tournaments/[id]` | Public |
| **Create Tournament** | Basic Creation | 21-29 | ✅ Create | ❌ | ❌ | `(creator)/tournaments/new` | Creator |
| **Edit Tournament** | Basic Creation | 21-29 | ✅ Edit | ✅ Edit | ❌ | `components/forms/TournamentEditForm` | Creator + Admin |
| **Add Teams** | Team Management | 6-8 | ✅ Add/Edit | ✅ Add/Edit | ❌ | `components/teams/TeamManagement` | Creator + Admin |
| **Manage Schedule** | Calendar/Schedule | 19-20 | ✅ Edit | ✅ Edit | ✅ View | `components/schedule/ScheduleEditor` | Creator + Admin |
| **Submit Match Results** | Match Management | 13-18 | ❌ | ✅ Submit | ❌ | `(admin)/results/submit` | Admin |
| **View Standings** | Standings | 36-40 | ✅ View/Export | ✅ View/Export | ✅ View | `components/standings/StandingsTable` | All Roles |
| **Configure Tiebreaker** | Tiebreaker | 41-45 | ✅ Configure | ❌ View | ❌ View | `components/standings/TiebreakerConfig` | Creator |
| **View Brackets** | Brackets | 30-35 | ✅ View/Edit | ✅ View/Edit | ✅ View | `components/brackets/BracketVisualization` | Creator + Admin |
| **Creator Dashboard** | Creator Dashboard | 46-52 | ✅ View Own | ❌ | ❌ | `(creator)/dashboard` | Creator |
| **Admin Dashboard** | Admin Dashboard | 53-58 | ❌ | ✅ View All | ❌ | `(admin)/dashboard` | Admin |
| **Share Tournament** | Share URLs/QR | 74-77 | ✅ Generate | ✅ Generate | ❌ | `components/share/ShareDialog` | Creator + Admin |
| **Manage Sponsors** | Sponsorship | 89-99 | ✅ Manage | ✅ Manage | ❌ | `components/sponsors/SponsorManager` | Creator + Admin |

---

## Multi-Role Feature Implementation Pattern

### Feature: Schedule Management (FR 19-20)

**Owned by:** Creator + Admin  
**Location:** `components/schedule/ScheduleEditor.tsx`

**Access Points:**
```
(creator)/tournaments/[id]/schedule → ScheduleEditor (full access)
(admin)/schedule/[id] → ScheduleEditor (full access)
(spectator)/tournaments/[id]/schedule → ScheduleEditor (view-only)
```

**Implementation:**

```typescript
// components/schedule/ScheduleEditor.tsx
import { useAuth } from '@/hooks/useAuth';
import { RBAC, canEditSchedule } from '@/lib/utils/rbac';

export function ScheduleEditor({ tournamentId }) {
  const { hasRole, roles } = useAuth();
  const [schedule, setSchedule] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const canEdit = canEditSchedule(roles);
  
  const handleSaveSchedule = async (newSchedule) => {
    if (!canEdit) {
      throw new Error('Not authorized to edit schedule');
    }
    
    const updated = await trpc.schedule.update.mutate({
      tournamentId,
      schedule: newSchedule
    });
    
    setSchedule(updated);
  };
  
  return (
    <div className="schedule-editor">
      <div className="schedule-calendar">
        {/* View-only by default */}
        <Calendar schedule={schedule} />
      </div>
      
      {/* Edit controls only if authorized */}
      {canEdit && (
        <div className="edit-panel">
          <button onClick={() => setIsEditing(true)}>📝 Edit Schedule</button>
        </div>
      )}
      
      {isEditing && canEdit && (
        <ScheduleEditForm
          schedule={schedule}
          onSave={handleSaveSchedule}
          onCancel={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}
```

**Router Integration:**

```typescript
// src/server/api/routers/schedule.ts
export const updateSchedule = protectedProcedure
  .input(UpdateScheduleInput)
  .mutation(async ({ input, ctx }) => {
    // 1. Get tournament
    const tournament = await db.tournament.findUnique({
      where: { id: input.tournamentId },
      select: { createdBy: true, id: true }
    });
    
    // 2. Validate role (creator or admin)
    const user = await db.user.findUnique({
      where: { id: ctx.session.user.id },
      select: { roles: true }
    });
    
    const isAuthorized = user.roles.includes('creator') || user.roles.includes('admin');
    
    if (!isAuthorized) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Only creator or admin can edit schedule'
      });
    }
    
    // 3. Check edit lock (for concurrent edit safety)
    await checkEditLock(input.tournamentId, ctx.session.user.id);
    
    // 4. Update
    const updated = await db.tournament.update({
      where: { id: input.tournamentId },
      data: { schedule: input.schedule }
    });
    
    // 5. Emit event
    eventBus.emit({
      type: 'SCHEDULE_UPDATED',
      payload: updated
    });
    
    return updated;
  });
```

---

## Shared Component Ownership Rules

### Rule 1: Component vs. Route Responsibility

**Component (`components/features/...`):**
- Knows about RBAC via `useAuth()` hook
- Renders conditionally based on role
- Calls tRPC procedures

**Route (`(creator)/...` or `(admin)/...`):**
- Redirects unauthorized users at page level
- Passes `tournamentId` and other context to component
- May customize styling or layout per role

### Rule 2: Validation Layers

For multi-role features, validation happens at **all layers**:

```
Route Layer:    Redirect if wrong role
Component Layer: Hide/disable buttons based on role
Server Layer:   Validate role + business rules
Database Layer: Enforce constraints
```

### Rule 3: Audit Trail for Multi-Role Features

Multi-role features MUST log which user made changes:

```typescript
// Always include changedBy in audit logs
await logAudit({
  entityType: 'schedule',
  entityId: tournamentId,
  action: 'UPDATE',
  changedBy: ctx.session.user.id,  // WHO changed it
  changedByRole: ctx.session.user.roles,  // WHAT role
  beforeState: oldSchedule,
  afterState: newSchedule
});
```

---

## Ownership Responsibility Matrix

| Responsibility | Creator | Admin | Who's Accountable |
|---|---|---|---|
| Create tournament | ✅ Only | ❌ | Creator |
| Edit tournament details | ✅ | ✅ | Last editor (logged) |
| Add/remove teams | ✅ | ✅ | Last editor (logged) |
| Edit schedule | ✅ | ✅ | Last editor (logged) |
| Lock schedule (finalize groups) | ✅ | ✅ | Whoever locks it |
| Submit match results | ❌ | ✅ Only | Admin |
| Configure tiebreaker (before results) | ✅ | ❌ | Creator |
| Lock tiebreaker (when results start) | Automatic | N/A | System (middleware) |
| View standings | ✅ | ✅ | ✅ | All (read-only) |
| Export standings | ✅ | ✅ | ❌ | Last exporter (logged) |
| Share tournament | ✅ | ✅ | ❌ | Whoever shared |

**Key:** Only Creator can configure tiebreaker. Locking is automatic. Admin owns results submission.

---

## Potential Conflict Scenarios

### Scenario 1: Creator and Admin Edit Schedule Simultaneously

**Mitigation:** `CONCURRENT_EDIT_POLICY.md`
- Only one editor at a time
- Lock released after 30s inactivity
- Queued edits are rejected with clear message

### Scenario 2: Creator Changes Tournament Details While Admin Submits Results

**Mitigation:** Shared tournament state via WebSocket
- Admin gets notification: "Tournament details changed"
- Admin's result submission still works (results are match-level)
- Standings auto-recalculate if tournament config impacts scoring

### Scenario 3: Creator Configures Tiebreaker, Admin Starts Submitting Results

**Mitigation:** `TIEBREAKER_LOCK_VALIDATION.md`
- Creator can only configure BEFORE any results
- First result submission auto-locks tiebreaker
- Creator gets notification: "Tiebreaker locked due to first result"

---

## Testing Multi-Role Features

### Contract Test: Schedule Update Authorization

```typescript
describe('Schedule Management Authorization', () => {
  it('creator can update schedule', async () => {
    const creator = await createTestUser('creator');
    const tournament = await createTestTournament(creator.id);
    
    const result = await updateSchedule(
      { tournamentId: tournament.id, schedule: newSchedule },
      creator
    );
    
    expect(result.schedule).toEqual(newSchedule);
  });
  
  it('admin can update schedule', async () => {
    const admin = await createTestUser('admin');
    const tournament = await createTestTournament(OTHER_CREATOR.id);
    
    const result = await updateSchedule(
      { tournamentId: tournament.id, schedule: newSchedule },
      admin
    );
    
    expect(result.schedule).toEqual(newSchedule);
  });
  
  it('spectator cannot update schedule', async () => {
    const spectator = await createTestUser('spectator');
    const tournament = await createTestTournament(OTHER_CREATOR.id);
    
    await expect(updateSchedule(
      { tournamentId: tournament.id, schedule: newSchedule },
      spectator
    )).rejects.toThrow('Unauthorized');
  });
});
```

### E2E Test: Multi-Role Component Rendering

```typescript
describe('ScheduleEditor Component (Multi-Role)', () => {
  it('creator sees edit button', async () => {
    const page = await creatorBrowser.navigateTo(`/creator/tournaments/${id}/schedule`);
    
    const editButton = page.locator('button:has-text("Edit Schedule")');
    await expect(editButton).toBeVisible();
  });
  
  it('spectator does not see edit button', async () => {
    const page = await spectatorBrowser.navigateTo(`/spectator/tournaments/${id}/schedule`);
    
    const editButton = page.locator('button:has-text("Edit Schedule")');
    await expect(editButton).not.toBeVisible();
  });
});
```

---

## Summary

**Feature Ownership = Accountability:**
- Each feature is assigned an "owner" (creator, admin, or both)
- Multi-role features share a single component with role-aware RBAC
- Validation is enforced at component + server + database layers
- Changes are logged with authorship (who changed what when)
- Conflicts are mitigated through explicit policies (edit locks, auto-locks, notifications)

This approach prevents:
- ❌ Code duplication (one component, multiple access points)
- ❌ Unclear responsibility (each feature has a clear owner)
- ❌ Silent conflicts (edit locks, notifications, audit trails)
- ❌ Security bypasses (multi-layer validation)
