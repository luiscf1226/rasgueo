/** Clerk se activa solo cuando hay claves; sin ellas la app funciona sin cuentas y guarda el progreso en el navegador. */
export const CLERK_ENABLED = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY)

export const CONVEX_URL: string | undefined = import.meta.env.VITE_CONVEX_URL

/** Dominio de producción. La instancia de producción de Clerk solo funciona aquí. */
export const PRODUCTION_ORIGIN = 'https://rasgueo.lcfapps.com'

/**
 * Orígenes desde los que Clerk acepta un token de sesión. Con la clave de producción (`pk_live_`)
 * solo vale el dominio propio. Con la de desarrollo no se restringe, porque las previews y el
 * desarrollo local cambian de origen.
 */
export function clerkAuthorizedParties(publishableKey: string | undefined): string[] | undefined {
  return publishableKey?.startsWith('pk_live_') ? [PRODUCTION_ORIGIN] : undefined
}
