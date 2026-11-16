import { Link, createFileRoute } from '@tanstack/react-router'
import { CHORDS } from '~/content/chords'
import { LEVELS, TOTAL_LESSONS } from '~/content/levels'
import { Milestone, ProgressBar, SavedHint, Tag } from '~/components/ui'
import { useMilestones, useProgress } from '~/lib/progress'

export const Route = createFileRoute('/ruta/')({
  head: () => ({ meta: [{ title: 'Ruta · Rasgueo' }] }),
  component: Ruta,
})

function Ruta() {
  const { done, toggle, synced } = useProgress()
  const { achieved } = useMilestones()
  return (
    <main className="wrap py-12">
      <h1 className="font-display text-4xl font-extrabold">La ruta hasta Tercer Cielo</h1>
      <p className="mt-2 max-w-xl text-muted">Cada nivel termina con un hito concreto. Avanzas cuando lo logras.</p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <span className="font-mono text-sm text-muted">{done.size} de {TOTAL_LESSONS} lecciones</span>
        <ProgressBar value={(done.size / TOTAL_LESSONS) * 100} label="Progreso de la ruta" />
        <SavedHint synced={synced} />
      </div>
      <ol className="mt-8 grid gap-8">
        {LEVELS.map((level) => {
          const complete = level.lessons.every((l) => done.has(l.id))
          return (
            <li key={level.id} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4">
              <span
                className={`grid h-12 w-12 place-items-center rounded-full border-2 font-display text-xl font-extrabold ${complete ? 'border-brass bg-brass text-brass-ink' : level.isGoal ? 'border-brass text-brass' : 'border-line'}`}
                aria-label={complete ? `Nivel ${level.number} completado` : `Nivel ${level.number}`}
              >
                {level.number}
              </span>
              <div className="grid min-w-0 gap-3">
                <div className="flex flex-wrap items-baseline gap-3">
                  <h2 className="font-display text-2xl font-bold">
                    <Link to="/ruta/$nivel" params={{ nivel: String(level.number) }} className="hover:text-brass">{level.title}</Link>
                  </h2>
                  <span className="font-mono text-xs text-muted">{level.weeks}</span>
                  {level.isGoal && <Tag>Meta</Tag>}
                  {achieved.has(level.id) && <Tag tone="sky">Hito logrado</Tag>}
                </div>
                <ul className="grid gap-1">
                  {level.lessons.map((lesson) => (
                    <li key={lesson.id} className="flex items-start gap-3 rounded-md px-2 py-1.5 hover:bg-surface">
                      <input
                        id={`leccion-${lesson.id}`}
                        type="checkbox"
                        className="mt-1.5 size-4 accent-brass"
                        checked={done.has(lesson.id)}
                        onChange={(e) => toggle(lesson.id, e.target.checked)}
                        aria-label={`Completada: ${lesson.title}`}
                      />
                      <Link to="/leccion/$lessonId" params={{ lessonId: lesson.id }} className={`hover:text-brass ${done.has(lesson.id) ? 'text-muted line-through' : ''}`}>
                        {lesson.title}
                      </Link>
                      <span className="ml-auto font-mono text-xs whitespace-nowrap text-muted">{lesson.minutes} min</span>
                    </li>
                  ))}
                </ul>
                <Milestone>{level.milestone}</Milestone>
                {level.newChords.length > 0 && (
                  <p className="font-mono text-sm text-muted">Acordes nuevos: {level.newChords.map((id) => CHORDS[id].label).join(', ')}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </main>
  )
}
