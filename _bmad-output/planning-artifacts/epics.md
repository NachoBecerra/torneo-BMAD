---
stepsCompleted: 
  - "step-01-validate-prerequisites"
  - "step-02-design-epics"
  - "step-03-create-stories"
  - "step-04-final-validation"
  - "step-05-apply-epic-quality-fixes"
inputDocuments: 
  - "prd.md"
  - "architecture.md"
project_name: "torneo-BMAD"
user_name: "Nacho"
extraction_date: "2026-05-05"
last_updated: "2026-05-05"
elicitation_applied: "Red Team vs Blue Team (Red Team Attack #4, #6 integrated); Epic Split applied (Dashboards 6→6A/6B/6C); i18n moved to Epic 1; Epic Quality Review fixes applied (4/4)"
epic_count: 11
fixes_applied:
  - "Story 3.6: Removed forward dependency on calendar regeneration"
  - "Story 4.6: Added Single Elimination calendar generator"
  - "Story 4.7: Added Hybrid Advanced calendar generator"
  - "Story 4.8: Added Calendar regeneration trigger on team change"
  - "Story 6A.3: Added creator tournament detail edit capability"
  - "Story 6A.4: Added admin management (add/remove/permissions)"
  - "Story 6A.5: Added tournament state change capability"
  - "Story 6B.3: Added admin schedule and field change capability"
readiness_status: "READY_FOR_PHASE_4_IMPLEMENTATION"
---

# torneo-BMAD - Epic Breakdown

## Overview

Este documento proporciona la descomposición completa de épicas e historias para **torneo-BMAD**, transformando 99 requisitos funcionales, 21 requisitos no-funcionales, y decisiones arquitectónicas en historias implementables organizadas por valor de usuario.

## Requirements Inventory

### Functional Requirements (99 Total)

#### Gestión de Equipos (FR1-FR9)
- **FR1:** Creador puede crear equipo en library personal con nombre, localidad, imagen de escudo
- **FR2:** Library de equipos es común — otro creador puede usar equipos creados por otros, pero solo el creador original puede editar
- **FR3:** Creador puede crear categorías del mismo equipo (ej: PepitosFC Benjamín, PepitosFC Alevín)
- **FR4:** Un mismo equipo (con sus categorías) puede estar inscrito en múltiples torneos simultáneamente
- **FR5:** Creador puede importar equipos a un torneo desde library (propia o de otros)
- **FR6:** Creador puede cambiar un equipo en el torneo por otro disponible (propagación automática a calendario, partidos, clasificaciones)
- **FR7:** Creador puede marcar equipos como "no disponibles" (desactiva sin eliminar)
- **FR8:** Sistema auto-completa calendario cuando se añaden nuevos equipos a slots vacíos
- **FR9:** Sistema regenera automáticamente calendarios cuando cambian equipos

#### Gestión de Campos (FR10-FR12)
- **FR10:** Creador puede crear campos en library personal con nombre y localidad
- **FR11:** Library de campos es común — otro creador puede usar campos creados por otros, pero solo el creador original puede editar
- **FR12:** Creador puede importar campos a un torneo desde library (propia o de otros)

#### Estados de Torneo (FR13-FR17)
- **FR13:** Creador puede definir estado del torneo al crear: "En formación", "Publicado", "En Juego", "Aplazado", "Suspendido", "Finalizado"
- **FR14:** Torneo en estado "En formación" solo es visible para Creator y Admins asignados (NO público)
- **FR15:** Torneo en estado "Publicado" es visible para todos los usuarios de la aplicación
- **FR16:** Torneo en estado "En Juego" es visible para todos
- **FR17:** Creador puede cambiar estado del torneo en cualquier momento desde detalles del torneo

#### Gestión de Calendarios & Horarios (FR18-FR21)
- **FR18:** Creador puede optar por generación automática de horarios para los partidos
- **FR19:** Creador puede cambiar manualmente horarios de partidos individuales
- **FR20:** Creador puede cambiar campo de un partido individual
- **FR21:** Cambios de horario son visibles instantáneamente para todos los espectadores

#### Lógica de Clasificaciones & Desempate (FR22-FR26)
- **FR22:** Sistema calcula automáticamente clasificación en tiempo real basada en resultados
- **FR23:** Creador puede configurar componentes de desempate (arrastra/reordena) — Puntos, Goles, Goles en contra, Cabeza a cabeza
- **FR24:** Lógica de desempate es configurable por torneo (modificable sin redeploy) y se incluye en la Normativa
- **FR25:** Sistema aplica lógica de desempate automáticamente cuando hay empate en puntos
- **FR26:** Clasificación se actualiza automáticamente cuando se ingresa un resultado

#### Normativa del Torneo (FR27-FR31)
- **FR27:** Sistema proporciona template de normativa con parámetros dinámicos (duración partidos, precio entradas, sanciones por tarjetas, etc.)
- **FR28:** Creador completa parámetros dinámicos de normativa al crear torneo
- **FR29:** Normativa incluye configuración de desempate
- **FR30:** Creador puede visualizar normativa completa formateada
- **FR31:** Creador puede descargar normativa como PDF completo formateado con todos los parámetros completados

#### Gestión de Brackets (FR32-FR38)
- **FR32:** Sistema genera dinámicamente bracket según modalidad (simple, doble eliminatoria, N-rondas)
- **FR33:** En modo híbrido, ANTES de que acabe fase de grupos, brackets se visualizan sin equipos asignados
- **FR34:** En brackets visualización provisional, se muestran solo posiciones (ej: "1º Grupo A / 2º Grupo C")
- **FR35:** Creador tiene botón para asignación provisional de equipos según posiciones en tabla
- **FR36:** Asignación provisional de brackets NO es persistente — es solo visualización informativa
- **FR37:** Brackets se actualizan automáticamente con equipos reales cuando cambian resultados de fase de grupos
- **FR38:** Creador puede visualizar bracket y estado de eliminatoria en tiempo real

#### Ingreso de Resultados & Actualización en Vivo (FR39-FR42)
- **FR39:** Admin puede ingresar goles/resultado de un partido rápidamente
- **FR40:** Sistema valida entrada de resultados (no permite datos inválidos)
- **FR41:** Clasificación se actualiza automáticamente tras ingresar resultado
- **FR42:** Bracket se actualiza automáticamente si resultado afecta fase siguiente

#### Autenticación & Autorización (FR43-FR53)
- **FR43:** Usuario puede registrarse con Keycloak (Email/Password, Google OAuth, Microsoft OAuth)
- **FR44:** Usuario puede hacer login con su cuenta Keycloak
- **FR45:** Usuario puede hacer logout
- **FR46:** Rol Creator se asigna automáticamente al usuario loguado que crea un nuevo torneo
- **FR47:** Creator puede acceder a sección "Gestión de Admins"
- **FR48:** Creator puede añadir administradores ingresando su email
- **FR49:** Creator visualiza tabla de Admins con checkboxes para cada permiso (Resultados en vivo, Cambio de horarios, Gestión de equipos, etc.)
- **FR50:** Creator puede marcar/desmarcar permisos granulares por Admin
- **FR51:** Creator puede eliminar Admins de la lista
- **FR52:** Admin solo ve opciones permitidas según permisos asignados
- **FR53:** Spectator solo tiene acceso lectura (ver calendario, clasificación, resultados)

#### Dashboard Creador (FR54-FR57)
- **FR54:** Creator puede acceder a dashboard con todos sus torneos creados
- **FR55:** Creator puede crear nuevo torneo desde dashboard
- **FR56:** Creator puede editar equipos, campos, y configuración general del torneo
- **FR57:** Creator puede ver estado en tiempo real de cada torneo (equipos, partidos, resultados)

#### Dashboard Admin (FR58-FR62)
- **FR58:** Admin puede acceder a dashboard mostrando solo torneos donde tiene permisos
- **FR59:** Admin puede ingresar resultados de partidos (goles, resultado)
- **FR60:** Admin puede cambiar horarios de partidos
- **FR61:** Admin puede ver clasificación actualizada en tiempo real
- **FR62:** Admin puede ver bracket y estado de eliminatoria

#### Vista Espectador (FR63-FR70)
- **FR63:** Spectator puede ver calendario completo del torneo (todos los partidos)
- **FR64:** Spectator puede ver clasificación de cada grupo en tiempo real
- **FR65:** Spectator puede ver resultados de partidos completados
- **FR66:** Spectator puede ver bracket y estado de eliminatoria
- **FR67:** Spectator puede ver estadísticas básicas
- **FR68:** Spectator puede ver otros partidos simultáneos (contexto completo del torneo)
- **FR69:** Spectator autenticado puede marcar torneo como favorito
- **FR70:** Spectator autenticado puede ver lista de torneos favoritos

#### Real-Time Updates (FR71-FR74)
- **FR71:** Cambios en resultados se reflejan en clasificación en todos los dispositivos (<15 segundos)
- **FR72:** Cambios de horarios se reflejan en calendario en todos los dispositivos (<15 segundos)
- **FR73:** Cambios de equipos se reflejan en calendario y clasificación en todos los dispositivos (<15 segundos)
- **FR74:** Cambios en brackets se reflejan en todos los dispositivos (<15 segundos)

#### Publicidad & Monetización (FR75-FR80)
- **FR75:** Creator puede crear hasta 4 slots de publicidad por torneo
- **FR76:** Sponsor puede subir creativa (imagen/banner) para su slot
- **FR77:** Sistema muestra banners de sponsors en las vistas de espectador
- **FR78:** Sistema registra y cuenta visualizaciones de cada banner
- **FR79:** Sponsor puede ver contador de visualizaciones de su creativa
- **FR80:** Sponsor puede ver análisis de visualizaciones por horario

#### URLs Compartibles & Acceso (FR81-FR86)
- **FR81:** Cada torneo tiene una URL única y shareable
- **FR82:** Sistema genera Código QR con URL del torneo
- **FR83:** Creator puede descargar código QR para imprimir y colocar en zonas de campo
- **FR84:** Cualquiera que escanee QR es redirigido al torneo
- **FR85:** Sistema genera meta tags dinámicos para cada torneo (og:title, og:description, og:image) para compartición en redes
- **FR86:** Sistema permite que torneos sean descubiertos vía SEO básico (title, description, sitemap)

#### Navegación & Vistas (FR87-FR93)
- **FR87:** Usuario puede ver menú principal con opciones contextuales
- **FR88:** Usuario puede navegar a vista "Clasificación" para ver standings de grupos
- **FR89:** Usuario puede navegar a vista "Partidos y Calendario" para ver schedule
- **FR90:** Usuario puede navegar a vista "Equipos" para ver roster inscrito
- **FR91:** Usuario puede navegar a vista "Estadísticas" para ver resumen estadístico
- **FR92:** Usuario puede navegar a vista "Bracket" (solo cuando aplica a modalidad)
- **FR93:** Menú y vistas disponibles adaptan según usuario es Creator, Admin, o Spectator

#### Soporte Multi-Idioma (FR94-FR96)
- **FR94:** Usuario puede cambiar idioma de interfaz entre Español e Inglés
- **FR95:** Selección de idioma persiste en sesión del usuario
- **FR96:** Todos los textos de interfaz están traducidos a Español e Inglés

#### Datos & Persistencia (FR97-FR99)
- **FR97:** Sistema persiste todas las historias de cambios (audit trail) — quién cambió qué, cuándo
- **FR98:** Sistema previene pérdida de datos durante desconexiones
- **FR99:** Usuario autenticado puede restaurar sesión tras desconexión sin perder contexto

---

### Non-Functional Requirements (21 Total)

#### Performance (NFR1-NFR9)
- **NFR1:** Carga inicial de página en <4 segundos en conexión 4G (con compresión gzip, lazy-loading de assets)
- **NFR2:** Time-to-Interactive (TTI) <5 segundos en 4G — usuario puede interactuar con la interfaz
- **NFR3:** Cambios de resultado deben reflejarse en clasificación en <5 segundos (via WebSocket)
- **NFR4:** Cambios de calendario deben reflejarse en todos los clientes en <5 segundos
- **NFR5:** Cambios de equipos deben reflejarse en todos los clientes en <5 segundos
- **NFR6:** Búsqueda/filtros en vistas deben responder en <500ms (client-side donde sea posible)
- **NFR7:** Sistema soporta máximo 100 usuarios simultáneos sin degradación de performance
- **NFR8:** Carga de PDF de normativa debe generarse en <2 segundos
- **NFR9:** Generación de código QR debe ser instantánea (<100ms)

#### Security (NFR10-NFR12)
- **NFR10:** Todos los datos en tránsito deben estar encriptados (HTTPS TLS 1.2+)
- **NFR11:** Contraseñas de usuarios se almacenan hasheadas en base de datos (nunca plaintext)
- **NFR12:** Datos sensibles (emails de usuario, tokens OAuth) se almacenan encriptados en reposo (MVP+1)

#### Reliability & Uptime (NFR13-NFR14)
- **NFR13:** Sistema mantiene uptime del 99% (máximo 3.6 horas downtime/mes)
- **NFR14:** Sistema recupera de fallos de WebSocket sin perder datos (reconnection logic con exponential backoff)

#### Scalability (NFR15-NFR16)
- **NFR15:** Arquitectura soporta broadcast a 100 usuarios simultáneos vía Redis pub/sub
- **NFR16:** Database soporta 500+ concurrent connections sin degradación

#### Compatibility (NFR17-NFR18)
- **NFR17:** Navegadores soportados: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **NFR18:** Responsive design mobile-first: 375px mínimo (iPhone 6+), escalable a 2560px

#### Accessibility (NFR19)
- **NFR19:** Cumplimiento WCAG 2.1 Nivel A (navegación por teclado, screen reader compatible, contraste mínimo 4.5:1)

#### Internationalization (NFR20)
- **NFR20:** Soporte i18n para Español e Inglés con capacidad extensible para idiomas futuros

#### Data Integrity (NFR21)
- **NFR21:** Audit trail completo de cambios (WHO, WHAT, WHEN, before/after state) para compliance y debugging

---

### Additional Requirements from Architecture

#### Starter Template & Stack
- **AR1:** Starter template: T3 Stack (`npm create t3-app@latest torneo-bmad`)
- **AR2:** Frontend framework: Next.js 16+ con App Router
- **AR3:** Backend: API vía Next.js API Routes + tRPC para type-safety end-to-end
- **AR4:** ORM: Prisma con soporte native para PostgreSQL, migrations automáticas
- **AR5:** Authentication: NextAuth.js con Keycloak + OAuth (Google, Microsoft)
- **AR6:** Styling: Tailwind CSS con utility-first approach
- **AR7:** Testing: Jest + Vitest framework pre-configurado
- **AR8:** Real-time: WebSocket server integrado en Next.js API Routes + Redis pub/sub para broadcasting

#### Database Architecture
- **AR9:** Database engine: PostgreSQL con máximo rigor (sin caching en MVP)
- **AR10:** Audit strategy: Audit Table Pattern separado (entity_type, entity_id, action, changed_by, before_state, after_state)
- **AR11:** Caching strategy: Sin caching en MVP — cada query recalcula desde cero para máxima consistencia

#### Tournament Modes & Configuration
- **AR12:** Modalidades configurables: LEAGUE, SINGLE_ELIM, HYBRID_BASIC, HYBRID_ADVANCED (4 tipos MVP)
- **AR13:** Estrategia: JSON Schema config + Tournament.modeConfig campo en Prisma
- **AR14:** Lógica compartida: Scoring library reutilizable por todas las modalidades (DRY)
- **AR15:** Validación: Middleware en tRPC que valida que partidos completados son inmutables

#### WebSocket & Real-Time
- **AR16:** Patrón de eventos: Typed Event Emitter con 5 tipos (MATCH_RESULT_UPDATED, STANDINGS_CHANGED, SCHEDULE_CHANGED, BRACKET_ASSIGNED, etc.)
- **AR17:** Server architecture: WebSocket integrado en Next.js API Routes con handler `/api/ws`
- **AR18:** Broadcasting: Redis pub/sub para distribuir eventos a múltiples subscriptores
- **AR19:** Client resilience: Reconnection logic con exponential backoff

#### Elasticidad Operativa (Acotada)
- **AR20:** Partidos completados (Match.state = "COMPLETED") son inmutables — no se pueden editar
- **AR21:** Cambios permutables: Equipos, horarios, desempate (pre-resultados), campos
- **AR22:** Cambios NO permutables: Resultados ya ingresados, partidos ya jugados

#### Concurrency Handling
- **AR23:** Strategy: Optimistic locking con versioning (Match.version, Standings.version)
- **AR24:** Edge cases: 2-3 admins máximo, nunca mismo partido, queue para conflictos

#### Frontend State & Updates
- **AR25:** State management: Zustand para client-side state
- **AR26:** Update pattern: Optimistic updates (actualizar UI inmediatamente, validar en backend)
- **AR27:** Invalidation: Event-driven invalidation vía WebSocket (no polling)

---

### FR Coverage Map (Requirements to Epics)

| Epic | FRs Covered | NFRs Covered | ARs Covered |
|------|-------------|--------------|-------------|
| **Epic 1: Infraestructura & Auth & i18n** | FR43-FR53, FR94-FR96 | NFR10, NFR20, NFR21 | AR1-AR11 |
| **Epic 2: Wizard Creación** | FR13-FR17, FR27-FR31 | NFR1, NFR2, NFR8 | AR12-AR14 |
| **Epic 3: Equipos & Campos** | FR1-FR12 | — | — |
| **Epic 4: Modalidades & Calendarios** | FR18-FR26, FR32-FR38 | NFR3-NFR6 | AR12-AR15 |
| **Epic 5: Real-Time & WebSockets** | FR71-FR74, FR21 | NFR3-NFR7, NFR14-NFR16 | AR16-AR27 |
| **Epic 6A: Creator Dashboard** | FR54-FR57, FR87 | NFR1, NFR2, NFR18, NFR19 | — |
| **Epic 6B: Admin Dashboard** | FR58-FR62, FR39-FR42, FR87 | NFR1, NFR2, NFR18, NFR19 | — |
| **Epic 6C: Spectator Dashboard** | FR63-FR70, FR87-FR93 | NFR1, NFR2, NFR18, NFR19 | — |
| **Epic 7: Publicidad & Monetización** | FR75-FR80 | — | — |
| **Epic 8: URLs & QR** | FR81-FR86 | — | — |
| **Epic 9: Audit & Persistencia** | FR97-FR99 | NFR21 | AR10 |

---

## Epic List

1. **Epic 1: Infraestructura Base, Authentication, RBAC & i18n**
2. **Epic 2: Wizard de Creación de Torneos (Modalidades)**
3. **Epic 3: Gestión de Equipos & Campos (Libraries Compartidas)**
4. **Epic 4: Modalidades Tournament & Calendarios Dinámicos**
5. **Epic 5: Real-Time Broadcasting & WebSockets**
6. **Epic 6A: Creator Dashboard**
7. **Epic 6B: Admin Dashboard & Ingreso de Resultados**
8. **Epic 6C: Spectator Dashboard**
9. **Epic 7: Publicidad & Sistema de Monetización**
10. **Epic 8: URLs, QR & Compartición Social**
11. **Epic 9: Audit Trail & Persistencia de Datos**

---

## Epic 1: Infraestructura Base, Authentication, RBAC & i18n

**Objetivo:** Establecer la fundación técnica del proyecto con stack T3, base de datos PostgreSQL, audit trail, sistema de autenticación robusto vía Keycloak + OAuth, e infraestructura i18n para soportar múltiples idiomas.

**Requisitos Cubiertos:** FR43-FR53, FR94-FR96, NFR10, NFR20, NFR21, AR1-AR11

### Story 1.1: Inicializar Proyecto con T3 Stack

As a **Developer**,
I want to bootstrap the project using T3 Stack with Next.js, Prisma, NextAuth.js, and TypeScript,
So that we have a solid foundation with type-safety, testing, and best practices pre-configured.

**Acceptance Criteria:**

**Given** an empty repository
**When** I run `npm create t3-app@latest torneo-bmad` with selections for Next.js, TypeScript, Tailwind, Prisma, NextAuth, Jest
**Then** the project is initialized with all dependencies installed and development server runs on port 3000

**And** `npm run dev` starts the application without errors
**And** TypeScript strict mode is enabled (`"strict": true` in tsconfig.json)
**And** ESLint and Prettier are pre-configured and linting passes
**And** `npm run test` runs Jest tests (even if empty initially)

---

### Story 1.2: Configurar PostgreSQL y Prisma Schema Base

As a **Developer**,
I want to configure PostgreSQL connection and create initial Prisma schema with core entities,
So that database operations are type-safe and migrations are automated.

**Acceptance Criteria:**

**Given** T3 Stack initialized with Prisma
**When** I configure `.env.local` with PostgreSQL connection string
**Then** PostgreSQL connection is validated via `npx prisma db push`

**And** Prisma schema includes base entities: `User`, `Tournament`, `Team`, `Match`, `Standings`, `Bracket`
**And** Schema includes timestamps: `createdAt`, `updatedAt` on all entities
**And** Relationships are defined: Tournament has many Teams, Matches, Standings; Match belongs to Teams; etc.
**And** `npx prisma migrate dev` creates initial migration without errors
**And** Prisma Studio (`npx prisma studio`) launches and shows empty tables

---

### Story 1.3: Crear Audit Trail Table & Middleware

As a **Developer**,
I want to implement audit trail logging for all data mutations,
So that every change is tracked (WHO, WHAT, WHEN, before/after state) for compliance and debugging.

**Acceptance Criteria:**

**Given** Prisma schema with core entities
**When** I add `AuditLog` table to schema with fields: `id`, `entityType`, `entityId`, `action`, `changedBy`, `changedAt`, `beforeState`, `afterState`, `reason`
**Then** `npx prisma migrate dev` creates AuditLog table

**And** Middleware is created in `src/server/middleware/auditLog.ts` that intercepts all Prisma mutations
**And** Each mutation logs: entity type, entity ID, action (CREATE/UPDATE/DELETE), user ID, timestamp, before/after state
**And** Audit logs are persisted to AuditLog table automatically
**And** Tests verify audit entries are created for test mutations

---

### Story 1.4: Integrar Keycloak con NextAuth.js

As a **Developer**,
I want to integrate Keycloak authentication with NextAuth.js,
So that users can login/register via email/password, Google OAuth, and Microsoft OAuth.

**Acceptance Criteria:**

**Given** T3 Stack with NextAuth.js configured
**When** I configure NextAuth.js to use Keycloak provider in `src/server/auth.ts`
**Then** OAuth flow is set up with Keycloak (self-hosted or managed)

**And** Users can register with email/password
**And** Users can login with Google OAuth (redirect to Google, callback to app)
**And** Users can login with Microsoft OAuth (redirect to Microsoft, callback to app)
**And** Sessions are stored in database (sessionId in User table)
**And** Logout clears session and redirects to home
**And** User data (id, email, name) is synced to User table on first login

---

### Story 1.5: Implementar RBAC (Roles & Permissions)

As a **Developer**,
I want to implement role-based access control with roles (Creator, Admin, Spectator),
So that users have appropriate permissions based on their role.

**Acceptance Criteria:**

**Given** Keycloak authentication integrated
**When** I add `role` enum to User schema: CREATOR, ADMIN, SPECTATOR
**Then** User.role defaults to SPECTATOR on signup

**And** Creator role is assigned when user creates their first tournament
**And** Permissions table is created: `id`, `roleType`, `permissionCode` (e.g., "MANAGE_RESULTS", "CHANGE_SCHEDULE")
**And** tRPC middleware validates permissions on protected routes
**And** Creator has all permissions; Admin has subset (MANAGE_RESULTS, CHANGE_SCHEDULE, etc.); Spectator has read-only
**And** Tests verify unauthorized access is blocked (e.g., Spectator cannot update results)

---

### Story 1.6: Crear Dashboard Login & Home Page

As a **User**,
I want to see a login page and home page with authentication flow,
So that I can access the application.

**Acceptance Criteria:**

**Given** Keycloak + NextAuth.js integrated
**When** I visit `/` unauthenticated
**Then** I am redirected to login page with options: Email/Password, Google, Microsoft

**And** I can submit email/password to register or login
**And** Google/Microsoft buttons trigger OAuth flow
**And** After successful login, I'm redirected to home dashboard
**And** Home dashboard shows navigation menu with conditional options (Creator/Admin/Spectator view different menus)
**And** Logout button is available in header
**And** Session persists across page reloads (sessionId validated)

---

### Story 1.7: Implement Protected Routes & Middleware

As a **Developer**,
I want to create middleware that protects routes based on authentication and permissions,
So that unauthorized access is prevented.

**Acceptance Criteria:**

**Given** RBAC implemented
**When** I create middleware in `src/server/middleware/auth.ts`
**Then** Middleware checks session on every request

**And** Unauthenticated requests to protected routes are redirected to login
**And** Authenticated requests validate role/permissions
**And** Routes are protected: Creator dashboard (/dashboard/creator), Admin dashboard (/dashboard/admin), etc.
**And** Permissions are validated per tRPC procedure (e.g., updateMatchResult requires "MANAGE_RESULTS" permission)
**And** Tests verify unauthorized users cannot access protected routes

---

### Story 1.8: Configurar i18n Infrastructure (next-i18next)

As a **Developer**,
I want to set up i18n library with support for Spanish and English,
So that the application can be translated without refactoring.

**Acceptance Criteria:**

**Given** T3 Stack initialized
**When** I install `next-i18next` and configure it
**Then** i18n is set up with:
  - Namespaces for different domains: common, auth, tournament, dashboard, admin, spectator
  - Translations stored in `/public/locales/[language]/[namespace].json`
  - Supported languages: es (Spanish), en (English)
  - Language detection: browser preference, user override persists in localStorage
  - Default language: es (Spanish)

**And** `useTranslation()` hook is available in all components
**And** `_app.tsx` includes i18n configuration with SSR support
**And** Language switcher component is created (to be used in Header)
**And** Tests verify translations load correctly for both languages

---

### Story 1.9: Crear Traducción Base (Español e Inglés)

As a **Developer**,
I want to create base translation files for Spanish and English,
So that all UI text is ready to be translated as we build.

**Acceptance Criteria:**

**Given** i18n infrastructure configured
**When** I create translation files in `/public/locales/`
**Then** Translation files exist:
  - `/public/locales/es/common.json` — Common UI terms (Create, Edit, Delete, Cancel, Save, etc.)
  - `/public/locales/en/common.json` — English equivalents
  - `/public/locales/es/auth.json` — Auth pages (Login, Register, Email, Password, etc.)
  - `/public/locales/en/auth.json` — English equivalents
  - (Additional namespaces added as epics progress)

**And** All keys have translations in both Spanish and English
**And** Common terms are consistent across files
**And** Tests verify no missing keys in either language
**And** Spanish is set as default language for MVP

---

## Epic 2: Wizard de Creación de Torneos (Modalidades)

**Objetivo:** Implementar UI Wizard progresivo de 4-5 pasos que guía al Creator en la creación de torneos con modalidades configurables (Liga, Eliminatoria, Híbrida).

**Requisitos Cubiertos:** FR13-FR17, AR12-AR15

### Story 2.1: Crear Modal de Selección de Tipo de Torneo

As a **Creator**,
I want to see a Wizard step where I select tournament type (League, Single Elimination, Hybrid Basic, Hybrid Advanced),
So that the wizard reveals relevant configuration options dynamically.

**Acceptance Criteria:**

**Given** Creator is on dashboard
**When** Creator clicks "Create Tournament" button
**Then** Wizard modal opens with Step 1: Tournament Type

**And** 4 options are displayed: League, Single Elimination, Hybrid Basic, Hybrid Advanced
**And** Each option has icon, title, and description explaining the mode
**And** Creator can select ONE option (radio button or card selection)
**And** After selection, a "Next" button appears to proceed to Step 2
**And** Selection is stored in wizard state (not yet persisted to DB)

---

### Story 2.2: Implementar Configuración Dinámicas por Tipo (JSON Schema)

As a **Developer**,
I want to define JSON schema configurations for each tournament mode,
So that Wizard renders different fields based on selected mode.

**Acceptance Criteria:**

**Given** Tournament.modeType enum (LEAGUE, SINGLE_ELIM, HYBRID_BASIC, HYBRID_ADVANCED) is defined
**When** I create mode configuration files in `src/constants/tournament-modes/`
**Then** Each mode has JSON schema:
  - **LEAGUE:** { type: "LEAGUE", schedule: "round-robin", tiebreaker: [...] }
  - **SINGLE_ELIM:** { type: "SINGLE_ELIM", bracketType: "single_elimination", ... }
  - **HYBRID_BASIC:** { type: "HYBRID_BASIC", phases: [{ phase: "groups", ... }, { phase: "bracket", ... }] }
  - **HYBRID_ADVANCED:** { type: "HYBRID_ADVANCED", phases: [...], bracketCount: N }

**And** Validator (Zod) validates mode config against schema
**And** Prisma schema has Tournament.modeConfig (JSON field) that stores the config
**And** Tests verify that invalid configs fail validation

---

### Story 2.3: Crear Paso 2 - Configuración de Equipos

As a **Creator**,
I want to specify number of teams and distribution in groups,
So that the system can generate appropriate calendar structure.

**Acceptance Criteria:**

**Given** Wizard Step 2 after selecting tournament type
**When** I select tournament type
**Then** Wizard shows dynamic fields based on mode:
  - **LEAGUE:** Number of teams (4, 8, 12, 16, custom)
  - **SINGLE_ELIM:** Number of teams (4, 8, 16, 32, custom, power of 2)
  - **HYBRID_BASIC:** Number of groups + teams per group
  - **HYBRID_ADVANCED:** Number of groups + teams per group + bracket count

**And** I can enter custom values or select from presets
**And** System validates that teams are evenly distributed in groups (or shows warning if not)
**And** "Next" button is enabled when configuration is valid
**And** Wizard state is updated with team configuration

---

### Story 2.4: Crear Paso 3 - Campos & Horarios

As a **Creator**,
I want to specify available fields and choose auto or manual scheduling,
So that calendar can be generated appropriately.

**Acceptance Criteria:**

**Given** Wizard Step 3 after team configuration
**When** I access Step 3
**Then** Form shows:
  - Field selector (import from library or create new): "Select fields for this tournament"
  - Number of fields available
  - Scheduling option: "Auto-generate schedule" or "Manual entry"
  - If auto: start date/time, match duration, available time slots
  - If manual: show that Creator will enter schedules later

**And** Creator can add/remove fields
**And** "Next" button proceeds to Step 4

---

### Story 2.5: Crear Paso 4 - Configuración de Desempate

As a **Creator**,
I want to configure tiebreaker rules (Puntos, Goles, Goles en contra, Cabeza a cabeza),
So that standings are calculated correctly.

**Acceptance Criteria:**

**Given** Wizard Step 4 after field/schedule configuration
**When** I access Step 4
**Then** Form shows:
  - Current tiebreaker order (default: Puntos → Goles → Goles en contra → Cabeza a cabeza)
  - Drag-to-reorder interface (each rule is a card, can be dragged to reorder)
  - Add/remove additional tiebreaker rules if desired
  - Preview of how standings will be sorted

**And** Creator can drag rules to change order
**And** Rules are stored in wizard state
**And** "Next" button proceeds to Step 5 (Review & Create)

---

### Story 2.6: Crear Paso 5 - Review & Crear Torneo

As a **Creator**,
I want to review all tournament configuration before creating,
So that I can verify everything is correct.

**Acceptance Criteria:**

**Given** Wizard Step 5 (final step)
**When** I access Step 5
**Then** Form shows summary:
  - Tournament name (editable): input field
  - Tournament type
  - Team count + distribution
  - Fields selected
  - Scheduling method
  - Tiebreaker rules

**And** Creator can click "Edit" buttons to go back to previous steps and modify
**And** Creator can click "Create Tournament" to finalize
**When** "Create Tournament" is clicked
**Then** Tournament is created in DB with:
  - name, modeType, modeConfig (JSON), state: "En formación"
  - Creator assigned as owner
  - Calendar generated (auto or placeholder for manual)
  - Wizard closes and Creator is redirected to tournament detail view

**And** Audit log entry is created: "Tournament created by [User] with type [Type]"

---

### Story 2.7: Agregar Formulario de Datos de Normativa (Step 5 Wizard + Modal Post-Creación)

As a **Creator**,
I want to complete datos dinámicos de la normativa (nombre torneo, lugar, duración partidos, etc.) de forma opcional,
So that the normativa can be generated with all relevant information.

**Acceptance Criteria:**

**Given** Wizard Step 5 (Review & Create) is displayed
**When** Creator scrolls to "Normativa" section in the form
**Then** Optional fieldset appears with label "Normativa del Torneo (Opcional)" containing input fields for:
  - {{nombre_torneo}} → auto-filled from tournament name
  - {{nombre_organizador}} → Creator name (editable)
  - {{lugar_torneo}} → Location input
  - {{fecha_inicio}} → Start date (editable)
  - {{fecha_fin}} → End date (editable)
  - {{nombre_instalacion}} → Venue name (editable)
  - {{direccion_instalacion}} → Venue address (editable)
  - {{numero_campos}} → Number of fields (auto-filled from Step 3)
  - {{tipo_superficie}} → Surface type dropdown (Grass, Artificial turf, etc.)
  - {{minutos_anticipacion}} → Minutes before match (number input, default 15)
  - {{duracion_partido_total}} → Total match duration in minutes (number input)
  - {{mitades_partido}} → Number of halves (default 2)
  - {{minutos_partido}} → Minutes per half (number input)
  - {{minutos_descanso}} → Break duration (number input)
  - {{modalidad_juego}} → Game modality text (auto-filled, editable)
  - {{jugadores_campo}} → Outfield players (auto-filled from mode)
  - {{max_jugadores_equipo}} → Max players per tournament (number input)
  - {{max_jugadores_partido}} → Max players per match (number input)
  - {{numero_sustituciones}} → Number of substitutions (number input)
  - {{telefono_contacto}} → Contact phone
  - {{email_contacto}} → Contact email
  - {{nombre_contacto_organizador}} → Organizer contact name
  - Tiebreaker method checkboxes: "Sorteo", "Partido de desempate", "Penalties"
  - {{amarillas_suspension}} → Yellow cards for suspension (number input)
  - {{horas_reclamacion}} → Hours to file claims (number input, default 24)

**And** Creator can leave fields blank (normativa can be completed later)
**And** Creator clicks "Create Tournament" at the bottom

**When** "Create Tournament" is clicked
**Then** Tournament is created with all data
**And** Modal appears: "¿Quieres generar la normativa en estos momentos?" with buttons "Sí" and "No"

**If Creator clicks "Sí":**
**Then** Creator is redirected to normativa detail view / PDF generation page (Story 2.8)
**And** Normativa data is pre-populated from Step 5 form

**If Creator clicks "No":**
**Then** Modal closes, Creator is redirected to tournament detail view
**And** Normativa can be completed later via "Editar Normativa" option in tournament settings

**And** Audit log entry: "Normativa data submitted for tournament [Name] (completed fields: [count])"

---

### Story 2.8: Generar y Descargar Normativa como PDF

As a **Creator**,
I want to view, complete remaining normativa fields, and download normativa as a formatted PDF,
So that I have an official document to distribute to participants.

**Acceptance Criteria:**

**Given** Creator accesses normativa generation page (from Story 2.7 modal "Sí" OR from tournament edit → "Normativa")
**When** Normativa form loads
**Then** Page displays:
  - All {{variable}} fields from template (same as Story 2.7) with current values pre-filled
  - "Preview" button to see how PDF will look
  - "Download PDF" button to generate and download normativa

**And** Any field can be edited before PDF generation
**And** Conditional sections show/hide based on settings:
  - "Tarjetas" section only shows if "Contarán las tarjetas" is selected
  - "Eliminatorias" section only shows for SINGLE_ELIM, HYBRID_BASIC, or HYBRID_ADVANCED modes (NOT for LEAGUE)
  - Tiebreaker method sections (Sorteo/Partido desempate/Penalties) show only if selected

**When** Creator clicks "Preview"
**Then** Modal/preview pane shows formatted normativa as it will appear in PDF (with all variables substituted, conditional sections included/excluded)

**When** Creator clicks "Download PDF"
**Then** System:
  - Substitutes all {{variables}} with corresponding field values
  - Includes/excludes conditional sections based on configuration
  - Generates PDF with professional formatting (header with tournament name, sections, page breaks, footer with date/page numbers)
  - Downloads file as `{{nombre_torneo}}_Normativa.pdf`

**And** File size <2MB
**And** Generation time <2 seconds
**And** PDF is readable on all devices (mobile, desktop, print-friendly)
**And** Audit log entry: "Normativa PDF generated and downloaded for tournament [Name]"

**And** Creator can download PDF multiple times (edits persist)
**And** If Creator returns to tournament edit, can modify normativa fields again and re-download updated PDF

---

## Epic 3: Gestión de Equipos & Campos (Libraries Compartidas)

**Objetivo:** Implementar libraries reutilizables de equipos y campos que los creadores pueden compartir, importar y reutilizar en múltiples torneos.

**Requisitos Cubiertos:** FR1-FR12

### Story 3.1: Crear Library de Equipos para Creador

As a **Creator**,
I want to create teams in my personal library with name, location, and shield image,
So that I can reuse teams across multiple tournaments.

**Acceptance Criteria:**

**Given** Creator is on dashboard
**When** Creator clicks "Teams Library" or navigates to team library
**Then** Page shows list of creator's teams (empty initially)

**And** "Create Team" button opens a form with fields: Name, Location, Shield Image (upload)
**And** Creator can submit form to create team
**When** Team is created
**Then** Team is persisted to DB with:
  - name, location, shieldUrl, createdBy: Creator.id, createdAt, isPublic: false (initially private)
  - Team appears in library list

**And** Audit log: "Team created by [User]"

---

### Story 3.2: Permitir Crear Categorías de Mismo Equipo

As a **Creator**,
I want to create categories for the same team (e.g., PepitosFC Benjamín, PepitosFC Alevín),
So that I can manage different age groups or levels under the same team organization.

**Acceptance Criteria:**

**Given** Team exists in library
**When** Creator views team detail
**Then** Form shows:
  - Team name, location, shield
  - "Add Category" button
  - List of existing categories (empty initially)

**And** Creator can click "Add Category" to enter category name (e.g., "Benjamín", "Alevín")
**When** Category is created
**Then** Category is stored in Team.categories array (or separate TeamCategory table)
**And** Each category can be inscribed separately in tournaments

---

### Story 3.3: Implementar Compartición de Library (Read-Only para Otros Creadores)

As a **Creator**,
I want to share my teams with other creators so they can import them,
So that libraries grow and duplication is reduced.

**Acceptance Criteria:**

**Given** Creator has created teams
**When** Creator views team detail
**Then** Checkbox appears: "Make public (share with other creators)"

**When** Creator checks the box
**Then** Team.isPublic = true
**And** Team appears in "Shared Teams Library" for other creators (read-only)
**And** Original creator is shown as source
**And** Other creators can import the team to their tournament

**But** Other creators CANNOT edit the shared team (only original creator can edit)

---

### Story 3.4: Crear Library de Campos

As a **Creator**,
I want to create fields in my personal library with name and location,
So that I can reuse fields across multiple tournaments.

**Acceptance Criteria:**

**Given** Creator is on dashboard
**When** Creator clicks "Fields Library"
**Then** Page shows list of creator's fields (empty initially)

**And** "Create Field" button opens form with fields: Name, Location, Capacity (optional)
**And** Creator can submit to create field
**When** Field is created
**Then** Field is persisted to DB with: name, location, capacity, createdBy, createdAt, isPublic: false

**And** Field appears in library list
**And** Audit log: "Field created by [User]"

---

### Story 3.5: Implementar Importación de Equipos a Torneo

As a **Creator**,
I want to import teams from my library (or shared libraries) into a tournament,
So that I don't have to re-enter team information.

**Acceptance Criteria:**

**Given** Tournament is in creation or edit mode
**When** Creator clicks "Import Teams"
**Then** Modal shows:
  - Tabs: "My Teams", "Shared Teams"
  - Search/filter by team name
  - List of available teams with checkboxes

**And** Creator can select multiple teams to import
**When** "Import" button is clicked
**Then** Selected teams are added to tournament's team list
**And** UI shows teams now in tournament roster
**And** Audit log: "Teams imported into Tournament by [User]"

---

### Story 3.6: Cambiar Equipo en Torneo

As a **Creator**,
I want to swap a team for another available team in a tournament,
So that if a team can't participate, I can quickly replace it.

**Acceptance Criteria:**

**Given** Tournament has teams inscribed
**When** Creator clicks on a team in tournament roster
**Then** Team detail modal opens with "Change Team" option

**And** Creator can click "Change Team" to select replacement from library
**When** Replacement is selected and confirmed
**Then** Old team is replaced with new team in tournament roster
**And** Audit log: "Team [Old] replaced with [New] in Tournament [T] by [User]"

**Note:** Calendar regeneration and standings recalculation triggered by this change are handled in Epic 4 Story 4.8 (Trigger Calendar Regeneration on Team Change)

---

### Story 3.7: Marcar Equipos como "No Disponibles"

As a **Creator**,
I want to mark a team as unavailable without deleting it,
So that I can temporarily exclude it from tournaments.

**Acceptance Criteria:**

**Given** Team exists in tournament
**When** Creator clicks on team and selects "Mark as unavailable"
**Then** Team.status = "unavailable" (or isAvailable = false)

**And** Team still appears in roster but visually de-emphasized (grayed out, crossed out)
**And** System cannot select unavailable teams for calendar generation
**And** Audit log: "Team marked unavailable by [User]"

---

## Epic 4: Modalidades & Calendarios Dinámicos

**Objetivo:** Implementar lógica de generación de calendarios y brackets para cada modalidad, con cambios automáticos cuando equipos son modificados.

**Requisitos Cubiertos:** FR18-FR26, FR32-FR38, AR12-AR15

[Note: This epic is large; I'll provide the first few stories as examples to follow the same pattern]

### Story 4.1: Implementar Generador de Calendario para Modalidad Liga

As a **Developer**,
I want to implement calendar generation for League mode (round-robin),
So that matches are created automatically.

**Acceptance Criteria:**

**Given** Tournament mode is LEAGUE with N teams
**When** Calendar generation is triggered
**Then** Matches are created for round-robin schedule:
  - Total rounds: N-1 (for N teams)
  - Each team plays every other team once
  - Home/Away distinction (A vs B, then B vs A in later rounds)
  - Matches are distributed across available fields and time slots

**And** No team plays 2+ matches simultaneously
**And** Fields are used efficiently (no idle fields while matches need scheduling)
**And** Matches are persisted to DB with status: "pending"
**And** Tests verify correctness: total matches, no conflicts, distribution

---

### Story 4.2: Implementar Generador de Grupos & Calendario para Modalidad Híbrida Básica

As a **Developer**,
I want to implement calendar generation for Hybrid Basic mode (groups → single bracket),
So that group-phase and bracket-phase matches are created appropriately.

**Acceptance Criteria:**

**Given** Tournament mode is HYBRID_BASIC with 2 groups, 4 teams per group
**When** Calendar generation is triggered
**Then**:

Phase 1 - Groups:
- 2 groups created, each with 4 teams
- Each group is round-robin (3 matches per team = 6 matches per group)
- Total 12 group-phase matches

Phase 2 - Bracket (generated after groups complete):
- 4 teams advance (1st & 2nd of each group)
- Single elimination bracket: 4 teams → 2 semifinals → 1 final = 3 matches

**And** Matches for Phase 1 only are visible initially
**And** Phase 2 matches are provisional (no equipos asignados yet)
**And** Once group phase ends, Phase 2 teams are determined and bracket is finalized

---

### Story 4.3: Crear Configuración de Desempate Aplicable

As a **Developer**,
I want to apply tiebreaker configuration to standings calculation,
So that standings reflect correct order when teams have equal points.

**Acceptance Criteria:**

**Given** Tournament.tiebreaker_config = ["points", "goalsFor", "goalDifference", "headToHead"]
**When** calculateStandings() is called for a group
**Then** Standings are sorted by:
  1. Total points (descending)
  2. If tied: Total goals scored (descending)
  3. If tied: Goal difference (descending)
  4. If tied: Head-to-head record
  5. If still tied: Arbitrary (e.g., alphabetical)

**And** Standings include position (1st, 2nd, 3rd, etc.)
**And** Tests verify tiebreaker is applied correctly with sample data

---

### Story 4.4: Auto-Completar Calendario Cuando Equipos se Añaden

As a **System**,
I want to automatically regenerate calendar when new teams are added to slots vacíos,
So that creator doesn't have to manually regenerate.

**Acceptance Criteria:**

**Given** Tournament created with 2 empty team slots (of 4 teams needed)
**When** Creator imports 2 new teams
**Then** System automatically:
  - Detects that team slots are filled
  - Regenerates calendar with all 4 teams
  - Recalculates groups/brackets
  - Updates matches in DB

**And** Spectators see updated calendar via WebSocket (<5s)
**And** Audit log: "Calendar auto-regenerated when teams added"

---

### Story 4.5: Permitir Cambio Manual de Horarios de Partidos

As a **Creator**,
I want to change the time/field of a specific match manually,
So that I can adapt to field availability or other scheduling constraints.

**Acceptance Criteria:**

**Given** Tournament has matches scheduled
**When** Creator views match detail
**Then** Form shows:
  - Match: Team A vs Team B
  - Current schedule: Date, Time, Field
  - Edit buttons for each field

**And** Creator can click to change Date, Time, or Field
**When** Change is submitted
**Then** Match is updated with new schedule
**And** Update is broadcast to spectators (<5s)
**And** Audit log: "Match [A vs B] rescheduled from [old] to [new] by [Creator]"

---

### Story 4.6: Implementar Generador de Calendario para Modalidad Eliminatoria

As a **Developer**,
I want to implement calendar generation for Single Elimination mode,
So that matches are created automatically for bracket-style tournaments.

**Acceptance Criteria:**

**Given** Tournament mode is SINGLE_ELIM with N teams (power of 2: 4, 8, 16, 32)
**When** Calendar generation is triggered
**Then** Matches are created for single elimination bracket:
  - Total matches: N-1 (e.g., 8 teams = 7 matches)
  - Semifinals, Finals, etc. are generated with proper progression
  - Matches are distributed across available fields and time slots
  - No team plays 2+ matches simultaneously

**And** Matches are persisted to DB with status: "pending"
**And** Tests verify correctness: total matches, bracket structure, no conflicts

---

### Story 4.7: Implementar Generador de Calendario para Modalidad Híbrida Avanzada

As a **Developer**,
I want to implement calendar generation for Hybrid Advanced mode (groups → multiple brackets by classification),
So that complex tournament structures with multiple final brackets are supported.

**Acceptance Criteria:**

**Given** Tournament mode is HYBRID_ADVANCED with N groups, M teams per group, K brackets
**When** Calendar generation is triggered
**Then** Phase 1 (Groups): Round-robin per group (same as Hybrid Basic)
**And** Phase 2 (Brackets): K brackets created based on team classification
  - Each bracket is independent single-elimination
  - Teams distributed by their group ranking

**And** Matches for Phase 1 only are visible initially
**And** Phase 2 brackets are provisional until group completion
**And** Tests verify bracket distribution and match counts

---

### Story 4.8: Trigger Calendar Regeneration on Team Change

As a **System**,
I want to automatically trigger calendar regeneration when teams are changed in a tournament,
So that matches, standings, and brackets are updated consistently.

**Acceptance Criteria:**

**Given** Creator changes a team in tournament (Story 3.6 completed)
**When** Team swap is persisted
**Then** System automatically:
  - Calls calendar regeneration for the tournament's modal type (League, Single Elim, Hybrid Basic, or Hybrid Advanced)
  - Recalculates standings for affected groups
  - Updates brackets if in bracket phase
  - Publishes TEAM_CHANGED and SCHEDULE_CHANGED events to Redis
  - All WebSocket clients receive updates (<5s)

**And** Matches already played preserve old team in result history
**And** Audit log: "Calendar regenerated due to team change"

---

## Epic 5: Real-Time Broadcasting & WebSockets

**Objetivo:** Implementar WebSocket server integrado, event emitter tipado, y Redis pub/sub para broadcast de cambios a 100 usuarios simultáneos con latencia <5s.

**Requisitos Cubiertos:** FR71-FR74, FR21, NFR3-NFR7, AR16-AR27

### Story 5.1: Configurar WebSocket Server en Next.js API Routes

As a **Developer**,
I want to set up WebSocket server on `/api/ws` endpoint,
So that clients can establish persistent connections for real-time updates.

**Acceptance Criteria:**

**Given** Next.js project initialized
**When** I create `/app/api/ws/route.ts`
**Then** WebSocket server is created using `ws` library (or Socket.io)

**And** Server handles WebSocket upgrade at `/api/ws`
**And** Client can establish connection: `const ws = new WebSocket('ws://localhost:3000/api/ws')`
**And** Connection is authenticated (client sends session token)
**And** Tests verify WebSocket handshake succeeds

---

### Story 5.2: Implementar Typed Event Emitter

As a **Developer**,
I want to create a typed event emitter that defines tournament events,
So that events are type-safe and explicit.

**Acceptance Criteria:**

**Given** WebSocket server initialized
**When** I create `src/server/events/eventBus.ts`
**Then** EventEmitter is defined with types:
  - `MATCH_RESULT_UPDATED`: { tournamentId, matchId, homeGoals, awayGoals, ... }
  - `STANDINGS_CHANGED`: { tournamentId, groupId, standings: [...] }
  - `SCHEDULE_CHANGED`: { tournamentId, matches: [...] }
  - `BRACKET_ASSIGNED`: { tournamentId, brackets: [...] }
  - `TEAM_CHANGED`: { tournamentId, oldTeamId, newTeamId }

**And** Each event type is validated by TypeScript
**And** EventBus has methods: `emit(event)`, `on(eventType, handler)`, `off(eventType, handler)`
**And** Tests verify events are emitted and handlers are called

---

### Story 5.3: Conectar Redis Pub/Sub para Broadcasting

As a **Developer**,
I want to use Redis pub/sub to broadcast events to multiple servers,
So that horizontal scaling is possible.

**Acceptance Criteria:**

**Given** Redis server is running (locally for dev, managed service for prod)
**When** EventBus emits an event
**Then** Event is published to Redis channel: `tournament:{tournamentId}:{eventType}`

**And** All WebSocket connections subscribed to that channel receive the event
**And** Client broadcasts: WebSocket payload is sent <5s after backend event emission
**And** Tests verify Redis pub/sub delivery with multiple mock clients

---

### Story 5.4: Implementar Reconexión con Exponential Backoff

As a **Client**,
I want to automatically reconnect to WebSocket if connection drops,
So that temporary network issues don't break real-time updates.

**Acceptance Criteria:**

**Given** WebSocket client is connected
**When** Connection drops (network error, server restart, etc.)
**Then** Client automatically attempts to reconnect:
  - Attempt 1: immediate
  - Attempt 2: 1 second
  - Attempt 3: 2 seconds
  - Attempt 4: 4 seconds
  - Attempt 5: 8 seconds
  - (exponential backoff with max 30 second delay)

**And** After successful reconnection, client re-subscribes to tournament events
**And** No data is lost (server persists state, client syncs on reconnect)
**And** Tests verify reconnection logic with simulated disconnections

---

### Story 5.5: Enviar Actualizaciones de Clasificación en Tiempo Real

As a **Admin**,
I want to see match results reflected in standings immediately when entered,
So that I can verify correctness in real-time.

**Acceptance Criteria:**

**Given** Match result is entered by Admin
**When** tRPC mutation `updateMatchResult` is called
**Then**:
  1. Backend validates result (not already played, valid goals, etc.)
  2. Match is updated in DB
  3. Standings for affected group are recalculated
  4. `STANDINGS_CHANGED` event is emitted with new standings JSON
  5. Event is published to Redis channel `tournament:{id}:STANDINGS_CHANGED`
  6. All WebSocket clients receive standings payload
  7. Client renders updated standings

**And** Total latency from input to UI update is <5 seconds
**And** Tests verify latency with mock Redis + multiple clients

---

### Story 5.6: Sincronizar Cambios de Equipos en Tiempo Real

As a **Spectator**,
I want to see calendar updated immediately when teams change,
So that I always see accurate information.

**Acceptance Criteria:**

**Given** Creator changes a team in tournament
**When** tRPC mutation `swapTeam` is called
**Then**:
  1. Team is swapped in tournament roster
  2. Calendar is regenerated with new team
  3. `TEAM_CHANGED` event is emitted
  4. `SCHEDULE_CHANGED` event is emitted with updated matches
  5. Both events are published to Redis
  6. All WebSocket clients receive updates
  7. Client UI updates: roster shows new team, calendar shows updated matches

**And** Latency <5 seconds
**And** Tests verify multiple simultaneous team changes don't conflict

---

## Epic 6A: Creator Dashboard

**Objetivo:** Implementar dashboard especializado del Creator con vistas para gestionar todos sus torneos, equipos, campos, y monitorear estado en tiempo real.

**Requisitos Cubiertos:** FR54-FR57, FR87, NFR1, NFR2, NFR18, NFR19

### Story 6A.1: Crear Dashboard del Creador (Visión General de Torneos)

As a **Creator**,
I want to see a dashboard with all my tournaments,
So that I can manage and monitor them from a central place.

**Acceptance Criteria:**

**Given** Creator is logged in
**When** Creator navigates to `/dashboard/creator`
**Then** Dashboard shows:
  - "My Tournaments" list with cards showing:
    - Tournament name, type, status (En formación / Publicado / En juego / Finalizado)
    - Thumbnail or icon
    - Quick stats: Teams inscribed, Matches played, Current group standings preview
  - "Create Tournament" button (opens wizard)
  - "Teams Library" link
  - "Fields Library" link
  - "Settings" link

**And** Each tournament card is clickable, leads to tournament detail view
**And** Load time <4s with gzip compression
**And** Responsive: works on mobile (375px+), tablet, desktop

---

### Story 6A.2: Crear Vista de Detalle de Torneo (para Creador)

As a **Creator**,
I want to view detailed information about a tournament I created,
So that I can monitor it.

**Acceptance Criteria:**

**Given** Creator clicks on a tournament
**When** Tournament detail page loads
**Then** Page shows:
  - Tournament name, type, status, dates
  - Teams inscribed (with buttons to add/remove/swap teams)
  - Fields assigned
  - Matches & Calendar view (read-only display)
  - Standings (current group standings)
  - Bracket preview (if applicable)
  - Admins assigned (with links to manage permissions)
  - "Download Normativa" button (generates PDF)

**And** All sections update in real-time via WebSocket
**And** Edit/change actions link to dedicated stories (6A.3, 6A.4, 6A.5)

---

### Story 6A.3: Permitir Creator Editar Detalles de Torneo

As a **Creator**,
I want to edit tournament details (name, location, configuration),
So that I can correct information or update tournament settings.

**Acceptance Criteria:**

**Given** Creator is on tournament detail view
**When** Creator clicks "Edit Tournament Details" button
**Then** Form opens with editable fields:
  - Tournament name
  - Tournament location
  - Tournament dates (start, end)
  - Description (optional)
  - Associated fields
  - Tiebreaker configuration (drag-to-reorder)

**And** Creator can submit form to save changes
**When** Changes are submitted
**Then** Tournament is updated in DB
**And** Update is broadcast via WebSocket to all viewers
**And** Audit log: "Tournament [Name] edited by [Creator]"

---

### Story 6A.4: Gestionar Administradores (Añadir/Eliminar/Permisos)

As a **Creator**,
I want to manage administrators for my tournament,
So that I can delegate permissions to team members.

**Acceptance Criteria:**

**Given** Creator is on tournament detail view
**When** Creator clicks "Manage Admins" or "Gestión de Admins"
**Then** Admin management modal opens showing:
  - Current admins list with name, email, permissions
  - "Add Admin" button
  - "Remove" button per admin
  - Checkbox list of permissions per admin (Manage Results, Change Schedule, Manage Teams)

**And** Creator can click "Add Admin" to add new admin (email, permissions)
**When** Admin is added
**Then** Admin is created in tournament with selected permissions
**And** Audit log: "Admin [Name] added with permissions [list]"

**When** Creator unchecks permission
**Then** Admin's permissions are updated
**And** Audit log: "Permissions updated for Admin [Name]"

**When** Creator clicks "Remove"
**Then** Admin is deleted
**And** Audit log: "Admin [Name] removed"

---

### Story 6A.5: Cambiar Estado de Torneo

As a **Creator**,
I want to change the tournament state (En formación → Publicado → En juego → Finalizado),
So that I can control tournament visibility and status.

**Acceptance Criteria:**

**Given** Creator is on tournament detail view
**When** Creator clicks "Change Status" dropdown
**Then** Dropdown shows available states:
  - En formación (private)
  - Publicado (public)
  - En Juego (public)
  - Aplazado (public)
  - Suspendido (public)
  - Finalizado (public)

**And** Creator selects new state
**When** New state is submitted
**Then** Tournament state is updated
**And** Visibility rules applied (En formación = private, others = public)
**And** WebSocket broadcasts state change to spectators
**And** Audit log: "Tournament state changed from [Old] to [New]"

---

## Epic 6B: Admin Dashboard & Ingreso de Resultados

**Objetivo:** Implementar dashboard especializado del Admin con capacidad de ingresar resultados en vivo, cambiar horarios, y ver clasificaciones actualizadas automáticamente.

**Requisitos Cubiertos:** FR58-FR62, FR39-FR42, FR87, NFR1, NFR2, NFR18, NFR19

### Story 6B.1: Crear Dashboard del Administrador (Ingreso de Resultados)

As a **Admin**,
I want to see tournaments where I have admin permissions,
So that I can manage results and schedules.

**Acceptance Criteria:**

**Given** Admin is logged in
**When** Admin navigates to `/dashboard/admin`
**Then** Dashboard shows:
  - Tournaments where I have admin role
  - Each tournament shows:
    - Tournament name, status
    - Upcoming matches needing results
    - Scheduled matches (with editable fields/times)
    - Link to detailed view

**And** Permissions are respected: Only tournaments where I'm assigned appear
**And** Admin sees only features permitted (if "MANAGE_RESULTS" permission, see result entry; if "CHANGE_SCHEDULE", see schedule edit)

---

### Story 6B.2: Crear Modal de Ingreso de Resultados (Rápido)

As a **Admin**,
I want to quickly enter match results (goals, winner),
So that standings are updated immediately.

**Acceptance Criteria:**

**Given** Admin clicks on a pending match
**When** Result entry modal opens
**Then** Modal shows:
  - Match: Team A vs Team B
  - Input fields: Home team goals, Away team goals
  - Submit button
  - Cancel button

**And** Form validates: Goals must be non-negative integers
**And** Admin can submit in <10 seconds
**When** Submit is clicked
**Then** Result is persisted, standings are recalculated, broadcast via WebSocket
**And** Modal closes, standings are updated in background view
**And** Audit log: "Result entered by [Admin]: A 2-1 B"

---

### Story 6B.3: Permitir Admin Cambiar Horarios y Campos de Partidos

As a **Admin**,
I want to change match schedules and field assignments,
So that I can adapt to field availability or schedule changes.

**Acceptance Criteria:**

**Given** Admin is on tournament dashboard
**When** Admin views match details or clicks "Edit Schedule" on a match
**Then** Form opens showing:
  - Match: Team A vs Team B
  - Current Date, Time, Field
  - Editable fields for Date, Time, Field
  - Available fields dropdown
  - Available time slots for selected field

**And** Admin can change Date, Time, and/or Field
**When** Changes are submitted
**Then** Match is updated with new schedule
**And** Update is broadcast via WebSocket to all spectators (<5s)
**And** Conflict checking prevents double-booking of fields
**And** Audit log: "Match [A vs B] schedule changed from [old] to [new] by [Admin]"

---

## Epic 6C: Spectator Dashboard

**Objetivo:** Implementar dashboard público especializado del Spectator con vistas especializadas para seguimiento de torneos en tiempo real.

**Requisitos Cubiertos:** FR63-FR70, FR87-FR93, NFR1, NFR2, NFR18, NFR19

### Story 6C.1: Crear Vista de Espectador (Navegación de Torneo)

As a **Spectator**,
I want to view tournament information from a public view,
So that I can follow matches, standings, and brackets.

**Acceptance Criteria:**

**Given** Spectator accesses public tournament URL (from QR or link)
**When** Tournament page loads
**Then** Page shows menu with tabs:
  - Clasificación (Standings)
  - Partidos y Calendario (Schedule)
  - Equipos (Roster)
  - Estadísticas (Stats)
  - Bracket (if applicable)
  - Navigation menu (mobile hamburger menu on small screens)

**And** Each tab shows relevant information (standings, schedule, etc.)
**And** Spectator can mark tournament as favorite if logged in
**And** Updates are real-time (matches, standings change <5s)

---

### Story 6C.2: Implementar Vista "Clasificación" (Standings)

As a **Spectator**,
I want to view current standings of tournament groups,
So that I can see which teams are leading.

**Acceptance Criteria:**

**Given** Spectator navigates to "Clasificación" tab
**When** Tab loads
**Then** View shows:
  - Group selector (if multiple groups): Dropdown "Group A", "Group B", etc.
  - Selected group standings table with columns:
    - Position (1, 2, 3, ...)
    - Team name & logo
    - Matches played
    - Wins / Draws / Losses
    - Goals for / Goals against / Goal difference
    - Points
    - Trend indicator (↑ up, ↓ down, → same vs last round)

**And** Table is sorted by tiebreaker rules configured for tournament
**And** Standings update in real-time (<5s) when results are entered
**And** Responsive table on mobile (scrollable if needed)

---

### Story 6C.3: Implementar Vista "Partidos y Calendario"

As a **Spectator**,
I want to see all matches scheduled and their results,
So that I know when and where matches are played.

**Acceptance Criteria:**

**Given** Spectator navigates to "Partidos y Calendario" tab
**When** Tab loads
**Then** View shows:
  - Date/time selector or scroll through dates
  - For each date, list of matches:
    - Team A vs Team B
    - Time, Field, Current score (if ongoing/completed)
    - Status badge: "Scheduled", "Ongoing", "Completed"
  - Filter by group (if applicable)
  - Sort options: By time, By group, By field

**And** Clicking a match shows detail (teams, officials, etc.)
**And** Matches update in real-time (live score, status changes)

---

### Story 6C.4: Implementar Vista "Equipos"

As a **Spectator**,
I want to see all teams inscribed in tournament,
So that I know who's participating.

**Acceptance Criteria:**

**Given** Spectator navigates to "Equipos" tab
**When** Tab loads
**Then** View shows:
  - List or grid of teams with:
    - Team logo/shield
    - Team name
    - Location
    - Group assignment (if applicable)
    - Player count (optional)

**And** Clicking team shows roster (if available)
**And** Responsive grid (4 cols on desktop, 2 on tablet, 1 on mobile)

---

### Story 6C.5: Implementar Vista "Estadísticas"

As a **Spectator**,
I want to see basic statistics of tournament,
So that I can understand player performance.

**Acceptance Criteria:**

**Given** Spectator navigates to "Estadísticas" tab
**When** Tab loads
**Then** View shows:
  - Top scorers (players with most goals)
  - Most assists
  - Most yellow cards
  - Team with most victories
  - Team with best goal difference
  - Match information: Total matches played, Completed, Pending

**And** All stats are auto-calculated from match data
**And** Stats update in real-time

---

### Story 6C.6: Implementar Vista "Bracket" (Eliminatoria)

As a **Spectator**,
I want to see bracket visualization of elimination phase,
So that I can track teams through the tournament.

**Acceptance Criteria:**

**Given** Tournament has bracket phase (Single Elim or Hybrid)
**When** Spectator navigates to "Bracket" tab
**Then** View shows:
  - Bracket diagram with:
    - Semifinal matchups (if applicable)
    - Final matchup
    - Winners' names (or "TBD" if not yet determined)
  - Matches in bracket are clickable, show score/status
  - Bracket updates as matches are played

**And** For provisional brackets (before group phase ends), shows "Posición 1 Grupo A vs Posición 2 Grupo B" placeholders
**And** Once group phase ends, actual teams are shown
**And** Responsive: adjusts to screen size, maybe scrollable horizontally on mobile

---

## Epic 7: Publicidad & Sistema de Monetización

**Objetivo:** Implementar sistema de 4 slots de publicidad por torneo con banners, analytics de visualizaciones, y contador de vistas.

**Requisitos Cubiertos:** FR75-FR80

### Story 7.1: Crear Modelo de Slots de Publicidad

As a **Creator**,
I want to create up to 4 advertisement slots for my tournament,
So that sponsors can advertise and I can earn revenue.

**Acceptance Criteria:**

**Given** Creator is on tournament detail
**When** Creator scrolls to "Advertising" section or clicks "Manage Ads"
**Then** Form shows:
  - Current ad slots: 4 available, X used
  - List of existing ads (if any)
  - "Add Ad Slot" button

**And** Creator can click to create ad slot with:
  - Slot name (e.g., "Banner Top", "Sidebar Right")
  - Price (default 50€)
  - Status: Available / Sold
  - Position on page (e.g., top, sidebar, bottom)

**And** Ad is saved to DB
**And** Creator can edit/delete ads

---

### Story 7.2: Permitir Sponsor Subir Creativa (Banner)

As a **Sponsor**,
I want to upload my ad creative (banner image) for a purchased ad slot,
So that my ad is displayed in the tournament.

**Acceptance Criteria:**

**Given** Sponsor has purchased an ad slot (or Creator assigned them one)
**When** Sponsor clicks "Upload Creative" for the ad slot
**Then** Form shows:
  - File upload field (image: PNG, JPG, max 2MB)
  - Preview of uploaded image
  - Link text (optional)
  - Link URL (where banner directs when clicked)
  - Submit button

**And** Sponsor can upload and confirm
**When** Upload is complete
**Then** Banner image is stored (cloud storage or local)
**And** Ad status: "Active" (showing on tournament page)

---

### Story 7.3: Mostrar Banners en Vistas de Espectador

As a **System**,
I want to display sponsor banners in spectator views,
So that sponsors get visibility.

**Acceptance Criteria:**

**Given** Tournament has active ad slots with creative
**When** Spectator views tournament (any tab: standings, schedule, etc.)
**Then** Banners are displayed in predefined positions (top, sidebar, bottom, etc.)

**And** Each banner shows sponsor creative image with optional link
**And** Banners are responsive (resize for mobile)
**And** Banners don't block content
**And** Audit log tracks each banner view

---

### Story 7.4: Rastrear Visualizaciones de Banners

As a **System**,
I want to track how many times each banner is viewed,
So that sponsors can see ROI.

**Acceptance Criteria:**

**Given** Banner is displayed in spectator view
**When** Page loads with banner visible
**Then** View is recorded:
  - AdSlot.id is logged
  - Timestamp
  - User session (if logged in) or anonymous user ID
  - Page viewed (standings, schedule, etc.)
  - Device type (mobile, desktop)
  - Duration visible (optional, tracked by JS)

**And** AdSlot.viewCount incremented
**And** View is queried efficiently for analytics

---

### Story 7.5: Dashboard de Sponsor - Ver Analytics

As a **Sponsor**,
I want to see how many times my ad was viewed,
So that I can evaluate campaign performance.

**Acceptance Criteria:**

**Given** Sponsor has purchased ad slot
**When** Sponsor navigates to their sponsor dashboard (or Creator provides link)
**Then** Page shows:
  - Ad slot name
  - Banner image
  - Total views: 847 views
  - Views by hour (graph showing peak viewing times)
  - Click-through rate (if link provided)
  - Device breakdown: Mobile: 60%, Desktop: 40%

**And** Analytics are updated in real-time
**And** Sponsor can download report (optional)

---

## Epic 8: URLs, QR & Compartición Social

**Objetivo:** Implementar URLs compartibles únicas, códigos QR dinámicos, meta tags para redes sociales, y SEO básico.

**Requisitos Cubiertos:** FR81-FR86

### Story 8.1: Generar URL Única y Shareable por Torneo

As a **System**,
I want to assign a unique, shareable URL to each tournament,
So that users can easily access and share tournaments.

**Acceptance Criteria:**

**Given** Tournament is created
**When** Tournament is saved
**Then** System generates:
  - URL slug: `/tournament/{tournament-slug}` (based on name, e.g., "copa-perez-2025")
  - Full URL: `https://torneo-bmad.app/tournament/copa-perez-2025`
  - URL is unique (no duplicates)

**And** URL is stored in Tournament.slug
**And** Slug is user-friendly (lowercase, hyphens, no special chars)
**And** Tests verify slug generation and uniqueness

---

### Story 8.2: Generar Código QR Dinámico

As a **Creator**,
I want to generate a QR code for my tournament URL,
So that I can print it and place it at fields for quick access.

**Acceptance Criteria:**

**Given** Tournament has URL slug
**When** Creator navigates to tournament detail
**Then** "QR Code" section shows:
  - Generated QR code image (PNG)
  - "Download QR" button

**And** Creator can click to download QR code
**When** QR is scanned by any user
**Then** Scan redirects to tournament public URL
**And** QR code is generated using library (e.g., `qrcode` npm package)
**And** QR encodes full tournament URL

---

### Story 8.3: Crear Meta Tags Dinámicos para SEO & Redes Sociales

As a **System**,
I want to generate dynamic meta tags for each tournament,
So that shared URLs show rich previews in WhatsApp, Instagram, etc.

**Acceptance Criteria:**

**Given** Tournament public page is accessed
**When** Page loads
**Then** HTML <head> includes meta tags:
  - `<title>Copa Pérez 2025 - Torneo-BMAD</title>`
  - `<meta name="description" content="Torneo de fútbol Copa Pérez 2025 con 16 equipos...">`
  - `<meta property="og:title" content="Copa Pérez 2025">`
  - `<meta property="og:description" content="...">`
  - `<meta property="og:image" content="https://...../tournament-preview.png">`
  - `<meta property="og:url" content="https://torneo-bmad.app/tournament/copa-perez-2025">`
  - `<meta property="og:type" content="website">`

**And** When shared on WhatsApp/Facebook/Instagram, link shows rich preview (title, description, image)
**And** Image is tournament thumbnail (or auto-generated from standings/bracket)
**And** Meta tags are updated on page render (Next.js server-side rendering)

---

### Story 8.4: Implementar SEO Básico (Sitemap, Canonical Tags)

As a **System**,
I want to enable basic SEO so tournaments can be discovered via Google Search,
So that visibility is improved.

**Acceptance Criteria:**

**Given** Tournament URLs are generated
**When** User visits `/sitemap.xml`
**Then** XML sitemap is returned with:
  - `<loc>https://torneo-bmad.app/tournament/copa-perez-2025</loc>`
  - `<lastmod>2025-05-05</lastmod>`
  - `<changefreq>daily</changefreq>`
  - `<priority>0.8</priority>`
  - (all tournament URLs listed)

**And** Each tournament page includes `<link rel="canonical" href="...">`
**And** Robots.txt allows crawling (`User-agent: * Allow: /`)
**And** Google Search Console integration is possible

---

## Epic 9: Audit Trail & Persistencia de Datos

**Objetivo:** Implementar audit trail completo, recuperación de sesión, y garantía de integridad de datos.

**Requisitos Cubiertos:** FR97-FR99, NFR21, AR10

### Story 9.1: Registrar Todos los Cambios en Audit Log

As a **System**,
I want to log all mutations (create, update, delete) with WHO, WHAT, WHEN, before/after state,
So that we have complete audit trail for compliance and debugging.

**Acceptance Criteria:**

**Given** Audit middleware is implemented
**When** Any tRPC mutation is executed
**Then** AuditLog entry is created with:
  - id: UUID
  - entityType: "tournament", "match", "standings", etc.
  - entityId: ID of changed entity
  - action: "CREATE", "UPDATE", "DELETE"
  - changedBy: User.id who made the change
  - changedAt: Current timestamp
  - beforeState: JSON of state before change (null for CREATE)
  - afterState: JSON of state after change
  - reason: Optional reason provided by user

**And** All changes are logged (no mutation escapes logging)
**And** Audit log is append-only (immutable)
**And** Tests verify logging for sample mutations

---

### Story 9.2: Implementar Query de Audit Trail (para debugging)

As a **Admin**,
I want to view audit trail for a specific tournament or entity,
So that I can debug issues and understand change history.

**Acceptance Criteria:**

**Given** Admin is viewing tournament
**When** Admin clicks "View Audit Trail" (advanced feature)
**Then** Modal/page shows:
  - Filters: Entity type, date range, user, action type
  - Timeline of changes:
    - [2025-05-05 14:23] User Nacho updated Tournament "Copa Pérez" (state: "En juego" → "Finalizado")
    - [2025-05-05 14:15] User Carlos updated Match "Team A vs Team B" (goals: "1-0" → "2-0")
    - ... more entries

**And** Clicking entry shows before/after JSON diff
**And** Query is efficient (indexed by entity_id, timestamp)

---

### Story 9.3: Prevenir Pérdida de Datos en Desconexiones

As a **System**,
I want to gracefully handle network disconnections,
So that data is not lost if user's connection drops.

**Acceptance Criteria:**

**Given** WebSocket connection is established
**When** Connection drops (network error, temporary outage)
**Then**:
  - Pending requests (tRPC mutations) are queued locally
  - Reconnection logic triggers (exponential backoff)
  - Upon reconnection, queued requests are retried
  - Server ensures idempotency: same request sent twice results in single change

**And** User sees "Connecting..." indicator while offline
**And** User sees "Connected" when back online
**And** All pending changes are synced

---

### Story 9.4: Permitir Usuario Restaurar Sesión

As a **User**,
I want to continue my session if I accidentally refresh the page,
So that I don't lose context.

**Acceptance Criteria:**

**Given** User is logged in and viewing a tournament
**When** User presses F5 to refresh page
**Then**:
  - Session is restored (sessionId is in secure HttpOnly cookie)
  - User is still authenticated (no need to re-login)
  - Tournament view is reloaded with current data
  - Any navigation state is lost (that's acceptable, but auth persists)

**And** Session persists for 24 hours of inactivity (then requires re-login)
**And** Logout clears session completely

---

## Summary

Este documento proporciona la base para 11 épicas y 60+ historias de usuario, descomponiendo completamente los 99 requisitos funcionales, 21 no-funcionales, y decisiones arquitectónicas en trabajo implementable.

**Pasos Siguientes (Step 4):**
1. Validar que épicas y stories cumplen con requisitos
2. Estimar esfuerzo (story points, horas)
3. Asignar prioridades
4. Planificar sprints
