import { Link, createFileRoute } from '@tanstack/react-router'
import { LEVEL_INFO, TUTORIALS, type TutorialLevel } from '~/content/tutorials'
import { ProgressBar, Tag } from '~/components/ui'
import { useTutorialsDone } from '~/lib/tutorials'

export const Route = createFileRoute('/tutoriales/')({
  head: () => ({ meta: [{ title: 'Tutoriales · Rasgueo' }] }),
  component: Tutoriales,
})

const LEVELS: readonly TutorialLevel[] = ['principiante', 'intermedio', 'avanzado']

function Tutoriales() {
  const { done } = useTutorialsDone()
  return (
    <main className="wrap grid gap-8 py-12">
      <div className="grid gap-3">
        <h1 className="font-display text-4xl font-extrabold">De principiante a pro</h1>
        <p className="max-w-2xl text-muted">
          {TUTORIALS.length} tutoriales interactivos: cada uno con audio, la guitarra completa y ejercicios que puedes tocar a tu velocidad. Hazlos en orden;
          cuando termines uno, márcalo.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-sm text-muted">{done.size} de {TUTORIALS.length}</span>
          <ProgressBar value={(done.size / TUTORIALS.length) * 100} label="Tutoriales completados" />
        </div>
      </div>
      {LEVELS.map((level) => {
        const list = TUTORIALS.filter((t) => t.level === level)
        const count = list.filter((t) => done.has(t.slug)).length
        return (
          <section key={level} className="grid gap-3" aria-labelledby={`nivel-${level}`}>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 id={`nivel-${level}`} className="font-display text-2xl font-bold">{LEVEL_INFO[level].title}</h2>
              <span className="font-mono text-sm text-muted">{count}/{list.length}</span>
            </div>
            <p className="max-w-2xl text-muted">{LEVEL_INFO[level].text}</p>
            <ol className="grid gap-3 md:grid-cols-2">
              {list.map((t) => (
                <li key={t.slug} className="grid content-start gap-2 rounded-lg border border-line bg-surface p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted">{t.minutes} min</span>
                    {done.has(t.slug) && <Tag>Hecho</Tag>}
                  </div>
                  <h3 className="font-display text-xl font-bold">
                    <Link to="/tutoriales/$slug" params={{ slug: t.slug }} className="hover:text-brass">{t.title}</Link>
                  </h3>
                  <p className="text-sm text-muted">{t.summary}</p>
                </li>
              ))}
            </ol>
          </section>
        )
      })}
    </main>
  )
}
