# Autenticación con Clerk integrada a Convex

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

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

## Depende de
- Conectar Convex con TanStack Query

---
Propuesta: `docs/propuesta.html`
