import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { CHORDS, isChordId } from '~/content/chords'
import { LEVELS } from '~/content/levels'
import { findProgression, findSong } from '~/content/songs'
import { ChordDiagram, Tag, buttonClass } from '~/components/ui'

export const Route = createFileRoute('/canciones/$slug')({
  loader: ({ params }) => {
    if (!findSong(params.slug)) throw notFound()
    return { slug: params.slug }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${findSong(loaderData?.slug ?? '')?.title ?? 'Canción'} · Rasgueo` }] }),
  component: Cancion,
})

function Cancion() {
  const { slug } = Route.useLoaderData()
  const song = findSong(slug)!
  const level = LEVELS[song.level]!
  return (
    <main className="wrap grid max-w-3xl gap-6 py-12">
      <Link to="/canciones" className="text-sm font-semibold text-muted hover:text-ink">← Canciones</Link>
      <div className="flex flex-wrap items-baseline gap-3">
        <h1 className="font-display text-4xl font-extrabold">{song.title}</h1>
        <Link to="/ruta/$nivel" params={{ nivel: String(level.number) }}><Tag>Nivel {level.number}: {level.title}</Tag></Link>
      </div>
      <p className="text-muted">
        Toca sobre la grabación oficial. Practica cada parte a velocidad lenta en el practicador y sube hasta el tempo de la grabación.
      </p>

      <ol className="grid gap-3" aria-label="Mapa de la canción">
        {song.sections.map((section) => {
          const prog = findProgression(section.progression)
          return (
            <li key={section.name} className="grid gap-3 rounded-lg border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl font-bold">{section.name}</h2>
                <span className="font-mono">{section.chords.join(' – ')}</span>
                {!section.verified && <Tag tone="sky">Por verificar</Tag>}
              </div>
              <div className="flex flex-wrap gap-2">
                {[...new Set(section.chords)].filter(isChordId).map((id) => <ChordDiagram key={id} chord={CHORDS[id]} />)}
              </div>
              {prog && (
                <Link to="/guitarra" search={{ prog: prog.id, bpm: 60 }} className={`${buttonClass.secondary} justify-self-start`}>
                  Practicar {section.name.toLowerCase()} a 60 bpm
                </Link>
              )}
            </li>
          )
        })}
      </ol>

      <p className="rounded-md bg-surface px-3 py-2 text-sm text-muted">
        Faltan coros y puentes. Los acordes vienen del cifrado de la comunidad en{' '}
        <a href={song.chartUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky hover:underline">LaCuerda</a> y se
        verifican con la grabación oficial antes de publicarse.
      </p>
    </main>
  )
}
