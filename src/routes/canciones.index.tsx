import { convexQuery } from '@convex-dev/react-query'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { api } from '../../convex/_generated/api'
import { CHORDS, isChordId } from '~/content/chords'
import { SONGS } from '~/content/songs'
import type { Song } from '~/content/types'
import { ChordDiagram, Tag } from '~/components/ui'

const claudeSongs = convexQuery(api.songs.list, {})

export const Route = createFileRoute('/canciones/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(claudeSongs),
  head: () => ({ meta: [{ title: 'Canciones · Rasgueo' }] }),
  component: Canciones,
})

function Canciones() {
  const { data: added } = useSuspenseQuery(claudeSongs)
  const songs: readonly Song[] = [...SONGS, ...added]
  return (
    <main className="wrap grid gap-6 py-12">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Canciones</h1>
        <p className="mt-2 max-w-xl text-muted">
          Solo acordes y estructura. La letra y el audio están en la grabación oficial. Las que tienen capo se tocan con formas abiertas.
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {songs.map((song) => {
          const chords = [...new Set(song.sections.flatMap((s) => s.chords))].filter(isChordId)
          return (
            <li key={song.slug} className="grid content-start gap-3 rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap gap-2">
                {song.level !== undefined && <Tag>Nivel {song.level}</Tag>}
                {song.capo ? <Tag tone="sky">Capo {song.capo}</Tag> : null}
                {song.fromClaude && <Tag tone="sky">Agregada desde Claude</Tag>}
                {song.sections.some((s) => !s.verified) && <Tag tone="sky">Cifrado por verificar</Tag>}
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold">
                  <Link to="/canciones/$slug" params={{ slug: song.slug }} className="hover:text-brass">{song.title}</Link>
                </h2>
                <p className="text-sm text-muted">{song.artist}</p>
              </div>
              <div className="flex flex-wrap gap-2">{chords.map((id) => <ChordDiagram key={id} chord={CHORDS[id]} />)}</div>
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-muted">
        ¿Quieres otra canción? Pídesela a Claude: el servidor MCP de Rasgueo la agrega aquí con sus acordes.
      </p>
    </main>
  )
}
