import { describe, expect, it } from 'vitest'
import { CHORDS, isChordId } from './chords'
import { ALL_LESSONS, CHORD_NAMES_IN_ROUTE, LEVELS, TOTAL_LESSONS, currentExercise, nextLesson } from './levels'
import { PROGRESSIONS, SONGS, findProgression } from './songs'
import { VIDEOS } from './videos'

describe('contenido', () => {
  it('tiene 6 niveles numerados del 0 al 6 y 28 lecciones', () => {
    expect(LEVELS.map((l) => l.number)).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(TOTAL_LESSONS).toBe(28)
  })

  it('usa ids de lección únicos', () => {
    const ids = LEVELS.flatMap((l) => l.lessons.map((x) => x.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('solo asigna videos a lecciones que existen', () => {
    const ids = new Set(ALL_LESSONS.map((l) => l.id))
    for (const [id, videoId] of Object.entries(VIDEOS)) {
      expect(ids.has(id), id).toBe(true)
      expect(videoId).toMatch(/^[\w-]{11}$/)
    }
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

  it('cada ejercicio y cada sección apunta a una progresión que existe', () => {
    const refs = [...ALL_LESSONS.flatMap((l) => (l.exercise ? [l.exercise.progression] : [])), ...SONGS.flatMap((s) => s.sections.map((x) => x.progression))]
    for (const id of refs) expect(findProgression(id), id).toBeDefined()
  })

  it('la siguiente lección y el ejercicio actual avanzan con el progreso', () => {
    expect(nextLesson(new Set())?.id).toBe('n0-1')
    expect(currentExercise(new Set())).toEqual({ progression: 'nivel-2', bpm: 60 })
    const hasta = new Set(ALL_LESSONS.slice(0, 5).map((l) => l.id)) // nivel 0 + n1-1
    expect(nextLesson(hasta)?.id).toBe('n1-2')
    expect(currentExercise(hasta)).toEqual({ progression: 'd-a', bpm: 50 })
    expect(nextLesson(new Set(ALL_LESSONS.map((l) => l.id)))).toBeUndefined()
  })
})
