# Deploy a producción

Frontend en Vercel (Nitro detecta Vercel al compilar) y backend en el deployment de producción de Convex. Un push a `main` despliega los dos juntos.

## Estado actual

Publicado en **https://rasgueo.lcfapps.com**. `rasgueo.vercel.app` redirige ahí (308): con `pk_live` no se puede iniciar sesión en `*.vercel.app`. El proyecto de Vercel está conectado al repo: cada PR genera una preview y un push a `main` despliega producción.

- Convex prod: `colorless-snail-579`, con su deploy key `vercel-rasgueo` en Vercel.
- Dominio: `rasgueo.lcfapps.com`, un CNAME en Cloudflare (zona `lcfapps.com`, *DNS only*) hacia Vercel.
- Clerk: producción usa la instancia de producción de la app "Rasgueo" en `rasgueo.lcfapps.com` (Frontend API `https://clerk.rasgueo.lcfapps.com`, claves `pk_live_…` / `sk_live_…` solo en el entorno *Production* de Vercel). Las previews y el desarrollo local siguen con la instancia de **desarrollo** (`accurate-grouse-1603`), porque `pk_live` solo funciona en el dominio propio. Ver [Cambio a Clerk de producción](#cambio-a-clerk-de-producción) (#37).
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
| `ENABLE_EXPERIMENTAL_COREPACK` | `1` |

`pk_live` solo funciona en el dominio de producción: en *Preview* y *Development* deja `pk_test_…` / `sk_test_…`. `VITE_CLERK_PUBLISHABLE_KEY` queda incrustada al compilar, así que después de cambiarla hay que volver a desplegar.

`VITE_CONVEX_URL` no hace falta: `npx convex deploy --cmd 'pnpm build'` la inyecta durante el build.

5. **Dominio:** `rasgueo.lcfapps.com` en Vercel (CNAME en Cloudflare, *DNS only*) y en Clerk. `rasgueo.vercel.app` redirige ahí.

### Cuentas al pasar de una instancia de Clerk a otra

Cada instancia de Clerk da ids de usuario distintos. `users.store` reconecta la cuenta anterior (`src/lib/accountLink.ts`) cuando:

- el token trae un email que Clerk marca como verificado, y
- la cuenta anterior tiene ese email y viene de **otra** instancia (`clerkIssuer` distinto). Dentro de la misma instancia no se reconecta nunca: un email repetido ahí es de otra persona.

Así el alumno conserva su progreso si vuelve a registrarse con el mismo email (también sirve para un rollback). Cada reconexión queda como evento `account_relinked`. `clerkIssuer` se guarda en cada inicio de sesión; las cuentas que no han vuelto a entrar desde este cambio no se pueden reconectar.

**Requisito en Clerk** (cada instancia: desarrollo y producción): la integración de Convex solo añade `aud`. Para que lleguen el email y el nombre, en *Sessions → Customize session token* guarda estos claims:

```json
{
  "name": "{{user.full_name}}",
  "email": "{{user.primary_email_address}}",
  "email_verified": "{{user.email_verified}}",
  "picture": "{{user.image_url}}"
}
```

Sin ellos la app funciona igual, pero los usuarios quedan como "Alumno", sin email ni foto, y no se reconecta nada.

## Cambio a Clerk de producción

Hecho para #37. Si hay que repetirlo (otra instancia u otro dominio):

1. **Vercel:** *Settings → Domains* → agrega `rasgueo.lcfapps.com` al proyecto `rasgueo`. Vercel muestra el CNAME que espera.
2. **Cloudflare** (zona `lcfapps.com`, *DNS → Records*), todos con el proxy apagado (nube gris, *DNS only*):
   - `rasgueo` → CNAME que muestra Vercel.
   - Los registros que muestra Clerk en *Configure → Domains* de la instancia de producción: `clerk.rasgueo`, `accounts.rasgueo`, `clkmail.rasgueo` y los dos `…_domainkey.rasgueo`. Copia los valores exactos del dashboard.
3. **Clerk:** *Create production instance* clonando desarrollo, dominio `rasgueo.lcfapps.com`. Luego *Integrations → Convex* → activar (pone `aud: "convex"` en el token). Espera a que los registros DNS queden verificados y los certificados emitidos.
4. **Convex prod:** `npx convex env set --prod CLERK_JWT_ISSUER_DOMAIN https://clerk.rasgueo.lcfapps.com`. Convex dev sigue con `https://accurate-grouse-1603.clerk.accounts.dev`.
5. **Vercel**, solo *Production*: `VITE_CLERK_PUBLISHABLE_KEY=pk_live_…` y `CLERK_SECRET_KEY=sk_live_…`. Después, redeploy de producción sin caché: Vite incrusta la clave pública al compilar.

6. **Vercel:** *Settings → Domains* → `rasgueo.vercel.app` → *Redirect to* `rasgueo.lcfapps.com` (308).

Los pasos 4 a 6 van juntos: entre uno y otro el inicio de sesión falla.

Con `pk_live`, `clerkMiddleware` solo acepta tokens emitidos para `https://rasgueo.lcfapps.com` (`authorizedParties` en `src/lib/env.ts`). Un token de otro origen no da error: Clerk trata la sesión como cerrada. Si cambia el dominio, cambia `PRODUCTION_ORIGIN`.

La instancia de producción da ids de usuario nuevos. Cuando se hizo el cambio, la tabla `users` de Convex prod estaba vacía, así que no hubo progreso que migrar. Para cambios futuros (u otro rollback) está la reconexión por email de arriba.

## Previews por PR

`vercel.json` corre `scripts/vercel-build.sh`, que decide según el entorno:

- **Producción:** `npx convex deploy --cmd 'pnpm build'` con la deploy key de prod.
- **Preview con una *Preview Deploy Key* de Convex** (empieza con `preview:`): igual, pero cada rama tiene su propio backend de Convex.
- **Preview sin esa clave** (como está hoy): compila solo el frontend contra el deployment de desarrollo (`modest-dog-345`). No despliega las funciones de la rama, así que la preview sirve para revisar la interfaz, no cambios del backend.

Para tener backend por PR: en Convex crea una *Preview Deploy Key* y ponla como `CONVEX_DEPLOY_KEY` solo en el entorno *Preview* de Vercel. El script la detecta solo.

## Comprobar

- `/` carga y el HTML lleva `pk_live_`, sin la etiqueta "Development mode"
- `https://clerk.rasgueo.lcfapps.com/.well-known/openid-configuration` responde con `issuer` = `https://clerk.rasgueo.lcfapps.com`
- `/perfil` sin sesión redirige a `/entrar`
- Iniciar sesión, completar una lección y verla en otro dispositivo
