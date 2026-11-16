import { useState } from 'react'
import { useClerk } from '@clerk/tanstack-react-start'
import { createFileRoute } from '@tanstack/react-router'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { LEVELS, TOTAL_LESSONS } from '~/content/levels'
import { ModeToggle, ProgressBar, buttonClass } from '~/components/ui'
import { usePractice } from '~/lib/practice'
import { useMilestones, useProgress } from '~/lib/progress'
import { useSession } from '~/lib/session'

export const Route = createFileRoute('/_auth/perfil')({
  head: () => ({ meta: [{ title: 'Perfil · Rasgueo' }] }),
  component: Perfil,
})

function Perfil() {
  const { me } = useSession()
  const { done } = useProgress()
  const { achieved } = useMilestones()
  const { summary } = usePractice()
  const removeAccount = useMutation(api.users.removeAccount)
  const { signOut } = useClerk()
  const [confirming, setConfirming] = useState(false)

  return (
    <main className="wrap grid max-w-3xl gap-8 py-12">
      <div className="flex items-center gap-4">
        {me?.imageUrl && <img src={me.imageUrl} alt="" className="size-14 rounded-full" />}
        <div>
          <h1 className="font-display text-3xl font-extrabold">{me?.name ?? 'Tu perfil'}</h1>
          <div className="mt-2"><ModeToggle /></div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          ['Lecciones', `${done.size}/${TOTAL_LESSONS}`],
          ['Hitos', `${achieved.size}/${LEVELS.length}`],
          ['Racha', `${summary?.streak ?? 0} días`],
          ['Esta semana', `${summary?.weekMinutes ?? 0} min`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-line bg-surface p-4">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="font-display text-2xl font-extrabold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="grid gap-3" aria-labelledby="niveles">
        <h2 id="niveles" className="font-display text-xl font-bold">Niveles</h2>
        {LEVELS.map((l) => {
          const n = l.lessons.filter((x) => done.has(x.id)).length
          return (
            <div key={l.id} className="flex flex-wrap items-center gap-3">
              <span className="w-48 text-sm">{l.number} · {l.title}</span>
              <ProgressBar value={(n / l.lessons.length) * 100} label={`Nivel ${l.number}`} />
              <span className="font-mono text-xs text-muted">{n}/{l.lessons.length}</span>
            </div>
          )
        })}
      </section>

      <section className="grid gap-3 border-t border-line pt-6" aria-labelledby="cuenta">
        <h2 id="cuenta" className="font-display text-xl font-bold">Borrar mi progreso</h2>
        <p className="text-sm text-muted">Borra tus lecciones, hitos, minutos de práctica y grabaciones. No se puede deshacer.</p>
        {confirming ? (
          <div className="flex flex-wrap gap-3">
            <button
              onClick={async () => {
                await removeAccount()
                await signOut({ redirectUrl: '/' })
              }}
              className="inline-flex items-center rounded-lg bg-[#b42318] px-4 py-2.5 text-sm font-bold text-white"
            >
              Sí, borrar todo
            </button>
            <button onClick={() => setConfirming(false)} className={buttonClass.secondary}>Cancelar</button>
          </div>
        ) : (
          <button onClick={() => setConfirming(true)} className={`${buttonClass.secondary} justify-self-start`}>Borrar mi progreso…</button>
        )}
      </section>
    </main>
  )
}
