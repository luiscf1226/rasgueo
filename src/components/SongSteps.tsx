import { useEffect, useMemo, useRef, useState } from 'react'
import { getEngine } from '~/audio/engine'
import { SongPlayer, strumsOn } from '~/audio/songPlayer'
import { CHORDS, isChordId } from '~/content/chords'
import { blockStarts, songTimeline } from '~/content/timeline'
import type { Song } from '~/content/types'
import { readJson, writeJson } from '~/lib/local'
import { GuitarDiagram } from './GuitarDiagram'
import { buttonClass } from './ui'

const ORDINAL = ['', '', '2.ª vez', '3.ª vez', '4.ª vez', '5.ª vez']
const blockLabel = (section: string, occurrence: number) => (occurrence > 1 ? `${section} · ${ORDINAL[occurrence] ?? `${occurrence}.ª vez`}` : section)

/** Recorre la canción compás por compás: parte, vuelta, acorde actual en la guitarra y el siguiente. */
export function SongSteps({ song }: { song: Song }) {
  const steps = useMemo(() => songTimeline(song).filter((s) => isChordId(s.chord)), [song])
  const blocks = useMemo(() => blockStarts(steps), [steps])
  const meter = song.meter ?? 4
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState<number | null>(null)
  const [bpm, setBpm] = useState(60)
  const [metronome, setMetronome] = useState(true)
  const player = useRef<SongPlayer | null>(null)

  const stop = () => {
    player.current?.stop()
    player.current = null
    setCount(null)
    getEngine().capo = 0
  }
  useEffect(() => () => stop(), [])
  useEffect(() => {
    if (player.current) player.current.bpm = bpm
  }, [bpm])
  useEffect(() => {
    if (player.current) player.current.metronome = metronome
  }, [metronome])

  const play = (from: number) => {
    stop()
    const engine = getEngine()
    // El sonido sale en el tono de la grabación: las formas se tocan con el capo puesto.
    engine.capo = song.capo ?? 0
    const p = new SongPlayer(engine, steps.map((s) => CHORDS[s.chord as keyof typeof CHORDS].frets), meter, (t) => {
      setIndex(t.step)
      setCount(t.count)
    }, stop)
    p.bpm = bpm
    p.metronome = metronome
    player.current = p
    p.start(from)
  }

  const go = (i: number) => {
    const next = Math.max(0, Math.min(steps.length - 1, i))
    if (player.current) play(next)
    else setIndex(next)
  }

  const step = steps[index]
  if (!step) return null
  const next = steps[index + 1]
  const block = steps.filter((s) => s.block === step.block && s.pass === step.pass)
  const playing = count !== null

  return (
    <section className="grid gap-4 rounded-lg border border-brass bg-surface p-4" aria-label="Canción paso a paso">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-2xl font-bold">Paso a paso</h2>
        <span className="font-mono text-sm text-muted">compás {index + 1} de {steps.length}</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button onClick={() => go(index - 1)} className={buttonClass.secondary} aria-label="Compás anterior">◀</button>
          <button onClick={() => (playing ? stop() : play(index))} aria-pressed={playing} className={`${buttonClass.primary} aria-pressed:bg-brass aria-pressed:text-brass-ink`}>
            {playing ? '■ Detener' : '▶ Tocar desde aquí'}
          </button>
          <button onClick={() => go(index + 1)} className={buttonClass.secondary} aria-label="Compás siguiente">▶</button>
        </div>
      </div>

      <ol className="flex flex-wrap gap-1.5" aria-label="Partes de la canción">
        {blocks.map((b) => (
          <li key={b.index}>
            <button
              onClick={() => go(b.index)}
              aria-current={steps[b.index]!.block === step.block ? 'step' : undefined}
              className="rounded-full border-[1.5px] border-line px-3 py-1 text-sm font-semibold aria-[current=step]:border-brass aria-[current=step]:bg-brass-soft"
            >
              {blockLabel(b.section, b.occurrence)}
            </button>
          </li>
        ))}
      </ol>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div className="grid gap-2">
          <p className="font-mono text-sm text-muted">
            {blockLabel(step.section, step.occurrence)}{step.passes > 1 ? ` · vuelta ${step.pass} de ${step.passes}` : ''}
          </p>
          <div className="flex flex-wrap gap-1.5" aria-live="polite">
            {block.map((s) => (
              <button
                key={s.bar}
                onClick={() => go(steps.indexOf(s))}
                className={`font-display min-w-12 rounded-md px-3 py-2 text-lg font-bold ${s === step ? 'bg-ink text-bg' : 'bg-bg'}`}
              >
                {s.chord}
              </button>
            ))}
          </div>
          {step.lyric && <p className="font-display text-2xl font-bold">“{step.lyric}”</p>}
        </div>
        <div className="grid justify-items-start gap-2 md:justify-items-end">
          <div className="flex gap-1.5" aria-label={`Tiempo ${count === null ? '' : count + 1} de ${meter}`}>
            {Array.from({ length: meter }, (_, c) => (
              <span
                key={c}
                className={`grid size-8 place-items-center rounded-full font-mono text-sm font-bold ${count === c ? 'bg-brass text-brass-ink' : 'bg-bg text-muted'}`}
              >
                {strumsOn(meter, c) ? '↓' : c + 1}
              </span>
            ))}
          </div>
          <p className="text-sm text-muted">Siguiente: <b className="text-ink">{next ? next.chord : 'fin'}</b></p>
        </div>
      </div>

      <GuitarDiagram chord={CHORDS[step.chord as keyof typeof CHORDS]} />

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2 font-semibold" htmlFor="song-bpm">
          Velocidad <span className="font-mono">{bpm}</span>
          <input id="song-bpm" type="range" min={40} max={140} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} />
        </label>
        <button onClick={() => setMetronome((m) => !m)} aria-pressed={metronome} className={buttonClass.secondary}>Metrónomo: {metronome ? 'sí' : 'no'}</button>
        <span className="text-muted">
          {meter === 6 ? '6/8: cuenta 1 a 6, rasgueo en 1 y 4.' : `${meter}/4: un rasgueo abajo por tiempo.`} Empieza lento y sube cuando no te trabes.
        </span>
      </div>

      {!song.sections.some((s) => s.lyric) && <MyLyrics slug={song.slug} section={step.section} occurrence={step.occurrence} />}
    </section>
  )
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/**
 * Letra que el alumno pega de su fuente; vive solo en su navegador. Si marca las partes con
 * `[Coro]`, `[Estrofa 2]`…, se resalta la que está sonando.
 */
function MyLyrics({ slug, section, occurrence }: { slug: string; section: string; occurrence: number }) {
  const key = `rasgueo-letra-${slug}`
  const [saved, setSaved] = useState('')
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  useEffect(() => {
    const stored = readJson(key, '', (v): v is string => typeof v === 'string')
    setSaved(stored)
    setDraft(stored)
  }, [key])

  const parts = useMemo(() => {
    const out: { header: string; lines: string[] }[] = []
    for (const line of saved.split('\n')) {
      const m = /^\s*\[(.+)\]\s*$/.exec(line)
      if (m) out.push({ header: m[1]!, lines: [] })
      else if (out.length) out[out.length - 1]!.lines.push(line)
      else out.push({ header: '', lines: [line] })
    }
    return out
  }, [saved])
  const current = (header: string) => {
    const h = norm(header)
    return h === norm(section) || h === norm(`${section} ${occurrence}`)
  }

  if (editing || !saved) {
    return (
      <div className="grid gap-2 border-t border-line pt-4">
        <h3 className="font-display text-lg font-bold">Tu letra</h3>
        <p className="text-sm text-muted">
          Rasgueo no publica letras con derechos de autor. Pega aquí la letra de tu fuente (se guarda solo en este navegador) y marca cada parte
          con su nombre entre corchetes, por ejemplo <code>[Estrofa]</code> o <code>[Coro]</code>: se resaltará la que esté sonando.
        </p>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={8}
          className="rounded-lg border border-line bg-bg p-3 font-mono text-sm"
          aria-label="Tu letra"
          placeholder={'[Intro]\n\n[Estrofa]\n…\n\n[Coro]\n…'}
        />
        <div className="flex gap-2">
          <button
            onClick={() => {
              writeJson(key, draft.trim() ? draft : undefined)
              setSaved(draft.trim() ? draft : '')
              setEditing(false)
            }}
            className={buttonClass.primary}
            disabled={!draft.trim()}
          >
            Guardar
          </button>
          {editing && (
            <button
              onClick={() => {
                setDraft(saved)
                setEditing(false)
              }}
              className={buttonClass.secondary}
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-2 border-t border-line pt-4">
      <div className="flex items-center gap-3">
        <h3 className="font-display text-lg font-bold">Tu letra</h3>
        <button onClick={() => setEditing(true)} className="text-sm font-semibold text-sky hover:underline">Editar</button>
      </div>
      <div className="grid max-h-80 gap-3 overflow-y-auto">
        {parts.map((p, i) => (
          <div key={i} className={`rounded-md px-3 py-2 ${p.header && current(p.header) ? 'bg-brass-soft' : ''}`}>
            {p.header && <p className="font-mono text-xs font-semibold text-brass uppercase">{p.header}</p>}
            <p className="whitespace-pre-wrap">{p.lines.join('\n').trim()}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
