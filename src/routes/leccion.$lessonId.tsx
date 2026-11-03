import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { ALL_LESSONS, findLesson } from '~/content/levels'
import { findProgression } from '~/content/songs'
import { CHORDS, isChordId } from '~/content/chords'
import { ChordDiagram, Milestone, Tag, buttonClass } from '~/components/ui'
import { useMode } from '~/lib/mode'
import { useProgress } from '~/lib/progress'

export const Route = createFileRoute('/leccion/$lessonId')({
  loader: ({ params }) => {
    if (!findLesson(params.lessonId)) throw notFound()
    return { lessonId: params.lessonId }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${findLesson(loaderData?.lessonId ?? '')?.title ?? 'Lección'} · Rasgueo` }] }),
  component: Leccion,
})

function Leccion() {
  const { lessonId } = Route.useLoaderData()
  const lesson = findLesson(lessonId)!
  const { level } = lesson
  const { done, toggle } = useProgress()
  const [mode] = useMode()
  const index = ALL_LESSONS.findIndex((l) => l.id === lessonId)
  const next = ALL_LESSONS[index + 1]
  const isDone = done.has(lessonId)
  const progression = lesson.exercise && findProgression(lesson.exercise.progression)
  const chords = progression ? [...new Set(progression.chords)].filter(isChordId) : []

  return (
    <main className="wrap grid max-w-3xl gap-6 py-12">
      <Link to="/ruta/$nivel" params={{ nivel: String(level.number) }} className="text-sm font-semibold text-muted hover:text-ink">
        ← Nivel {level.number}: {level.title}
      </Link>
      <div className="flex flex-wrap items-baseline gap-3">
        <h1 className="font-display text-4xl font-extrabold text-balance">{lesson.title}</h1>
        <span className="font-mono text-sm text-muted">{lesson.minutes} min</span>
        {isDone && <Tag tone="sky">Completada</Tag>}
      </div>

      {lesson.videoId ? (
        <div className="aspect-video max-w-full overflow-hidden rounded-lg bg-ink">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${lesson.videoId}`}
            title={lesson.title}
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="grid aspect-video max-w-full place-items-center rounded-lg border border-dashed border-line bg-surface p-6 text-center text-muted">
          El video de esta lección todavía no está grabado.
        </div>
      )}

      <p className="rounded-md bg-surface px-3 py-2 text-muted">
        <b className="text-ink">{mode === 'virtual' ? 'En la virtual:' : 'Con tu guitarra:'}</b> {mode === 'virtual' ? level.tipVirtual : level.tipPhysical}
      </p>

      {lesson.exercise && progression && (
        <section className="grid gap-3 rounded-lg border border-line bg-surface p-4" aria-labelledby="ejercicio">
          <h2 id="ejercicio" className="font-display text-xl font-bold">Ejercicio</h2>
          <p>
            {progression.label} a <span className="font-mono">{lesson.exercise.bpm} bpm</span> con el patrón balada, hasta que salga sin parar.
          </p>
          <div className="flex flex-wrap gap-2">{chords.map((id) => <ChordDiagram key={id} chord={CHORDS[id]} />)}</div>
          <Link
            to="/guitarra"
            search={{ prog: progression.id, bpm: lesson.exercise.bpm }}
            className={`${buttonClass.primary} justify-self-start`}
          >
            Abrir en el practicador
          </Link>
        </section>
      )}

      <Milestone>Al terminar el nivel: {level.milestone}</Milestone>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button onClick={() => toggle(lessonId, !isDone)} className={isDone ? buttonClass.secondary : buttonClass.primary} aria-pressed={isDone}>
          {isDone ? 'Marcar como pendiente' : 'Completar lección'}
        </button>
        {next && (
          <Link to="/leccion/$lessonId" params={{ lessonId: next.id }} className="ml-auto font-semibold text-sky hover:underline">
            Siguiente: {next.title} →
          </Link>
        )}
      </div>
    </main>
  )
}
