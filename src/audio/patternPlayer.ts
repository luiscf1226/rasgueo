import type { Frets } from '~/content/types'
import { pickString, type Hit } from '~/content/rhythms'
import type { GuitarEngine } from './engine'

export type PatternTick = { bar: number; slot: number }

const LOOKAHEAD_S = 0.12
const INTERVAL_MS = 25

/** Toca un golpe del patrón sobre un acorde. */
export function playHit(engine: GuitarEngine, frets: Frets, hit: Hit, when: number, accent = false) {
  if (!hit) return
  if (hit === 'X') return engine.chuck(when)
  if (hit === 'D' || hit === 'U') return engine.strum(frets, hit, when, hit === 'D' ? (accent ? 0.85 : 0.65) : 0.45)
  for (const s of hit) {
    const i = pickString(frets, s)
    if (i !== undefined && frets[i]! >= 0) engine.pluck(i, frets[i]!, when, s === 'B' || s === 'B2' ? 0.8 : 0.6)
  }
}

/** Repite un patrón de ritmo, un compás por acorde, en bucle. */
export class PatternPlayer {
  bpm = 70
  metronome = true
  private n = 0
  private nextTime = 0
  private timer: ReturnType<typeof setInterval> | null = null
  private pending: ReturnType<typeof setTimeout>[] = []

  constructor(
    private readonly engine: GuitarEngine,
    private chords: readonly Frets[],
    private hits: readonly Hit[],
    private perBeat: number,
    private readonly onTick: (tick: PatternTick) => void,
  ) {}

  get playing() {
    return this.timer !== null
  }

  set(chords: readonly Frets[], hits: readonly Hit[], perBeat: number) {
    this.chords = chords
    this.hits = hits
    this.perBeat = perBeat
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
      const slots = this.hits.length
      const slot = this.n % slots
      const bar = Math.floor(this.n / slots) % Math.max(1, this.chords.length)
      const frets = this.chords[bar]
      if (frets) playHit(this.engine, frets, this.hits[slot] ?? null, this.nextTime, slot === 0)
      if (this.metronome && slot % this.perBeat === 0) this.engine.click(this.nextTime, slot === 0)
      const tick = { bar, slot }
      const delay = Math.max(0, (this.nextTime - ctx.currentTime) * 1000)
      this.pending.push(setTimeout(() => this.onTick(tick), delay))
      if (this.pending.length > 64) this.pending.splice(0, 32)
      this.nextTime += 60 / this.bpm / this.perBeat
      this.n++
    }
  }
}
