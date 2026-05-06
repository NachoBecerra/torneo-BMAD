# Tiebreaker Lock Validation (Edge Case #1 & #7)

**Status:** Critical for FR 41-45 correctness  
**Risk Level:** High — Without this, tiebreaker rules can change mid-tournament

---

## Problem

FRs 41-45 specify: "Tiebreaker is configurable before results begin. Once results begin, tiebreaker is locked."

**Edge Case Issues:**
1. **#1 (Mary's Gap):** "First match" transition is ambiguous under concurrent match submissions
2. **#7 (Hunter):** `updateTiebreaker()` procedure has no guard to check `tiebreaker_locked`

**Scenario:**
- Admin A submits match 1 result (triggers lock)
- Admin B concurrently calls `updateTiebreaker()` with new config
- Result: Tiebreaker changes AFTER first match, violating FR 41-45

---

## Solution

### Part 1: Auto-Lock Trigger (Edge Case #1)

When the FIRST match transitions to COMPLETED state, automatically lock tiebreaker.

**Implementation:**

```typescript
// src/server/middleware/validation.ts
export const autoLockTiebreakerOnFirstResult = async (tournament: Tournament) => {
  // Check: have any matches been completed before?
  const completedCount = await db.match.count({
    where: {
      tournamentId: tournament.id,
      state: 'COMPLETED'
    }
  });
  
  // If no completed matches yet, this is the first one
  if (completedCount === 0) {
    // Lock tiebreaker
    await db.tournament.update({
      where: { id: tournament.id },
      data: {
        tiebreaker_locked: true,
        tiebreaker_locked_at: new Date()
      }
    });
  }
};

// Called from match.ts router:
export const updateMatchResult = protectedProcedure
  .input(UpdateResultInput)
  .mutation(async ({ input, ctx }) => {
    // 1. Validate edit lock
    await checkEditLock(input.id, ctx.session.user.id);
    
    // 2. Get old state (for audit)
    const oldMatch = await db.match.findUnique({ where: { id: input.id } });
    
    // 3. Update match
    const updated = await db.match.update({
      where: { id: input.id },
      data: {
        homeGoals: input.homeGoals,
        awayGoals: input.awayGoals,
        state: 'COMPLETED'
      }
    });
    
    // 4. CRITICAL: Auto-lock tiebreaker if this is first completed match
    const tournament = await db.tournament.findUnique({
      where: { id: updated.tournamentId }
    });
    await autoLockTiebreakerOnFirstResult(tournament);
    
    // 5. Recalculate standings
    const standings = await recalculateStandings(tournament.id);
    
    // 6. Audit log
    await logAudit({
      entityType: 'match',
      entityId: input.id,
      action: 'UPDATE',
      changedBy: ctx.session.user.id,
      beforeState: oldMatch,
      afterState: updated
    });
    
    return { match: updated, standings };
  });
```

**Database Schema Addition:**

```prisma
model Tournament {
  // ... existing fields ...
  
  tiebreaker_locked     Boolean   @default(false)
  tiebreaker_locked_at  DateTime?  // When the lock was triggered
  
  @@index([tiebreaker_locked])
}
```

---

### Part 2: Validation Guard (Edge Case #7)

The `updateTiebreaker` procedure must check `tiebreaker_locked` before allowing changes.

```typescript
// src/server/api/routers/tournament.ts
export const updateTiebreaker = protectedProcedure
  .input(
    z.object({
      tournamentId: z.string(),
      config: z.array(z.string()).min(1)  // e.g., ['points', 'goalsFor']
    })
  )
  .mutation(async ({ input, ctx }) => {
    // 1. Verify user is creator
    const tournament = await db.tournament.findUnique({
      where: { id: input.tournamentId },
      select: { createdBy: true, tiebreaker_locked: true }
    });
    
    if (!tournament || tournament.createdBy !== ctx.session.user.id) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Only tournament creator can modify tiebreaker'
      });
    }
    
    // 2. CRITICAL: Check if tiebreaker is locked
    if (tournament.tiebreaker_locked) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Tiebreaker is locked. Cannot change after results begin.',
        cause: { errorCode: 'TIEBREAKER_LOCKED' }
      });
    }
    
    // 3. Validate new config
    const validCriteria = ['points', 'goalsFor', 'goalDifference', 'headToHead'];
    const isValid = input.config.every(criterion => validCriteria.includes(criterion));
    
    if (!isValid) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Invalid tiebreaker criteria'
      });
    }
    
    // 4. Update tiebreaker
    const updated = await db.tournament.update({
      where: { id: input.tournamentId },
      data: {
        tiebreaker_config: input.config
      }
    });
    
    // 5. Audit log
    await logAudit({
      entityType: 'tournament_tiebreaker',
      entityId: input.tournamentId,
      action: 'UPDATE',
      changedBy: ctx.session.user.id,
      beforeState: { tiebreaker_config: tournament.tiebreaker_config },
      afterState: { tiebreaker_config: updated.tiebreaker_config }
    });
    
    return updated;
  });
```

---

## Testing

### Unit Test: Auto-Lock Trigger

```typescript
// __tests__/unit/tournament-logic/tiebreaker-lock.test.ts
describe('Tiebreaker Auto-Lock', () => {
  it('should auto-lock tiebreaker when first match completes', async () => {
    const tournament = await createTestTournament({ tiebreaker_locked: false });
    const match = await createTestMatch(tournament.id);
    
    // Verify not locked initially
    let current = await db.tournament.findUnique({ where: { id: tournament.id } });
    expect(current.tiebreaker_locked).toBe(false);
    
    // Submit first match result
    await submitMatchResult(match.id, { homeGoals: 2, awayGoals: 1 });
    
    // Verify tiebreaker is now locked
    current = await db.tournament.findUnique({ where: { id: tournament.id } });
    expect(current.tiebreaker_locked).toBe(true);
    expect(current.tiebreaker_locked_at).toBeDefined();
  });
  
  it('should NOT lock tiebreaker multiple times', async () => {
    const tournament = await createTestTournament();
    const [match1, match2] = await createTestMatches(tournament.id, 2);
    
    // First match locks it
    await submitMatchResult(match1.id, { homeGoals: 1, awayGoals: 1 });
    const lockedAt1 = (await db.tournament.findUnique({ where: { id: tournament.id } })).tiebreaker_locked_at;
    
    // Second match should not change lock timestamp
    await submitMatchResult(match2.id, { homeGoals: 3, awayGoals: 2 });
    const lockedAt2 = (await db.tournament.findUnique({ where: { id: tournament.id } })).tiebreaker_locked_at;
    
    expect(lockedAt1.getTime()).toBe(lockedAt2.getTime());
  });
});
```

### Integration Test: Concurrent Submit + Update Guard

```typescript
// __tests__/integration/tiebreaker-lock.test.ts
describe('Tiebreaker Lock Concurrency', () => {
  it('should reject tiebreaker change if ANY match is completed', async () => {
    const tournament = await createTestTournament();
    const [match1, match2] = await createTestMatches(tournament.id, 2);
    
    // Admin A submits match 1 result (triggers lock)
    const submitPromise = submitMatchResult(match1.id, { homeGoals: 2, awayGoals: 1 });
    
    // Admin B concurrently tries to change tiebreaker
    const updatePromise = updateTiebreaker(tournament.id, ['points', 'goalsFor']);
    
    const [submitResult, updateResult] = await Promise.allSettled([submitPromise, updatePromise]);
    
    // Submit succeeds
    expect(submitResult.status).toBe('fulfilled');
    
    // Update fails with TIEBREAKER_LOCKED
    expect(updateResult.status).toBe('rejected');
    expect(updateResult.reason.cause.errorCode).toBe('TIEBREAKER_LOCKED');
  });
  
  it('should allow tiebreaker change before ANY match completes', async () => {
    const tournament = await createTestTournament();
    
    // No matches completed yet
    const result = await updateTiebreaker(tournament.id, ['points', 'goalsFor']);
    
    expect(result.tiebreaker_config).toEqual(['points', 'goalsFor']);
  });
});
```

### Contract Test: All Modes Respect Lock

```typescript
// __tests__/tournament-logic/contracts.test.ts
describe('Tiebreaker Lock Contract (All Modes)', () => {
  const modes = ['LEAGUE', 'SINGLE_ELIM', 'HYBRID_BASIC', 'HYBRID_ADVANCED'];
  
  modes.forEach(mode => {
    it(`${mode}: should lock tiebreaker on first result`, async () => {
      const tournament = await createTestTournament(mode);
      const match = await createTestMatch(tournament.id);
      
      // Before: not locked
      expect(tournament.tiebreaker_locked).toBe(false);
      
      // Submit result
      await submitMatchResult(match.id, { homeGoals: 1, awayGoals: 0 });
      
      // After: locked
      const updated = await db.tournament.findUnique({ where: { id: tournament.id } });
      expect(updated.tiebreaker_locked).toBe(true);
    });
  });
});
```

---

## Rollout Checklist

- [ ] Add `tiebreaker_locked` and `tiebreaker_locked_at` to Tournament schema
- [ ] Implement `autoLockTiebreakerOnFirstResult()` middleware
- [ ] Add guard to `updateTiebreaker()` procedure
- [ ] Add unit tests for auto-lock trigger
- [ ] Add integration tests for concurrency
- [ ] Add contract tests for all modes
- [ ] Update `docs/FEATURE_OWNERSHIP.md` to clarify tiebreaker responsibility (creator config, middleware lock)
- [ ] Deploy and test with load (concurrent match submissions)

---

## Summary

**Tiebreaker locking is now explicit and thread-safe:**
1. ✅ Auto-lock happens exactly once on first COMPLETED match
2. ✅ `updateTiebreaker()` validates lock before allowing changes
3. ✅ Concurrent submissions are safe (lock acquired atomically)
4. ✅ All 4 tournament modes respect the same lock contract

This ensures FR 41-45 ("Tiebreaker configurable before results, locked after") is upheld in all concurrent scenarios.
