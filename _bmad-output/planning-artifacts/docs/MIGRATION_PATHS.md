# Post-MVP Migration Paths (Scalability Planning)

**Purpose:** Document known MVP limits and required refactoring for scale  
**Scope:** MVP launch constraints and Phase 2+ roadmap  
**Rationale:** MVP is intentionally simplified for fast launch. Document what needs refactoring when scale requires it.

---

## MVP Constraints → Phase 2+ Refactoring

### Known MVP Limits

| Constraint | MVP Limit | When to Migrate | Trigger | Phase 2 Solution |
|-----------|-----------|-----------------|---------|-----------------|
| **Zustand Stores** | Max 8 entities | >8 domains | More than 8 Zustand files | Registry pattern |
| **tRPC Routers** | Monolithic per entity | >10 procedures per router | Router files exceed 500 LOC | Procedure grouping + sub-routers |
| **Database Migrations** | Manual scripts | >5 live migrations | Can't roll back a migration | Versioned migration system |
| **WebSocket Subscriptions** | Per-client polling | >500 concurrent clients | Latency > 5s | Redis pub/sub + clustering |
| **Tournament Logic** | Code-driven modes | 4→10+ custom modes | Config-driven doesn't scale | Dynamic mode plugins |
| **Test Fixtures** | Monolithic file | >20 scenarios | Fixture file > 1000 LOC | Fixture factories |
| **Component Library** | Ad-hoc components | >50 components | No consistency | Storybook + design tokens |
| **Authentication** | NextAuth simple | Multi-tenancy needed | Need organization isolation | OAuth2 + RBAC v2 |

---

## MVP Constraint #1: Zustand Stores (Max 8)

### Current MVP Structure (7 stores)

```typescript
// src/stores/index.ts
export { useTournamentStore };
export { useTeamStore };
export { useMatchStore };
export { useStandingsStore };
export { useBracketStore };
export { useUserStore };
export { useSponsorStore };
// Total: 7 stores
```

**Why 8 is the MVP limit:**
- 8 stores = each in one file, easy to find
- 9+ stores = need a registry pattern (overhead)
- Each additional store has overhead (subscriptions, coordination logic)

### When to Migrate: >8 Entities

**Trigger:** You need a 9th store (e.g., `NotificationStore`)

### Phase 2: Store Registry Pattern

```typescript
// src/stores/registry.ts
export type StoreRegistry = {
  tournament: typeof useTournamentStore;
  team: typeof useTeamStore;
  match: typeof useMatchStore;
  standings: typeof useStandingsStore;
  bracket: typeof useBracketStore;
  user: typeof useUserStore;
  sponsor: typeof useSponsorStore;
  notification: typeof useNotificationStore;     // +1
  team-invitation: typeof useTeamInvitationStore; // +2
  // ...
};

const storeRegistry: StoreRegistry = {
  tournament: useTournamentStore,
  team: useTeamStore,
  // ...
};

export function useStore<K extends keyof StoreRegistry>(
  storeName: K,
  selector?: (state: any) => any
) {
  const store = storeRegistry[storeName];
  if (!store) throw new Error(`Store ${storeName} not found`);
  return store(selector);
}

// Usage:
// const tournament = useStore('tournament', s => s.tournament);
```

**Why not before MVP?**
- Registry pattern adds indirection
- MVP doesn't need it yet (only 7 stores)
- Post-MVP, need it when scaling to 10+ stores

---

## MVP Constraint #2: tRPC Routers (Monolithic)

### Current MVP Structure

```typescript
// src/server/api/routers/
tournament.ts    (150 LOC: create, get, list, update, delete, etc.)
team.ts          (100 LOC: add, remove, list, update)
match.ts         (120 LOC: submitResult, list, get)
standings.ts     (80 LOC: get, export, recalculate)
bracket.ts       (60 LOC: generate, get)
user.ts          (80 LOC: login, getMe, etc.)
sponsor.ts       (70 LOC: create, list, manage)
```

**Total:** ~660 LOC in 7 routers (manageable)

### When to Migrate: >500 LOC Per Router

**Trigger:** `tournament.ts` grows to 500+ LOC (20+ procedures)

### Phase 2: Procedure Grouping + Sub-Routers

```typescript
// src/server/api/routers/tournament/
index.ts                  (imports + combines sub-routers)
├── basic.ts              (create, get, list, update, delete)
├── schedule.ts           (updateSchedule, getSchedule, etc.)
├── tiebreaker.ts         (configureTiebreaker, lockTiebreaker, etc.)
└── validation.ts         (shared validators for tournament procedures)

// Usage:
// export const appRouter = router({
//   tournament: tournamentRouter,  // Includes all sub-routers
//   team: teamRouter,
// });
```

**Migration Path:**
```typescript
// Step 1: Create sub-router for schedule procedures
// src/server/api/routers/tournament/schedule.ts
export const scheduleRouter = router({
  updateSchedule: protectedProcedure.input(...).mutation(...),
  getSchedule: protectedProcedure.query(...),
  // ...
});

// Step 2: Integrate into main tournament router
// src/server/api/routers/tournament/index.ts
export const tournamentRouter = router({
  // Basic procedures
  create: protectedProcedure.mutation(...),
  get: publicProcedure.query(...),
  list: publicProcedure.query(...),
  
  // Sub-routers
  schedule: scheduleRouter,
  tiebreaker: tiebreakerRouter,
  // ...
});

// Step 3: Usage changes
// Before: await trpc.tournament.updateSchedule.mutate(...)
// After:  await trpc.tournament.schedule.updateSchedule.mutate(...)
```

**When NOT to migrate:**
- MVP: Too early overhead
- <500 LOC per router: Still manageable
- Only 1-2 routers approaching 500 LOC: Wait until 3-4 routers

---

## MVP Constraint #3: Tournament Modes (4 Config-Driven)

### Current MVP Structure

```typescript
// modeConfig is a JSON schema
type Tournament = {
  type: 'LEAGUE' | 'SINGLE_ELIMINATION' | 'HYBRID_BASIC' | 'HYBRID_ADVANCED';
  modeConfig: {
    groupSize?: number;
    groupCount?: number;
    bracketType?: 'SINGLE' | 'DOUBLE';
    // ... shared config
  };
};

// One scoring library handles all 4 modes
// src/server/tournament-logic/scoring.ts
export function calculateStandings(tournament: Tournament, matches: Match[]): Standing[] {
  if (tournament.type === 'LEAGUE') {
    // League-specific scoring
  } else if (tournament.type === 'SINGLE_ELIMINATION') {
    // Elimination-specific scoring
  } else if (tournament.type === 'HYBRID_BASIC') {
    // Hybrid-specific scoring
  }
  // ...
}
```

**Why MVP is limited to 4:**
- JSON schema is simple to configure
- One scoring library scales up to ~10 modes
- Beyond 10: need plugin system

### When to Migrate: >10 Custom Modes

**Trigger:** You need more than 10 tournament modes

### Phase 2: Plugin System for Modes

```typescript
// Define interface for mode plugin
interface TournamentModePlugin {
  name: string;
  icon: string;
  description: string;
  configSchema: JSONSchema;
  calculateStandings: (tournament: Tournament, matches: Match[]) => Standing[];
  generateBrackets: (tournament: Tournament, standings: Standing[]) => Bracket[];
  validateConfig: (config: any) => ValidationResult;
}

// Registry of plugins
const modeRegistry: Map<string, TournamentModePlugin> = new Map();

// Register a custom mode
export function registerTournamentMode(plugin: TournamentModePlugin) {
  modeRegistry.set(plugin.name, plugin);
}

// Usage
export async function calculateStandings(tournament: Tournament, matches: Match[]) {
  const plugin = modeRegistry.get(tournament.type);
  if (!plugin) throw new Error(`Unknown tournament mode: ${tournament.type}`);
  return plugin.calculateStandings(tournament, matches);
}
```

**Why not before MVP?**
- Plugin system is overhead
- 4 modes are simple if clauses
- MVP is 30 days; plugins are 3 days of refactor post-launch

---

## MVP Constraint #4: WebSocket Scalability (Single Server)

### Current MVP Architecture

```typescript
// Single Next.js server with native WebSocket
// src/app/api/ws/route.ts
const clients: Set<WebSocket> = new Set();

export async function POST(req: NextRequest) {
  const socket = createWebSocket(req);
  clients.add(socket);
  
  // Broadcast to all clients
  socket.on('message', (message) => {
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  });
}
```

**MVP Limits:**
- Single server = ~500 concurrent WebSocket connections
- Latency: <1s (local memory)
- No persistence (messages lost on restart)

### When to Migrate: >500 Concurrent Users or Multi-Server Deploy

**Trigger:**
- >500 users online simultaneously, OR
- Need load balancing across servers

### Phase 2: Redis Pub/Sub + Clustering

```typescript
// Distributed WebSocket with Redis
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const io = new Server(server, {
  adapter: createAdapter(pubClient, subClient)
});

// Broadcast reaches all servers
io.emit('MATCH_RESULT_UPDATED', {
  tournamentId: '123',
  matchId: 'match-456',
  homeGoals: 2,
  awayGoals: 1
});

// Clients on any server receive the message
```

**Migration Path:**
1. **Step 1 (MVP):** Single Next.js server, native WebSocket
2. **Step 2 (Phase 2):** Deploy 2-3 servers, add Redis Pub/Sub
3. **Step 3 (Phase 3):** Dedicated WebSocket service (optional)

**When NOT to migrate:**
- MVP: Single server is fine for <5k users
- Phase 1: Still <500 concurrent
- Only migrate when hitting performance limits

---

## MVP Constraint #5: Test Fixtures (Monolithic File)

### Current MVP Structure

```typescript
// __tests__/fixtures/tournament-data.ts (500 LOC)
export const LEAGUE_4_TEAMS_COMPLETE = { ... };
export const LEAGUE_4_TEAMS_PARTIAL = { ... };
export const SINGLE_ELIMINATION_4_TEAMS = { ... };
export const HYBRID_BASIC_8_TEAMS = { ... };
// ... 20+ scenarios
```

**Why monolithic:**
- Easy to share across all tests
- Small enough to grok in one file
- All scenarios in one place

### When to Migrate: >20 Scenarios or >1000 LOC

**Trigger:** Fixture file exceeds 1000 LOC or >20 scenarios

### Phase 2: Fixture Factories

```typescript
// __tests__/factories/tournament.factory.ts
export class TournamentFactory {
  static createLeagueTournament(overrides = {}) {
    return {
      id: 'tournament-' + randomId(),
      name: 'Test League',
      type: 'LEAGUE',
      modeConfig: { groupSize: 4 },
      ...overrides
    };
  }
  
  static createWithTeams(teamCount = 4, overrides = {}) {
    const tournament = this.createLeagueTournament(overrides);
    const teams = Array.from({ length: teamCount }, (_, i) =>
      TeamFactory.create({ tournamentId: tournament.id })
    );
    return { tournament, teams };
  }
}

// Usage
const { tournament, teams } = TournamentFactory.createWithTeams(8);
const matches = MatchFactory.createForTournament(tournament, teams);
```

**Why not before MVP?**
- Factories are abstraction; MVP values concrete fixtures
- Easier to debug with fixed data
- 500 LOC is still readable
- Refactor post-launch when complexity grows

---

## MVP Constraint #6: Component Library (Ad-Hoc)

### Current MVP Structure

```typescript
// src/components/
├── forms/              (TournamentEditForm, MatchResultForm, etc.)
├── standings/          (StandingsTable, TiebreakerIndicator)
├── brackets/           (BracketVisualization)
├── schedule/           (ScheduleCalendar, ScheduleEditor)
├── features/           (Dashboard, TeamManagement, etc.)
├── ui/                 (Button, Modal, Input — basic primitives only)
└── layouts/            (CreatorLayout, AdminLayout, SpectatorLayout)
```

**MVP approach:**
- Build only what's needed
- Use Tailwind directly in components
- No Storybook (too much overhead)
- No shared design tokens file

### When to Migrate: >50 Components + Multiple Designers

**Trigger:**
- >50 components in codebase
- 2+ designers need consistent style
- Need component documentation

### Phase 2: Storybook + Design Tokens

```typescript
// src/lib/tokens.ts
export const tokens = {
  colors: {
    primary: '#2563eb',
    secondary: '#64748b',
    success: '#10b981',
    danger: '#ef4444'
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem'
  },
  typography: {
    h1: { fontSize: '2.25rem', fontWeight: 700 },
    h2: { fontSize: '1.875rem', fontWeight: 700 },
    body: { fontSize: '1rem', fontWeight: 400 }
  }
};

// .storybook/preview.ts
export const parameters = {
  design: {
    type: 'figma',
    url: 'https://figma.com/...'
  }
};

// stories/Button.stories.ts
export default {
  title: 'UI/Button',
  component: Button
};

export const Primary = {
  args: { variant: 'primary', children: 'Click me' }
};
```

**Why not before MVP?**
- Storybook setup: 2 days
- Design tokens: 1 day
- MVP priority: Features, not polish
- Post-launch: Hire designer, implement Storybook

---

## MVP Constraint #7: Authentication (Single Organization)

### Current MVP Structure

```typescript
// NextAuth.js with Keycloak + Google/Microsoft OAuth
// Single organization (torneo-bmad.app)

export const authOptions: NextAuthOptions = {
  providers: [
    KeycloakProvider({ ... }),
    GoogleProvider({ ... }),
    MicrosoftProvider({ ... })
  ],
  // All users belong to same org
};

// No concept of "organization" or "workspace"
```

**MVP limits:**
- Single organization
- No team isolation
- All admins see all tournaments

### When to Migrate: Multi-Tenancy Needed

**Trigger:** Multiple organizations want their own isolated tournaments

### Phase 2: Multi-Tenancy with RBAC v2

```typescript
// Database schema change
type User = {
  id: string;
  email: string;
  organizations: Organization[]; // New: user can belong to multiple orgs
  // ...
};

type Tournament = {
  id: string;
  organizationId: string;  // New: belongs to specific org
  createdBy: string;
  // ...
};

// tRPC router with org isolation
export const getTournaments = protectedProcedure
  .input(z.object({ organizationId: z.string() }))
  .query(async ({ input, ctx }) => {
    // Verify user belongs to this org
    const membership = await db.organizationMembership.findFirst({
      where: {
        userId: ctx.session.user.id,
        organizationId: input.organizationId
      }
    });
    
    if (!membership) {
      throw new TRPCError({ code: 'FORBIDDEN' });
    }
    
    return db.tournament.findMany({
      where: { organizationId: input.organizationId }
    });
  });
```

**Why not before MVP?**
- Multi-tenancy doubles schema complexity
- MVP is single org (internal/beta)
- Once proven, add multi-tenancy

---

## Migration Timeline & Effort

| Phase | Timeline | FRs Done | Constraints → Fixed | Effort |
|-------|----------|----------|-------------------|--------|
| **MVP** | Week 1-4 | 99 FRs | 7 constraints OK | Baseline |
| **Phase 2** | Week 5-8 | +50 FRs | Fix #1-4 (stores, routers, modes, WebSocket) | 2-3 sprints |
| **Phase 3** | Week 9-12 | +30 FRs | Fix #5-7 (fixtures, components, auth) | 1-2 sprints |

---

## Scaling Checklist: When to Migrate

### Before You Migrate, Ask:

- [ ] Is the constraint actually causing problems? (Not just theoretical)
- [ ] Is the current solution costing too much dev time?
- [ ] Will the migration unlock 2+ features?
- [ ] Do you have 2+ days to refactor?

**If all 4 ✅, migrate.**  
**If 2+ ❌, wait.**

---

## Summary

**MVP is intentionally simple:**
- 7 Zustand stores (not 15)
- Monolithic routers (not sub-routers)
- 4 config-driven modes (not 10 plugins)
- Single-server WebSocket (not Redis + clustering)
- Monolithic fixtures (not factories)
- Ad-hoc components (not Storybook)
- Single org auth (not multi-tenant)

**This is not debt. It's intentional MVP scope.**

Once MVP proves value, Phase 2 refactoring will be guided and funded. Don't build for scale you don't have yet.
