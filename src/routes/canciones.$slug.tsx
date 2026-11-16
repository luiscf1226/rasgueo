import { convexQuery } from '@convex-dev/react-query'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { api } from '../../convex/_generated/api'
import { CHORDS, isChordId } from '~/content/chords'
import { LEVELS } from '~/content/levels'
import { findSong } from '~/content/songs'
import type { Song } from '~/content/types'
import { SongSteps } from '~/components/SongSteps'
import { ChordDiagram, Tag, buttonClass } from '~/components/ui'

const claudeSong = (slug: string) => convexQuery(api.songs.bySlug, { slug })

export const Route = createFileRoute('/canciones/$slug')({
  loader: async ({ params, context }) => {
    const song = findSong(params.slug) ?? (await context.queryClient.ensureQueryData(claudeSong(params.slug)))
    if (!song) throw notFound()
    return { slug: params.slug, title: song.title }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? 'Canción'} · Rasgueo` }] }),
  component: Cancion,
})

function Cancion() {
  const { slug } = Route.useLoaderData()
  const { data: added } = useSuspenseQuery(claudeSong(slug))
  const song: Song | undefined = findSong(slug) ?? added ?? undefined
  if (!song) return <main className="wrap py-16"><h1 className="font-display text-3xl font-extrabold">Esta canción ya no existe</h1></main>
  const level = song.level !== undefined ? LEVELS[song.level] : undefined
  return (
    <main className="wrap grid max-w-3xl gap-6 py-12">
      <Link to="/canciones" className="text-sm font-semibold text-muted hover:text-ink">← Canciones</Link>
      <div className="grid gap-2">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="font-display text-4xl font-extrabold">{song.title}</h1>
          {level && <Link to="/ruta/$nivel" params={{ nivel: String(level.number) }}><Tag>Nivel {level.number}: {level.title}</Tag></Link>}
          {song.capo ? <Tag tone="sky">Capo en el traste {song.capo}</Tag> : null}
          {song.fromClaude && <Tag tone="sky">Agregada desde Claude</Tag>}
        </div>
        <p className="text-muted">{song.artist}</p>
      </div>
      <p className="text-muted">
        Sigue la canción paso a paso: cada recuadro es un compás. Empieza lento con el metrónomo y, cuando no te trabes, tócala sobre la grabación oficial.
      </p>
      {song.notes && <p className="border-l-[3px] border-brass bg-brass-soft px-3 py-2 text-sm">{song.notes}</p>}

      <SongSteps song={song} />

      <h2 className="font-display text-2xl font-bold">Las partes</h2>
      <ol className="grid gap-3" aria-label="Partes de la canción">
        {song.sections.map((section) => {
          const times = (song.form ?? []).filter((n) => n === section.name).length
          return (
            <li key={section.name} className="grid gap-3 rounded-lg border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-display text-xl font-bold">{section.name}</h3>
                <span className="font-mono">{section.chords.join(' – ')}{section.repeat ? ` ×${section.repeat}` : ''}</span>
                {times > 1 && <span className="text-sm text-muted">suena {times} veces</span>}
                {!section.verified && <Tag tone="sky">Por verificar</Tag>}
              </div>
              {section.lyric && <p className="font-semibold">“{section.lyric}”</p>}
              <div className="flex flex-wrap gap-2">
                {[...new Set(section.chords)].filter(isChordId).map((id) => <ChordDiagram key={id} chord={CHORDS[id]} />)}
              </div>
              <Link
                to="/guitarra"
                search={{ acordes: section.chords.join(','), bpm: 60 }}
                className={`${buttonClass.secondary} justify-self-start`}
              >
                Practicar {section.name.toLowerCase()} a 60 bpm
              </Link>
            </li>
          )
        })}
      </ol>

      {song.chartUrl && (
        <p className="rounded-md bg-surface px-3 py-2 text-sm text-muted">
          Los acordes vienen del{' '}
          <a href={song.chartUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky hover:underline">cifrado de la comunidad</a> y se
          verifican con la grabación oficial.
        </p>
      )}
    </main>
  )
}
