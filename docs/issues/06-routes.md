# Estructura de rutas con TanStack Router

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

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

## Depende de
- Autenticación con Clerk integrada a Convex

---
Propuesta: `docs/propuesta.html`
