# Concurrent Edit Policy

**Status:** Required for MVP (Sally's UX Review Finding)  
**Risk Level:** High — Without this, race conditions will frustrate users

---

## Problem

Creator and Admin can edit the same tournament simultaneously (different routes but same entity):
- Creator at `/creator/tournaments/[id]` editing tournament details
- Admin at `/admin/schedule/[id]` changing match schedule
- Both trigger mutations to same Tournament record

**Without policy:** Last write wins. User A's changes are silently overwritten. No warning.

---

## Solution: Optimistic Locking with Edit Lock

### How It Works

**1. Edit Lock on Server**

When ANY mutation begins (tRPC procedure called):

```typescript
// src/server/middleware/auth.ts
export const checkEditLock = async (tournamentId: string, userId: string) => {
  const tournament = await db.tournament.findUnique({
    where: { id: tournamentId },
    select: { editing_by_user_id: true, editing_since: true }
  });
  
  if (tournament.editing_by_user_id && tournament.editing_by_user_id !== userId) {
    const elapsed = Date.now() - tournament.editing_since.getTime();
    if (elapsed < EDIT_LOCK_TTL) {
      throw new TRPCError({
        code: "CONFLICT",
        message: `Tournament is being edited by another user. Try again in ${EDIT_LOCK_TTL / 1000}s.`,
        cause: { editingByUserId: tournament.editing_by_user_id }
      });
    } else {
      // Lock expired, force release
      await db.tournament.update({
        where: { id: tournamentId },
        data: { editing_by_user_id: null, editing_since: null }
      });
    }
  }
  
  // Acquire lock
  await db.tournament.update({
    where: { id: tournamentId },
    data: { editing_by_user_id: userId, editing_since: new Date() }
  });
};
```

**Constants:**
```typescript
export const EDIT_LOCK_TTL = 30 * 1000;  // 30 seconds
```

**2. Release Lock (Atomic CAS Pattern)**

Lock is released when:
- User explicitly closes the edit page (call `mutation.releaseLock()`)
- 30 seconds of inactivity elapsed (auto-release)
- User navigates away (useEffect cleanup)

**CRITICAL FIX (Edge Case #2: TOCTOU Race):**

When force-releasing an expired lock, use atomic Compare-And-Set (CAS) to prevent two users simultaneously force-releasing:

```typescript
// ✅ SAFE: Atomic CAS pattern (instead of simple UPDATE)
const released = await db.tournament.updateMany({
  where: {
    id: tournamentId,
    editing_by_user_id: tournament.editing_by_user_id  // Verify current value
  },
  data: { editing_by_user_id: null, editing_since: null }
});

if (released.count === 0) {
  throw new TRPCError({
    code: 'CONFLICT',
    message: 'Lock was released by another user.'
  });
}
```

```typescript
// src/app/(creator)/tournaments/[id]/page.tsx
useEffect(() => {
  // Acquire lock on mount
  acquireLock();
  
  return () => {
    // Release on unmount
    releaseLock();
  };
}, [tournamentId]);
```

---

### Frontend: Visual Feedback

**3. Lock Indicator**

When user loads an edit page, check if someone else is editing:

```typescript
// src/components/features/tournament/EditLockIndicator.tsx
export function EditLockIndicator({ tournamentId, isLocked, editingByUser }) {
  if (!isLocked) return null;
  
  return (
    <div className="banner banner-warning">
      <span>🔒 Locked</span>
      <p>
        {editingByUser.name} is editing this tournament.
        Your changes will queue after they finish.
      </p>
      <button onClick={() => window.location.reload()}>
        Refresh to check
      </button>
    </div>
  );
}
```

**Show on:** Every tournament edit page (creator + admin routes).

**4. Mutation Queue on Client**

If mutation hits CONFLICT error, queue it and retry after lock released:

```typescript
// src/hooks/useEditLockRetry.ts
export function useEditLockRetry(tournamentId: string) {
  const [queuedMutation, setQueuedMutation] = useState(null);
  const [isWaiting, setIsWaiting] = useState(false);
  
  const mutateWithRetry = async (mutationFn, payload) => {
    try {
      return await mutationFn(payload);
    } catch (error) {
      if (error.code === "CONFLICT") {
        setQueuedMutation({ fn: mutationFn, payload });
        setIsWaiting(true);
        
        // Retry every 5 seconds
        setTimeout(() => mutateWithRetry(mutationFn, payload), 5000);
      } else {
        throw error;
      }
    }
  };
  
  return { mutateWithRetry, isWaiting, queuedMutation };
}
```

**UI Feedback:**
```tsx
{isWaiting && (
  <div className="toast toast-info">
    ⏳ Waiting for another user to finish editing...
  </div>
)}
```

---

## Database Changes

Add to `prisma/schema.prisma`:

```prisma
model Tournament {
  // ... existing fields ...
  
  editing_by_user_id String?    // NULL = not locked
  editing_since      DateTime?  // When lock was acquired
  
  @@index([editing_by_user_id])
}
```

Migration:
```sql
ALTER TABLE tournaments ADD COLUMN editing_by_user_id UUID;
ALTER TABLE tournaments ADD COLUMN editing_since TIMESTAMP;
CREATE INDEX idx_tournaments_editing_by ON tournaments(editing_by_user_id);
```

---

## Affected tRPC Routers

Every mutation procedure must call `checkEditLock()` at the start:

```typescript
// src/server/api/routers/tournament.ts
export const updateTournament = protectedProcedure
  .input(UpdateTournamentInput)
  .mutation(async ({ input, ctx }) => {
    // 1. Check edit lock
    await checkEditLock(input.id, ctx.session.user.id);
    
    // 2. Perform mutation
    const updated = await db.tournament.update({
      where: { id: input.id },
      data: { name: input.name }
    });
    
    // 3. Return
    return updated;
  });
```

**Affected routers:** tournament.ts, schedule.ts (any mutation that touches Tournament)

---

## Testing

### Unit Test: Lock Enforcement

```typescript
// __tests__/middleware/edit-lock.test.ts
describe('Edit Lock', () => {
  it('should reject mutation if tournament is locked by another user', async () => {
    const user1 = await createTestUser('user1');
    const user2 = await createTestUser('user2');
    const tournament = await createTestTournament();
    
    // User1 acquires lock
    await acquireLock(tournament.id, user1.id);
    
    // User2 tries to mutate
    await expect(
      updateTournament({ id: tournament.id, name: 'New Name' }, user2)
    ).rejects.toThrow('CONFLICT');
  });
  
  it('should auto-release lock after TTL', async () => {
    const user = await createTestUser();
    const tournament = await createTestTournament();
    
    await acquireLock(tournament.id, user.id);
    
    // Wait for TTL
    await sleep(EDIT_LOCK_TTL + 100);
    
    // Lock should be released
    const current = await db.tournament.findUnique({ where: { id: tournament.id } });
    expect(current.editing_by_user_id).toBeNull();
  });
});
```

### Integration Test: User Flow

```typescript
// __tests__/integration/concurrent-edit.test.ts
describe('Concurrent Edit User Flow', () => {
  it('should queue mutation and retry when lock released', async () => {
    const user1 = await createTestUser('user1');
    const user2 = await createTestUser('user2');
    const tournament = await createTestTournament();
    
    // User1 locks
    await acquireLock(tournament.id, user1.id);
    
    // User2 tries to update (should queue)
    const promise = updateTournament(
      { id: tournament.id, name: 'User2 Name' },
      user2
    );
    
    // Should be waiting
    expect(promise).toBePending();
    
    // User1 releases
    await releaseLock(tournament.id, user1.id);
    
    // User2's mutation should complete
    const result = await promise;
    expect(result.name).toBe('User2 Name');
  });
});
```

---

## Rollout

1. **Day 1:** Add lock columns to database
2. **Day 2:** Implement `checkEditLock()` middleware
3. **Day 3:** Add lock release procedures to tRPC routers
4. **Day 4:** Implement frontend lock indicator + queue logic
5. **Day 5:** Test with load (2-3 concurrent editors)

---

## Future Improvements (Post-MVP)

- **Conflict resolution UI:** "Your changes conflict with User X's. Merge? Discard?"
- **Lock preview:** Show what fields the other user is editing in real-time
- **Collaborative editing:** Multiple users editing different fields simultaneously (CRDT approach)
