import { useEffect, useRef, useState } from 'react'
import { getEngine } from '~/audio/engine'
import { PatternPlayer, type PatternTick } from '~/audio/patternPlayer'
import { CHORDS, type ChordId } from '~/content/chords'
import { RHYTHMS, findRhythm, type Hit } from '~/content/rhythms'
import type { NotePos, TabNote } from '~/content/types'
import { GuitarDiagram } from './GuitarDiagram'
import { buttonClass } from './ui'

const hitLabel = (h: Hit) =>
  h === null ? '·' : h === 'D' ? '↓' : h === 'U' ? '↑' : h === 'X' ? '✕' : h.map((s) => (s === 'B' ? 'p' : s === 'B2' ? 'p₂' : String(s))).join('+')

/** Patrón de rasgueo o punteo que suena sobre una progresión. */
export function RhythmPlayer({ rhythm: fixed, chords }: { rhythm?: string; chords: readonly ChordId[] }) {
  const [id, setId] = useState(fixed ?? RHYTHMS[0]!.id)
  const rhythm = findRhythm(id) ?? RHYTHMS[0]!
  const [bpm, setBpm] = useState(70)
  const [tick, setTick] = useState<PatternTick | null>(null)
  const player = useRef<PatternPlayer | null>(null)
  const frets = chords.map((c) => CHORDS[c].frets)

  useEffect(() => () => player.current?.stop(), [])
  useEffect(() => {
    if (player.current) player.current.bpm = bpm
  }, [bpm])
  useEffect(() => {
    player.current?.set(frets, rhythm.hits, rhythm.perBeat)
  }, [rhythm, chords.join()])

  const toggle = () => {
    if (player.current?.playing) {
      player.current.stop()
      setTick(null)
      return
    }
    player.current = new PatternPlayer(getEngine(), frets, rhythm.hits, rhythm.perBeat, setTick)
    player.current.bpm = bpm
    player.current.start()
  }

  return (
    <div className="grid gap-3 rounded-lg border border-line bg-bg p-4">
      <div className="flex flex-wrap items-center gap-3">
        {fixed ? (
          <b className="font-display text-lg">{rhythm.name}</b>
        ) : (
          <select value={id} onChange={(e) => setId(e.target.value)} className="rounded-lg border border-line bg-surface p-2 font-semibold" aria-label="Ritmo">
            {RHYTHMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        )}
        <span className="text-sm text-muted">{rhythm.styles}</span>
      </div>
      <div className="grid gap-1 text-center font-mono" style={{ gridTemplateColumns: `repeat(${rhythm.hits.length}, minmax(0, 1fr))` }}>
        {rhythm.hits.map((h, i) => (
          <span key={i} className={`rounded-md py-2 text-sm font-bold sm:text-lg ${tick?.slot === i ? 'bg-brass text-brass-ink' : 'bg-surface'}`}>{hitLabel(h)}</span>
        ))}
        {rhythm.counts.map((c, i) => <span key={`c${i}`} className="text-[11px] text-muted">{c}</span>)}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {chords.map((c, i) => (
          <span key={i} className={`font-display rounded-md px-3 py-1 font-bold ${tick?.bar === i ? 'bg-ink text-bg' : 'bg-surface'}`}>{CHORDS[c].label}</span>
        ))}
      </div>
      <p className="text-sm text-muted">{rhythm.tip}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={toggle} aria-pressed={tick !== null} className={`${buttonClass.primary} aria-pressed:bg-brass aria-pressed:text-brass-ink`}>
          {tick !== null ? '■ Detener' : '▶ Tocar'}
        </button>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Velocidad <span className="font-mono">{bpm}</span>
          <input type="range" min={40} max={140} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} aria-label="Velocidad del ritmo" />
        </label>
        <span className="text-xs text-muted">↓ abajo · ↑ arriba · ✕ apagado · p pulgar · 1-6 cuerda</span>
      </div>
    </div>
  )
}

/** Toca una secuencia de notas en corcheas y avisa cuál suena. */
function useSequence(notes: readonly { s: number; f: number }[], bpm: number) {
  const [active, setActive] = useState<number | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setActive(null)
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const play = () => {
    stop()
    const engine = getEngine()
    const t0 = engine.ctx.currentTime + 0.1
    const step = 60 / bpm / 2
    // Cada nota se programa poco antes de sonar: así Detener corta también el audio pendiente.
    notes.forEach((n, k) => {
      const when = t0 + k * step
      timers.current.push(
        setTimeout(() => {
          engine.pluck(n.s, n.f, when, 0.75)
          setActive(k)
        }, Math.max(0, (when - engine.ctx.currentTime) * 1000 - 50)),
      )
    })
    timers.current.push(setTimeout(() => setActive(null), (t0 + notes.length * step - engine.ctx.currentTime) * 1000 + 300))
  }
  return { active, play, stop, playing: active !== null }
}

const TAB_STRINGS = ['e', 'B', 'G', 'D', 'A', 'E'] as const
const TECH = { h: 'h', p: 'p', '/': '/', b: 'b' } as const

/** Tablatura tocable: seis líneas, 1.ª cuerda arriba, como se escriben las tabs. */
export function TabPlayer({ notes, title, bpm: initial = 80 }: { notes: readonly TabNote[]; title: string; bpm?: number }) {
  const [bpm, setBpm] = useState(initial)
  // La b (bend) sube un tono: suena dos trastes arriba.
  const sounding = notes.map((n) => ({ s: 6 - n.s, f: n.tech === 'b' ? (n.to ?? n.f + 2) : n.f }))
  const seq = useSequence(sounding, bpm)
  const W = 34
  return (
    <figure className="grid gap-2 rounded-lg border border-line bg-bg p-4">
      <figcaption className="flex flex-wrap items-center gap-3">
        <b className="font-display">{title}</b>
        <button onClick={seq.playing ? seq.stop : seq.play} className={buttonClass.secondary}>{seq.playing ? '■ Detener' : '▶ Tocar'}</button>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <span className="font-mono">{bpm}</span>
          <input type="range" min={40} max={160} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} aria-label={`Velocidad de ${title}`} />
        </label>
      </figcaption>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${40 + notes.length * W} 150`} className="block h-36" style={{ width: 40 + notes.length * W }} role="img" aria-label={`Tablatura: ${notes.map((n) => `cuerda ${n.s} traste ${n.f}${n.tech ? ` (${n.tech})` : ''}`).join(', ')}`}>
          {TAB_STRINGS.map((name, i) => (
            <g key={name + i}>
              <text x={8} y={20 + i * 22 + 4} className="fill-muted font-mono text-[12px]">{name}</text>
              <line x1={24} x2={40 + notes.length * W} y1={20 + i * 22} y2={20 + i * 22} className="stroke-line" strokeWidth={1.2} />
            </g>
          ))}
          {notes.map((n, k) => {
            const x = 40 + k * W + W / 2
            const y = 20 + (n.s - 1) * 22
            return (
              <g key={k}>
                <rect x={x - 12} y={y - 10} width={24} height={20} rx={4} className={k === seq.active ? 'fill-brass' : 'fill-bg'} />
                <text x={x} y={y + 5} textAnchor="middle" className={`font-mono text-[14px] font-bold ${k === seq.active ? 'fill-brass-ink' : 'fill-ink'}`}>{n.f}</text>
                {n.tech && <text x={x - W / 2} y={y - 12} textAnchor="middle" className="fill-brass font-mono text-[11px] font-bold">{TECH[n.tech]}</text>}
              </g>
            )
          })}
        </svg>
      </div>
    </figure>
  )
}

/** Escala o mapa de notas en la guitarra completa; se toca subiendo y bajando. */
export function ScalePlayer({ notes, title }: { notes: readonly NotePos[]; title: string }) {
  const [bpm, setBpm] = useState(90)
  const order = [...notes, ...[...notes].reverse().slice(1)]
  const seq = useSequence(order, bpm)
  const active = seq.active === null ? undefined : notes.indexOf(order[seq.active]!)
  return (
    <figure className="grid gap-2">
      <figcaption className="flex flex-wrap items-center gap-3">
        <b className="font-display">{title}</b>
        <button onClick={seq.playing ? seq.stop : seq.play} className={buttonClass.secondary}>{seq.playing ? '■ Detener' : '▶ Subir y bajar'}</button>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <span className="font-mono">{bpm}</span>
          <input type="range" min={40} max={180} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} aria-label={`Velocidad de ${title}`} />
        </label>
      </figcaption>
      <GuitarDiagram notes={notes} active={active} notesLabel={title} />
    </figure>
  )
}

/** Varios acordes con la guitarra completa: un botón por acorde. */
export function ChordSwitcher({ chords }: { chords: readonly ChordId[] }) {
  const [selected, setSelected] = useState<ChordId>(chords[0]!)
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Acordes">
        {chords.map((id) => (
          <button
            key={id}
            aria-pressed={id === selected}
            onClick={() => {
              setSelected(id)
              getEngine().strum(CHORDS[id].frets, 'D')
            }}
            className="rounded-lg border-[1.5px] border-line px-3 py-1 font-display font-bold aria-pressed:border-brass aria-pressed:bg-brass-soft"
          >
            {CHORDS[id].label}
            {CHORDS[id].variant === 'facil' ? ' fácil' : CHORDS[id].variant === 'cejilla' && id.includes('-') ? ' cejilla' : ''}
          </button>
        ))}
      </div>
      <GuitarDiagram chord={CHORDS[selected]} />
    </div>
  )
}
