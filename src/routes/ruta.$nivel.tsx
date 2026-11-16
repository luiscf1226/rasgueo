import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { CHORDS } from '~/content/chords'
import { LEVELS } from '~/content/levels'
import { Recorder } from '~/components/Recorder'
import { ChordDiagram, Milestone, ProgressBar, SavedHint, Tag, buttonClass } from '~/components/ui'
import { useMode } from '~/lib/mode'
import { useMilestones, useProgress } from '~/lib/progress'

export const Route = createFileRoute('/ruta/$nivel')({
  loader: ({ params }) => {
    const level = LEVELS.find((l) => String(l.number) === params.nivel)
    if (!level) throw notFound()
    return { levelId: level.id }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${LEVELS.find((l) => l.id === loaderData?.levelId)?.title ?? 'Nivel'} · Rasgueo` }],
  }),
  component: Nivel,
})

function Nivel() {
  const { levelId } = Route.useLoaderData()
  const level = LEVELS.find((l) => l.id === levelId)!
  const { done, toggle, synced } = useProgress()
  const { achieved, toggle: toggleMilestone } = useMilestones()
  const [mode] = useMode()
  const count = level.lessons.filter((l) => done.has(l.id)).length
  const prev = LEVELS[level.number - 1]
  const next = LEVELS[level.number + 1]

  return (
    <main className="wrap grid gap-8 py-12">
      <div>
        <Link to="/ruta" className="text-sm font-semibold text-muted hover:text-ink">← La ruta</Link>
        <div className="mt-3 flex flex-wrap items-baseline gap-3">
          <h1 className="font-display text-4xl font-extrabold">
            <span className="text-brass">{level.number}</span> · {level.title}
          </h1>
          {level.isGoal && <Tag>Meta</Tag>}
        </div>
        <p className="mt-1 font-mono text-sm text-muted">{level.weeks} · Ritmo: {level.rhythm}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span className="font-mono text-sm text-muted">{count} de {level.lessons.length} lecciones</span>
          <ProgressBar value={(count / level.lessons.length) * 100} label={`Progreso del nivel ${level.number}`} />
          <SavedHint synced={synced} />
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section aria-labelledby="lecciones" className="grid content-start gap-2">
          <h2 id="lecciones" className="font-display text-2xl font-bold">Lecciones</h2>
          <ol className="grid gap-2">
            {level.lessons.map((lesson, i) => (
              <li key={lesson.id} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3">
                <input
                  id={`nivel-leccion-${lesson.id}`}
                  type="checkbox"
                  className="size-4 accent-brass"
                  checked={done.has(lesson.id)}
                  onChange={(e) => toggle(lesson.id, e.target.checked)}
                  aria-label={`Completada: ${lesson.title}`}
                />
                <span className="font-mono text-xs text-muted">{i + 1}</span>
                <Link to="/leccion/$lessonId" params={{ lessonId: lesson.id }} className="font-semibold hover:text-brass">{lesson.title}</Link>
                <span className="ml-auto font-mono text-xs whitespace-nowrap text-muted">{lesson.minutes} min</span>
              </li>
            ))}
          </ol>
        </section>

        <aside className="grid content-start gap-4">
          <Milestone>{level.milestone}</Milestone>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input id={`hito-${level.id}`} type="checkbox" className="size-4 accent-brass" checked={achieved.has(level.id)} onChange={(e) => toggleMilestone(level.id, e.target.checked)} />
            Logré el hito
          </label>
          <p className="rounded-md bg-surface px-3 py-2 text-sm text-muted">
            <b className="text-ink">{mode === 'virtual' ? 'En la virtual:' : 'Con tu guitarra:'}</b> {mode === 'virtual' ? level.tipVirtual : level.tipPhysical}
          </p>
          {level.newChords.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-semibold">Acordes de este nivel</h2>
              <div className="flex flex-wrap gap-2">
                {level.newChords.map((id) => <ChordDiagram key={id} chord={CHORDS[id]} />)}
              </div>
            </div>
          )}
          <Recorder levelId={level.id} />
        </aside>
      </div>

      <nav className="flex flex-wrap justify-between gap-3 border-t border-line pt-6" aria-label="Niveles">
        {prev ? <Link to="/ruta/$nivel" params={{ nivel: String(prev.number) }} className={buttonClass.secondary}>← Nivel {prev.number}</Link> : <span />}
        {next && <Link to="/ruta/$nivel" params={{ nivel: String(next.number) }} className={buttonClass.secondary}>Nivel {next.number}: {next.title} →</Link>}
      </nav>
    </main>
  )
}
