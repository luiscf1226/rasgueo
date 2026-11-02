import type { Frets } from '~/content/types'
import type { GuitarEngine, StrumDirection } from './engine'

/** Patrón balada en corcheas: 1 y 2 y 3 y 4 y → ↓ · ↓ ↑ · ↑ ↓ ↑ */
export const BALLAD: readonly (StrumDirection | null)[] = ['D', null, 'D', 'U', null, 'U', 'D', 'U']
export const COUNTS = ['1', 'y', '2', 'y', '3', 'y', '4', 'y'] as const

export const eighthSeconds = (bpm: number) => 60 / bpm / 2

export type Tick = { slot: number; bar: number }

/** Posición de la corchea `n` (desde 0) dentro de una progresión de `bars` compases. */
export const tickAt = (n: number, bars: number): Tick => ({ slot: n % 8, bar: Math.floor(n / 8) % bars })

const LOOKAHEAD_S = 0.12
const INTERVAL_MS = 25

/**
 * Toca una progresión, un compás por acorde, programando con el reloj de audio
 * (no con setInterval) para que no haya deriva.
 */
export class Practicer {
  bpm = 72
  metronome = true
  private n = 0
  private nextTime = 0
  private timer: ReturnType<typeof setInterval> | null = null
  private pending: ReturnType<typeof setTimeout>[] = []

  constructor(
    private readonly engine: GuitarEngine,
    private chords: readonly Frets[],
    private readonly onTick: (tick: Tick) => void,
  ) {}

  get playing() {
    return this.timer !== null
  }

  setChords(chords: readonly Frets[]) {
    this.chords = chords
  }

  start() {
    if (this.timer) return
    this.n = 0
    this.nextTime = this.engine.ctx.currentTime + 0.1
    this.schedule()
    this.timer = setInterval(() => this.schedule(), INTERVAL_MS)
  }

  stop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    this.pending.forEach(clearTimeout)
    this.pending = []
  }

  private schedule() {
    const { ctx } = this.engine
    while (this.nextTime < ctx.currentTime + LOOKAHEAD_S) {
      const tick = tickAt(this.n, this.chords.length)
      const dir = BALLAD[tick.slot]
      const frets = this.chords[tick.bar]
      if (dir && frets) this.engine.strum(frets, dir, this.nextTime)
      if (this.metronome && tick.slot % 2 === 0) this.engine.click(this.nextTime, tick.slot === 0)
      const delay = Math.max(0, (this.nextTime - ctx.currentTime) * 1000)
      this.pending.push(setTimeout(() => this.onTick(tick), delay))
      if (this.pending.length > 64) this.pending.splice(0, 32)
      this.nextTime += eighthSeconds(this.bpm)
      this.n++
    }
  }
}
