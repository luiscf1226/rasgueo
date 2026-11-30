import { describe, expect, it } from 'vitest'
import { canRelink, pickRelinkCandidate, verifiedEmail } from './accountLink'

const PROD = 'https://clerk.rasgueo.lcfapps.com'
const DEV = 'https://accurate-grouse-1603.clerk.accounts.dev'

const prod = (email?: string, emailVerified?: boolean | string) => ({ subject: 'user_prod_1', issuer: PROD, email, emailVerified })
const devUser = (email?: string) => ({ clerkId: 'user_dev_9', clerkIssuer: DEV, email })

describe('reconexión de cuentas entre instancias de Clerk', () => {
  it('reconecta la cuenta de la otra instancia con el mismo email verificado', () => {
    expect(canRelink(prod('ana@correo.com', true), devUser('ana@correo.com'))).toBe(true)
  })

  it('acepta email_verified como string y ignora mayúsculas y espacios', () => {
    expect(canRelink(prod(' Ana@Correo.com ', 'true'), devUser('ana@correo.com'))).toBe(true)
  })

  it('no reconecta si el email no está verificado, falta o es inválido', () => {
    expect(canRelink(prod('ana@correo.com', false), devUser('ana@correo.com'))).toBe(false)
    expect(canRelink(prod('ana@correo.com', 'false'), devUser('ana@correo.com'))).toBe(false)
    expect(canRelink(prod('ana@correo.com'), devUser('ana@correo.com'))).toBe(false)
    expect(canRelink(prod(undefined, true), devUser('ana@correo.com'))).toBe(false)
    expect(verifiedEmail(prod('sin-arroba', true))).toBeNull()
  })

  it('no reconecta con otro email, sin cuenta anterior o si ya es la misma', () => {
    expect(canRelink(prod('ana@correo.com', true), devUser('beto@correo.com'))).toBe(false)
    expect(canRelink(prod('ana@correo.com', true), devUser())).toBe(false)
    expect(canRelink(prod('ana@correo.com', true), null)).toBe(false)
    expect(canRelink(prod('ana@correo.com', true), { clerkId: 'user_prod_1', clerkIssuer: DEV, email: 'ana@correo.com' })).toBe(false)
  })

  it('no reconecta dentro de la misma instancia ni si no se sabe de qué instancia viene', () => {
    // Otra persona en producción que antes tuvo ese email: no se le entrega su progreso.
    expect(canRelink(prod('ana@correo.com', true), { clerkId: 'user_prod_2', clerkIssuer: PROD, email: 'ana@correo.com' })).toBe(false)
    expect(canRelink(prod('ana@correo.com', true), { clerkId: 'user_dev_9', email: 'ana@correo.com' })).toBe(false)
  })

  it('elige la primera cuenta reconectable entre varias con el mismo email', () => {
    const same = { clerkId: 'user_prod_2', clerkIssuer: PROD, email: 'ana@correo.com' }
    const dev = devUser('ana@correo.com')
    expect(pickRelinkCandidate(prod('ana@correo.com', true), [same, dev])).toBe(dev)
    expect(pickRelinkCandidate(prod('ana@correo.com', true), [same])).toBeNull()
  })
})
