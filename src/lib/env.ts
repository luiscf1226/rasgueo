/** Clerk se activa solo cuando hay claves; sin ellas la app funciona sin cuentas y guarda el progreso en el navegador. */
export const CLERK_ENABLED = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY)

export const CONVEX_URL: string | undefined = import.meta.env.VITE_CONVEX_URL
