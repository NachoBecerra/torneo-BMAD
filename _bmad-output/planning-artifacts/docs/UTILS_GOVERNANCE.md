# Utils Governance (ADR-8)

**Purpose:** Prevent `src/lib/utils/` from becoming a bloated junk drawer  
**Scope:** All utility functions in `src/lib/utils/` and `src/server/utils/`  
**Rationale:** Shared utilities start pure but accumulate bloat. Clear rules prevent bloat and keep code organized.

---

## The Problem

Without governance, `src/lib/utils/` becomes:
```
utils/
  ├── formatters.ts          # OK: pure formatters
  ├── helpers.ts             # ❌ BLOAT: 50 random functions
  ├── common.ts              # ❌ BLOAT: business logic mixed with formatting
  ├── validation.ts          # ❌ SHOULD BE: src/server/validation/
  ├── api.ts                 # ❌ SHOULD BE: tRPC routers
  ├── db.ts                  # ❌ SHOULD BE: src/server/db/
  └── state.ts               # ❌ SHOULD BE: Zustand stores
```

**Result:** Developers don't know where to find things. Everything becomes a utility.

---

## The Rule: Utils MUST Be Pure Utilities

**Definition:** A pure utility is:
- ✅ **Stateless** — No side effects, no mutations
- ✅ **Deterministic** — Same input always produces same output
- ✅ **Reused** — Used in 2+ places (not just once)
- ✅ **Independent** — No dependencies on app state, DB, API

---

## Approved Utility Categories

### Category 1: Formatters

**Purpose:** Format data for display (UI strings, dates, numbers)  
**Location:** `src/lib/utils/formatters.ts`  
**Examples:** Date formatting, number formatting, text truncation

```typescript
// ✅ GOOD: Pure formatter
export function formatGoalDifference(goalsFor: number, goalsAgainst: number): string {
  const diff = goalsFor - goalsAgainst;
  if (diff > 0) return `+${diff}`;
  if (diff < 0) return `${diff}`;
  return '0';
}

// ✅ GOOD: Date formatter
export function formatMatchDate(date: Date): string {
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

// ❌ BAD: Has side effect (console.log)
export function formatDate(date: Date): string {
  console.log('Formatting date:', date);  // Side effect!
  return date.toISOString();
}

// ❌ BAD: Depends on app state
export function formatWithUserPreferences(data: any): string {
  const prefs = useUserStore.getState().preferences;  // Side effect!
  return `${data} (${prefs.language})`;
}
```

### Category 2: Constants

**Purpose:** Define shared constants (enums, config values)  
**Location:** `src/lib/utils/constants.ts`  
**Examples:** Role names, tournament modes, validation rules

```typescript
// ✅ GOOD: Pure constant
export const TOURNAMENT_MODES = {
  LEAGUE: 'LEAGUE',
  SINGLE_ELIMINATION: 'SINGLE_ELIMINATION',
  HYBRID_BASIC: 'HYBRID_BASIC',
  HYBRID_ADVANCED: 'HYBRID_ADVANCED'
} as const;

export const USER_ROLES = {
  CREATOR: 'creator',
  ADMIN: 'admin',
  SPECTATOR: 'spectator'
} as const;

export const MATCH_STATES = {
  SCHEDULED: 'SCHEDULED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED'
} as const;

// ✅ GOOD: Configuration constant
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
  TOURNAMENT_CARD_PAGE_SIZE: 20
} as const;

// ✅ GOOD: Validation rule constant
export const VALIDATION = {
  MIN_TEAMS: 2,
  MAX_TEAMS: 32,
  MIN_TOURNAMENT_NAME_LENGTH: 3,
  MAX_TOURNAMENT_NAME_LENGTH: 100,
  EDIT_LOCK_TTL_SECONDS: 30,
  MAX_RETRY_DELAY_MS: 30000
} as const;

// ❌ BAD: Runtime-dependent constant (not pure)
export const currentUserRole = useUserStore.getState().user.role;
```

### Category 3: Type Utilities

**Purpose:** Type guards, type assertions, type helpers  
**Location:** `src/lib/utils/types.ts`  
**Examples:** Type guards, assertion functions, type narrowing

```typescript
// ✅ GOOD: Type guard
export function isCompletedMatch(match: Match): match is Match & { state: 'COMPLETED' } {
  return match.state === 'COMPLETED';
}

// ✅ GOOD: Type guard for tournament mode
export function isLeagueMode(tournament: Tournament): boolean {
  return tournament.type === TOURNAMENT_MODES.LEAGUE;
}

// ✅ GOOD: Type assertion with validation
export function assertRole(role: string): asserts role is UserRole {
  if (!['creator', 'admin', 'spectator'].includes(role)) {
    throw new Error(`Invalid role: ${role}`);
  }
}

// ❌ BAD: State-dependent
export function isUserCreator(): boolean {
  return useUserStore.getState().user.role === 'creator';  // Side effect!
}
```

### Category 4: Math & Calculations

**Purpose:** Pure math functions for domain logic  
**Location:** `src/lib/utils/math.ts`  
**Examples:** Permutation/combination, scoring algorithms (if pure)

```typescript
// ✅ GOOD: Pure calculation
export function calculateGoalDifference(goalsFor: number, goalsAgainst: number): number {
  return goalsFor - goalsAgainst;
}

// ✅ GOOD: Combination calculation
export function calculateRoundRobinMatches(teamCount: number): number {
  // Formula: n * (n - 1) / 2
  return (teamCount * (teamCount - 1)) / 2;
}

// ❌ BAD: Depends on tournament state
export function calculateStandings(tournamentId: string): Standing[] {
  const tournament = db.tournament.findUnique({ where: { id: tournamentId } });  // DB access!
  // ... scoring logic
}
```

### Category 5: Array/Object Utilities

**Purpose:** Generic array/object manipulation  
**Location:** `src/lib/utils/arrays.ts`  
**Examples:** Grouping, sorting, filtering helpers

```typescript
// ✅ GOOD: Pure array utility
export function groupBy<T, K extends PropertyKey>(
  array: T[],
  keyFn: (item: T) => K
): Record<K, T[]> {
  return array.reduce((acc, item) => {
    const key = keyFn(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<K, T[]>);
}

// ✅ GOOD: Pure sorting
export function sortByPoints(standings: Standing[]): Standing[] {
  return [...standings].sort((a, b) => b.points - a.points);
}

// ❌ BAD: Side effect (mutation)
export function addTeamToTournament(tournament: Tournament, team: Team): void {
  tournament.teams.push(team);  // Mutation!
}
```

### Category 6: String/URL Utilities

**Purpose:** URL manipulation, slug generation  
**Location:** `src/lib/utils/urls.ts`  
**Examples:** URL building, slug generation

```typescript
// ✅ GOOD: Pure URL builder
export function buildShareUrl(tournamentId: string): string {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://torneo-bmad.app';
  return `${baseUrl}/spectator/tournaments/${tournamentId}`;
}

// ✅ GOOD: Pure slug generator
export function generateTournamentSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')  // Remove accents
    .replace(/[^a-z0-9]+/g, '-')      // Replace non-alphanumeric with dash
    .replace(/^-|-$/g, '');           // Remove leading/trailing dashes
}

// ❌ BAD: Depends on browser/window
export function getShareUrl(): string {
  return window.location.href;  // Side effect!
}
```

---

## Forbidden in Utils

### ❌ DO NOT: Business Logic

```typescript
// ❌ FORBIDDEN: Scoring logic should be in src/server/tournament-logic/
export function calculateLeagueStandings(matches: Match[]): Standing[] {
  // ... scoring + ranking ...
}

// Instead, put in:
// src/server/tournament-logic/scoring.ts
```

**Why?** Business logic changes with requirements. It's not a utility; it's core logic that needs its own module.

### ❌ DO NOT: API Clients

```typescript
// ❌ FORBIDDEN: API calls should be in tRPC routers
export async function updateMatch(id: string, goals: number): Promise<Match> {
  return fetch(`/api/trpc/match.update`, { ... }).json();
}

// Instead, use:
// export const updateMatch = protectedProcedure.mutation(...)
```

**Why?** API logic belongs in routers where it can validate, check auth, log audits, etc.

### ❌ DO NOT: State Management

```typescript
// ❌ FORBIDDEN: State belongs in Zustand stores
export function setUserRole(role: string): void {
  useUserStore.setState({ role });
}

// Instead, in your store:
// export const useUserStore = create((set) => ({
//   setRole: (role) => set({ role })
// }))
```

**Why?** State updates should be coordinated by stores, not scattered in utils.

### ❌ DO NOT: Side Effects

```typescript
// ❌ FORBIDDEN: Utilities should not have side effects
export function logTournamentCreation(tournament: Tournament): void {
  db.auditLog.create({ entityType: 'tournament', entityId: tournament.id });
}

// Instead, handle in the tRPC router:
// export const createTournament = protectedProcedure.mutation(async ({ input, ctx }) => {
//   const tournament = await db.tournament.create(...);
//   await logAudit({ entityType: 'tournament', entityId: tournament.id, ... });
//   return tournament;
// })
```

**Why?** Utilities should be reusable. Side effects make them one-use functions.

### ❌ DO NOT: Database Access

```typescript
// ❌ FORBIDDEN: DB access should be in tRPC routers or services
export function getTeamsForTournament(tournamentId: string): Team[] {
  return db.team.findMany({ where: { tournamentId } });
}

// Instead:
// export const getTeams = publicProcedure.input(...).query(async ({ input }) => {
//   return db.team.findMany({ where: { tournamentId: input.id } });
// })
```

**Why?** DB access requires auth checks, audit logging, error handling—all belong in routers.

---

## File Organization

```
src/
├── lib/
│   ├── utils/
│   │   ├── formatters.ts           # Date, number, string formatting
│   │   ├── constants.ts             # Enums, config, validation rules
│   │   ├── types.ts                 # Type guards, assertions
│   │   ├── math.ts                  # Pure calculations
│   │   ├── arrays.ts                # Array/object manipulation
│   │   ├── urls.ts                  # URL building
│   │   └── rbac.ts                  # Role checking (pure)
│   └── (other non-util modules)
│
└── server/
    ├── api/
    │   └── routers/                 # tRPC routers (has DB access, side effects)
    ├── tournament-logic/            # Business logic for scoring, rankings
    │   ├── scoring.ts
    │   ├── bracket-generation.ts
    │   └── standings-calculation.ts
    ├── utils/                       # Backend utilities (DB-adjacent but pure)
    │   ├── audit-log.ts             # Pure audit log formatting
    │   └── validators.ts            # Input validation (pure, no DB)
    └── middleware/                  # Auth, validation, logging
        ├── auth.ts
        ├── validation.ts
        └── audit.ts
```

---

## Testing Utils

### Unit Test Rule: Utils = Pure Functions

```typescript
describe('formatGoalDifference', () => {
  it('should return +X for positive difference', () => {
    expect(formatGoalDifference(5, 2)).toBe('+3');
  });
  
  it('should return -X for negative difference', () => {
    expect(formatGoalDifference(2, 5)).toBe('-3');
  });
  
  it('should return 0 for zero difference', () => {
    expect(formatGoalDifference(3, 3)).toBe('0');
  });
});

// ✅ GOOD: No mocks, no setup, no teardown
// ✅ Pure function = simple tests
```

### Forbidden Test Pattern: Mocking State

```typescript
// ❌ BAD: If your util requires mocking Zustand, it's not pure
vi.mock('@/stores/userStore', () => ({
  useUserStore: {
    getState: () => ({ role: 'creator' })
  }
}));

export function getUserRole(): string {
  return useUserStore.getState().role;  // ❌ Not a pure utility
}
```

---

## Code Review Checklist for Utils

When reviewing a new utility function, ask:

- [ ] Is it pure? (Same input → always same output?)
- [ ] Does it have side effects? (Database, API, console.log, mutations?)
- [ ] Is it reused? (Used in 2+ places?)
- [ ] Could it belong elsewhere? (Business logic → tournament-logic/, API → routers/)
- [ ] Does it depend on app state? (Zustand, context, window?)
- [ ] Is it tested? (Unit tests with no mocks?)

**If all 6 are ✅, it's a valid utility.**  
**If 2+ are ❌, it shouldn't be in utils.**

---

## Examples: Where Should This Code Go?

### Example 1: Calculating Standings

```typescript
// ❌ NOT in utils/
export function calculateStandings(matches: Match[]): Standing[] { ... }

// ✅ INSTEAD in src/server/tournament-logic/standings.ts
export function calculateStandings(matches: Match[]): Standing[] { ... }
```

**Reason:** It's business logic, not a generic utility.

### Example 2: Formatting a Player Name

```typescript
// ✅ OK in utils/
export function formatPlayerName(firstName: string, lastName: string): string {
  return `${lastName}, ${firstName}`;
}

// Reused in:
// - Tournament cards
// - Match result display
// - Team roster
```

**Reason:** Pure formatter, reused 3+ places.

### Example 3: Getting User Role

```typescript
// ❌ NOT in utils/ (it's a side effect)
export function getUserRole(): string {
  return useUserStore.getState().role;
}

// ✅ INSTEAD:
// In Zustand store:
export const useUserStore = create((set) => ({
  role: null,
  getRole: () => useUserStore.getState().role
}));

// In component:
const role = useUserStore(s => s.role);
```

**Reason:** Store access is a side effect. Let stores manage their own state.

### Example 4: Validating Email

```typescript
// ✅ OK in utils/
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Used in:
// - Frontend form validation
// - Backend input validation
```

**Reason:** Pure validation, reused on client + server.

---

## Summary

**Utils are for:**
- ✅ Formatters (dates, numbers, strings)
- ✅ Constants (enums, config)
- ✅ Type guards (type narrowing)
- ✅ Pure math (calculations)
- ✅ Array/object helpers (grouping, sorting)
- ✅ URL building
- ✅ Generic validation (email, URL format)

**Utils are NOT for:**
- ❌ Business logic (scoring, rankings)
- ❌ API clients (use tRPC)
- ❌ State management (use Zustand)
- ❌ Side effects (DB, API, console)

**The Test:** If you need to mock or setup before using it, it's not a pure utility.
