---
stepsCompleted: ["step-01-document-discovery", "step-02-prd-analysis", "step-03-epic-coverage-validation"]
---

# Implementation Readiness Assessment Report

**Date:** 2026-05-05
**Project:** torneo-BMAD

## Document Inventory

**Inventario Completo:**
- ✅ prd.md - Documento PRD principal
- ✅ architecture.md - Documento de arquitectura
- ✅ epics.md - Documento de épicas
- ⚠️ UX Design - No encontrado (pendiente)

---

## PRD Analysis

### Functional Requirements Extracted

**FR1-9: Gestión de Equipos**
- FR1: Creador puede crear equipo en library personal con nombre, localidad, imagen de escudo
- FR2: Library de equipos es común — otro creador puede usar equipos creados por otros, pero solo el creador original puede editar
- FR3: Creador puede crear categorías del mismo equipo (ej: PepitosFC Benjamín, PepitosFC Alevín)
- FR4: Un mismo equipo (con sus categorías) puede estar inscrito en múltiples torneos simultáneamente
- FR5: Creador puede importar equipos a un torneo desde library (propia o de otros)
- FR6: Creador puede cambiar un equipo en el torneo por otro disponible (propagación automática a calendario, partidos, clasificaciones)
- FR7: Creador puede marcar equipos como "no disponibles" (desactiva sin eliminar)
- FR8: Sistema auto-completa calendario cuando se añaden nuevos equipos a slots vacíos
- FR9: Sistema regenera automáticamente calendarios cuando cambian equipos

**FR10-12: Gestión de Campos**
- FR10: Creador puede crear campos en library personal con nombre y localidad
- FR11: Library de campos es común — otro creador puede usar campos creados por otros, pero solo el creador original puede editar
- FR12: Creador puede importar campos a un torneo desde library (propia o de otros)

**FR13-17: Estados de Torneo**
- FR13: Creador puede definir estado del torneo al crear: "En formación", "Publicado", "En Juego", "Aplazado", "Suspendido", "Finalizado"
- FR14: Torneo en estado "En formación" solo es visible para Creator y Admins asignados (NO público)
- FR15: Torneo en estado "Publicado" es visible para todos los usuarios de la aplicación
- FR16: Torneo en estado "En Juego" es visible para todos
- FR17: Creador puede cambiar estado del torneo en cualquier momento desde detalles del torneo

**FR18-21: Gestión de Calendarios & Horarios**
- FR18: Creador puede optar por generación automática de horarios para los partidos
- FR19: Creador puede cambiar manualmente horarios de partidos individuales
- FR20: Creador puede cambiar campo de un partido individual
- FR21: Cambios de horario son visibles instantáneamente para todos los espectadores

**FR22-26: Lógica de Clasificaciones & Desempate**
- FR22: Sistema calcula automáticamente clasificación en tiempo real basada en resultados
- FR23: Creador puede configurar componentes de desempate (arrastra/reordena) — Puntos, Goles, Goles en contra, Cabeza a cabeza
- FR24: Lógica de desempate es configurable por torneo (modificable sin redeploy) y se incluye en la Normativa
- FR25: Sistema aplica lógica de desempate automáticamente cuando hay empate en puntos
- FR26: Clasificación se actualiza automáticamente cuando se ingresa un resultado

**FR27-31: Normativa del Torneo**
- FR27: Sistema proporciona template de normativa con parámetros dinámicos (duración partidos, precio entradas, sanciones por tarjetas, etc.)
- FR28: Creador completa parámetros dinámicos de normativa al crear torneo
- FR29: Normativa incluye configuración de desempate
- FR30: Creador puede visualizar normativa completa formateada
- FR31: Creador puede descargar normativa como PDF completo formateado con todos los parámetros completados

**FR32-38: Gestión de Brackets**
- FR32: Sistema genera dinámicamente bracket según modalidad (simple, doble eliminatoria, N-rondas)
- FR33: En modo híbrido, ANTES de que acabe fase de grupos, brackets se visualizan sin equipos asignados
- FR34: En brackets visualización provisional, se muestran solo posiciones (ej: "1º Grupo A / 2º Grupo C")
- FR35: Creador tiene botón para asignación provisional de equipos según posiciones en tabla
- FR36: Asignación provisional de brackets NO es persistente — es solo visualización informativa
- FR37: Brackets se actualizan automáticamente con equipos reales cuando cambian resultados de fase de grupos
- FR38: Creador puede visualizar bracket y estado de eliminatoria en tiempo real

**FR39-42: Ingreso de Resultados & Actualización en Vivo**
- FR39: Admin puede ingresar goles/resultado de un partido rápidamente
- FR40: Sistema valida entrada de resultados (no permite datos inválidos)
- FR41: Clasificación se actualiza automáticamente tras ingresar resultado
- FR42: Bracket se actualiza automáticamente si resultado afecta fase siguiente

**FR43-53: Autenticación & Autorización**
- FR43: Usuario puede registrarse con Keycloak (Email/Password, Google OAuth, Microsoft OAuth)
- FR44: Usuario puede hacer login con su cuenta Keycloak
- FR45: Usuario puede hacer logout
- FR46: Rol Creator se asigna automáticamente al usuario loguado que crea un nuevo torneo
- FR47: Creator puede acceder a sección "Gestión de Admins"
- FR48: Creator puede añadir administradores ingresando su email
- FR49: Creator visualiza tabla de Admins con checkboxes para cada permiso
- FR50: Creator puede marcar/desmarcar permisos granulares por Admin
- FR51: Creator puede eliminar Admins de la lista
- FR52: Admin solo ve opciones permitidas según permisos asignados
- FR53: Spectator solo tiene acceso lectura (ver calendario, clasificación, resultados)

**FR54-62: Dashboards**
- FR54: Creator puede acceder a dashboard con todos sus torneos creados
- FR55: Creator puede crear nuevo torneo desde dashboard
- FR56: Creator puede editar equipos, campos, y configuración general del torneo
- FR57: Creator puede ver estado en tiempo real de cada torneo
- FR58: Admin puede acceder a dashboard mostrando solo torneos donde tiene permisos
- FR59: Admin puede ingresar resultados de partidos
- FR60: Admin puede cambiar horarios de partidos
- FR61: Admin puede ver clasificación actualizada en tiempo real
- FR62: Admin puede ver bracket y estado de eliminatoria

**FR63-70: Vista Espectador**
- FR63: Spectator puede ver calendario completo del torneo
- FR64: Spectator puede ver clasificación de cada grupo en tiempo real
- FR65: Spectator puede ver resultados de partidos completados
- FR66: Spectator puede ver bracket y estado de eliminatoria
- FR67: Spectator puede ver estadísticas básicas
- FR68: Spectator puede ver otros partidos simultáneos
- FR69: Spectator autenticado puede marcar torneo como favorito
- FR70: Spectator autenticado puede ver lista de torneos favoritos

**FR71-74: Real-Time Updates**
- FR71: Cambios en resultados se reflejan en clasificación en todos los dispositivos (<15 segundos)
- FR72: Cambios de horarios se reflejan en calendario en todos los dispositivos (<15 segundos)
- FR73: Cambios de equipos se reflejan en calendario y clasificación en todos los dispositivos (<15 segundos)
- FR74: Cambios en brackets se reflejan en todos los dispositivos (<15 segundos)

**FR75-80: Publicidad & Monetización**
- FR75: Creator puede crear hasta 4 slots de publicidad por torneo
- FR76: Sponsor puede subir creativa (imagen/banner) para su slot
- FR77: Sistema muestra banners de sponsors en las vistas de espectador
- FR78: Sistema registra y cuenta visualizaciones de cada banner
- FR79: Sponsor puede ver contador de visualizaciones de su creativa
- FR80: Sponsor puede ver análisis de visualizaciones por horario

**FR81-86: URLs Compartibles & Acceso**
- FR81: Cada torneo tiene una URL única y shareable
- FR82: Sistema genera Código QR con URL del torneo
- FR83: Creator puede descargar código QR para imprimir y colocar en zonas de campo
- FR84: Cualquiera que escanee QR es redirigido al torneo
- FR85: Sistema genera meta tags dinámicos para cada torneo (og:title, og:description, og:image)
- FR86: Sistema permite que torneos sean descubiertos vía SEO básico

**FR87-99: Navegación, Multi-idioma & Datos**
- FR87: Usuario puede ver menú principal con opciones contextuales
- FR88-92: Navegación a vistas (Clasificación, Partidos, Equipos, Estadísticas, Bracket)
- FR93: Menú y vistas disponibles adaptan según rol (Creator, Admin, Spectator)
- FR94: Usuario puede cambiar idioma entre Español e Inglés
- FR95: Selección de idioma persiste en sesión del usuario
- FR96: Todos los textos de interfaz están traducidos
- FR97: Sistema persiste audit trail completo
- FR98: Sistema previene pérdida de datos durante desconexiones
- FR99: Usuario autenticado puede restaurar sesión tras desconexión

**Total Functional Requirements: 99 FRs**

---

### Non-Functional Requirements Extracted

**NFR1-9: Performance**
- NFR1: Carga inicial <4 segundos en conexión 4G (gzip, lazy-loading)
- NFR2: Time-to-Interactive (TTI) <5 segundos en 4G
- NFR3: Cambios de resultado en clasificación <5 segundos (WebSocket)
- NFR4: Cambios de calendario en todos los clientes <5 segundos
- NFR5: Cambios de equipos en todos los clientes <5 segundos
- NFR6: Búsqueda/filtros responden en <500ms
- NFR7: Sistema soporta máximo 100 usuarios simultáneos sin degradación
- NFR8: Carga de PDF de normativa <2 segundos
- NFR9: Generación de código QR <100ms

**NFR10-21: Security**
- NFR10: Todos los datos en tránsito encriptados (HTTPS TLS 1.2+)
- NFR11: Contraseñas hasheadas en base de datos
- NFR12: Datos sensibles encriptados en reposo (MVP+1)
- NFR13: Admin ve información del Creator
- NFR14: Spectator NO ve información del Creator
- NFR15: Admin NO ve datos de otros torneos fuera de permisos
- NFR16: Audit trail registra QUIÉN, QUÉ, CUÁNDO
- NFR17: Audit trail retenido mínimo 30 días
- NFR18: Cambios de resultados solo por Admin/Creator autenticado
- NFR19: Sesiones expiran tras 30 días sin actividad
- NFR20: HttpOnly + Secure cookies
- NFR21: Rate-limiting autenticación (5 intentos = 15 min lockout)

**NFR22-26: Scalability**
- NFR22: Arquitectura soporta 10x crecimiento sin rediseño
- NFR23: WebSocket server escala vía Redis pub/sub
- NFR24: Database soporta 500+ conexiones simultáneas
- NFR25: Sistema diseñado para máximo 10 torneos simultáneos
- NFR26: API rate-limiting (100 requests/minuto por usuario)

**NFR27-31: Accessibility**
- NFR27: Navegación completa por teclado (Tab, Enter, Escape)
- NFR28: Todo contenido con labels semánticos (ARIA)
- NFR29: Contraste WCAG 2.1 Level A (3:1); Level AA en MVP+1
- NFR30: Textos redimensionables hasta 200% sin pérdida
- NFR31: Screen readers navegables correctamente

**NFR32-35: Reliability**
- NFR32: 99% uptime objetivo (máximo 3.6h downtime/mes)
- NFR33: Backups automáticos diarios (retención 30 días)
- NFR34: Recuperación automática de fallos WebSocket
- NFR35: Desconexión temporal no borra datos (draft local)

**NFR36-38: Compatibility**
- NFR36: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- NFR37: Responsive 375px a 2560px
- NFR38: API backwards-compatible 2 versiones mayores

**Total Non-Functional Requirements: 38 NFRs**

---

### PRD Completeness Assessment

✅ **PRD STRENGTHS:**
- Narrativas de usuario detalladas y contextualizadas
- 99 requisitos funcionales explícitos y organizados por módulo
- 38 requisitos no funcionales cubriendo performance, seguridad, escalabilidad, accesibilidad
- Definición clara de MVP vs Post-MVP
- Criterios de éxito medibles y validables
- Descripción clara del stack técnico esperado (Next.js, WebSockets, Keycloak)
- Riesgos técnicos identificados (especialmente arquitectura de modalidades)
- Alcance claramente definido con Must-Have y Nice-to-Have

⚠️ **GAPS IDENTIFICADOS EN PRD:**

1. **Diagramas de flujo:** No hay diagramas de user journey visual (solo narrativas textuales)
2. **Wireframes/Mockups:** No hay ejemplos visuales de dashboards o vistas de usuario
3. **Modalidades de torneo:** Los 4 tipos se describen narrativamente pero no hay especificación técnica detallada
4. **Algoritmos de clasificación:** Aunque se menciona desempate, no hay algoritmo exacto documentado
5. **Schema de base de datos:** No definido en PRD (esperado en Arquitectura)
6. **API endpoints:** No especificados (esperado en Arquitectura)
7. **Matriz de permisos:** Los permisos por rol se mencionan pero matriz no está tabulada
8. **Detalles de Keycloak:** Configuración específica no documentada
9. **Transiciones de estado:** Diagrama de estados de torneo no incluido
10. **Casos de borde:** Aunque se mencionan algunos, falta cobertura sistemática

---

### Next Step: Epic Coverage Validation

El PRD es **robusto y capaz de servir como base** para las épicas y las historias. Los gaps identificados (diagramas, wireframes, detalles técnicos) son esperados en el documento de Arquitectura, no en el PRD.

Proceeding to **Step 3: Epic Coverage Validation** para verificar que las épicas cubren todos los requisitos FRs y NFRs.



