import type { GuitarEngine } from './engine'

export type MetronomeTick = { beat: number; sub: number }

const LOOKAHEAD_S = 0.12
const INTERVAL_MS = 25

/** Metrónomo con compás, subdivisión y acento en el 1, programado con el reloj de audio. */
export class Metronome {
  bpm = 80
  beats = 4
  /** Golpes por tiempo: 1 negras, 2 corcheas, 3 tresillos, 4 semicorcheas. */
  subdivision = 1
  accent = true
  private n = 0
  private nextTime = 0
  private timer: ReturnType<typeof setInterval> | null = null
  private pending: ReturnType<typeof setTimeout>[] = []

  constructor(
    private readonly engine: GuitarEngine,
    private readonly onTick: (tick: MetronomeTick) => void,
  ) {}

  get playing() {
    return this.timer !== null
  }

  start() {
    this.stop()
    this.n = 0
    this.nextTime = this.engine.ctx.currentTime + 0.1
    this.timer = setInterval(() => this.schedule(), INTERVAL_MS)
    this.schedule()
  }

  stop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    this.pending.forEach(clearTimeout)
    this.pending = []
  }

  private schedule() {
    const { ctx } = this.engine
    while (this.timer !== null && this.nextTime < ctx.currentTime + LOOKAHEAD_S) {
      const perBar = this.beats * this.subdivision
      const slot = this.n % perBar
      const tick = { beat: Math.floor(slot / this.subdivision), sub: slot % this.subdivision }
      if (tick.sub === 0) this.engine.click(this.nextTime, this.accent && tick.beat === 0)
      else this.engine.tick(this.nextTime)
      const delay = Math.max(0, (this.nextTime - ctx.currentTime) * 1000)
      this.pending.push(setTimeout(() => this.onTick(tick), delay))
      if (this.pending.length > 64) this.pending.splice(0, 32)
      this.nextTime += 60 / this.bpm / this.subdivision
      this.n++
    }
  }
}

/** Tempo a partir de los últimos toques (tap tempo). Ignora toques de hace más de 2 s. */
export function tapTempo(taps: readonly number[]): number | null {
  const recent: number[] = []
  for (let i = taps.length - 1; i > 0 && recent.length < 4; i--) {
    const gap = taps[i]! - taps[i - 1]!
    if (gap > 2000) break
    recent.push(gap)
  }
  if (!recent.length) return null
  const avg = recent.reduce((a, b) => a + b, 0) / recent.length
  return Math.round(Math.min(240, Math.max(30, 60000 / avg)))
}
