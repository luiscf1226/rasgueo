import { describe, expect, it } from 'vitest'
import { cents, ksFrequency, ksPeriod, midiToFreq, noteMidi, noteName, OPEN_MIDI } from './pitch'

describe('afinación', () => {
  it('las cuerdas al aire son Mi La Re Sol Si Mi', () => {
    expect(OPEN_MIDI.map((m) => noteName(m).spanish)).toEqual(['Mi', 'La', 'Re', 'Sol', 'Si', 'Mi'])
    expect(midiToFreq(noteMidi(1, 0))).toBeCloseTo(110, 5)
  })

  it('la 3.ª cuerda en el traste 2 es La (A3)', () => {
    expect(noteName(noteMidi(3, 2))).toEqual({ spanish: 'La', letter: 'A3' })
  })

  it.each([44100, 48000])('Karplus-Strong queda a menos de 10 cents en cada cuerda (%i Hz)', (sr) => {
    for (let s = 0; s < 6; s++) {
      for (const fret of [0, 2, 5]) {
        const target = midiToFreq(noteMidi(s, fret))
        const actual = ksFrequency(sr, ksPeriod(sr, target))
        expect(Math.abs(cents(actual, target))).toBeLessThan(10)
      }
    }
  })
})
