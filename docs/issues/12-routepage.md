# Páginas de ruta, nivel y lección

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Tareas
- [ ] `/ruta`: línea de los 6 niveles con estado (pendiente, en curso, completado) y barra de progreso
- [ ] `/ruta/$nivel`: lecciones, hito, acordes del nivel y consejo según el modo del usuario
- [ ] `/leccion/$lessonId`: video, diagrama, ejercicio (abre el practicador con la progresión y bpm correctos), botón Completar, siguiente lección
- [ ] Sin sesión: el progreso se guarda en `localStorage` y se ofrece crear cuenta para no perderlo

## Criterios de aceptación
- Se puede recorrer la ruta completa sin sesión
- El consejo cambia al cambiar el modo

## Depende de
- Estructura de rutas con TanStack Router
- Modelo de contenido: niveles, lecciones, acordes y canciones
- Sistema de diseño y layout base

---
Propuesta: `docs/propuesta.html`
