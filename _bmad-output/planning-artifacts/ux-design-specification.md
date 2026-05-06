---
stepsCompleted:
  - "step-01-init"
  - "step-02-discovery"
  - "step-03-core-experience"
  - "step-04-emotional-response"
  - "step-05-inspiration"
  - "step-06-design-system"
  - "step-07-defining-experience"
  - "step-08-visual-foundation"
  - "step-09-design-directions"
  - "step-10-user-journeys"
  - "step-11-component-strategy"
  - "step-12-ux-patterns"
  - "step-13-responsive-accessibility"
  - "step-14-complete"
inputDocuments:
  - "prd.md"
  - "product-brief-torneo-BMAD.md"
---

# UX Design Specification torneo-BMAD

**Author:** Nacho
**Date:** 2026-05-05

---

## Executive Summary

### Visión del Proyecto

**torneo-BMAD** es una plataforma web mobile-first para gestión y visualización de torneos de fútbol grassroots. El problema central validado con 4 directores de clubes es la **rigidez operativa**: cuando algo cambia inesperadamente (equipo que no puede participar, campo inundado, cambio de horario), los calendarios impresos, Excels y WhatsApps fragmentados generan versiones obsoletas en circulación. torneo-BMAD elimina esto siendo el único punto de verdad — el creador cambia algo una vez y todos los usuarios (admins, espectadores, equipos) lo ven en tiempo real.

El diferenciador clave es la **elasticidad operativa**: la capacidad de absorber cambios inesperados sin fricción, con calendarios que se regeneran automáticamente, resultados que actualizan clasificaciones al instante, y comunicación sin intermediarios.

### Usuarios Objetivo

| Rol | Descripción | Necesidad Principal |
|---|---|---|
| **Creador** | Director de club, organizador de liga | Gestionar el torneo completo con control total, delegar permisos, publicar y actualizar sin fricción |
| **Administrador** | Asistente designado por el creador | Actualizar resultados, cambiar horarios o sedes según nivel de permisos asignado |
| **Espectador** | Familiar, aficionado, seguidor del equipo | Ver información actualizada en tiempo real sin necesidad de instalar nada |
| **Invitado** | Usuario no registrado | Acceder a torneos públicos sin fricciones de registro |
| **Sponsor** | Negocio local patrocinador | Ver métricas de alcance de su publicidad en el torneo (flujo por definir) |

### Retos Clave de Diseño UX

1. **Complejidad oculta de modalidades:** Liguilla, eliminatoria, híbrida básica e híbrida avanzada tienen estructuras muy distintas. El creador debe poder configurarlas sin entender su complejidad técnica — el flujo de creación debe guiarlo paso a paso con formularios condicionales.

2. **Interfaz diferenciada por rol en la misma URL:** Creadores, admins y espectadores acceden al mismo torneo pero con interfaces completamente distintas según su autenticación y permisos. La transición entre vista pública y zona de administración debe ser fluida y no confusa.

3. **Tablas y brackets en mobile-first:** Clasificaciones, calendarios y brackets en pantallas de 375px son notoriamente difíciles de hacer legibles. Requieren diseño específico para mobile.

4. **Velocidad en administración de partidos en vivo:** El rol de admin de resultados opera bajo presión (partido en curso, público esperando). La UI de ingreso de resultados debe minimizar taps y tiempo de respuesta.

### Oportunidades de Diseño

1. **El "momento wow" del creador:** La primera vez que cambia un equipo y el calendario se regenera en segundos debe ser un momento visual y satisfactorio — animación, feedback claro, confianza en el sistema.

2. **URL compartible como motor de crecimiento:** La vista pública del torneo se difunde por WhatsApp e Instagram. La preview social (og:image dinámico con clasificación actual) convierte cada compartición en adquisición de nuevos usuarios.

3. **Dashboard de admin ultra-rápido:** Para ingreso de resultados en vivo — mínimo de taps para abrir partido y registrar marcador.

---

## Flujos de Usuario

### Arquitectura de Navegación Global

#### Pantalla 1: Login / Acceso

Puntos de entrada disponibles para todos los usuarios:
- Login con email y contraseña
- OAuth con Google
- OAuth con Microsoft
- **Acceso como invitado** (visible y prominente — sin credenciales)
- Enlace a formulario de registro (nuevo usuario: email, nombre identificativo, contraseña)

#### Pantalla 2: Dashboard — Listado de Torneos

| Elemento | Visibilidad |
|---|---|
| Lista de torneos públicos activos | Todos (incluido invitado) |
| Buscador (nombre, localidad, categoría, equipos) | Todos |
| Pestaña "Mis torneos" (torneos donde el usuario es creador o admin) | Solo usuarios logueados |
| Botón "Crear nuevo torneo" | Solo usuarios logueados (no invitados) |

Los torneos en estado **Planificación** solo aparecen en "Mis torneos" para los usuarios asignados a ese torneo. En el listado principal solo aparecen torneos en estado **Público**.

#### Menú Principal (acceso global, usuario logueado)

| Sección | Acceso |
|---|---|
| Dashboard (torneos) | Todos |
| Mis torneos | Logueados |
| Gestión de equipos | Logueados |
| Gestión de campos | Logueados |
| Perfil / Cuenta | Logueados |

---

### Flujo: Crear Nuevo Torneo

```
Bloque A — Información general (campos obligatorios mínimos)
  ├─ Nombre del torneo ← OBLIGATORIO
  ├─ Organizador (auto-rellenado con usuario logueado) ← OBLIGATORIO
  ├─ Categoría ← opcional
  ├─ Localidades donde se celebra ← opcional
  └─ Fecha de inicio ← opcional (puede configurarse después)

Bloque B — Estructura del torneo
  ├─ Modalidad (Liguilla | Eliminatoria | Híbrida Básica | Híbrida Avanzada)
  ├─ Número de equipos
  └─ [otros campos por definir]

Bloque C — Configuración específica de modalidad (condicional)
  ├─ Liguilla pura → sin configuración extra
  ├─ Eliminatoria pura → seeds / cabezas de serie
  ├─ Híbrida básica → nº de grupos + criterio de cruce al bracket
  └─ Híbrida avanzada → nº de grupos + múltiples brackets (ej: Oro/Plata) + criterios de clasificación

→ Torneo creado
→ Estado inicial: "Planificación"
→ Modal: "¿Generar normativa ahora o más tarde?"
→ Calendario generado con slots vacíos (Slot1, Slot2... SlotN)
→ Clasificación generada con los mismos slots
```

**Estados del torneo:**
- `Planificación` — visible solo en "Mis torneos" para usuarios asignados
- `Público` — visible en listado principal para todos los usuarios

**Publicar torneo:** El creador activa el estado Público. Si hay slots vacíos al publicar, se muestra aviso informativo no bloqueante: "Tienes X equipos sin asignar". Se pueden seguir asignando equipos post-publicación, pero los cambios no se retroaplican a partidos ya finalizados.

---

### Flujo: Asignación de Equipos (Zona de Administración del Torneo)

- Lista de slots generados (Slot1...SlotN) con estado: asignado / "Por confirmar"
- Asignar equipo a slot → equipo aparece en todos sus partidos automáticamente
- Modificar/reemplazar equipo en slot → propagación automática
- Para torneos con grupos: drag-and-drop para reordenar equipos entre grupos + opción de auto-asignar. Guardado explícito con botón. **Bloqueado** una vez el torneo está publicado o tiene partidos con resultados.
- Equipos pueden añadirse desde un **modal inline** en esta pantalla, o desde la **pantalla global de gestión de equipos** (accesible desde el menú principal)
- Los campos de juego tienen la misma lógica (gestión inline o global)

**Regla de eliminación de equipo:** Si un equipo ya tiene partidos jugados (resultado registrado en al menos 1 partido), la eliminación del equipo del torneo está **bloqueada**. El sistema muestra cuántos partidos tiene jugados y no ofrece la acción de eliminar. El creador puede marcarlo como "Retirado" para gestión manual de los partidos pendientes.

**Nombre de slot vacío:** "Por confirmar" — actúa como identificador de equipo hasta asignación real. Los partidos con slots vacíos pueden cerrarse con resultado normal; la lógica de clasificación/avance se ejecuta igual.

---

### Flujo: Gestión de Administradores (Zona de Administración del Torneo)

- Listado de admins actuales (email + nivel de permisos)
- Añadir admin por email → se agrega al array de admins del torneo
- Eliminar admin
- **Niveles de permiso configurables (checks):**
  - Nivel 1 — Solo resultados: añadir marcadores, cambiar estado del partido, lanzar eventos en vivo
  - Nivel 2 — Datos de partidos: horarios, sede/campo (incluye Nivel 1)
  - Nivel 3 — Control total: mismo nivel que creador (incluye Niveles 1 y 2)

---

### Flujo: Normativa del Torneo

Plantilla base: `docs/normativa-base.txt`

La normativa se genera combinando dos tipos de datos:

**Datos auto-rellenados desde el torneo (no requieren input adicional):**
- `{{nombre_torneo}}` — nombre del torneo
- `{{nombre_organizador}}` — nombre del organizador (creador)
- `{{lugar_torneo}}` — localidades del torneo
- `{{fecha_inicio}}` / `{{fecha_fin}}` — fechas del torneo

**Datos específicos de normativa (formulario al generar):**
- Instalaciones: `{{nombre_instalacion}}`, `{{direccion_instalacion}}`, `{{numero_campos}}`, `{{tipo_superficie}}`
- Logística: `{{minutos_anticipacion}}`, `{{telefono_contacto}}`, `{{email_contacto}}`, `{{nombre_contacto_organizador}}`
- Reglas de juego: `{{duracion_partido_total}}`, `{{mitades_partido}}`, `{{minutos_partido}}`, `{{minutos_descanso}}`, `{{modalidad_juego}}`, `{{jugadores_campo}}`, `{{max_jugadores_equipo}}`, `{{max_jugadores_partido}}`, `{{numero_sustituciones}}`
- Sanciones: `{{amarillas_suspension}}`
- Desempate final: selector (Sorteo / Partido de desempate / Penalties)
- Eliminatorias: `{{penaltis_iniciales}}`, `{{horas_reclamacion}}`

**Bloques condicionales:**
- Sección "En las fases eliminatorias" — solo visible si `torneo.modalidad !== liguilla pura`
- Bloque acumulación de tarjetas — selector: "Contarán las tarjetas" / "Sin normativa para tarjetas"
- Criterio de desempate final — selector excluyente: Sorteo / Partido de desempate / Penalties

**Resultado:** documento de texto generado, visible en la pestaña Normativa de la vista del torneo, descargable como PDF o texto plano.

---

### Vista de Detalle del Torneo

#### Navegación — Menú Inferior Fijo (siempre visible, con iconos)

| Icono | Pantalla |
|---|---|
| 📅 Partidos | Lista de partidos (pantalla inicial por defecto) |
| 🏆 Clasificación | Grupos y standings |
| 🔀 Eliminatorias | Fases eliminatorias |
| ℹ️ Info | Información general del torneo |
| 📋 Normativa | Ver y descargar el reglamento |

> **Estadísticas:** Fuera del MVP.

**Botón "Administrar torneo"** — visible solo para creador y admins asignados. Accede a la zona de administración completa del torneo.

---

#### Pantalla: Partidos

**Filtros:**
- Vista: Próximos (default) | Jugados | Todos
- Filtro por equipo — selector de equipo para ver solo sus partidos

**Ordenación:** Los partidos en estado `En juego` aparecen siempre al principio de la lista, independientemente del filtro activo.

**Tarjeta de partido** (compacta, no ocupa mucho espacio):
```
[Escudo]  Equipo A   [ _ ] - [ _ ]   Equipo B  [Escudo]
📍 Campo junto al bar   🕐 17:00   [ESTADO]
Descripción opcional del partido
```

- Marcador visible si partido finalizado; guiones si pendiente
- Estado con color:
  - `Pendiente` — gris
  - `En juego` — verde con indicador pulsante (círculo animado) + tiempo transcurrido calculado desde `hora_inicio`
  - `Finalizado` — azul
  - `Suspendido` — naranja
  - `Aplazado` — amarillo

**Botón Compartir:** visible en la cabecera de la vista pública del torneo. Copia el enlace al portapapeles en máximo 2 taps.

**Acción:** Tap en tarjeta → Vista detalle del partido

---

#### Pantalla: Detalle del Partido

**Vista pública:**
- Equipos con escudos, marcador actual (o `—` si pendiente)
- Campo, horario, descripción opcional
- Cronómetro calculado desde `hora_inicio` guardada en servidor (no requiere conexión persistente)
- Goles actualizándose en tiempo real (WebSockets)
- Estado coloreado

**Botón "Gestionar partido"** — visible solo para admins con permiso de resultados (Nivel 1+)

---

#### Pantalla: Administración del Partido

| Acción | Control |
|---|---|
| Iniciar partido | Botón → guarda `hora_inicio`, arranca cronómetro |
| Añadir gol (local) | Botón `+ Gol` equipo A |
| Añadir gol (visitante) | Botón `+ Gol` equipo B |
| Quitar gol | Botón `- Gol` (para corrección de errores) |
| Eventos adicionales | Tarjetas, expulsiones, etc. — **placeholder post-MVP** |
| Confirmar resultado | Botón con resultado explícito en el texto: "Confirmar 2-1" — sin modal adicional |
| Cambiar estado | Botones: Aplazar / Suspender |

**Regla crítica:** Al pulsar "Confirmar" el partido pasa a estado `Finalizado`. Este estado es definitivo — el partido no puede volver a editarse. El botón muestra el marcador actual en su texto para dar seguridad visual antes de confirmar. No hay modal de doble confirmación.

**Distinción visual de estado del marcador:**
- Panel de admin activo (partido en curso) → fondo dark con marcador editable
- Partido en estado `Finalizado` → resultado mostrado como dato inmutable, sin controles de edición visibles

---

#### Pantalla: Clasificación

- Grupos con standings de equipos ordenados por puntos
- Se actualiza automáticamente al cerrar un partido
- Lógica de desempate configurable por torneo (defecto: Puntos → Goles → Goles en contra → Cabeza a cabeza)

---

#### Pantalla: Eliminatorias

- Pestañas por bracket (si el torneo tiene múltiples brackets: Oro, Plata, etc.)
- Visualización del árbol eliminatorio con scroll horizontal explícito
- Tap en partido del bracket → abre Vista Detalle del Partido (mismo componente que vista principal)

---

#### Pantalla: Info General del Torneo

- Nombre, organizador, categoría, localidades, fechas
- Equipos inscritos
- Modalidad del torneo

---

### Flujo: Sponsor / Publicidad

> **Estado: Por definir**
> Se sabe que habrá un botón dentro de la vista de detalle del torneo para acceder a la gestión de publicidad. El flujo completo (compra de slots, subida de creativa, métricas de alcance) se definirá en una fase posterior.

---

## Gestión Global de Equipos y Campos

**Equipos:**
- Accesibles desde menú principal → "Gestión de equipos"
- Listado de todos los equipos disponibles en la aplicación
- Alta de equipo nuevo: nombre, escudo (subida de imagen o URL externa)
- También añadibles desde modal inline en la pantalla de asignación de equipos del torneo

**Campos de juego:**
- Accesibles desde menú principal → "Gestión de campos"
- Listado de todos los campos disponibles en la aplicación
- Alta de campo nuevo: nombre, localidad, descripción opcional
- También añadibles desde modal inline en la zona de administración del torneo

---

## Respuesta Emocional Deseada

### Emociones Objetivo por Rol

| Usuario | Emoción Principal | Momento Clave |
|---|---|---|
| **Creador** | **Control + Alivio** — "Tengo esto dominado. Por fin alguien resolvió este problema." | Primera regeneración automática del calendario |
| **Admin** | **Eficiencia + Confianza** — "Hice lo que tenía que hacer y funcionó." | Marcador actualizado al instante tras registrar resultado |
| **Espectador** | **Confianza en los datos** — "Esto está actualizado. No es el Excel del año pasado." | Primera apertura del torneo vía link compartido |

### Emociones a Evitar

- **Confusión** — el usuario no sabe qué está pasando ni qué debe hacer. Riesgo principal en el flujo de creación de torneo y en los estados de carga.
- **Desconfianza** — el usuario duda de si los datos están actualizados. Se combate con feedback visual inequívoco y actualizaciones en tiempo real.
- **Frustración operativa** — el admin bajo presión no puede completar una acción rápido. Se combate con el principio de máximo 3 taps.

### Momento de Deleite

El **momento wow** es la primera regeneración automática del calendario cuando el creador cambia un equipo. Debe ser visualmente satisfactorio — el calendario se transforma en segundos ante sus ojos. Es el instante que convierte al escéptico en defensor del producto.

---

## UX: Patrones e Inspiración

### Patrones a Adoptar

| Patrón | Referencia | Aplicación en torneo-BMAD |
|---|---|---|
| **Navegación inferior fija con iconos** | WhatsApp, Instagram | Menú de secciones del torneo (Partidos, Clasificación, Brackets, Info, Normativa) — siempre visible, sin scroll |
| **Tarjetas compactas de contenido** | Sofascore, FlashScore | Tarjetas de partido — info esencial sin ocupar espacio, tap para ampliar |
| **Badges de estado con color** | Jira, Linear | Estados de partido (Pendiente/En juego/Finalizado/Suspendido/Aplazado) — reconocibles de un vistazo |
| **Actualización en vivo sin recarga** | Sofascore, ESPN | Marcadores y clasificaciones vía WebSockets — el dato cambia en pantalla sin que el usuario haga nada |
| **Acciones de ingreso rápido** | Notion, Linear | Panel de admin de partido — botones grandes y claros para añadir/quitar goles bajo presión |
| **Estado vacío orientativo** | Notion, Slack | "Mis torneos" vacío con CTA prominente — guía al usuario sin manual |

### Patrones a Adaptar

| Patrón | Referencia | Adaptación necesaria |
|---|---|---|
| **Bracket visual interactivo** | Challonge, Battlefy | Simplificar para mobile-first — en desktop son cómodos, en 375px necesitan tabs por bracket y scroll horizontal controlado |
| **Tabla de clasificación** | Sofascore, LaLiga app | Las tablas con muchas columnas no caben en mobile — priorizar columnas clave (Pos, Equipo, PJ, Pts) y ocultar el resto bajo "ver más" |
| **Flujo de creación multi-paso** | Typeform, Shopify onboarding | Adaptar al contexto técnico de modalidades — el creador no es experto en UX, los pasos deben ser cortos y con lenguaje no técnico |

### Anti-Patrones a Evitar

- **Modales en cadena** — especialmente en la administración de partidos en vivo. Cada modal adicional bajo presión es frustración añadida.
- **Feedback solo por toast/mensaje** — si el único feedback de una acción es un mensaje que desaparece, el usuario duda. El cambio debe ser visible en el dato mismo.
- **Tablas con scroll horizontal en mobile** — para clasificaciones y brackets, priorizar columnas esenciales sobre mostrar todo a la vez.
- **Registro forzoso para ver información pública** — los espectadores que llegan por link deben ver el torneo sin barreras. El registro solo se pide para acciones que lo requieren.
- **Formularios de creación de una sola página larga** — para la creación del torneo, bloques/pasos cortos en lugar de un scroll infinito de campos.

---

## Experiencia Core

### La Acción Definitoria

La acción más visible y diferenciadora es que **los datos del torneo (goles, clasificaciones, cambios) se actualizan automáticamente para todos sin que nadie tenga que hacer nada**. Es el rasgo que ningún Excel ni cartel impreso puede replicar.

El **momento wow** que convierte al creador en usuario fiel es la primera regeneración automática del calendario — cuando cambia un equipo y ve cómo todo se reorganiza en segundos. Resuelve el dolor que más horas le ha costado en su vida.

### Plataforma

Web mobile-first, táctil como interacción principal. Sin offline. Sin PWA en MVP. Navegadores modernos (Chrome 90+, Safari 14+, Firefox 88+, Edge 90+). Pantalla mínima 375px (iPhone 6+).

### Lo que Debe Ser Sin Fricción

El **flujo de creación de torneo** es la prioridad — el creador debe poder configurar un torneo completo en 5 minutos o menos, sin manual ni soporte. Si la creación es difícil, el producto no despega.

Segundo en prioridad: el **ingreso de resultados en vivo** — el admin opera bajo presión con el partido en curso. Máximo 3 taps para registrar o corregir un marcador.

### Tono de la Experiencia

**Simple y accesible como base, con energía deportiva en los elementos visuales clave.** La app debe sentirse tan familiar como WhatsApp para alguien que nunca ha usado una herramienta de gestión deportiva. Los momentos de acción (partido en curso, gol marcado, clasificación actualizada) deben tener energía visual — no una app de oficina.

### Arquitectura de Roles

No existen roles globales en la plataforma. Todos los usuarios son iguales a nivel de sistema. Los roles se aplican únicamente dentro del contexto de un torneo concreto:
- Usuario que crea un torneo → **creador** de ese torneo
- Usuario añadido por email → **admin** de ese torneo con permisos asignados
- Cualquier otro contexto → **espectador**

"Mis torneos" muestra todos los torneos donde el usuario es creador o admin. Las tarjetas incluyen un badge indicando el rol del usuario en cada torneo.

### Principios de Experiencia

1. **Cada acción muestra su efecto con claridad** — el cambio visible en pantalla es la confirmación. Sin silencio del sistema, sin mensajes de estado innecesarios cuando el efecto visual es inequívoco. (Ej: `+Gol → marcador sube → fin`. Sin toast adicional.)

2. **El sistema hace el trabajo pesado** — clasificaciones, calendarios y propagación de cambios ocurren automáticamente. El usuario nunca calcula ni recalcula manualmente.

3. **Sin fricción para el espectador** — accede, ve lo que necesita, sin registro ni aprendizaje. La vista pública es la vitrina del producto.

4. **Velocidad operativa + recuperación rápida para el admin** — máximo 3 taps para registrar o corregir un resultado. Quitar un gol es tan fácil como añadirlo — misma petición al backend, misma lógica inversa.

5. **Simple primero, deportivo donde importa** — interfaz limpia y predecible como base; energía visual (colores, animaciones, badges de estado) concentrada en los momentos de acción en vivo.

6. **El camino al primer torneo es obvio** — el estado vacío de "Mis torneos" guía directamente a la acción de crear. Un usuario con intención de organizar un torneo nunca se pregunta qué hacer.

### Momentos Críticos de Éxito

| Momento | Usuario | Qué debe ocurrir |
|---|---|---|
| Primera regeneración de calendario | Creador | Efecto visual claro — el calendario cambia en segundos. Confianza inmediata. |
| Primer resultado en vivo | Admin | Marcador actualizado al instante en su pantalla. Sin ambigüedad. |
| Primera visita al torneo | Espectador | Ve datos actualizados sin registrarse ni aprender nada. |
| Estado vacío "Mis torneos" | Usuario nuevo | CTA prominente: "Crea tu primer torneo". Camino obvio. |

### Backlog Post-MVP

- **Micro-momento de conversión espectador → creador:** ancla en la vista pública del torneo tipo "¿Quieres organizar el tuyo?" para capturar usuarios que se inspiran viendo un torneo ajeno.
- **Métricas de alcance para sponsors:** la instrumentación (entradas, clicks, tiempos) se registra desde MVP pero la UI de visualización de métricas es post-MVP.

---

## Experiencia Definitoria

### La Interacción que Define el Producto

> **"El creador actualiza algo → todo el mundo lo ve al instante"**

La acción más crítica de diseñar bien es el flujo de cambio de equipo con propagación automática al calendario y clasificación.

### Modelo Mental del Usuario

El creador viene del mundo Excel + WhatsApp. Su modelo mental actual es:
1. Cambio el Excel
2. Reimprimo / reenvío por WhatsApp
3. Espero que todo el mundo lo vea

En torneo-BMAD ese flujo colapsa en: **cambio el equipo → ya está**. El sistema hace el resto. No hay paso 2 ni paso 3.

### Mecánica de la Experiencia Definitoria

**Inicio:** Lista de equipos del torneo → pulsar slot → opción "Reemplazar"

**Interacción:** Seleccionar o buscar el nuevo equipo de la lista de equipos disponibles en la app

**Espera:** Spinner ligero mientras el backend procesa. Sin efectos visuales elaborados — prioridad es velocidad. Solo el creador/admin ve esta pantalla.

**Confirmación:** Cambio inmediato y directo. El nuevo nombre del equipo aparece en el slot. Sin paso de aprobación.

**Resultado para espectadores:** Ven el calendario y clasificación ya actualizados al acceder. Sin notificación explícita del cambio.

### Reglas de Negocio de Cambios de Equipos

| Acción | Estado permitido | Efecto |
|---|---|---|
| **Regenerar calendario** | Solo `Planificación` | Borra y recrea todos los partidos, reinicia todas las asignaciones |
| **Asignar equipo a slot vacío** | `Planificación` + `Publicado` | Hereda el estado del slot (0 pts, 0 goles) — no retroaplica a partidos finalizados |
| **Reemplazar equipo asignado** | `Planificación` + `Publicado` | Nuevo equipo hereda todos los datos acumulados del slot hasta ese momento |

**Principio clave:** El slot es la entidad, el equipo es el nombre. Un slot vacío tiene 0 de todo. El equipo que entra hereda el estado del slot tal como está en ese momento.

### Criterios de Éxito de la Experiencia Definitoria

- El creador completa el cambio de equipo en menos de 30 segundos
- No hay ambigüedad sobre si el cambio se aplicó
- Los espectadores ven la versión actualizada en menos de 15 segundos
- Cero mensajes de error en el flujo normal

---

## Sistema de Diseño

### Decisión: Tailwind CSS + shadcn/ui muy personalizado

**Razón:** Conocido por el equipo, máximo control visual, diferenciación a través de personalización profunda — no de la librería base.

**Principio de diferenciación:** La identidad visual de torneo-BMAD no vendrá de la librería sino de la paleta, la tipografía y los componentes custom (marcador, bracket, tarjeta de partido) que ninguna librería tiene de fábrica.

### Consideración Crítica: Legibilidad en Exteriores

La aplicación se usa principalmente en exteriores con alta luminosidad. El problema no lo resuelve el modo oscuro por sí solo — lo resuelve el **contraste alto**. En pantallas bajo sol directo, el modo oscuro con fondo negro puede empeorar la legibilidad.

**Estrategia:**
- Modo claro: máximo contraste (texto `#0f172a` sobre fondo `#f8fafc`) — prioritario para exteriores
- Modo oscuro: fondo `#0f172a` (no negro puro) — evita el efecto pantalla lavada
- Colores de acento muy saturados — no pasteles ni tonos apagados
- Ambos modos disponibles desde el MVP

### Paleta de Color Base

| Rol | Valor | Razón |
|---|---|---|
| **Primario** | Azul pizarra (`#1e3a5f` dark / `#2563eb` accents) | Profesional, deportivo, neutral entre equipos |
| **Acción en vivo** | Verde eléctrico (`#22c55e`) | Partidos "En juego" — energía, vida |
| **Error / Alerta** | Rojo vivo (`#ef4444`) | Tarjetas rojas, errores — reconocible |
| **Advertencia** | Ámbar (`#f59e0b`) | Aplazados, suspendidos, tarjetas amarillas |
| **Neutros** | Slate (temperatura fría) | Diferencia de los grays genéricos de shadcn |

**Modo claro:** Fondo `#f8fafc`, texto `#0f172a`
**Modo oscuro:** Fondo `#0f172a`, texto `#f8fafc`

### Tipografía

**Fuente principal:** DM Sans — no Inter (Inter es la fuente por defecto de shadcn), no Geist (diseñado para dashboards técnicos). DM Sans tiene contraformas abiertas que la hacen más legible a 14-15px en mobile para el rango demográfico 35-60 años.

---

## Decisiones Pendientes

| # | Tema | Contexto |
|---|---|---|
| 1 | Nombre del estado inicial del torneo | Opciones barajadas: "Planificación", "En formación", "Borrador" |
| 2 | Nombre del slot vacío | Opción propuesta: "Por confirmar" — pendiente de confirmación |
| 3 | Flujo completo de sponsor/publicidad | Solo definido: botón de acceso en vista de detalle del torneo |
| 4 | Eventos adicionales en partido | Tarjetas, expulsiones, etc. — pendiente de definición, fuera de MVP |
| 5 | Campos específicos del Bloque B de creación de torneo | Pendiente de definición detallada |
| 6 | Mecanismo de onboarding de creador | Estado vacío de "Mis torneos" con CTA — diseño exacto pendiente |

---

## Fundación Visual

### Densidad e Iconografía

**Densidad:** Compacta en listas y tablas (el creador gestiona 8-16 equipos y necesita visión global). Espaciosa en acciones críticas (marcador, confirmaciones irreversibles).

**Librería de iconos:** Lucide exclusivamente. Ya integrado en shadcn. No mezclar con Phosphor ni ninguna otra librería. Si en el futuro se migra, la migración debe ser total. La regla de oro: una sola fuente de verdad de iconos.

**Estilo de iconos:** Filled (sólido). Los iconos outline son elegantes pero pierden legibilidad bajo sol directo.

### Sistema de Tokens (Tailwind + shadcn)

La identidad visual se define en `tailwind.config.ts` y CSS custom properties. Convenciones obligatorias:

- Usar variables semánticas (`text-foreground`, `bg-background`, `border-border`) — nunca hardcodear `text-slate-900` o colores de paleta directamente
- `next-themes` resuelve el tema en cliente: no usar `useTheme()` en Server Components o habrá flashes de hidratación
- `class-variance-authority` (CVA) para variantes de componentes — nunca editar el token base de shadcn directamente
- Documentar qué componentes de shadcn han sido modificados; `npx shadcn@latest add` sobreescribe sin avisar

**Tokens de espaciado y forma:**

| Token | Valor | Aplicación |
|---|---|---|
| Base spacing | 8px | Ritmo de spacing general |
| Border radius (cards, inputs) | 6px | `rounded-md` |
| Border radius (botones) | 8px | `rounded-lg` |
| Touch target crítico | 48px altura mínima | Admin partido: botones `+1 gol` / `-1 gol` |

> **Excepción crítica:** Los botones de acción en el panel de administración de partido en vivo (añadir/quitar gol) no siguen el ritmo de 8px naïvamente. Requieren 48px de altura táctil mínima — manos bajo presión, posiblemente sudadas.

### Reglas de Uso de Color

**Verde `#22c55e` — regla explícita:**
- ✅ Fondo de badge "EN VIVO" con texto `#0f172a` encima
- ✅ Indicador de estado activo (dot, borde izquierdo de card)
- ❌ Nunca como color de texto en light mode (contraste ~2.8:1, no pasa WCAG AA)
- ❌ Nunca como color de fondo de botón de acción principal

**Tabla de clasificación — legibilidad bajo sol:**
- Filas alternas: fondo `slate-200` (`#e2e8f0`) mínimo — variantes más claras desaparecen bajo luz directa
- Separadores de fila: `1px solid slate-200` como alternativa a fondo alterno

**Brackets — jerarquía de líneas conectoras:**
- Rama inactiva: `slate-300` (`#cbd5e1`)
- Rama activa / camino del clasificado: `#2563eb`
- Sin jerarquía de color, el bracket parece un diagrama de red

### Resumen de Decisiones Visuales

| Decisión | Elección | Razón |
|---|---|---|
| Tipografía | DM Sans | Contraformas abiertas, mejor para 14-15px en mobile, demográfico 35-60 años |
| Librería de iconos | Lucide (exclusiva) | Ya en shadcn, no mezclar |
| Estilo de iconos | Filled | Legibilidad bajo sol directo |
| Densidad general | Compacta en listas, espaciosa en acciones críticas | Gestión de 8-16 equipos + presión en vivo |
| Touch targets admin partido | 48px mínimo de altura | Excepción al ritmo de 8px |
| Verde `#22c55e` | Solo fondo de badge, nunca texto light mode | Contraste insuficiente como texto |
| Filas de standings | `slate-200` mínimo para alternas | Visibilidad bajo sol directo |
| Líneas de bracket | `slate-300` inactiva / `#2563eb` activa | Jerarquía visual de progresión |

---

## Dirección de Diseño

### Direcciones Exploradas

Se generaron 6 design directions en HTML (`ux-design-directions.html`) explorando combinaciones de modo, densidad y jerarquía visual:

| # | Nombre | Enfoque |
|---|---|---|
| 1 — Campo | Dark mode principal | Profesional deportivo, tarjetas de torneo, clasificación |
| 2 — Marcador | Light, hero numérico grande | El resultado como protagonista visual |
| 3 — Gestión | Light, pestañas funcionales | Herramienta de trabajo para creador/admin |
| 4 — Comunidad | Light, feed social con cards elevadas | App de comunidad, accesible para espectadores |
| 5 — Admin Partido | Dark, botones táctiles 56px | Panel de control bajo presión en vivo |
| 6 — Bracket | Light, jerarquía de conectores | Visual de competición con scroll horizontal |

### Dirección Elegida: Híbrida

No es ninguna dirección en estado puro. Combina elementos de Dir 1, 2, 4, 5 y 6 en función de la pantalla y el contexto de uso.

**Paleta de referencia:** Dir 6 (Bracket) + Dir 5 (Admin Partido) + Dir 2 (Marcador).

### Arquitectura de Pantallas

| Pantalla | Dirección base | Modo | Notas |
|---|---|---|---|
| Mis Torneos | Dir 1 (tarjeta simple) | Light base | Cards sin marcador inline — solo nombre, estado, meta |
| Detalle de torneo | Dir 2 (hero marcador) | Light base | Role-aware split en la misma URL: espectador / admin |
| Clasificación | Dir 1 (tabla) | Light base | Pantalla propia separada — pestaña del detalle de torneo |
| Lista de partidos | Dir 4 (filas limpias) | Light base | Sin iconos con fondo azul — filas minimalistas |
| Admin de partido | Dir 5 (panel) | Dark como componente aislado | Solo hasta botón Confirmar — historial en pantalla separada |
| Eliminatorias | Dir 6 | Light base | Scroll horizontal explícito, más separación entre tarjetas |
| Detalle de partido (espectador) | Dir 2 (lectura) | Light base | Pantalla de solo lectura — distinta del panel admin |
| Menú global | — | Contextual | Logout, Gestionar equipos, Gestionar campos, Idioma, Dark/light |

### Role-Aware Split en Detalle de Torneo

**Misma URL, dos modos de renderizado:**

- **Vista espectador:** Hero marcador grande → pestañas (Clasificación / Partidos / Bracket). Sin botones de acción.
- **Vista admin/creador:** Mismo hero → acceso directo al panel de Admin Partido. CTA visible desde el hero.

El cambio de vista es transparente al usuario — la URL no cambia, el rol determina el layout.

### Dark Mode como Componente, No Como Tema Global

El panel de Admin de Partido (Dir 5) tiene atmósfera dark como **identidad visual del componente**, no como cambio de tema global. El usuario que llega al panel de admin en light mode verá el panel en dark — al salir, vuelve al light mode del detalle de torneo. Sin switch automático de tema.

El usuario puede elegir dark mode global desde el **Menú global** (selección manual). En ese caso, toda la app respeta el modo elegido.

### Menú Global

Accesible desde cualquier pantalla para usuarios logueados. Contiene:

- **Logout**
- **Gestionar equipos** — cartera de equipos del usuario
- **Gestionar campos** — cartera de campos del usuario
- **Idioma** — selector de idioma
- **Modo claro/oscuro** — toggle dark/light

### Modelo de Ownership de Equipos y Campos

| Acción | Quién puede |
|---|---|
| Ver equipos/campos | Todos los usuarios logueados |
| Crear equipo/campo | Todos los usuarios logueados |
| Editar equipo/campo | Solo el creador (owner) — MVP |
| Solicitar permiso de edición | Post-MVP |

**Rationale:** El ownership por recurso evita que usuarios malintencionados modifiquen escudos u otros datos de equipos creados por terceros. En MVP solo el owner puede editar. El flujo de solicitud de permisos queda como deuda técnica post-MVP.

Un equipo/campo tiene un único owner (usuario que lo creó). Cuando un creador de torneo usa un equipo de otro usuario, lo consume en modo lectura — no puede modificarlo.

### Pantallas No Incluidas en MVP

- Ficha de equipo/jugador con historial de goles por jugador
- Solicitud de permisos de edición de equipo/campo
- Pantalla de estado vacío de primer acceso (identificada como riesgo — diseño exacto pendiente)

---

## Flujos de Usuario Detallados

*Resultado del Step 10 — User Persona Focus Group + decisiones de diseño validadas.*

### Decisiones Consolidadas del Focus Group

| Decisión | Origen | Regla |
|---|---|---|
| Nomenclatura "Brackets" | Paula (espectadora) | Renombrado a **"Eliminatorias"** en toda la UI |
| Indicador de partido en vivo | Paula (espectadora) | Círculo verde pulsante + tiempo transcurrido calculado desde `hora_inicio` |
| Botón de compartir | Paula (espectadora) | Visible en cabecera de vista pública del torneo — copia enlace en máximo 2 taps |
| Filtro por equipo | Paula (espectadora) | Selector de equipo en lista de partidos (ya contemplado) |
| Ordenación de lista de partidos | Carlos (admin) | Partidos `En juego` siempre al principio |
| Partido confirmado = inmutable | Carlos (admin) | Estado `Finalizado` bloquea edición — resultado definitivo, sin modal extra |
| Campo obligatorio en creación | Juan (creador) | Solo nombre del torneo + organizador (auto-relleno). Todo lo demás es opcional |
| Eliminación de equipo con partidos | Juan (creador) | **Bloqueada** si el equipo tiene ≥1 partido jugado. Se muestra cuántos tiene |
| Pre-publicación | Juan (creador) | **No se necesita pantalla de resumen** — aviso no bloqueante de slots vacíos es suficiente |
| Nivel de permiso L1 | Juan (creador) | El calendario del torneo es visible para todos cuando está publicado (incluso con valores 0). No hay ambigüedad |

---

### Journey 1: Crear Torneo desde Cero

**Persona:** Juan, creador (52 años, director de club)
**Objetivo:** Torneo publicado y listo para recibir resultados

```mermaid
flowchart TD
    A[Acceder a Mis Torneos] --> B[Pulsar 'Nuevo torneo']
    B --> C["Formulario mínimo\nNombre del torneo — obligatorio\nOrganizador — auto-rellenado"]
    C --> D["Configuración opcional\nFechas, categoría, localidad\nModalidad: Liguilla / Eliminatoria / Híbrida"]
    D --> E{¿Modalidad seleccionada?}
    E -->|Híbrida| F["Configuración adicional\nNº grupos + criterio de cruce al bracket"]
    E -->|Eliminatoria| G["Configuración adicional\nSeeds / cabezas de serie"]
    E -->|Liguilla| H[Sin configuración extra]
    F --> I[Torneo creado — estado Planificación]
    G --> I
    H --> I
    I --> J[Asignar equipos a slots]
    J --> K{¿Todos los slots asignados?}
    K -->|No| L["Slots vacíos = 'Por confirmar'\nPuede publicar con slots vacíos"]
    K -->|Sí| M[Generar calendario]
    L --> M
    M --> N{¿Revisar y ajustar?}
    N -->|Sí — en Planificación| O[Regenerar calendario si hay cambios]
    O --> N
    N -->|Listo| P[Publicar torneo → estado Público]
    P --> Q["Aviso informativo si hay slots vacíos\n'Tienes X equipos sin asignar' — no bloqueante"]
```

**Puntos críticos de diseño:**
- El formulario inicial es mínimo — el creador puede completar el torneo gradualmente
- La publicación con slots vacíos es posible — el aviso es informativo, no bloqueante
- La regeneración del calendario solo es posible en estado `Planificación`

---

### Journey 2: Administrar Resultado en Vivo

**Persona:** Carlos, admin de partido (38 años, coordinador de campo)
**Objetivo:** Registrar el marcador correcto en tiempo real, sin errores

```mermaid
flowchart TD
    A[Acceder al torneo] --> B["Lista de partidos\nPartidos 'En juego' al principio\nCon indicador verde pulsante + tiempo transcurrido"]
    B --> C[Tap en partido En juego]
    C --> D[Botón 'Gestionar partido' — visible para admins L1+]
    D --> E[Panel Admin Partido — atmósfera dark como componente]
    E --> F{¿Partido iniciado?}
    F -->|No| G[Pulsar 'Iniciar' → guarda hora_inicio]
    G --> H[Cronómetro activo visible en panel]
    F -->|Sí| H
    H --> I{Evento de gol}
    I --> J[Pulsar + Gol equipo A o B]
    J --> K[Marcador actualizado en tiempo real para todos — WebSockets]
    K --> L{¿Error de entrada?}
    L -->|Sí| M[Pulsar - Gol para corregir]
    M --> K
    L -->|No| N{¿Fin del partido?}
    N -->|No| I
    N -->|Sí| O["Botón 'Confirmar 2-1'\nResultado explícito en el texto del botón"]
    O --> P["Aviso inline: 'El partido finalizado no puede modificarse'"]
    P --> Q{¿Confirmar?}
    Q -->|Sí| R["Partido → estado Finalizado\nResultado definitivo — panel sin controles de edición"]
    R --> S[Clasificación actualizada automáticamente]
    Q -->|No| N
```

**Puntos críticos de diseño:**
- El resultado aparece en el propio botón de confirmar (`Confirmar 2-1`) — seguridad visual sin modal extra
- El aviso de "no se puede modificar" es inline, no modal — no interrumpe el flujo
- El estado `Finalizado` elimina visualmente los controles de edición — no hay ambigüedad sobre si el resultado es definitivo

---

### Journey 3: Ver Torneo como Espectador

**Persona:** Paula, espectadora (42 años, madre de jugador)
**Objetivo:** Ver el próximo partido de su equipo y compartir con otros padres

```mermaid
flowchart TD
    A[Recibe enlace del torneo por WhatsApp] --> B["Accede sin registro\nVista de detalle del torneo"]
    B --> C[Pestaña Partidos — vista por defecto]
    C --> D{¿Hay partidos en curso?}
    D -->|Sí| E["Partidos En juego al principio\nIndicador verde pulsante + tiempo transcurrido"]
    D -->|No| F[Lista de próximos partidos]
    E --> G{¿Quiere filtrar?}
    F --> G
    G -->|Filtrar por equipo| H["Selector de equipo\nSolo partidos de ese equipo — incluye próximos"]
    G -->|Ver Clasificación| I["Pestaña Clasificación\nStandings actualizados en tiempo real"]
    G -->|Ver Eliminatorias| J["Pestaña Eliminatorias — antes 'Brackets'\nBracket visual con scroll horizontal"]
    H --> K[Ve el próximo partido de su equipo de un vistazo]
    K --> L{¿Quiere compartir?}
    I --> L
    J --> L
    L -->|Sí| M["Botón Compartir en cabecera\nCopia enlace al portapapeles — máximo 2 taps"]
```

**Puntos críticos de diseño:**
- Ninguna pantalla requiere registro — espectador accede directamente por enlace
- El filtro por equipo es el acceso directo al "próximo partido de mi equipo" que Paula necesita
- El botón Compartir debe ser prominente en la cabecera — no enterrado en un menú

---

### Journey 4: Gestionar Baja de Equipo Publicado

**Persona:** Juan, creador (52 años)
**Objetivo:** Gestionar la ausencia de un equipo sin romper el torneo en curso

```mermaid
flowchart TD
    A["Torneo en estado Público\nPartido en curso o próximos programados"] --> B[Notificación externa: equipo no puede participar]
    B --> C[Abrir sección Equipos del torneo]
    C --> D{¿El equipo tiene partidos jugados?}
    D -->|Sí — ≥1 partido con resultado| E["Eliminación BLOQUEADA\nMostrar: 'Este equipo tiene X partidos jugados'"]
    E --> F["Opción disponible: Marcar como 'Retirado'\nGestión manual de partidos pendientes"]
    D -->|No — 0 partidos jugados| G["Confirmar eliminación del slot\nSlot vuelve a 'Por confirmar'"]
    G --> H{¿Asignar nuevo equipo?}
    H -->|Sí| I[Seleccionar equipo de la cartera o crear nuevo]
    I --> J[Propagación automática al calendario]
    H -->|No| K["Slot queda como 'Por confirmar'\nPartidos con slot vacío persisten en el calendario"]
```

**Puntos críticos de diseño:**
- La regla de bloqueo protege la integridad histórica — un equipo con resultados no puede desaparecer retroactivamente
- El sistema muestra el número de partidos jugados antes de mostrar las opciones — información antes de acción
- La opción "Retirado" es el escape valve para casos complejos sin eliminar datos históricos

---

### Journey 5: Primer Acceso — Usuario Nuevo

**Persona:** Usuario nuevo (espectador o futuro creador)
**Objetivo:** Llegar a la información que busca (o crear su primer torneo) sin fricción

```mermaid
flowchart TD
    A[Llega a la app] --> B{¿Cómo llega?}
    B -->|Enlace directo de torneo| C["Vista pública del torneo\nSin login — directo al contenido"]
    B -->|URL directa a la app| D[Pantalla de acceso]
    D --> E{¿Qué quiere hacer?}
    E -->|Ver torneos públicos| F["Acceso como invitado — botón prominente\nDashboard de torneos públicos"]
    E -->|Crear un torneo| G["Login / Registro\nEmail + contraseña u OAuth Google/Microsoft"]
    G --> H[Dashboard: Mis torneos]
    H --> I{¿Tiene torneos?}
    I -->|No| J["Estado vacío con CTA prominente\n'Crea tu primer torneo'"]
    J --> K[Journey 1: Crear torneo desde cero]
    I -->|Sí| L[Lista de torneos como creador o admin]
    F --> M[Lista de torneos públicos activos con buscador]
```

**Puntos críticos de diseño:**
- El acceso como invitado es un botón prominente — no un enlace de texto pequeño
- El estado vacío de "Mis torneos" es una pantalla de onboarding implícita — un solo CTA claro
- El usuario que llega por enlace nunca ve la pantalla de login — accede directamente al contenido

---

### Patrones de Journey Transversales

Extraídos del análisis de los 5 journeys:

| Patrón | Descripción | Pantallas afectadas |
|---|---|---|
| **Información antes de acción destructiva** | Antes de cualquier acción irreversible, mostrar el impacto (ej: "X partidos jugados" antes de intentar eliminar un equipo) | Eliminación de equipos, Confirmar resultado |
| **El estado es la confirmación** | El cambio visible en el dato mismo es el feedback — no un mensaje separado | Marcador +1 gol, Partido Finalizado, Equipo asignado |
| **En juego siempre al principio** | Partidos activos tienen prioridad visual y posicional en cualquier lista | Lista de partidos (espectador y admin) |
| **Cero fricción para espectador** | Ninguna pantalla de contenido público requiere login o registro previo | Vista de torneo, lista de partidos, clasificación, eliminatorias |
| **El camino obvio primero** | El formulario de creación empieza con el mínimo — el creador puede seguir configurando gradualmente | Creación de torneo |

---

## Estrategia de Componentes

### Decisiones Arquitectónicas

**Dark mode en `PanelAdminPartido` — identidad de marca, no tema:**
El oscuro del panel es hardcodeado con tokens fijos (`bg-zinc-950 text-white`). No usa `dark:` de Tailwind ni depende de `next-themes`. Independiente del tema global del usuario. Ningún `dark:` class en `PanelAdminPartido`. Si el usuario tiene dark mode global, el panel se ve igual — no se "doble-darkea".

**Dark mode global — regla de prevención de flash:**
El toggle dark/light del menú global afecta al resto de la app. Para prevenir hydration flash con `next-themes`: usar solo variables semánticas CSS (`text-foreground`, `bg-background`) en todos los componentes excepto `PanelAdminPartido`. Nunca hardcodear colores directos con `dark:` en componentes generales.

**WebSocket — una sola conexión por sesión (`TorneoRealtimeProvider`):**
Un Context Provider Client Component, alto en el árbol del torneo, gestiona la conexión WebSocket singleton. Hooks de consumo: `useMarcador(matchId)`, `useClasificacion(torneoId)`, `useBracketUpdate(torneoId)`. El layout del torneo puede ser Server Component — el Provider envuelve solo el área de contenido en tiempo real.

**`TarjetaPartido` — composición por slot (no herencia):**
El componente base es Server Component. Acepta children opcionales para islands Client:
- `AdminActionsSlot` — visible solo para admins con permiso
- `EstadoEnVivoSlot` — visible solo cuando `status === 'en_juego'`

**Contrato de datos para animaciones de fila:**
`ClasificacionTabla` requiere un campo `updatedAt` o `version` en cada fila de standings para el diff de animación de highlight. El backend debe incluirlo en el payload de WebSocket.

**`hora_inicio` — contrato de formato:**
UTC timestamp en milisegundos (número). No ISO string — previene bugs de timezone. El cliente calcula `elapsed = Date.now() - hora_inicio`.

**Orden de implementación (dependencias):**
```
BadgeEstado → IndicadorEnVivo → TarjetaPartido → MarcadorVivo
SlotEquipo (independiente)
PanelAdminPartido (independiente)
FiltroEquipo (independiente)
BracketEliminatoria (aislado, en paralelo con P1)
TorneoRealtimeProvider (infra, antes de componentes WebSocket)
```

---

### Catálogo de Componentes

| # | Componente | Origen | Modo React | Prioridad |
|---|---|---|---|---|
| 1 | `TarjetaPartido` | Custom (slot pattern) | Server + Client islands | P0 |
| 2 | `IndicadorEnVivo` | Custom | Client (timer) | P0 |
| 3 | `MarcadorVivo` | Custom | Client (WebSocket) | P0 |
| 4 | `PanelAdminPartido` | Custom | Server (data) + Client (controls) | P0 |
| 5 | `BadgeEstado` | shadcn `Badge` + CVA | Server | P0 |
| 6 | `ClasificacionTabla` | shadcn `Table` + custom | Client (WebSocket + diff) | P0 |
| 7 | `TarjetaTorneo` | shadcn `Card` + custom | Server | P0 |
| 8 | `SlotEquipo` | Custom | Server | P0 |
| 9 | `FiltroEquipo` | shadcn `Command` + `Popover` | Client (input) | P0 |
| 10 | `CabeceraPublicaTorneo` | Custom | Client (share) | P0 |
| 11 | `BracketEliminatoria` | Custom | Client (WebSocket + scroll) | P1 |
| 12 | `TorneoRealtimeProvider` | Custom (Context) | Client | P0 (infra) |

---

### Especificaciones de Componentes Custom

#### `TarjetaPartido`
**Propósito:** Mostrar un partido en cualquier lista y como nodo en el bracket.
**Anatomía:**
```
[Escudo A]  Nombre A   [M] - [M]   Nombre B  [Escudo B]
📍 Campo        🕐 17:00        [BadgeEstado]
```
**Slots children:** `AdminActionsSlot?` (Client) + `EstadoEnVivoSlot?` (Client)
**Regla:** Marcador muestra `—` si pendiente, número si tiene resultado.

#### `IndicadorEnVivo`
**Propósito:** Señalar inequívocamente que un partido está ocurriendo ahora.
**Anatomía:** `● En vivo  45'` — círculo `#22c55e` con animación `pulse` + tiempo transcurrido.
**Contrato:** Recibe `hora_inicio` como UTC ms. Calcula `elapsed = Date.now() - hora_inicio` en cliente.
**Fondo:** `#22c55e`, texto: `#0f172a` (regla de contraste).

#### `MarcadorVivo`
**Propósito:** Hero visual del detalle de un partido.
**Anatomía:**
```
[IndicadorEnVivo si en juego]
[Escudo A]    3  —  1    [Escudo B]
  Equipo A              Equipo B
📍 Campo   🕐 17:00
```
**Estado `Finalizado`:** Sin animaciones, resultado estático inmutable.

#### `PanelAdminPartido`
**Propósito:** Panel de control de partido en curso. Atmósfera dark como identidad de marca.
**Anatomía:**
```
[← Volver al partido]          ← escape siempre visible
[dark bg: bg-zinc-950]
  REAL FC  [3]  —  [1]  ATLETICO
  [− Gol]  REAL FC   [+ Gol]
  [− Gol]  ATLETICO  [+ Gol]
  [ Iniciar / Aplazar / Suspender ]
  ⚠ El partido finalizado no puede modificarse
  [ Confirmar 3-1 ]
```
**Touch targets:** Botones `±Gol`: 48px mínimo (56px recomendado).
**Colores:** Hardcodeados — no `dark:` Tailwind. Independiente de `next-themes`.
**Post-confirmación:** Panel sin controles de edición — solo resultado inmutable visible.

#### `BadgeEstado`
| Estado | Fondo | Texto | Animación |
|---|---|---|---|
| Pendiente | `slate-200` | `slate-600` | — |
| En juego | `#22c55e` | `#0f172a` | pulse |
| Finalizado | `#2563eb` | `white` | — |
| Suspendido | `#f59e0b` | `#0f172a` | — |
| Aplazado | `#f59e0b` (op. 70%) | `#0f172a` | — |

**Implementación:** CVA sobre shadcn `Badge`, variante por estado.

#### `ClasificacionTabla`
**Columnas prioritarias (siempre visibles):** Pos — Equipo — PJ — Pts
**Columnas secundarias (ocultas <640px):** G — E — P — GF — GC — DG
**Filas alternas:** `slate-200` mínimo.
**Animación highlight:** Requiere campo `updatedAt`/`version` en datos para diff.

#### `FiltroEquipo` *(nuevo)*
**Propósito:** Selector de equipo siempre visible para filtrar vistas.
**Implementación:** shadcn `Command` + `Popover` (patrón combobox).
**Contexto dashboard:** lista todos los equipos de la aplicación.
**Contexto detalle de torneo:** lista solo los equipos inscritos en ese torneo.
**Estado activo:** muestra nombre del equipo seleccionado + X para limpiar filtro.

#### `CabeceraPublicaTorneo` *(nuevo)*
**Propósito:** Cabecera de la vista pública del torneo. Punto de primer impacto y compartir.
**Iconos de compartir (Opción A — Web Share API):**
- `Share2` (Lucide) → `navigator.share()` en móvil → sheet nativo del sistema (WhatsApp, Telegram, etc.)
- `Copy` (Lucide) → `navigator.clipboard.writeText()` en desktop → icono cambia a `Check` 2 segundos como feedback
- Fallback: si `navigator.share` no disponible, solo muestra `Copy`
**Regla de iconos:** Sin excepción — solo Lucide.

#### `BracketEliminatoria`
**Conectores:** `slate-300` inactivo / `#2563eb` rama activa (clasificado).
**Scroll:** horizontal explícito con indicador de más contenido.
**Variantes:** bracket único / múltiples brackets con tabs (Oro / Plata).

#### `TorneoRealtimeProvider`
**Propósito:** Singleton de conexión WebSocket para todo el contexto del torneo.
**Posición en árbol:** Client Component que envuelve el área de contenido del torneo (no el layout/nav shell).
**Hooks expuestos:** `useMarcador(matchId)`, `useClasificacion(torneoId)`, `useBracketUpdate(torneoId)`, `usePartidoStatus(matchId)`.

---

## Patrones de Consistencia UX

### Jerarquía de Botones

| Nivel | Cuándo | Aspecto |
|---|---|---|
| **Primario** | Una sola acción principal por pantalla | Fondo `#2563eb`, texto blanco, `rounded-lg` 8px |
| **Secundario** | Acción alternativa relevante | Borde `#2563eb`, fondo transparente, texto `#2563eb` |
| **Destructivo** | Acción irreversible (confirmar resultado, eliminar) | Fondo `#ef4444` o borde rojo según gravedad |
| **Ghost** | Acciones de bajo peso (cancelar, volver) | Sin borde, texto `slate-600` |
| **Icono** | Acciones compactas (compartir, copiar) | Solo icono Lucide, touch target 44px |

**Excepción `PanelAdminPartido`:** Botones `±Gol` son variante especial — 48-56px de altura, tipografía más grande. No siguen el ritmo general.

**Botón con estado en texto:** El botón "Confirmar" del panel admin incluye el resultado en su texto (`Confirmar 2-1`). Único botón en toda la app con dato dinámico en el label.

---

### Patrones de Feedback

**Principio rector: el estado es la confirmación.** El cambio visible en el dato mismo es el feedback principal — no un toast que desaparece.

| Situación | Feedback |
|---|---|
| `+Gol` pulsado | Flash visual 200ms en el botón (o vibración táctil) → marcador sube. El botón da señal de "recibido" antes de que el servidor responda. |
| Partido confirmado | Panel sin controles + `BadgeEstado` → Finalizado |
| Equipo asignado a slot | El nombre aparece en el slot |
| Torneo publicado | Badge cambia de `Planificación` a `Público` |
| Acción de bajo peso completada | Toast (shadcn `Sonner`) — solo si no hay efecto visual directo |
| Error de red / fallo de mutación | Toast de error + rollback del estado local (rollback del optimistic update) |
| Acción de clipboard | Icono `Copy` → `Check` durante 2 segundos |
| Aviso no bloqueante | Texto inline bajo la acción — nunca modal |

**Contrato de mutación (crítico):** Las mutaciones de gol usan **optimistic update**:
- `onMutate` → actualiza cache local inmediatamente (marcador sube sin esperar servidor)
- `onError` → rollback del cache + toast de error (único caso donde se muestra toast en esta acción)
- `onSuccess` → no-op (el estado local ya es correcto)

**Inmutabilidad post-confirmación:** El estado `Finalizado` es irreversible. Ningún rol (ni L3, ni creador) puede modificar un partido en estado Finalizado. No existe flujo de corrección post-confirmación.

**Anti-patrón explícito:** Modal de confirmación en flujos en tiempo real (admin de partido bajo presión).

---

### Patrones de Formulario

**Creación de torneo — formulario progresivo:**
- Solo nombre y organizador son obligatorios en el paso inicial
- El resto se configura gradualmente — no hay scroll infinito
- Campos condicionales aparecen cuando la modalidad seleccionada los requiere
- Errores de validación: inline bajo el campo, nunca al enviar el formulario completo

**Estados de validación de input:**
- Neutral (no tocado): borde `border-border`
- Con foco: borde `#2563eb`
- Error: borde `#ef4444` + mensaje inline
- Éxito: sin indicador especial — el silencio positivo es suficiente

---

### Patrones de Navegación

**Navegación inferior fija (detalle de torneo):**
- Siempre visible, no desaparece con scroll
- 5 pestañas: Partidos | Clasificación | Eliminatorias | Info | Normativa
- La pestaña activa: icono filled + texto + indicador visual
- Tap en pestaña activa: scroll to top de esa sección
- **iOS Safari:** `padding-bottom: max(env(safe-area-inset-bottom), 0.5rem)` — obligatorio para no quedar oculto bajo el home indicator en iPhone X+

**Menú global:** Sheet lateral (shadcn `Sheet`). Accesible desde cualquier pantalla para usuarios logueados.

**Navegación de vuelta:**
- `← Volver` siempre disponible en vistas de detalle anidadas
- `PanelAdminPartido`: botón `← Volver al partido` en la parte superior, siempre visible y no ocultable por scroll

**Deep link:** La URL del torneo funciona sin autenticación para la vista pública — el espectador nunca ve pantalla de login si llega por enlace.

---

### Patrones de Estado Vacío y Carga

**Carga (skeleton):** Mismo layout visual que el contenido real — no spinner genérico centrado.
- `TarjetaPartido` list: skeleton de 3 filas
- `ClasificacionTabla`: skeleton de tabla con filas pulsantes
- `MarcadorVivo`: skeleton del hero

**Estado vacío:**

| Pantalla | Mensaje | Acción |
|---|---|---|
| Mis Torneos (sin torneos) | "Todavía no tienes torneos" | CTA "Crea tu primer torneo" |
| Lista de partidos (sin partidos) | "No hay partidos programados todavía" | Sin acción |
| Clasificación (sin resultados) | Tabla con equipos y valores en 0 + subtexto "El torneo comienza el [fecha]" si la fecha está definida | Sin acción |
| Equipos en torneo (sin asignar) | Slots "Por confirmar" visibles | Botón "Asignar" en cada slot |

**Regla:** Nunca una pantalla en blanco. Siempre texto explicativo y, cuando procede, una acción siguiente obvia.

---

### Patrones de Acción Destructiva o Irreversible

**Principio:** Información antes de acción, no después.

| Acción | Patrón |
|---|---|
| Confirmar resultado de partido | Resultado visible en el texto del botón. Aviso inline antes del botón. Sin modal. Estado `Finalizado` es **inmutable para siempre** — ningún rol puede revertirlo. |
| Publicar torneo | Aviso informativo de slots vacíos (si los hay) al activar. No bloqueante. |
| Eliminar equipo del torneo | Si tiene partidos jugados: acción bloqueada, mensaje con conteo. Si no: confirmación inline sin modal. |
| Eliminar admin | Confirmación inline — botón secundario de cancelar al lado. Sin modal. |

**Regla de modales:** Solo para acciones que requieren entrada de datos adicional (no para confirmaciones). Reduce interrupciones en flujos de administración en vivo.

---

### Patrones de Tiempo Real

**Indicador WifiOff (reconexión perdida):**
- Muestra icono `WifiOff` (Lucide) si `WebSocket.readyState !== OPEN` durante **>15 segundos continuos**
- Si `estado === partido_en_curso`: umbral reducido a **8 segundos**
- Reintentos: backoff exponencial, máximo 5 intentos / 2 minutos
- El indicador no bloquea la UI — el admin puede seguir intentando acciones

**Actualizaciones automáticas:**
- `MarcadorVivo`: el marcador cambia directamente — sin animación de "número que vuela"
- `ClasificacionTabla`: la fila actualizada tiene highlight de 1.5s (color `#2563eb` con baja opacidad → fade out). Requiere campo `updatedAt` o `version` en el payload de WebSocket para identificar filas cambiadas.
- `BracketEliminatoria`: conector activo (`#2563eb`) aparece cuando se registra el clasificado

---

### Patrones de Filtrado y Búsqueda

**`FiltroEquipo` (combobox — siempre visible):**
- Input de texto filtra opciones en tiempo real sin debounce (lista ≤16 equipos en torneos típicos)
- Estado activo: nombre del equipo seleccionado + X para limpiar
- Sin selección: placeholder "Todos los equipos"
- En detalle de torneo: lista equipos inscritos en ese torneo
- En dashboard: lista todos los equipos de la aplicación

**Búsqueda en dashboard (texto libre):**
- Debounce 300ms antes de filtrar
- Sin botón "Buscar" — filtra mientras el usuario escribe

---

## Responsive Design y Accesibilidad

### Estrategia Responsive

**Mobile-first a 375px** — el diseño se define en 375px y escala hacia arriba.

**Texto base mobile: 17px** (DM Sans). El uso en exteriores con luz solar directa y el demográfico 35-60 años requieren 17px mínimo en mobile — 15px se vuelve ruido tipográfico a 50cm de distancia bajo refracción solar.

| Breakpoint | Rango | Tailwind prefix | Cambios clave |
|---|---|---|---|
| Mobile base | 375px–639px | (sin prefix) | Nav inferior fija, 1 columna, tablas con columnas prioritarias |
| sm | 640px+ | `sm:` | Columnas secundarias en `ClasificacionTabla` |
| md | 768px+ | `md:` | Formularios 2 columnas, bracket sin scroll en torneos pequeños |
| lg | 1024px+ | `lg:` | Sidebar nav, todas las columnas en tabla, bracket completo visible |
| xl | 1280px+ | `xl:` | Uso mínimo |

**Anchura máxima de contenido:** `max-w-screen-lg` (1024px) centrado. Sin estirar en ultra-wide.

**Convención crítica de overflow:** `ClasificacionTabla` y `BracketEliminatoria` usan `w-full overflow-x-auto` **sin `max-width` propio**. El contenedor limita el layout general — las vistas de datos anchos rompen ese límite intencionalmente. Nunca añadir `max-w` al wrapper de estos componentes: genera scroll anidado.

---

#### Mobile (375–639px)
- Navegación inferior fija con 5 tabs + `padding-bottom: max(env(safe-area-inset-bottom), 0.5rem)`
- `TarjetaPartido`: ancho completo
- `ClasificacionTabla`: solo Pos, Equipo, PJ, Pts
- `BracketEliminatoria`: scroll horizontal, tab por bracket
- `PanelAdminPartido`: botones `±Gol` ancho completo, 48-56px altura
- Formularios: un campo por fila

#### Desktop (1024px+)
- Componente `<Nav>` único con `variant="sidebar"` — misma fuente de verdad de links activos que la variante mobile (`variant="bottom"`). No dos componentes separados.
- `ClasificacionTabla`: todas las columnas visibles
- `BracketEliminatoria`: árbol completo visible en torneos ≤16 equipos sin scroll
- Menú global: sidebar permanente en lugar de Sheet

---

### Estrategia de Accesibilidad

**Nivel objetivo: WCAG 2.1 AA**

#### Contraste de Color

| Contexto | Regla |
|---|---|
| Texto normal | Mínimo 4.5:1 sobre su fondo |
| Texto grande (≥18px o ≥14px bold) | Mínimo 3:1 |
| Verde `#22c55e` en light mode | Solo como fondo de badge. Nunca como texto (contraste ~2.8:1) |
| Panel admin dark | `text-white` sobre `bg-zinc-950` ≈ 19:1 ✅ |

**Consideración outdoor:** El fondo `#f8fafc` bajo luz solar directa actúa como espejo. El alto contraste de texto es necesario pero no suficiente — el contraste de luminosidad del fondo también importa. Si en iteraciones futuras el feedback de campo confirma deslumbramiento, explorar un fondo off-white con más warmth como primer ajuste.

#### Touch Targets
- Mínimo general: **44×44px**
- `PanelAdminPartido` botones críticos (`±Gol`, Confirmar): **48–56px** altura
- Iconos de acción en cabecera: área de tap 44×44px aunque el icono visual sea más pequeño

#### Teclado y Navegación
- Toda la app navegable con teclado (Tab, Enter, Escape, flechas en selectores)
- Focus siempre visible: `outline: 2px solid #2563eb` — nunca `outline: none` sin reemplazo
- Skip link "Saltar al contenido principal" oculto hasta recibir foco
- Modales y sheets: focus trap mientras abiertos, devuelven foco al elemento origen al cerrarse

#### Semántica HTML
- `<nav>` para navegación inferior y menú global
- `<main>` para contenido principal de cada página
- `<table>` con `<thead>`, `<tbody>`, `<th scope="col/row">` en `ClasificacionTabla`
- `<button>` para todas las acciones — nunca `<div onClick>`
- `<h1>` único por página

#### ARIA — Contratos de Implementación

```
BadgeEstado "En juego":
  aria-label="Partido en curso"
  — el color no es suficiente para lectores de pantalla

IndicadorEnVivo:
  <span aria-hidden="true">{minutos}'</span>
  <span className="sr-only" aria-live="polite" aria-atomic="true">
    {/* Solo actualiza cada 5 minutos */}
    {minutosRedondeados > prevMinutos ? `Minuto ${minutosRedondeados}` : ''}
  </span>
  — NO actualizar el nodo aria-live cada segundo: lector anuncia sin parar

ClasificacionTabla:
  — Filas individuales: SIN aria-live
  — Solo el contenedor de resumen:
    <div aria-live="polite" aria-atomic="true" aria-relevant="text">
      {`${equipoLider} lidera con ${puntosLider} pts`}
    </div>
  — Debounce de actualizaciones al DOM anotado: 1500ms
  — aria-busy="true" durante carga inicial de tabla

PanelAdminPartido botones ±Gol:
  aria-label="Añadir gol a [nombre equipo]" / "Quitar gol a [nombre equipo]"

BracketEliminatoria scroll container:
  role="region"
  aria-label="Fase eliminatoria — [nombre bracket]"
  tabIndex={0}  ← obligatorio para keyboard nav
  — Sin tabIndex={0}: keyboard nav AC falla en Playwright
```

#### Reducción de Movimiento

```css
@media (prefers-reduced-motion: reduce) {
  .animate-pulse { animation: none; }
  .row-highlight { transition: none; }
}
```

---

### Testing Requerido

**Dispositivos de referencia:**
- iPhone SE (375×667) — pantalla más pequeña soportada
- iPhone X/14 (390×844) — safe-area-inset-bottom crítico
- Pixel 7 (412×915) — Android referencia
- iPad (768×1024) — tablet referencia

**Navegadores (por orden de prioridad):**
1. Safari 14+ (crítico — mayoría de usuarios móviles en España)
2. Chrome 90+
3. Firefox 88+
4. Edge 90+

**Playwright — contratos obligatorios:**

| Test | Descripción |
|---|---|
| AC-NAV-02 | Viewport 375×812 — bottom nav no oculta contenido bajo home indicator |
| AC-WCAG-01 | axe-core en todas las rutas públicas — cero violaciones WCAG AA |
| AC-KB-01 | Flujo completo de creación de torneo navegable por teclado |
| AC-KB-02 | Flujo de admin de partido (±Gol, Confirmar) navegable por teclado |
| AC-WS-01 | WifiOff indicator aparece tras 15s sin conexión |
| AC-WS-03 | WifiOff indicator aparece tras 8s si `estado === partido_en_curso` |

**Nota:** axe-core captura ~30-40% de issues WCAG. Los tests de teclado deben estar en CI desde el sprint 1 — si no, se convierten en deuda técnica muerta.
