import type { Frets } from '~/content/types'
import type { GuitarEngine } from './engine'

export type SongTick = { step: number; count: number }

const LOOKAHEAD_S = 0.12
const INTERVAL_MS = 25

/** ¿Se rasguea en este tiempo? En 6/8 solo en el 1 y en el 4; en 3/4 y 4/4, en cada tiempo. */
export const strumsOn = (meter: number, count: number) => (meter === 6 ? count % 3 === 0 : true)

/**
 * Toca una canción compás por compás (un acorde por compás) con el reloj de audio.
 * `meter` es el número de tiempos que se cuentan en cada compás.
 */
export class SongPlayer {
  bpm = 60
  metronome = true
  private step = 0
  private count = 0
  private nextTime = 0
  private timer: ReturnType<typeof setInterval> | null = null
  private pending: ReturnType<typeof setTimeout>[] = []

  constructor(
    private readonly engine: GuitarEngine,
    private readonly bars: readonly Frets[],
    private readonly meter: number,
    private readonly onTick: (tick: SongTick) => void,
    private readonly onEnd: () => void,
  ) {}

  get playing() {
    return this.timer !== null
  }

  start(fromStep = 0) {
    this.stop()
    this.step = fromStep
    this.count = 0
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
      const frets = this.bars[this.step]
      const delay = Math.max(0, (this.nextTime - ctx.currentTime) * 1000)
      if (!frets) {
        this.pending.push(setTimeout(() => this.onEnd(), delay))
        if (this.timer) clearInterval(this.timer)
        this.timer = null
        return
      }
      const tick = { step: this.step, count: this.count }
      if (strumsOn(this.meter, this.count)) this.engine.strum(frets, 'D', this.nextTime, this.count === 0 ? 0.8 : 0.55)
      if (this.metronome) this.engine.click(this.nextTime, this.count === 0)
      this.pending.push(setTimeout(() => this.onTick(tick), delay))
      if (this.pending.length > 64) this.pending.splice(0, 32)
      this.nextTime += 60 / this.bpm
      this.count++
      if (this.count === this.meter) {
        this.count = 0
        this.step++
      }
    }
  }
}
