import { useEffect, useRef, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { getEngine } from '~/audio/engine'
import { CHORDS } from '~/content/chords'
import { LEVELS, currentExercise, nextLesson } from '~/content/levels'
import { SONGS } from '~/content/songs'
import { PracticePanel } from '~/components/PracticePanel'
import { ChordDiagram, SavedHint, buttonClass } from '~/components/ui'
import { isStringArray, readJson, writeJson } from '~/lib/local'
import { today, usePractice, type PracticeKind } from '~/lib/practice'
import { useProgress } from '~/lib/progress'

export const Route = createFileRoute('/hoy')({
  head: () => ({ meta: [{ title: 'Práctica de hoy · Rasgueo' }] }),
  component: Hoy,
})

type Block = { kind: PracticeKind; title: string; minutes: number; text: string }

const BLOCKS: readonly Block[] = [
  { kind: 'calentamiento', title: 'Calentamiento', minutes: 3, text: 'Toca cada cuerda al aire cuatro veces, de la 6.ª a la 1.ª, y estira los dedos.' },
  { kind: 'acordes', title: 'Acordes', minutes: 7, text: 'Forma cada acorde, revisa que suenen todas las cuerdas y haz cambios de un minuto.' },
  { kind: 'ritmo', title: 'Ritmo', minutes: 7, text: 'Patrón balada con el ejercicio de tu nivel. Si te trabas, baja 4 bpm.' },
  { kind: 'cancion', title: 'Canción', minutes: 3, text: 'Un fragmento de la meta, siempre, aunque todavía no te salga completo.' },
]

const doneKey = (day: string) => `rasgueo-hoy-${day}`

function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    navigator.wakeLock.request('screen').then((l) => (lock = l)).catch(() => undefined)
    return () => void lock?.release().catch(() => undefined)
  }, [active])
}

function Hoy() {
  const { done } = useProgress()
  const { summary, log, synced } = usePractice()
  const [day] = useState(today)
  const [finished, setFinished] = useState<string[]>([])
  const [running, setRunning] = useState<PracticeKind | null>(null)
  const [left, setLeft] = useState(0)
  const startedRef = useRef<{ kind: PracticeKind; minutes: number } | null>(null)

  useEffect(() => setFinished(readJson(doneKey(day), [], isStringArray)), [day])
  useWakeLock(running !== null)

  const finish = (kind: PracticeKind, minutes: number) => {
    setRunning(null)
    startedRef.current = null
    void log(kind, minutes)
    setFinished((prev) => {
      const next = [...new Set([...prev, kind])]
      writeJson(doneKey(day), next)
      return next
    })
  }

  // El intervalo lee el bloque y los segundos desde refs para no registrar minutos dos veces.
  const leftRef = useRef(0)
  const finishRef = useRef(finish)
  finishRef.current = finish
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      leftRef.current -= 1
      setLeft(leftRef.current)
      const b = startedRef.current
      if (leftRef.current <= 0 && b) finishRef.current(b.kind, b.minutes)
    }, 1000)
    return () => clearInterval(t)
  }, [running])

  const start = (b: Block) => {
    startedRef.current = { kind: b.kind, minutes: b.minutes }
    leftRef.current = b.minutes * 60
    setLeft(leftRef.current)
    setRunning(b.kind)
  }

  const next = nextLesson(done)
  const level = next?.level ?? LEVELS[LEVELS.length - 1]!
  const exercise = currentExercise(done)
  const chordLevel = [...LEVELS].slice(0, level.number + 1).reverse().find((l) => l.newChords.length) ?? LEVELS[1]!
  const song = SONGS.find((s) => (s.level ?? 0) >= Math.max(4, level.number)) ?? SONGS[0]!
  const total = BLOCKS.reduce((n, b) => n + b.minutes, 0)
  const doneMinutes = BLOCKS.filter((b) => finished.includes(b.kind)).reduce((n, b) => n + b.minutes, 0)

  return (
    <main className="wrap grid gap-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold">Práctica de hoy</h1>
          <p className="mt-2 text-muted">
            {total} minutos en cuatro partes. Vas en el nivel {level.number}: {level.title}.
            {next && (
              <>
                {' '}Siguiente lección: <Link to="/leccion/$lessonId" params={{ lessonId: next.id }} className="font-semibold text-sky hover:underline">{next.title}</Link>
              </>
            )}
          </p>
        </div>
        <dl className="flex gap-6 font-mono text-sm">
          <div><dt className="text-muted">Hoy</dt><dd className="text-2xl font-semibold">{summary?.todayMinutes ?? 0} min</dd></div>
          <div><dt className="text-muted">Semana</dt><dd className="text-2xl font-semibold">{summary?.weekMinutes ?? 0} min</dd></div>
          <div><dt className="text-muted">Racha</dt><dd className="text-2xl font-semibold">{summary?.streak ?? 0} d</dd></div>
        </dl>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-3 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={doneMinutes} aria-valuemin={0} aria-valuemax={total} aria-label="Minutos de hoy">
          {BLOCKS.map((b) => (
            <div key={b.kind} style={{ flex: b.minutes }} className={`border-r-2 border-bg last:border-0 ${finished.includes(b.kind) ? 'bg-brass' : ''}`} />
          ))}
        </div>
        <SavedHint synced={synced} />
      </div>

      <ol className="grid gap-4">
        {BLOCKS.map((b) => {
          const isDone = finished.includes(b.kind)
          const isRunning = running === b.kind
          return (
            <li key={b.kind} className={`grid gap-3 rounded-lg border bg-surface p-4 ${isRunning ? 'border-brass' : 'border-line'}`}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl font-bold">{b.title}</h2>
                <span className="font-mono text-sm text-muted">{b.minutes} min</span>
                {isDone && <span className="font-mono text-xs font-semibold text-brass uppercase">Hecho</span>}
                <div className="ml-auto flex items-center gap-2">
                  {isRunning ? (
                    <>
                      <span className="font-mono text-lg tabular-nums" aria-live="off">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
                      <button onClick={() => finish(b.kind, b.minutes)} className={buttonClass.secondary}>Terminé</button>
                    </>
                  ) : (
                    <button onClick={() => start(b)} disabled={running !== null} className={isDone ? buttonClass.secondary : buttonClass.primary}>
                      {isDone ? 'Repetir' : 'Empezar'}
                    </button>
                  )}
                </div>
              </div>
              <p className="text-muted">{b.text}</p>
              {b.kind === 'calentamiento' && (
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <button key={i} onClick={() => getEngine().pluck(i, 0)} className={buttonClass.secondary}>Cuerda {6 - i}</button>
                  ))}
                </div>
              )}
              {b.kind === 'acordes' && (
                <div className="flex flex-wrap gap-2">{chordLevel.newChords.map((id) => <ChordDiagram key={id} chord={CHORDS[id]} />)}</div>
              )}
              {b.kind === 'ritmo' && <PracticePanel progression={exercise.progression} bpm={exercise.bpm} fixed />}
              {b.kind === 'cancion' && (
                <Link to="/canciones/$slug" params={{ slug: song.slug }} className="justify-self-start font-semibold text-sky hover:underline">
                  Abrir “{song.title}” →
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </main>
  )
}
