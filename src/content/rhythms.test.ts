import { describe, expect, it } from 'vitest'
import { CHORDS } from './chords'
import { RHYTHMS, pickString } from './rhythms'

describe('ritmos', () => {
  it('cada patrón tiene una etiqueta por golpe y llena pulsos completos', () => {
    for (const r of RHYTHMS) {
      expect(r.counts.length, r.id).toBe(r.hits.length)
      expect(r.hits.length % r.perBeat, r.id).toBe(0)
    }
    expect(new Set(RHYTHMS.map((r) => r.id)).size).toBe(RHYTHMS.length)
  })

  it('el bajo y el bajo alterno caen en cuerdas que suenan', () => {
    expect(pickString(CHORDS.G.frets, 'B')).toBe(0)
    expect(pickString(CHORDS.G.frets, 'B2')).toBe(2)
    expect(pickString(CHORDS.C.frets, 'B')).toBe(1)
    expect(pickString(CHORDS.C.frets, 'B2')).toBe(2)
    expect(pickString(CHORDS.D.frets, 'B')).toBe(2)
    expect(pickString(CHORDS.D.frets, 'B2')).toBe(3)
    expect(pickString(CHORDS.D.frets, 1)).toBe(5)
  })
})
