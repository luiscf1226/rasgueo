import { describe, expect, it } from 'vitest'
import { addDays, isDay, localDay, streak, summarize } from './days'

describe('días y racha', () => {
  it('suma días cruzando meses y años', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('valida el formato', () => {
    expect(isDay('2026-11-03')).toBe(true)
    expect(isDay('2026-13-40')).toBe(false)
    expect(isDay('03/11/2026')).toBe(false)
  })

  it('23:50 y 00:10 en Tegucigalpa son días distintos', () => {
    // Tegucigalpa es UTC-6 todo el año.
    expect(localDay(new Date('2026-11-04T05:50:00Z'), 'America/Tegucigalpa')).toBe('2026-11-03')
    expect(localDay(new Date('2026-11-04T06:10:00Z'), 'America/Tegucigalpa')).toBe('2026-11-04')
  })

  it('cuenta la racha hasta hoy o hasta ayer', () => {
    const d = new Set(['2026-11-01', '2026-11-02', '2026-11-03'])
    expect(streak(d, '2026-11-03')).toBe(3)
    expect(streak(d, '2026-11-04')).toBe(3)
    expect(streak(d, '2026-11-05')).toBe(0)
    expect(streak(new Set(), '2026-11-03')).toBe(0)
  })

  it('resume la semana', () => {
    const m = new Map([['2026-11-03', 20], ['2026-11-02', 15], ['2026-10-20', 99]])
    expect(summarize(m, '2026-11-03')).toEqual({ todayMinutes: 20, weekMinutes: 35, weekDays: 2, streak: 2 })
  })
})
