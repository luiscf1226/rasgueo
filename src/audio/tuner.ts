import { OPEN_MIDI, cents, midiToFreq, noteName } from './pitch'

const MIN_FREQ = 60
const MAX_FREQ = 1000

/**
 * Detecta la frecuencia fundamental por autocorrelación. Devuelve `null` con
 * silencio o sin un tono claro.
 */
export function detectPitch(buf: Float32Array, sampleRate: number): number | null {
  let rms = 0
  for (const x of buf) rms += x * x
  if (Math.sqrt(rms / buf.length) < 0.01) return null

  const minLag = Math.floor(sampleRate / MAX_FREQ)
  const maxLag = Math.min(Math.floor(sampleRate / MIN_FREQ), buf.length >> 1)
  const n = buf.length - maxLag
  const corr = new Float32Array(maxLag + 2)
  for (let lag = 0; lag <= maxLag + 1; lag++) {
    let sum = 0
    for (let i = 0; i < n; i++) sum += buf[i]! * buf[i + lag]!
    corr[lag] = sum
  }

  // Primer pico tras el primer descenso que llegue al 85% del mayor: evita errores de octava hacia abajo.
  let lag = minLag
  while (lag < maxLag && corr[lag]! > corr[lag + 1]!) lag++
  let best = -1
  let bestVal = 0
  for (let i = lag; i <= maxLag; i++) {
    if (corr[i]! > bestVal) {
      bestVal = corr[i]!
      best = i
    }
  }
  if (best < 0 || bestVal < corr[0]! * 0.3) return null
  for (let i = lag; i < best; i++) {
    if (corr[i]! > bestVal * 0.85 && corr[i]! >= corr[i - 1]! && corr[i]! >= corr[i + 1]!) {
      best = i
      break
    }
  }

  // Interpolación parabólica para afinar entre muestras.
  const a = corr[best - 1]!
  const b = corr[best]!
  const c = corr[best + 1]!
  const denom = a - 2 * b + c
  const shift = denom === 0 ? 0 : (0.5 * (a - c)) / denom
  return sampleRate / (best + shift)
}

export type TunerReading = { freq: number; note: string; letter: string; cents: number; stringIndex: number; stringCents: number }

/** Nota más cercana y cuerda al aire más cercana para una frecuencia. */
export function read(freq: number): TunerReading {
  const midi = Math.round(69 + 12 * Math.log2(freq / 440))
  const { spanish, letter } = noteName(midi)
  let stringIndex = 0
  let stringCents = Infinity
  OPEN_MIDI.forEach((m, i) => {
    const c = cents(freq, midiToFreq(m))
    if (Math.abs(c) < Math.abs(stringCents)) {
      stringCents = c
      stringIndex = i
    }
  })
  return { freq, note: spanish, letter, cents: cents(freq, midiToFreq(midi)), stringIndex, stringCents }
}
