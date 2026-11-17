# Deploy a producción

Frontend en Vercel (Nitro detecta Vercel al compilar) y backend en el deployment de producción de Convex. Un push a `main` despliega los dos juntos.

## Estado actual

Publicado en **https://rasgueo.vercel.app**. El proyecto de Vercel está conectado al repo: cada PR genera una preview y un push a `main` despliega producción.

- Convex prod: `colorless-snail-579`, con su deploy key `vercel-rasgueo` en Vercel.
- Clerk: por ahora usa la instancia de **desarrollo** (`accurate-grouse-1603`), porque producción exige dominio propio. Se ve la etiqueta "Development mode".
- `ENABLE_EXPERIMENTAL_COREPACK=1` en Vercel, para que use el pnpm 12 de `packageManager`.

Para volver a publicar sin un push: `vercel deploy --prod`.

## Una sola vez

1. **Convex:** en el dashboard del proyecto `rasgueo`, crea una *Production Deploy Key* (Settings → Deploy keys).
2. **Clerk:** instancia de producción en `rasgueo.lcfapps.com` con la integración de Convex. Los pasos exactos (DNS en Cloudflare, dominio en Vercel y orden del cambio) están en el issue #37.
3. **Convex prod:** `CLERK_JWT_ISSUER_DOMAIN=https://clerk.rasgueo.lcfapps.com` (dashboard → Settings → Environment Variables, o `npx convex env set --prod …`). Sin esa variable `npx convex deploy` falla.
4. **Vercel:** conecta el repo `luiscf1226/rasgueo`. `vercel.json` ya trae el comando de build. En *Environment Variables* de Production:

| Variable | Valor |
|---|---|
| `CONVEX_DEPLOY_KEY` | La deploy key de producción |
| `VITE_CLERK_PUBLISHABLE_KEY` | `pk_live_…` |
| `CLERK_SECRET_KEY` | `sk_live_…` |
| `CLERK_AUTHORIZED_PARTIES` | `https://rasgueo.lcfapps.com` (opcional; Clerk solo acepta sesiones creadas desde ese origen) |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1` |

`pk_live` solo funciona en el dominio de producción: en *Preview* y *Development* deja `pk_test_…` / `sk_test_…` y no pongas `CLERK_AUTHORIZED_PARTIES`. `VITE_CLERK_PUBLISHABLE_KEY` queda incrustada al compilar, así que después de cambiarla hay que volver a desplegar.

`VITE_CONVEX_URL` no hace falta: `npx convex deploy --cmd 'pnpm build'` la inyecta durante el build.

5. **Dominio:** `rasgueo.lcfapps.com` en Vercel (CNAME en Cloudflare, *DNS only*) y en Clerk. `rasgueo.vercel.app` redirige ahí.

### Cuentas al pasar de la instancia de desarrollo a la de producción

Cada instancia de Clerk da ids de usuario distintos. `users.store` reconecta la cuenta anterior cuando el email coincide y Clerk lo marca como verificado (`src/lib/accountLink.ts`), así que el alumno conserva su progreso si vuelve a registrarse con el mismo email. Cada reconexión queda como evento `account_relinked`.

## Previews por PR

`vercel.json` corre `scripts/vercel-build.sh`, que decide según el entorno:

- **Producción:** `npx convex deploy --cmd 'pnpm build'` con la deploy key de prod.
- **Preview con una *Preview Deploy Key* de Convex** (empieza con `preview:`): igual, pero cada rama tiene su propio backend de Convex.
- **Preview sin esa clave** (como está hoy): compila solo el frontend contra el deployment de desarrollo (`modest-dog-345`). No despliega las funciones de la rama, así que la preview sirve para revisar la interfaz, no cambios del backend.

Para tener backend por PR: en Convex crea una *Preview Deploy Key* y ponla como `CONVEX_DEPLOY_KEY` solo en el entorno *Preview* de Vercel. El script la detecta solo.

## Comprobar

- `/` carga y `/perfil` sin sesión redirige a `/entrar`
- Iniciar sesión, completar una lección y verla en otro dispositivo
