import { Link, createFileRoute } from '@tanstack/react-router'
import { CHORDS, isChordId } from '~/content/chords'
import { SONGS } from '~/content/songs'
import { ChordDiagram, Tag } from '~/components/ui'

export const Route = createFileRoute('/canciones/')({
  head: () => ({ meta: [{ title: 'Canciones · Rasgueo' }] }),
  component: Canciones,
})

function Canciones() {
  return (
    <main className="wrap grid gap-6 py-12">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Canciones de la meta</h1>
        <p className="mt-2 max-w-xl text-muted">Solo acordes y estructura. La letra y el audio están en la grabación oficial.</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {SONGS.map((song) => {
          const chords = [...new Set(song.sections.flatMap((s) => s.chords))].filter(isChordId)
          return (
            <li key={song.slug} className="grid content-start gap-3 rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap gap-2">
                <Tag>Nivel {song.level}</Tag>
                {song.sections.some((s) => !s.verified) && <Tag tone="sky">Cifrado por verificar</Tag>}
              </div>
              <h2 className="font-display text-2xl font-bold">
                <Link to="/canciones/$slug" params={{ slug: song.slug }} className="hover:text-brass">{song.title}</Link>
              </h2>
              <div className="flex flex-wrap gap-2">{chords.map((id) => <ChordDiagram key={id} chord={CHORDS[id]} />)}</div>
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-muted">Después de la ruta: Cada día, Cielo y Un día te veré.</p>
    </main>
  )
}
