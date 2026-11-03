/** Días como texto YYYY-MM-DD. Se usan igual en el navegador y en Convex. */

const DAY = /^\d{4}-\d{2}-\d{2}$/

export const isDay = (s: string) => DAY.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`))

/** Día local de `date` en la zona horaria `timeZone`. */
export const localDay = (date: Date, timeZone?: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)

export const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/**
 * Días seguidos de práctica. La racha sigue viva si hoy todavía no practicaste
 * pero ayer sí.
 */
export function streak(practiced: ReadonlySet<string>, today: string) {
  let day = practiced.has(today) ? today : addDays(today, -1)
  let n = 0
  while (practiced.has(day)) {
    n++
    day = addDays(day, -1)
  }
  return n
}

export type PracticeSummary = { todayMinutes: number; weekMinutes: number; streak: number; weekDays: number }

/** Resume minutos por día: hoy, últimos 7 días (incluido hoy) y racha. */
export function summarize(minutesByDay: ReadonlyMap<string, number>, today: string): PracticeSummary {
  const practiced = new Set([...minutesByDay].filter(([, m]) => m > 0).map(([d]) => d))
  let weekMinutes = 0
  let weekDays = 0
  for (let i = 0; i < 7; i++) {
    const m = minutesByDay.get(addDays(today, -i)) ?? 0
    weekMinutes += m
    if (m > 0) weekDays++
  }
  return { todayMinutes: minutesByDay.get(today) ?? 0, weekMinutes, weekDays, streak: streak(practiced, today) }
}
