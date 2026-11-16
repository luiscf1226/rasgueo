import { createFileRoute } from '@tanstack/react-router'
import { CHORDS } from '~/content/chords'
import { LEVELS } from '~/content/levels'

export const Route = createFileRoute('/ruta')({
  head: () => ({ meta: [{ title: 'Ruta · Rasgueo' }] }),
  component: Ruta,
})

function Ruta() {
  return (
    <main className="wrap py-12">
      <h1 className="font-display text-4xl font-extrabold">La ruta hasta Tercer Cielo</h1>
      <p className="mt-2 max-w-xl text-muted">Cada nivel termina con un hito concreto. Avanzas cuando lo logras.</p>
      <ol className="mt-8 grid gap-8">
        {LEVELS.map((level) => (
          <li key={level.id} className="grid grid-cols-[3rem_1fr] gap-4">
            <span className="font-display grid h-12 w-12 place-items-center rounded-full border-2 border-line text-xl font-extrabold">
              {level.number}
            </span>
            <div className="grid gap-3">
              <div className="flex flex-wrap items-baseline gap-3">
                <h2 className="font-display text-2xl font-bold">{level.title}</h2>
                <span className="font-mono text-xs text-muted">{level.weeks}</span>
              </div>
              <ul className="grid gap-1">
                {level.lessons.map((lesson) => (
                  <li key={lesson.id} className="flex justify-between gap-4">
                    <span>{lesson.title}</span>
                    <span className="font-mono text-xs text-muted">{lesson.minutes} min</span>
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
        ))}
      </ol>
    </main>
  )
}
