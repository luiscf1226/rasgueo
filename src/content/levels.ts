import type { ChordId } from './chords'
import type { Exercise, Level } from './types'
import { VIDEOS } from './videos'

type RouteLevel = Omit<Level, 'newChords'> & { newChords: readonly ChordId[] }

type LessonSpec = readonly [title: string, minutes: number, exercise?: Exercise]

const lessons = (levelId: string, items: readonly LessonSpec[]) =>
  items.map(([title, minutes, exercise], i) => {
    const id = `${levelId}-${i + 1}`
    const videoId = VIDEOS[id]
    return { id, title, minutes, ...(exercise && { exercise }), ...(videoId && { videoId }) }
  })

const ex = (progression: string, bpm: number): Exercise => ({ progression, bpm })

export const LEVELS: readonly RouteLevel[] = [
  {
    id: 'n0', number: 0, title: 'Primeros pasos', weeks: 'Semana 1', newChords: [], rhythm: 'Cuerdas al aire',
    lessons: lessons('n0', [
      ['Partes de la guitarra y cómo sostenerla', 5],
      ['Afinación estándar: Mi La Re Sol Si Mi', 6],
      ['Cómo leer un diagrama de acorde y una tablatura', 4],
      ['Postura de la mano izquierda: yemas y pulgar', 5],
    ]),
    milestone: 'Afinar y tocar las seis cuerdas al aire, limpias, nombrando cada una.',
    tipPhysical: 'Usa el afinador cada vez que tomes la guitarra. Afinar también entrena el oído.',
    tipVirtual: 'Toca cada cuerda al aire en el mástil virtual y repite su nombre hasta que lo digas sin mirar.',
  },
  {
    id: 'n1', number: 1, title: 'Primeros acordes', weeks: 'Semanas 2 a 4', newChords: ['Em', 'G', 'D', 'A', 'C', 'Am'], rhythm: 'Un golpe abajo por acorde',
    lessons: lessons('n1', [
      ['Em y G: tus dos primeros acordes', 6, ex('em-g', 50)],
      ['D y A', 7, ex('d-a', 50)],
      ['C y Am', 7, ex('c-am', 50)],
      ['Cambios de un minuto: cuenta cuántos logras', 4, ex('g-d', 60)],
      ['Dedos ancla: cambiar sin levantar todo', 5],
    ]),
    milestone: '30 cambios limpios en un minuto entre G y D.',
    tipPhysical: 'Si una cuerda suena apagada, acerca el dedo al traste y arquea más los nudillos.',
    tipVirtual: 'Practica con las teclas: di el nombre del acorde antes de pulsarlo.',
  },
  {
    id: 'n2', number: 2, title: 'Ritmo y patrón balada', weeks: 'Semanas 5 y 6', newChords: [], rhythm: '↓ ↓↑ ↑↓↑ a 60–80 bpm',
    lessons: lessons('n2', [
      ['El pulso: contar 1 y 2 y 3 y 4 y', 4],
      ['Rasgueo abajo en negras con metrónomo', 5],
      ['El patrón balada: ↓ ↓↑ ↑↓↑', 8, ex('nivel-2', 60)],
      ['Mantener el patrón mientras cambias acordes', 6, ex('nivel-2', 72)],
    ]),
    milestone: 'G–D–Em–C con el patrón balada a 72 bpm, cuatro vueltas sin parar.',
    tipPhysical: 'La mano derecha nunca se detiene: sube y baja siempre, y solo toca en los golpes del patrón.',
    tipVirtual: 'Rasga con J y K al ritmo del practicador. Empieza a 60 bpm y sube de 4 en 4.',
  },
  {
    id: 'n3', number: 3, title: 'La familia de Re', weeks: 'Semanas 7 a 9', newChords: ['Bm', 'F#m'], rhythm: 'Patrón balada a 72 bpm',
    lessons: lessons('n3', [
      ['Si menor en versión fácil de cuatro cuerdas', 6, ex('mi-ultimo-dia-estrofa', 60)],
      ['Fa# menor en versión fácil', 6, ex('yo-te-extranare-estrofa', 60)],
      ['La familia de Re: D, Em, F#m, G, A, Bm', 5],
      ['Progresión I–V–vi–IV: D–A–Bm–G', 6, ex('pop-re', 72)],
    ]),
    milestone: 'D–Bm–G y D–F#m–G limpias a 72 bpm.',
    tipPhysical: 'Las versiones fáciles se tocan en las cuatro cuerdas agudas. Rasguea solo esas.',
    tipVirtual: 'Desde aquí conviene conseguir una guitarra física: la cejilla no se aprende en pantalla.',
  },
  {
    id: 'n4', number: 4, title: 'Primera canción: Mi último día', weeks: 'Semanas 10 a 12', newChords: [], rhythm: 'Patrón balada a tempo original',
    lessons: lessons('n4', [
      ['Intro: D–G–D', 4, ex('mi-ultimo-dia-intro', 72)],
      ['Estrofa: D–Bm–G', 6, ex('mi-ultimo-dia-estrofa', 72)],
      ['Mapa de la canción: intro, estrofa y coro', 5],
      ['Tocar sobre la grabación original', 8],
    ]),
    milestone: 'Tocar la canción completa sobre la grabación. Se permiten errores, no se permite parar.',
    tipPhysical: 'Si el tempo original es muy rápido, practica al 80% y súbelo cada dos días.',
    tipVirtual: 'Toca la progresión en el practicador mientras escuchas la canción.',
  },
  {
    id: 'n5', number: 5, title: 'Cejilla y capo', weeks: 'Semanas 13 y 14', newChords: ['F#m-cejilla', 'Bm-cejilla'], rhythm: 'Dinámica: suave en estrofa, fuerte en coro',
    lessons: lessons('n5', [
      ['Cejilla: postura y presión con el índice', 7],
      ['F#m y Bm completos con cejilla', 8],
      ['Capo: cambiar el tono para cantar cómodo', 4],
    ]),
    milestone: 'Bm con cejilla suena en las cinco cuerdas sin zumbidos.',
    tipPhysical: 'La cejilla tarda semanas. Mientras tanto usa las versiones fáciles en las canciones.',
    tipVirtual: 'Este nivel necesita guitarra física. En la virtual puedes repasar dónde va cada dedo.',
  },
  {
    id: 'n6', number: 6, title: 'Meta: Yo te extrañaré completa', weeks: 'Semanas 15 y 16', newChords: [], rhythm: 'Rasgueo y arpegio', isGoal: true,
    lessons: lessons('n6', [
      ['Estrofa: D–F#m–G', 6, ex('yo-te-extranare-estrofa', 72)],
      ['Arpegio para las partes suaves', 7],
      ['Tocar y cantar a la vez', 8],
      ['Grabarte y comparar con la original', 5],
    ]),
    milestone: 'Tocar y cantar “Yo te extrañaré” de principio a fin.',
    tipPhysical: 'Primero tararea la melodía mientras rasgueas. Cuando el patrón sale solo, añade la letra.',
    tipVirtual: 'Usa el arpegio para oír cómo suena cada acorde nota por nota.',
  },
]

export const TOTAL_LESSONS = LEVELS.reduce((n, level) => n + level.lessons.length, 0)

/** Acordes distintos que enseña la ruta (la versión con cejilla cuenta como el mismo acorde). */
export const CHORD_NAMES_IN_ROUTE = [...new Set(LEVELS.flatMap((l) => l.newChords.map((id) => id.replace('-cejilla', ''))))]

export const ALL_LESSONS = LEVELS.flatMap((level) => level.lessons.map((lesson) => ({ ...lesson, level })))

export const findLesson = (id: string) => ALL_LESSONS.find((l) => l.id === id)

/** Primera lección sin completar, en orden de la ruta. */
export const nextLesson = (done: ReadonlySet<string>) => ALL_LESSONS.find((l) => !done.has(l.id))

/** La progresión del último ejercicio que el alumno ya alcanzó (o la del nivel 2 si no hay). */
export const currentExercise = (done: ReadonlySet<string>): Exercise => {
  const next = nextLesson(done)
  const upTo = next ? ALL_LESSONS.slice(0, ALL_LESSONS.indexOf(next) + 1) : ALL_LESSONS
  for (let i = upTo.length - 1; i >= 0; i--) {
    const exercise = upTo[i]?.exercise
    if (exercise) return exercise
  }
  return { progression: 'nivel-2', bpm: 60 }
}
