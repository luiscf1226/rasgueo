import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { getEngine } from '~/audio/engine'
import { noteMidi } from '~/audio/pitch'
import { GuitarDiagram } from '~/components/GuitarDiagram'
import { buttonClass } from '~/components/ui'
import { readJson, writeJson } from '~/lib/local'

export const Route = createFileRoute('/entrenador')({
  head: () => ({ meta: [{ title: 'Entrenador de notas · Rasgueo' }] }),
  component: Entrenador,
})

const NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'] as const
const NATURAL = [0, 2, 4, 5, 7, 9, 11]
const BEST_KEY = 'rasgueo-entrenador-record'

type Q = { s: number; f: number }
type Mode = 'bajos' | 'todas'

const pcOf = (q: Q) => noteMidi(q.s, q.f) % 12

function randomQuestion(mode: Mode, naturals: boolean, prev?: Q): Q {
  for (;;) {
    const s = mode === 'bajos' ? Math.floor(Math.random() * 2) : Math.floor(Math.random() * 6)
    const f = Math.floor(Math.random() * 13)
    const q = { s, f }
    if (naturals && !NATURAL.includes(pcOf(q))) continue
    if (prev && prev.s === s && prev.f === f) continue
    return q
  }
}

function Entrenador() {
  const [mode, setMode] = useState<Mode>('bajos')
  const [naturals, setNaturals] = useState(true)
  const [q, setQ] = useState<Q>({ s: 0, f: 5 })
  const [answer, setAnswer] = useState<{ pc: number; ok: boolean } | null>(null)
  const [score, setScore] = useState({ ok: 0, total: 0, streak: 0 })
  const [best, setBest] = useState(0)
  useEffect(() => setBest(readJson(BEST_KEY, 0, (v): v is number => typeof v === 'number')), [])
  useEffect(() => {
    setAnswer(null)
    setQ(randomQuestion(mode, naturals))
  }, [mode, naturals])

  const choose = (pc: number) => {
    if (answer) return
    const ok = pc === pcOf(q)
    getEngine().pluck(q.s, q.f)
    setAnswer({ pc, ok })
    setScore((s) => {
      const streak = ok ? s.streak + 1 : 0
      if (streak > best) {
        setBest(streak)
        writeJson(BEST_KEY, streak)
      }
      return { ok: s.ok + (ok ? 1 : 0), total: s.total + 1, streak }
    })
  }
  const next = () => {
    setAnswer(null)
    setQ((prev) => randomQuestion(mode, naturals, prev))
  }

  const options = naturals ? NATURAL : NAMES.map((_, i) => i)
  return (
    <main className="wrap grid max-w-4xl gap-6 py-12">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Entrenador de notas</h1>
        <p className="mt-2 max-w-2xl text-muted">¿Qué nota es la que está marcada? Saber las notas de las cuerdas 6 y 5 te deja encontrar cualquier cejilla y cualquier power chord.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <div className="inline-flex gap-0.5 rounded-full bg-line/60 p-[3px]" role="group" aria-label="Cuerdas">
          {([['bajos', 'Cuerdas 6 y 5'], ['todas', 'Todas las cuerdas']] as const).map(([m, l]) => (
            <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className="rounded-full px-3 py-1.5 font-semibold text-muted aria-pressed:bg-surface aria-pressed:text-ink">{l}</button>
          ))}
        </div>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" checked={naturals} onChange={(e) => setNaturals(e.target.checked)} className="size-4 accent-[var(--brass)]" />
          Solo notas naturales
        </label>
        <dl className="ml-auto flex gap-5 font-mono">
          <div><dt className="text-muted">Aciertos</dt><dd className="text-xl font-semibold">{score.ok}/{score.total}</dd></div>
          <div><dt className="text-muted">Racha</dt><dd className="text-xl font-semibold">{score.streak}</dd></div>
          <div><dt className="text-muted">Récord</dt><dd className="text-xl font-semibold">{best}</dd></div>
        </dl>
      </div>
      <GuitarDiagram notes={[{ s: q.s, f: q.f, label: answer ? NAMES[pcOf(q)] : '?' }]} active={0} notesLabel={`Cuerda ${6 - q.s}, traste ${q.f}. ¿Qué nota es?`} />
      <p className="text-center font-semibold" aria-live="polite">
        {answer
          ? answer.ok
            ? `¡Correcto! Es ${NAMES[pcOf(q)]}.`
            : `Era ${NAMES[pcOf(q)]} (elegiste ${NAMES[answer.pc]}).`
          : `Cuerda ${6 - q.s}, traste ${q.f}`}
      </p>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {options.map((pc) => (
          <button
            key={pc}
            onClick={() => choose(pc)}
            disabled={answer !== null}
            className={`rounded-lg border-[1.5px] px-3 py-3 font-display text-lg font-bold ${
              answer && pc === pcOf(q) ? 'border-brass bg-brass text-brass-ink' : answer?.pc === pc ? 'border-ink bg-ink text-bg' : 'border-line bg-surface'
            }`}
          >
            {NAMES[pc]}
          </button>
        ))}
      </div>
      <button onClick={next} disabled={!answer} className={`${buttonClass.primary} justify-self-center px-8`}>Siguiente nota →</button>
    </main>
  )
}
