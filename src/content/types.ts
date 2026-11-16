/** Trastes de la 6.ª cuerda (Mi grave) a la 1.ª (Mi aguda); -1 = no se toca. */
export type Frets = readonly [number, number, number, number, number, number]

export type Chord = {
  id: string
  /** Nombre que ve el alumno, p. ej. "Bm". */
  label: string
  spanish: string
  frets: Frets
  /** Dedo por cuerda (0 = al aire o sin tocar). */
  fingers: Frets
  variant?: 'facil' | 'cejilla'
}

export type Lesson = { id: string; title: string; minutes: number }

export type Level = {
  id: string
  number: number
  title: string
  weeks: string
  newChords: readonly string[]
  rhythm: string
  lessons: readonly Lesson[]
  milestone: string
  tipPhysical: string
  tipVirtual: string
  isGoal?: boolean
}

export type Progression = { id: string; label: string; chords: readonly string[] }

export type SongSection = { name: string; chords: readonly string[]; verified: boolean }

export type Song = {
  slug: string
  title: string
  level: number
  sections: readonly SongSection[]
  chartUrl: string
}
