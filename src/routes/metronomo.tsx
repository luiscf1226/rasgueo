import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { getEngine } from '~/audio/engine'
import { Metronome, tapTempo, type MetronomeTick } from '~/audio/metronome'
import { buttonClass } from '~/components/ui'

export const Route = createFileRoute('/metronomo')({
  head: () => ({ meta: [{ title: 'Metrónomo · Rasgueo' }] }),
  component: MetronomoPage,
})

const SUBDIVISIONS = [
  [1, 'Negras'],
  [2, 'Corcheas'],
  [3, 'Tresillos'],
  [4, 'Semicorcheas'],
] as const

function MetronomoPage() {
  const [bpm, setBpm] = useState(80)
  const [beats, setBeats] = useState(4)
  const [subdivision, setSubdivision] = useState(1)
  const [accent, setAccent] = useState(true)
  const [tick, setTick] = useState<MetronomeTick | null>(null)
  const metro = useRef<Metronome | null>(null)
  const taps = useRef<number[]>([])

  useEffect(() => () => metro.current?.stop(), [])
  useEffect(() => {
    const m = metro.current
    if (!m) return
    m.bpm = bpm
    m.beats = beats
    m.subdivision = subdivision
    m.accent = accent
  }, [bpm, beats, subdivision, accent])

  const toggle = () => {
    if (metro.current?.playing) {
      metro.current.stop()
      setTick(null)
      return
    }
    const m = new Metronome(getEngine(), setTick)
    Object.assign(m, { bpm, beats, subdivision, accent })
    metro.current = m
    m.start()
  }
  const tap = () => {
    taps.current = [...taps.current.slice(-7), performance.now()]
    const t = tapTempo(taps.current)
    if (t) setBpm(t)
  }
  const nudge = (d: number) => setBpm((b) => Math.min(240, Math.max(30, b + d)))

  return (
    <main className="wrap grid max-w-2xl gap-6 py-12">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Metrónomo</h1>
        <p className="mt-2 text-muted">Practica siempre con pulso. Sube 5 bpm solo cuando el ejercicio salga cuatro veces seguidas sin errores.</p>
      </div>
      <section className="grid gap-5 rounded-lg border border-line bg-surface p-6" aria-label="Metrónomo">
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => nudge(-5)} className={buttonClass.secondary} aria-label="Bajar 5 bpm">−5</button>
          <div className="text-center">
            <div className="font-display text-7xl font-extrabold tabular-nums">{bpm}</div>
            <div className="font-mono text-sm text-muted">bpm</div>
          </div>
          <button onClick={() => nudge(5)} className={buttonClass.secondary} aria-label="Subir 5 bpm">+5</button>
        </div>
        <input type="range" min={30} max={240} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} aria-label="Tempo" />
        <div className="flex justify-center gap-2" aria-hidden>
          {Array.from({ length: beats }, (_, b) => (
            <span
              key={b}
              className={`size-10 rounded-full border-2 transition-colors ${tick?.beat === b ? (b === 0 && accent ? 'border-brass bg-brass' : 'border-ink bg-ink') : 'border-line'}`}
            />
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={toggle} aria-pressed={tick !== null} className={`${buttonClass.primary} px-8 aria-pressed:bg-brass aria-pressed:text-brass-ink`}>
            {tick !== null ? '■ Detener' : '▶ Empezar'}
          </button>
          <button onClick={tap} className={buttonClass.secondary}>Tap tempo</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-semibold">
            Tiempos por compás
            <select value={beats} onChange={(e) => setBeats(Number(e.target.value))} className="rounded-lg border border-line bg-surface p-2 font-normal">
              {[2, 3, 4, 5, 6, 7].map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Subdivisión
            <select value={subdivision} onChange={(e) => setSubdivision(Number(e.target.value))} className="rounded-lg border border-line bg-surface p-2 font-normal">
              {SUBDIVISIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold">
            <input type="checkbox" checked={accent} onChange={(e) => setAccent(e.target.checked)} className="size-4 accent-[var(--brass)]" />
            Acento en el 1
          </label>
        </div>
      </section>
      <section className="grid gap-2 text-sm text-muted">
        <h2 className="font-display text-xl font-bold text-ink">Tempos de referencia</h2>
        <p>Balada 60–80 · Pop 90–120 · Rock 110–140 · Cumbia 90–100 · Vals 3/4 90–180. Para escalas y arañas, empieza en 60 con corcheas.</p>
      </section>
    </main>
  )
}
