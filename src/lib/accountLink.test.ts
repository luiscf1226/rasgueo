import { describe, expect, it } from 'vitest'
import { canRelink, parseAuthorizedParties, verifiedEmail } from './accountLink'

const prod = (email?: string, emailVerified?: boolean) => ({ subject: 'user_prod_1', email, emailVerified })

describe('reconexión de cuentas entre instancias de Clerk', () => {
  it('reconecta la cuenta anterior con el mismo email verificado', () => {
    expect(canRelink(prod('ana@correo.com', true), { clerkId: 'user_dev_9', email: 'ana@correo.com' })).toBe(true)
  })

  it('ignora mayúsculas y espacios del email', () => {
    expect(canRelink(prod(' Ana@Correo.com ', true), { clerkId: 'user_dev_9', email: 'ana@correo.com' })).toBe(true)
  })

  it('no reconecta si el email no está verificado o falta', () => {
    expect(canRelink(prod('ana@correo.com', false), { clerkId: 'user_dev_9', email: 'ana@correo.com' })).toBe(false)
    expect(canRelink(prod('ana@correo.com'), { clerkId: 'user_dev_9', email: 'ana@correo.com' })).toBe(false)
    expect(canRelink(prod(undefined, true), { clerkId: 'user_dev_9', email: 'ana@correo.com' })).toBe(false)
    expect(verifiedEmail(prod('sin-arroba', true))).toBeNull()
  })

  it('no reconecta con otro email, sin cuenta anterior o si ya es la misma', () => {
    expect(canRelink(prod('ana@correo.com', true), { clerkId: 'user_dev_9', email: 'beto@correo.com' })).toBe(false)
    expect(canRelink(prod('ana@correo.com', true), { clerkId: 'user_dev_9' })).toBe(false)
    expect(canRelink(prod('ana@correo.com', true), null)).toBe(false)
    expect(canRelink(prod('ana@correo.com', true), { clerkId: 'user_prod_1', email: 'ana@correo.com' })).toBe(false)
  })
})

describe('CLERK_AUTHORIZED_PARTIES', () => {
  it('sin valor no restringe', () => {
    expect(parseAuthorizedParties(undefined)).toBeUndefined()
    expect(parseAuthorizedParties(' , ')).toBeUndefined()
  })

  it('separa por comas, quita la barra final y descarta lo que no es un origen', () => {
    expect(parseAuthorizedParties('https://rasgueo.lcfapps.com/, http://localhost:3000, rasgueo.lcfapps.com, https://x.com/ruta')).toEqual([
      'https://rasgueo.lcfapps.com',
      'http://localhost:3000',
    ])
  })
})
