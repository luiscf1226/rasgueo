import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/herramientas')({
  head: () => ({ meta: [{ title: 'Herramientas · Rasgueo' }] }),
  component: Herramientas,
})

const TOOLS = [
  { to: '/leer', title: 'Lector de canciones', text: 'Pega cualquier cifrado o tab: acordes en la guitarra, capo sugerido, cambio de tono, auto-scroll y el solo nota por nota.' },
  { to: '/afinador', title: 'Afinador', text: 'Con el micrófono: te dice la cuerda, la nota y cuánto falta.' },
  { to: '/metronomo', title: 'Metrónomo', text: 'Tap tempo, compases de 2 a 7, corcheas, tresillos y semicorcheas.' },
  { to: '/entrenador', title: 'Entrenador de notas', text: 'Un juego para aprender las notas del mástil, con racha y récord.' },
  { to: '/acordes', title: 'Biblioteca de acordes', text: 'Mayores, menores, séptimas, cejillas y power chords en la guitarra completa.' },
  { to: '/guitarra', title: 'Guitarra virtual', text: 'Toca cualquier traste y practica progresiones con el practicador.' },
] as const

function Herramientas() {
  return (
    <main className="wrap grid gap-6 py-12">
      <h1 className="font-display text-4xl font-extrabold">Herramientas</h1>
      <ul className="grid gap-4 md:grid-cols-2">
        {TOOLS.map((t) => (
          <li key={t.to}>
            <Link to={t.to} className="grid h-full gap-1 rounded-lg border border-line bg-surface p-5 hover:border-brass">
              <span className="font-display text-xl font-bold">{t.title} →</span>
              <span className="text-sm text-muted">{t.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
