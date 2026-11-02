# Conectar Convex con TanStack Query

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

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

## Depende de
- Crear proyecto con TanStack Start, React y TypeScript

---
Propuesta: `docs/propuesta.html`
