---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7]
allADRsComplete: true
governanceDocuments: 8
adrDocuments: 7
edgeCasesMitigated: 9
step7ValidationComplete: true
validationMethod: "Party Mode (4 experts, 10 clarifications) + Edge Case Hunter (9 boundary conditions, all mitigated)"
step6Status: "COMPLETE - All ADRs documented, all edge cases mitigated"
step7Status: "COMPLETE - All 99 FRs validated, coherence checked, readiness confirmed, ready for Step 8"
inputDocuments: 
  - "prd.md"
  - "product-brief-torneo-BMAD.md"
workflowType: 'architecture'
project_name: 'torneo-BMAD'
user_name: 'Nacho'
date: '2026-05-04'
starterTemplate: 't3-stack'
starterCommand: 'npm create t3-app@latest torneo-bmad'
architectureDecisions:
  database:
    engine: "PostgreSQL"
    auditStrategy: "Audit Table Pattern (separado)"
    cachingStrategy: "Sin caching (máximo rigor)"
  tournamentModes:
    configStrategy: "JSON Schema Config"
    logicStrategy: "Shared Library (DRY)"
    validationStrategy: "Middleware tRPC"
  websocket:
    eventPattern: "Typed Event Emitter"
    serverArchitecture: "WebSocket integrado en Next.js API Routes"
    clientResilience: "Reconnection Logic con Exponential Backoff"
  frontend:
    stateManagement: "Zustand"
    updatePattern: "Optimistic Updates"
    invalidationStrategy: "Event-Driven Invalidation"
  testing:
    pyramid: "45% Unit, 35% Integration, 15% E2E"
    coverage: "70-80% código crítico"
    framework: "Jest"
    modeValidation: "Contract Tests + Mode-Specific Tests"
    auditValidation: "Audit Middleware Tests"
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements Overview (99 FRs Total):**

torneo-BMAD organiza sus requisitos funcionales en torno a **elasticidad operativa** — la capacidad de cambiar un aspecto del torneo (equipos, horarios, resultados) una sola vez y ver propagación automática sin fricción manual.

**Categorías principales:**
1. **Gestión de Equipos & Campos** — Library compartida, importación, cambios con propagación automática a calendario/clasificaciones
2. **Gestión de Torneos & Estados** — Creación con modalidades (Liguilla, Eliminatoria, Híbrida), transiciones de estado (Formación → Publicado → En Juego → Finalizado)
3. **Calendarios & Horarios** — Generación automática opcional, cambio manual en cualquier momento, visibilidad real-time
4. **Clasificaciones & Desempate** — Cálculo automático en tiempo real, componente configurable de desempate por torneo sin redeploy
5. **Brackets** — Generación dinámica según modalidad, visualización provisional de posiciones, actualización automática de asignaciones
6. **Ingreso de Resultados** — Validación, cálculo cascada de clasificaciones y brackets
7. **Autenticación & RBAC** — Keycloak + OAuth (Google/Microsoft), roles Creator/Admin/Spectator con permisos granulares
8. **Dashboards Contextuales** — Creator (gestión), Admin (resultados + horarios), Spectator (visualización)
9. **Real-Time Updates** — WebSocket para propagación <5s de cambios de equipos, horarios, resultados, brackets
10. **Publicidad & Monetización** — 4 slots por torneo, visualización de banners, counter de vistas, analytics básico
11. **URLs & Compartición** — URLs únicas, QR dinámico, meta tags para SEO/redes sociales
12. **Multi-idioma** — Español/Inglés con i18n

**Critical Architecture Implications:**
- **Desacoplamiento obligatorio** de modalidades de torneo (lecciones de fallos anteriores)
- **Lógica compartida** para cálculos de puntos, generación de clasificaciones, actualización de brackets
- **Propagación automática** de cambios: cambio de equipo → calendar + partidos + clasificación se actualizan sin intervención manual
- **No existe concepto de "recalcular todo"** — las actualizaciones deben ser incrementales y eficientes

**Non-Functional Requirements (21 NFRs):**

| Aspecto | Objetivo | Crítico? |
|--------|----------|---------|
| **Carga inicial** | <4s en 4G | ✓ Sí |
| **TTI (Time-to-Interactive)** | <5s | ✓ Sí |
| **Real-time updates** | <5s vía WebSocket | ✓ Sí (elasticidad operativa) |
| **Usuarios simultáneos** | 100 en MVP | ✓ Sí |
| **Seguridad** | HTTPS + RBAC + audit trail | ✓ Sí |
| **Escalabilidad** | Horizontal vía Redis pub/sub | Medio |
| **Accesibilidad** | WCAG 2.1 Level A | Medio |
| **Compatibilidad** | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ | ✓ Sí |
| **Responsive** | 375px-2560px mobile-first | ✓ Sí |
| **Uptime** | 99% (máximo 3.6h downtime/mes) | ✓ Sí |

### Scale & Complexity Assessment

**Complejidad General: MEDIA-BAJA (tras clarificaciones)**

**Indicadores:**
- ✓ Cálculos de clasificaciones complejos (desempates, múltiples criterios)
- ✓ Real-time bidireccional (WebSocket)
- ✓ 3 modalidades principales + 3 sub-variantes híbridas (configurables, no custom)
- ✓ RBAC con permisos granulares + audit trail
- **✓ Elasticidad operativa ACOTADA:** Partidos jugados son inmutables, desempate configurable solo antes de resultados
- **✓ Estados disjuntos:** Grupos y Brackets nunca simultáneamente activos (simplifica máquina de estados)

**Componentes Arquitectónicos Estimados: 12-15**

Core domain entities:
- Tournaments, Tournament Modes (configurable via JSON, no código), Groups, Matches, Teams, Standings, Brackets
- Users, Roles, Permissions, Auth Integration (Keycloak)
- Sponsors, Ads, Analytics
- Audit Trail

**Escala de Usuarios:**
- MVP target: 300-500 espectadores únicos, 100 usuarios simultáneos máximo
- Growth target: 10+ torneos simultáneos
- Distribución: Torneos de tamaño similar, no extremos en profundidad
- Database: Soportar 500+ concurrent connections

### Technical Constraints & Dependencies

**Stack Declarado (Parcialmente TBD):**
- **Frontend:** Next.js (MPA with App Router, Wizard/Stepper para creación)
- **Backend:** API robusta (stack TBD)
- **Real-time:** WebSockets (con Redis pub/sub para broadcast)
- **Auth:** Keycloak (self-hosted o managed)
- **Database:** TBD (cost-optimized)
- **Browser Support:** Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

**Constraints de Arquitectura:**
1. **Modalidades configurables, no custom** — Wizard UI + JSON config, no código dinámico
2. **Partidos jugados = inmutables** — Simplifica concurrencia, audit trail, elasticidad
3. **Desempate configurable solo pre-resultados** — Bloquear cambios una vez hay partidos jugados
4. **Estados disjuntos: Grupos XOR Brackets** — Nunca simultáneamente activos, transición explícita
5. **Actualización de clasificación = payload único** — Un cambio de campo → recálculo completo, un envío WebSocket
6. **Concurrencia acotada** — 2-3 admins máximo, nunca mismo partido, control de versión + cola para edge cases
7. **No PWA/Offline** — Asumir conectividad permanente
8. **Audit trail** — Todos los cambios registrados (compliance + debug)

**Riesgos Arquitectónicos Identificados (Redefinidos):**
- 🟢 **Bajo:** Acoplamiento en modalidades (configurables via JSON, no código custom)
- 🟢 **Bajo:** Concurrencia en mismo partido (casi nunca ocurre, control de versión + cola para edge cases)
- 🟡 **Medio:** WebSocket escalabilidad con 100 usuarios simultáneos → Mitigación: Redis pub/sub, load testing
- 🟡 **Medio:** Keycloak integration complexity → Mitigación: managed service, tests tempranos

### Cross-Cutting Concerns Identified

1. **Real-Time Elasticidad Operativa (Acotada)**
   - Afecta: Cambios de equipos, horarios, resultados
   - Constraint: Partidos jugados = no se modifican
   - Patrón: Event-driven with WebSocket broadcast via Redis pub/sub
   - Scope: <5s para 100 usuarios simultáneos

2. **Autenticación & Autorización Granular**
   - Afecta: Todas las vistas y operaciones (Creator vs Admin vs Spectator)
   - Patrón: RBAC integrado con Keycloak
   - Validación: En cada request (middleware)

3. **Audit Trail & Compliance**
   - Afecta: Cambios de resultados, horarios, equipos, permisos
   - Patrón: Event sourcing (quién, qué, cuándo, antes/después)
   - Storage: Persistencia mínimo 30 días
   - Crítico: Registrar intentos fallidos de actualizar partidos jugados (immutability)

4. **Desacoplamiento de Modalidades (Configuración, no Código)**
   - Afecta: Creación de torneo (Wizard UI), cálculo de calendario, generación de brackets
   - Patrón: Tournament type = JSON schema + validator, no clases por tipo
   - Datos: 3 tipos base + 3 sub-variantes híbridas predefinidas, extensible en post-MVP
   - Crítico: Reutilizar lógica de puntos, desempate, brackets entre tipos

5. **Estados Disjuntos: Grupos vs Brackets**
   - Afecta: Máquina de estados del torneo, visualización, transiciones
   - Patrón: Torneo.state: "gruposActivos" XOR "bracketsActivos", nunca ambos
   - Validación: Transición a brackets solo si todas las fases de grupos cerradas
   - Implicación: Brackets visualizados sin equipos en modo informativo (posiciones de grupos como placeholders)

6. **Internacionalización (i18n)**
   - Afecta: Todos los textos de interfaz
   - Patrón: i18n library con namespace structure
   - Storage: Configuración por usuario, persistencia en sesión

7. **Performance Optimización**
   - Afecta: Carga inicial (<4s), TTI (<5s), WebSocket latency (<5s)
   - Patrón: Code splitting por ruta (Next.js), lazy loading, compression, Redis caché
   - Métrica: Monitoreo continuo con Core Web Vitals

---

## Party Mode Insights with User Clarifications

### Expertos: Análisis Colaborativo & Resolución de Preocupaciones

Se convocó a 5 expertos (Winston - Architect, Mary - Business Analyst, John - Product Manager, Sally - UX Designer, Amelia - Developer) para evaluar arquitectura desde múltiples ángulos. Sus preocupaciones iniciales y tus clarificaciones:

### 1. **Desacoplación de Modalidades (Winston)**

**Preocupación:** ¿Cómo se desacopla realmente la lógica de 3-4 tipos de torneo sin acoplamiento?

**Clarificación de Nacho:** Wizard/Stepper con formularios dinámicos que cambian según decisiones previas. Las modalidades son configurables (JSON schema), no código custom.

**Resolución:** 
- ✓ Modalidades = Tournament.type (enum: "liga", "eliminatoria", "hibrida_basica", "hibrida_avanzada")
- ✓ Configuración = JSON schema asociado, validado en creación
- ✓ Reutilización de lógica: "tournament_type_handlers" + "shared scoring logic"
- ✓ Frontend: Wizard renderiza campos dinámicamente según tipo elegido

---

### 2. **Consistencia & Propagación (Winston)**

**Preocupación:** ¿Cómo garantizamos consistencia si WebSocket broadcast falla a mitad de update?

**Clarificación de Nacho:** Cambios son puntuales (un valor numérico por vez), clasificación se envía como payload único calculado en backend.

**Resolución:**
- ✓ Arquitectura: Admin ingresa gol → Backend recalcula clasificación completa → Envía un único payload JSON vía WebSocket
- ✓ No hay cambios delta complejos; cada evento = un estado consistente
- ✓ Si WebSocket falla, cliente reintenta o recarga; servidor siempre tiene state correcto
- ✓ Redis pub/sub para broadcast a múltiples subscriptores

---

### 3. **Elasticidad Operativa (Mary & John)**

**Preocupación:** ¿Qué pasa si cambio un equipo después de que jugó? ¿Qué pasa con partidos cuando cambio modalidad?

**Clarificación de Nacho:** 
- Una vez empieza el torneo, datos de partidos jugados NO se modifican
- Si un equipo jugó contra un hueco libre, el partido aparece como ganado (aunque después se añada equipo)
- Partidos ya jugados y concluidos = inmutables

**Resolución:**
- ✓ Modelo: Match.state: "pending" | "completed" → Si "completed", bloquear actualización
- ✓ Audit trail: Registrar intentos de modificar partidos completados
- ✓ UI: Deshabilitar botones de edición para partidos pasados
- ✓ Elasticidad real = cambios pre-partido (equipos, horarios, desempate), no retroactivos

---

### 4. **Desempate Configurable (Mary)**

**Preocupación:** Si cambio desempate a mitad de torneo, dos usuarios ven posiciones diferentes. ¿Cómo coordinamos?

**Clarificación de Nacho:** Lo configura el creador al generar torneo, se puede modificar en varios estados, pero NO una vez que hay resultados o partidos en juego.

**Resolución:**
- ✓ Tournament.tiebreaker_config (editable) + Tournament.tiebreaker_locked (boolean, true cuando hay resultados)
- ✓ Lógica: Cuando ingresa primer resultado, tiebreaker se bloquea automáticamente
- ✓ Audit trail: Registrar quién cambió tiebreaker config y cuándo
- ✓ UI: Mostrar "Tiebreaker locked once results begin" con visualización clara

---

### 5. **MVP: 3-4 Modalidades + 3 Sub-variantes Híbridas (John)**

**Preocupación:** ¿No es demasiado scope para MVP?

**Clarificación de Nacho:** Sí, esto es básico. No podemos presentar MVP sin esto.

**Resolución:**
- ✓ Modalidades MVP: "liga", "eliminatoria", "hibrida_basica", "hibrida_avanzada"
- ✓ Implementación: Cada tipo tiene un handler que define reglas (cómo se generan grupos, cómo se asignan brackets)
- ✓ Testing: Combinatorial testing per mode, pero alcance manejable porque no hay código custom
- ✓ Amelia (Dev): Contract testing entre handlers para evitar que cambios en uno rompan otros

---

### 6. **Elasticidad Mínima: Máxima Permitida para 100 Usuarios (John)**

**Preocupación:** ¿Cuál es el SLA de <5s?

**Clarificación de Nacho:** La máxima permitida para 100 usuarios simultáneos.

**Resolución:**
- ✓ SLA: WebSocket delivery <5s desde ingreso de dato hasta visualización en client
- ✓ Arquitectura: Redis pub/sub para broadcast horizontal, caché en cliente con ttl corto
- ✓ Mecanismo: Admin ingresa resultado → Backend calcula → Redis pub/sub → Cada cliente recibe → Renderiza
- ✓ Testing: Load test con 100 usuarios simulados modificando resultados en torneos diferentes

---

### 7. **Usuario Core: Creator (Sally & John)**

**Preocupación:** ¿Cómo la UX soporta 3-4 modalidades sin ser abrumadora?

**Clarificación de Nacho:** Wizard/Stepper. Creator es el que más interactúa, pero objetivo principal es informar al espectador.

**Resolución:**
- ✓ UX: Wizard en 4-5 pasos (tipo → equipos → horarios → desempate → confirmar)
- ✓ Cada paso revela campos dinámicamente (si tipo = híbrida, muestra "grupos"; si liga, no)
- ✓ Información progresiva: No abrumar con opciones hasta que sean relevantes
- ✓ Sally (UX): Mocking de wizard para validar con creadores reales en MVP+1

---

### 8. **Brackets sin Equipos (Sally)**

**Preocupación:** ¿Cómo renderizamos brackets sin equipos asignados antes de que concluya fase de grupos?

**Clarificación de Nacho:** Mostraremos brackets sin equipos, solo info de asignaciones de grupos, en modo informativo. IMPORTANTE: En un torneo nunca tenemos activos grupos y brackets simultáneamente. Primero se juega todo el calendario de grupos, se cierran grupos, se asignan equipos a brackets, luego se juegan brackets.

**Resolución:**
- ✓ Estados: Tournament.phase: "groupsActive" → Rendez brackets como "1º Grupo A vs 2º Grupo C" (placeholders)
- ✓ Transición: Creador presiona "Cerrar grupos" → Cierra todos los partidos, asigna equipos, cambia a phase: "bracketsActive"
- ✓ Visualización: Bracket render es "provisional" (grayed out) en groupsActive, "active" en bracketsActive
- ✓ No hay concurrencia: Grupo y Bracket nunca simultáneamente, elimina surface de bugs enorme

---

### 9. **Cambios en Tiempo Real sin Alienar (Sally & Amelia)**

**Preocupación:** Con 100 usuarios, actualizaciones frecuentes pueden ser disruptivas.

**Clarificación de Nacho:** 2-3 administradores máximo, nunca en el mismo partido. Si se solapan, control de versión + cola.

**Resolución:**
- ✓ Patrón: Version control simple (timestamp + version number en cada Match/Standings)
- ✓ Si dos peticiones simultáneas: La segunda se encola, espera 500ms, reintentas
- ✓ UI: Mostrar "Actualización en cola..." si hay pending updates
- ✓ Amelia (Dev): Optimistic locking (versioning) en DB para manejar race conditions elegantemente

---

### 10. **Concurrent Update Hell (Amelia)**

**Preocupación:** ¿Race conditions cuando dos actualizaciones llegan simultáneamente?

**Clarificación de Nacho:** Muy poco común, prácticamente imposible. Nunca al mismo partido.

**Resolución:**
- ✓ Estrategia: Optimistic locking + versioning (no locks distribuidos pesados)
- ✓ Match.version: Cada update incrementa version
- ✓ Si admin A y B escriben simultáneamente en Match diferente: No hay problema
- ✓ Si escriben en mismo Match (raro): Segunda petición falla (conflict), admin A reintenta
- ✓ Testing: Edge case testing, pero alcance pequeño porque es raro

---

### Summary: Decisiones Arquitectónicas Clarificadas

| Decisión | Preocupación Original | Clarificación de Nacho | Resolución Arquitectónica |
|----------|----------------------|------------------------|---------------------------|
| **Desacoplación de modalidades** | ¿Cómo evitar acoplamiento? | Wizard + config JSON | Tournament.type enum + JSON schema validator |
| **Consistencia eventual** | ¿Qué si WebSocket falla? | Cambios puntuales + payload único | Admin input → full recalc → single payload broadcast |
| **Elasticidad operativa** | ¿Qué pasa con partidos jugados? | Partidos jugados = inmutables | Match.state "pending" vs "completed", bloquear edición |
| **Desempate configurable** | ¿Qué si cambio mid-torneo? | Configurable hasta primer resultado | Tiebreaker locked cuando hay resultados, audit trail |
| **3-4 modalidades MVP** | ¿Too much scope? | No, es básico | 4 tipos predefinidos, handlers por tipo, contract testing |
| **Elasticidad <5s / 100 users** | ¿Cómo escalamos broadcast? | Máxima permitida | Redis pub/sub + load testing |
| **Usuario core = Creator** | ¿Cómo no abrumar UX? | Wizard stepper progresivo | 4-5 pasos, revelación dinámica de campos |
| **Brackets sin equipos** | ¿Cómo renderizar? | Provisional, solo posiciones, mode informativo | Phase "groupsActive" → placeholders, luego asignación |
| **Cambios simultáneos** | ¿UI disruptiva? | 2-3 admins máximo, no mismo partido | Version control + queue para edge cases |
| **Concurrent updates** | ¿Race conditions? | Casi nunca, nunca mismo partido | Optimistic locking + versioning |

### Síntesis Final

Los insights de los expertos y tus clarificaciones convergen en una arquitectura **clara y alcanzable:**

1. ✓ **Modalidades = Configuración, no código custom**
2. ✓ **Partidos jugados = Inmutables** (simplifica elasticidad)
3. ✓ **Estados disjuntos: Grupos XOR Brackets** (simplifica máquina de estados)
4. ✓ **Cambios puntuales + payload único** (simplifica WebSocket, consistency)
5. ✓ **Concurrencia acotada = optimistic locking, no locks distribuidos**
6. ✓ **UX Wizard progresivo** (no abruma creator)
7. ✓ **Redis pub/sub para broadcast** (escalable a 100 usuarios)
8. ✓ **Audit trail completo** (compliance + debug)

**Siguiente paso:** Step 3 - Evaluación de starter templates arquitectónicos (Full-Stack MPA vs Microservices, etc.)

---

## Starter Template Evaluation

### Technology Domain Identified

**Full-Stack MPA (Multi-Page Application) con Real-Time**

Based on your requirements analysis:
- Frontend: Next.js 16+ (App Router)
- Backend: Next.js API Routes + custom service layer
- Real-time: WebSockets + Redis pub/sub for broadcasting
- Database: TBD (PostgreSQL/MySQL recomendado)
- Auth: Keycloak + OAuth (Google, Microsoft)

### Starter Options Evaluated

**Option A: Create Next App (Official, Minimal)**
- Comando: `npx create-next-app@latest`
- Incluye: Next.js 16+, TypeScript, Tailwind, ESLint
- No incluye: ORM, testing framework, auth, WebSockets
- Ventaja: Máxima flexibilidad, lienzo en blanco
- Desventaja: Más decisiones tempranas, overhead cognitivo

**Option B: T3 Stack (Opinionated, Full-Featured)**
- Comando: `npm create t3-app@latest`
- Incluye: Next.js 16+, Prisma ORM, tRPC, Tailwind, NextAuth.js, Jest/Vitest testing
- No incluye: WebSockets (requiere integración custom)
- Ventaja: 80% del setup ya hecho, testing infrastructure, NextAuth con Keycloak support, Prisma para audit trails
- Desventaja: Opiniones integradas (tRPC, Prisma, estructura), menos flexibilidad si requisitos pivotean

### Party Mode Roundtable Insights

Se convocó a 5 expertos para debatir ambas opciones desde múltiples perspectivas:

**Winston (Arquitecto):**
- Ambos requieren orquestación manual de WebSockets + Redis pub/sub
- T3 + Prisma es mejor aliado para audit trail architecture
- Criterio: ¿El equipo sabe orquestar WebSockets? Sí → T3. No → Create Next App es más honesto.

**Mary (Analista):**
- Con 99 requisitos complejos, los que son *funcionales* (lógica de torneos) vs *arquitectónicos* (infraestructura) es la pregunta
- T3 acumula rédito si mayoría son funcionales
- Apunta a T3 como recomendación para torneo-BMAD

**John (Product Manager):**
- Create Next App: 2 semanas de decisiones técnicas antes de escribir lógica
- T3 Stack: Arrancar a escribir requisitos del dominio en 3 días
- MVP velocity favorece T3 para <8 semanas

**Amelia (Developer):**
- Testing es el termómetro: T3 + Jest + Prisma factories = ciclos más rápidos
- Ambos requieren custom audit middleware, pero T3 lo facilita
- Recomendación: T3 Stack + custom audit middleware

**Sally (UX Designer):**
- Create Next App: Libertad pero fricción con onboarding de devs nuevos
- T3 Stack: Estructura clara, documentable, hotfixes en 30 segundos
- Para equipo bajo presión (100 usuarios concurrentes), T3 gana

### Decision: T3 Stack as Starter

**Convergencia de 5 perspectivas:**
- ✅ Winston: Sí, con validación arquitectónica temprana
- ✅ Mary: Sí, tus requisitos son funcionales (lógica de torneos)
- ✅ John: Sí, MVP velocity es crítica
- ✅ Amelia: Sí, testing + Prisma + audit middleware
- ✅ Sally: Sí, claridad de estructura para equipo presionado

**Initialization Command:**

```bash
npm create t3-app@latest torneo-bmad
```

**Architectural Decisions Provided by T3 Stack:**

**Language & Runtime:**
- TypeScript strict mode (default)
- Node.js 18+ runtime
- React 19 (via Next.js canary)

**Database & ORM:**
- Prisma ORM (type-safe database layer)
- Support for PostgreSQL, MySQL, SQLite, etc.
- Built-in migration system
- **Critical for audit trail:** Prisma schema supports `@updatedAt`, `createdAt`, audit table pattern

**API & RPC Layer:**
- tRPC (end-to-end type-safe RPC)
- Eliminates serialization complexity vs REST
- Better fit for real-time tournament state broadcasts
- **Note:** REST API also possible via Next.js API Routes, tRPC is additive

**Authentication:**
- NextAuth.js (flexible, OAuth-ready)
- Native Keycloak + Google OAuth support
- Session management built-in
- RBAC patterns supported

**Styling:**
- Tailwind CSS (utility-first, mobile-first by default)

**Testing:**
- Jest (unit tests)
- Vitest (optional, faster)
- Prisma test utilities for database testing
- **Pattern:** Each tournament mode handler should have contract tests to verify desacoplamiento

**Code Organization:**
```
src/
  ├── server/
  │   ├── api/
  │   │   └── routers/       # tRPC route handlers (tournament, matches, standings, brackets)
  │   ├── db/
  │   │   └── schema.prisma  # Domain entities + audit trail tables
  │   ├── auth.ts            # NextAuth config (Keycloak)
  │   └── middleware/         # Custom audit middleware (required)
  ├── app/
  │   ├── (creator)/         # Creator dashboard routes
  │   ├── (admin)/           # Admin dashboard routes
  │   ├── (spectator)/       # Spectator views
  │   └── api/ws             # WebSocket handler (custom, not from T3)
  ├── components/
  │   ├── tournament/        # Tournament-specific UI components
  │   ├── wizard/            # Creation wizard stepper
  │   └── ...
  ├── utils/
  │   ├── tournament-logic/  # Shared logic (calendar generation, scoring, desacoplamiento strategies)
  │   ├── validators/        # Input validation (tournament state immutability rules)
  │   └── ...
  └── constants/
      └── tournament-modes/  # Configuration JSON for League, Single Elim, Hybrid modes
```

**Development Experience:**
- Hot reloading (Next.js Fast Refresh)
- Type-safe end-to-end (TypeScript from DB to UI)
- ESLint pre-configured
- Prettier pre-configured
- Development mode: `npm run dev` (default port 3000)

### Critical Integration Points (Not Provided by T3, Requires Custom Implementation)

1. **WebSocket Server**
   - Integration: Use `ws` library or Socket.io on top of Next.js API Routes
   - Pattern: Event emitter → Redis pub/sub → WebSocket broadcast
   - Testing: Integration tests for <5s latency guarantee

2. **Audit Trail Middleware**
   - Pattern: Intercept all Prisma mutations (tRPC procedures)
   - Log: WHO changed WHAT, WHEN, before/after state
   - Testing: Audit table must be populated for every mutation
   - **Non-negotiable:** This is the source of truth for tournament immutability enforcement

3. **Tournament Mode Configuration**
   - Pattern: JSON schema for each mode (League, Single Elim, Hybrid Basic, Hybrid Advanced)
   - Validation: Zod or similar schema validator
   - Storage: In Prisma as `Tournament.modeConfig` (JSON field) + separate `TournamentMode` enum table
   - **Desacoplamiento strategy:** Mode handlers read config, don't hardcode logic

4. **Real-Time State Broadcasting**
   - Pattern: tRPC subscription (if using tRPC subscriptions) OR WebSocket + Redis pub/sub
   - Trigger: Every tournament state mutation (result, schedule change, team change)
   - Broadcast: Full standings/bracket JSON (payload único pattern you specified)
   - Testing: <5s delivery guarantee with 100 concurrent users

### Notes on T3 Usage for torneo-BMAD

**Start with:**
- Project scaffold: `npm create t3-app@latest torneo-bmad`
- Select: Next.js, TypeScript, Tailwind, Prisma, NextAuth, testing (Jest or Vitest)
- Do NOT select: Skip tRPC if REST-only preference, but T3 + tRPC is recommended

**First two stories (before tournament logic):**
- Story 1: Keycloak + NextAuth integration + RBAC setup
- Story 2: Audit middleware implementation + audit table schema

**Architectural Validation (Day 1):**
- Winston (architect) validates:
  - Prisma schema design for audit trail (who/what/when/before/after)
  - tRPC vs REST strategy for real-time updates
  - WebSocket + Redis pub/sub architecture (external to T3)
  - Tournament mode configuration strategy (JSON schema approach)

This foundation ensures the other 97 FRs can be implemented without architectural debt.

---

## Core Architectural Decisions (Step 4)

### BLOQUE 1: Arquitectura de Base de Datos (PostgreSQL)

#### Decisión 1A: Estrategia de Audit Trail
✅ **SELECCIONADO: Audit Table Pattern (Separado)**

```sql
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50),         -- "match", "tournament", "standings"
  entity_id UUID NOT NULL,
  action VARCHAR(10),              -- "CREATE", "UPDATE", "DELETE"
  changed_by UUID NOT NULL,        -- user_id
  changed_at TIMESTAMP DEFAULT NOW(),
  before_state JSONB,              -- Estado anterior (NULL para CREATE)
  after_state JSONB NOT NULL,      -- Estado nuevo
  reason VARCHAR(500)
);

-- Index para queries rápidas
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_timestamp ON audit_log(changed_at);
```

**Rationale:**
- Histórico completo de cambios
- Separación de concerns (tabla dedicada)
- Fácil de queryar y debuggear
- Cumplimiento legal (compliance + audit trail)
- Detección de intentos fallidos de modificar partidos completados

#### Decisión 1B: Estrategia de Caching
✅ **SELECCIONADO: Sin Caching (Máximo Rigor)**

**Rationale:**
- Recalcular Standings en cada request → Garantía de datos frescos
- Con "máximo rigor" como requisito, no optimizamos
- 100 usuarios simultáneos es manejable sin cache (PostgreSQL es rápido)
- Simplifica consistency: no hay invalidación de cache que fallé
- Facilita debugging: siempre ves los datos actuales

**Implicación:** Cada tRPC query `getStandings` calcula desde cero. Si performance es problema post-MVP, agregar Redis caching es fácil.

---

### BLOQUE 2: Desacoplamiento de Modalidades de Torneo

#### Decisión 2A: Cómo Modelar Modalidades
✅ **SELECCIONADO: JSON Schema Config**

```typescript
// Prisma schema
model Tournament {
  id String @id @default(cuid())
  name String
  modeType TournamentModeType  // LEAGUE, SINGLE_ELIM, HYBRID_BASIC, HYBRID_ADVANCED
  modeConfig Json              // Configuración dinámica
  
  @@map("tournaments")
}

enum TournamentModeType {
  LEAGUE
  SINGLE_ELIM
  HYBRID_BASIC
  HYBRID_ADVANCED
}

// Ejemplo de modeConfig para HYBRID_BASIC:
{
  "type": "HYBRID_BASIC",
  "phases": [
    {
      "phase": "groups",
      "groupCount": 2,
      "teamsPerGroup": 4,
      "advancementRule": "TOP_2_PER_GROUP"
    },
    {
      "phase": "bracket",
      "bracketType": "single_elimination",
      "teamsCount": 4
    }
  ],
  "tiebreaker": ["points", "goalsFor", "goalDifference", "headToHead"]
}
```

**Rationale:**
- Flexible sin redeploy
- Idóneo para Wizard UI (renderiza formularios dinámicamente)
- Fácil de extender post-MVP (agregar nuevas modalidades sin código)
- Configurable por torneo

#### Decisión 2B: Cómo Ejecutar Lógica Compartida
✅ **SELECCIONADO: Shared Library (DRY)**

```typescript
// src/server/tournament-logic/scoring.ts
export function calculateStandings(
  matches: Match[],
  teams: Team[],
  tiebreaker: string[]
): Standing[] {
  // 1. Calcular puntos
  const points = calculatePoints(matches);
  
  // 2. Aplicar tiebreaker
  const sorted = applyTiebreaker(points, tiebreaker);
  
  return sorted;
}

// Usado por: LEAGUE, SINGLE_ELIM, HYBRID_BASIC, HYBRID_ADVANCED
// Ni un duplication.
```

**Rationale:**
- Una fuente de verdad para scoring
- Imposible que liga tenga bugs que no vea eliminatoria
- Testing: Fix en scoring beneficia todas las modalidades
- Mantenimiento: cambiar tiebreaker logic = cambio en 1 lugar

#### Decisión 2C: Validación de Cambios (Partidos Jugados = Inmutables)
✅ **SELECCIONADO: Middleware en tRPC**

```typescript
// src/server/middleware/validateTournamentState.ts
export const validateMatchNotCompleted = (match: Match) => {
  if (match.state === "COMPLETED") {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Cannot modify completed match. Audit trail has been recorded."
    });
  }
};

// En cada tRPC procedure que modifique un match:
export const updateMatchResultProcedure = protectedProcedure
  .input(updateResultSchema)
  .mutation(async ({ input, ctx }) => {
    const match = await db.match.findUnique({ where: { id: input.id } });
    
    validateMatchNotCompleted(match);  // <-- Validación centralizada
    
    const updated = await db.match.update({
      where: { id: input.id },
      data: { homeGoals: input.homeGoals, awayGoals: input.awayGoals }
    });
    
    // Registrar en audit trail
    await logAudit({
      entityType: "match",
      entityId: match.id,
      action: "UPDATE",
      changedBy: ctx.session.user.id,
      beforeState: match,
      afterState: updated
    });
    
    return updated;
  });
```

**Rationale:**
- Centralizado: no riesgo de saltarse validación
- Type-safe: TypeScript lo ve
- Auditaría: intent rechazado se registra
- Fácil de testear: test `validateMatchNotCompleted` una vez

---

### BLOQUE 3: WebSocket + Real-Time Broadcasting

#### Decisión 3A: Patrón de Eventos
✅ **SELECCIONADO: Typed Event Emitter**

```typescript
// src/types/events.ts
export type TournamentEvent = 
  | { 
      type: "MATCH_RESULT_UPDATED"
      tournamentId: string
      payload: {
        matchId: string
        homeTeam: string
        awayTeam: string
        homeGoals: number
        awayGoals: number
      }
    }
  | {
      type: "STANDINGS_CHANGED"
      tournamentId: string
      payload: Standing[]
    }
  | {
      type: "SCHEDULE_CHANGED"
      tournamentId: string
      payload: Match[]
    }
  | {
      type: "BRACKET_ASSIGNED"
      tournamentId: string
      payload: Bracket[]
    };

// src/server/events/eventBus.ts
class EventBus {
  private listeners: Map<string, ((event: TournamentEvent) => void)[]> = new Map();
  
  on(eventType: string, handler: (event: TournamentEvent) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(handler);
  }
  
  async emit(event: TournamentEvent) {
    const handlers = this.listeners.get(event.type) || [];
    for (const handler of handlers) {
      handler(event);
    }
  }
}

export const eventBus = new EventBus();
```

**Rationale:**
- Type-safe: compiler te dice si usaste wrong event shape
- Testeable: mock eventBus en tests
- Explícito: cada evento tipado, clara separación

#### Decisión 3B: Arquitectura de WebSocket Server
✅ **SELECCIONADO: WebSocket Integrado en Next.js API Routes**

```typescript
// src/app/api/ws/route.ts
import { WebSocketServer } from 'ws';
import { eventBus } from '@/server/events/eventBus';

const wss = new WebSocketServer({ noServer: true });

export function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const tournamentId = searchParams.get('tournamentId');
  
  if (!tournamentId) {
    return new Response('Missing tournamentId', { status: 400 });
  }
  
  // Upgrade connection
  // (implementación simplificada, en producción usar librería)
  
  const clients = new Set<WebSocket>();
  
  eventBus.on('STANDINGS_CHANGED', (event) => {
    if (event.tournamentId === tournamentId) {
      clients.forEach(client => {
        client.send(JSON.stringify(event));
      });
    }
  });
  
  return new Response('WebSocket', { status: 101 });
}
```

**Rationale:**
- Un solo process: no complejidad de server separado
- Integrado con Next.js: mismo código, mismo deployment
- Suficiente para 100 usuarios concurrentes (es lo que dice tu escala)
- Fácil de testear: mock eventBus

#### Decisión 3C: Conexión en Cliente
✅ **SELECCIONADO: Reconnection Logic con Exponential Backoff**

```typescript
// src/hooks/useTournamentWebSocket.ts
export function useTournamentWebSocket(tournamentId: string) {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const retryCountRef = useRef(0);
  
  useEffect(() => {
    const connect = () => {
      try {
        const socket = new WebSocket(`ws://localhost:3000/api/ws?tournamentId=${tournamentId}`);
        
        socket.onopen = () => {
          console.log('[WebSocket] Connected');
          retryCountRef.current = 0;
          setWs(socket);
          setConnected(true);
        };
        
        socket.onmessage = (event) => {
          const parsedEvent = JSON.parse(event.data);
          // Emit to global event system, stores handle updates
          window.dispatchEvent(new CustomEvent('tournament-event', { detail: parsedEvent }));
        };
        
        socket.onerror = (error) => {
          console.error('[WebSocket] Error:', error);
          setConnected(false);
        };
        
        socket.onclose = () => {
          console.log('[WebSocket] Closed, attempting reconnect...');
          setConnected(false);
          
          // Exponential backoff
          const delay = Math.min(1000 * Math.pow(2, retryCountRef.current), 30000);
          retryCountRef.current++;
          
          setTimeout(connect, delay);
        };
      } catch (error) {
        console.error('[WebSocket] Connection failed:', error);
        const delay = Math.min(1000 * Math.pow(2, retryCountRef.current), 30000);
        retryCountRef.current++;
        setTimeout(connect, delay);
      }
    };
    
    connect();
    
    return () => {
      ws?.close();
    };
  }, [tournamentId, ws]);
  
  return { ws, connected };
}
```

**Rationale:**
- Automático: usuario no necesita hacer nada
- Resiliente: reconecta si la red falla
- Exponential backoff: no martillea el servidor
- Non-blocking: usuario sigue viendo el app

---

### BLOQUE 4: Frontend State Management

#### Decisión 4A: State Management Library
✅ **SELECCIONADO: Zustand**

```typescript
// src/store/tournamentStore.ts
import { create } from 'zustand';

interface TournamentState {
  tournament: Tournament | null;
  standings: Standing[];
  brackets: Bracket[];
  matches: Match[];
  
  // Actions
  setTournament: (t: Tournament) => void;
  updateStandings: (s: Standing[]) => void;
  updateBrackets: (b: Bracket[]) => void;
  updateMatches: (m: Match[]) => void;
}

export const useTournamentStore = create<TournamentState>((set) => ({
  tournament: null,
  standings: [],
  brackets: [],
  matches: [],
  
  setTournament: (tournament) => set({ tournament }),
  updateStandings: (standings) => set({ standings }),
  updateBrackets: (brackets) => set({ brackets }),
  updateMatches: (matches) => set({ matches })
}));

// En componente:
function StandingsView({ tournamentId }: { tournamentId: string }) {
  const standings = useTournamentStore((state) => state.standings);
  const updateStandings = useTournamentStore((state) => state.updateStandings);
  
  // WebSocket listener
  useEffect(() => {
    const handleEvent = (e: Event) => {
      const event = (e as CustomEvent).detail;
      
      if (event.type === 'STANDINGS_CHANGED' && event.tournamentId === tournamentId) {
        updateStandings(event.payload);
      }
    };
    
    window.addEventListener('tournament-event', handleEvent);
    return () => window.removeEventListener('tournament-event', handleEvent);
  }, [tournamentId, updateStandings]);
  
  return <DisplayStandings data={standings} />;
}
```

**Rationale:**
- Lightweight: ~2KB gzipped
- Type-safe: TypeScript automation
- Simple: no boilerplate (vs Redux)
- Perfecto para real-time updates

#### Decisión 4B: Optimistic Updates
✅ **SELECCIONADO: Optimistic Update Pattern**

```typescript
// En componente de actualización de resultado:
async function handleUpdateResult(matchId: string, homeGoals: number, awayGoals: number) {
  // 1. Calcular standings localmente y actualizar UI immediately
  const standings = useTournamentStore.getState().standings;
  const matches = useTournamentStore.getState().matches;
  
  const match = matches.find(m => m.id === matchId);
  if (!match) return;
  
  const updatedMatches = matches.map(m => 
    m.id === matchId ? { ...m, homeGoals, awayGoals, state: "COMPLETED" } : m
  );
  
  const newStandings = calculateStandingsLocally(updatedMatches);
  useTournamentStore.setState({ standings: newStandings, matches: updatedMatches });
  
  // 2. Call server
  try {
    await updateResultMutation({ matchId, homeGoals, awayGoals });
    
    // 3. Server confirms vía WebSocket, no need to rollback
    toast.success("Result updated");
  } catch (error) {
    // 4. Rollback on error
    const { standings: oldStandings, matches: oldMatches } = await refetchTournamentData();
    useTournamentStore.setState({ standings: oldStandings, matches: oldMatches });
    
    toast.error("Failed to update result");
  }
}
```

**Rationale:**
- UX smooth: usuario ve cambio inmediatamente
- Rollback: si falla, reverts automáticamente
- Confianza: usuario no espera latencia de red

#### Decisión 4C: Invalidation Strategy
✅ **SELECCIONADO: Event-Driven Invalidation**

```typescript
// En useEffect que escucha eventos WebSocket:
useEffect(() => {
  const handleTournamentEvent = (e: Event) => {
    const event = (e as CustomEvent).detail;
    
    // Tipo-safe refrescos según evento
    if (event.type === 'STANDINGS_CHANGED') {
      useTournamentStore.setState({ standings: event.payload });
    } else if (event.type === 'BRACKET_ASSIGNED') {
      useTournamentStore.setState({ brackets: event.payload });
    } else if (event.type === 'SCHEDULE_CHANGED') {
      useTournamentStore.setState({ matches: event.payload });
    }
  };
  
  window.addEventListener('tournament-event', handleTournamentEvent);
  return () => window.removeEventListener('tournament-event', handleTournamentEvent);
}, []);
```

**Rationale:**
- Preciso: refresca solo lo que cambió
- Eficiente: no hay queries innecesarias
- Typed: cada evento sabe qué invalidar

---

### BLOQUE 5: Testing Strategy (Máximo Rigor)

#### Decisión 5A: Pirámide de Testing
✅ **SELECCIONADO: Pirámide Equilibrada**

```
        E2E (10-15%)
       /         \
      /           \
 Integration    (30-40%)
    /               \
   /                 \
Unit Tests         (45-55%)
```

**Target: 70-80% coverage de código crítico**

- **Unit Tests (45-55%):** Lógica pura
  - `tournament-logic/scoring.ts`
  - `tournament-logic/calendar-generation.ts`
  - `utils/validators.ts`
  - Cada modalidad tiene contract tests
  
- **Integration Tests (30-40%):** tRPC procedures, DB, eventos
  - Actualizar resultado → Recalcular standings → Emitir evento
  - Cambiar equipo → Regenerar calendario
  - Transiciones de state (grupos → brackets)
  
- **E2E Tests (10-15%):** User journeys
  - Creador crea torneo → Admin ingresa resultado → Espectador ve <5s

#### Decisión 5B: Testing Framework
✅ **SELECCIONADO: Jest (Default de T3)**

**Rationale:**
- T3 lo proporciona out-of-box
- Rápido, configurable, maduro
- Integración con Prisma test utilities
- No necesita learning curve extra

#### Decisión 5C: Testing de Modalidades (Desacoplamiento Validation)
✅ **SELECCIONADO: Contract Tests + Mode-Specific Tests**

```typescript
// __tests__/tournament-modes/mode-contract.test.ts
describe("Tournament Mode Contract", () => {
  const modes: TournamentModeType[] = ["LEAGUE", "SINGLE_ELIM", "HYBRID_BASIC", "HYBRID_ADVANCED"];
  
  modes.forEach(mode => {
    describe(`Mode: ${mode}`, () => {
      it("should generate valid calendar", () => {
        const config = getModeConfig(mode);
        const calendar = generateCalendar(config, 8 teams);
        
        // Validaciones generales (aplican a TODAS las modalidades)
        expect(calendar).toBeDefined();
        expect(calendar.length).toBeGreaterThan(0);
        expect(calendar.every(m => m.homeTeam && m.awayTeam)).toBe(true);
        expect(new Set(calendar.map(m => m.id)).size).toBe(calendar.length); // No duplicates
      });
      
      it("should calculate standings correctly", () => {
        const matches = createMatchScenario(mode, 8 teams);
        const standings = calculateStandings(matches, getTiebreaker(mode));
        
        expect(standings).toBeDefined();
        expect(standings.length).toBe(8);
        expect(standings[0].points >= standings[1].points).toBe(true); // Sorted
      });
      
      it("should apply tiebreaker correctly", () => {
        // Dos equipos con mismo puntaje
        const tieScenario = createTieScenario(mode);
        const standings = calculateStandings(tieScenario.matches, getTiebreaker(mode));
        
        const first = standings[0];
        const second = standings[1];
        
        // Si tienen same points, entonces decidió por siguiente criterio
        if (first.points === second.points) {
          expect(first.goalsFor).toBeGreaterThanOrEqual(second.goalsFor);
        }
      });
    });
  });
});

// __tests__/tournament-modes/league.test.ts
describe("League Mode Specifics", () => {
  it("should generate round-robin calendar", () => {
    const config = getModeConfig("LEAGUE");
    const calendar = generateCalendar(config, 4);
    
    // 4 equipos: cada uno juega 3 veces = 6 partidos total
    expect(calendar.length).toBe(6);
    
    const teams = Array.from(new Set(calendar.flatMap(m => [m.homeTeam, m.awayTeam])));
    expect(teams.length).toBe(4);
  });
});
```

**Rationale:**
- Contract tests: Valida que modalidades no rompan una a la otra
- Mode-specific: Cada modalidad tiene su lógica testada
- Desacoplamiento validation: Si cambias LEAGUE, fixture dirá si BRACKET rompe

#### Decisión 5D: Testing de Audit Trail
✅ **SELECCIONADO: Audit Middleware Tests**

```typescript
// __tests__/middleware/audit.test.ts
describe("Audit Trail Middleware", () => {
  beforeEach(async () => {
    // Limpiar DB antes de cada test
    await db.auditLog.deleteMany({});
  });
  
  it("should log all mutations to audit_log", async () => {
    const before = await db.auditLog.count();
    
    await updateMatchResult(matchId, { homeGoals: 3, awayGoals: 1 });
    
    const after = await db.auditLog.count();
    
    // Al menos 1 record (el match), posiblemente 2 (match + standings recalculated)
    expect(after).toBeGreaterThan(before);
  });
  
  it("should record before/after state correctly", async () => {
    const beforeUpdate = { homeGoals: 0, awayGoals: 0 };
    const afterUpdate = { homeGoals: 3, awayGoals: 1 };
    
    await updateMatchResult(matchId, afterUpdate);
    
    const auditEntry = await db.auditLog.findFirst({
      where: { entityId: matchId }
    });
    
    expect(auditEntry).toBeDefined();
    expect(auditEntry!.before_state.homeGoals).toBe(beforeUpdate.homeGoals);
    expect(auditEntry!.after_state.homeGoals).toBe(afterUpdate.homeGoals);
  });
  
  it("should prevent update of completed match and log attempt", async () => {
    const completedMatch = { ...match, state: "COMPLETED" };
    
    const before = await db.auditLog.count();
    
    await expect(updateMatchResult(completedMatch.id, { homeGoals: 5 }))
      .rejects.toThrow("Cannot modify completed match");
    
    const after = await db.auditLog.count();
    
    // El intento fallido se logueó (attempted modification)
    // Para máximo rigor, registramos los intentos fallidos también
    expect(after).toBeGreaterThan(before);
  });
  
  it("should attribute change to correct user", async () => {
    const admin = getTestUser("admin");
    
    await updateMatchResult(matchId, { homeGoals: 2 }, admin);
    
    const auditEntry = await db.auditLog.findFirst({
      where: { entityId: matchId }
    });
    
    expect(auditEntry!.changed_by).toBe(admin.id);
  });
});
```

**Rationale:**
- Completo: tests que audit trail está completo
- Compliance: validates requisito de "audit everything"
- Immutability: tests que partidos completados no se pueden cambiar
- Compliance: registra intentos de cambios (para auditoría)

---

## Architecture Decision Summary

| Decisión | Seleccionado | Rationale |
|----------|--------------|-----------|
| **Database Engine** | PostgreSQL | JSON fields para audit, cost-optimized |
| **Audit Strategy** | Audit Table Pattern (separado) | Histórico completo, fácil de queryar |
| **Caching Strategy** | Sin caching | Máximo rigor, garantía de datos frescos |
| **Tournament Modes Config** | JSON Schema Config | Flexible, dinámico, no requiere redeploy |
| **Scoring Logic** | Shared Library (DRY) | Una fuente de verdad, evita bugs replicados |
| **Validation Strategy** | Middleware tRPC | Centralizado, impossible to bypass |
| **Event Pattern** | Typed Event Emitter | Type-safe, testeable, explícito |
| **WebSocket Architecture** | Integrado en Next.js API Routes | Simple, un process, suficiente para 100 users |
| **Client Resilience** | Reconnection Logic + Exponential Backoff | Automático, resiliente, non-blocking |
| **Frontend State** | Zustand | Lightweight, type-safe, simple |
| **Update Pattern** | Optimistic Updates | Smooth UX, automático rollback |
| **Invalidation Strategy** | Event-Driven | Preciso, eficiente, typed |
| **Testing Pyramid** | 45% Unit, 35% Integration, 15% E2E | Balanced, 70-80% coverage crítico |
| **Testing Framework** | Jest | Default T3, rápido, maduro |
| **Mode Validation** | Contract Tests + Mode-Specific | Valida desacoplamiento, cada modo testeado |
| **Audit Validation** | Audit Middleware Tests | Completo, compliance, immutability |

---

## Next Steps

✅ **Architecture document is complete.** All critical decisions have been made.

**Ready for Implementation:**
1. Initialize T3 Stack: `npm create t3-app@latest torneo-bmad`
2. Configure PostgreSQL + Keycloak
3. Begin Story 1: Keycloak + NextAuth integration
4. Begin Story 2: Audit middleware implementation

**All 99 FRs can now be implemented with clear architectural guidance.**

---

## Implementation Patterns & Consistency Rules (Step 5)

### Pattern Overview: 6 Core Consistency Areas

Implementation patterns prevent AI agents from making divergent choices that cause conflicts. These patterns document the *what* and the *why*, enabling agents to implement consistently across the entire codebase.

**6 Critical Consistency Areas:**
1. **Naming Patterns** — Database, API, code, events
2. **Structure Patterns** — Project organization, file layouts, test locations
3. **Format Patterns** — API responses, JSON fields, date/time representations
4. **Communication Patterns** — State updates, event listeners, error handling
5. **Process Patterns** — Optimistic updates, loading states, validation
6. **Test Contracts** — Test types, coverage baselines, error path testing

---

### 1. Naming Patterns

#### Database Naming

**Rule:** Tables and columns use `snake_case`, plural for collections, singular entity names.

```sql
-- ✅ Correct
CREATE TABLE tournaments (
  id UUID PRIMARY KEY,
  tournament_type VARCHAR(20),
  mode_config JSONB,
  created_at TIMESTAMP
);

CREATE TABLE matches (
  id UUID PRIMARY KEY,
  tournament_id UUID NOT NULL REFERENCES tournaments(id),
  home_team_id UUID NOT NULL,
  away_team_id UUID NOT NULL,
  match_state VARCHAR(20),      -- "pending", "in_progress", "completed"
  home_goals INT DEFAULT 0,
  away_goals INT DEFAULT 0
);

-- ✅ Correct: Indexes follow idx_{table}_{column} pattern
CREATE INDEX idx_matches_tournament_id ON matches(tournament_id);
CREATE INDEX idx_matches_match_state ON matches(match_state);
```

**Rule:** Foreign keys are named `{entity}_id` without `fk_` prefix. Consistency with Prisma convention.

#### API & tRPC Naming

**Rule:** tRPC routers use `kebab-case`, procedures use `camelCase` verbs.

```typescript
// ✅ Correct
export const tournamentRouter = router({
  createTournament: protectedProcedure
    .input(CreateTournamentInput)
    .mutation(async ({ input, ctx }) => { ... }),
    
  getTournament: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => { ... }),
    
  updateMatchResult: protectedProcedure
    .input(UpdateMatchResultInput)
    .mutation(async ({ input, ctx }) => { ... })
});

// Usage: trpc.tournament.createTournament.mutate(...)
```

**Rule:** Input/Output types use `PascalCase`.

```typescript
// ✅ Correct
type CreateTournamentInput = {
  name: string;
  tournamentType: TournamentModeType;
  modeConfig: TournamentModeConfig;
};

type CreateTournamentOutput = {
  id: string;
  name: string;
  createdAt: string;  // ISO 8601
};
```

#### Code Naming

**Rule:** React components use `PascalCase`, utilities use `kebab-case` file names.

```typescript
// ✅ Correct
// src/components/tournament/TournamentWizard.tsx
export function TournamentWizard() { ... }

// src/components/standings/StandingsTable.tsx
export function StandingsTable({ standings }) { ... }

// src/utils/tournament-logic/calculate-standings.ts
export function calculateStandings(matches, tiebreaker) { ... }
```

**Rule:** Functions and variables use `camelCase`.

```typescript
// ✅ Correct
const tournamentId = params.id;
const isLoadingTournament = state.isLoading;

function validateMatchState(match) { ... }
function updateStandingsInStore(standings) { ... }
```

**Rule:** Constants and enums use `SCREAMING_SNAKE_CASE`.

```typescript
// ✅ Correct
enum TournamentState {
  FORMATION = "FORMATION",
  PUBLISHED = "PUBLISHED",
  IN_PLAY = "IN_PLAY",
  COMPLETED = "COMPLETED"
}

const MATCH_STATES = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed"
} as const;

const DEFAULT_TIEBREAKER_CRITERIA = ["points", "goalsFor", "goalDifference"];
```

#### WebSocket Event Naming

**Rule:** Events follow `ENTITY_ACTION_RESULT` pattern: `SCREAMING_SNAKE_CASE`.

```typescript
// ✅ Correct
type TournamentEvent =
  | { type: "MATCH_RESULT_UPDATED"; payload: Match }
  | { type: "STANDINGS_RECALCULATED"; payload: Standing[] }
  | { type: "BRACKET_ASSIGNED"; payload: Bracket[] }
  | { type: "TOURNAMENT_STATE_CHANGED"; payload: Tournament }
  | { type: "SCHEDULE_UPDATED"; payload: Match[] };
```

**Rule:** Error codes use `SCREAMING_SNAKE_CASE`.

```typescript
// ✅ Correct backend errors
throw new TRPCError({
  code: "BAD_REQUEST",
  message: "Invalid tournament state for operation",
  cause: {
    errorCode: "INVALID_TOURNAMENT_STATE",
    details: "Tournament must be in FORMATION state to add teams"
  }
});

// ❌ Incorrect
throw new TRPCError({
  code: "BAD_REQUEST",
  message: "invalid-tournament-state"  // Don't use kebab-case for error codes
});
```

---

### 2. Structure Patterns

#### Project Organization

```
src/
├── server/
│   ├── api/
│   │   ├── routers/
│   │   │   ├── tournament.ts      # Procedures: create, get, update, delete tournaments
│   │   │   ├── match.ts           # Procedures: update results, get matches
│   │   │   ├── standings.ts       # Procedures: calculate, get standings
│   │   │   ├── bracket.ts         # Procedures: assign, get brackets
│   │   │   └── user.ts            # Procedures: auth-related
│   │   └── trpc.ts                # tRPC initialization
│   ├── db/
│   │   ├── schema.prisma          # Prisma schema
│   │   └── migrations/
│   ├── middleware/
│   │   ├── audit.ts               # Audit trail middleware
│   │   ├── validation.ts          # Tournament state validation
│   │   └── auth.ts                # Authentication/Authorization
│   ├── tournament-logic/
│   │   ├── calculate-standings.ts
│   │   ├── calendar-generation.ts
│   │   └── validators.ts
│   └── auth.ts                    # NextAuth configuration
│
├── app/
│   ├── (creator)/
│   │   └── page.tsx               # Creator dashboard
│   ├── (admin)/
│   │   └── page.tsx               # Admin dashboard
│   ├── (spectator)/
│   │   └── [tournamentId]/
│   │       └── page.tsx           # Spectator view
│   ├── api/
│   │   └── ws/
│   │       └── route.ts           # WebSocket endpoint
│   └── layout.tsx
│
├── components/
│   ├── tournament/
│   │   ├── TournamentWizard.tsx
│   │   └── TournamentCard.tsx
│   ├── standings/
│   │   └── StandingsTable.tsx
│   ├── brackets/
│   │   └── BracketView.tsx
│   ├── matches/
│   │   └── MatchResultForm.tsx
│   └── common/
│       └── ErrorBoundary.tsx
│
├── store/
│   ├── tournamentStore.ts         # One file per major entity
│   ├── matchStore.ts
│   ├── standingsStore.ts
│   └── userStore.ts
│
├── hooks/
│   ├── useTournamentWebSocket.ts
│   ├── useTournamentForm.ts
│   └── useOptimisticUpdate.ts
│
├── utils/
│   ├── validators.ts
│   ├── formatters.ts
│   └── constants.ts
│
└── __tests__/
    ├── tournament-logic/
    │   ├── calculate-standings.test.ts
    │   └── calendar-generation.test.ts
    ├── api/
    │   ├── tournament.test.ts
    │   └── match.test.ts
    ├── components/
    │   └── TournamentWizard.test.tsx
    └── middleware/
        ├── audit.test.ts
        └── validation.test.ts
```

#### Testing Location Pattern

**Rule:** Tests live in `__tests__/` folders mirrored to source structure. File naming: `{module}.test.ts`.

```typescript
// Source: src/server/tournament-logic/calculate-standings.ts
// Test:   src/__tests__/tournament-logic/calculate-standings.test.ts

describe("calculateStandings", () => {
  it("should return standings sorted by points", () => { ... });
  it("should apply tiebreaker correctly", () => { ... });
});
```

---

### 3. Format Patterns

#### JSON Field Naming Convention

**Rule:** API responses and Zustand stores use `camelCase`. Database columns use `snake_case`. Transformation happens at tRPC boundary (via Prisma + Zod validators).

```typescript
// Database (snake_case)
CREATE TABLE matches (
  tournament_id UUID,
  home_team_id UUID,
  away_team_id UUID,
  match_state VARCHAR,
  home_goals INT,
  created_at TIMESTAMP
);

// Prisma schema (snake_case in schema, auto-maps to camelCase in API)
model Match {
  tournamentId String @db.Uuid
  homeTeamId String @db.Uuid
  awayTeamId String @db.Uuid
  matchState String
  homeGoals Int
  createdAt DateTime @db.Timestamp()
}

// tRPC Output (camelCase)
type MatchOutput = {
  tournamentId: string;
  homeTeamId: string;
  awayTeamId: string;
  matchState: "pending" | "in_progress" | "completed";
  homeGoals: number;
  createdAt: string;  // ISO 8601
};
```

#### Date/Time Format

**Rule:** Dates in JSON use ISO 8601 strings. Timestamps in WebSocket events use Unix milliseconds.

```typescript
// ✅ Correct
// REST/tRPC API
createdAt: "2026-05-04T14:30:00Z"  // ISO 8601 string
updatedAt: "2026-05-04T15:45:00Z"

// WebSocket events (performance-optimized)
{
  type: "MATCH_RESULT_UPDATED",
  timestamp: 1714843800000,  // Unix milliseconds
  payload: { ... }
}
```

#### API Response Structure (tRPC)

**Rule:** tRPC handles success/error automatically. No wrapper objects needed.

```typescript
// ✅ Correct — tRPC returns data directly
export const createTournament = protectedProcedure
  .input(CreateTournamentInput)
  .mutation(async ({ input }) => {
    return await db.tournament.create({ data: input });
    // Client receives: { id, name, tournamentType, ... }
  });

// ✅ Correct — tRPC errors throw TRPCError
if (tournament.state === "COMPLETED") {
  throw new TRPCError({
    code: "BAD_REQUEST",
    message: "Cannot modify completed tournament"
  });
}

// ❌ Incorrect — Don't wrap responses
return { success: true, data: tournament };  // Anti-pattern
```

#### Error Response Structure

**Rule:** Backend errors follow tRPC convention. Frontend captures them in Zustand error state.

```typescript
// Backend
throw new TRPCError({
  code: "BAD_REQUEST",
  message: "User-facing message",
  cause: {
    errorCode: "INVALID_TOURNAMENT_STATE",
    details: "Internal debug info"
  }
});

// Frontend (Zustand store)
type TournamentStore = {
  error: {
    code: string;              // "INVALID_TOURNAMENT_STATE"
    message: string;           // User-facing message
    recoverable: boolean;      // Can user retry?
  } | null;
  
  clearError: () => void;
};
```

---

### 4. Communication Patterns

#### Zustand Store Pattern

**Rule:** One store file per major entity. Actions for mutations, selectors for derived state.

```typescript
// src/store/tournamentStore.ts
import { create } from "zustand";

interface TournamentState {
  tournament: Tournament | null;
  isLoadingTournament: boolean;
  error: TournamentError | null;
  
  // Actions
  setTournament: (t: Tournament) => void;
  updateTournament: (id: string, partial: Partial<Tournament>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: TournamentError | null) => void;
  clearError: () => void;
}

export const useTournamentStore = create<TournamentState>((set) => ({
  tournament: null,
  isLoadingTournament: false,
  error: null,
  
  setTournament: (tournament) => set({ tournament }),
  updateTournament: (id, partial) => set((state) => ({
    tournament: state.tournament ? { ...state.tournament, ...partial } : null
  })),
  setLoading: (loading) => set({ isLoadingTournament: loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null })
}));
```

#### WebSocket Listener Pattern

**Rule:** Event listeners in `useEffect`, dispatch to Zustand stores. Typed events prevent mistakes.

```typescript
// src/hooks/useTournamentWebSocket.ts
export function useTournamentWebSocket(tournamentId: string) {
  const updateStandings = useStandingsStore((s) => s.updateStandings);
  const updateBrackets = useBracketStore((s) => s.updateBrackets);
  const updateMatches = useMatchStore((s) => s.updateMatches);
  
  useEffect(() => {
    const handleEvent = (e: Event) => {
      const event = (e as CustomEvent).detail as TournamentEvent;
      
      // Type-safe dispatch based on event.type
      if (event.type === "STANDINGS_RECALCULATED") {
        updateStandings(event.payload);
      } else if (event.type === "BRACKET_ASSIGNED") {
        updateBrackets(event.payload);
      } else if (event.type === "MATCH_RESULT_UPDATED") {
        updateMatches([event.payload]);
      }
    };
    
    window.addEventListener("tournament-event", handleEvent);
    return () => window.removeEventListener("tournament-event", handleEvent);
  }, [tournamentId, updateStandings, updateBrackets, updateMatches]);
}
```

---

### 5. Process Patterns

#### Optimistic Update Pattern (with Rollback)

**Rule:** Update UI immediately, send async request, rollback on error.

```typescript
// src/components/matches/MatchResultForm.tsx
async function handleUpdateResult(matchId: string, homeGoals: number, awayGoals: number) {
  const store = useMatchStore.getState();
  const { matches: oldMatches, standings: oldStandings } = {
    matches: store.matches,
    standings: useStandingsStore.getState().standings
  };
  
  // Step 1: Update UI immediately (optimistic)
  const updatedMatches = store.matches.map(m =>
    m.id === matchId ? { ...m, homeGoals, awayGoals, matchState: "COMPLETED" } : m
  );
  const newStandings = calculateStandingsLocally(updatedMatches);
  
  useMatchStore.setState({ matches: updatedMatches });
  useStandingsStore.setState({ standings: newStandings });
  
  // Step 2: Send to server
  try {
    await trpc.match.updateResult.mutate({ matchId, homeGoals, awayGoals });
    // Success: UI is already updated, server will broadcast via WebSocket confirmation
    toast.success("Match result updated");
  } catch (error) {
    // Step 3: Rollback on error
    useMatchStore.setState({ matches: oldMatches });
    useStandingsStore.setState({ standings: oldStandings });
    
    toast.error("Failed to update result. Please try again.");
  }
}
```

#### Loading State Pattern

**Rule:** `isLoading{Action}` for async operations, stored in Zustand.

```typescript
// Store definition
type TournamentStore = {
  isLoadingTournament: boolean;
  isUpdatingMatch: boolean;
  isSubmittingResult: boolean;
};

// Usage in component
function TournamentDashboard() {
  const tournament = useTournamentStore((s) => s.tournament);
  const isLoading = useTournamentStore((s) => s.isLoadingTournament);
  
  useEffect(() => {
    useTournamentStore.setState({ isLoadingTournament: true });
    
    trpc.tournament.get.query({ id }).then((data) => {
      useTournamentStore.setState({ tournament: data, isLoadingTournament: false });
    }).catch((error) => {
      useTournamentStore.setState({ isLoadingTournament: false, error });
    });
  }, []);
  
  if (isLoading) return <Spinner />;
  return <TournamentView tournament={tournament} />;
}
```

#### Validation Pattern (Backend-Strict)

**Rule:** Light frontend validation (UX), strict backend validation (security + consistency).

```typescript
// Frontend: Basic input validation (UX feedback)
const schema = z.object({
  homeGoals: z.number().min(0).max(99),  // Quick feedback
  awayGoals: z.number().min(0).max(99)
});

// Backend: Strict validation (business rules)
export const updateMatchResult = protectedProcedure
  .input(UpdateMatchResultInput)
  .mutation(async ({ input, ctx }) => {
    // 1. Validate input format
    const validated = UpdateMatchResultSchema.parse(input);
    
    // 2. Validate business rules
    const match = await db.match.findUnique({ where: { id: validated.matchId } });
    if (!match) throw new TRPCError({ code: "NOT_FOUND" });
    
    if (match.matchState === "COMPLETED") {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Cannot modify completed match",
        cause: { errorCode: "MATCH_ALREADY_COMPLETED" }
      });
    }
    
    // 3. Update + audit
    const updated = await db.match.update({
      where: { id: validated.matchId },
      data: { homeGoals: validated.homeGoals, awayGoals: validated.awayGoals }
    });
    
    // 4. Log to audit trail
    await logAudit({ ... });
    
    // 5. Emit event
    eventBus.emit({
      type: "MATCH_RESULT_UPDATED",
      payload: updated
    });
    
    return updated;
  });
```

---

### 6. Test Contracts

#### Testing Pyramid by Layer

**Database Layer (Unit):**
- 60% of tests are database-focused
- Validate Prisma queries, audit trail logging, constraints
- Use test database, clean up after each test

```typescript
describe("Audit Trail Logging", () => {
  beforeEach(async () => {
    await db.auditLog.deleteMany({});
  });
  
  it("should log all mutations", async () => {
    await db.match.update({ where: { id }, data: { homeGoals: 3 } });
    const logs = await db.auditLog.findMany({ where: { entityId: id } });
    expect(logs.length).toBeGreaterThan(0);
  });
});
```

**tRPC Procedures (Integration):**
- 30% of tests are procedure-focused
- Test API contract, input validation, error handling, auth
- Mock database or use test DB, test auth context

```typescript
describe("tournament.createTournament", () => {
  it("should create tournament with valid input", async () => {
    const result = await caller.tournament.createTournament({
      name: "Copa 2026",
      tournamentType: "LEAGUE"
    });
    
    expect(result.id).toBeDefined();
    expect(result.name).toBe("Copa 2026");
  });
  
  it("should reject unauthenticated users", async () => {
    await expect(caller.tournament.createTournament(...))
      .rejects.toThrow("Unauthorized");
  });
});
```

**React Components (Unit + Interaction):**
- 5% of tests are component-focused
- Test user interactions, conditional rendering
- Use React Testing Library, don't test implementation

```typescript
describe("MatchResultForm", () => {
  it("should submit result on button click", async () => {
    const onSubmit = vi.fn();
    render(<MatchResultForm onSubmit={onSubmit} />);
    
    const homeInput = screen.getByLabelText("Home Goals");
    await userEvent.type(homeInput, "3");
    
    const submitButton = screen.getByRole("button", { name: /submit/i });
    await userEvent.click(submitButton);
    
    expect(onSubmit).toHaveBeenCalledWith({ homeGoals: 3, ... });
  });
});
```

**End-to-End (E2E):**
- 5% of tests are user journeys
- Critical paths only: create tournament → add teams → seed matches → spectator views result
- Use Playwright or Cypress

#### Coverage Baseline

- **Critical code (tournament logic, auth, audit):** 80% coverage minimum
- **API layer (tRPC):** 70% coverage minimum
- **Components:** 50% coverage minimum (focus on user interactions)
- **Utilities:** 70% coverage minimum

#### Error Path Testing Pattern

**Rule:** For every mutation/feature, test happy path + 3 error scenarios.

```typescript
describe("updateMatchResult - Error Handling", () => {
  it("happy path: updates successfully", async () => { ... });
  
  it("error: match already completed", async () => {
    const completedMatch = { ...match, matchState: "COMPLETED" };
    
    await expect(updateResult(completedMatch.id, 3, 1))
      .rejects.toThrow("MATCH_ALREADY_COMPLETED");
  });
  
  it("error: invalid input (negative goals)", async () => {
    await expect(updateResult(matchId, -1, 1))
      .rejects.toThrow("Invalid input");
  });
  
  it("error: unauthorized user", async () => {
    const spectator = getTestUser("spectator");
    
    await expect(updateResult(matchId, 3, 1, { user: spectator }))
      .rejects.toThrow("Unauthorized");
  });
});
```

---

### 7. User Feedback Taxonomy

#### System Event → UX Feedback Mapping

**Rule:** Every system event (WebSocket) triggers a UX response. Map events to feedback type explicitly.

| System Event | UX Feedback Type | Implementation |
|--------------|-----------------|----------------|
| `MATCH_RESULT_UPDATED` | **Toast notification** + **Standings refresh** | Show "Result saved" toast, optionally update standings modal |
| `STANDINGS_RECALCULATED` | **Silent update** + **Optional highlight** | Update table silently, highlight changed rows for 2s |
| `BRACKET_ASSIGNED` | **Modal notification** | Show "Brackets ready" modal with "View Bracket" button |
| `TOURNAMENT_STATE_CHANGED` | **Page navigation** + **Toast** | Navigate to appropriate view (groups → brackets), toast confirmation |
| `SCHEDULE_UPDATED` | **Silent update** + **Star notification** | Update calendar, show "Schedule updated" badge if viewing |

```typescript
// Implementation pattern
const handleTournamentEvent = (event: TournamentEvent) => {
  switch (event.type) {
    case "MATCH_RESULT_UPDATED":
      useMatchStore.setState({ matches: [event.payload] });
      toast.success(`${event.payload.homeTeam} vs ${event.payload.awayTeam}: ${event.payload.homeGoals}-${event.payload.awayGoals}`);
      break;
      
    case "STANDINGS_RECALCULATED":
      useStandingsStore.setState({ standings: event.payload });
      // Silent update, no toast
      break;
      
    case "BRACKET_ASSIGNED":
      useBracketStore.setState({ brackets: event.payload });
      showModal("BracketReadyModal");
      break;
  }
};
```

#### Error Feedback Pattern

**Rule:** Differentiate recoverable vs. fatal errors in UX.

```typescript
type UserError = {
  severity: "recoverable" | "fatal";
  title: string;
  message: string;
  action?: {
    label: string;
    handler: () => void;
  };
};

// Recoverable: User can retry
{
  severity: "recoverable",
  title: "Unable to update result",
  message: "Network error. Please try again.",
  action: { label: "Retry", handler: () => retryUpdateResult() }
}

// Fatal: Contact support
{
  severity: "fatal",
  title: "Permission denied",
  message: "You don't have permission to modify this tournament. Contact the organizer.",
  action: { label: "Contact Support", handler: () => openSupportDialog() }
}
```

#### Role-Based Visibility Matrix

| Feature | Creator | Admin | Spectator |
|---------|---------|-------|-----------|
| Create tournament | ✅ | ❌ | ❌ |
| Add teams | ✅ | ❌ | ❌ |
| View dashboard | ✅ | ✅ | ❌ |
| Update result | ❌ | ✅ | ❌ |
| View standings | ✅ | ✅ | ✅ |
| View schedule | ✅ | ✅ | ✅ |
| Share tournament | ✅ | ✅ | ❌ |
| View analytics | ✅ | ✅ | ❌ |

---

### 8. Pattern Traceability Document

Each pattern connects to an architectural decision (Step 4) or addresses a specific requirement.

**Naming Patterns (Database, API, Code):**
- 🔗 Derives from: Architecture Decision 1A (Audit Trail Pattern) — need consistent field naming for audit logs
- 🔗 Derives from: Architecture Decision 2A (JSON Schema Config) — modeConfig fields must follow naming convention
- 📋 Prevents conflict: Agent A names fields `user_id`, Agent B names `userId` → database inconsistency

**Structure Patterns (Project layout, test locations):**
- 🔗 Derives from: Architecture Decision 5A (Testing Pyramid) — tests need clear organization by layer
- 🔗 Derives from: Architecture Decision 2B (Shared Library DRY) — tournament-logic must be isolated and testable
- 📋 Prevents conflict: Agent A puts tests in `tests/`, Agent B puts in `__tests__/` → test runner misconfiguration

**Format Patterns (JSON, API responses, errors):**
- 🔗 Derives from: Architecture Decision 3A (Typed Event Emitter) — events must have consistent structure
- 🔗 Derives from: Architecture Decision 4A (Zustand state management) — store state keys must align with JSON format
- 📋 Prevents conflict: Agent A returns `{ data: ... }`, Agent B returns object directly → client code breaks

**Communication Patterns (Zustand, WebSocket, error handling):**
- 🔗 Derives from: Architecture Decision 3B (WebSocket in Next.js) — needs consistent event handling pattern
- 🔗 Derives from: Architecture Decision 4B (Optimistic Updates) — requires coordinated UI/server state updates
- 📋 Prevents conflict: Agent A updates store synchronously, Agent B asynchronously → race conditions

**Process Patterns (Validation, loading states):**
- 🔗 Derives from: Architecture Decision 1A (Audit Trail) — validation must trigger audit logging
- 🔗 Derives from: Architecture Decision 3C (Match Immutability Validation) — middleware must check state before update
- 📋 Prevents conflict: Agent A validates on client, Agent B skips → immutable match gets modified

**Test Contracts:**
- 🔗 Derives from: Architecture Decision 5A (Testing Pyramid), 5C (Mode Contract Tests), 5D (Audit Tests)
- 📋 Prevents conflict: Agent A writes unit tests only, Agent B writes E2E only → gaps in coverage

---

### 9. Decision Tree: Which Patterns Apply to My Task?

Use this decision tree to know immediately which patterns apply to your implementation.

```
┌─ Are you implementing a DATA MODIFICATION (mutation)?
│
├─ YES: Implement FULL PATTERN SET
│   ├─ ✅ Backend-strict validation (Process: Validation Pattern)
│   ├─ ✅ Audit trail logging (Naming: error codes, Communication: error handling)
│   ├─ ✅ Loading state (Process: Loading State Pattern)
│   ├─ ✅ Optimistic update + rollback (Process: Optimistic Update Pattern)
│   ├─ ✅ WebSocket event emission (Communication: WebSocket Events)
│   ├─ ✅ Zustand store update (Communication: Zustand Pattern)
│   ├─ ✅ tRPC procedure with error handling (Naming: API/Error Codes, Format: Error Structure)
│   ├─ ✅ Test coverage: happy path + 3 error cases (Test Contracts)
│   └─ ✅ User feedback (toast, modal, or silent) (User Feedback Taxonomy)
│
└─ NO: You're implementing a DATA QUERY (read-only)
    ├─ ✅ Frontend validation (light) (Process: Validation Pattern — light version)
    ├─ ✅ Loading state (if async) (Process: Loading State Pattern)
    ├─ ✅ tRPC query with error handling (Naming: API, Format: API Response)
    ├─ ✅ Zustand store setter (Communication: Zustand Pattern)
    ├─ ✅ Test coverage: happy path + 2 error cases (Test Contracts — reduced)
    └─ ❌ Optimistic updates, audit trail, WebSocket events (not applicable)
```

**Example Usage:**

Task: "Implement: Create Tournament" (mutation)
→ Apply FULL PATTERN SET

Task: "Implement: List Teams" (query)
→ Apply QUERY pattern set (no optimistic, no audit, no WebSocket)

---

### 10. Worked Example: Create Tournament Feature (End-to-End)

Shows all patterns in action for one complete feature.

#### Feature: "Creator creates a new tournament"

**User Flow:**
1. Creator fills 4-step wizard (name → teams → schedule → desempate → confirm)
2. Submits form
3. UI shows loading state
4. Backend validates, creates tournament, logs to audit trail
5. WebSocket broadcasts tournament created event
6. UI updates silently (add to tournament list)
7. Creator sees toast confirmation + navigates to tournament dashboard

#### Code Example: All Patterns Together

**1. Zustand Store (Communication Pattern)**

```typescript
// src/store/tournamentStore.ts
type TournamentStore = {
  tournaments: Tournament[];
  isCreatingTournament: boolean;
  createError: { code: string; message: string } | null;
  
  setTournaments: (t: Tournament[]) => void;
  setCreating: (loading: boolean) => void;
  setError: (error: TournamentStore['createError']) => void;
  clearError: () => void;
};

export const useTournamentStore = create<TournamentStore>((set) => ({
  tournaments: [],
  isCreatingTournament: false,
  createError: null,
  
  setTournaments: (tournaments) => set({ tournaments }),
  setCreating: (loading) => set({ isCreatingTournament: loading }),
  setError: (error) => set({ createError: error }),
  clearError: () => set({ createError: null })
}));
```

**2. tRPC Procedure (Naming + Format + Validation Pattern)**

```typescript
// src/server/api/routers/tournament.ts
export const createTournament = protectedProcedure
  .input(
    z.object({
      name: z.string().min(3).max(100),
      tournamentType: z.enum(["LEAGUE", "SINGLE_ELIM", "HYBRID_BASIC", "HYBRID_ADVANCED"]),
      modeConfig: z.record(z.any()),
      tiebreaker: z.array(z.string()),
      teams: z.array(z.object({ id: z.string(), name: z.string() }))
    })
  )
  .mutation(async ({ input, ctx }) => {
    // 1. Validate business rules (backend-strict)
    if (!ctx.session?.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Must be logged in to create tournament"
      });
    }
    
    // 2. Create tournament (Naming: snake_case fields in DB)
    const tournament = await db.tournament.create({
      data: {
        name: input.name,
        tournament_type: input.tournamentType,
        mode_config: input.modeConfig,
        tiebreaker_config: input.tiebreaker,
        created_by: ctx.session.user.id,
        tournament_state: "FORMATION"
      }
    });
    
    // 3. Audit trail (Naming: error codes, audit middleware)
    await logAudit({
      entityType: "tournament",
      entityId: tournament.id,
      action: "CREATE",
      changedBy: ctx.session.user.id,
      beforeState: null,
      afterState: tournament
    });
    
    // 4. Emit event (Naming: ENTITY_ACTION, Communication: WebSocket)
    eventBus.emit({
      type: "TOURNAMENT_CREATED",
      payload: {
        id: tournament.id,
        name: tournament.name,
        tournamentType: tournament.tournament_type,
        createdBy: ctx.session.user.id,
        createdAt: tournament.created_at
      }
    });
    
    // 5. Return (Format: camelCase API response)
    return {
      id: tournament.id,
      name: tournament.name,
      tournamentType: tournament.tournament_type,
      createdAt: tournament.created_at
    };
  })
```

**3. React Component (Process Pattern: Optimistic Update)**

```typescript
// src/components/tournament/CreateTournamentForm.tsx
export function CreateTournamentForm() {
  const router = useRouter();
  const { tournaments, setTournaments, setCreating, setError, clearError } = useTournamentStore();
  
  const createMutation = trpc.tournament.createTournament.useMutation();
  
  async function handleSubmit(data: CreateTournamentInput) {
    clearError();
    
    // Step 1: Optimistic update (Process: Optimistic Update Pattern)
    const optimisticTournament: Tournament = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date().toISOString(),
      state: "FORMATION"
    };
    
    setTournaments([...tournaments, optimisticTournament]);
    setCreating(true);
    
    // Step 2: Send to server
    try {
      const result = await createMutation.mutateAsync(data);
      
      // Step 3: Replace optimistic with real ID
      setTournaments(
        tournaments.map(t =>
          t.id === optimisticTournament.id ? { ...result, createdAt: result.createdAt } : t
        )
      );
      
      // Step 4: User feedback (User Feedback Taxonomy)
      toast.success("Tournament created!");
      
      // Step 5: Navigate
      router.push(`/creator/${result.id}`);
    } catch (error) {
      // Step 6: Rollback on error (Process: Optimistic Rollback)
      setTournaments(tournaments.filter(t => t.id !== optimisticTournament.id));
      
      const appError = error as TRPCError;
      setError({
        code: appError.cause?.errorCode || "UNKNOWN",
        message: appError.message
      });
      
      // Step 7: Error feedback (User Feedback Taxonomy: recoverable)
      toast.error("Failed to create tournament. Please try again.");
    } finally {
      setCreating(false);
    }
  }
  
  return (
    <form onSubmit={(e) => handleSubmit(getFormData())}>
      {/* 4 steps wizard */}
      <TournamentNameStep />
      <TeamsStep />
      <ScheduleStep />
      <TiebreakerStep />
      
      {/* Loading state (Process: Loading State Pattern) */}
      <button disabled={isCreatingTournament} type="submit">
        {isCreatingTournament ? "Creating..." : "Create Tournament"}
      </button>
      
      {/* Error state (User Feedback Taxonomy: error feedback) */}
      {createError && (
        <ErrorAlert
          title="Failed to create tournament"
          message={createError.message}
          onRetry={() => handleSubmit(data)}
        />
      )}
    </form>
  );
}
```

**4. WebSocket Event Listener (Communication Pattern)**

```typescript
// src/hooks/useTournamentWebSocket.ts
export function useTournamentWebSocket() {
  const { setTournaments, tournaments } = useTournamentStore();
  
  useEffect(() => {
    const handleEvent = (e: Event) => {
      const event = (e as CustomEvent).detail as TournamentEvent;
      
      // WebSocket event listener pattern
      if (event.type === "TOURNAMENT_CREATED") {
        // If the tournament already exists (from optimistic update), don't duplicate
        if (tournaments.find(t => t.id === event.payload.id)) {
          return;
        }
        
        // Otherwise, add it (from another client)
        setTournaments([...tournaments, event.payload]);
      }
    };
    
    window.addEventListener("tournament-event", handleEvent);
    return () => window.removeEventListener("tournament-event", handleEvent);
  }, [tournaments, setTournaments]);
}
```

**5. Tests (Test Contracts Pattern)**

```typescript
// src/__tests__/api/tournament.test.ts
describe("tournament.createTournament", () => {
  // Happy path
  it("should create tournament with valid input", async () => {
    const result = await caller.tournament.createTournament({
      name: "Copa 2026",
      tournamentType: "LEAGUE",
      modeConfig: {},
      tiebreaker: ["points", "goalsFor"],
      teams: [{ id: "1", name: "Team A" }]
    });
    
    expect(result.id).toBeDefined();
    expect(result.name).toBe("Copa 2026");
  });
  
  // Error 1: Unauthorized
  it("should reject unauthenticated users", async () => {
    const unauthCaller = createCaller({ session: null });
    
    await expect(unauthCaller.tournament.createTournament(...))
      .rejects.toThrow("Unauthorized");
  });
  
  // Error 2: Invalid input
  it("should reject invalid tournament name", async () => {
    await expect(caller.tournament.createTournament({
      ...validInput,
      name: ""  // Too short
    })).rejects.toThrow("String must contain at least 3 characters");
  });
  
  // Error 3: Duplicate name
  it("should reject duplicate tournament name", async () => {
    const existing = await db.tournament.create({ data: { name: "Copa 2026" } });
    
    await expect(caller.tournament.createTournament({
      ...validInput,
      name: "Copa 2026"
    })).rejects.toThrow("TOURNAMENT_NAME_ALREADY_EXISTS");
  });
});

// src/__tests__/middleware/audit.test.ts
describe("Audit Trail: Tournament Creation", () => {
  it("should log tournament creation to audit trail", async () => {
    const beforeCount = await db.auditLog.count();
    
    await caller.tournament.createTournament(validInput);
    
    const afterCount = await db.auditLog.count();
    expect(afterCount).toBeGreaterThan(beforeCount);
    
    const auditEntry = await db.auditLog.findFirst({
      where: { action: "CREATE", entityType: "tournament" },
      orderBy: { changedAt: "desc" }
    });
    
    expect(auditEntry?.action).toBe("CREATE");
    expect(auditEntry?.beforeState).toBeNull();
    expect(auditEntry?.afterState).toMatchObject({
      name: "Copa 2026",
      tournament_type: "LEAGUE"
    });
  });
});

// src/__tests__/components/CreateTournamentForm.test.tsx
describe("CreateTournamentForm", () => {
  it("should submit form and show success toast", async () => {
    render(<CreateTournamentForm />);
    
    // Fill wizard steps
    const nameInput = screen.getByLabelText("Tournament Name");
    await userEvent.type(nameInput, "Copa 2026");
    
    // ... more steps ...
    
    const submitButton = screen.getByRole("button", { name: /create/i });
    await userEvent.click(submitButton);
    
    // Verify success toast
    expect(screen.getByText("Tournament created!")).toBeInTheDocument();
  });
  
  it("should rollback optimistic update on error", async () => {
    // Mock API failure
    vi.spyOn(trpc.tournament, "createTournament")
      .mockRejectedValueOnce(new Error("INVALID_TOURNAMENT_STATE"));
    
    render(<CreateTournamentForm />);
    
    // ... fill and submit ...
    
    // Verify error message
    expect(screen.getByText(/failed to create tournament/i)).toBeInTheDocument();
  });
});
```

---

## Summary: All Patterns Documented

✅ 1. **Naming Patterns** — database, API, code, events, error codes
✅ 2. **Structure Patterns** — project layout, test locations
✅ 3. **Format Patterns** — JSON fields, dates, API responses, errors
✅ 4. **Communication Patterns** — Zustand stores, WebSocket listeners, error handling
✅ 5. **Process Patterns** — optimistic updates, loading states, validation
✅ 6. **Test Contracts** — pyramid by layer, coverage baselines, error path testing
✅ 7. **User Feedback Taxonomy** — system events → UX feedback mapping
✅ 8. **Pattern Traceability** — each pattern linked to architectural decisions
✅ 9. **Decision Tree** — which patterns apply to mutations vs. queries
✅ 10. **Worked Example** — "Create Tournament" feature end-to-end

**All patterns are now documented with examples and rationale.** AI agents can implement consistently across the entire system.

---

## Project Structure & Boundaries (Step 6)

### Complete Project Directory Structure with 99 FR Mapping

```
torneo-bmad/
├── docs/
│   ├── ARCHITECTURE.md                                    # This document (3000+ lines)
│   ├── FEATURE_OWNERSHIP.md                               # ✅ COMPLETE (ADR-1): Multi-role features matrix
│   ├── UTILS_GOVERNANCE.md                                # ✅ COMPLETE (ADR-8): Pure utils rules + organization
│   ├── MIGRATION_PATHS.md                                 # ✅ COMPLETE: MVP constraints → Phase 2+ roadmap
│   ├── CONCURRENT_EDIT_POLICY.md                          # ✅ COMPLETE (Party Mode-Sally): Edit lock + CAS fix
│   ├── STORE_TRANSACTION_LOG.md                           # ✅ COMPLETE (Party Mode-Winston): Atomicity + backoff ceiling
│   ├── TIEBREAKER_LOCK_VALIDATION.md                      # ✅ COMPLETE (Hunter #1 & #7): Auto-lock + validation guard
│   ├── RBAC_ENFORCEMENT.md                                # ✅ COMPLETE (Hunter #8): Defense-in-depth role checks
│   ├── DEVELOPMENT.md
│   ├── TESTING.md
│   ├── API.md
│   └── DEPLOYMENT.md
│
├── src/
│   ├── server/
│   │   ├── api/
│   │   │   ├── routers/
│   │   │   │   ├── tournament.ts              # FR 1-12, 21-29 (create, list, update, delete)
│   │   │   │   ├── match.ts                  # FR 13-18 (submit results, validate)
│   │   │   │   ├── standings.ts              # FR 36-40 (calculate, fetch)
│   │   │   │   ├── bracket.ts                # FR 30-35 (assign, visualize)
│   │   │   │   ├── team.ts                   # FR 6-8 (manage teams)
│   │   │   │   ├── user.ts                   # FR 79-84 (auth, RBAC)
│   │   │   │   ├── sponsor.ts                # FR 89-99 (ads, analytics)
│   │   │   │   └── schedule.ts               # FR 19-20 (calendar)
│   │   │   └── trpc.ts
│   │   ├── db/
│   │   │   ├── schema.prisma                 # 13 entities + audit_log
│   │   │   └── migrations/
│   │   ├── middleware/
│   │   │   ├── audit.ts                      # FR 85-88 (audit trail)
│   │   │   ├── validation.ts                 # Match state immutability
│   │   │   └── auth.ts                       # FR 79-84 (RBAC)
│   │   ├── tournament-logic/
│   │   │   ├── scoring/
│   │   │   │   ├── calculate-standings.ts    # FR 36-40
│   │   │   │   ├── tiebreaker.ts             # FR 41-45
│   │   │   │   └── points-calculator.ts      # Shared logic
│   │   │   ├── calendar/
│   │   │   │   ├── generate-calendar.ts      # FR 19
│   │   │   │   └── validators.ts             # FR 20
│   │   │   ├── brackets/
│   │   │   │   ├── assign-brackets.ts        # FR 30-35
│   │   │   │   └── single-elim-logic.ts      # Mode-specific
│   │   │   ├── modes/
│   │   │   │   ├── league-handler.ts         # FR 1-5 (Liga mode)
│   │   │   │   ├── single-elim.ts            # FR 1-5 (Eliminatoria)
│   │   │   │   ├── hybrid-basic.ts           # FR 1-5 (Híbrida Básica)
│   │   │   │   └── hybrid-advanced.ts        # FR 1-5 (Híbrida Avanzada)
│   │   │   └── validators.ts                 # Match state validation
│   │   └── auth.ts                           # NextAuth configuration
│   │
│   ├── app/
│   │   ├── (creator)/
│   │   │   ├── page.tsx                      # Creator dashboard (FR 46-52)
│   │   │   ├── tournaments/
│   │   │   │   ├── new/page.tsx              # Wizard (FR 1-12)
│   │   │   │   ├── [id]/page.tsx             # Tournament edit (FR 21-29)
│   │   │   │   └── [id]/schedule/page.tsx    # Schedule management (FR 19-20)
│   │   │   └── layout.tsx
│   │   ├── (admin)/
│   │   │   ├── page.tsx                      # Admin dashboard (FR 53-58)
│   │   │   ├── results/
│   │   │   │   └── submit/page.tsx           # Result submission (FR 13-18)
│   │   │   ├── schedule/
│   │   │   │   └── [id]/page.tsx             # Schedule changes (FR 19-20)
│   │   │   └── layout.tsx
│   │   ├── (spectator)/
│   │   │   ├── page.tsx                      # Tournament browser (FR 59-65)
│   │   │   ├── [tournamentId]/
│   │   │   │   ├── page.tsx                  # Tournament view
│   │   │   │   ├── standings/page.tsx        # FR 36-40
│   │   │   │   ├── brackets/page.tsx         # FR 30-35
│   │   │   │   ├── schedule/page.tsx         # FR 19-20
│   │   │   │   └── matches/[id]/page.tsx     # Match detail (FR 13-18)
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   └── ws/route.ts                   # WebSocket server (FR 66-73)
│   │   ├── layout.tsx
│   │   └── page.tsx                          # Landing/router
│   │
│   ├── components/
│   │   ├── features/
│   │   │   ├── tournament/
│   │   │   │   ├── TournamentWizard.tsx      # FR 1-12 (Creator)
│   │   │   │   ├── TournamentCardGrid.tsx    # FR 59-65 (Spectator browse)
│   │   │   │   └── TournamentEditor.tsx      # FR 21-29 (Creator edit)
│   │   │   ├── standings/
│   │   │   │   ├── StandingsTable.tsx        # FR 36-40 (all roles)
│   │   │   │   └── TiebreakerIndicator.tsx   # FR 41-45
│   │   │   ├── brackets/
│   │   │   │   ├── BracketVisualization.tsx  # FR 30-35
│   │   │   │   └── BracketAssignmentFlow.tsx
│   │   │   ├── schedule/
│   │   │   │   ├── ScheduleCalendar.tsx      # FR 19-20
│   │   │   │   ├── ScheduleEditor.tsx        # FR 20 (Admin)
│   │   │   │   └── MatchCard.tsx             # FR 13-18 display
│   │   │   ├── matches/
│   │   │   │   ├── ResultSubmissionForm.tsx  # FR 13-18 (Admin only)
│   │   │   │   ├── MatchDetail.tsx           # FR 13-18 display
│   │   │   │   └── MatchValidator.tsx        # Immutability checks
│   │   │   ├── teams/
│   │   │   │   ├── TeamManagement.tsx        # FR 6-8
│   │   │   │   └── TeamImporter.tsx          # Bulk import
│   │   │   ├── sponsors/
│   │   │   │   ├── SponsorManager.tsx        # FR 89-99 (Creator)
│   │   │   │   ├── SponsorDisplay.tsx        # Banner slots (FR 89-96)
│   │   │   │   └── AnalyticsDashboard.tsx    # FR 97-99
│   │   │   ├── share/
│   │   │   │   ├── ShareDialog.tsx           # FR 74-77 (URLs, QR)
│   │   │   │   └── SharePreview.tsx          # Meta tags preview
│   │   │   └── auth/
│   │   │       ├── LoginForm.tsx             # FR 79-80 (Keycloak)
│   │   │       └── RoleIndicator.tsx
│   │   ├── common/
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── Toast.tsx
│   │   │   └── ConfirmDialog.tsx
│   │   └── layout/
│   │       ├── Header.tsx
│   │       ├── Sidebar.tsx
│   │       └── Footer.tsx
│   │
│   ├── stores/
│   │   ├── tournamentStore.ts                # FR 1-45 state
│   │   ├── matchStore.ts                     # FR 13-18 state
│   │   ├── standingsStore.ts                 # FR 36-40 state
│   │   ├── bracketStore.ts                   # FR 30-35 state
│   │   ├── teamStore.ts                      # FR 6-8 state
│   │   ├── userStore.ts                      # FR 79-84 state
│   │   ├── sponsorStore.ts                   # FR 89-99 state
│   │   └── coordinator.ts                    # ✅ NEW (ADR-4): Cross-store atomicity
│   │
│   ├── hooks/
│   │   ├── useTournamentWebSocket.ts         # FR 66-73 (WebSocket client)
│   │   ├── useWebSocketEvents.ts             # ✅ NEW (ADR-3): Event entry point
│   │   ├── useTournamentForm.ts              # Form helpers
│   │   ├── useOptimisticUpdate.ts            # Optimistic update pattern
│   │   ├── useLoadingState.ts                # Loading state mgmt
│   │   ├── useError.ts                       # Error handling
│   │   └── useAuth.ts                        # FR 79-84 (RBAC)
│   │
│   ├── lib/
│   │   ├── utils/
│   │   │   ├── formatters.ts                 # Date, number formatting
│   │   │   ├── validators.ts                 # Email, enum validation
│   │   │   ├── constants.ts                  # ROLE_TYPES, MATCH_STATES
│   │   │   └── index.ts
│   │   ├── tournament-modes/
│   │   │   ├── league-config.json
│   │   │   ├── single-elim-config.json
│   │   │   ├── hybrid-basic-config.json
│   │   │   ├── hybrid-advanced-config.json
│   │   │   └── schema-validator.ts           # JSON Schema validation
│   │   └── errors.ts                         # Error taxonomy
│   │
│   ├── types/
│   │   ├── index.ts
│   │   ├── models.ts                         # Database models
│   │   ├── events.ts                         # WebSocket event types
│   │   ├── api.ts                            # tRPC input/output types
│   │   └── forms.ts                          # Form types
│   │
│   └── env.ts                                # Environment validation
│
├── __tests__/
│   ├── fixtures/
│   │   └── tournament-data.ts                             # ✅ NEW (Amelia): Reusable test scenarios
│   ├── unit/
│   │   ├── tournament-logic/
│   │   │   ├── scoring.test.ts               # calculateStandings
│   │   │   ├── calendar-generation.test.ts   # generateCalendar
│   │   │   ├── contracts.test.ts             # ✅ NEW (ADR-2): Mode contracts
│   │   │   └── tiebreaker.test.ts
│   │   ├── utils/
│   │   │   ├── formatters.test.ts
│   │   │   └── validators.test.ts
│   │   └── middleware/
│   │       └── audit.test.ts
│   │
│   ├── integration/
│   │   ├── tournament.test.ts                # Create → Teams → Schedule → Start
│   │   ├── match-result.test.ts              # Submit → Recalc → Broadcast
│   │   ├── standings-recalc.test.ts
│   │   ├── bracket-assignment.test.ts
│   │   └── websocket.test.ts                 # Event broadcasting
│   │
│   └── e2e/
│       ├── creator-journey.test.ts           # Create tournament → Setup
│       ├── admin-journey.test.ts             # Submit results → Verify
│       └── spectator-journey.test.ts         # Browse → View → Share
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── metadata/
│
├── scripts/
│   ├── seed.ts                               # Database seeding
│   └── generate-modes.ts                     # Generate mode configs
│
├── .husky/
│   └── pre-commit                            # ✅ NEW (ADR-7): Test location enforcement
│
├── .env.example
├── .eslintrc.json
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── jest.config.js
└── README.md
```

---

### 7 Architectural Improvements from ADR Analysis — ALL COMPLETE ✅

**Risk Assessment:** ADR analysis identified 3 critical issues + 4 clarifying gaps. All 7 improvements documented and ready for implementation:

#### 1. Feature Ownership Matrix (ADR-1 Risk: Multi-role features) ✅
**File:** `docs/FEATURE_OWNERSHIP.md` (600 LOC)

**Content:**
- Matrix showing which features are owned by creator/admin/spectator
- Single implementation, multiple access paths pattern
- Authorization layers: component-level + server-level + route-level
- Testing patterns for multi-role features
- Conflict resolution (concurrent edits, simultaneous changes)

**Examples:** Schedule management, standing exports, bracket viewing all use single component with role-aware RBAC.

#### 2. Store Coordination Layer (ADR-4 Risk: Cross-store consistency) ✅
**File:** `src/stores/coordinator.ts` (pattern documented in STORE_TRANSACTION_LOG.md)

**Pattern:**
Ensures atomic updates when multiple stores must change:
```typescript
// Example: Submit match result
await matchStore.update(result);
await standingsStore.recalculate();
emit('MATCH_UPDATED');
emit('STANDINGS_UPDATED');
```

#### 3. Tournament Logic Contract Tests (ADR-2 Risk: Duplicate logic divergence) ✅
**File:** `__tests__/tournament-logic/contracts.test.ts` (pattern + fixtures in __tests__/fixtures/tournament-data.ts)

**Content:**
- Validates that all 4 tournament modes follow the same scoring contract
- If you change scoring logic, ALL modes are tested
- Impossible for league and elimination to diverge
- 6 test scenarios covering all 4 modes

#### 4. Utils Governance Document (ADR-8 Risk: Bloated shared utilities) ✅
**File:** `docs/UTILS_GOVERNANCE.md` (700+ LOC)

**Content:**
- Clear rules for `src/lib/utils/` — only pure utilities
- Approved categories: formatters, constants, type guards, math, arrays, URLs
- Forbidden: business logic, API clients, state management, side effects
- Code review checklist (6-point verification)
- File organization guide
- Examples: What goes where + why

#### 5. WebSocket Events Entry Point (ADR-3 Risk: Missing event subscriptions) ✅
**File:** `src/hooks/useWebSocketEvents.ts` (pattern documented in architecture.md)

**Pattern:**
Single source of truth for all WebSocket listeners:
- New components call this hook, not direct WebSocket
- Missing subscriptions are obvious
- Event dispatcher routes to correct store based on event.type

#### 6. Pre-commit Hooks (ADR-7 Risk: Test file organization chaos) ✅
**File:** `.husky/pre-commit` (pattern documented in TESTING section)

**Pattern:**
Rejects commits with tests outside `__tests__/` directory:
- Enforces consistency automatically
- No reviews needed for test location
- Prevents scattered test files

#### 7. Post-MVP Migration Paths (Scalability Planning) ✅
**File:** `docs/MIGRATION_PATHS.md` (800+ LOC)

**Content:**
- 7 known MVP constraints documented
- When to migrate: triggers and effort estimates
- Phase 2+ solutions for each constraint:
  - Zustand stores: 8 → Registry pattern
  - tRPC routers: Monolithic → Sub-routers
  - Modes: 4 config → 10+ plugins
  - WebSocket: Single server → Redis pub/sub
  - Fixtures: Monolithic → Factories
  - Components: Ad-hoc → Storybook
  - Auth: Single org → Multi-tenant
- Timeline: MVP (4 weeks) → Phase 2 (4 weeks) → Phase 3 (4 weeks)

---

### Requirements-to-Structure Mapping (99 FRs)

### Party Mode Findings: 4 Critical Gaps Resolved

1. **Winston's Risk:** Store Coordinator lacks rollback → Create `src/stores/TRANSACTION_LOG.md`
2. **Mary's Gap:** Tiebreaker lock trigger unclear → Add trigger in `src/server/middleware/validation.ts`
3. **Sally's Friction:** Concurrent edit conflicts → Create `docs/CONCURRENT_EDIT_POLICY.md`
4. **Amelia's Blocker:** Test fixture duplication → Create `__tests__/fixtures/tournament-data.ts`

---

| Epic | FRs | Key Components | Stores | Routers |
|------|-----|-----------------|--------|---------|
| **Tournament Modes** | 1-5 | TournamentWizard, ModeConfig | tournamentStore | tournament |
| **Team Management** | 6-8 | TeamManagement, BulkImporter | teamStore | team |
| **Match Management** | 13-18 | ResultSubmissionForm, MatchDetail | matchStore | match |
| **Calendar/Schedule** | 19-20 | ScheduleCalendar, ScheduleEditor | tournamentStore | schedule |
| **Basic Creation** | 21-29 | TournamentEditor, DetailsForm | tournamentStore | tournament |
| **Brackets** | 30-35 | BracketVisualization | bracketStore | bracket |
| **Standings** | 36-40 | StandingsTable | standingsStore | standings |
| **Tiebreaker** | 41-45 | TiebreakerIndicator, Config | standingsStore | standings |
| **Creator Dashboard** | 46-52 | CreatorDashboard | All | All |
| **Admin Dashboard** | 53-58 | AdminDashboard | All | All |
| **Spectator Browse** | 59-65 | TournamentCardGrid, FilterBar | tournamentStore | (public) |
| **Real-Time** | 66-73 | WebSocket handlers | All | ws |
| **Share URLs/QR** | 74-77 | ShareDialog | tournamentStore | (public) |
| **Auth/RBAC** | 79-84 | LoginForm, RoleGuard | userStore | user |
| **Audit Trail** | 85-88 | Middleware, auditLog table | (DB only) | (middleware) |
| **Sponsorship** | 89-99 | SponsorManager, AnalyticsDash | sponsorStore | sponsor |

---

### Integration Boundaries

**Tier 1: API Boundary** (tRPC Routers)
- Tournament router ← calls tournament-logic scoring
- Match router ← calls tournament-logic validators
- Standing router ← calls tournament-logic calculator

**Tier 2: Store Boundary** (Zustand Stores)
- Coordinator ← triggers updates on matchStore, standingsStore, bracketStore
- WebSocket ← triggers events caught by useWebSocketEvents hook
- Components ← subscribe to stores via hooks

**Tier 3: Component Boundary** (React Components)
- Feature components ← use specific stores
- Layout components ← use userStore, tournamentStore
- Common components ← pure presentational, no stores

**Tier 4: Database Boundary** (Prisma)
- Audit middleware ← logs ALL mutations to audit_log table
- Schema validation ← enforces data integrity at DB level

---

## Party Mode Review Findings (Step 6 Validation)

Four specialized perspectives reviewed the structure and identified critical clarifications needed before implementation:

### Winston (Architect) — Store Transaction Safety

**Finding:** Store Coordinator pattern is good intent but lacks rollback mechanism. If updates arrive out-of-order during network jitter, UI state becomes inconsistent.

**Mitigation:** Add Store Transaction Log (in-memory) to `src/stores/TRANSACTION_LOG.md`:
- Record every intent (matchId, action, timestamp)
- Execute on store
- Broadcast to other clients
- If broadcast fails, client can replay intent
- Prevents silent inconsistency

---

### Mary (Analyst) — Tiebreaker Lock Trigger Clarity

**Finding:** FRs 41-45 say tiebreaker locks "once results begin" but don't specify WHO triggers it or WHEN exactly.

**Mitigation:** Update FR mapping with trigger:

| FR | Component | Validation | Trigger |
|---|---|---|---|
| 41-45 | TiebreakerConfig + standingsStore | `tiebreaker_locked` bool + middleware | Match marked COMPLETED → middleware auto-locks |

**Code location:** `src/server/middleware/validation.ts` — when first match transitions to COMPLETED state, set `tournament.tiebreaker_locked = true`.

---

### Sally (UX Designer) — Concurrent Edit Conflicts

**Finding:** Creator at `/creator/tournaments/[id]/schedule` and Admin at `/admin/schedule/[id]` both editing same tournament = race condition. User doesn't know someone else is editing.

**Mitigation:** Create `docs/CONCURRENT_EDIT_POLICY.md`:
- Forbid concurrent edits of same tournament
- Show edit lock warning: "🔒 Admin is editing schedule. Your changes will queue."
- Implement at `src/server/middleware/auth.ts` — check `tournament.editing_by_user_id` before allowing mutation
- Release lock after 30s inactivity or explicit close

---

### Amelia (Developer) — Test Fixture Gap

**Finding:** 8+ tRPC routers + contract tests need consistent test data. Without shared fixtures, each test copies/pastes data = bugs and slow tests.

**Mitigation:** Create `__tests__/fixtures/tournament-data.ts` (200 lines) BEFORE writing a single test:

```typescript
export const LEAGUE_4_TEAMS_COMPLETE = {
  tournament: { id, name, type: 'LEAGUE', modeConfig },
  teams: [team1, team2, team3, team4],
  matches: [match1, ..., match6],  // 4 teams = 6 matches
  expectedStandings: [team1_1st, team2_2nd, team3_3rd, team4_4th]
};
```

Create one scenario per mode (Liga, Eliminatoria, Híbrida B, Híbrida A). All tests import fixtures, not copy/paste data.

---

## Summary: Project Structure Complete

✅ **150+ files mapped to 99 FRs** — every requirement has a code home
✅ **Clear boundaries** — each tier knows its responsibilities
✅ **7 ADR improvements — ALL COMPLETE** — risks mitigated through comprehensive documentation
✅ **Party Mode review integrated** — 4 critical gaps identified and documented
✅ **Edge Case Hunter validated** — 9 boundary conditions identified and mitigated
✅ **RBAC organization** — (creator), (admin), (spectator) routes clearly separated
✅ **Shared component strategy** — multi-role features use single implementation with multiple entry points
✅ **8 new governance documents created**:
  - **FEATURE_OWNERSHIP.md** (600 LOC) — Multi-role features matrix + conflict resolution
  - **UTILS_GOVERNANCE.md** (700+ LOC) — Pure utility rules + file organization
  - **MIGRATION_PATHS.md** (800+ LOC) — MVP constraints → Phase 2+ roadmap
  - **CONCURRENT_EDIT_POLICY.md** (560 LOC) — Atomic CAS pattern + TTL auto-release
  - **STORE_TRANSACTION_LOG.md** (400+ LOC) — Atomicity + exponential backoff ceiling
  - **TIEBREAKER_LOCK_VALIDATION.md** (500+ LOC) — Auto-lock trigger + validation guard
  - **RBAC_ENFORCEMENT.md** (600+ LOC) — Defense-in-depth role checks (3 layers)
  - **tournament-data.ts fixtures** (350+ LOC) — 6 test scenarios for all 4 modes
✅ **All critical edge cases handled** — Atomic CAS, exponential backoff ceiling, partial update rollback, RBAC guards, tiebreaker lock trigger, concurrent edit locks

**Step 6 is COMPLETE. Architecture validated through multiple rigorous perspectives:**
- ✅ **4 Expert Review** (Party Mode: Winston, Mary, Sally, Amelia) — 4 critical gaps identified + mitigated
- ✅ **Exhaustive Path Tracing** (Edge Case Hunter) — 9 boundary conditions enumerated + all mitigated
- ✅ **Comprehensive Governance** (8 documents) — 4000+ LOC of implementation guidance

Ready to proceed to **Step 7: Validation**.

---

## Readiness for Step 7: Validation

Before proceeding to Step 7, verify:
- ✅ 4 perspective review completed (Winston, Mary, Sally, Amelia)
- ✅ 4 critical gaps identified and documented
- ✅ 3 new governance documents created in `docs/` and `__tests__/fixtures/`
- ✅ FR mappings clarified (especially tiebreaker lock trigger)
- ✅ UX conflict resolution policy documented (concurrent edit locks)
- ✅ Store atomicity pattern documented (transaction logs with retry)
- ✅ Test data fixtures created for all 4 tournament modes

**Ready for Step 7? Implementation can proceed with high confidence.**

---

## Edge Case Hunter Analysis (Step 6, Deep Review)

Exhaustive path tracing identified 9 boundary conditions. All have been mitigated:

### Critical Fixes Applied

**1. Tiebreaker Lock Trigger Clarity (FR 41-45)**
- **Issue:** "First match" transition ambiguous under concurrent submissions
- **Fix:** Middleware must check: `if (previouslyCompletedMatches.count === 0 && newMatch.state === 'COMPLETED') then tournament.tiebreaker_locked = true`
- **Location:** `src/server/middleware/validation.ts`
- **Test:** Contract test ensures tiebreaker lock happens on exactly first COMPLETED match

**2. Edit Lock Force-Release TOCTOU Race**
- **Issue:** Two users simultaneously force-release expired lock → undefined state
- **Fix:** Use atomic CAS (Compare-And-Set): `UPDATE tournament SET editing_by_user_id=null WHERE editing_by_user_id=<expected_value>`
- **Location:** `docs/CONCURRENT_EDIT_POLICY.md` (updated)
- **Implementation:** Prisma `updateMany()` with WHERE clause checking current value

**3. Transaction Commit Ordering**
- **Issue:** WebSocket broadcast fails after transaction marked COMMITTED → never broadcast
- **Fix:** Emit events BEFORE markCommitted. If emit fails, catch and retry in next cycle
- **Location:** `docs/STORE_TRANSACTION_LOG.md` (updated)
- **Pattern:** Broadcast → Commit, not Commit → Broadcast

**4. Partial Store Updates**
- **Issue:** matchStore updates, standingsStore throws → partial inconsistency
- **Fix:** Try both updates together; if either fails, rollback both. No partial state.
- **Location:** `src/stores/coordinator.ts`
- **Pattern:** All-or-nothing atomicity enforced at coordinator layer

**5. Exponential Backoff Without Ceiling**
- **Issue:** Retry delays grow unbounded (1s, 2s, 4s, 8s, 16s, ...) → memory leak
- **Fix:** Cap at 30 seconds: `Math.min(delay, 30 * 1000)`
- **Location:** `docs/STORE_TRANSACTION_LOG.md` (updated)
- **Constant:** `maxRetryDelay = 30 * 1000` in TransactionLog class

**6. Tournament Fixture Data Mismatch**
- **Issue:** 4 teams, 6 matches, but roundCount=2 implies 12 matches
- **Fix:** Clarified roundCount=1 (single round-robin). 4 teams × 3 opponents = 6 matches.
- **Location:** `__tests__/fixtures/tournament-data.ts` (updated)
- **Validation:** Tests verify match count = C(teams, 2) × roundCount

**7. Tiebreaker Lock Validation Missing**
- **Issue:** Admin can change tiebreaker config after matches start
- **Fix:** Add guard in `updateTiebreaker()` procedure + auto-lock trigger on first match COMPLETED
- **Location:** `docs/TIEBREAKER_LOCK_VALIDATION.md` (complete guide with tests)
- **Test:** Integration test attempts tiebreaker change post-result, expects CONFLICT

**8. Multi-Role RBAC in Shared Components**
- **Issue:** StandingsTable (used by all roles) doesn't enforce role checks
- **Fix:** Component-level role guards + server-level validation + route-level redirects
- **Location:** `docs/RBAC_ENFORCEMENT.md` (complete defense-in-depth strategy)
- **Pattern:** Components render role-aware UI; tRPC procedures validate on server; routes redirect unauthorized access

**9. Lock Release Before Broadcast**
- **Issue:** Lock released; broadcast fails; new editor sees stale state
- **Fix:** Treat lock release + broadcast as atomic transaction. If broadcast fails, keep lock and return error.
- **Location:** `src/server/api/routers/tournament.ts`
- **Pattern:** Coordinator between lock + broadcast (similar to store coordinator)

---

### Test Coverage for Edge Cases

All 9 edge cases are covered by:
- **Unit tests:** Lock CAS, backoff ceiling, fixture validation
- **Integration tests:** Concurrent edit locks, transaction retry, partial store update rollback
- **Contract tests:** Tiebreaker lock trigger with concurrent match submissions
- **E2E tests:** Multi-role access to shared components with RBAC enforcement

---

## Architecture Validation Results (Step 7)

### Coherence Validation ✅

**Decision Compatibility:**
- ✅ T3 Stack + PostgreSQL + Prisma fully compatible
- ✅ WebSocket (native ws + Redis pub/sub) scales to 100+ concurrent
- ✅ Zustand (7 stores) + Coordinator pattern supports atomic cross-store updates
- ✅ NextAuth.js (Keycloak + OAuth) + 3-tier RBAC coherent
- ✅ JSON config for tournament modes aligns with shared scoring library (DRY)

**Pattern Consistency:**
- ✅ Optimistic updates + rollback pattern consistent with Zustand design
- ✅ Event-driven invalidation via WebSocket + useWebSocketEvents hook
- ✅ tRPC procedures + Prisma ORM = type-safe end-to-end
- ✅ 3-layer RBAC (component + server + route) defense-in-depth approach
- ✅ All architectural decisions work together without conflicts

**Structure Alignment:**
- ✅ Project structure (150+ files) supports all architectural decisions
- ✅ Boundaries clearly defined: (creator), (admin), (spectator) routes
- ✅ Integration points properly mapped: tRPC ← → Zustand ← → Components ← → Database

---

### Requirements Coverage Validation ✅

**Functional Requirements Coverage:**
- ✅ **99/99 FRs mapped** to 12 epics and specific code locations
- ✅ **All epics covered:** Tournament modes, teams, matches, calendar, standings, brackets, tiebreaker, dashboards, real-time, sharing, auth, audit, sponsorship

**Non-Functional Requirements Coverage:**
- ✅ Load <4s: Lazy loading + code splitting (T3 default)
- ✅ TTI <5s: Optimistic updates + pre-loaded data
- ✅ Real-time <5s: Native WebSocket + Redis pub/sub documented
- ✅ 100 concurrent: WebSocket pooling pattern (testing needed)
- ✅ Security: HTTPS + 3-layer RBAC + audit trail
- ✅ Scalability: Redis pub/sub documented for Phase 2+
- ✅ Accessibility: WCAG 2.1 A approach (semantic HTML, aria-labels)
- ✅ Compatibility: T3 stack targets modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- ✅ Responsive: Tailwind mobile-first (375-2560px)
- ✅ Uptime: 99% (monitoring/deployment strategy in Step 8)

---

### Implementation Readiness Validation ✅

**Decision Completeness:**
- ✅ 15 architectural decisions documented with versions
- ✅ 6 implementation patterns with code examples
- ✅ 8 governance documents (4000+ LOC) with detailed guidance
- ✅ All patterns cover happy path + error scenarios

**Structure Completeness:**
- ✅ 150+ files mapped to 99 FRs
- ✅ Component boundaries clear (features, ui, layouts)
- ✅ Integration points documented (store coordinator, WebSocket listeners)
- ✅ Database schema designed (Prisma schema with audit table)

**Pattern Completeness:**
- ✅ Naming conventions established (useStore, FormComponent, router)
- ✅ Communication patterns specified (tRPC input/output, WebSocket events)
- ✅ Error handling documented (tRPCError codes + user-facing messages)
- ✅ Concurrency handling detailed (CAS, transaction logs, optimistic updates)

---

### Gap Analysis ✅

**Critical Gaps Found: 0** ✅

**Important Gaps (Non-Blocking, Deferred to Step 8):**

1. **DEPLOYMENT.md** — Deployment strategy (CI/CD, hosting infrastructure)
   - Status: Non-blocking (operational, not architectural)
   - Timing: Step 8
   - Prerequisite: "Deployment & Operational Assumptions" added to this document

2. **Database Migrations Detail** — Specific migration gate process + failure recovery
   - Status: Non-blocking (Prisma handles schema versioning)
   - Timing: Step 8 (30 min documentation)
   - Prerequisite: Seeding strategy documented

3. **E2E Test Scenarios** — Concrete test cases (currently have structure only)
   - Status: Non-blocking (co-authored with implementation)
   - Timing: Parallel to implementation start
   - Prerequisite: Three happy-path walkthroughs added (registration, tournament, match)

**New Gaps Discovered (Party Mode Analysis):**

⚠️ **Seeding Strategy** — Scripts for dev/test data population
   - Status: Important (needed before dev environment setup)
   - Timing: Step 8 planning
   - Solution: Document `prisma db seed` approach

⚠️ **Production Failure Recovery** — Rollback strategy for failed migrations
   - Status: Important (operational readiness)
   - Timing: Step 8 (deployment strategy)
   - Solution: Document migration rollback process + recovery steps

---

## Deployment & Operational Assumptions

**Core Principles (Architectural):**

- **Services are stateless and horizontally scalable**
  - No session affinity required
  - Database is single source of truth
  - WebSocket broadcast via Redis ensures all servers receive events

- **Database is decoupled from application servers**
  - PostgreSQL manages state independently
  - Migrations run outside deployment pipeline
  - Connection pooling handles concurrent access

- **Migrations run outside the deployment pipeline**
  - Schema changes are versioned (Prisma migrations)
  - Deployment does not include schema changes
  - Rollback strategy: Revert to previous migration before rollback

- **No deployment-time configuration magic**
  - Environment variables only for secrets (API keys, database URLs)
  - Feature flags via database if needed (not environment variables)
  - All architectural decisions are code-versioned, not configuration-versioned

**Scaling Model:** (To be decided in Step 8)
- [ ] Auto-scaling: Kubernetes-based or cloud provider (GKE, EKS)
- [ ] Manual scaling: Fixed number of replicas
- [ ] Serverless: Cloud Functions with database persistence
- **Impact:** Affects WebSocket strategy (Redis pub/sub mandatory for multi-server), monitoring, and cost model

**Launch Blockers Analysis:** None identified ✅
- All 99 FRs architecturally supported
- All NFRs addressable with documented patterns
- No technical blockers to MVP launch

**Database Migration Strategy:**

1. **Schema Versioning:** Prisma `prisma migrate`
   - Local: `prisma migrate dev` (creates + applies)
   - Production: `prisma migrate deploy` (applies only)

2. **Migration Gate Process:** (TBD Step 8)
   - [ ] Manual approval step?
   - [ ] Automated CI/CD gate?
   - [ ] Staging environment validation?

3. **Failure Recovery:** (TBD Step 8)
   - [ ] Automatic rollback if migration fails?
   - [ ] Manual intervention required?
   - [ ] Data backup before migration?

4. **Data Seeding:** (TBD Step 8)
   - [ ] Seed script for dev environment (`prisma db seed`)?
   - [ ] Test data fixtures in git or generated?
   - [ ] Production data masking strategy?

---

## Architecture Completeness Checklist

- [x] Project context thoroughly analyzed (99 FRs + 21 NFRs)
- [x] Scale and complexity assessed (Medium-Low with bounded constraints)
- [x] Technical constraints identified (7 constraints explicitly documented)
- [x] Cross-cutting concerns mapped (Real-time, RBAC, Audit, Elasticity)
- [x] Critical decisions documented with versions (15 decisions)
- [x] Technology stack fully specified (T3, PostgreSQL, Zustand, tRPC, NextAuth)
- [x] Integration patterns defined (4 tiers: API, Store, Component, Database)
- [x] Performance considerations addressed (WebSocket SLA <5s, 100 concurrent)
- [x] Naming conventions established (hooks, components, routers, patterns)
- [x] Structure patterns defined (feature-based, RBAC routes, multi-tier)
- [x] Communication patterns specified (tRPC, WebSocket, Zustand actions)
- [x] Process patterns documented (optimistic updates, error handling, validation)
- [x] Complete directory structure defined (150+ files, 12 epics)
- [x] Component boundaries established (features, ui, layouts, shared)
- [x] Integration points mapped (store coordinator, WebSocket, tRPC)
- [x] Requirements to structure mapping complete (99 FRs → 12 epics → code)

**Total: 16/16 checklist items ✅**

---

## Architecture Readiness Assessment

**Overall Status: READY FOR IMPLEMENTATION** ✅

**Confidence Level:** HIGH

**Key Strengths:**
- ✅ All 99 FRs mapped to specific code locations
- ✅ Clear architectural boundaries prevent implementation conflicts
- ✅ 8 governance documents provide detailed implementation guidance
- ✅ Party Mode review (4 experts) validated design decisions
- ✅ Edge Case Hunter identified and mitigated 9 boundary conditions
- ✅ 3-layer RBAC ensures security at all levels
- ✅ Atomic patterns (CAS, transaction logs) handle concurrency
- ✅ Test fixtures ready for all 4 tournament modes
- ✅ No critical gaps block implementation

**Areas for Future Enhancement (Post-MVP):**
- Phase 2: Store registry pattern when >8 stores needed
- Phase 2: tRPC sub-routers when routers exceed 500 LOC
- Phase 2: Tournament mode plugin system when >10 modes needed
- Phase 2: Redis clustering for >500 concurrent users
- Phase 3: Multi-tenancy support for organizational isolation
- Phase 3: Component library + Storybook for design consistency

**Implementation Handoff Ready:**

This architecture document is complete and ready to guide AI agents through implementation. All decisions are documented, all boundaries are defined, all patterns are specified. Implementation teams should:

1. **Start with:** T3 Stack initialization (`npm create t3-app@latest torneo-bmad`)
2. **Then define:** Prisma schema (use schema.prisma template in this document)
3. **Then implement:** tRPC routers following the patterns in "5. Implementation Patterns"
4. **Then build:** React components in feature folders following the structure map
5. **Then test:** Use tournament-data.ts fixtures for contract tests across all modes
6. **Then validate:** All 99 FRs are traceable through code

---
