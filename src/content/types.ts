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
  /** Familia para la biblioteca de acordes. */
  family?: 'mayor' | 'menor' | 'septima' | 'color' | 'cejilla' | 'potencia'
}

/** Ejercicio que abre el practicador con una progresión y una velocidad. */
export type Exercise = { progression: string; bpm: number }

export type Lesson = {
  id: string
  title: string
  minutes: number
  exercise?: Exercise
  /** Id del video en el proveedor elegido (#13, #19). Sin él la lección muestra un aviso. */
  videoId?: string
}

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

export type SongSection = {
  name: string
  chords: readonly string[]
  /** Progresión del practicador. Las canciones agregadas desde Claude no tienen; se practican con `?acordes=`. */
  progression?: string
  verified: boolean
  /** Veces seguidas que se toca la sección cada vez que aparece (1 si falta). */
  repeat?: number
  /** Letra solo para canciones de dominio público; las demás no llevan letra (issue #21). */
  lyric?: string
}

export type Song = {
  slug: string
  title: string
  artist: string
  /** Nivel de la ruta desde el que se puede tocar. */
  level?: number
  /** Traste del capo; los acordes son las formas que se tocan con el capo puesto. */
  capo?: number
  sections: readonly SongSection[]
  /** Orden en que suenan las secciones, por nombre. Sin él se tocan una vez cada una, en orden. */
  form?: readonly string[]
  /** Tiempos por compás: 4 (4/4), 3 (3/4) o 6 (6/8, en corcheas). */
  meter?: 3 | 4 | 6
  chartUrl?: string
  notes?: string
  /** Agregada desde Claude por el servidor MCP (vive en Convex, no en el código). */
  fromClaude?: boolean
}

/** Nota suelta en el mástil (escalas, ejercicios). `s`: 0 = 6.ª cuerda. */
export type NotePos = { s: number; f: number; label?: string; finger?: number; root?: boolean }

/** Nota de una tablatura: cuerda 1 (Mi aguda) a 6, traste y técnica opcional. */
export type TabNote = { s: 1 | 2 | 3 | 4 | 5 | 6; f: number; tech?: 'h' | 'p' | '/' | 'b'; /** Traste al que llega el bend (sin él, un tono arriba). */ to?: number }
