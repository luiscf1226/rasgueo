# Deploy a producción

Frontend en Vercel (Nitro detecta Vercel al compilar) y backend en el deployment de producción de Convex. Un push a `main` despliega los dos juntos.

## Una sola vez

1. **Convex:** en el dashboard del proyecto `rasgueo`, crea una *Production Deploy Key* (Settings → Deploy keys).
2. **Clerk:** crea la instancia de producción con tu dominio. Activa la integración con Convex.
3. **Convex prod:** `npx convex env set --prod CLERK_JWT_ISSUER_DOMAIN https://clerk.<tu-dominio>` y descomenta el proveedor en `convex/auth.config.ts`, si no lo hiciste ya.
4. **Vercel:** importa el repo `luiscf1226/rasgueo`. `vercel.json` ya trae el comando de build. En *Environment Variables* de Production:

| Variable | Valor |
|---|---|
| `CONVEX_DEPLOY_KEY` | La deploy key de producción |
| `VITE_CLERK_PUBLISHABLE_KEY` | `pk_live_…` |
| `CLERK_SECRET_KEY` | `sk_live_…` |

`VITE_CONVEX_URL` no hace falta: `npx convex deploy --cmd 'pnpm build'` la inyecta durante el build.

5. **Dominio:** agrégalo en Vercel y en Clerk.

## Previews por PR

En Convex crea una *Preview Deploy Key* y ponla como `CONVEX_DEPLOY_KEY` en el entorno *Preview* de Vercel. Cada PR tendrá su propio backend de Convex.

## Comprobar

- `/` carga y `/perfil` sin sesión redirige a `/entrar`
- Iniciar sesión, completar una lección y verla en otro dispositivo
