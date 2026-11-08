import { Link, createFileRoute } from '@tanstack/react-router'
import { SongReader } from '~/components/SongReader'

export const Route = createFileRoute('/leer')({
  head: () => ({ meta: [{ title: 'Lector de canciones · Rasgueo' }] }),
  component: Leer,
})

function Leer() {
  return (
    <main className="wrap grid gap-6 py-12">
      <div className="grid gap-2">
        <h1 className="font-display text-4xl font-extrabold">Lector de canciones</h1>
        <p className="max-w-3xl text-muted">
          Toca cualquier canción: pega su cifrado o su tablatura y el lector te muestra cada acorde en la guitarra, te sugiere el capo para tocarla con
          acordes fáciles, la cambia de tono para tu voz, se desplaza solo mientras tocas y te toca el solo nota por nota. ¿No sabes leer tabs todavía?
          Mira el tutorial <Link to="/tutoriales/$slug" params={{ slug: 'leer-tablaturas' }} className="font-semibold text-sky hover:underline">Leer tablaturas</Link>.
        </p>
      </div>
      <SongReader />
    </main>
  )
}
