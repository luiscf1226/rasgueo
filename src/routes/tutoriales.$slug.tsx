import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { TUTORIALS, LEVEL_INFO, findTutorial, type Block } from '~/content/tutorials'
import { ChordSwitcher, RhythmPlayer, ScalePlayer, TabPlayer } from '~/components/PracticeWidgets'
import { Tag, buttonClass } from '~/components/ui'
import { useTutorialsDone } from '~/lib/tutorials'

export const Route = createFileRoute('/tutoriales/$slug')({
  loader: ({ params }) => {
    const t = findTutorial(params.slug)
    if (!t) throw notFound()
    return { slug: t.slug, title: t.title }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? 'Tutorial'} · Rasgueo` }] }),
  component: Tutorial,
})

function Tutorial() {
  const { slug } = Route.useLoaderData()
  const t = findTutorial(slug)!
  const { done, toggle } = useTutorialsDone()
  const i = TUTORIALS.indexOf(t)
  const next = TUTORIALS[i + 1]
  const isDone = done.has(t.slug)
  return (
    <main className="wrap grid max-w-3xl gap-6 py-12">
      <Link to="/tutoriales" className="text-sm font-semibold text-muted hover:text-ink">← Tutoriales</Link>
      <div className="grid gap-2">
        <div className="flex flex-wrap gap-2">
          <Tag>{LEVEL_INFO[t.level].title}</Tag>
          <Tag tone="sky">{t.minutes} min</Tag>
        </div>
        <h1 className="font-display text-4xl font-extrabold text-balance">{t.title}</h1>
        <p className="text-lg text-muted">{t.summary}</p>
      </div>
      <p className="border-l-[3px] border-brass bg-brass-soft px-3 py-2 text-sm"><b className="block font-mono text-[11px] tracking-wider text-brass uppercase">Meta</b>{t.goal}</p>
      {t.blocks.map((b, k) => <BlockView key={`${t.slug}-${k}`} block={b} />)}
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button onClick={() => toggle(t.slug, !isDone)} aria-pressed={isDone} className={isDone ? buttonClass.secondary : buttonClass.primary}>
          {isDone ? '✓ Completado' : 'Marcar como completado'}
        </button>
        {next && (
          <Link to="/tutoriales/$slug" params={{ slug: next.slug }} className={`${buttonClass.secondary} ml-auto`}>
            Siguiente: {next.title} →
          </Link>
        )}
      </div>
    </main>
  )
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.kind) {
    case 'h':
      return <h2 className="font-display text-2xl font-bold">{b.text}</h2>
    case 'p':
      return <p className="leading-relaxed">{b.text}</p>
    case 'tip':
      return <p className="rounded-lg bg-sky/10 px-4 py-3 text-sm"><b className="text-sky">Consejo: </b>{b.text}</p>
    case 'list':
      return <ul className="grid list-disc gap-1.5 pl-5">{b.items.map((x) => <li key={x}>{x}</li>)}</ul>
    case 'chords':
      return <ChordSwitcher chords={b.chords} />
    case 'rhythm':
      return <RhythmPlayer rhythm={b.rhythm} chords={b.chords} />
    case 'tab':
      return <TabPlayer title={b.title} notes={b.notes} bpm={b.bpm} />
    case 'notes':
      return <ScalePlayer title={b.title} notes={b.notes} />
    case 'table':
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-sm">
            <thead><tr>{b.head.map((h) => <th key={h} className="border-b border-line px-3 py-2 text-left font-mono text-[11px] tracking-wider text-muted uppercase">{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={`border-b border-line px-3 py-2 ${j === 0 ? 'font-semibold' : ''}`}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )
    case 'link':
      return <Link to={b.to} className={`${buttonClass.secondary} justify-self-start`}>{b.label} →</Link>
  }
}
