# Deploy de producción: TanStack Start, Convex y Clerk

**Stack:** React 19 · TanStack Start (SSR) · TanStack Router · TanStack Query · Convex · Clerk · Tailwind v4 · Vitest

## Tareas
- [ ] Hosting de TanStack Start (Vercel o Netlify) con dominio propio
- [ ] Build: `npx convex deploy --cmd 'pnpm build'` con `CONVEX_DEPLOY_KEY` de producción
- [ ] Instancia de producción en Clerk; `CLERK_JWT_ISSUER_DOMAIN` de prod en el deployment de prod de Convex
- [ ] Variables de entorno de prod: `VITE_CONVEX_URL`, `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
- [ ] Previews por PR apuntando a un deployment preview de Convex

## Criterios de aceptación
- Un push a `main` despliega frontend y funciones de Convex juntos
- Inicio de sesión funciona en el dominio de producción

## Depende de
- Autenticación con Clerk integrada a Convex

---
Propuesta: `docs/propuesta.html`
