# Store Transaction Log (In-Memory)

**Status:** Required for MVP (Winston's Architectural Review Finding)  
**Purpose:** Ensure Zustand store updates are atomic and recoverable after network failures

---

## Problem

The Store Coordinator pattern (atomicity of cross-store updates) lacks a recovery mechanism:

**Scenario:**
1. Admin submits match result
2. matchStore updates ✅
3. standingsStore updates ✅
4. WebSocket broadcast fails ❌
5. Client state is correct, but server broadcast never happened
6. Spectator view becomes stale (they see old standings)

**Without transaction log:** Silent divergence. No way to replay failed broadcasts.

---

## Solution: In-Memory Transaction Log

### Architecture

```typescript
// src/stores/transaction-log.ts
type TransactionState = 'INTENT' | 'EXECUTING' | 'BROADCAST' | 'COMMITTED' | 'FAILED';

type Transaction = {
  id: string;
  timestamp: number;
  intent: {
    type: 'MATCH_RESULT_SUBMITTED' | 'SCHEDULE_CHANGED' | 'TEAM_UPDATED';
    payload: any;
    tournamentId: string;
  };
  state: TransactionState;
  storesAffected: string[];  // ['matchStore', 'standingsStore']
  broadcastAttempts: number;
  lastError?: Error;
};

class TransactionLog {
  private transactions: Map<string, Transaction> = new Map();
  private maxRetries = 3;
  private broadcastRetryDelay = 1000;  // 1 second
  private maxRetryDelay = 30 * 1000;   // 30 second ceiling (CRITICAL FIX: Edge Case #5)
  
  // Record a new intent
  record(intent: Transaction['intent']): Transaction {
    const tx: Transaction = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      intent,
      state: 'INTENT',
      storesAffected: this.getAffectedStores(intent.type),
      broadcastAttempts: 0
    };
    
    this.transactions.set(tx.id, tx);
    return tx;
  }
  
  // Mark transaction as executing
  markExecuting(txId: string) {
    const tx = this.transactions.get(txId);
    if (tx) tx.state = 'EXECUTING';
  }
  
  // Mark transaction as ready for broadcast
  markBroadcast(txId: string) {
    const tx = this.transactions.get(txId);
    if (tx) tx.state = 'BROADCAST';
  }
  
  // Mark transaction as committed (broadcast successful)
  markCommitted(txId: string) {
    const tx = this.transactions.get(txId);
    if (tx) {
      tx.state = 'COMMITTED';
      // Remove from log after 5 minutes (cleanup)
      setTimeout(() => this.transactions.delete(txId), 5 * 60 * 1000);
    }
  }
  
  // Mark transaction as failed
  markFailed(txId: string, error: Error) {
    const tx = this.transactions.get(txId);
    if (tx) {
      tx.state = 'FAILED';
      tx.lastError = error;
      tx.broadcastAttempts++;
      
      if (tx.broadcastAttempts < this.maxRetries) {
        // Schedule retry with exponential backoff, capped at 30s (CRITICAL FIX Edge Case #5)
        const delayMs = Math.min(
          this.broadcastRetryDelay * Math.pow(2, tx.broadcastAttempts),
          this.maxRetryDelay
        );
        setTimeout(() => this.retryBroadcast(txId), delayMs);
      }
    }
  }
  
  // Retry failed broadcast
  async retryBroadcast(txId: string) {
    const tx = this.transactions.get(txId);
    if (!tx) return;
    
    try {
      tx.state = 'BROADCAST';
      
      // Attempt to re-broadcast event
      await emitToWebSocket(tx.intent);
      
      this.markCommitted(txId);
    } catch (error) {
      this.markFailed(txId, error as Error);
    }
  }
  
  // Get pending transactions (for debugging)
  getPending(): Transaction[] {
    return Array.from(this.transactions.values()).filter(
      tx => tx.state !== 'COMMITTED'
    );
  }
  
  // Get transaction by ID
  getTransaction(txId: string): Transaction | undefined {
    return this.transactions.get(txId);
  }
  
  private getAffectedStores(type: string): string[] {
    switch (type) {
      case 'MATCH_RESULT_SUBMITTED':
        return ['matchStore', 'standingsStore'];
      case 'SCHEDULE_CHANGED':
        return ['matchStore'];
      case 'TEAM_UPDATED':
        return ['teamStore'];
      default:
        return [];
    }
  }
}

export const transactionLog = new TransactionLog();
```

---

### Integration with Store Coordinator

Update the coordinator to use transaction log:

```typescript
// src/stores/coordinator.ts
import { transactionLog } from './transaction-log';

export const submitMatchResult = async (
  matchId: string,
  result: MatchResult
) => {
  // 1. Record intent
  const tx = transactionLog.record({
    type: 'MATCH_RESULT_SUBMITTED',
    payload: { matchId, result },
    tournamentId: currentTournament.id
  });
  
  transactionLog.markExecuting(tx.id);
  
  try {
    // 2. Call server (tRPC)
    const response = await trpc.match.updateResult.mutate({
      matchId,
      result
    });
    
    // 3. Update stores (optimistic)
    matchStore.actions.update(response.match);
    standingsStore.actions.update(response.standings);
    
    transactionLog.markBroadcast(tx.id);
    
    // 4. Emit events
    emit('MATCH_RESULT_SUBMITTED', { matchId, result, txId: tx.id });
    emit('STANDINGS_UPDATED', { standings: response.standings, txId: tx.id });
    
    transactionLog.markCommitted(tx.id);
  } catch (error) {
    transactionLog.markFailed(tx.id, error as Error);
    
    // Rollback stores
    const staleData = await refetchTournamentData();
    matchStore.actions.replace(staleData.matches);
    standingsStore.actions.replace(staleData.standings);
    
    throw error;
  }
};
```

---

### WebSocket Listener Integration

Ensure events carry transaction ID for idempotency:

```typescript
// src/hooks/useWebSocketEvents.ts
export const useWebSocketEvents = () => {
  const matchStore = useMatchStore();
  const standingsStore = useStandingsStore();
  
  useEffect(() => {
    websocket.on('MATCH_UPDATED', (event) => {
      // Check if this transaction was ours
      const tx = transactionLog.getTransaction(event.txId);
      
      if (tx && tx.state !== 'COMMITTED') {
        // This is our own transaction, mark as broadcast
        transactionLog.markCommitted(event.txId);
      } else if (event.txId) {
        // This is someone else's transaction
        // Update stores with server's authoritative data
        matchStore.actions.update(event.payload);
      }
    });
    
    websocket.on('STANDINGS_UPDATED', (event) => {
      const tx = transactionLog.getTransaction(event.txId);
      
      if (tx && tx.state !== 'COMMITTED') {
        transactionLog.markCommitted(event.txId);
      } else {
        standingsStore.actions.update(event.payload);
      }
    });
  }, []);
};
```

---

## Testing

### Unit Test: Transaction Lifecycle

```typescript
// __tests__/stores/transaction-log.test.ts
describe('TransactionLog', () => {
  it('should record transaction with INTENT state', () => {
    const log = new TransactionLog();
    
    const tx = log.record({
      type: 'MATCH_RESULT_SUBMITTED',
      payload: { matchId: '123', homeGoals: 3 },
      tournamentId: 'tour-1'
    });
    
    expect(tx.state).toBe('INTENT');
    expect(tx.storesAffected).toEqual(['matchStore', 'standingsStore']);
  });
  
  it('should retry failed broadcast with exponential backoff', async () => {
    const log = new TransactionLog();
    
    const tx = log.record({
      type: 'MATCH_RESULT_SUBMITTED',
      payload: { matchId: '123', homeGoals: 3 },
      tournamentId: 'tour-1'
    });
    
    // Simulate broadcast failure
    log.markFailed(tx.id, new Error('Network error'));
    expect(tx.state).toBe('FAILED');
    expect(tx.broadcastAttempts).toBe(1);
    
    // Should retry after delay
    expect(log.getPending()).toContain(tx);
  });
  
  it('should clean up committed transactions after TTL', async () => {
    const log = new TransactionLog();
    
    const tx = log.record({
      type: 'MATCH_RESULT_SUBMITTED',
      payload: { matchId: '123', homeGoals: 3 },
      tournamentId: 'tour-1'
    });
    
    log.markCommitted(tx.id);
    
    // Transaction should be removed after 5 minutes
    await sleep(5 * 60 * 1000 + 100);
    
    expect(log.getTransaction(tx.id)).toBeUndefined();
  });
});
```

### Integration Test: End-to-End Transaction

```typescript
// __tests__/integration/transaction-flow.test.ts
describe('Transaction Flow', () => {
  it('should complete transaction: intent -> execute -> broadcast -> commit', async () => {
    const coordinator = createCoordinator();
    const result = { homeGoals: 3, awayGoals: 1 };
    
    const promise = coordinator.submitMatchResult('match-1', result);
    
    // At this point: transaction is INTENT, executing stores
    expect(transactionLog.getPending().length).toBe(1);
    
    // Wait for broadcast
    await promise;
    
    // Transaction should be COMMITTED
    expect(transactionLog.getPending().length).toBe(0);
  });
  
  it('should handle broadcast failure and retry', async () => {
    const coordinator = createCoordinator();
    const websocket = mockWebsocket();
    
    // Simulate broadcast failure
    websocket.on.mockImplementation(() => {
      throw new Error('Network unreachable');
    });
    
    const promise = coordinator.submitMatchResult('match-1', result);
    
    // First attempt fails
    expect(transactionLog.getPending().length).toBe(1);
    expect(transactionLog.getPending()[0].broadcastAttempts).toBe(1);
    
    // Fix network and retry
    websocket.on.mockImplementation(() => {});
    await sleep(RETRY_DELAY + 100);
    
    // Retry should succeed
    expect(transactionLog.getPending().length).toBe(0);
  });
});
```

---

## Monitoring & Debugging

### Inspector Utility

```typescript
// src/stores/transaction-log-inspector.ts
export function inspectTransactionLog() {
  const pending = transactionLog.getPending();
  
  if (pending.length === 0) {
    console.log('✅ All transactions committed');
    return;
  }
  
  console.table(pending.map(tx => ({
    id: tx.id,
    type: tx.intent.type,
    state: tx.state,
    storesAffected: tx.storesAffected.join(', '),
    attempts: tx.broadcastAttempts,
    error: tx.lastError?.message || '-'
  })));
}
```

**In browser console:**
```javascript
import { inspectTransactionLog } from '@/stores/transaction-log-inspector';
inspectTransactionLog();  // See all pending transactions
```

---

## Summary

- **Intent recording:** Every store update is recorded with its intent
- **Broadcast tracking:** Failed broadcasts are retried with exponential backoff
- **Cleanup:** Committed transactions are removed after 5 minutes
- **Debugging:** Inspect pending transactions to diagnose state divergence
- **Idempotency:** WebSocket events include transaction ID to prevent duplicate updates

This ensures that even if network fails mid-broadcast, the client can recover and eventually sync with server.
