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
}

/**
 * Plan corto para quien ya tiene guitarra: 14 días, 20 minutos diarios, de cero a tocar
 * canciones completas. Usa capo para que todo salga con acordes abiertos, sin cejilla.
 */
export const PLAN: readonly PlanDay[] = [
  {
    day: 1, title: 'Afinar, Mi menor y Sol', newChords: ['Em', 'G'],
    goal: 'Guitarra afinada; Em y G suenan limpios en las seis cuerdas.',
    steps: ['Afina con el afinador y toca cada cuerda al aire', 'Em y G: yemas detrás del traste, revisa cuerda por cuerda', 'Em–G con cuatro golpes abajo por compás a 50 bpm', 'Escucha “Perfect” y cuenta el pulso con el pie'],
    exercise: { progression: 'em-g', bpm: 50 },
  },
  {
    day: 2, title: 'Re y el cambio Sol ↔ Re', newChords: ['D'],
    goal: '15 cambios limpios entre G y D en un minuto.',
    steps: ['Cuerdas al aire y cambios Em ↔ G', 'D: no toques las cuerdas 5 y 6', 'G–D con golpes abajo a 55 bpm', 'Toca Em–G sobre la estrofa de “Perfect” (capo 1)'],
    exercise: { progression: 'g-d', bpm: 55 },
    song: 'perfect',
  },
  {
    day: 3, title: 'La', newChords: ['A'],
    goal: 'A sin cuerdas apagadas; 15 cambios D ↔ A.',
    steps: ['Repasa Em, G y D, cinco veces cada uno', 'A: tres dedos en el traste 2, sin apagar la 1.ª', 'D–A con golpes abajo a 55 bpm', 'Escucha “Cumpleaños feliz” y canta contando 1-2-3'],
    exercise: { progression: 'd-a', bpm: 55 },
  },
  {
    day: 4, title: 'Do: primera canción completa', newChords: ['C'],
    goal: 'Tocar “Cumpleaños feliz” completa, cantando, sin parar.',
    steps: ['Cambios G ↔ D, un minuto', 'C y el cambio G ↔ C', 'Cambios de “Cumpleaños feliz” en el practicador (va en 4/4: solo para los cambios)', '“Cumpleaños feliz” completa, dos veces'],
    exercise: { progression: 'cumpleanos-2', bpm: 60 },
    song: 'cumpleanos-feliz',
  },
  {
    day: 5, title: 'La menor y los cambios rápidos', newChords: ['Am'],
    goal: '30 cambios G ↔ D en un minuto.',
    steps: ['Cuerdas al aire con metrónomo', 'Am y el cambio C ↔ Am; usa dedos ancla', 'G–D–Em–C con golpes abajo a 65 bpm', '“Cumpleaños feliz” de memoria'],
    exercise: { progression: 'g-d', bpm: 60 },
    song: 'cumpleanos-feliz',
  },
  {
    day: 6, title: 'El patrón balada', newChords: [],
    goal: 'Patrón ↓ ↓↑ ↑↓↑ cuatro vueltas seguidas sobre G–D–Em–C.',
    steps: ['Mano derecha sola: sube y baja sin parar, cuenta 1 y 2 y', 'Repasa los seis acordes, dos cambios cada uno', 'Patrón balada con G–D–Em–C a 60 bpm', '“Perfect” va en 6/8: un golpe abajo en el 1 y en el 4, sin patrón balada'],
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
    steps: ['Repaso de la semana: los seis acordes', 'Bm fácil: rasguea solo las cuatro cuerdas agudas', 'D–Bm–G–D con patrón balada a 60 bpm', '“Just the Way You Are” con capo 3'],
    exercise: { progression: 'just-the-way', bpm: 60 },
    song: 'just-the-way-you-are',
  },
  {
    day: 9, title: 'Just the Way You Are', newChords: [],
    goal: '“Just the Way You Are” completa sobre la grabación.',
    steps: ['Cambios D ↔ Bm, un minuto', 'Bm ↔ G sin levantar el dedo 3', 'D–Bm–G–D a 70 bpm', '“Just the Way You Are” completa, cantando el coro'],
    exercise: { progression: 'just-the-way', bpm: 70 },
    song: 'just-the-way-you-are',
  },
  {
    day: 10, title: 'Enamorados', newChords: [],
    goal: 'Estrofa y coro de “Enamorados” con capo 2.',
    steps: ['Cambios G ↔ A y A ↔ D', 'Estrofa D–Bm–G–A a 65 bpm', 'Coro D–G–D–A a 65 bpm', '“Enamorados” sobre la grabación'],
    exercise: { progression: 'enamorados-estrofa', bpm: 65 },
    song: 'enamorados',
  },
  {
    day: 11, title: 'Little Things y el arpegio', newChords: [],
    goal: 'Estrofa de “Little Things” en arpegio y coro rasgueado (capo 5).',
    steps: ['Arpegio: bajo y luego cuerdas 3-2-1, despacio', 'Estrofa D–G–Bm–A en arpegio', 'Coro Em–G–Bm–A con patrón balada a 65 bpm', '“Little Things” completa'],
    exercise: { progression: 'little-things-coro', bpm: 65 },
    song: 'little-things',
  },
  {
    day: 12, title: 'Amor real: estrofa', newChords: [],
    goal: 'Intro y estrofa de “Amor real” limpias con capo 2.',
    steps: ['Cambios Em ↔ Bm y Am ↔ Bm', 'Em–Bm–Am–Bm acorde por acorde', 'Estrofa a 60 bpm con patrón balada', 'Toca la intro sobre la grabación'],
    exercise: { progression: 'amor-real-estrofa', bpm: 60 },
    song: 'amor-real',
  },
  {
    day: 13, title: 'Amor real: coro', newChords: [],
    goal: '“Amor real” completa, aunque sea a 80 % del tempo.',
    steps: ['Cambios C ↔ G y Am ↔ Em', 'Coro C–G–Am–Em–D–Am–D a 60 bpm', 'Estrofa y coro seguidos a 65 bpm', '“Amor real” completa sobre la grabación'],
    exercise: { progression: 'amor-real-coro', bpm: 60 },
    song: 'amor-real',
  },
  {
    day: 14, title: 'Concierto', newChords: [],
    goal: 'Toca y graba dos canciones completas de principio a fin.',
    steps: ['Afina y calienta con todos los acordes', 'Repasa las partes que más te costaron', 'Elige dos canciones del plan y tócalas sin parar', 'Grábate y escúchate: eso es lo que lograste en dos semanas'],
    exercise: { progression: 'pop-re', bpm: 70 },
    song: 'amor-real',
  },
]

export const PLAN_MINUTES = [3, 7, 7, 3] as const
