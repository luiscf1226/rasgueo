"""Backlog del MVP de Rasgueo.

Genera docs/issues/*.md y, con --create, crea labels, milestones e issues en GitHub con `gh`.
Uso:
  python3 scripts/issues.py            # solo escribe los .md
  python3 scripts/issues.py --create   # además crea todo en el repo (REPO abajo)
"""
import json
import pathlib
import subprocess
import sys
import time

REPO = "luiscf1226/rasgueo"
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "issues"

LABELS = {
    "epic": ("5319e7", "Issue que agrupa otras"),
    "area:infra": ("0e8a16", "Proyecto, CI, deploy"),
    "area:backend": ("1d76db", "Convex: esquema, queries, mutations"),
    "area:auth": ("b60205", "Clerk + Convex auth"),
    "area:frontend": ("fbca04", "React + TanStack Start/Router/Query"),
    "area:audio": ("d93f0b", "Web Audio: guitarra, practicador, afinador"),
    "area:contenido": ("c5def5", "Lecciones, canciones, videos"),
    "area:legal": ("000000", "Derechos y licencias"),
    "tipo:feature": ("a2eeef", "Funcionalidad nueva"),
    "tipo:chore": ("ededed", "Configuración o mantenimiento"),
    "prioridad:alta": ("e11d21", "Bloquea otras issues"),
    "prioridad:media": ("f9d0c4", "Necesaria para el MVP"),
    "prioridad:baja": ("fef2c0", "Puede esperar"),
}

MILESTONES = [
    ("Fase 0 · Fundaciones", "Semana 1. Proyecto, Convex, Clerk, rutas y diseño base."),
    ("Fase 1 · Guitarra virtual + niveles 0–2", "Semanas 1 a 3. Motor de audio, mástil, practicador y primer contenido."),
    ("Fase 2 · Cuentas, progreso, afinador", "Semanas 4 a 6. Progreso en Convex, racha, afinador, grabación, niveles 3–4."),
    ("Fase 3 · Canciones + beta", "Semanas 7 y 8. Canciones, derechos, deploy de producción y beta con 20 alumnos."),
]
M0, M1, M2, M3 = (m[0] for m in MILESTONES)

STACK = """**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest"""

ISSUES = [
# ---------------------------------------------------------------- Fase 0
dict(key="scaffold", title="Crear proyecto con TanStack Start, React y TypeScript",
 labels=["area:infra", "tipo:chore", "prioridad:alta"], ms=M0, body="""
## Contexto
Base del proyecto. Todo lo demás depende de esta issue.

## Tareas
- [ ] Crear la app con TanStack Start (React 19, TypeScript estricto, Vite)
- [ ] pnpm como gestor de paquetes, `.nvmrc` con Node LTS
- [ ] Tailwind CSS v4 y `src/styles/app.css`
- [ ] Alias `~/` → `src/`
- [ ] ESLint + Prettier (o Biome) y scripts `lint`, `typecheck`, `test`, `dev`, `build`
- [ ] Vitest + Testing Library con un test de ejemplo
- [ ] `.env.example` con todas las variables (ver issues de Convex y Clerk)
- [ ] README con cómo correr el proyecto

## Criterios de aceptación
- `pnpm dev` levanta la app y `pnpm build` termina sin errores
- `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan
"""),

dict(key="convex", title="Conectar Convex con TanStack Query",
 labels=["area:backend", "tipo:chore", "prioridad:alta"], ms=M0, deps=["scaffold"], body="""
## Contexto
Convex es el backend (base de datos, funciones, archivos). En el frontend lo consumimos con TanStack Query a través de `@convex-dev/react-query`, siguiendo el quickstart oficial de Convex para TanStack Start.

## Tareas
- [ ] `pnpm add convex @convex-dev/react-query @tanstack/react-query @tanstack/react-router-with-query`
- [ ] `npx convex dev` para crear el deployment de desarrollo; agregar `VITE_CONVEX_URL` a `.env.local`
- [ ] En `src/router.tsx`: crear `ConvexReactClient`, `ConvexQueryClient` y `QueryClient`, y conectarlos (`convexQueryClient.connect(queryClient)`, `queryKeyHashFn` y `queryFn` de Convex)
- [ ] Pasar `queryClient`, `convexClient` y `convexQueryClient` al contexto del router (`createRootRouteWithContext`)
- [ ] Query de prueba `health:ping` y una ruta que la use con `useSuspenseQuery(convexQuery(api.health.ping, {}))`
- [ ] Verificar que la query se resuelve en SSR y se actualiza en vivo en el cliente

## Criterios de aceptación
- La ruta de prueba muestra datos de Convex en el HTML del servidor (ver código fuente de la página)
- Cambiar el dato en el dashboard de Convex actualiza la página sin recargar

## Referencias
- https://docs.convex.dev/quickstart/tanstack-start
- https://docs.convex.dev/client/tanstack/tanstack-query
"""),

dict(key="clerk", title="Autenticación con Clerk integrada a Convex",
 labels=["area:auth", "area:backend", "tipo:feature", "prioridad:alta"], ms=M0, deps=["convex"], body="""
## Contexto
Clerk maneja el inicio de sesión. Convex valida el token de Clerk en cada query y mutation. En TanStack Start el token se obtiene en el servidor para que las queries autenticadas funcionen también en SSR.

## Tareas
### Clerk
- [ ] Crear la app en Clerk (dev) con correo y Google
- [ ] Activar la integración de Convex en el dashboard de Clerk (o el JWT template `convex`, según el panel)
- [ ] `pnpm add @clerk/tanstack-react-start` y seguir el quickstart de Clerk para TanStack Start (middleware de servidor)
- [ ] Variables: `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
- [ ] Localización en español (`esES` de `@clerk/localizations`)

### Convex
- [ ] `convex/auth.config.ts` con `domain: process.env.CLERK_JWT_ISSUER_DOMAIN` y `applicationID: "convex"`
- [ ] Configurar `CLERK_JWT_ISSUER_DOMAIN` en el dashboard de Convex (dev y prod son distintos)

### Raíz de la app (`src/routes/__root.tsx`)
- [ ] Server function `fetchClerkAuth` con `auth()` de `@clerk/tanstack-react-start/server` que devuelve `userId` y `token`
- [ ] En `beforeLoad`: si hay token, `ctx.context.convexQueryClient.serverHttpClient?.setAuth(token)`; devolver `userId` al contexto
- [ ] Envolver la app en `<ClerkProvider>` y `<ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>`
- [ ] Botones de entrar / `UserButton` en la navegación

## Criterios de aceptación
- Una query que llama `ctx.auth.getUserIdentity()` devuelve la identidad en SSR y en el cliente
- Cerrar sesión hace que esa query devuelva `null` sin recargar
- Las claves no están en el repo

## Referencias
- https://docs.convex.dev/client/tanstack/tanstack-start/clerk
- https://docs.convex.dev/auth/clerk
- https://clerk.com/docs/quickstarts/tanstack-start
"""),

dict(key="schema", title="Esquema de datos en Convex",
 labels=["area:backend", "tipo:feature", "prioridad:alta"], ms=M0, deps=["convex"], body="""
## Contexto
El contenido de las lecciones vive en el repo (TypeScript versionado, ver issue de contenido). Convex solo guarda lo que es del usuario.

## Tablas (`convex/schema.ts`)
| Tabla | Campos | Índices |
|---|---|---|
| `users` | `clerkId`, `name`, `email`, `imageUrl?`, `mode: "fisica" \\| "virtual"`, `timezone`, `createdAt` | `by_clerkId` |
| `lessonProgress` | `userId`, `lessonId` (string del contenido), `levelId`, `completedAt` | `by_user`, `by_user_lesson` |
| `practiceSessions` | `userId`, `day` (YYYY-MM-DD en la zona del usuario), `minutes`, `kind: "calentamiento" \\| "acordes" \\| "ritmo" \\| "cancion"`, `createdAt` | `by_user_day` |
| `recordings` | `userId`, `levelId`, `storageId`, `durationSec`, `createdAt` | `by_user_level` |

## Tareas
- [ ] Escribir el esquema con `defineSchema` / `defineTable` y validadores `v`
- [ ] Helper `getCurrentUser(ctx)` que lee la identidad de Clerk y busca por `by_clerkId`; lanza error si no hay sesión
- [ ] Usar `customQuery` / `customMutation` de `convex-helpers` para `authedQuery` y `authedMutation`

## Criterios de aceptación
- `npx convex dev` despliega el esquema sin errores
- Ninguna función pública de usuario se puede llamar sin sesión
"""),

dict(key="usersync", title="Crear el usuario en Convex al iniciar sesión",
 labels=["area:auth", "area:backend", "tipo:feature", "prioridad:alta"], ms=M0, deps=["clerk", "schema"], body="""
## Contexto
Necesitamos una fila en `users` por cada cuenta de Clerk para guardar modo, zona horaria y progreso.

## Tareas
- [ ] Mutation `users.store`: si no existe el usuario con ese `clerkId`, lo crea; si existe, actualiza nombre e imagen
- [ ] Hook `useStoreUser()` que la llama una vez cuando `useConvexAuth().isAuthenticated` pasa a `true`
- [ ] Guardar `timezone` con `Intl.DateTimeFormat().resolvedOptions().timeZone`
- [ ] Mutation `users.setMode({ mode })` para el selector física / virtual
- [ ] (Opcional) Webhook de Clerk → `httpAction` de Convex verificado con `svix` para mantener datos al día y borrar al eliminar cuenta

## Criterios de aceptación
- Primer inicio de sesión crea exactamente una fila en `users`
- Iniciar sesión otra vez no duplica la fila
"""),

dict(key="routes", title="Estructura de rutas con TanStack Router",
 labels=["area:frontend", "tipo:feature", "prioridad:alta"], ms=M0, deps=["clerk"], body="""
## Rutas (file-based en `src/routes/`)
| Ruta | Página | Requiere sesión |
|---|---|---|
| `/` | Portada | No |
| `/guitarra` | Guitarra virtual + practicador | No |
| `/ruta` | Los 6 niveles | No (progreso solo con sesión) |
| `/ruta/$nivel` | Detalle de nivel | No |
| `/leccion/$lessonId` | Lección | No |
| `/canciones`, `/canciones/$slug` | Canciones | No |
| `/afinador` | Afinador | No |
| `/_auth/hoy` | Práctica de hoy | Sí |
| `/_auth/perfil` | Perfil, modo, racha | Sí |

## Tareas
- [ ] Crear las rutas con loaders que precargan con `queryClient.ensureQueryData(convexQuery(...))`
- [ ] Layout `_auth` con `beforeLoad` que redirige a iniciar sesión si `context.userId` es `null`
- [ ] Parámetros validados (`$nivel` entre 0 y 6, `lessonId` existente) con `notFound()` si no
- [ ] Páginas 404 y de error en español
- [ ] `head()` por ruta con título y descripción para SEO

## Criterios de aceptación
- Todas las rutas cargan; `/hoy` sin sesión redirige al inicio de sesión
- `/ruta/9` muestra la página 404
"""),

dict(key="design", title="Sistema de diseño y layout base",
 labels=["area:frontend", "tipo:feature", "prioridad:media"], ms=M0, deps=["scaffold"], body="""
## Contexto
Llevar a componentes el diseño de la maqueta (`docs/propuesta.html`).

## Tareas
- [ ] Tokens en `app.css` (`@theme` de Tailwind v4): fondo, superficie, tinta, latón (acento), cielo, madera del mástil; claro y oscuro con `prefers-color-scheme`
- [ ] Fuentes: Bricolage Grotesque (títulos), Figtree (texto), JetBrains Mono (datos)
- [ ] Componentes: `Button`, `Tag`, `ProgressBar`, `SegmentedControl`, `Card`, `ChordDiagram` (SVG)
- [ ] Navegación con logo, enlaces, selector de modo y `UserButton`
- [ ] Pie de página con aviso: Tercer Cielo no está afiliado al sitio

## Criterios de aceptación
- La portada coincide con la maqueta en escritorio y a 390 px de ancho
- Contraste AA en ambos temas
"""),

# ---------------------------------------------------------------- Fase 1
dict(key="audio", title="Motor de audio de guitarra (Karplus-Strong)",
 labels=["area:audio", "tipo:feature", "prioridad:alta"], ms=M1, deps=["scaffold"], body="""
## Contexto
La maqueta ya sintetiza cuerdas con Web Audio. Hay que pasarlo a un módulo TypeScript probado y sin dependencias de React.

## Tareas
- [ ] `src/audio/engine.ts`: `AudioContext` único creado tras la primera interacción (desbloqueo en iOS)
- [ ] Cadena de salida: ganancia → filtro de cuerpo (peaking ~220 Hz) → pasa-bajos → compresor
- [ ] `ksBuffer(freq)` con caché por frecuencia; periodo `round(sr/freq - 0.5)`
- [ ] `pluck(cuerda, traste, when?, vel?)` con robo de voz por cuerda (una cuerda nueva apaga la anterior)
- [ ] `strum(acorde, "D" | "U", when?)`, `arpeggio(acorde)`
- [ ] Afinación estándar como dato (`OPEN_MIDI = [40,45,50,55,59,64]`) para soportar capo después
- [ ] Tests: frecuencia generada dentro de ±10 cents para cada cuerda al aire (con `OfflineAudioContext` o cálculo del periodo)

## Criterios de aceptación
- Primera nota suena en menos de 50 ms tras el toque en un Android de gama media
- No hay clics audibles al rasguear rápido
"""),

dict(key="fretboard", title="Componente de mástil y selector de acordes",
 labels=["area:frontend", "area:audio", "tipo:feature", "prioridad:alta"], ms=M1, deps=["audio", "design", "content"], body="""
## Tareas
- [ ] `<Fretboard>` en SVG: 6 cuerdas, cejuela, 5 trastes, incrustaciones en 3 y 5, nombres de cuerdas
- [ ] Tocar cualquier traste suena la nota y muestra `Cuerda 3 · traste 2 · La (A3)`
- [ ] Mostrar la digitación del acorde actual: ×, o, puntos con número de dedo
- [ ] `<ChordPicker>` con los 8 acordes de la ruta + E; versión fácil marcada
- [ ] Teclado: 1–9 eligen acorde, J rasga abajo, K rasga arriba (ignorar si el foco está en un input)
- [ ] Botones: Rasgar abajo, Rasgar arriba, Arpegio
- [ ] Táctil: `pointerdown` y `touch-action: manipulation`; scroll horizontal en móvil

## Criterios de aceptación
- Funciona con mouse, toque y teclado
- Lector de pantalla anuncia el acorde seleccionado
"""),

dict(key="practicer", title="Practicador de progresiones con metrónomo",
 labels=["area:audio", "area:frontend", "tipo:feature", "prioridad:alta"], ms=M1, deps=["audio", "fretboard"], body="""
## Contexto
Toca la progresión de una canción con el patrón balada (↓ · ↓ ↑ · ↑ ↓ ↑ en corcheas), un compás por acorde.

## Tareas
- [ ] Scheduler con lookahead (intervalo 25 ms, ventana 120 ms) usando el reloj de `AudioContext`
- [ ] BPM de 50 a 120, cambiable mientras suena
- [ ] Metrónomo con acento en el tiempo 1, activable
- [ ] Resaltar el golpe y el acorde actuales sincronizados con el audio, no con `setInterval`
- [ ] Progresiones desde el contenido (canciones y ejercicios)
- [ ] Parámetros en la URL (`/guitarra?prog=mi-ultimo-dia&bpm=72`) con `validateSearch` de TanStack Router
- [ ] Detener audio al salir de la ruta

## Criterios de aceptación
- Sin deriva audible tras 5 minutos a 72 bpm
- El resaltado coincide con el sonido a simple vista
"""),

dict(key="content", title="Modelo de contenido: niveles, lecciones, acordes y canciones",
 labels=["area:contenido", "area:frontend", "tipo:feature", "prioridad:alta"], ms=M1, deps=["scaffold"], body="""
## Contexto
El contenido es estático y versionado en el repo para poder revisarlo en PRs.

## Tareas
- [ ] Tipos en `src/content/types.ts`: `Chord`, `Lesson`, `Level`, `Song`, `Progression`
- [ ] `chords.ts`: Em, G, D, A, C, Am, Bm (fácil y con cejilla), F#m (fácil y con cejilla), E — trastes, dedos, nombre en español
- [ ] `levels.ts`: los 6 niveles y 28 lecciones de la propuesta, con hito, consejo físico y consejo virtual
- [ ] `songs.ts`: secciones con progresiones; sin letras
- [ ] Test que valida: ids únicos, cada lección apunta a un nivel, cada acorde usado existe

## Criterios de aceptación
- La tabla de la propuesta y el contenido coinciden
- El test de integridad pasa
"""),

dict(key="routepage", title="Páginas de ruta, nivel y lección",
 labels=["area:frontend", "tipo:feature", "prioridad:alta"], ms=M1, deps=["routes", "content", "design"], body="""
## Tareas
- [ ] `/ruta`: línea de los 6 niveles con estado (pendiente, en curso, completado) y barra de progreso
- [ ] `/ruta/$nivel`: lecciones, hito, acordes del nivel y consejo según el modo del usuario
- [ ] `/leccion/$lessonId`: video, diagrama, ejercicio (abre el practicador con la progresión y bpm correctos), botón Completar, siguiente lección
- [ ] Sin sesión: el progreso se guarda en `localStorage` y se ofrece crear cuenta para no perderlo

## Criterios de aceptación
- Se puede recorrer la ruta completa sin sesión
- El consejo cambia al cambiar el modo
"""),

dict(key="videos1", title="Grabar videos de los niveles 0 a 2",
 labels=["area:contenido", "tipo:feature", "prioridad:media"], ms=M1, deps=["content"], body="""
## Tareas
- [ ] Guion de las 13 lecciones de los niveles 0, 1 y 2 (3 a 8 min cada una)
- [ ] Grabar: plano de la mano izquierda y plano general, audio limpio
- [ ] Subir a Mux o YouTube no listado y poner el id en `levels.ts`
- [ ] Subtítulos en español

## Criterios de aceptación
- Las 13 lecciones tienen video reproducible en la página de lección
"""),

# ---------------------------------------------------------------- Fase 2
dict(key="progress", title="Guardar el progreso de lecciones en Convex",
 labels=["area:backend", "area:frontend", "tipo:feature", "prioridad:alta"], ms=M2, deps=["usersync", "routepage"], body="""
## Tareas
- [ ] Mutations `progress.complete({ lessonId })` y `progress.uncomplete({ lessonId })` (idempotentes, validan que el `lessonId` existe)
- [ ] Query `progress.mine` → lista de `lessonId` completados
- [ ] Usar `useConvexMutation` + `useMutation` de TanStack Query con actualización optimista
- [ ] Al iniciar sesión, migrar el progreso de `localStorage` a Convex una sola vez y limpiarlo
- [ ] Progreso visible en portada, ruta y perfil

## Criterios de aceptación
- Completar una lección en un dispositivo aparece en otro en tiempo real
- No hay filas duplicadas al hacer doble clic
"""),

dict(key="streak", title="Sesiones de práctica y racha diaria",
 labels=["area:backend", "area:frontend", "tipo:feature", "prioridad:media"], ms=M2, deps=["progress"], body="""
## Tareas
- [ ] Mutation `practice.log({ kind, minutes })` que suma al día local del usuario (`timezone` en `users`)
- [ ] Query `practice.summary` → minutos de hoy, de la semana y racha de días seguidos
- [ ] Tests de la racha con cambios de día y de zona horaria
- [ ] Mostrar racha en navegación y perfil

## Criterios de aceptación
- Practicar a las 23:50 y a las 00:10 hora local cuenta dos días distintos
"""),

dict(key="today", title="Página Práctica de hoy (plan de 20 minutos)",
 labels=["area:frontend", "tipo:feature", "prioridad:media"], ms=M2, deps=["streak", "practicer"], body="""
## Contexto
3 min de calentamiento, 7 de acordes, 7 de ritmo y 3 de canción, generados según el nivel actual.

## Tareas
- [ ] Generar el plan del día a partir de la siguiente lección no completada
- [ ] Temporizador por bloque que registra minutos con `practice.log`
- [ ] Bloque de ritmo abre el practicador embebido con la progresión del nivel
- [ ] Mantener la pantalla encendida con Wake Lock (si el navegador lo permite)

## Criterios de aceptación
- Al terminar los 4 bloques se registran 20 minutos y la racha sube
"""),

dict(key="tuner", title="Afinador por micrófono",
 labels=["area:audio", "area:frontend", "tipo:feature", "prioridad:media"], ms=M2, deps=["audio"], body="""
## Tareas
- [ ] `getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })`
- [ ] Detección de tono en el dispositivo (autocorrelación o YIN) en un `AudioWorklet`
- [ ] Mostrar cuerda más cercana, nota y desviación en cents (±50) con aguja
- [ ] Modo por cuerda: elegir cuerda y tocar la nota de referencia con el motor de audio
- [ ] Mensajes claros si se niega el permiso o no hay micrófono
- [ ] Ningún audio sale del dispositivo

## Criterios de aceptación
- Detecta las 6 cuerdas al aire con error menor a 5 cents en una guitarra real
"""),

dict(key="recording", title="Grábate y compara (hito de cada nivel)",
 labels=["area:frontend", "area:backend", "tipo:feature", "prioridad:media"], ms=M2, deps=["progress", "tuner"], body="""
## Tareas
- [ ] Grabar hasta 30 s con `MediaRecorder`
- [ ] Mutation `recordings.generateUploadUrl` y subida a Convex file storage; guardar `storageId` en `recordings`
- [ ] Reproducir la grabación junto a la referencia del hito
- [ ] El usuario marca el hito como logrado
- [ ] Borrar grabaciones propias; las de otros no son accesibles

## Criterios de aceptación
- Una grabación subida se puede reproducir desde otro dispositivo del mismo usuario
- Un usuario no puede leer grabaciones de otro
"""),

dict(key="videos2", title="Grabar videos de los niveles 3 a 6",
 labels=["area:contenido", "tipo:feature", "prioridad:media"], ms=M2, deps=["videos1"], body="""
## Tareas
- [ ] Guion y grabación de las 15 lecciones de los niveles 3 a 6
- [ ] Lección de cejilla con plano cercano del índice
- [ ] Subtítulos en español y ids en `levels.ts`

## Criterios de aceptación
- Las 28 lecciones tienen video
"""),

# ---------------------------------------------------------------- Fase 3
dict(key="songs", title="Canciones: Mi último día y Yo te extrañaré",
 labels=["area:contenido", "area:frontend", "tipo:feature", "prioridad:alta"], ms=M3, deps=["practicer", "content"], body="""
## Contexto
En la maqueta solo están las estrofas tomadas de LaCuerda: *Mi último día* intro D–G–D y estrofa D–Bm–G; *Yo te extrañaré* estrofa D–F#m–G. Faltan coros y puentes.

## Tareas
- [ ] Verificar tonalidad, capo y estructura completa con la grabación oficial de cada canción
- [ ] Cifrar todas las secciones (intro, estrofa, coro, puente, final) en `songs.ts`
- [ ] Página `/canciones/$slug`: mapa de la canción, diagramas, practicador por sección, tempo original y enlace a la grabación oficial
- [ ] Sin letras (ver issue de derechos)

## Criterios de aceptación
- Se puede tocar cada canción de principio a fin siguiendo solo el mapa del sitio
"""),

dict(key="legal", title="Revisión de derechos de autor y uso de nombre",
 labels=["area:legal", "prioridad:alta"], ms=M3, deps=[], body="""
## Tareas
- [ ] Confirmar con un abogado que publicar acordes y estructura sin letra es aceptable en los países objetivo
- [ ] Si se quiere letra sincronizada: cotizar licencia (LyricFind, Musixmatch u otra)
- [ ] Revisar el uso del nombre “Tercer Cielo” en textos y SEO; aviso de no afiliación en el sitio
- [ ] Términos de uso y aviso de privacidad (grabaciones de audio, correo)

## Criterios de aceptación
- Decisión escrita sobre letras antes de la beta
"""),

dict(key="deploy", title="Deploy de producción: TanStack Start, Convex y Clerk",
 labels=["area:infra", "tipo:chore", "prioridad:alta"], ms=M3, deps=["clerk"], body="""
## Tareas
- [ ] Hosting de TanStack Start (Vercel o Netlify) con dominio propio
- [ ] Build: `npx convex deploy --cmd 'pnpm build'` con `CONVEX_DEPLOY_KEY` de producción
- [ ] Instancia de producción en Clerk; `CLERK_JWT_ISSUER_DOMAIN` de prod en el deployment de prod de Convex
- [ ] Variables de entorno de prod: `VITE_CONVEX_URL`, `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
- [ ] Previews por PR apuntando a un deployment preview de Convex

## Criterios de aceptación
- Un push a `main` despliega frontend y funciones de Convex juntos
- Inicio de sesión funciona en el dominio de producción
"""),

dict(key="ci", title="CI en GitHub Actions",
 labels=["area:infra", "tipo:chore", "prioridad:media"], ms=M0, deps=["scaffold"], body="""
## Tareas
- [ ] Workflow en PR: `pnpm install --frozen-lockfile`, `lint`, `typecheck`, `test`, `build`
- [ ] Caché de pnpm
- [ ] Protección de `main`: CI requerido

## Criterios de aceptación
- Un PR con un error de tipos falla en CI
"""),

dict(key="a11y", title="Móvil y accesibilidad",
 labels=["area:frontend", "tipo:feature", "prioridad:media"], ms=M3, deps=["fretboard", "routepage"], body="""
## Tareas
- [ ] Probar en iPhone y en Android de gama media: latencia de audio, toques en el mástil
- [ ] Sin scroll horizontal de página a 360 px
- [ ] Foco visible, navegación con teclado, etiquetas ARIA en controles de audio
- [ ] `prefers-reduced-motion`
- [ ] Lighthouse: accesibilidad ≥ 95, rendimiento ≥ 85 en móvil

## Criterios de aceptación
- Checklist completo en los dos teléfonos
"""),

dict(key="analytics", title="Analítica de las métricas del MVP",
 labels=["area:frontend", "area:backend", "tipo:feature", "prioridad:baja"], ms=M3, deps=["progress", "streak"], body="""
## Métricas de la propuesta
| Métrica | Meta beta |
|---|---|
| Alumnos que terminan el nivel 1 | ≥ 60% |
| Días de práctica por semana | ≥ 4 |
| Semanas hasta la primera canción | ≤ 12 |
| Alumnos virtuales que pasan a física | ≥ 35% |

## Tareas
- [ ] Eventos: `lesson_completed`, `level_completed`, `practice_logged`, `mode_changed`, `song_completed`
- [ ] Herramienta (PostHog u otra) o queries internas de Convex para un tablero simple
- [ ] Consentimiento de cookies si aplica

## Criterios de aceptación
- Las 4 métricas se pueden calcular para la cohorte de la beta
"""),

dict(key="beta", title="Beta cerrada con 20 alumnos",
 labels=["area:contenido", "tipo:feature", "prioridad:media"], ms=M3, deps=["deploy", "songs", "analytics", "legal"], body="""
## Tareas
- [ ] Reclutar 20 personas: 10 con guitarra y 10 sin guitarra
- [ ] Lista de acceso en Clerk (allowlist) durante la beta
- [ ] Formulario de opinión al terminar cada nivel
- [ ] Revisión semanal de métricas y bugs
- [ ] Informe final: qué cambiar antes del lanzamiento

## Criterios de aceptación
- 20 cuentas activas y un informe con las 4 métricas
"""),
]


def render(issue, numbers):
    deps = issue.get("deps", [])
    dep_txt = ""
    if deps:
        refs = [f"#{numbers[d]}" if d in numbers else next(i["title"] for i in ISSUES if i["key"] == d) for d in deps]
        dep_txt = "\n## Depende de\n" + "\n".join(f"- {r}" for r in refs) + "\n"
    return f"{STACK}\n{issue['body'].rstrip()}\n{dep_txt}\n---\nPropuesta: `docs/propuesta.html`\n"


def epic_body(numbers):
    lines = ["Seguimiento del MVP de Rasgueo: aprender guitarra física o virtual hasta tocar canciones de Tercer Cielo.", "", STACK, ""]
    for name, desc in MILESTONES:
        lines.append(f"### {name}")
        lines.append(desc)
        for i in ISSUES:
            if i["ms"] == name:
                lines.append(f"- [ ] #{numbers[i['key']]} {i['title']}")
        lines.append("")
    lines.append("Propuesta y maqueta: `docs/propuesta.html`")
    return "\n".join(lines)


def gh(*args, tries=8):
    for attempt in range(tries):
        r = subprocess.run(["gh", *args], capture_output=True, text=True)
        if r.returncode == 0:
            return r.stdout.strip()
        time.sleep(2 * (attempt + 1))
    sys.exit(f"gh {' '.join(args[:2])} falló: {r.stderr.strip()}")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    create = "--create" in sys.argv
    numbers = {}
    if create:
        for name, (color, desc) in LABELS.items():
            gh("label", "create", name, "--repo", REPO, "--color", color, "--description", desc, "--force")
        existing = json.loads(gh("api", f"repos/{REPO}/milestones?state=all"))
        have = {m["title"] for m in existing}
        for name, desc in MILESTONES:
            if name not in have:
                gh("api", f"repos/{REPO}/milestones", "-f", f"title={name}", "-f", f"description={desc}")
    for n, i in enumerate(ISSUES, 1):
        body = render(i, numbers)
        (OUT / f"{n:02d}-{i['key']}.md").write_text(f"# {i['title']}\n\n" + body)
        if create:
            tmp = OUT / ".body.md"
            tmp.write_text(body)
            url = gh("issue", "create", "--repo", REPO, "--title", i["title"], "--body-file", str(tmp),
                     "--milestone", i["ms"], *sum((["--label", l] for l in i["labels"]), []))
            tmp.unlink()
            numbers[i["key"]] = int(url.rsplit("/", 1)[1])
            print(url)
    if create:
        # second pass: rewrite bodies so every dependency is a real #number
        for i in ISSUES:
            if i.get("deps"):
                tmp = OUT / ".body.md"
                tmp.write_text(render(i, numbers))
                gh("issue", "edit", str(numbers[i["key"]]), "--repo", REPO, "--body-file", str(tmp))
                tmp.unlink()
        tmp = OUT / ".body.md"
        tmp.write_text(epic_body(numbers))
        url = gh("issue", "create", "--repo", REPO, "--title", "EPIC: MVP de Rasgueo", "--body-file", str(tmp), "--label", "epic")
        tmp.unlink()
        print(url)
        (OUT / "00-epic.md").write_text("# EPIC: MVP de Rasgueo\n\n" + epic_body(numbers))
        for n, i in enumerate(ISSUES, 1):
            (OUT / f"{n:02d}-{i['key']}.md").write_text(f"# {i['title']}\n\n" + render(i, numbers))


if __name__ == "__main__":
    main()
