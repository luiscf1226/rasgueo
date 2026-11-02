# Guardar el progreso de lecciones en Convex

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Tareas
- [ ] Mutations `progress.complete({ lessonId })` y `progress.uncomplete({ lessonId })` (idempotentes, validan que el `lessonId` existe)
- [ ] Query `progress.mine` → lista de `lessonId` completados
- [ ] Usar `useConvexMutation` + `useMutation` de TanStack Query con actualización optimista
- [ ] Al iniciar sesión, migrar el progreso de `localStorage` a Convex una sola vez y limpiarlo
- [ ] Progreso visible en portada, ruta y perfil

## Criterios de aceptación
- Completar una lección en un dispositivo aparece en otro en tiempo real
- No hay filas duplicadas al hacer doble clic

## Depende de
- Crear el usuario en Convex al iniciar sesión
- Páginas de ruta, nivel y lección

---
Propuesta: `docs/propuesta.html`
