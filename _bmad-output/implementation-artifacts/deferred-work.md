# Deferred Work Log

---

## Deferred from: code review de 1-4-integrar-keycloak-con-nextauth-js (2026-05-06, second pass)

- R2-W1: `providers: []` en producción cuando no hay credenciales — login sin opciones; abordar en hardening (duplica W4).
- R2-W2: `SKIP_ENV_VALIDATION=1` permite issuer/credenciales con string vacía en tests — riesgo nulo en prod (Zod valida).
- R2-W3: Cast `as Adapter` permanece — bloqueado por next-auth upstream (duplica W2).
- R2-W4: `config.ts` usa `process.env` directo en vez de `env` validado — justificado por ciclo `next.config.js → env.js` (duplica P1).
- R2-W5: Sin tests de credenciales parciales (ID sin SECRET) — duplica W3.
- R2-W6: Dev Notes describen `MicrosoftEntraID.tenantId` directo, código usa `issuer` URL — desfase narrativo, no funcional; actualizar al cierre de epic.

---

## Deferred from: code review de 1-4-integrar-keycloak-con-nextauth-js (2026-05-06)

- P1: `config.ts` uses `process.env` directly instead of the validated `env` object from `~/env` — blocked by circular dependency (next.config.js → env.js → config.ts); investigate breaking the cycle or using a separate env utility.
- W1: `AUTH_MICROSOFT_ENTRA_ID_ID` naming redundancy — renaming requires infra/deployment coordination; non-blocking.
- W2: `as Adapter` cast for `@auth/prisma-adapter` type conflict — blocked on next-auth upstream; remove when upgrading to v5 stable.
- W3: Cross-field validation for partial provider pairs (ID set but SECRET absent) — nice-to-have; not blocking for this story.
- W4: Startup validation ensuring at least one provider is configured — product decision; address in a hardening story.
- W5: Test code quality: copy-pasted `providerIds` extractor, pervasive `any` casts, mock object shape misrepresents real providers — pre-existing style; no regression introduced.

---

## Deferred from: code review de 1-1-inicializar-proyecto-con-t3-stack (2026-05-05)

- Discord provider y credenciales son placeholder — reemplazado por Keycloak en Story 1.4
- Sin modelos RBAC en schema (Role, Permission, UserRole) — Story 1.5
- `next.config.js` sin headers de seguridad ni routing i18n — Stories 1.7, 1.8
- `next-auth` beta `5.0.0-beta.25` pinneada — no hay v5 estable disponible en T3 aún; revisar al actualizar

---

## Deferred from: code review de 1-3-crear-audit-trail-table-y-middleware (2026-05-06)

- AC5 — Tests de `logAudit` usan mocks de Jest en vez de integración real contra PostgreSQL. Razón: el contrato Prisma↔Postgres se ejercitará end-to-end cuando los routers reales (Epic 4/5) llamen a `logAudit`; mocks bastan para validar la lógica del helper en esta historia.
- Higiene de valores JSON en `beforeState`/`afterState` (Date, BigInt, Buffer, referencias circulares, `undefined` anidado) — Prisma rechaza y el catch silencioso oculta el fallo. Hardening pendiente (normalizar en boundary o documentar contrato).
- Sin validación de strings vacíos en `entityType`/`entityId`/`changedById` en `logAudit`.
- Sin cap de longitud para `reason` (riesgo bloat / log injection si llega del cliente).
- Idempotencia / deduplicación de reintentos en `logAudit` no contemplada (entradas duplicadas posibles).
- Race condition en FK `changedById` si el `User` se elimina durante llamadas concurrentes.
- `logAudit` se ejecuta fuera de `db.$transaction` de la mutación principal — trade-off por diseño (rollback principal + audit success / audit fail no aborta principal); documentar explícitamente o ofrecer variante transaccional.
- `error.message` en `PrismaClientKnownRequestError` puede incluir contexto de constraint/schema violation (no data values, pero sí nombres de campo/FK). Risk bajo para MVP; evaluar sanitización adicional en producción.
- Fallback `String(error)` para thrown non-Error objects — muy improbable con Prisma, pero documentar que el contrato asume que solo se lanzan instancias de `Error`.
- `lang="en"` hardcoded en layout — multilingual app necesita i18n — Story 1.8
- Sin infraestructura de audit trail en ningún modelo — Story 1.3
- `User.email` nullable — sistema de torneos necesita email requerido — Story 1.5
- `AUTH_DISCORD_ID/SECRET` requeridos crashearán CI sin Discord env vars — se resuelve al eliminar Discord en Story 1.4

---

## Deferred from: code review de 1-2-configurar-postgresql-y-prisma-schema-base (2026-05-05)

- W1: Optimistic locking (`version` en Match y Standings) sin enforcement en DB — resolver en stories de actualización de resultados (Epic 4/5)
- W2: `modeConfig Json` sin validación estructural por tipo de torneo — resolver en Wizard de Epic 2
- W3: Match en estado `COMPLETED` con `homeGoals`/`awayGoals` nulos posible — enforce en story de registro de resultados (Epic 4)
- W4: Goles negativos sin check constraint — validar en capa de aplicación en Epic 4
- W5: Auto-partido posible (`homeTeamId == awayTeamId`) sin check constraint — validar en generación de calendario (Epic 4)
- W6: Invariante `played = won + drawn + lost` sin enforcement en DB — enforcement en lógica de recálculo de standings (Epic 4/5)
- W7: Equipo con doble reserva en el mismo round — enforcement en generación de calendario (Epic 4)

---

## Deferred from: code review de 1-1-inicializar-proyecto-con-t3-stack Pass 2 (2026-05-05)

- `testEnvironment: "jsdom"` aplicado globalmente en Jest — tests server-side (tRPC, Prisma) necesitarán env `node`; refactorizar en Story 1.2
- `<Suspense>` sin `ErrorBoundary` compañero alrededor de `LatestPost` — añadir ErrorBoundary en Story 6A
- `prisma/migrations/` no creado manualmente (se genera con `prisma migrate dev`) — Story 1.2
- Script `format` duplica `format:write` exactamente — limpiar en siguiente oportunidad
