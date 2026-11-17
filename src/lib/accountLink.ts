/**
 * Reconexión de cuentas al pasar de una instancia de Clerk a otra (desarrollo → producción).
 *
 * Cada instancia de Clerk da ids de usuario distintos. Sin esto, quien ya tenía cuenta entraría
 * como usuario nuevo y su progreso quedaría huérfano en Convex. Solo se reconecta por un email
 * que Clerk marca como verificado, para no unir cuentas de dos personas distintas.
 */

export type SessionIdentity = { subject: string; email?: string; emailVerified?: boolean }
export type ExistingUser = { clerkId: string; email?: string }

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

/** Email con el que se puede buscar una cuenta anterior, o null si no es confiable. */
export function verifiedEmail(identity: SessionIdentity): string | null {
  if (identity.emailVerified !== true || !identity.email) return null
  const email = normalizeEmail(identity.email)
  return email.includes('@') ? email : null
}

/** true si `candidate` es la cuenta anterior de esta sesión y se le puede poner el id nuevo. */
export function canRelink(identity: SessionIdentity, candidate: ExistingUser | null): candidate is ExistingUser {
  const email = verifiedEmail(identity)
  if (!email || !candidate?.email) return false
  if (candidate.clerkId === identity.subject) return false
  return normalizeEmail(candidate.email) === email
}

/** `CLERK_AUTHORIZED_PARTIES="https://a.com, https://b.com"` → orígenes válidos; vacío → undefined (sin restricción). */
export function parseAuthorizedParties(raw: string | undefined): string[] | undefined {
  const parties = (raw ?? '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter((s) => /^https?:\/\/[^/\s]+$/.test(s))
  return parties.length ? parties : undefined
}
