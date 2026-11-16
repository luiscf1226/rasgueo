import { describe, expect, it } from 'vitest'
import { OPEN_MIDI, cents, midiToFreq } from './pitch'
import { detectPitch, read } from './tuner'

const SR = 48000
const wave = (freq: number, harmonics = [1], len = 4096) => {
  const buf = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    buf[i] = harmonics.reduce((sum, amp, h) => sum + amp * Math.sin((2 * Math.PI * freq * (h + 1) * i) / SR), 0) * 0.3
  }
  return buf
}

describe('afinador', () => {
  it('detecta las 6 cuerdas al aire con menos de 5 cents de error', () => {
    for (const m of OPEN_MIDI) {
      const f = midiToFreq(m)
      // Tono de guitarra: fundamental con armónicos fuertes (el 2.º más fuerte que el 1.º).
      const got = detectPitch(wave(f, [0.6, 1, 0.5, 0.3]), SR)
      expect(got, `midi ${m}`).not.toBeNull()
      expect(Math.abs(cents(got!, f)), `midi ${m}`).toBeLessThan(5)
    }
  })

  it('devuelve null con silencio', () => {
    expect(detectPitch(new Float32Array(4096), SR)).toBeNull()
  })

  it('una cuerda La un poco baja se lee como La, 5.ª cuerda, desafinada hacia abajo', () => {
    const r = read(108)
    expect(r.note).toBe('La')
    expect(r.stringIndex).toBe(1)
    expect(r.stringCents).toBeLessThan(-25)
  })
})
