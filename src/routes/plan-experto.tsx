import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { EXPERT_PLAN, skillId } from '~/content/expert'
import { findTutorial } from '~/content/tutorials'
import { ProgressBar, Tag, buttonClass } from '~/components/ui'
import { isStringArray, readJson, writeJson } from '~/lib/local'
import { useTutorialsDone } from '~/lib/tutorials'

export const Route = createFileRoute('/plan-experto')({
  head: () => ({ meta: [{ title: 'Plan experto · Rasgueo' }] }),
  component: PlanExperto,
})

const KEY = 'rasgueo-plan-experto'
const TOTAL = EXPERT_PLAN.reduce((n, m) => n + m.skills.length, 0)

function PlanExperto() {
  const [done, setDone] = useState<string[]>([])
  useEffect(() => setDone(readJson(KEY, [], isStringArray)), [])
  const tutorials = useTutorialsDone()
  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]
    writeJson(KEY, next.length ? next : undefined)
    setDone(next)
  }
  const current = EXPERT_PLAN.find((m) => m.skills.some((_, k) => !done.includes(skillId(m.month, k))))
  return (
    <main className="wrap grid gap-6 py-12">
      <div className="grid gap-3">
        <h1 className="font-display max-w-3xl text-4xl font-extrabold text-balance">Plan experto: 12 meses</h1>
        <p className="max-w-3xl text-muted">
          Ser experto toma años de práctica, pero con 30 minutos al día, 5 días a la semana, en 12 meses llegas a un nivel avanzado sólido: tocas y cantas
          tu repertorio, lees cualquier tab, improvisas y tocas fingerstyle. Cada mes tiene metas medibles: márcalas cuando las cumplas y no avances con metas
          pendientes.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-sm text-muted">{done.length} de {TOTAL} metas</span>
          <ProgressBar value={(done.length / TOTAL) * 100} label="Avance del plan experto" />
        </div>
        {current && <p className="rounded-lg bg-brass-soft px-4 py-3 font-semibold">Vas en el mes {current.month}: {current.title}. Meta: {current.goal}</p>}
      </div>
      <ol className="grid gap-4">
        {EXPERT_PLAN.map((m) => {
          const count = m.skills.filter((_, k) => done.includes(skillId(m.month, k))).length
          const complete = count === m.skills.length
          return (
            <li key={m.month} className={`grid gap-3 rounded-lg border bg-surface p-4 ${m === current ? 'border-brass' : 'border-line'}`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`grid size-10 place-items-center rounded-full border-2 font-display text-lg font-extrabold ${complete ? 'border-brass bg-brass text-brass-ink' : 'border-line'}`} aria-hidden>
                  {m.month}
                </span>
                <h2 className="font-display text-xl font-bold">Mes {m.month} · {m.title}</h2>
                {m === current && <Tag>Ahora</Tag>}
                <span className="ml-auto font-mono text-sm text-muted">{count}/{m.skills.length}</span>
              </div>
              <p className="text-muted">{m.goal}</p>
              <ul className="grid gap-1.5 md:grid-cols-2">
                {m.skills.map((skill, k) => {
                  const id = skillId(m.month, k)
                  return (
                    <li key={id}>
                      <label className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1 text-sm hover:bg-bg">
                        <input type="checkbox" checked={done.includes(id)} onChange={() => toggle(id)} className="mt-1 size-4 accent-[var(--brass)]" />
                        <span className={done.includes(id) ? 'text-muted line-through' : ''}>{skill}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-wrap gap-2">
                {m.tutorials.map((slug) => {
                  const t = findTutorial(slug)
                  return t ? (
                    <Link key={slug} to="/tutoriales/$slug" params={{ slug }} className={`${buttonClass.secondary} px-3 py-1.5`}>
                      {tutorials.done.has(slug) ? '✓ ' : ''}{t.title}
                    </Link>
                  ) : null
                })}
                {m.tools.map((tool) => (
                  <Link key={tool.to} to={tool.to} className={`${buttonClass.secondary} px-3 py-1.5`}>{tool.label} →</Link>
                ))}
              </div>
            </li>
          )
        })}
      </ol>
    </main>
  )
}
