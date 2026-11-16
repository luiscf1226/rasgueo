import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getEngine, type StrumDirection } from '~/audio/engine'
import { noteMidi, noteName } from '~/audio/pitch'
import { Fretboard } from '~/components/Fretboard'
import { PracticePanel } from '~/components/PracticePanel'
import { CHORDS, isChordId, type ChordId } from '~/content/chords'
import { findProgression } from '~/content/songs'

type Search = { prog?: string; acordes?: string; bpm?: number }

export const Route = createFileRoute('/guitarra')({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const prog = typeof raw.prog === 'string' && findProgression(raw.prog) ? raw.prog : undefined
    const n = Number(raw.bpm)
    const bpm = Number.isFinite(n) ? Math.round(Math.min(120, Math.max(50, n))) : undefined
    // `acordes=D,Bm,G`: progresión libre, para las canciones agregadas desde Claude.
    const list = typeof raw.acordes === 'string' ? raw.acordes.split(',').filter(isChordId).slice(0, 32) : []
    const acordes = !prog && list.length ? list.join(',') : undefined
    return { ...(prog && { prog }), ...(acordes && { acordes }), ...(bpm && { bpm }) }
  },
  head: () => ({ meta: [{ title: 'Guitarra virtual · Rasgueo' }] }),
  component: Guitarra,
})

const PICKER: readonly ChordId[] = ['Em', 'G', 'D', 'A', 'C', 'Am', 'Bm', 'F#m', 'E']

function Guitarra() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/guitarra' })
  const [chordId, setChordId] = useState<ChordId>('D')
  const [readout, setReadout] = useState('Toca un traste o elige un acorde')
  const chord = CHORDS[chordId]
  const custom = useMemo(
    () => (search.acordes ? { id: 'custom', label: `Canción: ${search.acordes.replaceAll(',', ' – ')}`, chords: search.acordes.split(',') } : undefined),
    [search.acordes],
  )

  const strum = (id: ChordId, dir: StrumDirection) => getEngine().strum(CHORDS[id].frets, dir)
  const choose = (id: ChordId) => {
    setChordId(id)
    setReadout(`${id} · ${CHORDS[id].spanish}`)
    strum(id, 'D')
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, select, textarea')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number.parseInt(e.key, 10)
      const id = PICKER[n - 1]
      if (id) choose(id)
      else if (e.key.toLowerCase() === 'j') strum(chordId, 'D')
      else if (e.key.toLowerCase() === 'k') strum(chordId, 'U')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main className="wrap grid gap-5 py-12">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Guitarra virtual</h1>
        <p className="mt-2 max-w-xl text-muted">Toca cualquier traste para oír la nota. Elige un acorde con el mouse o con las teclas 1 a 9, y rasguea con J y K.</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Acordes">
        {PICKER.map((id, i) => (
          <button
            key={id}
            aria-pressed={id === chordId}
            onClick={() => choose(id)}
            className="grid min-w-16 rounded-lg border-[1.5px] border-line bg-surface px-3 py-1.5 text-left leading-tight aria-pressed:border-brass aria-pressed:bg-brass-soft"
          >
            <b className="font-display text-lg">{id}</b>
            <small className="text-xs text-muted">{CHORDS[id].spanish}{CHORDS[id].variant === 'facil' ? ' · fácil' : ''}</small>
            <kbd className="font-mono text-[10px] text-muted">tecla {i + 1}</kbd>
          </button>
        ))}
      </div>
      <Fretboard
        frets={chord.frets}
        fingers={chord.fingers}
        onPlay={(s, f) => {
          getEngine().pluck(s, f)
          const n = noteName(noteMidi(s, f))
          setReadout(`Cuerda ${6 - s} · traste ${f} · ${n.spanish} (${n.letter})`)
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => strum(chordId, 'D')} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-bold text-bg">↓ Rasgar abajo <span className="font-mono opacity-60">J</span></button>
        <button onClick={() => strum(chordId, 'U')} className="rounded-lg border-[1.5px] border-line px-4 py-2.5 text-sm font-bold">↑ Rasgar arriba <span className="font-mono opacity-60">K</span></button>
        <button onClick={() => getEngine().arpeggio(chord.frets)} className="rounded-lg border-[1.5px] border-line px-4 py-2.5 text-sm font-bold">Arpegio</button>
        <span className="font-mono text-sm text-muted" aria-live="polite">{readout}</span>
      </div>
      <PracticePanel
        progression={search.prog}
        custom={custom}
        bpm={search.bpm ?? 72}
        onChange={({ progression, bpm }) =>
          void navigate({ search: progression === 'custom' ? { acordes: search.acordes, bpm } : { prog: progression, bpm }, replace: true, resetScroll: false })}
        onChord={(id) => isChordId(id) && setChordId(id)}
      />
    </main>
  )
}
