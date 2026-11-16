import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { getEngine } from '~/audio/engine'
import { CHORDS, isChordId, type ChordId } from '~/content/chords'
import { BASICS, PLAN, PLAN_MINUTES, type PlanDay } from '~/content/plan'
import { findProgression, findSong } from '~/content/songs'
import { FINGERS, GuitarDiagram } from '~/components/GuitarDiagram'
import { ProgressBar, Tag, buttonClass } from '~/components/ui'
import { isStringArray, readJson, writeJson } from '~/lib/local'
import { usePractice } from '~/lib/practice'

export const Route = createFileRoute('/plan')({
  head: () => ({ meta: [{ title: 'Plan de 2 semanas · Rasgueo' }] }),
  component: Plan,
})

const KEY = 'rasgueo-plan'
const STEP_NAMES = ['Calentamiento', 'Acordes', 'Ritmo', 'Canción'] as const
const KINDS = ['calentamiento', 'acordes', 'ritmo', 'cancion'] as const

function Plan() {
  const { log } = usePractice()
  const [done, setDone] = useState<string[]>([])
  useEffect(() => setDone(readJson(KEY, [], isStringArray)), [])
  const current = PLAN.find((d) => !done.includes(String(d.day)))
  const [open, setOpen] = useState<number | null>(null)
  const shown = open ?? current?.day ?? null

  const toggle = (day: number) => {
    const id = String(day)
    const finishing = !done.includes(id)
    // Al terminar un día cuentan sus 20 minutos para la racha.
    if (finishing) KINDS.forEach((kind, i) => void log(kind, PLAN_MINUTES[i]!))
    const next = finishing ? [...done, id] : done.filter((x) => x !== id)
    writeJson(KEY, next.length ? next : undefined)
    setDone(next)
    if (finishing) setOpen(null)
  }

  return (
    <main className="wrap grid gap-6 py-12">
      <div className="grid gap-3">
        <div><Tag tone="sky">Ya tengo guitarra</Tag></div>
        <h1 className="font-display max-w-3xl text-4xl font-extrabold text-balance">Plan de 2 semanas: 20 minutos al día</h1>
        <p className="max-w-2xl text-muted">
          Catorce días para pasar de cero a tocar canciones completas: Cumpleaños feliz, Perfect, Just the Way You Are,
          Little Things, Enamorados y Amor real. Todo con acordes abiertos y capo, sin cejilla. Un día por sesión; si fallas un día, sigue donde te quedaste.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-sm text-muted">{done.length} de {PLAN.length} días</span>
        <ProgressBar value={(done.length / PLAN.length) * 100} label="Avance del plan" />
      </div>
      {current ? (
        <p className="rounded-lg bg-brass-soft px-4 py-3 font-semibold">
          Hoy toca el día {current.day}: {current.title}. Meta: {current.goal}
        </p>
      ) : (
        <p className="rounded-lg bg-brass-soft px-4 py-3 font-semibold">¡Terminaste el plan! Sigue con la ruta completa o repite tus canciones favoritas.</p>
      )}

      <Basics open={!done.length} />

      {[1, 2].map((week) => (
        <section key={week} className="grid gap-3" aria-label={`Semana ${week}`}>
          <h2 className="font-display text-2xl font-bold">Semana {week}</h2>
          <ol className="grid gap-3">
            {PLAN.filter((d) => Math.ceil(d.day / 7) === week).map((d) => (
              <DayCard
                key={d.day}
                day={d}
                isDone={done.includes(String(d.day))}
                isToday={d.day === current?.day}
                expanded={d.day === shown}
                onExpand={() => setOpen(d.day === shown ? -1 : d.day)}
                onToggle={() => toggle(d.day)}
              />
            ))}
          </ol>
        </section>
      ))}
      <p className="text-sm text-muted">El avance del plan se guarda en este navegador. Los minutos cuentan para tu racha.</p>
    </main>
  )
}

function DayCard({ day, isDone, isToday, expanded, onExpand, onToggle }: {
  day: PlanDay
  isDone: boolean
  isToday: boolean
  expanded: boolean
  onExpand: () => void
  onToggle: () => void
}) {
  const song = day.song ? findSong(day.song) : undefined
  const prog = findProgression(day.exercise.progression)
  return (
    <li className={`grid gap-3 rounded-lg border bg-surface p-4 ${isToday ? 'border-brass' : 'border-line'}`}>
      <div className="flex flex-wrap items-center gap-3">
        <span className={`grid size-10 place-items-center rounded-full border-2 font-display text-lg font-extrabold ${isDone ? 'border-brass bg-brass text-brass-ink' : 'border-line'}`} aria-hidden>
          {day.day}
        </span>
        <button onClick={onExpand} aria-expanded={expanded} className="text-left">
          <h3 className="font-display text-xl font-bold">Día {day.day} · {day.title}</h3>
        </button>
        {isToday && <Tag>Hoy</Tag>}
        {song && <span className="text-sm text-muted">{song.title}</span>}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={isDone} onChange={onToggle} className="size-4 accent-[var(--brass)]" />
          Hecho
        </label>
      </div>
      {expanded && (
        <div className="grid gap-4">
          <p className="border-l-[3px] border-brass bg-brass-soft px-3 py-2 text-sm"><b className="block font-mono text-[11px] tracking-wider text-brass uppercase">Meta del día</b>{day.goal}</p>
          <ol className="grid gap-1.5">
            {day.steps.map((text, i) => (
              <li key={i} className="flex gap-3 border-t border-line pt-1.5 text-sm">
                <span className="w-28 shrink-0 font-semibold">{STEP_NAMES[i]}</span>
                <span className="flex-1 text-muted">{text}</span>
                <span className="font-mono text-muted">{PLAN_MINUTES[i]} min</span>
              </li>
            ))}
          </ol>
          <DayChords day={day} />
          <div className="flex flex-wrap gap-3">
            <Link to="/guitarra" search={{ prog: day.exercise.progression, bpm: day.exercise.bpm }} className={buttonClass.secondary}>
              Practicar {prog?.label ?? 'la progresión'} a {day.exercise.bpm} bpm
            </Link>
            {song && (
              <Link to="/canciones/$slug" params={{ slug: song.slug }} className={buttonClass.secondary}>
                Abrir “{song.title}”{song.capo ? ` · capo ${song.capo}` : ''}
              </Link>
            )}
            {day.tutorial && (
              <Link to="/tutoriales/$slug" params={{ slug: day.tutorial }} className={buttonClass.secondary}>Tutorial →</Link>
            )}
            {day.reader && <Link to="/leer" className={buttonClass.secondary}>Abrir el lector</Link>}
            <Link to="/afinador" className={buttonClass.secondary}>Afinador</Link>
          </div>
        </div>
      )}
    </li>
  )
}

/** Partes de la guitarra, cuerdas y dedos: lo que hace falta antes del día 1. */
function Basics({ open }: { open: boolean }) {
  return (
    <details open={open} className="group grid gap-4 rounded-lg border border-line bg-surface p-4">
      <summary className="cursor-pointer font-display text-2xl font-bold">Lo básico antes de empezar</summary>
      <div className="mt-4 grid gap-5">
        <GuitarDiagram />
        <div className="grid gap-5 md:grid-cols-3">
          <div className="grid content-start gap-2">
            <h3 className="font-display text-lg font-bold">Las 6 cuerdas</h3>
            <p className="text-sm text-muted">De la más gruesa (6.ª) a la más delgada (1.ª): <b className="text-ink">{BASICS.strings}</b>. Tócalas y dilas en voz alta.</p>
            <div className="flex flex-wrap gap-1.5">
              {['Mi', 'La', 'Re', 'Sol', 'Si', 'Mi'].map((name, i) => (
                <button key={i} onClick={() => getEngine().pluck(i, 0)} className={`${buttonClass.secondary} px-3 py-1.5`}>
                  {6 - i} · {name}
                </button>
              ))}
            </div>
          </div>
          <div className="grid content-start gap-2">
            <h3 className="font-display text-lg font-bold">Los dedos de la mano izquierda</h3>
            <p className="text-sm text-muted">Cada dedo tiene un número. El pulgar va detrás del mástil y no se numera.</p>
            <ul className="grid gap-1.5 text-sm">
              {FINGERS.map((f) => (
                <li key={f.n} className="flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-full font-mono text-xs font-bold text-white" style={{ background: f.color }}>{f.n}</span>
                  {f.name}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid content-start gap-2">
            <h3 className="font-display text-lg font-bold">¿Me aprendo las notas?</h3>
            <p className="text-sm text-muted">{BASICS.notes}</p>
            <p className="text-sm text-muted">{BASICS.reading}</p>
          </div>
        </div>
      </div>
    </details>
  )
}

/** Guitarra completa con los acordes del día: primero los nuevos, luego los que se repasan. */
function DayChords({ day }: { day: PlanDay }) {
  const used = findProgression(day.exercise.progression)?.chords.filter(isChordId) ?? []
  const chords: ChordId[] = [...new Set<ChordId>([...day.newChords, ...used])]
  const [selected, setSelected] = useState<ChordId>(chords[0] ?? 'Em')
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Acordes del día">
        <span className="text-sm font-semibold">Dónde van los dedos:</span>
        {chords.map((id) => (
          <button
            key={id}
            aria-pressed={id === selected}
            onClick={() => setSelected(id)}
            className="rounded-lg border-[1.5px] border-line px-3 py-1 font-display font-bold aria-pressed:border-brass aria-pressed:bg-brass-soft"
          >
            {id}{day.newChords.includes(id) ? ' · nuevo' : ''}
          </button>
        ))}
      </div>
      <GuitarDiagram chord={CHORDS[selected]} />
    </div>
  )
}
