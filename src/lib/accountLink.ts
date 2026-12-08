/**
 * Reconexión de cuentas al pasar de una instancia de Clerk a otra (desarrollo → producción, o un rollback).
 *
 * Cada instancia de Clerk da ids de usuario distintos. Sin esto, quien ya tenía cuenta entraría
 * como usuario nuevo y su progreso quedaría huérfano en Convex. Reglas:
 * - solo por un email que Clerk marca como verificado (claims `email` y `email_verified` del token
 *   de sesión; hay que añadirlos en Clerk → Sessions → Customize session token);
 * - solo si la cuenta anterior viene de OTRA instancia (otro `iss`). Dentro de la misma instancia
 *   Clerk ya garantiza un email por usuario, así que un email repetido ahí significa que el dueño
 *   anterior lo cambió o borró su cuenta, y reconectar le daría su progreso a otra persona.
 */

export type SessionIdentity = { subject: string; issuer: string; email?: string; emailVerified?: boolean | string }
export type ExistingUser = { clerkId: string; clerkIssuer?: string; email?: string }

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

/** Email con el que se puede buscar una cuenta anterior, o null si no es confiable. */
export function verifiedEmail(identity: Pick<SessionIdentity, 'email' | 'emailVerified'>): string | null {
  // Clerk puede mandar el booleano como string según cómo se escriba el claim.
  if (String(identity.emailVerified) !== 'true' || !identity.email) return null
  const email = normalizeEmail(identity.email)
  return /^[^@\s]+@[^@\s]+$/.test(email) ? email : null
}

/** true si `candidate` es la cuenta de esta persona en otra instancia de Clerk y se le puede poner el id nuevo. */
export function canRelink(identity: SessionIdentity, candidate: ExistingUser | null | undefined): candidate is ExistingUser {
  const email = verifiedEmail(identity)
  if (!email || !candidate?.email) return false
  if (candidate.clerkId === identity.subject) return false
  // Sin issuer guardado no se sabe de qué instancia viene: no se arriesga.
  if (!candidate.clerkIssuer || candidate.clerkIssuer === identity.issuer) return false
  return normalizeEmail(candidate.email) === email
}

/** Primera cuenta reconectable entre las que comparten email. */
export function pickRelinkCandidate<T extends ExistingUser>(identity: SessionIdentity, candidates: T[]): T | null {
  return candidates.find((c) => canRelink(identity, c)) ?? null
}
