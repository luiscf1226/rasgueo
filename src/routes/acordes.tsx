import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { CHORDS, familyOf, type ChordId } from '~/content/chords'
import { GuitarDiagram } from '~/components/GuitarDiagram'

export const Route = createFileRoute('/acordes')({
  head: () => ({ meta: [{ title: 'Biblioteca de acordes · Rasgueo' }] }),
  component: Acordes,
})

const FAMILIES = [
  ['mayor', 'Mayores', 'Alegres y brillantes. La base de casi todo.'],
  ['menor', 'Menores', 'Tristes o melancólicos.'],
  ['septima', 'Séptimas', 'Blues, rancheras y transiciones con tensión.'],
  ['color', 'Con color', 'sus, add9 y maj7: suenan a guitarrista con experiencia.'],
  ['cejilla', 'Con cejilla', 'Una forma que se mueve por todo el mástil.'],
  ['potencia', 'Power chords', 'Dos o tres notas: el sonido del rock.'],
] as const

const IDS = Object.keys(CHORDS) as ChordId[]

function Acordes() {
  const [selected, setSelected] = useState<ChordId>('G')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const match = (id: ChordId) => !q || CHORDS[id].label.toLowerCase().includes(q) || CHORDS[id].spanish.toLowerCase().includes(q)
  return (
    <main className="wrap grid gap-6 py-12">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Biblioteca de acordes</h1>
        <p className="mt-2 max-w-2xl text-muted">{IDS.length} acordes con la guitarra completa: dónde va cada dedo, qué cuerdas suenan y cómo suena.</p>
      </div>
      <div className="sticky top-0 z-10 grid gap-3 bg-bg py-2">
        <GuitarDiagram chord={CHORDS[selected]} />
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar: Am, séptima, Re…"
        className="rounded-lg border border-line bg-surface px-3 py-2"
        aria-label="Buscar acorde"
      />
      {FAMILIES.map(([family, title, text]) => {
        const ids = IDS.filter((id) => familyOf(CHORDS[id]) === family && match(id))
        if (!ids.length) return null
        return (
          <section key={family} className="grid gap-2" aria-label={title}>
            <h2 className="font-display text-2xl font-bold">{title}</h2>
            <p className="text-sm text-muted">{text}</p>
            <div className="flex flex-wrap gap-2">
              {ids.map((id) => (
                <button
                  key={id}
                  aria-pressed={id === selected}
                  onClick={() => setSelected(id)}
                  className="grid min-w-20 rounded-lg border-[1.5px] border-line bg-surface px-3 py-1.5 text-left leading-tight aria-pressed:border-brass aria-pressed:bg-brass-soft"
                >
                  <b className="font-display text-lg">{CHORDS[id].label}</b>
                  <small className="text-xs text-muted">{CHORDS[id].spanish}{CHORDS[id].variant === 'facil' ? ' · fácil' : ''}</small>
                </button>
              ))}
            </div>
          </section>
        )
      })}
    </main>
  )
}
