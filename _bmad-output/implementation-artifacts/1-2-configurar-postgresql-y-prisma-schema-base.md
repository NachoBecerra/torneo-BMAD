---
story_id: "1.2"
story_key: "1-2-configurar-postgresql-y-prisma-schema-base"
epic: "1 - Infraestructura Base, Authentication, RBAC & i18n"
status: "done"
priority: "P0 - Critical Path"
estimated_points: "5"
created_date: "2026-05-05"
created_by: "Story Context Engine"
---

# Story 1.2: Configurar PostgreSQL y Prisma Schema Base

## 🎯 User Story

**As a** Developer  
**I want to** configure PostgreSQL connection and create initial Prisma schema with core domain entities  
**So that** database operations are type-safe, migrations are automated, and subsequent stories have the correct data foundation to build upon.

---

## 📋 Acceptance Criteria (Formato BDD)

### Criterio 1: Conexión PostgreSQL Verificada

**Given** proyecto T3 Stack inicializado con Prisma (Story 1.1 completada)  
**When** configuro `DATABASE_URL` en `.env.local` con una connection string PostgreSQL válida  
**Then** `npm run db:push` ejecuta sin errores  
**And** `npx prisma studio` lanza y muestra las tablas vacías en `http://localhost:5555`  
**And** La conexión funciona desde el código del servidor vía `src/server/db.ts`

### Criterio 2: Schema Prisma con Entidades de Dominio Base

**Given** Prisma configurado con base de datos PostgreSQL  
**When** actualizo `prisma/schema.prisma` con las entidades del dominio  
**Then** el schema incluye los siguientes modelos con sus campos esenciales:

**User** (extendido desde NextAuth base):
- `id String @id @default(cuid())`
- `name String?`, `email String? @unique`, `emailVerified DateTime?`, `image String?`
- Campos añadidos: `role UserRole @default(SPECTATOR)` (enum: CREATOR, ADMIN, SPECTATOR)
- `createdAt DateTime @default(now())`, `updatedAt DateTime @updatedAt`
- Relaciones: `accounts Account[]`, `sessions Session[]`, `tournaments Tournament[]`, `auditLogs AuditLog[]`

**Tournament**:
- `id String @id @default(cuid())`
- `name String`, `description String?`
- `state TournamentState @default(EN_FORMACION)` (enum: EN_FORMACION, PUBLICADO, EN_JUEGO, APLAZADO, SUSPENDIDO, FINALIZADO)
- `modeType TournamentModeType` (enum: LEAGUE, SINGLE_ELIM, HYBRID_BASIC, HYBRID_ADVANCED)
- `modeConfig Json` (configuración dinámica del modo)
- `tiebreakerConfig Json @default("[]")` (array de criterios de desempate)
- `tiebreakerLocked Boolean @default(false)`
- `createdById String`, relación a `User`
- `createdAt DateTime @default(now())`, `updatedAt DateTime @updatedAt`
- Relaciones: `createdBy User`, `teams TournamentTeam[]`, `matches Match[]`, `fields Field[]`

**Team** (library compartida):
- `id String @id @default(cuid())`
- `name String`, `locality String?`, `shieldImage String?`
- `ownerId String`, relación a `User`
- `active Boolean @default(true)`
- `createdAt DateTime @default(now())`, `updatedAt DateTime @updatedAt`
- Relaciones: `owner User`, `tournamentTeams TournamentTeam[]`

**TournamentTeam** (tabla de unión Tournament ↔ Team):
- `id String @id @default(cuid())`
- `tournamentId String`, `teamId String`
- `groupName String?` (para torneos con grupos)
- `createdAt DateTime @default(now())`
- `@@unique([tournamentId, teamId])`

**Field** (library de campos):
- `id String @id @default(cuid())`
- `name String`, `locality String?`
- `ownerId String`, relación a `User`
- `active Boolean @default(true)`
- `createdAt DateTime @default(now())`, `updatedAt DateTime @updatedAt`

**Match**:
- `id String @id @default(cuid())`
- `tournamentId String`, relación a `Tournament`
- `homeTeamId String?`, `awayTeamId String?` (nullable para slots vacíos)
- `homeGoals Int?`, `awayGoals Int?`
- `state MatchState @default(PENDING)` (enum: PENDING, IN_PROGRESS, COMPLETED, POSTPONED)
- `version Int @default(1)` (optimistic locking)
- `scheduledAt DateTime?`, `fieldId String?`
- `round Int?`, `groupName String?`
- `createdAt DateTime @default(now())`, `updatedAt DateTime @updatedAt`

**Standings**:
- `id String @id @default(cuid())`
- `tournamentId String`, `teamId String`
- `groupName String?`
- `played Int @default(0)`, `won Int @default(0)`, `drawn Int @default(0)`, `lost Int @default(0)`
- `goalsFor Int @default(0)`, `goalsAgainst Int @default(0)`
- `points Int @default(0)`
- `version Int @default(1)` (optimistic locking)
- `updatedAt DateTime @updatedAt`
- `@@unique([tournamentId, teamId])`

**AuditLog**:
- `id String @id @default(cuid())`
- `entityType String` (ej: "match", "tournament", "standings")
- `entityId String`
- `action AuditAction` (enum: CREATE, UPDATE, DELETE, ATTEMPTED_FORBIDDEN)
- `changedById String`, relación a `User`
- `changedAt DateTime @default(now())`
- `beforeState Json?` (null para CREATE)
- `afterState Json`
- `reason String?`
- `@@index([entityType, entityId])`, `@@index([changedAt])`

### Criterio 3: Migración Inicial Exitosa

**Given** schema con todos los modelos definidos  
**When** ejecuto `npm run db:migrate:dev -- --name init`  
**Then** crea la carpeta `prisma/migrations/` con el archivo de migración  
**And** migración aplica sin errores en PostgreSQL  
**And** todas las tablas son visibles en Prisma Studio

### Criterio 4: Eliminación del Modelo `Post` de T3 por Defecto

**Given** el modelo `Post` fue generado por T3 Stack (no es parte del dominio)  
**When** actualizo el schema  
**Then** el modelo `Post` y su router tRPC de ejemplo (`src/server/api/routers/post.ts`) son eliminados  
**And** `src/server/api/root.ts` no referencia el router `post`  
**And** `src/app/_components/post.tsx` es eliminado o refactorizado para no depender del modelo `Post`  
**And** el servidor Next.js arranca sin errores TypeScript tras la limpieza

### Criterio 5: Tests de Validación del Schema

**Given** schema Prisma con todas las entidades  
**When** ejecuto `npm run test`  
**Then** los tests de validación del schema pasan:
- Test: Se puede crear un `User` y leer su `role` (por defecto SPECTATOR)
- Test: Se puede crear un `Tournament` con `modeType: LEAGUE` y `modeConfig` válido
- Test: Se puede crear un `Match` con `state: PENDING` y `version: 1`
- Test: Los índices en `AuditLog` están presentes en el schema

### Criterio 6: Variables de Entorno Documentadas

**Given** nueva variable de entorno `DATABASE_URL` requerida  
**When** reviso los archivos de configuración  
**Then** `.env.example` incluye `DATABASE_URL` con formato de ejemplo:
```
DATABASE_URL="postgresql://user:password@localhost:5432/torneo_bmad?schema=public"
```
**And** `.env.local` (git-ignorado) contiene la `DATABASE_URL` real para desarrollo local  
**And** `src/env.js` valida que `DATABASE_URL` está definida en el schema Zod del servidor

---

## 🏗️ Contexto Arquitectónico

### Lo que ya existe (Story 1.1 - NO ROMPER)

El proyecto `torneo-bmad-next` ya tiene:
- T3 Stack con Next.js 15.5.15, Prisma 6.19.3, NextAuth 5.0.0-beta.25
- `prisma/schema.prisma` con modelos NextAuth base: `Account`, `Session`, `User`, `VerificationToken`
- `src/generated/prisma/` — cliente Prisma generado (se regenerará automáticamente)
- `src/server/db.ts` — instancia del cliente Prisma
- `src/server/auth/` — config NextAuth (no tocar en esta historia)
- `src/server/api/routers/post.ts` — router de ejemplo a ELIMINAR
- `next.config.js`, `tsconfig.json`, `jest.config.js`, `prettier.config.js`, `eslint.config.js` — no modificar

### Archivos a CREAR en esta historia

```
prisma/
  schema.prisma          → MODIFICAR (extensión significativa del schema base)
  migrations/
    <timestamp>_init/
      migration.sql      → CREAR vía comando (auto-generado)

src/
  server/
    api/
      routers/
        tournament.ts    → CREAR (stub vacío, solo el router definido)
    db.ts               → NO MODIFICAR (ya existe y funciona)
  app/
    _components/
      post.tsx          → ELIMINAR (modelo Post eliminado)
  env.js               → MODIFICAR (añadir DATABASE_URL si no está)

__tests__/
  schema/
    prisma-schema.test.ts  → CREAR (tests de validación del schema)
```

### Archivos a ELIMINAR en esta historia

```
src/server/api/routers/post.ts     → eliminar router de ejemplo
src/app/_components/post.tsx       → eliminar componente de ejemplo
```

### Archivos a MODIFICAR en esta historia

```
prisma/schema.prisma               → extensión con entidades de dominio
src/server/api/root.ts             → eliminar referencia a postRouter
src/env.js                         → asegurar DATABASE_URL en schema Zod servidor
.env.example                       → añadir DATABASE_URL
```

---

## 🛡️ Guardianes Arquitectónicos (CRÍTICO - NO IGNORAR)

### 1. Mantener modelos NextAuth intactos

Los modelos `Account`, `Session`, `VerificationToken` son **REQUERIDOS** por NextAuth 5. No modificar sus campos existentes. Solo se puede **extender** `User` añadiendo campos nuevos.

```typescript
// ✅ CORRECTO: Extender User con campo nuevo
model User {
    id            String    @id @default(cuid())
    name          String?
    email         String?   @unique
    emailVerified DateTime?
    image         String?
    accounts      Account[]
    sessions      Session[]
    // Campos de dominio añadidos:
    role          UserRole  @default(SPECTATOR)  // ← NUEVO
    tournaments   Tournament[]                    // ← NUEVO
    auditLogs     AuditLog[]                      // ← NUEVO
    createdAt     DateTime  @default(now())        // ← NUEVO
    updatedAt     DateTime  @updatedAt             // ← NUEVO
}

// ❌ INCORRECTO: Modificar campos de NextAuth
model User {
    userId    String   // ← ROMPE NextAuth
    ...
}
```

### 2. Versioning para Optimistic Locking

Los modelos `Match` y `Standings` requieren `version Int @default(1)`. Este campo es la base del patrón de optimistic locking que usaremos en historias posteriores (administradores simultáneos). No omitirlo.

### 3. Patrón de generación del cliente Prisma

El proyecto ya usa `output = "../src/generated/prisma"` en el generator. No cambiar esto. El `postinstall` de `package.json` ya ejecuta `prisma generate` automáticamente.

### 4. Eliminar Post de forma limpia

El modelo `Post` tiene referencias cruzadas:
- `prisma/schema.prisma` — modelo y relación en User
- `src/server/api/routers/post.ts` — router tRPC
- `src/server/api/root.ts` — registro del router
- `src/app/_components/post.tsx` — componente

**Todos deben eliminarse/modificarse consistentemente** o TypeScript fallará.

### 5. `modeConfig` es Json (no tipado en DB)

El campo `Tournament.modeConfig Json` almacena configuración dinámica. La validación del schema se hace en capa de aplicación con Zod (en historias Epic 2). En Prisma es `Json` opaco. No crear tablas separadas para la configuración de modos.

### 6. `tiebreakerConfig` es un Array JSON de strings

El campo `tiebreakerConfig Json @default("[]")` almacenará algo como:
```json
["points", "goalsFor", "goalDifference", "headToHead"]
```
El orden del array importa — es el orden de criterios de desempate. El default vacío `"[]"` es correcto porque se configura en el Wizard (Epic 2).

### 7. `TournamentTeam` como tabla de unión explícita

No usar relación `@@relation` implícita entre Tournament y Team. La tabla de unión `TournamentTeam` es explícita porque necesitamos campo `groupName` para los grupos. Un equipo puede estar en múltiples torneos (FR4).

---

## 📂 Estructura del Schema Prisma (Referencia Completa)

```prisma
// prisma/schema.prisma

generator client {
    provider = "prisma-client-js"
    output   = "../src/generated/prisma"
}

datasource db {
    provider = "postgresql"
    url      = env("DATABASE_URL")
}

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────

enum UserRole {
    CREATOR
    ADMIN
    SPECTATOR
}

enum TournamentState {
    EN_FORMACION
    PUBLICADO
    EN_JUEGO
    APLAZADO
    SUSPENDIDO
    FINALIZADO
}

enum TournamentModeType {
    LEAGUE
    SINGLE_ELIM
    HYBRID_BASIC
    HYBRID_ADVANCED
}

enum MatchState {
    PENDING
    IN_PROGRESS
    COMPLETED
    POSTPONED
}

enum AuditAction {
    CREATE
    UPDATE
    DELETE
    ATTEMPTED_FORBIDDEN
}

// ─────────────────────────────────────────────
// MODELOS NEXTAUTH (NO MODIFICAR CAMPOS EXISTENTES)
// ─────────────────────────────────────────────

model Account {
    id                       String  @id @default(cuid())
    userId                   String
    type                     String
    provider                 String
    providerAccountId        String
    refresh_token            String? // @db.Text
    access_token             String? // @db.Text
    expires_at               Int?
    token_type               String?
    scope                    String?
    id_token                 String? // @db.Text
    session_state            String?
    user                     User    @relation(fields: [userId], references: [id], onDelete: Cascade)
    refresh_token_expires_in Int?

    @@unique([provider, providerAccountId])
    @@map("accounts")
}

model Session {
    id           String   @id @default(cuid())
    sessionToken String   @unique
    userId       String
    expires      DateTime
    user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

    @@map("sessions")
}

model VerificationToken {
    identifier String
    token      String   @unique
    expires    DateTime

    @@unique([identifier, token])
    @@map("verification_tokens")
}

// ─────────────────────────────────────────────
// USUARIO (extendido con campos de dominio)
// ─────────────────────────────────────────────

model User {
    id            String    @id @default(cuid())
    name          String?
    email         String?   @unique
    emailVerified DateTime?
    image         String?
    // Campos de dominio:
    role          UserRole  @default(SPECTATOR)
    createdAt     DateTime  @default(now())
    updatedAt     DateTime  @updatedAt
    // Relaciones NextAuth:
    accounts      Account[]
    sessions      Session[]
    // Relaciones de dominio:
    ownedTeams    Team[]    @relation("TeamOwner")
    ownedFields   Field[]   @relation("FieldOwner")
    tournaments   Tournament[] @relation("TournamentCreator")
    auditLogs     AuditLog[]

    @@map("users")
}

// ─────────────────────────────────────────────
// TORNEO
// ─────────────────────────────────────────────

model Tournament {
    id                String             @id @default(cuid())
    name              String
    description       String?
    state             TournamentState    @default(EN_FORMACION)
    modeType          TournamentModeType
    modeConfig        Json
    tiebreakerConfig  Json               @default("[]")
    tiebreakerLocked  Boolean            @default(false)
    createdById       String
    createdAt         DateTime           @default(now())
    updatedAt         DateTime           @updatedAt
    // Relaciones:
    createdBy         User               @relation("TournamentCreator", fields: [createdById], references: [id])
    teams             TournamentTeam[]
    matches           Match[]
    fields            TournamentField[]
    standings         Standings[]

    @@map("tournaments")
}

// ─────────────────────────────────────────────
// EQUIPOS (Library compartida)
// ─────────────────────────────────────────────

model Team {
    id           String          @id @default(cuid())
    name         String
    locality     String?
    shieldImage  String?
    active       Boolean         @default(true)
    ownerId      String
    createdAt    DateTime        @default(now())
    updatedAt    DateTime        @updatedAt
    // Relaciones:
    owner        User            @relation("TeamOwner", fields: [ownerId], references: [id])
    tournaments  TournamentTeam[]

    @@map("teams")
}

model TournamentTeam {
    id           String     @id @default(cuid())
    tournamentId String
    teamId       String
    groupName    String?
    createdAt    DateTime   @default(now())
    // Relaciones:
    tournament   Tournament @relation(fields: [tournamentId], references: [id], onDelete: Cascade)
    team         Team       @relation(fields: [teamId], references: [id])

    @@unique([tournamentId, teamId])
    @@map("tournament_teams")
}

// ─────────────────────────────────────────────
// CAMPOS (Library compartida)
// ─────────────────────────────────────────────

model Field {
    id              String           @id @default(cuid())
    name            String
    locality        String?
    active          Boolean          @default(true)
    ownerId         String
    createdAt       DateTime         @default(now())
    updatedAt       DateTime         @updatedAt
    // Relaciones:
    owner           User             @relation("FieldOwner", fields: [ownerId], references: [id])
    tournamentFields TournamentField[]
    matches         Match[]

    @@map("fields")
}

model TournamentField {
    id           String     @id @default(cuid())
    tournamentId String
    fieldId      String
    createdAt    DateTime   @default(now())
    // Relaciones:
    tournament   Tournament @relation(fields: [tournamentId], references: [id], onDelete: Cascade)
    field        Field      @relation(fields: [fieldId], references: [id])

    @@unique([tournamentId, fieldId])
    @@map("tournament_fields")
}

// ─────────────────────────────────────────────
// PARTIDOS
// ─────────────────────────────────────────────

model Match {
    id           String     @id @default(cuid())
    tournamentId String
    homeTeamId   String?
    awayTeamId   String?
    homeGoals    Int?
    awayGoals    Int?
    state        MatchState @default(PENDING)
    version      Int        @default(1)
    scheduledAt  DateTime?
    fieldId      String?
    round        Int?
    groupName    String?
    createdAt    DateTime   @default(now())
    updatedAt    DateTime   @updatedAt
    // Relaciones:
    tournament   Tournament @relation(fields: [tournamentId], references: [id], onDelete: Cascade)
    field        Field?     @relation(fields: [fieldId], references: [id])

    @@map("matches")
}

// ─────────────────────────────────────────────
// CLASIFICACIONES
// ─────────────────────────────────────────────

model Standings {
    id           String     @id @default(cuid())
    tournamentId String
    teamId       String
    groupName    String?
    played       Int        @default(0)
    won          Int        @default(0)
    drawn        Int        @default(0)
    lost         Int        @default(0)
    goalsFor     Int        @default(0)
    goalsAgainst Int        @default(0)
    points       Int        @default(0)
    version      Int        @default(1)
    updatedAt    DateTime   @updatedAt
    // Relaciones:
    tournament   Tournament @relation(fields: [tournamentId], references: [id], onDelete: Cascade)

    @@unique([tournamentId, teamId])
    @@map("standings")
}

// ─────────────────────────────────────────────
// AUDIT LOG
// ─────────────────────────────────────────────

model AuditLog {
    id          String      @id @default(cuid())
    entityType  String
    entityId    String
    action      AuditAction
    changedById String
    changedAt   DateTime    @default(now())
    beforeState Json?
    afterState  Json
    reason      String?
    // Relaciones:
    changedBy   User        @relation(fields: [changedById], references: [id])

    @@index([entityType, entityId])
    @@index([changedAt])
    @@map("audit_logs")
}
```

---

## 🗒️ Guía de Implementación para el Dev

### Paso 1: Preparar base de datos local

**Opción A — Docker (recomendado para consistencia):**
```bash
# En torneo-bmad-next/, si hay start-database.sh:
chmod +x start-database.sh
./start-database.sh
```

**Opción B — PostgreSQL local instalado:**
```bash
# Crear base de datos
createdb torneo_bmad
```

Configurar `.env.local`:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/torneo_bmad?schema=public"
```

### Paso 2: Reemplazar `prisma/schema.prisma`

Sustituir el contenido completo del archivo con el schema de la sección "Estructura del Schema Prisma" de esta historia. **Conservar** el bloque `generator client` y `datasource db` existentes (no cambiar la ruta de output ni el provider).

### Paso 3: Limpiar artefactos de ejemplo de T3

```bash
# Eliminar archivos
rm src/server/api/routers/post.ts
rm src/app/_components/post.tsx
```

Editar `src/server/api/root.ts` para eliminar la importación y registro del `postRouter`.

Verificar `src/app/page.tsx` — si referencia `post.tsx` o `PostPage`, eliminar o simplificar a un componente placeholder.

### Paso 4: Crear migration inicial

```bash
# En torneo-bmad-next/
npm run db:migrate:dev -- --name init
```

Esto creará `prisma/migrations/<timestamp>_init/migration.sql`.

### Paso 5: Verificar con Prisma Studio

```bash
npm run db:studio
```

Deberías ver todas las tablas: `users`, `accounts`, `sessions`, `verification_tokens`, `tournaments`, `teams`, `tournament_teams`, `fields`, `tournament_fields`, `matches`, `standings`, `audit_logs`.

### Paso 6: Crear stub del router `tournament`

Crear `src/server/api/routers/tournament.ts` con un router vacío (stub) para preparar la estructura:

```typescript
import { createTRPCRouter } from "@/server/api/trpc";

export const tournamentRouter = createTRPCRouter({
  // Procedures se añadirán en historias Epic 2-9
});
```

Registrar en `src/server/api/root.ts`:
```typescript
import { tournamentRouter } from "@/server/api/routers/tournament";

export const appRouter = createTRPCRouter({
  tournament: tournamentRouter,
});
```

### Paso 7: Actualizar `src/env.js`

Verificar que el schema de validación del servidor incluya `DATABASE_URL`. En T3 Stack 7.x, `env.js` usa `@t3-oss/env-nextjs`. El campo ya debería existir, pero confirmar:

```typescript
// src/env.js
export const env = createEnv({
  server: {
    DATABASE_URL: z.string().url(),
    // ...
  },
  // ...
});
```

### Paso 8: Crear tests de validación del schema

Crear `__tests__/schema/prisma-schema.test.ts`:

```typescript
// __tests__/schema/prisma-schema.test.ts
import { PrismaClient } from "../../src/generated/prisma";

describe("Prisma Schema Validation", () => {
  let prisma: PrismaClient;

  beforeAll(() => {
    prisma = new PrismaClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("User model tiene campo role con default SPECTATOR", async () => {
    // Verificar que el cliente Prisma conoce el campo role
    // (test de tipo/compilación, no requiere DB)
    const userFields = Object.keys(prisma.user.fields);
    expect(userFields).toContain("role");
  });

  it("Tournament model incluye modeType y modeConfig", async () => {
    const tournamentFields = Object.keys(prisma.tournament.fields);
    expect(tournamentFields).toContain("modeType");
    expect(tournamentFields).toContain("modeConfig");
    expect(tournamentFields).toContain("tiebreakerConfig");
    expect(tournamentFields).toContain("tiebreakerLocked");
  });

  it("Match model incluye version para optimistic locking", async () => {
    const matchFields = Object.keys(prisma.match.fields);
    expect(matchFields).toContain("version");
    expect(matchFields).toContain("state");
  });

  it("AuditLog model existe en el cliente Prisma", async () => {
    expect(prisma.auditLog).toBeDefined();
    const auditLogFields = Object.keys(prisma.auditLog.fields);
    expect(auditLogFields).toContain("entityType");
    expect(auditLogFields).toContain("entityId");
    expect(auditLogFields).toContain("action");
    expect(auditLogFields).toContain("beforeState");
    expect(auditLogFields).toContain("afterState");
  });

  it("Standings model incluye campos de clasificación", async () => {
    const standingsFields = Object.keys(prisma.standings.fields);
    expect(standingsFields).toContain("points");
    expect(standingsFields).toContain("goalsFor");
    expect(standingsFields).toContain("goalsAgainst");
    expect(standingsFields).toContain("version");
  });
});
```

> **Nota sobre tests de schema:** Estos tests validan el cliente Prisma generado (estructura), no requieren una DB en vivo. Si el entorno CI no tiene PostgreSQL, agregar la condición `if (!process.env.DATABASE_URL) { test.skip(...) }` o configurar una DB en memoria (no aplica a PostgreSQL). Para este MVP, los tests se ejecutan con una DB local.

### Paso 9: Verificar compilación TypeScript

```bash
npm run typecheck
```

Si hay errores de tipo relacionados con el modelo `Post` eliminado, son los esperados — asegurarse de haber limpiado todos los archivos del paso 3.

```bash
npm run lint
```

No debe haber errores de ESLint tras limpiar el código de ejemplo.

---

## 🔗 Dependencias y Contexto Cross-Story

### Stories que dependen de esta (NO crear estos elementos ahora)

- **Story 1.3** usará `AuditLog` para el middleware de audit trail — el schema ya lo define aquí
- **Story 1.4** usará `Account`, `Session`, `User` con el campo `role` para Keycloak + NextAuth
- **Story 1.5** extenderá `User.role` y puede agregar tabla `Permission` — verificar compatibilidad
- **Epic 2** usará `Tournament` con `modeType` y `modeConfig` para el Wizard
- **Epic 3** usará `Team`, `Field`, `TournamentTeam`, `TournamentField`
- **Epic 4** usará `Match` y `Standings` para calendarios y clasificaciones

### Lo que NO se implementa en esta historia

- ❌ Middleware de Audit Trail (Story 1.3)
- ❌ Autenticación Keycloak (Story 1.4)
- ❌ Lógica RBAC/Permissions (Story 1.5)
- ❌ Procedures tRPC con lógica de negocio (Epics 2-9)
- ❌ Tabla `Bracket` — se añade en Epic 4 cuando se implemente la lógica

---

## 📚 Contexto Técnico Previo (Story 1.1)

### Versiones exactas instaladas
- **Prisma**: 6.19.3 (prisma CLI + @prisma/client)
- **Next.js**: 15.5.15
- **NextAuth**: 5.0.0-beta.25
- **Node.js**: 20.19.4
- **TypeScript**: 5.8.2
- **Zod**: 3.24.2

### Comandos NPM disponibles (package.json)
```
npm run db:migrate:dev   → prisma migrate dev
npm run db:migrate       → prisma migrate deploy
npm run db:push          → prisma db push
npm run db:studio        → prisma studio
npm run typecheck        → tsc --noEmit
npm run lint             → next lint
npm run test             → jest
```

### Estado del schema actual (antes de esta historia)
El schema actual en `prisma/schema.prisma` tiene solamente los modelos NextAuth base:
`Post`, `Account`, `Session`, `User`, `VerificationToken`. El modelo `Post` es un ejemplo de T3 Stack y **debe eliminarse**.

### Patrón de cliente Prisma en el proyecto
```typescript
// src/server/db.ts — NO MODIFICAR
import { PrismaClient } from "@/generated/prisma";
// (la instancia Prisma singleton ya está configurada)
```

### Convenciones de código del proyecto
- **Imports**: Usar alias `@/` para `src/` (configurado en tsconfig.json)
- **Formato**: Prettier con `prettier-plugin-tailwindcss` — ejecutar `npm run format` antes de commit
- **Nombres de archivos**: kebab-case para archivos de rutas y utilitarios
- **Nombres de modelos Prisma**: PascalCase (convención Prisma)
- **Nombres de tablas en DB**: snake_case via `@@map()`

---

## ⚠️ Puntos de Atención y Decisiones

### Decisión: No crear tabla `Bracket` en esta historia

El schema de Epic 4 (`Bracket`) se añade cuando se implemente la lógica de brackets. Crearlo ahora crearía una entidad sin uso. Solo se incluyen entidades que otras historias del Epic 1 (1.3, 1.4, 1.5) necesitan directamente.

### Decisión: `modeConfig` y `tiebreakerConfig` como `Json`

Prisma almacena estos campos como `jsonb` en PostgreSQL. La validación del shape se hace en capa de aplicación (Zod). No usar columnas separadas para evitar complejidad prematura — esta es la decisión arquitectónica tomada (ADR en architecture.md, Bloque 2A).

### Decisión: Relaciones en Match son nullable para homeTeamId/awayTeamId

Esto permite "slots vacíos" — cuando un torneo se crea con plazas libres esperando equipos (FR7, FR8). Los partidos contra un slot vacío se contabilizan como ganado para el equipo presente.

### Pregunta pendiente para el Dev

> Al ejecutar `npm run db:migrate:dev -- --name init` en un proyecto que ya tiene una DB con el schema antiguo (con `Post`), Prisma detectará la diferencia y migrará correctamente. Si la DB está vacía (nueva instalación), crea desde cero. Ambos casos están cubiertos.

---

## ✅ Checklist de Completitud (antes de marcar `done`)

- [ ] `prisma/schema.prisma` actualizado con todos los modelos descritos
- [ ] Modelo `Post` eliminado de schema, router, componente y root
- [ ] `npm run db:migrate:dev -- --name init` ejecuta sin errores
- [ ] `npm run db:studio` muestra todas las tablas
- [ ] `npm run typecheck` pasa sin errores
- [ ] `npm run lint` pasa sin errores
- [ ] `npm run test` ejecuta tests de schema sin errores
- [ ] `.env.example` actualizado con `DATABASE_URL`
- [ ] `src/server/api/root.ts` no referencia `postRouter`
- [ ] `src/server/api/routers/tournament.ts` creado como stub vacío
- [ ] `src/generated/prisma/` regenerado (`postinstall` o `npx prisma generate`)

---

### Review Findings
<!-- Code review — 2026-05-05 -->

#### Decisiones requeridas

- [x] [Review][Decision] **D1: Standings.teamId sin FK a Team** — RESUELTO: A — Se añadió `team Team @relation(fields: [teamId], references: [id])` en Standings y la relación inversa `standings Standings[]` en Team. FK enforced en DB.

- [x] [Review][Decision] **D2: Match.homeTeamId / Match.awayTeamId sin FK a Team** — RESUELTO: A — Se añadieron relaciones `homeTeam Team? @relation("HomeTeam", ...)` y `awayTeam Team? @relation("AwayTeam", ...)` en Match, con inversas `homeMatches`/`awayMatches` en Team. Los valores `null` soportan los slots vacíos (FR7).

- [x] [Review][Decision] **D3: TournamentField no está en el spec** — RESUELTO: A — Se acepta el modelo `TournamentField` como join table explícita (mejor diseño). `Tournament.fields TournamentField[]` es correcto y permanece. Spec actualizado para reflejar esto.

- [x] [Review][Decision] **D4: Estrategia onDelete con User** — RESUELTO: A — RESTRICT intencional por diseño. Borrar usuarios con ownership de torneos/equipos/campos queda bloqueado. Se resolverá con mecanismo de transferencia de ownership en historias futuras.

- [x] [Review][Decision] **D5: Tests DMMF vs integración** — RESUELTO: B — Se acepta la aproximación DMMF para esta historia. Tests de integración (escritura real en DB) se difieren a Epic 2+.

#### Parches

- [x] [Review][Patch] **P1: Team.tournaments renombrado a tournamentTeams** — APLICADO: campo renombrado en `prisma/schema.prisma` modelo Team. [prisma/schema.prisma](../../torneo-bmad-next/prisma/schema.prisma)

- [x] [Review][Patch] **P2: .env.example puerto 5433 → 5432** — APLICADO: corregido en [.env.example](../../torneo-bmad-next/.env.example)

#### Diferidos

- [x] [Review][Defer] **W1: Optimistic locking (version) sin enforcement en DB** [prisma/schema.prisma] — deferred, pre-existing. Los campos `version Int @default(1)` en Match y Standings son convención de aplicación sin trigger ni check constraint en DB. Dos writes concurrentes pueden sobreescribirse silenciosamente. Resolver en stories de actualización de resultados (Epic 4/5).

- [x] [Review][Defer] **W2: modeConfig Json sin validación estructural** [prisma/schema.prisma] — deferred, pre-existing. Un `{}` vacío o un JSON malformado para el modeType son valores válidos en DB. La validación por tipo de torneo corresponde al Wizard de Epic 2.

- [x] [Review][Defer] **W3: Match en estado COMPLETED con homeGoals/awayGoals nulos** [prisma/schema.prisma] — deferred, pre-existing. No hay constraint que impida `state = COMPLETED` con goles nulos. Enforce en la story de registro de resultados (Epic 4).

- [x] [Review][Defer] **W4: Goles negativos sin constraint** [prisma/schema.prisma] — deferred, pre-existing. `homeGoals Int?` no tiene límite inferior. Validar en capa de aplicación en Epic 4.

- [x] [Review][Defer] **W5: Auto-partido posible (homeTeamId == awayTeamId)** [prisma/schema.prisma] — deferred, pre-existing. Sin check constraint. Validar en lógica de generación de calendario (Epic 4).

- [x] [Review][Defer] **W6: Invariante played = won + drawn + lost sin enforcement en DB** [prisma/schema.prisma] — deferred, pre-existing. Cuatro contadores independientes pueden desincronizarse en crash parcial. Enforcement en lógica de recálculo de standings (Epic 4/5).

- [x] [Review][Defer] **W7: Equipo con doble reserva en el mismo round** [prisma/schema.prisma] — deferred, pre-existing. Sin constraint que impida `homeTeamId` aparecer en dos Match del mismo `(tournamentId, round)`. Enforcement en generación de calendario (Epic 4).
