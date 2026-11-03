import { createFileRoute } from '@tanstack/react-router'
import { CHORDS } from '~/content/chords'
import { LEVELS, TOTAL_LESSONS } from '~/content/levels'
import { CLERK_ENABLED } from '~/lib/env'
import { useProgress } from '~/lib/progress'

export const Route = createFileRoute('/ruta')({
  head: () => ({ meta: [{ title: 'Ruta · Rasgueo' }] }),
  component: Ruta,
})

function Ruta() {
  const { done, toggle, synced } = useProgress()
  const pct = Math.round((done.size / TOTAL_LESSONS) * 100)
  return (
    <main className="wrap py-12">
      <h1 className="font-display text-4xl font-extrabold">La ruta hasta Tercer Cielo</h1>
      <p className="mt-2 max-w-xl text-muted">Cada nivel termina con un hito concreto. Avanzas cuando lo logras.</p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <span className="font-mono text-sm text-muted">{done.size} de {TOTAL_LESSONS} lecciones</span>
        <div className="h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso de la ruta">
          <div className="h-full rounded-full bg-brass transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-sm text-muted">
          {synced ? 'Guardado en tu cuenta' : CLERK_ENABLED ? 'Guardado en este navegador. Inicia sesión para no perderlo.' : 'Guardado en este navegador'}
        </span>
      </div>
      <ol className="mt-8 grid gap-8">
        {LEVELS.map((level) => {
          const complete = level.lessons.every((l) => done.has(l.id))
          return (
          <li key={level.id} className="grid grid-cols-[3rem_1fr] gap-4">
            <span className={`font-display grid h-12 w-12 place-items-center rounded-full border-2 text-xl font-extrabold ${complete ? 'border-brass bg-brass text-brass-ink' : 'border-line'}`}>
              {level.number}
            </span>
            <div className="grid gap-3">
              <div className="flex flex-wrap items-baseline gap-3">
                <h2 className="font-display text-2xl font-bold">{level.title}</h2>
                <span className="font-mono text-xs text-muted">{level.weeks}</span>
              </div>
              <ul className="grid gap-1">
                {level.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 hover:bg-surface">
                      <input
                        id={`leccion-${lesson.id}`}
                        type="checkbox"
                        className="mt-1.5 size-4 accent-brass"
                        checked={done.has(lesson.id)}
                        onChange={(e) => toggle(lesson.id, e.target.checked)}
                      />
                      <span className={done.has(lesson.id) ? 'text-muted line-through' : ''}>{lesson.title}</span>
                      <span className="ml-auto font-mono text-xs whitespace-nowrap text-muted">{lesson.minutes} min</span>
                    </label>
                  </li>
                ))}
              </ul>
              <p className="rounded-r-md border-l-4 border-brass bg-brass-soft px-3 py-2 text-sm">
                <b className="block font-mono text-xs uppercase tracking-wider text-brass">Hito</b>
                {level.milestone}
              </p>
              {level.newChords.length > 0 && (
                <p className="font-mono text-sm text-muted">
                  Acordes nuevos: {level.newChords.map((id) => CHORDS[id].label).join(', ')}
                </p>
              )}
            </div>
          </li>
          )
        })}
      </ol>
    </main>
  )
}
