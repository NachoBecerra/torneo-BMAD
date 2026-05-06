---
story_id: "1.1"
story_key: "1-1-inicializar-proyecto-con-t3-stack"
epic: "1 - Infraestructura Base, Authentication, RBAC & i18n"
status: "ready-for-dev"
priority: "P0 - Critical Path"
estimated_points: "5"
created_date: "2026-05-05"
created_by: "Story Context Engine"
---

# Story 1.1: Inicializar Proyecto con T3 Stack

## 🎯 User Story

**As a** Developer  
**I want to** bootstrap the project using T3 Stack with Next.js, Prisma, NextAuth.js, and TypeScript  
**So that** we have a solid foundation with type-safety, testing, and best practices pre-configured.

---

## 📋 Acceptance Criteria (BDD Format)

### Criterion 1: Project Initialization

**Given** an empty repository (no existing Next.js or Node.js project)  
**When** I run the T3 Stack initialization command with specified selections  
**Then** the project is initialized with all dependencies installed and development server runs on port 3000

**And** `npm run dev` starts the application without errors  
**And** TypeScript strict mode is enabled (`"strict": true` in tsconfig.json)  
**And** ESLint and Prettier are pre-configured and linting passes  
**And** `npm run test` runs Jest tests (even if empty initially)

### Criterion 2: T3 Stack Selections

**Given** T3 initialization wizard runs  
**When** I provide the following selections:
```
✔ Would you like to use TypeScript? › Yes
✔ Which package manager do you want to use? › npm
✔ Would you like to use Next.js App Router? › Yes
✔ Would you like to use Tailwind CSS? › Yes
✔ Would you like to use tRPC? › Yes
✔ Would you like to use NextAuth.js? › Yes
✔ Would you like to use Prisma? › Yes
✔ Would you like to use Docker? › No (optional for MVP)
✔ What should your project be named? › torneo-bmad
```
**Then** all selected frameworks and libraries are installed with correct versions

### Criterion 3: Environment Setup

**Given** project is initialized  
**When** I check environment files  
**Then** the following files exist and are properly configured:
- `.env.example` — template with required environment variables
- `.env.local` — local development environment (git-ignored)
- `tsconfig.json` — TypeScript configuration with strict mode enabled
- `prettier.config.js` — Prettier code formatting configuration *(T3 Stack convention; `.prettierrc` deprecated in favor of JS config)*
- `eslint.config.js` — ESLint flat config rules *(ESLint 9 convention; `.eslintrc.json` is deprecated)*
- `next.config.js` — Next.js configuration

### Criterion 4: Core Folder Structure

**Given** T3 Stack is initialized  
**When** I examine the project structure  
**Then** the following directories and key files exist:
```
torneo-bmad/
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── _components/  # Co-located components (T3 convention)
│   │   └── api/          # API routes (tRPC, webhooks)
│   ├── server/           # Backend logic (tRPC routers, Prisma, auth)
│   │   ├── api/
│   │   ├── auth/         # Auth config + instance (T3 convention)
│   │   │   ├── config.ts
│   │   │   └── index.ts
│   │   └── db.ts
│   ├── styles/           # Global CSS, Tailwind
│   └── trpc/             # tRPC client/server setup
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── migrations/       # Database migration files (auto-generated)
├── public/               # Static assets
├── .env.example          # Environment template
├── .env.local            # Local env (git-ignored)
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config (strict mode)
├── next.config.js        # Next.js config
├── jest.config.js        # Jest testing config
├── eslint.config.js      # ESLint flat config (ESLint 9)
├── prettier.config.js    # Prettier config (T3 convention)
└── README.md             # Project documentation
```

### Criterion 5: Development Server

**Given** project is fully initialized  
**When** I run `npm run dev`  
**Then** the application starts successfully on http://localhost:3000  
**And** I can view the default T3 welcome page in a browser  
**And** Hot Module Replacement (HMR) works (code changes auto-reload)  
**And** No TypeScript compilation errors appear in console

### Criterion 6: Testing Setup

**Given** Jest is configured in T3 Stack  
**When** I run `npm run test`  
**Then** Jest test runner launches successfully  
**And** Test discovery finds any existing test files  
**And** Test output shows 0 failures (no tests exist yet, which is expected)  
**And** Test watch mode works: `npm run test -- --watch`

### Criterion 7: Linting & Code Formatting

**Given** ESLint and Prettier are configured  
**When** I run `npm run lint`  
**Then** linting completes without errors  
**And** `npm run format` (or `prettier --write .`) formats code correctly  
**And** Git pre-commit hooks can be optionally configured for auto-linting

---

## 🏗️ Technical Architecture Context

### T3 Stack Component Stack (Exact Versions to Install)

Based on the project architecture decisions, the T3 Stack selections establish:

| Layer | Framework | Version | Purpose |
|-------|-----------|---------|---------|
| **Frontend Framework** | Next.js 15+ | Latest | App Router, SSR, API Routes |
| **Language** | TypeScript 5+ | Latest | Type-safe development, strict mode |
| **Styling** | Tailwind CSS 4+ | Latest | Utility-first CSS, responsive design |
| **API Framework** | tRPC 11+ | Latest | End-to-end type-safe API |
| **Auth Integration** | NextAuth.js 5+ | Latest | Session management, OAuth integration |
| **ORM** | Prisma 6+ | Latest | Type-safe database access, migrations |
| **Testing Framework** | Jest 29+ | Latest | Unit and integration testing |
| **Linting** | ESLint 9+ | Latest | Code quality |
| **Code Formatting** | Prettier 3+ | Latest | Consistent code style |

**Critical:** T3 handles all version alignment automatically. Do NOT manually adjust versions — let the T3 installer select compatible versions.

### Architecture Compliance Checklist

✅ **Type-Safety End-to-End:**
- TypeScript strict mode enabled
- tRPC ensures type-safe API contracts between frontend/backend
- Prisma provides type-safe database access

✅ **Next.js 15+ App Router (not Pages Router):**
- All routes go in `src/app/`
- API routes: `src/app/api/[route]/route.ts`
- Server Components by default, Client Components with `"use client"`

✅ **Database Ready:**
- Prisma schema located at `prisma/schema.prisma`
- PostgreSQL will be configured in Story 1.2
- Migrations folder: `prisma/migrations/` (auto-generated)

✅ **Authentication Ready:**
- NextAuth.js setup in `src/server/auth.ts` (scaffolding created)
- Keycloak integration deferred to Story 1.4

✅ **Real-Time Preparation:**
- WebSocket files can be created in `src/app/api/ws/` (Story 5.1)
- Redis client to be added in Story 5.3

✅ **Testing Framework:**
- Jest configured for unit/integration tests
- No tests yet; first test added in Story 1.2 (Prisma schema tests)

---

## 🛠️ Developer Implementation Guide

### Step 1: Initialize T3 Stack (5 min)

**Run this command in your terminal:**

```bash
npm create t3-app@latest torneo-bmad
```

**When prompted, select:**
```
✔ Would you like to use TypeScript? › Yes
✔ Which package manager do you want to use? › npm
✔ Would you like to use Next.js App Router? › Yes
✔ Would you like to use Tailwind CSS? › Yes
✔ Would you like to use tRPC? › Yes
✔ Would you like to use NextAuth.js? › Yes
✔ Would you like to use Prisma? › Yes
✔ Would you like to use Docker? › No
✔ What should your project be named? › torneo-bmad
```

**Why these selections:**
- **TypeScript:** Required for type-safe development (per architecture)
- **App Router:** Next.js 15+ standard, better performance and structure
- **Tailwind CSS:** Mobile-first, responsive design (NFR18 compliance)
- **tRPC:** End-to-end type safety (critical for API design)
- **NextAuth.js:** Foundation for Keycloak + OAuth integration (Story 1.4)
- **Prisma:** Type-safe ORM, audit trail support (Story 1.3)
- **No Docker:** Not needed for local MVP development

### Step 2: Verify Installation (3 min)

Navigate to the project directory and verify all setup:

```bash
cd torneo-bmad

# Check Node.js version (should be 18+ for Next.js 15)
node --version

# Verify npm packages
npm list next typescript prisma next-auth

# Try running development server
npm run dev
```

**Expected output:**
```
> dev
> next dev

  ▲ Next.js 15.x.x
  - Local:        http://localhost:3000
  - Environments: .env.local
  
▲ Ready in 3.2s
```

Visit http://localhost:3000 in browser → should see T3 Stack welcome page.

### Step 3: Verify TypeScript Strict Mode (2 min)

Open `tsconfig.json` and confirm:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitAny": true,
    "noImplicitThis": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

If `"strict": true` is present, all these settings are enabled automatically. ✓

### Step 4: Verify ESLint & Prettier (2 min)

Check that `.eslintrc.json` and `.prettierrc` exist:

```bash
# Check ESLint
npm run lint

# Expected: "✔ No ESLint errors" or similar (0 errors expected in fresh project)

# Check Prettier
npm run format

# Expected: Prettier runs and formats files (should be minimal changes on fresh code)
```

### Step 5: Initialize Git & Create Initial Commit (3 min)

```bash
# Initialize git (if not already done)
git init

# Create .gitignore (T3 should provide this)
# Ensure .env.local is in .gitignore (never commit secrets)

# Stage and commit
git add .
git commit -m "chore: initialize T3 Stack project with Next.js 15, Prisma, NextAuth, tRPC"
```

### Step 6: Verify Testing Setup (2 min)

Check `jest.config.js` and `package.json` scripts:

```bash
# Verify jest.config.js exists
cat jest.config.js

# Run Jest (should find 0 tests, exit cleanly)
npm run test -- --passWithNoTests

# Expected output:
# PASS  [no test files found]
# Test Suites: 0 passed, 0 total
# Tests:       0 passed, 0 total
```

---

## 🎯 Acceptance Testing Checklist

**Before marking Story as DONE, verify:**

- [ ] `npm run dev` starts on http://localhost:3000 without errors
- [ ] T3 welcome page loads in browser
- [ ] TypeScript strict mode enabled in `tsconfig.json`
- [ ] `npm run lint` passes with 0 errors
- [ ] `npm run test` runs (even with 0 tests) without errors
- [ ] Hot Module Replacement works (edit page.tsx, refresh browser auto-reflects change)
- [ ] All key files exist: `tsconfig.json`, `next.config.js`, `eslint.config.js`, `prettier.config.js`, `jest.config.js`
- [ ] Prisma schema file exists at `prisma/schema.prisma` (basic schema, will be expanded in Story 1.2)
- [ ] NextAuth.js skeleton exists at `src/server/auth/` (config.ts + index.ts; will be extended in Story 1.4)
- [ ] `.env.local` and `.env.example` files present (PostgreSQL config will be added in Story 1.2)
- [ ] Initial commit created with message referencing T3 Stack initialization

---

## 📌 Critical Notes for Developer

### Do NOT Deviate from T3 Stack Selections

The T3 Stack installer creates a **carefully balanced** project setup with compatible versions and configurations. If you modify versions manually or skip selections:
- **Dependency conflicts** may occur (npm install fails)
- **Type mismatches** between frameworks break type-safety promise
- **Build errors** at compile time are hard to debug

**Trust the T3 installer.** It handles all compatibility.

### Database Will Be Configured in Story 1.2

This story creates the **Prisma folder structure** and basic config. Database connection details (PostgreSQL, .env variables) are added in **Story 1.2: Configurar PostgreSQL y Prisma Schema Base**. You do NOT need to configure DB now.

### Authentication Skeleton for Story 1.4

NextAuth.js is installed and `src/server/auth.ts` has basic scaffolding. **Do NOT** integrate Keycloak yet — that's Story 1.4. This story simply ensures the auth framework is ready to use.

### Hot Module Replacement (HMR) is Critical

During development, changing a file should auto-refresh the browser. If HMR isn't working:
1. Stop `npm run dev`
2. Delete `.next/` folder
3. Run `npm run dev` again
4. If still broken, check Node.js version (must be 18+)

### Git Commit Message Convention

Use conventional commits for clarity:
```
chore: initialize T3 Stack project with Next.js 16, Prisma, NextAuth, tRPC

This story sets up the foundational project structure with:
- Next.js 15+ App Router (type-safe)
- TypeScript strict mode enabled
- Prisma ORM ready (database config in Story 1.2)
- NextAuth.js scaffolding (Keycloak integration in Story 1.4)
- Jest testing framework
- ESLint + Prettier for code quality
- Development server running on port 3000

All acceptance criteria met. Ready for Story 1.2: Database configuration.
```

---

## 🔗 Next Story Dependencies

**Next Story:** [Story 1.2: Configurar PostgreSQL y Prisma Schema Base](./1-2-configurar-postgresql-y-prisma-schema-base.md)

This story creates the project scaffold. Story 1.2 will:
- Add PostgreSQL connection to `.env.local`
- Define core Prisma schema (User, Tournament, Team, Match, Standings, Bracket entities)
- Create initial migration
- Add database tests

**Blocking Dependencies:** None — this story stands alone

**Affected Stories:** All subsequent stories depend on this foundation (1.2 → 1.3 → ... → 5.1, 6A.1, etc.)

---

## 📊 Story Metadata

| Field | Value |
|-------|-------|
| **Story ID** | 1.1 |
| **Story Key** | 1-1-inicializar-proyecto-con-t3-stack |
| **Epic** | Epic 1: Infraestructura Base, Authentication, RBAC & i18n |
| **Estimated Story Points** | 5 |
| **Priority** | P0 - Critical Path (blocks all other implementation) |
| **Created** | 2026-05-05 |
| **Status** | ready-for-dev |
| **Expected Duration** | 30-45 minutes (mostly automated T3 setup) |
| **Testing Framework** | Jest (installed, 0 tests needed for this story) |
| **Deployment** | N/A (setup-only story, no deployment) |

---

## ✅ Story Completion Criteria

This story is **DONE** when:

1. **Project Initialized:** `npm create t3-app` command executed with correct selections
2. **Dev Server Running:** `npm run dev` starts on http://localhost:3000
3. **TypeScript Strict Mode:** Confirmed in `tsconfig.json`
4. **Linting Clean:** `npm run lint` passes with 0 errors
5. **Testing Framework:** Jest installed, `npm run test` runs successfully
6. **Git Committed:** Initial commit with message "chore: initialize T3 Stack project..."
7. **All Acceptance Criteria Met:** Every AC from section "Acceptance Criteria (BDD Format)" verified
8. **Status Updated:** Story moved from `backlog` → `ready-for-dev` in `sprint-status.yaml`

**When all above are complete, mark story as DONE and proceed to dev-story workflow.**

---

## 🚀 Quick Reference Commands

```bash
# Initialize
npm create t3-app@latest torneo-bmad

# Navigate
cd torneo-bmad

# Start dev server
npm run dev

# Run tests
npm run test

# Run linting
npm run lint

# Format code
npm run format

# Verify installation
npm list next typescript prisma next-auth

# View git status
git status

# Commit
git add .
git commit -m "chore: initialize T3 Stack project..."
```

---

**Story Context Created By:** BMad Create Story Skill  
**Context Completion Date:** 2026-05-05  
**Ready for Development:** ✅ Yes

---

## 🔍 Review Findings

> Code review ejecutado el 2026-05-05. 21 patches · 8 deferred · 6 dismissed.

### Decision-Needed (resueltos)

- [x] [Review][Decision] Next.js 15.x vs spec 16+ — **Resuelto:** Aceptar 15.x, actualizar spec a "Next.js 15+" [D1→P21]

### Patches

- [x] [Review][Patch] AUTH_SECRET bypassable con string vacío en prod — interacción `emptyStringAsUndefined` anula validación [`src/env.js:2`]
- [x] [Review][Patch] `Post.id` usa `Int @id @default(autoincrement())` — IDs secuenciales enumerables por API [`prisma/schema.prisma:21`]
- [x] [Review][Patch] `timingMiddleware` llama `console.log` en producción — solo el delay está gateado a dev [`src/server/api/trpc.ts:42-46`]
- [x] [Review][Patch] `timingMiddleware` sin `try/finally` — el tiempo no se registra cuando hay error [`src/server/api/trpc.ts:34-49`]
- [x] [Review][Patch] `layout.tsx` tiene metadata T3 por defecto ("Create T3 App") [`src/app/layout.tsx:8-12`]
- [x] [Review][Patch] `src/server/db.ts` importa con ruta relativa `../../generated/prisma` en lugar del alias `~/` [`src/server/db.ts:2`]
- [x] [Review][Patch] Script `db:generate` ejecuta `prisma migrate dev` — nombre engañoso (renombrado a `db:migrate:dev`) [`package.json:9`]
- [x] [Review][Patch] `LatestPost` usa `useSuspenseQuery` sin boundary `<Suspense>` envolvente [`src/app/_components/post.tsx` / `src/app/page.tsx`]
- [x] [Review][Patch] `getSecretMessage` es procedimiento demo T3 muerto — poluciona API surface [`src/server/api/routers/post.ts:35-37`]
- [x] [Review][Patch] `start-database.sh` parsea `DATABASE_URL` con `awk` — falla con contraseñas con `:` o `@` [`start-database.sh:3-5`]
- [x] [Review][Patch] `Post.name` sin `.trim()` — nombres con solo espacios en blanco se persisten [`src/server/api/routers/post.ts:17`]
- [x] [Review][Patch] Session callback falla con TypeError si usuario es eliminado post-emisión de token [`src/server/auth/config.ts:41-48`]
- [x] [Review][Patch] `createPost.mutate()` sin handler `onError` — falla silenciosamente [`src/app/_components/post.tsx:12-17`]
- [x] [Review][Patch] `utils.post.invalidate()` rejection no manejada en `onSuccess` [`src/app/_components/post.tsx:14`]
- [x] [Review][Patch] `void api.post.getLatest.prefetch()` descarta rejection en SSR — puede crashear render [`src/app/page.tsx:9`]
- [x] [Review][Patch] `VERCEL_URL` con trailing slash genera URL doble barra en endpoint tRPC [`src/trpc/react.tsx:68`]
- [x] [Review][Patch] Relación `Post → User` sin `onDelete: Cascade` — filas huérfanas al eliminar usuario [`prisma/schema.prisma:27`]
- [x] [Review][Patch] Jest no instalado — sin script `npm run test` ni `jest.config.js` [`package.json`]
- [x] [Review][Patch] Sin script `npm run format` (solo `format:check` y `format:write`) [`package.json`]
- [x] [Review][Patch] `generated/prisma/` (cliente auto-generado de Prisma) commiteado al repositorio [`generated/prisma/`]
- [x] [Review][Patch] Spec indica "Next.js 16+" — actualizar a "Next.js 15+" para reflejar versión real instalada ✅

### Deferred

- [x] [Review][Defer] Discord provider y credenciales son placeholder [`src/server/auth/config.ts`] — deferred, pre-existing — reemplazado por Keycloak en Story 1.4
- [x] [Review][Defer] Sin modelos RBAC en schema (Role, Permission, UserRole) [`prisma/schema.prisma`] — deferred, pre-existing — Story 1.5
- [x] [Review][Defer] `next.config.js` sin headers de seguridad ni routing i18n [`next.config.js`] — deferred, pre-existing — Stories 1.7, 1.8
- [x] [Review][Defer] `next-auth` beta `5.0.0-beta.25` pinneada [`package.json`] — deferred, pre-existing — no hay v5 estable en T3 aún
- [x] [Review][Defer] `lang="en"` hardcoded en layout — multilingual app [`src/app/layout.tsx`] — deferred, pre-existing — Story 1.8
- [x] [Review][Defer] Sin infraestructura de audit trail en ningún modelo [`prisma/schema.prisma`] — deferred, pre-existing — Story 1.3
- [x] [Review][Defer] `User.email` nullable — sistema de torneos necesita email requerido [`prisma/schema.prisma`] — deferred, pre-existing — Story 1.5
- [x] [Review][Defer] `AUTH_DISCORD_ID/SECRET` requeridos crashearán CI sin Discord env vars — deferred, pre-existing — se resuelve en Story 1.4

---

### Review Pass 2 — 2026-05-05 (commit 87b1225)

> Revisión del segundo commit: actualización de scripts de migración, jest, dependencias de testing y ajustes de configuración.

#### Decision-Needed

- [x] [Review][Decision] `src/app/_components/` vs `src/components/` — **Resuelto D1-A:** mantener convención T3 (`src/app/_components/`); el prefijo `_` evita colisión con rutas de Next.js App Router. Spec actualizada.
- [x] [Review][Decision] `src/server/auth/` (directorio) vs `src/server/auth.ts` (archivo) — **Resuelto D2-A:** mantener directorio T3 (`auth/config.ts` + `auth/index.ts`); más mantenible cuando auth crezca en Stories 1.4/1.5. Spec actualizada.
- [x] [Review][Decision] `eslint.config.js` vs `.eslintrc.json` — **Resuelto D3-A:** mantener flat config (`eslint.config.js`); `.eslintrc.json` está deprecado en ESLint 9. Spec actualizada.
- [x] [Review][Decision] `prettier.config.js` vs `.prettierrc` — **Resuelto D4-A:** mantener `prettier.config.js`; equivalente a `.prettierrc` y es la convención T3. Spec actualizada.

#### Patches

- [x] [Review][Patch] `ts-jest@^29.4.9` incompatible con `jest@^30.3.0` — eliminado `ts-jest`; `next/jest` usa SWC por defecto [`package.json`]
- [x] [Review][Patch] Shell injection en `start-database.sh` — `$DATABASE_URL` ahora se pasa como `sys.argv[1]`, no interpolado [`start-database.sh:18-20`]
- [x] [Review][Patch] `start-database.sh`: `u.port` y `u.password` retornan `"None"` — añadido `or ''` y `or 5432` como fallback [`start-database.sh:18-20`]
- [x] [Review][Patch] Zod `.min(1).trim()` orden incorrecto — corregido a `.trim().min(1)` [`src/server/api/routers/post.ts`]
- [x] [Review][Patch] `t._config.isDev` es API interna privada de tRPC — reemplazado con `process.env.NODE_ENV !== "production"` [`src/server/api/trpc.ts`]
- [x] [Review][Patch] Jest sin `moduleNameMapper` para alias `~/` — añadido `"^~/(.*)$": "<rootDir>/src/$1"` [`jest.config.js`]
- [x] [Review][Patch] Estado de error no limpiado al iniciar nueva mutación — añadido `onMutate: () => setError(null)` [`src/app/_components/post.tsx`]
- [x] [Review][Patch] Falta newline al final de `package.json` — corregido [`package.json`]

#### Deferred

- [x] [Review][Defer] `testEnvironment: "jsdom"` aplicado globalmente en Jest — tests server-side futuros (tRPC, Prisma) necesitarán entorno `node` [`jest.config.js`] — deferred, pre-existing — refactorizar en Story 1.2 cuando se agreguen primeros tests de servidor
- [x] [Review][Defer] `<Suspense>` alrededor de `LatestPost` sin `ErrorBoundary` compañero — errores de render propagan al error boundary padre [`src/app/page.tsx`] — deferred, pre-existing — añadir ErrorBoundary en Story 6A
- [x] [Review][Defer] `prisma/migrations/` no creado manualmente — se genera automáticamente con `prisma migrate dev` [`prisma/`] — deferred, pre-existing — Story 1.2
- [x] [Review][Defer] Script `format` duplica exactamente `format:write` — confusión para contribuidores [`package.json`] — deferred, pre-existing — limpiar en siguiente oportunidad
- [x] [Review][Defer] `next-auth` vulnerable (email misdelivery) — fix requiere `next-auth@5.0.0-beta.31` fuera del rango declarado — deferred, monitorear al actualizar en Story 1.4
- [x] [Review][Defer] `postcss` (<8.5.10) XSS via `</style>` — fix rompe Next.js (regresa a v9) — deferred, pre-existing en dependencias transitivas de Next.js
