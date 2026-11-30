import { describe, expect, it } from 'vitest'
import { clerkAuthorizedParties, PRODUCTION_ORIGIN } from './env'

describe('clerkAuthorizedParties', () => {
  it('limita los tokens al dominio propio con la clave de producción', () => {
    expect(clerkAuthorizedParties('pk_live_abc')).toEqual([PRODUCTION_ORIGIN])
  })

  it('no restringe con la clave de desarrollo ni sin clave', () => {
    expect(clerkAuthorizedParties('pk_test_abc')).toBeUndefined()
    expect(clerkAuthorizedParties(undefined)).toBeUndefined()
  })
})
