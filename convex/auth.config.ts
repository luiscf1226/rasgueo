import type { AuthConfig } from 'convex/server'

// CLERK_JWT_ISSUER_DOMAIN es la Frontend API URL de Clerk (https://<app>.clerk.accounts.dev).
// Debe existir en cada deployment de Convex (dev y prod) o el deploy falla.
// La integración de Convex en Clerk pone aud "convex" en el token de sesión.
export default {
  providers: [
    { domain: process.env.CLERK_JWT_ISSUER_DOMAIN!, applicationID: 'convex' },
  ],
} satisfies AuthConfig
