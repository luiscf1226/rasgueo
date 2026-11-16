import type { AuthConfig } from 'convex/server'

// Para activar Clerk (#3):
// 1. npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<tu-app>.clerk.accounts.dev
// 2. Descomenta el proveedor de abajo.
// Convex rechaza el deploy si este archivo menciona la variable antes de que exista.
export default {
  providers: [
    // { domain: process.env.CLERK_JWT_ISSUER_DOMAIN!, applicationID: 'convex' },
  ],
} satisfies AuthConfig
