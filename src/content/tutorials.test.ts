import { describe, expect, it } from 'vitest'
import { CHORDS, isChordId } from './chords'
import { findRhythm } from './rhythms'
import { TUTORIALS } from './tutorials'

describe('tutoriales', () => {
  it('tienen slug único y los tres niveles', () => {
    expect(new Set(TUTORIALS.map((t) => t.slug)).size).toBe(TUTORIALS.length)
    expect(new Set(TUTORIALS.map((t) => t.level))).toEqual(new Set(['principiante', 'intermedio', 'avanzado']))
  })

  it('solo usan acordes, ritmos, cuerdas y trastes que existen', () => {
    for (const t of TUTORIALS) {
      for (const b of t.blocks) {
        if (b.kind === 'chords' || b.kind === 'rhythm') for (const c of b.chords) expect(isChordId(c), `${t.slug}: ${c}`).toBe(true)
        if (b.kind === 'rhythm' && b.rhythm) expect(findRhythm(b.rhythm), `${t.slug}: ${b.rhythm}`).toBeDefined()
        if (b.kind === 'tab') for (const n of b.notes) expect(n.f + (n.tech === 'b' ? 2 : 0), t.slug).toBeLessThanOrEqual(14)
        if (b.kind === 'notes') {
          for (const n of b.notes) {
            expect(n.s, t.slug).toBeGreaterThanOrEqual(0)
            expect(n.s, t.slug).toBeLessThanOrEqual(5)
            expect(n.f, t.slug).toBeLessThanOrEqual(14)
          }
        }
        if (b.kind === 'table') for (const r of b.rows) expect(r.length, t.slug).toBe(b.head.length)
      }
    }
  })

  it('los acordes con cejilla y los power chords no pasan del traste 14', () => {
    for (const c of Object.values(CHORDS)) expect(Math.max(...c.frets), c.id).toBeLessThanOrEqual(14)
  })
})

describe('plan experto', () => {
  it('tiene 12 meses y solo enlaza tutoriales que existen', async () => {
    const { EXPERT_PLAN } = await import('./expert')
    const { findTutorial } = await import('./tutorials')
    expect(EXPERT_PLAN.map((m) => m.month)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1))
    for (const m of EXPERT_PLAN) for (const slug of m.tutorials) expect(findTutorial(slug), `mes ${m.month}: ${slug}`).toBeDefined()
  })
})
