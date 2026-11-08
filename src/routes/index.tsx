import { Link, createFileRoute } from '@tanstack/react-router'
import { CHORDS } from '~/content/chords'
import { LEVELS, TOTAL_LESSONS } from '~/content/levels'
import { SONGS } from '~/content/songs'
import { TUTORIALS } from '~/content/tutorials'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const stats = [
    [TUTORIALS.length, 'tutoriales'],
    [TOTAL_LESSONS, 'lecciones'],
    [Object.keys(CHORDS).length, 'acordes'],
    [SONGS.length, 'canciones'],
    [LEVELS.length, 'niveles'],
  ] as const
  return (
    <main className="wrap py-14">
      <h1 className="font-display max-w-3xl text-5xl font-extrabold leading-tight text-balance">
        De no saber un acorde a tocar <span className="text-brass">“Mi último día”</span> completa.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Lecciones cortas en español, ejercicios con metrónomo y una ruta que termina en canciones de Tercer Cielo.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/plan" className="rounded-full bg-brass px-5 py-3 font-bold text-brass-ink">Ya tengo guitarra: plan de 2 semanas</Link>
        <Link to="/plan-experto" className="rounded-full px-5 py-3 font-bold shadow-[inset_0_0_0_1.5px_var(--line)]">Plan experto: 12 meses</Link>
        <Link to="/leer" className="rounded-full px-5 py-3 font-bold shadow-[inset_0_0_0_1.5px_var(--line)]">Toca cualquier canción</Link>
        <Link to="/tutoriales" className="rounded-full px-5 py-3 font-bold shadow-[inset_0_0_0_1.5px_var(--line)]">Tutoriales: de principiante a pro</Link>
        <Link to="/ruta" className="rounded-full px-5 py-3 font-bold shadow-[inset_0_0_0_1.5px_var(--line)]">Empezar nivel 0</Link>
        <Link to="/guitarra" className="rounded-full px-5 py-3 font-bold shadow-[inset_0_0_0_1.5px_var(--line)]">Probar la guitarra virtual</Link>
        <Link to="/hoy" className="rounded-full px-5 py-3 font-bold shadow-[inset_0_0_0_1.5px_var(--line)]">Práctica de hoy</Link>
      </div>
      <dl className="mt-8 flex flex-wrap gap-8">
        {stats.map(([n, label]) => (
          <div key={label}>
            <dt className="sr-only">{label}</dt>
            <dd className="font-display text-3xl font-extrabold">{n}</dd>
            <span className="text-sm text-muted">{label}</span>
          </div>
        ))}
      </dl>
    </main>
  )
}
