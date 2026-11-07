import type { Song } from './types'

/** Un compás de la canción, en el orden en que se toca. */
export type Step = {
  /** Índice del bloque dentro de la forma (cada aparición de una sección es un bloque). */
  block: number
  section: string
  /** Cuántas veces ha aparecido ya esta sección, contando esta (1 = primera vez). */
  occurrence: number
  pass: number
  passes: number
  bar: number
  bars: number
  chord: string
  lyric?: string
}

/** Recorre la forma de la canción y devuelve todos sus compases. */
export function songTimeline(song: Song): Step[] {
  const order = song.form ?? song.sections.map((s) => s.name)
  const seen = new Map<string, number>()
  const steps: Step[] = []
  order.forEach((name, block) => {
    const section = song.sections.find((s) => s.name === name)
    if (!section) return
    const occurrence = (seen.get(name) ?? 0) + 1
    seen.set(name, occurrence)
    const passes = section.repeat ?? 1
    for (let pass = 1; pass <= passes; pass++) {
      section.chords.forEach((chord, bar) =>
        steps.push({ block, section: name, occurrence, pass, passes, bar, bars: section.chords.length, chord, ...(section.lyric && { lyric: section.lyric }) }),
      )
    }
  })
  return steps
}

/** Primer compás de cada bloque, para saltar a una parte de la canción. */
export const blockStarts = (steps: readonly Step[]) =>
  steps.flatMap((s, i) => (i === 0 || steps[i - 1]!.block !== s.block ? [{ index: i, section: s.section, occurrence: s.occurrence }] : []))
