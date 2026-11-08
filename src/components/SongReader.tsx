import { useEffect, useMemo, useRef, useState } from 'react'
import { getEngine } from '~/audio/engine'
import { chordName, chordsIn, classifyLine, layoutChordLine, parseAsciiTab, shapeFor, suggestCapo, transpose, type Line, type ParsedChord, type TabColumn } from '~/lib/chordText'
import { readJson, writeJson } from '~/lib/local'
import { GuitarDiagram } from './GuitarDiagram'
import { buttonClass } from './ui'

type Saved = { id: string; title: string; text: string; shift: number; capo: number }

const KEY = 'rasgueo-lector'
const isSaved = (v: unknown): v is Saved[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'object' && x !== null && typeof (x as Saved).text === 'string' && typeof (x as Saved).title === 'string')

// Ejemplo original de Rasgueo, para probar el lector sin pegar nada.
const DEMO = `Canción de ejemplo (Rasgueo)

Intro: E  C#m  A  B

[Estrofa]
E              C#m
Esta es una línea de ejemplo
A                  B
para ver cómo se leen los acordes

[Coro]
E        A        E      B
Pega aquí cualquier cifrado que encuentres
E        A          B      E
y el lector te dice cómo tocarlo

Solo:
e|-----------0-------|
B|-------5h7-0---5---|
G|---4/6-----1-------|
D|-6-----------------|
A|-------------------|
E|-------------------|`

/** Lee cualquier cifrado o tablatura pegada: acordes en la guitarra, capo, transporte y auto-scroll. */
export function SongReader() {
  const [songs, setSongs] = useState<Saved[]>([])
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(true)
  useEffect(() => {
    const list = readJson(KEY, [], isSaved)
    setSongs(list)
    if (list[0]) {
      setCurrentId(list[0].id)
      setEditing(false)
    }
  }, [])
  const current = songs.find((s) => s.id === currentId)
  const persist = (list: Saved[]) => {
    setSongs(list)
    writeJson(KEY, list.length ? list : undefined)
  }
  const update = (patch: Partial<Saved>) => current && persist(songs.map((s) => (s.id === current.id ? { ...s, ...patch } : s)))

  const save = () => {
    const text = draft.trim()
    if (!text) return
    const title = text.split('\n').find((l) => l.trim())!.trim().slice(0, 60)
    const chords = chordsIn(text.split('\n').map(classifyLine))
    if (current) {
      // Si los acordes no cambiaron (solo la letra), el capo elegido se queda.
      const key = (t: string) => chordsIn(t.split('\n').map(classifyLine)).map(chordName).sort().join()
      const capo = key(current.text) === key(text) ? current.capo : suggestCapo(chords.map((c) => transpose(c, current.shift))).capo
      persist(songs.map((s) => (s.id === current.id ? { ...s, title, text, capo } : s)))
    } else {
      const song: Saved = { id: String(Date.now()), title, text, shift: 0, capo: suggestCapo(chords).capo }
      persist([song, ...songs].slice(0, 30))
      setCurrentId(song.id)
    }
    setEditing(false)
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {songs.length > 0 && (
          <select
            value={currentId ?? ''}
            onChange={(e) => {
              setCurrentId(e.target.value)
              setEditing(false)
            }}
            className="max-w-full rounded-lg border border-line bg-surface p-2 font-semibold"
            aria-label="Mis canciones"
          >
            {songs.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        )}
        <button
          onClick={() => {
            setDraft('')
            setCurrentId(null)
            setEditing(true)
          }}
          className={buttonClass.secondary}
        >
          + Pegar otra canción
        </button>
        {current && !editing && (
          <>
            <button onClick={() => { setDraft(current.text); setEditing(true) }} className={buttonClass.secondary}>Editar</button>
            <button
              onClick={() => {
                const rest = songs.filter((s) => s.id !== current.id)
                persist(rest)
                setCurrentId(rest[0]?.id ?? null)
                setEditing(!rest.length)
              }}
              className={buttonClass.secondary}
            >
              Borrar
            </button>
          </>
        )}
      </div>

      {editing || !current ? (
        <div className="grid gap-2">
          <p className="text-sm text-muted">
            Copia el cifrado de cualquier canción (de LaCuerda, Ultimate Guitar, un PDF o tu cuaderno) y pégalo aquí: acordes encima de la letra, formato
            <code> [G]palabra</code> o tablaturas <code>e|---</code>. Se guarda solo en este navegador; Rasgueo no publica letras.
          </p>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={14}
            className="rounded-lg border border-line bg-surface p-3 font-mono text-sm"
            aria-label="Cifrado o tablatura"
            placeholder={'G          D\nTu letra aquí…\nEm         C\n…'}
          />
          <div className="flex flex-wrap gap-2">
            <button onClick={save} disabled={!draft.trim()} className={buttonClass.primary}>Leer canción</button>
            <button onClick={() => setDraft(DEMO)} className={buttonClass.secondary}>Probar con un ejemplo</button>
            {current && <button onClick={() => setEditing(false)} className={buttonClass.secondary}>Cancelar</button>}
          </div>
        </div>
      ) : (
        <Sheet key={current.id} song={current} onChange={update} />
      )}
    </div>
  )
}

function Sheet({ song, onChange }: { song: Saved; onChange: (patch: Partial<Saved>) => void }) {
  const lines = useMemo(() => song.text.split('\n').map(classifyLine), [song.text])
  const tab = useMemo(() => parseAsciiTab(song.text), [song.text])
  const tabLines = useMemo(() => new Set(song.text.split('\n').flatMap((l, i) => (/^\s*[eBGDAEbgda]\s*[|:].*-/.test(l) ? [i] : []))), [song.text])
  const original = useMemo(() => chordsIn(lines), [lines])
  const suggestion = useMemo(() => suggestCapo(original.map((c) => transpose(c, song.shift))), [original, song.shift])
  // Forma que se toca: transporte menos capo.
  const play = (c: ParsedChord) => transpose(c, song.shift - song.capo)
  const unique = [...new Map(original.map((c) => [chordName(play(c)), play(c)])).values()]
  const [selected, setSelected] = useState<string | null>(null)
  const sel = unique.find((c) => chordName(c) === selected) ?? unique[0]
  const [size, setSize] = useState(16)
  const scrolling = useAutoScroll()

  const pick = (c: ParsedChord) => {
    setSelected(chordName(c))
    const engine = getEngine()
    engine.withCapo(song.capo, () => engine.strum(shapeFor(c).frets, 'D'))
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg border border-line bg-surface p-3 text-sm">
        <div className="flex items-center gap-2">
          <span className="font-semibold">Tono</span>
          <button onClick={() => onChange({ shift: song.shift - 1 })} className={`${buttonClass.secondary} px-3 py-1.5`} aria-label="Bajar medio tono">−</button>
          <span className="w-8 text-center font-mono">{song.shift > 0 ? `+${song.shift}` : song.shift}</span>
          <button onClick={() => onChange({ shift: song.shift + 1 })} className={`${buttonClass.secondary} px-3 py-1.5`} aria-label="Subir medio tono">+</button>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-semibold">Capo</span>
          <button onClick={() => onChange({ capo: Math.max(0, song.capo - 1) })} className={`${buttonClass.secondary} px-3 py-1.5`} aria-label="Bajar capo">−</button>
          <span className="w-6 text-center font-mono">{song.capo}</span>
          <button onClick={() => onChange({ capo: Math.min(9, song.capo + 1) })} className={`${buttonClass.secondary} px-3 py-1.5`} aria-label="Subir capo">+</button>
          {suggestion.capo !== song.capo && (
            <button onClick={() => onChange({ capo: suggestion.capo })} className="font-semibold text-sky hover:underline">
              Usar capo {suggestion.capo}{suggestion.barre === 0 ? ' (todo abierto)' : ''}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-semibold">Letra</span>
          <button onClick={() => setSize((s) => Math.max(12, s - 2))} className={`${buttonClass.secondary} px-3 py-1.5`} aria-label="Letra más chica">A−</button>
          <button onClick={() => setSize((s) => Math.min(28, s + 2))} className={`${buttonClass.secondary} px-3 py-1.5`} aria-label="Letra más grande">A+</button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={scrolling.toggle} aria-pressed={scrolling.on} className={`${buttonClass.secondary} px-3 py-1.5 aria-pressed:border-brass aria-pressed:bg-brass-soft`}>
            {scrolling.on ? '■ Detener scroll' : '▶ Auto-scroll'}
          </button>
          <input type="range" min={1} max={10} value={scrolling.speed} onChange={(e) => scrolling.setSpeed(Number(e.target.value))} aria-label="Velocidad del scroll" />
        </div>
      </div>

      {unique.length > 0 && sel && (
        <div className="sticky top-0 z-10 grid gap-2 rounded-lg bg-bg py-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Acordes de la canción">
            {unique.map((c) => (
              <button
                key={chordName(c)}
                onClick={() => pick(c)}
                aria-pressed={c === sel}
                className={`rounded-lg border-[1.5px] px-3 py-1 font-display font-bold aria-pressed:border-brass aria-pressed:bg-brass-soft ${shapeFor(c).variant === 'cejilla' ? 'border-dashed border-line' : 'border-line'}`}
                title={shapeFor(c).variant === 'cejilla' ? 'Con cejilla' : undefined}
              >
                {chordName(c)}
              </button>
            ))}
          </div>
          <GuitarDiagram
            chord={shapeFor(sel)}
            capo={song.capo}
            note={
              [
                shapeFor(sel).simplified && `${chordName(sel)} se toca aquí como ${shapeFor(sel).simplified}, que tiene sus notas principales.`,
                shapeFor(sel).bassOmitted && `El bajo ${chordName(sel).split('/')[1]} no cabe en esta forma: tócalo en la 6.ª o 5.ª cuerda o déjalo.`,
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
          />
          {song.capo > 0 && <p className="text-sm text-muted">Pon el capo en el traste {song.capo}. Los acordes de arriba son las formas que tocas con el capo puesto.</p>}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-line bg-surface p-4 font-mono leading-snug" style={{ fontSize: size }}>
        {lines.map((l, i) => (tabLines.has(i) ? <TabLineView key={i} text={song.text.split('\n')[i]!} /> : <LineView key={i} line={l} play={play} onPick={pick} />))}
      </div>

      {tab.length > 0 && <TabSheet columns={tab} />}
    </div>
  )
}

function LineView({ line, play, onPick }: { line: Line; play: (c: ParsedChord) => ParsedChord; onPick: (c: ParsedChord) => void }) {
  if (line.kind === 'blank') return <div className="h-[1em]" />
  if (line.kind === 'section') return <div className="mt-3 font-sans font-bold text-brass">{line.tokens[0]!.text}</div>
  if (line.kind === 'chords') {
    const placed = layoutChordLine(line.tokens, (c) => chordName(play(c)))
    let col = 0
    return (
      <div className="whitespace-pre font-bold text-brass">
        {placed.map((p, k) => {
          const gap = ' '.repeat(Math.max(0, p.col - col))
          col = p.col + p.text.length
          return (
            <span key={k}>
              {gap}
              {p.chord ? <button onClick={() => onPick(play(p.chord!))} className="hover:underline">{p.text}</button> : p.text}
            </span>
          )
        })}
      </div>
    )
  }
  return (
    <div className="whitespace-pre-wrap">
      {line.tokens.map((t, k) =>
        t.chord ? (
          <button key={k} onClick={() => onPick(play(t.chord!))} className="relative -top-2 mx-0.5 rounded bg-brass-soft px-1 text-[0.8em] font-bold text-brass">
            {chordName(play(t.chord))}
          </button>
        ) : (
          <span key={k}>{t.text}</span>
        ),
      )}
    </div>
  )
}

const TabLineView = ({ text }: { text: string }) => <div className="whitespace-pre text-muted">{text}</div>

/** Toca la tablatura pegada, golpe por golpe (las notas apiladas suenan juntas). */
function TabSheet({ columns }: { columns: readonly TabColumn[] }) {
  const [bpm, setBpm] = useState(70)
  const [active, setActive] = useState<number | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setActive(null)
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const start = () => {
    stop()
    const engine = getEngine()
    const t0 = engine.ctx.currentTime + 0.1
    const step = 60 / bpm / 2
    columns.forEach((col, k) => {
      const when = t0 + k * step
      timers.current.push(
        setTimeout(() => {
          for (const n of col) engine.pluck(6 - n.s, n.tech === 'b' ? (n.to ?? n.f + 2) : n.f, when, n.tech === 'h' || n.tech === 'p' ? 0.55 : 0.75)
          setActive(k)
        }, Math.max(0, (when - engine.ctx.currentTime) * 1000 - 50)),
      )
    })
    timers.current.push(setTimeout(() => setActive(null), (t0 + columns.length * step - engine.ctx.currentTime) * 1000 + 300))
  }
  const W = 30
  return (
    <section className="grid gap-2 rounded-lg border border-brass bg-surface p-4" aria-label="Tablatura">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-xl font-bold">Tablatura ({columns.length} golpes)</h2>
        <button onClick={active === null ? start : stop} className={buttonClass.primary}>{active === null ? '▶ Tocar el solo' : '■ Detener'}</button>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Velocidad <span className="font-mono">{bpm}</span>
          <input type="range" min={30} max={160} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} aria-label="Velocidad del solo" />
        </label>
      </div>
      <p className="text-sm text-muted">Las tabs de texto no traen el ritmo: todas las notas suenan con la misma duración. Escucha la grabación para el ritmo real y usa esto para aprender las posiciones.</p>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${30 + columns.length * W} 150`} style={{ width: 30 + columns.length * W }} className="block h-36" role="img" aria-label={`Tablatura de ${columns.length} golpes`}>
          {['e', 'B', 'G', 'D', 'A', 'E'].map((name, i) => (
            <g key={i}>
              <text x={6} y={24 + i * 22} className="fill-muted font-mono text-[12px]">{name}</text>
              <line x1={20} x2={30 + columns.length * W} y1={20 + i * 22} y2={20 + i * 22} className="stroke-line" />
            </g>
          ))}
          {columns.map((col, k) =>
            col.map((n) => {
              const x = 30 + k * W + W / 2
              const y = 20 + (n.s - 1) * 22
              return (
                <g key={`${k}-${n.s}`}>
                  <rect x={x - 11} y={y - 10} width={22} height={20} rx={4} className={k === active ? 'fill-brass' : 'fill-surface'} />
                  <text x={x} y={y + 5} textAnchor="middle" className={`font-mono text-[13px] font-bold ${k === active ? 'fill-brass-ink' : 'fill-ink'}`}>{n.f}</text>
                  {n.tech && <text x={x - W / 2} y={y - 11} textAnchor="middle" className="fill-brass font-mono text-[10px] font-bold">{n.tech}</text>}
                </g>
              )
            }),
          )}
        </svg>
      </div>
    </section>
  )
}

function useAutoScroll() {
  const [on, setOn] = useState(false)
  const [speed, setSpeed] = useState(3)
  const speedRef = useRef(speed)
  speedRef.current = speed
  useEffect(() => {
    if (!on) return
    let raf = 0
    let carry = 0
    const tick = () => {
      carry += speedRef.current * 0.15
      const px = Math.floor(carry)
      carry -= px
      window.scrollBy(0, px)
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) return setOn(false)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on])
  return { on, toggle: () => setOn((v) => !v), speed, setSpeed }
}
