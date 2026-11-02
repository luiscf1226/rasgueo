import { describe, expect, it } from 'vitest'
import { BALLAD, eighthSeconds, tickAt } from './practicer'

describe('practicador', () => {
  it('el patrón balada tiene 3 golpes abajo y 3 arriba en 8 corcheas', () => {
    expect(BALLAD).toHaveLength(8)
    expect(BALLAD.filter((d) => d === 'D')).toHaveLength(3)
    expect(BALLAD.filter((d) => d === 'U')).toHaveLength(3)
  })

  it('a 60 bpm una corchea dura medio segundo', () => {
    expect(eighthSeconds(60)).toBe(0.5)
  })

  it('cambia de acorde cada 8 corcheas y vuelve al inicio', () => {
    expect(tickAt(7, 4)).toEqual({ slot: 7, bar: 0 })
    expect(tickAt(8, 4)).toEqual({ slot: 0, bar: 1 })
    expect(tickAt(32, 4)).toEqual({ slot: 0, bar: 0 })
  })
})
