import type { ChordId } from './chords'
import type { Exercise } from './types'

export type PlanDay = {
  day: number
  title: string
  /** Lo que debes lograr hoy para marcar el día. */
  goal: string
  newChords: readonly ChordId[]
  /** Los 20 minutos: calentamiento, acordes, ritmo y canción. */
  steps: readonly [warmup: string, chords: string, rhythm: string, song: string]
  exercise: Exercise
  song?: string
  /** Tutorial que acompaña el día. */
  tutorial?: string
  /** El día usa el lector de canciones (/leer). */
  reader?: boolean
}

/** Lo que un principiante necesita antes del día 1. */
export const BASICS = {
  strings: 'Mi · La · Re · Sol · Si · Mi',
  notes:
    'No necesitas aprenderte las notas de todo el mástil para estas dos semanas. Solo los nombres de las 6 cuerdas (de la más gruesa a la más delgada) y los números de los dedos. Las notas de cada traste vienen después, en la ruta.',
  reading:
    'En la guitarra de cada día, el color y el número dicen qué dedo va; el lugar dice en qué cuerda y en qué traste. Pisa justo detrás del traste (la barra de metal), con la yema, sin tocar las cuerdas de al lado.',
} as const

/**
 * Plan corto para quien ya tiene guitarra: 14 días, 20 minutos diarios, de cero a tocar
 * canciones completas. Usa capo para que todo salga con acordes abiertos, sin cejilla.
 */
export const PLAN: readonly PlanDay[] = [
  {
    day: 1, title: 'Conoce tu guitarra y Mi menor', newChords: ['Em'],
    goal: 'Afinas, nombras las 6 cuerdas sin mirar y Em suena limpio.',
    steps: ['Lee “Lo básico”: partes de la guitarra, nombres de las cuerdas y números de los dedos', 'Postura de la mano izquierda; arma Em con los dedos 2 y 3 y revisa cuerda por cuerda', 'Em con cuatro golpes abajo por compás a 50 bpm', 'Afina con el afinador y escucha “Perfect” contando el pulso con el pie'],
    exercise: { progression: 'em-solo', bpm: 50 },
  },
  {
    day: 2, title: 'Sol y el primer cambio', newChords: ['G'],
    goal: '15 cambios limpios entre Em y G en un minuto.',
    steps: ['Toca cada cuerda al aire diciendo su nombre, de la 6.ª a la 1.ª y de vuelta', 'G con los dedos 2, 1 y 3; cambios de un minuto Em ↔ G', 'Em–G con golpes abajo a 50 bpm', 'Toca Em–G sobre la estrofa de “Perfect” (capo 1)'],
    exercise: { progression: 'em-g', bpm: 50 },
    song: 'perfect',
  },
  {
    day: 3, title: 'Re', newChords: ['D'],
    goal: 'D sin tocar las cuerdas 5 y 6; 15 cambios G ↔ D.',
    steps: ['Nombra las cuerdas sin mirar y repasa Em y G', 'D: un triángulo con los dedos 1, 2 y 3; rasguea solo de la 4.ª a la 1.ª', 'G–D con golpes abajo a 55 bpm', 'Escucha “Cumpleaños feliz” y canta contando 1-2-3'],
    exercise: { progression: 'g-d', bpm: 55 },
  },
  {
    day: 4, title: 'Do: primera canción completa', newChords: ['C'],
    goal: 'Tocar “Cumpleaños feliz” completa, cantando, sin parar.',
    steps: ['Cambios G ↔ D, un minuto', 'C con los dedos 3, 2 y 1 en escalera; cambio G ↔ C', 'Cambios de “Cumpleaños feliz” en el practicador (va en 4/4: solo para los cambios)', '“Cumpleaños feliz” completa, dos veces'],
    exercise: { progression: 'cumpleanos-2', bpm: 60 },
    song: 'cumpleanos-feliz',
  },
  {
    day: 5, title: 'La y los cambios rápidos', newChords: ['A'],
    goal: 'A sin apagar la 1.ª cuerda; 30 cambios G ↔ D en un minuto.',
    steps: ['Cuerdas al aire con metrónomo', 'A: dedos 1, 2 y 3 juntos en el traste 2; cambio D ↔ A', 'D–A con golpes abajo a 60 bpm', '“Cumpleaños feliz” de memoria'],
    exercise: { progression: 'd-a', bpm: 60 },
    song: 'cumpleanos-feliz',
  },
  {
    day: 6, title: 'La menor y el patrón balada', newChords: ['Am'],
    goal: 'Patrón ↓ ↓↑ ↑↓↑ cuatro vueltas seguidas sobre G–D–Em–C.',
    steps: ['Mano derecha sola: sube y baja sin parar, cuenta 1 y 2 y', 'Am: desde C solo mueves el dedo 3; cambio C ↔ Am', 'Patrón balada con G–D–Em–C a 60 bpm', '“Perfect” va en 6/8: un golpe abajo en el 1 y en el 4, sin patrón balada'],
    exercise: { progression: 'nivel-2', bpm: 60 },
    song: 'perfect',
  },
  {
    day: 7, title: 'Perfect completa', newChords: [],
    goal: 'Estrofa y coro de “Perfect” sobre la grabación (capo 1).',
    steps: ['Cambios Em ↔ C y C ↔ D, un minuto cada uno', 'Estrofa G–Em–C–D: cuenta 1 a 6, golpe abajo en el 1 y el 4', 'Cambios del coro Em–C–G–D en el practicador (4/4, solo para los cambios)', '“Perfect” completa sobre la grabación; si te pierdes, sigue en el siguiente acorde'],
    exercise: { progression: 'perfect-coro', bpm: 65 },
    song: 'perfect',
  },
  {
    day: 8, title: 'Si menor fácil', newChords: ['Bm'],
    goal: 'Bm de cuatro cuerdas y D–Bm–G–D a 65 bpm.',
    steps: ['Tab: lee y toca la escala de Do del tutorial “Leer tablaturas”', 'Bm fácil: rasguea solo las cuatro cuerdas agudas', 'D–Bm–G–D con patrón balada a 60 bpm', '“Just the Way You Are” con capo 3'],
    exercise: { progression: 'just-the-way', bpm: 60 },
    song: 'just-the-way-you-are',
    tutorial: 'leer-tablaturas',
  },
  {
    day: 9, title: 'Just the Way You Are', newChords: [],
    goal: '“Just the Way You Are” completa sobre la grabación.',
    steps: ['Tab: la araña 1-2-3-4 leyendo la tablatura, a 70', 'Bm ↔ G sin levantar el dedo 3', 'D–Bm–G–D a 70 bpm', '“Just the Way You Are” completa, cantando el coro'],
    exercise: { progression: 'just-the-way', bpm: 70 },
    song: 'just-the-way-you-are',
    tutorial: 'dedos-independientes',
  },
  {
    day: 10, title: 'Enamorados', newChords: [],
    goal: 'Estrofa y coro de “Enamorados” con capo 2.',
    steps: ['Lector: pega el cifrado de una canción que le guste a tu pareja y usa el capo que te sugiere', 'Estrofa D–Bm–G–A a 65 bpm', 'Coro D–G–D–A a 65 bpm', '“Enamorados” sobre la grabación'],
    exercise: { progression: 'enamorados-estrofa', bpm: 65 },
    song: 'enamorados',
    reader: true,
  },
  {
    day: 11, title: 'Little Things y el arpegio', newChords: [],
    goal: 'Estrofa de “Little Things” en arpegio y coro rasgueado (capo 5).',
    steps: ['Pentatónica de La menor: súbela y bájala una vez, despacio', 'Estrofa D–G–Bm–A en arpegio', 'Coro Em–G–Bm–A con patrón balada a 65 bpm', '“Little Things” completa'],
    exercise: { progression: 'little-things-coro', bpm: 65 },
    song: 'little-things',
    tutorial: 'pentatonica-y-solos',
  },
  {
    day: 12, title: 'Amor real: estrofa', newChords: [],
    goal: 'Intro y estrofa de “Amor real” limpias con capo 2.',
    steps: ['Solo: lee y toca la frase de ejemplo del tutorial de pentatónica a 60', 'Em–Bm–Am–Bm acorde por acorde', 'Estrofa a 60 bpm con patrón balada', 'Toca la intro sobre la grabación'],
    exercise: { progression: 'amor-real-estrofa', bpm: 60 },
    song: 'amor-real',
    tutorial: 'pentatonica-y-solos',
  },
  {
    day: 13, title: 'Amor real: coro', newChords: [],
    goal: '“Amor real” completa, aunque sea a 80 % del tempo.',
    steps: ['Lector: pega la tab de una intro o solo sencillo de la canción que elegiste y tócala a 60', 'Coro C–G–Am–Em–D–Am–D a 60 bpm', 'Estrofa y coro seguidos a 65 bpm', '“Amor real” completa sobre la grabación'],
    exercise: { progression: 'amor-real-coro', bpm: 60 },
    song: 'amor-real',
    reader: true,
  },
  {
    day: 14, title: 'Serenata', newChords: [],
    goal: 'Tocarle a tu pareja dos canciones completas y la intro que aprendiste, sin parar.',
    steps: [
      'Afina, pon el capo donde te quede cómodo para cantar y calienta con los acordes de las canciones',
      'Ensaya una vez cada canción de principio a fin; si fallas, sigue: nadie nota un acorde, todos notan una pausa',
      'Empieza con la intro o el solo que leíste ayer: abre la serenata',
      'Toca las dos canciones mirándola, no a la guitarra. Rasguea más suave en las estrofas y más fuerte en el coro',
    ],
    exercise: { progression: 'pop-re', bpm: 70 },
    song: 'perfect',
    reader: true,
  },
]

export const PLAN_MINUTES = [3, 7, 7, 3] as const
