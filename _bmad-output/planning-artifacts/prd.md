---
stepsCompleted: 
  - "step-01-init"
  - "step-02-discovery"
  - "step-02b-vision"
  - "step-02c-executive-summary"
  - "step-03-success"
  - "step-04-journeys"
  - "step-05-domain"
  - "step-06-innovation"
  - "step-07-project-type"
  - "step-08-scoping"
  - "step-09-functional"
  - "step-10-nonfunctional"
  - "step-11-polish"
releaseMode: "single-release"
inputDocuments: 
  - "product-brief-torneo-BMAD.md"
documentCounts:
  briefs: 1
  research: 0
  projectDocs: 0
  brainstorming: 0
workflowType: 'prd'
projectType: 'greenfield'
classification:
  projectType: "web_app"
  domain: "sports_recreation"
  complexity: "medium"
  projectContext: "greenfield"
  techStack:
    frontend: "Next.js"
    backend: "TBD"
    realtime: "WebSockets"
    database: "TBD (cost-optimized initially)"
  expectedScale: "300-500 users, 6 months"
  criticalArchitectureFocus: "Decoupled data model (tournaments, teams, matches, standings, brackets) to avoid previous implementation failures"
vision:
  coreDifferentiator: "Single point of truth for tournament management with real-time elasticity for unexpected changes"
  userWowMoment: "Creator makes a tournament change once → everyone sees it instantly + auto-regenerated calendar adapts to new team availability"
  deeperProblem: "Operational elasticity and rapid communication when unexpected changes occur (team dropouts, field availability, schedule conflicts)"
  exampleProblem: "16 teams registered → 2 drop out day-of → creator regenerates schedule in seconds → all participants see new calendar, fields are used efficiently → no confusion, no wasted resources"
  visionFuture: "Robust, scalable architecture built right from the start (avoiding previous failures from coupled models in complex tournament types)"
---

# Product Requirements Document - torneo-BMAD

**Author:** Nacho
**Date:** 2026-05-04

## Executive Summary

**torneo-BMAD** es una plataforma web mobile-first que centraliza la gestión de torneos de fútbol grassroots en un único punto de verdad, eliminando la fricción operativa de calendarios fragmentados, datos desactualizados y comunicación manual.

El problema que resolvemos es concreto y validado con 4 directores de clubes: cuando hay cambios inesperados (equipos que no pueden participar, ajustes de horarios, conflictos de campo), los datos dispersos en Excel + octavillas impresas generan caos — equipos esperando sin saber si juegan, campos vacíos sin poder ser reasignados, espectadores viendo información obsoleta. torneo-BMAD resuelve esto permitiendo que el creador del torneo actualice datos una sola vez y todos los participantes (administradores, espectadores, equipos) vean los cambios al instante, con calendarios que se regeneran automáticamente para adaptarse a la nueva realidad.

El diferenciador clave es la **elasticidad operativa** — tú, como creador, tienes el control total para corregir, adaptar y comunicar cambios sin fricción, y todos ven la versión correcta en tiempo real. No hay múltiples versiones circulando. No hay equipos desinformados. No hay recursos desaprovechados.

Dirigido a directores de clubes locales (creadores), espectadores (familiares, amigos, aficionados) y patrocinadores locales (buscan visibilidad digital). Modelo de ingresos: publicidad digital en torneos (50€/slot, 4 slots por torneo). Lanzamiento privado con clubes comprometidos; expansión regional post-validación.

### What Makes This Special

1. **Sin competencia directa** — El mercado grassroots carece de solución digital. torneo-BMAD compite contra Excel fragmentado, carteles impresos, cambios por WhatsApp.

2. **Elasticidad operativa vs rigidez** — Mientras Excel/papelería son estáticos, torneo-BMAD permite cambios en tiempo real con regeneración automática de calendarios, aprovechamiento dinámico de campos, y comunicación instantánea a todos los participantes.

3. **Validación temprana del problema** — 4 directores de clubes confirmaron independientemente los pain points exactos (desactualizaciones en cascada, cambios de equipos, comunicación fragmentada). No es suposición; es necesidad real.

4. **Arquitectura robusta desde el inicio** — Lecciones de intentos anteriores muestran que la complejidad de tipos de torneos combinados (grupos + brackets) requiere un diseño de datos desacoplado y flexible. Este proyecto coloca ese diseño como prioridad arquitectónica desde el MVP.

## Project Classification

- **Project Type:** Web Application (Frontend: Next.js, Backend: API robusta, Real-time: WebSockets)
- **Domain:** Sports & Recreation (grassroots football tournaments)
- **Complexity:** Medium (cálculos de clasificaciones complejos, real-time bidireccional, múltiples tipos de torneos con lógica condicional)
- **Project Context:** Greenfield (producto nuevo desde cero con visión clara y validación de problema)
- **Expected Scale:** 300-500 espectadores únicos en 6 meses

## Success Criteria

### User Success — Creadores de Torneos

El éxito del creador se mide en su capacidad de:

1. **Crear y adaptar torneos dinámicamente**
   - Crear torneo incompleto con huecos de equipos disponibles
   - Auto-completar calendario cuando se añaden nuevos equipos
   - Cambiar un equipo en cualquier momento → se propaga a TODO el calendario, partidos y clasificaciones
   - Cambiar horarios de manera manual en cualquier instante
   - Opción de asignar horarios automáticamente (opcional)

2. **Gestionar complejidad sin fricción**
   - Crear torneos con fase de grupos + brackets (modalidades híbridas)
   - Cambios en estructura (ej: dos equipos no pueden ir) → regenerar calendario automáticamente
   - Todo esto sin que "se rompa nada"

**Validación:** "Puedo cambiar un equipo o un horario el día del partido y el sistema se adapta sin errores"

**NPS creadores:** +50

### User Success — Espectadores

El éxito del espectador se mide en:

1. **Datos siempre actualizados sin acción manual**
   - Cuando un admin añade/cambia resultados → clasificación y partidos se actualizan al instante
   - Cuando un creador cambia un horario → aparece en pantalla sin necesidad de recargar
   - Latencia aceptable: 10-15 segundos

2. **Acceso a información centralizada**
   - Calendario de partidos actualizado
   - Clasificaciones automáticas sin errores manuales
   - Visibilidad de otros partidos simultáneos
   - Favoritos (si autenticado)

3. **Preparado para futuro mobile**
   - La arquitectura web permite que APK nativa (futura) use la misma lógica sin cambios

### Technical Success — Arquitectura Robusta y Extensible

**CRÍTICO:** La razón de intentos anteriores fracasados fue acoplamiento en tipos de torneos complejos. Esta arquitectura DEBE evitarlo.

1. **Lógica reutilizable**
   - Cálculo de puntos, generación y actualización de clasificaciones → código compartido
   - Lógica de desempate → componente configurable (modificable por torneo)
   - Desacoplamiento: modalidades híbridas pueden crearse sin modificar lógica de grupos/brackets

2. **Modalidades extensibles (MVP + Roadmap)**
   - **MVP (3-4 modalidades principales):**
     - Modalidad 1: Liguilla pura (round-robin simple)
     - Modalidad 2: Eliminatoria pura (bracket directo)
     - Modalidad 3: Híbrida Básica (N grupos → 1 bracket cruzado)
     - Modalidad 4: Híbrida Avanzada (N grupos → múltiples brackets por clasificación, ej: Oro/Plata)
   - **Post-MVP:** Sistema extensible que permita añadir nuevas modalidades sin modificar código existente

3. **Soporte de variantes de torneos**
   - Número de grupos: configurable (2, 3, 4, N)
   - Tamaño de grupos: variable (2x6, 2x5+4, 4x4, etc.)
   - Distribución de equipos: manual o automática
   - Brackets múltiples: configurable (1 bracket, 2 brackets Oro/Plata, 4 brackets por clasificación)
   - Asignación de equipos a brackets: cruzada, por clasificación, custom

4. **Lógica de desempate configurable**
   - Componente flexible para definir orden de desempate por torneo
   - Defecto: Puntos → Goles → Goles en contra → Cabeza a cabeza
   - Modificable sin necesidad de redeploy de código
   - Aplicable a cualquier modalidad

5. **Independencia de capas**
   - Capa 1 (Modalidad): Define tipo de torneo (liguilla, eliminatoria, híbrida)
   - Capa 2 (Grupos): N grupos de tamaños variables, lógica de puntos COMÚN
   - Capa 3 (Brackets): Consume output de grupos (equipos clasificados), independiente de cómo se generaron

### Business Success

1. **MVP (3-4 meses):**
   - Al menos 1 sponsor comprometido para cubrir costos de infraestructura
   - Validar que modelo de publicidad (50€/slot) es viable

2. **Expansión (5-12 meses):**
   - 1-2 slots de publicidad vendidos por torneo
   - Ingresos reinvertidos en difusión y crecimiento (no presión inmediata por profit)

### Measurable Outcomes

**MVP (3-4 meses):**
- 4-6 torneos completados en producción
- Incluir cambios dinámicos de equipos (validar elasticidad)
- Mínimo 3 modalidades diferentes funcionando
- Cero bugs críticos en calendarios/clasificaciones tras cambios
- 300 espectadores únicos mensuales
- Espectadores ven actualizaciones en <15 segundos
- NPS creadores: +50
- Sponsor comprometido: 1

**Expansión (5-12 meses):**
- 10+ torneos activos simultáneamente (incluyendo híbridos complejos)
- 1,000+ espectadores únicos mensuales
- 1-2 slots publicidad vendidos por torneo
- Tasa de compartición URLs: +40%
- Arquitectura preparada para APK (aunque no lanzado)

## Product Scope

### MVP — Minimum Viable Product

**Incluido:**
- Plataforma web mobile-first (Next.js frontend + API backend robusta)
- 3-4 modalidades de torneo funcionando sin acoplamiento
- Creación dinámica de torneos con huecos de equipos
- Auto-completado de calendario al añadir equipos
- Cambio de equipos/horarios con propagación automática
- Dashboard creador: gestión de equipos, campos, resultados
- Dashboard admin: resultados en vivo, cambios de horario, permisos granulares
- Vista espectador: calendario, resultados, clasificaciones automáticas, favoritos
- Real-time updates (WebSockets) — cambios visibles en <15 segundos
- URLs compartibles por torneo
- Sistema de publicidad básico (slots, creativas)
- Lógica de desempate configurable por torneo

**Excluido (Post-MVP):**
- APK/App Store (web-only en MVP, pero arquitectura preparada)
- Notificaciones push (no necesarias en web, evaluado para APK)
- Comentarios en vivo (spam/moderation complexity)
- Analytics avanzado
- Sistema de pagos integrado (v1: manual con sponsors)

### Growth Features (Post-MVP)

- Modalidades de torneo adicionales (extensibilidad en acción)
- APK/App nativa
- Notificaciones push (en APK)
- Predicciones/Fantasy
- Analytics avanzado para creadores
- Freemium tiers
- Integración con federaciones oficiales

### Vision (Future)

- Plataforma estándar de facto para torneos grassroots
- Expansión a otros deportes (futsal, fútbol femenino, baloncesto)
- Integración con federaciones nacionales
- Merchandise integration
- Modelo de ingresos diversificado (publicidad premium, APIs, fantasy)

## User Journeys

### Journey 1: Creador de Torneo — Cambio Inesperado de Equipos

**Personaje:** Juan, Director del Club Deportivo Local

**Situación:** Es viernes a las 14:00. Juan creó un torneo con 16 equipos hace dos semanas, divididos en 4 grupos de 4. Todo estaba planificado, impreso, repartido a los equipos. El torneo comienza mañana (sábado).

**El Problema:** Suena su teléfono. Dos equipos acaban de avisar que no pueden participar. Los campos ya están reservados. Los árbitros confirmados. Los espectadores esperando. Juan tiene 20 horas para reorganizar TODO.

**Sin torneo-BMAD:**
- Regenera el Excel (45 minutos)
- Imprime nuevos calendarios (30 minutos)
- Llama a todos los equipos para avisar (2 horas, descoordinación)
- Algunos equipos y espectadores siguen viendo el calendario viejo
- Desconfianza: "¿Cuál es el verdadero calendario?"

**Con torneo-BMAD:**

1. Juan abre la app, va a "Equipos"
2. Marca los 2 equipos como "no disponibles" (2 minutos)
3. El sistema regenera automáticamente el calendario (3 segundos)
4. Todos los equipos inscritos ven la nueva estructura en tiempo real
5. Los espectadores ven que ahora hay 14 equipos en 2 grupos de 7
6. Juan opcionalmente ajusta horarios manualmente si necesita
7. Las clasificaciones están listas con la nueva estructura

**Validación:** "Cambié dos equipos en la app y todo se reorganizó automáticamente. Ahora todos ven lo mismo. Sin llamadas, sin Excel, sin papeletas impresas obsoletas. Esto es lo que necesitaba."

---

### Journey 2: Creador de Torneo — Cambio de Horarios Último Momento

**Personaje:** María, Directora de Liga Regional

**Situación:** Es sábado a las 09:00. El torneo comienza en 1 hora. Un campo se inundó (lluvia torrencial). María necesita mover 3 partidos a otros campos.

**Sin torneo-BMAD:**
- Busca a los árbitros para avisarles (nadie contesta, WhatsApp no se lee)
- Busca a los equipos (mensajes desordenados, algunos dicen que no vieron)
- Algunos llegan al campo inundado sin saber que cambió
- Algunos no llegan a tiempo al nuevo campo
- Caos operativo y frustración

**Con torneo-BMAD:**

1. María entra a la app
2. Selecciona los 3 partidos afectados
3. Cambia el campo manualmente (60 segundos)
4. Opcionalmente ajusta horarios si es necesario
5. El sistema envía actualizaciones en tiempo real a todos los involucrados (equipos, árbitros, espectadores)
6. Todos ven el nuevo campo en la pantalla del torneo
7. Equipos ven "Tu próximo partido está en Campo 3 a las 10:30"

**Validación:** "Cambié 3 partidos en menos de un minuto y todos lo vieron al instante. Evité el desastre operativo."

---

### Journey 3: Administrador — Actualización de Resultados en Vivo

**Personaje:** Carlos, Asistente del Creador de Torneo

**Situación:** Es sábado 16:30. Los 8 partidos de la tarde están en juego. Carlos, desde la caseta de control, recibe resultados de los árbitros en tiempo real.

**Con torneo-BMAD:**

1. Árbitro 1 dice: "Grupo A, Equipo 1 vs Equipo 2: 2-0 final"
2. Carlos abre el dashboard de admin, encuentra el partido
3. Ingresa goles: 2-0 (10 segundos)
4. **Al instante:**
   - La clasificación de Grupo A se actualiza automáticamente
   - Todos los espectadores ven el resultado actualizado
   - Si hay un bracket que depende de esta clasificación, se prepara dinámicamente
   - No hay cálculos manuales de puntos o desempates
5. Carlos repite para los siguientes 7 partidos

**Validación:** "No tengo que hacer cálculos, no tengo que actualizar clasificaciones manualmente. Ingreso el resultado y está hecho. Los espectadores ven TODO en tiempo real. Ahorro 2 horas de trabajo manual."

---

### Journey 4: Espectador — Seguimiento en Tiempo Real

**Personaje:** Paula, Madre de Jugador (Espectadora)

**Situación:** Es sábado 16:30. Su hijo está jugando en el Grupo B. Paula quiere saber cómo va la clasificación y si su equipo tiene oportunidades.

**Con torneo-BMAD:**

1. Paula abre la app en su teléfono (web, no necesita instalar)
2. Ve el calendario completo de partidos del día
3. Busca su torneo (url compartida por su marido)
4. Ve la clasificación actual del Grupo B con todos los equipos
5. **Mientras los partidos ocurren:**
   - Un partido de su grupo termina: 2-1
   - La app se actualiza automáticamente (sin necesidad de recargar)
   - Ve que su equipo sigue en zona de playoffs
   - Puede marcar el torneo como favorito
6. Ve otros partidos simultáneos en otros campos (información central que antes no tenía acceso)
7. Comparte la URL con amigos: "Mira el torneo en tiempo real"

**Validación:** "No tuve que pedir actualizaciones por WhatsApp. Todo estaba ahí, actualizado. Pude seguir a mi hijo en tiempo real desde donde estuviera. Mejor que carteles impresos."

---

### Journey 5: Publicista/Sponsor — Visualización de Alcance

**Personaje:** Diego, Dueño de Tienda de Deporte Local

**Situación:** Diego pagó 50€ por un slot de publicidad en el torneo de 4 equipos. Quiere saber si lo ve gente.

**Con torneo-BMAD:**

1. Diego recibe su enlace de sponsor en la app
2. Ve su creativa (banner) mostrada en el torneo
3. Ve contador de visualizaciones: "Tu anuncio ha sido visto 847 veces"
4. Ve que durante partidos principales (15:00-18:00) sube a 200 vistas/hora
5. Decide renovar el slot para el próximo torneo

**Validación:** "Pagué 50€ y sé exactamente cuánta gente vio mi anuncio. Eso es mejor que los 300€ que pagaba en carteles impresos sin saber nada del alcance real."

---

### Journey Requirements Summary

De estas narrativas emergen requisitos clave para cada user type:

**Creador:**
- CRUD completo de equipos con estado (disponible/no disponible)
- Re-generación automática de calendarios cuando cambian equipos
- Cambio manual de horarios en cualquier momento
- Vista del estado actual del torneo (equipos, clasificación, calendario)

**Administrador:**
- Dashboard de resultados en vivo
- Ingreso rápido de datos de partidos (goles, resultado)
- Cálculo automático de clasificaciones sin intervención manual
- Permisos limitados (sin acceso a eliminación o cambios de estructura)

**Espectador:**
- Vista de calendario de partidos
- Clasificaciones en tiempo real y actualizadas automáticamente
- Actualización auto-refrescante (WebSockets) sin necesidad de recargar
- Favoritos para espectadores autenticados
- Visibilidad de todos los partidos simultáneos (contexto completo)

**Sponsor:**
- Dashboard de métricas de visualización
- Contador de vistas de creativa
- Análisis simple de alcance (vistas por hora)

## Web App Specific Requirements

### Arquitectura del Aplicativo

**Tipo:** Multi-Page Application (MPA) con menú de navegación estructurado

**Estructura de Navegación:**
- **Menú principal** que permite acceder a diferentes vistas
- **Vistas principales:**
  - Clasificación (standings de cada grupo)
  - Partidos y Calendario (schedule completo)
  - Equipos Inscritos (roster de equipos)
  - Estadísticas (resumen de estadísticas)
  - Bracket (fase eliminatoria, cuando aplica)
- **Disponibilidad condicional:** No todas las opciones estarán disponibles en todos los modos (ej: Bracket no existe en liguilla pura)

**Ventajas para MVP:**
- Navegación clara y predecible
- Cada vista es especializada en su contenido
- Mejor cacheabilidad con Next.js App Router

### Compatibilidad de Navegadores

**Navegadores soportados en MVP:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Enfoque:** Navegadores modernos únicamente. No soportar IE11 ni versiones antiguas.

### SEO & Descubrimiento

**Enfoque Híbrido:**
- **Prioridad media:** Permitir que torneos sean descubiertos por Google (ej: búsqueda "Torneos de fútbol Madrid")
- **Máxima difusión:** URLs compartibles en redes (WhatsApp, Instagram, etc.)
- **Implementación:**
  - Meta tags dinámicos para cada torneo (title, description, og:image)
  - Sitemap dinámico con URLs de torneos
  - No es prioridad crítica para MVP, pero preparado para crecer

### Accesibilidad

**Estándar de Referencia:** WCAG 2.1 Nivel AA (parcial)

**Incluido en MVP:**
- Navegación por teclado (Tab, Enter, Escape)
- Screen reader compatible (semantic HTML, aria labels donde aplique)
- Contraste de colores adecuado (mínimo 4.5:1)

**Excluido (Post-MVP):**
- Auditoría WCAG completa
- Transcripciones de video
- Subtítulos

### Performance & Real-Time

**Objetivos de Performance:**
- Carga inicial: <4 segundos en conexión 4G (optimización sin sacrificar funcionalidad)
- Time to Interactive (TTI): <5 segundos
- WebSockets: Refrescamiento de datos cada <5 segundos (aceptable latencia)

**Optimizaciones incluidas:**
- Code splitting por ruta (cada vista carga solo lo que necesita)
- Lazy loading de imágenes
- Compresión de assets
- CDN para servir contenido estático

### Offline & PWA

**Decisión:** No soportar PWA o funcionamiento sin conexión en MVP

**Asunción:** Todos los usuarios tienen conexión activa (escenario web realista)

**Futuro:** Evaluado en post-MVP si hay demanda

### Responsive & Mobile-First

**Prioridad:** Mobile-first en todas las decisiones de diseño

**Breakpoints:**
- Mobile: 320px - 767px (focus principal)
- Tablet: 768px - 1024px
- Desktop: 1025px+

**Enfoque:** Comenzar con diseño móvil óptimo, escalar a desktop como complemento

**Pantalla mínima soportada:** iPhone 6+ (375px)

### Browser Storage & Data

**Local Storage:**
- Guardar preferencias de usuario (ej: torneo favorito)
- **NO usar para cachear datos críticos** (siempre sincronizar con server)

**Sesión:**
- Mantener sesión de usuario vía cookies (HttpOnly + Secure)
- Logout automático después de 24 horas de inactividad

## Project Scoping

### Estrategia y Filosofía

**Tipo de Entrega:** Single Release (Lanzamiento único, completo)

**MVP Approach:** Problema-Solving MVP — Lanzamiento con todos los componentes esenciales para resolver la elasticidad operativa de torneos grassroots

**Timeline:** 3-4 meses de desarrollo intenso

**Team Size & Skills Required:**
- 1 Product Manager / Owner
- 1-2 Backend Engineers (API robusta, modalidades, lógica de desempate)
- 1-2 Frontend Engineers (Next.js, MPA, WebSockets)
- 1 DevOps/Infrastructure (servidor, base de datos cost-optimized, WebSockets)
- 1 QA/Testing (especialmente importante para lógica de modalidades)
- Optional: 1 UX Designer

### Alcance Completo del Proyecto

#### Core User Journeys Soportadas

**Incluidas (todas):**
1. Creador — Cambio inesperado de equipos (auto-regeneración)
2. Creador — Cambio de horarios último momento
3. Administrador — Actualización de resultados en vivo
4. Espectador — Seguimiento en tiempo real
5. Publicista/Sponsor — Visualización de alcance

#### Must-Have Capabilities (Críticos)

**Gestión de Torneos:**
- ✓ Creación de torneos con modalidades (Liguilla, Eliminatoria, Híbrida)
- ✓ 3 modalidades principales + 3 sub-variantes de híbrida
- ✓ Soporte para grupos variables (2 grupos, 3 grupos, 4 grupos, tamaños diferentes)
- ✓ Huecos de equipos — creación con slots vacíos, auto-completado cuando se añaden equipos
- ✓ Re-generación automática de calendarios cuando cambian equipos
- ✓ Cambio de equipos con propagación automática (calendario, partidos, clasificaciones)

**Configuración Flexible:**
- ✓ Horarios automáticos (opcionalmente generados)
- ✓ Horarios manuales (modificables en cualquier momento)
- ✓ **Componente UI completo para configuración de desempate** — Creadores pueden arrastrar/reordenar criterios de desempate (Puntos → Goles → Goles en contra → Cabeza a cabeza)
- ✓ Lógica de desempate configurable por torneo (sin redeploy)

**Clasificaciones & Brackets:**
- ✓ Cálculo automático de clasificaciones en tiempo real
- ✓ Generación dinámica de brackets según modalidad (simple, doble, N-rondas)
- ✓ Asignación de equipos a brackets (cruzada, por clasificación, custom)
- ✓ Actualización automática de brackets cuando cambian resultados

**Real-Time Updates:**
- ✓ WebSockets para actualización en tiempo real (<15 segundos)
- ✓ Cambios de equipos reflejados instantáneamente
- ✓ Cambios de horarios visibles sin recargar
- ✓ Clasificaciones y resultados actualizados automáticamente

**Dashboards:**
- ✓ **Dashboard Creador:** CRUD equipos, campos, torneos, visualización de estado actual
- ✓ **Dashboard Admin:** Ingreso de resultados en vivo, cambios de horario, permisos granulares
- ✓ **Vista Espectador:** Calendario, clasificaciones, resultados, favoritos (si autenticado), otros partidos simultáneos

**Autenticación & Autorización:**
- ✓ Sistema de login con **Keycloak**
- ✓ Métodos de autenticación: Email/Contraseña, Google OAuth, Microsoft OAuth
- ✓ Roles y permisos: Creator (acceso total), Admin (resultados + horarios), Spectator (lectura)
- ✓ Permisos granulares delegables (Creator puede asignar permisos a Admins)

**Publicidad & Monetización:**
- ✓ Sistema básico de slots de publicidad (4 slots por torneo)
- ✓ Creativas personalizadas por sponsor
- ✓ Visualización de banners durante torneos
- ✓ **Analytics básicas:** Contador de vistas, alcance por horario

**URLs & Compartición:**
- ✓ URLs personalizadas por torneo (shareable)
- ✓ Meta tags dinámicos para SEO básico (title, description, og:image)
- ✓ Fácil compartición en redes (WhatsApp, Instagram, etc.)

**Idiomas:**
- ✓ **Español e Inglés** con i18n
- ✓ Interfaz completamente traducida
- ✓ Capacidad futura de añadir idiomas sin cambios de código

**Technical Stack:**
- ✓ Frontend: Next.js (MPA structure con vistas independientes)
- ✓ Backend: API robusta (TBD stack)
- ✓ Real-time: WebSockets
- ✓ Database: TBD (cost-optimized)
- ✓ Auth: Keycloak (self-hosted o managed)
- ✓ Browser Support: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- ✓ Mobile-first responsive design (375px+)

#### Nice-to-Have (Post-Release)

- ☐ Notificaciones push (futuro en APK)
- ☐ Comentarios en vivo
- ☐ Analytics avanzado
- ☐ API pública para integraciones
- ☐ PWA / Offline mode
- ☐ APK nativa
- ☐ Fantasy / Predicciones

### Análisis de Riesgos & Mitigación

**Riesgo Técnico Alto: Arquitectura de Modalidades**
- **Riesgo:** Acoplamiento en tipos de torneos (historial de fallos anteriores)
- **Mitigación:** 
  - Diseño de datos desacoplado como PRIORIDAD #1
  - Code review especializado en arquitectura
  - Tests exhaustivos para cada modalidad
  - Validación cruzada entre modalidades

**Riesgo Técnico Medio: WebSockets & Escalabilidad**
- **Riesgo:** Conexiones simultáneas en torneos concurrentes
- **Mitigación:**
  - Message queue (Redis, RabbitMQ) para broadcasting
  - Load testing en MVP (simular 500 usuarios simultáneos)
  - Capacity planning basado en escala esperada

**Riesgo Técnico Medio: Keycloak Complexity**
- **Riesgo:** Curva de aprendizaje, deployment complexity
- **Mitigación:**
  - Usar Keycloak managed inicialmente
  - Documentación clara de OAuth flows
  - Tests de autenticación desde el inicio

**Riesgo de Mercado: Adopción de Creadores**
- **Riesgo:** Creadores no adopten si interfaz es compleja
- **Mitigación:**
  - MVP con flujos simplificados (wizard guiado)
  - Onboarding claro con ejemplos
  - Early feedback loop con 4 directores comprometidos

**Riesgo de Recursos: Scope Ambicioso**
- **Riesgo:** 3-4 meses puede ser insuficiente
- **Mitigación:**
  - Priorizar Must-Have sobre Nice-to-Have
  - Monitoreo de timeline semana a semana
  - Decisiones rápidas sobre scope si hay desviaciones

### Métricas de Éxito en Lanzamiento

**MVP debe cumplir:**
- ✓ 4-6 torneos completados en producción
- ✓ 3+ modalidades diferentes funcionando sin bugs críticos
- ✓ 300 espectadores únicos mensuales
- ✓ Cambios de equipos propagados automáticamente sin errores
- ✓ WebSockets actualizando en <15 segundos
- ✓ NPS creadores: +50
- ✓ 1 sponsor comprometido

## Functional Requirements

### Gestión de Equipos

- **FR1:** Creador puede crear equipo en library personal con nombre, localidad, imagen de escudo
- **FR2:** Library de equipos es común — otro creador puede usar equipos creados por otros, pero solo el creador original puede editar
- **FR3:** Creador puede crear categorías del mismo equipo (ej: PepitosFC Benjamín, PepitosFC Alevín)
- **FR4:** Un mismo equipo (con sus categorías) puede estar inscrito en múltiples torneos simultáneamente
- **FR5:** Creador puede importar equipos a un torneo desde library (propia o de otros)
- **FR6:** Creador puede cambiar un equipo en el torneo por otro disponible (propagación automática a calendario, partidos, clasificaciones)
- **FR7:** Creador puede marcar equipos como "no disponibles" (desactiva sin eliminar)
- **FR8:** Sistema auto-completa calendario cuando se añaden nuevos equipos a slots vacíos
- **FR9:** Sistema regenera automáticamente calendarios cuando cambian equipos

### Gestión de Campos

- **FR10:** Creador puede crear campos en library personal con nombre y localidad
- **FR11:** Library de campos es común — otro creador puede usar campos creados por otros, pero solo el creador original puede editar
- **FR12:** Creador puede importar campos a un torneo desde library (propia o de otros)

### Estados de Torneo

- **FR13:** Creador puede definir estado del torneo al crear: "En formación", "Publicado", "En Juego", "Aplazado", "Suspendido", "Finalizado"
- **FR14:** Torneo en estado "En formación" solo es visible para Creator y Admins asignados (NO público)
- **FR15:** Torneo en estado "Publicado" es visible para todos los usuarios de la aplicación
- **FR16:** Torneo en estado "En Juego" es visible para todos
- **FR17:** Creador puede cambiar estado del torneo en cualquier momento desde detalles del torneo

### Gestión de Calendarios & Horarios

- **FR18:** Creador puede optar por generación automática de horarios para los partidos
- **FR19:** Creador puede cambiar manualmente horarios de partidos individuales
- **FR20:** Creador puede cambiar campo de un partido individual
- **FR21:** Cambios de horario son visibles instantáneamente para todos los espectadores

### Lógica de Clasificaciones & Desempate

- **FR22:** Sistema calcula automáticamente clasificación en tiempo real basada en resultados
- **FR23:** Creador puede configurar componentes de desempate (arrastra/reordena) — Puntos, Goles, Goles en contra, Cabeza a cabeza
- **FR24:** Lógica de desempate es configurable por torneo (modificable sin redeploy) y se incluye en la Normativa
- **FR25:** Sistema aplica lógica de desempate automáticamente cuando hay empate en puntos
- **FR26:** Clasificación se actualiza automáticamente cuando se ingresa un resultado

### Normativa del Torneo

- **FR27:** Sistema proporciona template de normativa con parámetros dinámicos (duración partidos, precio entradas, sanciones por tarjetas, etc.)
- **FR28:** Creador completa parámetros dinámicos de normativa al crear torneo
- **FR29:** Normativa incluye configuración de desempate
- **FR30:** Creador puede visualizar normativa completa formateada
- **FR31:** Creador puede descargar normativa como PDF completo formateado con todos los parámetros completados

### Gestión de Brackets

- **FR32:** Sistema genera dinámicamente bracket según modalidad (simple, doble eliminatoria, N-rondas)
- **FR33:** En modo híbrido, ANTES de que acabe fase de grupos, brackets se visualizan sin equipos asignados
- **FR34:** En brackets visualización provisional, se muestran solo posiciones (ej: "1º Grupo A / 2º Grupo C")
- **FR35:** Creador tiene botón para asignación provisional de equipos según posiciones en tabla
- **FR36:** Asignación provisional de brackets NO es persistente — es solo visualización informativa
- **FR37:** Brackets se actualizan automáticamente con equipos reales cuando cambian resultados de fase de grupos
- **FR38:** Creador puede visualizar bracket y estado de eliminatoria en tiempo real

### Ingreso de Resultados & Actualización en Vivo

- **FR39:** Admin puede ingresar goles/resultado de un partido rápidamente
- **FR40:** Sistema valida entrada de resultados (no permite datos inválidos)
- **FR41:** Clasificación se actualiza automáticamente tras ingresar resultado
- **FR42:** Bracket se actualiza automáticamente si resultado afecta fase siguiente

### Autenticación & Autorización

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

### Dashboard Creador

- **FR54:** Creator puede acceder a dashboard con todos sus torneos creados
- **FR55:** Creator puede crear nuevo torneo desde dashboard
- **FR56:** Creator puede editar equipos, campos, y configuración general del torneo
- **FR57:** Creator puede ver estado en tiempo real de cada torneo (equipos, partidos, resultados)

### Dashboard Admin

- **FR58:** Admin puede acceder a dashboard mostrando solo torneos donde tiene permisos
- **FR59:** Admin puede ingresar resultados de partidos (goles, resultado)
- **FR60:** Admin puede cambiar horarios de partidos
- **FR61:** Admin puede ver clasificación actualizada en tiempo real
- **FR62:** Admin puede ver bracket y estado de eliminatoria

### Vista Espectador

- **FR63:** Spectator puede ver calendario completo del torneo (todos los partidos)
- **FR64:** Spectator puede ver clasificación de cada grupo en tiempo real
- **FR65:** Spectator puede ver resultados de partidos completados
- **FR66:** Spectator puede ver bracket y estado de eliminatoria
- **FR67:** Spectator puede ver estadísticas básicas
- **FR68:** Spectator puede ver otros partidos simultáneos (contexto completo del torneo)
- **FR69:** Spectator autenticado puede marcar torneo como favorito
- **FR70:** Spectator autenticado puede ver lista de torneos favoritos

### Real-Time Updates

- **FR71:** Cambios en resultados se reflejan en clasificación en todos los dispositivos (<15 segundos)
- **FR72:** Cambios de horarios se reflejan en calendario en todos los dispositivos (<15 segundos)
- **FR73:** Cambios de equipos se reflejan en calendario y clasificación en todos los dispositivos (<15 segundos)
- **FR74:** Cambios en brackets se reflejan en todos los dispositivos (<15 segundos)

### Publicidad & Monetización

- **FR75:** Creator puede crear hasta 4 slots de publicidad por torneo
- **FR76:** Sponsor puede subir creativa (imagen/banner) para su slot
- **FR77:** Sistema muestra banners de sponsors en las vistas de espectador
- **FR78:** Sistema registra y cuenta visualizaciones de cada banner
- **FR79:** Sponsor puede ver contador de visualizaciones de su creativa
- **FR80:** Sponsor puede ver análisis de visualizaciones por horario

### URLs Compartibles & Acceso

- **FR81:** Cada torneo tiene una URL única y shareable
- **FR82:** Sistema genera Código QR con URL del torneo
- **FR83:** Creator puede descargar código QR para imprimir y colocar en zonas de campo
- **FR84:** Cualquiera que escanee QR es redirigido al torneo
- **FR85:** Sistema genera meta tags dinámicos para cada torneo (og:title, og:description, og:image) para compartición en redes
- **FR86:** Sistema permite que torneos sean descubiertos vía SEO básico (title, description, sitemap)

### Navegación & Vistas

- **FR87:** Usuario puede ver menú principal con opciones contextuales
- **FR88:** Usuario puede navegar a vista "Clasificación" para ver standings de grupos
- **FR89:** Usuario puede navegar a vista "Partidos y Calendario" para ver schedule
- **FR90:** Usuario puede navegar a vista "Equipos" para ver roster inscrito
- **FR91:** Usuario puede navegar a vista "Estadísticas" para ver resumen estadístico
- **FR92:** Usuario puede navegar a vista "Bracket" (solo cuando aplica a modalidad)
- **FR93:** Menú y vistas disponibles adaptan según usuario es Creator, Admin, o Spectator

### Soporte Multi-Idioma

- **FR94:** Usuario puede cambiar idioma de interfaz entre Español e Inglés
- **FR95:** Selección de idioma persiste en sesión del usuario
- **FR96:** Todos los textos de interfaz están traducidos a Español e Inglés

### Datos & Persistencia

- **FR97:** Sistema persiste todas las historias de cambios (audit trail) — quién cambió qué, cuándo
- **FR98:** Sistema previene pérdida de datos durante desconexiones
- **FR99:** Usuario autenticado puede restaurar sesión tras desconexión sin perder contexto

## Non-Functional Requirements

### Performance

- **NFR1:** Carga inicial de página en <4 segundos en conexión 4G (con compresión gzip, lazy-loading de assets)
- **NFR2:** Time-to-Interactive (TTI) <5 segundos en 4G — usuario puede interactuar con la interfaz
- **NFR3:** Cambios de resultado deben reflejarse en clasificación en <5 segundos (via WebSocket)
- **NFR4:** Cambios de calendario deben reflejarse en todos los clientes en <5 segundos
- **NFR5:** Cambios de equipos deben reflejarse en todos los clientes en <5 segundos
- **NFR6:** Búsqueda/filtros en vistas deben responder en <500ms (client-side donde sea posible)
- **NFR7:** Sistema soporta máximo 100 usuarios simultáneos sin degradación de performance
- **NFR8:** Carga de PDF de normativa debe generarse en <2 segundos
- **NFR9:** Generación de código QR debe ser instantánea (<100ms)

### Security

- **NFR10:** Todos los datos en tránsito deben estar encriptados (HTTPS TLS 1.2+)
- **NFR11:** Contraseñas de usuarios se almacenan hasheadas en base de datos (nunca plaintext)
- **NFR12:** Datos sensibles (emails de usuario, tokens OAuth) se almacenan encriptados en reposo (MVP+1)
- **NFR13:** Admin puede ver información del Creator (nombre, email) en dashboard de gestión
- **NFR14:** Spectator NO puede ver información del Creator — solo ve nombre del torneo
- **NFR15:** Admin NO puede ver datos de otros torneos fuera de los que tiene permisos
- **NFR16:** Sistema registra audit trail de cambios: QUIÉN cambió QUÉ, CUÁNDO (resultados, horarios, equipos, permisos)
- **NFR17:** Audit trail se mantiene mínimo 30 días (posterior purga automática); dashboard de consulta en MVP+1
- **NFR18:** Cambios de resultados solo puede hacerlos Admin o Creator autenticado
- **NFR19:** Sesiones expiran tras 30 días sin actividad
- **NFR20:** HttpOnly + Secure cookies para session management (protege contra XSS)
- **NFR21:** Rate-limiting en endpoints de autenticación (máximo 5 intentos fallidos = 15 minutos lockout)

### Scalability

- **NFR22:** Arquitectura debe soportar 10x crecimiento de usuarios sin rediseño fundamental (escalabilidad horizontal posible)
- **NFR23:** WebSocket server debe escalar horizontalmente via Redis pub/sub o similar
- **NFR24:** Database debe soportar 500+ concurrent connections
- **NFR25:** Sistema diseñado para máximo 10 torneos simultáneos (arquitectura actual)
- **NFR26:** API debe soportar rate-limiting per-usuario para prevenir abuso (máximo 100 requests/minuto por usuario)

### Accessibility

- **NFR27:** Interfaz soporta navegación completa por teclado (Tab, Enter, Escape)
- **NFR28:** Todo contenido tiene labels semánticos (ARIA labels donde necesario)
- **NFR29:** Contraste de colores cumple WCAG 2.1 Level A mínimo (3:1); Level AA (4.5:1) en MVP+1
- **NFR30:** Textos redimensionables sin pérdida de funcionalidad (hasta 200%)
- **NFR31:** Screen readers pueden navegar estructura de la página correctamente

### Reliability

- **NFR32:** Sistema objetivo: 99% uptime 24/7 (máximo 3.6 horas downtime/mes) — creadores pueden usar app fuera de horas laborales, usuarios consultan datos históricos en cualquier momento
- **NFR33:** Backups automáticos de base de datos diarios (retención 30 días)
- **NFR34:** Sistema debe recuperarse automáticamente de fallos de WebSocket (reconexión automática con exponential backoff)
- **NFR35:** Pérdida de conexión temporal no borra datos no guardados (draft local en localStorage)

### Compatibility

- **NFR36:** Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ (desktop y mobile)
- **NFR37:** Responsive design funciona desde 375px (mobile) hasta 2560px (4K)
- **NFR38:** API backwards-compatible durante 2 versiones mayores (deprecación gradual)

### Notas sobre Diferimientos a MVP+1

Los siguientes requisitos de calidad se implementarán en MVP+1 (post-lanzamiento), no en el MVP:

- **Encryption at rest:** Almacenar datos sensibles encriptados en base de datos
- **Audit trail dashboard:** UI para que Creators consulten histórico de cambios por torneo
- **WCAG 2.1 Level AA:** Accesibilidad completa AA (MVP lanza con Level A)
- **Advanced security:** CSRF tokens explícitos, DDoS protection, WAF
