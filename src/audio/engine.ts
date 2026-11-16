import type { Frets } from '~/content/types'
import { ksPeriod, midiToFreq, noteMidi } from './pitch'

export type StrumDirection = 'D' | 'U'

type Voice = { src: AudioBufferSourceNode; gain: GainNode }

/**
 * Guitarra sintetizada con Karplus-Strong. Crear después de un gesto del usuario
 * (los navegadores bloquean el audio antes de la primera interacción).
 */
export class GuitarEngine {
  readonly ctx: AudioContext
  private readonly out: GainNode
  private readonly buffers = new Map<number, AudioBuffer>()
  private readonly voices: (Voice | null)[] = Array(6).fill(null)
  capo = 0

  constructor(ctx = new AudioContext()) {
    this.ctx = ctx
    const body = ctx.createBiquadFilter()
    body.type = 'peaking'
    body.frequency.value = 220
    body.Q.value = 1
    body.gain.value = 5
    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 5200
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -18
    comp.ratio.value = 4
    this.out = ctx.createGain()
    this.out.gain.value = 0.55
    this.out.connect(body).connect(lowpass).connect(comp).connect(ctx.destination)
  }

  async resume() {
    if (this.ctx.state === 'suspended') await this.ctx.resume()
  }

  private buffer(freq: number) {
    const sr = this.ctx.sampleRate
    const period = ksPeriod(sr, freq)
    const cached = this.buffers.get(period)
    if (cached) return cached
    const len = Math.floor(sr * 2.8)
    const buf = this.ctx.createBuffer(1, len, sr)
    const d = buf.getChannelData(0)
    let prev = 0
    for (let i = 0; i < period; i++) {
      prev = prev * 0.45 + (Math.random() * 2 - 1) * 0.55
      d[i] = prev
    }
    const damp = freq < 150 ? 0.9985 : 0.997
    for (let i = period; i < len; i++) d[i] = damp * 0.5 * (d[i - period]! + d[i - period + 1]!)
    const fade = Math.floor(sr * 0.15)
    for (let i = 0; i < fade; i++) d[len - 1 - i]! *= i / fade
    this.buffers.set(period, buf)
    return buf
  }

  /** `stringIndex` 0 = 6.ª cuerda. Una nota nueva en la misma cuerda apaga la anterior. */
  pluck(stringIndex: number, fret: number, when = this.ctx.currentTime, velocity = 0.8) {
    const src = this.ctx.createBufferSource()
    src.buffer = this.buffer(midiToFreq(noteMidi(stringIndex, fret, this.capo)))
    const gain = this.ctx.createGain()
    gain.gain.value = velocity
    src.connect(gain).connect(this.out)
    const old = this.voices[stringIndex]
    if (old) {
      old.gain.gain.setTargetAtTime(0, when, 0.025)
      old.src.stop(when + 0.3)
    }
    src.start(when)
    this.voices[stringIndex] = { src, gain }
  }

  /** Toca algo con el capo puesto sin dejar el capo cambiado (el tono se calcula al programar cada nota). */
  withCapo(capo: number, play: () => void) {
    const prev = this.capo
    this.capo = capo
    try {
      play()
    } finally {
      this.capo = prev
    }
  }

  strum(frets: Frets, dir: StrumDirection, when = this.ctx.currentTime + 0.01, velocity?: number) {
    let strings = frets.flatMap((f, i) => (f >= 0 ? [i] : []))
    if (dir === 'U') strings = strings.filter((i) => i >= 2).reverse()
    const gap = dir === 'U' ? 0.012 : 0.017
    const base = velocity ?? (dir === 'U' ? 0.5 : 0.75)
    strings.forEach((s, k) => this.pluck(s, frets[s]!, when + k * gap, base * (0.9 + Math.random() * 0.15)))
  }

  arpeggio(frets: Frets, step = 0.22) {
    const strings = frets.flatMap((f, i) => (f >= 0 ? [i] : []))
    const n = strings.length
    const order = [strings[0], strings[n - 3], strings[n - 2], strings[n - 1], strings[n - 2], strings[n - 3]]
    const t0 = this.ctx.currentTime + 0.02
    order.forEach((s, k) => s !== undefined && this.pluck(s, frets[s]!, t0 + k * step, k === 0 ? 0.8 : 0.6))
  }

  /** Rasgueo apagado (chasquido): la mano derecha golpea las cuerdas silenciadas. */
  chuck(when = this.ctx.currentTime + 0.01) {
    const len = Math.floor(this.ctx.sampleRate * 0.05)
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
    const src = this.ctx.createBufferSource()
    src.buffer = buf
    const band = this.ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 1800
    band.Q.value = 0.8
    const gain = this.ctx.createGain()
    gain.gain.value = 0.9
    src.connect(band).connect(gain).connect(this.out)
    // El golpe también apaga lo que estaba sonando.
    this.voices.forEach((v) => v?.gain.gain.setTargetAtTime(0, when, 0.01))
    src.start(when)
  }

  /** Clic suave para las subdivisiones del metrónomo. */
  tick(when: number) {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.frequency.value = 800
    gain.gain.setValueAtTime(0.0001, when)
    gain.gain.exponentialRampToValueAtTime(0.05, when + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.03)
    osc.connect(gain).connect(this.ctx.destination)
    osc.start(when)
    osc.stop(when + 0.04)
  }

  click(when: number, accent: boolean) {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.frequency.value = accent ? 1600 : 1100
    gain.gain.setValueAtTime(0.0001, when)
    gain.gain.exponentialRampToValueAtTime(accent ? 0.25 : 0.12, when + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.05)
    osc.connect(gain).connect(this.ctx.destination)
    osc.start(when)
    osc.stop(when + 0.06)
  }
}

let engine: GuitarEngine | null = null

/** Instancia única; llamar desde un manejador de clic o tecla. */
export function getEngine() {
  engine ??= new GuitarEngine()
  void engine.resume()
  return engine
}
