# Crear el usuario en Convex al iniciar sesión

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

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

## Depende de
- Autenticación con Clerk integrada a Convex
- Esquema de datos en Convex

---
Propuesta: `docs/propuesta.html`
