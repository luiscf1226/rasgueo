import { describe, expect, it } from 'vitest'
import { CHORDS, isChordId } from './chords'
import { CHORD_NAMES_IN_ROUTE, LEVELS, TOTAL_LESSONS } from './levels'
import { PROGRESSIONS, SONGS } from './songs'

describe('contenido', () => {
  it('tiene 6 niveles numerados del 0 al 6 y 28 lecciones', () => {
    expect(LEVELS.map((l) => l.number)).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(TOTAL_LESSONS).toBe(28)
  })

  it('usa ids de lección únicos', () => {
    const ids = LEVELS.flatMap((l) => l.lessons.map((x) => x.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('enseña 8 acordes', () => {
    expect(CHORD_NAMES_IN_ROUTE).toHaveLength(8)
  })

  it('solo usa acordes que existen', () => {
    const used = [
      ...PROGRESSIONS.flatMap((p) => p.chords),
      ...SONGS.flatMap((s) => s.sections.flatMap((x) => x.chords)),
    ]
    for (const id of used) expect(isChordId(id), id).toBe(true)
  })

  it('cada acorde tiene 6 cuerdas y dedos coherentes', () => {
    for (const c of Object.values(CHORDS)) {
      c.frets.forEach((fret, i) => {
        if (fret <= 0) expect(c.fingers[i], `${c.id} cuerda ${6 - i}`).toBe(0)
        else expect(c.fingers[i], `${c.id} cuerda ${6 - i}`).toBeGreaterThan(0)
      })
    }
  })
})
