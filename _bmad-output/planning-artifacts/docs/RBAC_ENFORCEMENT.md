# RBAC Enforcement: Component-Level Guards (Edge Case #8)

**Status:** Required for MVP security  
**Risk Level:** High — Without component-level guards, spectators can access admin features

---

## Problem

**Edge Case #8:** Shared components (e.g., `StandingsTable`) are used by all 3 roles (creator, admin, spectator), but components don't enforce role checks. Security relies on parent component to disable buttons.

**Risk Scenario:**
```typescript
// src/components/features/standings/StandingsTable.tsx
export function StandingsTable({ standings, tournamentId }) {
  return (
    <table>
      <button onClick={() => exportStandings()}>Export</button>  // ❌ No role check
      <button onClick={() => finalizeStandings()}>Finalize</button>  // ❌ No role check
    </table>
  );
}

// Parent assumes buttons are hidden, but component doesn't enforce it
// If parent is misconfigured, spectator can click and call APIs
```

**Attack Vector:**
1. Spectator at `/spectator/[tournamentId]` renders StandingsTable
2. Parent forgets to wrap buttons in role guard
3. Spectator clicks "Finalize" button
4. tRPC call succeeds because... server also didn't check role? **Or fails, but still wasted attempt**

---

## Solution

### Principle: Component-Level + Server-Level Defense-in-Depth

1. **Components** enforce role-aware UI rendering (buttons hidden/disabled)
2. **tRPC procedures** validate role on server (catch mistakes)
3. **Middleware** logs unauthorized attempts (audit trail)

### Part 1: Component-Level RBAC

**Pattern:** Use `useAuth()` hook to get current user role, render conditionally.

```typescript
// src/hooks/useAuth.ts
export function useAuth() {
  const session = useSession();
  const { data: user } = useQuery({
    queryKey: ['auth/me'],
    queryFn: async () => await trpc.user.getMe.query()
  });
  
  return {
    session,
    user,
    roles: user?.roles || [],
    hasRole: (role: string) => user?.roles?.includes(role) || false
  };
}

// src/lib/utils/rbac.ts
export const RBAC = {
  CREATOR: 'creator',
  ADMIN: 'admin',
  SPECTATOR: 'spectator'
};

export function canExportStandings(roles: string[]): boolean {
  return roles.includes(RBAC.CREATOR) || roles.includes(RBAC.ADMIN);
}

export function canFinalizeResults(roles: string[]): boolean {
  return roles.includes(RBAC.ADMIN);
}

export function canSubmitResults(roles: string[]): boolean {
  return roles.includes(RBAC.ADMIN);
}
```

**Shared Component with RBAC Guards:**

```typescript
// src/components/features/standings/StandingsTable.tsx
import { useAuth } from '@/hooks/useAuth';
import { RBAC, canExportStandings, canFinalizeResults } from '@/lib/utils/rbac';

interface StandingsTableProps {
  standings: Standing[];
  tournamentId: string;
  showActions?: boolean;  // Default: true
}

export function StandingsTable({
  standings,
  tournamentId,
  showActions = true
}: StandingsTableProps) {
  const { hasRole, roles } = useAuth();
  
  const [isExporting, setIsExporting] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const exportMutation = trpc.standings.export.useMutation();
  const finalizeMutation = trpc.standings.finalize.useMutation();
  
  const handleExport = async () => {
    if (!canExportStandings(roles)) {
      console.warn('[RBAC] Unauthorized: export attempt by non-creator/admin');
      return;  // Silent fail (shouldn't happen with component guard)
    }
    
    setIsExporting(true);
    try {
      const file = await exportMutation.mutateAsync({ tournamentId });
      downloadFile(file, `standings-${tournamentId}.csv`);
    } finally {
      setIsExporting(false);
    }
  };
  
  const handleFinalize = async () => {
    if (!canFinalizeResults(roles)) {
      console.warn('[RBAC] Unauthorized: finalize attempt by non-admin');
      return;
    }
    
    setIsFinalizing(true);
    try {
      await finalizeMutation.mutateAsync({ tournamentId });
      // Broadcast event
      emit('STANDINGS_FINALIZED', { tournamentId });
    } finally {
      setIsFinalizing(false);
    }
  };
  
  return (
    <div className="standings-wrapper">
      {/* Table */}
      <table className="standings-table">
        <thead>
          <tr>
            <th>Position</th>
            <th>Team</th>
            <th>Points</th>
            <th>Played</th>
            <th>Wins</th>
            <th>Draws</th>
            <th>Losses</th>
            <th>GF</th>
            <th>GA</th>
            <th>GD</th>
          </tr>
        </thead>
        <tbody>
          {standings.map(standing => (
            <tr key={standing.teamId}>
              <td>{standing.position}</td>
              <td>{standing.teamName}</td>
              <td className="font-bold">{standing.points}</td>
              <td>{standing.matchesPlayed}</td>
              <td>{standing.wins}</td>
              <td>{standing.draws}</td>
              <td>{standing.losses}</td>
              <td>{standing.goalsFor}</td>
              <td>{standing.goalsAgainst}</td>
              <td>{standing.goalDifference}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Actions: Only render for authorized roles */}
      {showActions && (
        <div className="standings-actions">
          {/* Creator/Admin: Export */}
          {canExportStandings(roles) && (
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="btn btn-secondary"
            >
              {isExporting ? 'Exporting...' : '📥 Export as CSV'}
            </button>
          )}
          
          {/* Admin only: Finalize */}
          {canFinalizeResults(roles) && (
            <button
              onClick={handleFinalize}
              disabled={isFinalizing}
              className="btn btn-primary"
            >
              {isFinalizing ? 'Finalizing...' : '✅ Finalize Standings'}
            </button>
          )}
          
          {/* Spectator: Read-only, no actions */}
          {!canExportStandings(roles) && !canFinalizeResults(roles) && (
            <p className="text-gray-500 text-sm">Read-only view</p>
          )}
        </div>
      )}
    </div>
  );
}
```

---

### Part 2: Server-Level RBAC (Defense-in-Depth)

Even with component guards, tRPC procedures must validate role.

```typescript
// src/server/api/routers/standings.ts
import { protectedProcedure } from './procedures';

export const exportStandings = protectedProcedure
  .input(z.object({ tournamentId: z.string() }))
  .mutation(async ({ input, ctx }) => {
    // 1. Get tournament
    const tournament = await db.tournament.findUnique({
      where: { id: input.tournamentId },
      select: { id: true, createdBy: true }
    });
    
    if (!tournament) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Tournament not found' });
    }
    
    // 2. CRITICAL: Check role (export allowed for creator or admin)
    const user = await db.user.findUnique({
      where: { id: ctx.session.user.id },
      select: { roles: true }
    });
    
    const isAuthorized = user.roles.includes('creator') || user.roles.includes('admin');
    
    if (!isAuthorized) {
      // Log unauthorized attempt
      await logAudit({
        entityType: 'standings_export',
        entityId: input.tournamentId,
        action: 'UNAUTHORIZED_ATTEMPT',
        changedBy: ctx.session.user.id,
        reason: `User role ${user.roles} attempted export`
      });
      
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'You do not have permission to export standings'
      });
    }
    
    // 3. Generate CSV
    const standings = await db.standing.findMany({
      where: { tournamentId: input.tournamentId },
      orderBy: { position: 'asc' }
    });
    
    const csv = standingsToCSV(standings);
    
    return { filename: `standings-${tournament.id}.csv`, data: csv };
  });

export const finalizeStandings = protectedProcedure
  .input(z.object({ tournamentId: z.string() }))
  .mutation(async ({ input, ctx }) => {
    // 1. Get tournament
    const tournament = await db.tournament.findUnique({
      where: { id: input.tournamentId }
    });
    
    if (!tournament) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Tournament not found' });
    }
    
    // 2. CRITICAL: Check role (finalize only for admin)
    const user = await db.user.findUnique({
      where: { id: ctx.session.user.id },
      select: { roles: true }
    });
    
    if (!user.roles.includes('admin')) {
      // Log unauthorized attempt
      await logAudit({
        entityType: 'standings_finalize',
        entityId: input.tournamentId,
        action: 'UNAUTHORIZED_ATTEMPT',
        changedBy: ctx.session.user.id,
        reason: `User role ${user.roles} attempted finalize`
      });
      
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Only admins can finalize standings'
      });
    }
    
    // 3. Finalize
    const updated = await db.tournament.update({
      where: { id: input.tournamentId },
      data: { state: 'COMPLETED', completed_at: new Date() }
    });
    
    return updated;
  });
```

---

### Part 3: Route-Level RBAC (Layout Guards)

Routes themselves should also enforce role-based access.

```typescript
// src/app/(creator)/tournaments/[id]/page.tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/server/auth';

export default async function CreatorTournamentPage({ params }) {
  const session = await getSession();
  
  // Redirect if not authenticated
  if (!session) {
    redirect('/auth/login');
  }
  
  // Redirect if not a creator
  if (!session.user.roles.includes('creator')) {
    redirect('/');
  }
  
  // Render page
  return <TournamentEditForm tournamentId={params.id} />;
}

// src/app/(admin)/results/submit/page.tsx
export default async function AdminResultsPage() {
  const session = await getSession();
  
  if (!session || !session.user.roles.includes('admin')) {
    redirect('/');
  }
  
  return <ResultSubmissionForm />;
}
```

---

## Testing

### Unit Test: RBAC Utils

```typescript
// __tests__/unit/lib/rbac.test.ts
import { canExportStandings, canFinalizeResults } from '@/lib/utils/rbac';

describe('RBAC Utils', () => {
  it('should allow creator to export', () => {
    expect(canExportStandings(['creator'])).toBe(true);
  });
  
  it('should allow admin to export and finalize', () => {
    expect(canExportStandings(['admin'])).toBe(true);
    expect(canFinalizeResults(['admin'])).toBe(true);
  });
  
  it('should deny spectator from export and finalize', () => {
    expect(canExportStandings(['spectator'])).toBe(false);
    expect(canFinalizeResults(['spectator'])).toBe(false);
  });
});
```

### Integration Test: Server Enforces Role

```typescript
// __tests__/integration/rbac.test.ts
describe('RBAC Server Enforcement', () => {
  it('should reject spectator export attempt', async () => {
    const spectator = await createTestUser('spectator');
    const tournament = await createTestTournament();
    
    await expect(
      exportStandings({ tournamentId: tournament.id }, spectator)
    ).rejects.toThrow('You do not have permission');
  });
  
  it('should allow admin export attempt', async () => {
    const admin = await createTestUser('admin');
    const tournament = await createTestTournament();
    
    const result = await exportStandings({ tournamentId: tournament.id }, admin);
    expect(result.data).toBeDefined();
  });
  
  it('should log unauthorized attempts in audit trail', async () => {
    const spectator = await createTestUser('spectator');
    const tournament = await createTestTournament();
    
    try {
      await exportStandings({ tournamentId: tournament.id }, spectator);
    } catch {
      // Expected to fail
    }
    
    const auditEntry = await db.auditLog.findFirst({
      where: {
        entityId: tournament.id,
        action: 'UNAUTHORIZED_ATTEMPT'
      }
    });
    
    expect(auditEntry).toBeDefined();
    expect(auditEntry.changedBy).toBe(spectator.id);
  });
});
```

### E2E Test: Component + Server Together

```typescript
// __tests__/e2e/rbac.test.ts
describe('RBAC End-to-End', () => {
  it('spectator should not see export button in UI', async () => {
    const page = await spectatorBrowser.navigateTo(`/spectator/${tournamentId}`);
    
    const exportButton = page.locator('button:has-text("Export")');
    await expect(exportButton).not.toBeVisible();
  });
  
  it('admin should see export button and be able to click', async () => {
    const page = await adminBrowser.navigateTo(`/admin/${tournamentId}`);
    
    const exportButton = page.locator('button:has-text("Export")');
    await expect(exportButton).toBeVisible();
    
    await exportButton.click();
    // Verify export dialog appears
  });
  
  it('spectator who hacks UI to click export should be rejected by server', async () => {
    const page = await spectatorBrowser.navigateTo(`/spectator/${tournamentId}`);
    
    // Hack: directly call tRPC endpoint
    const response = await page.evaluate(() => {
      return fetch('/api/trpc/standings.export', {
        method: 'POST',
        body: JSON.stringify({ tournamentId })
      });
    });
    
    expect(response.status).toBe(403);  // Forbidden
  });
});
```

---

## Rollout Checklist

- [ ] Create `src/lib/utils/rbac.ts` with role checkers
- [ ] Create `src/hooks/useAuth.ts` hook
- [ ] Add role checks to all shared components
- [ ] Add role validation to all tRPC procedures
- [ ] Add route-level redirects for unauthorized access
- [ ] Add audit logging for unauthorized attempts
- [ ] Unit tests for RBAC utils
- [ ] Integration tests for server enforcement
- [ ] E2E tests for UI + server together
- [ ] Security review before MVP launch

---

## Summary

**RBAC is now enforced at three layers:**
1. ✅ **Component-level:** Buttons hidden/disabled based on role
2. ✅ **Server-level:** tRPC validates role and returns 403 if unauthorized
3. ✅ **Route-level:** Layout groups redirect unauthorized users
4. ✅ **Audit-level:** Unauthorized attempts are logged

This defense-in-depth approach ensures that even if one layer is misconfigured, unauthorized users cannot access features or data.
