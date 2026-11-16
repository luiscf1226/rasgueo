import { ConvexError, v } from 'convex/values'
import { addDays, isDay, localDay, summarize } from '../src/lib/days'
import { authedMutation, authedQuery } from './lib/auth'
import { track } from './lib/events'
import { practiceKind } from './schema'

/**
 * El cliente manda su día local. Se acepta solo si está a un día o menos del día
 * UTC del servidor (las zonas horarias van de UTC-12 a UTC+14).
 */
function checkDay(day: string) {
  const utc = localDay(new Date(), 'UTC')
  if (!isDay(day) || day < addDays(utc, -1) || day > addDays(utc, 1)) throw new ConvexError(`Día inválido: ${day}`)
}

export const log = authedMutation({
  args: { day: v.string(), kind: practiceKind, minutes: v.number() },
  handler: async (ctx, { day, kind, minutes }) => {
    checkDay(day)
    if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 120) throw new ConvexError('Minutos fuera de rango.')
    await ctx.db.insert('practiceSessions', { userId: ctx.user._id, day, kind, minutes })
    await track(ctx, ctx.user._id, 'practice_logged', { day, kind, minutes })
  },
})

/** Minutos de hoy y de la semana, días practicados y racha. */
export const summary = authedQuery({
  args: { today: v.string() },
  handler: async (ctx, { today }) => {
    checkDay(today)
    const rows = await ctx.db
      .query('practiceSessions')
      .withIndex('by_user_day', (q) => q.eq('userId', ctx.user._id))
      .collect()
    const byDay = new Map<string, number>()
    for (const r of rows) byDay.set(r.day, (byDay.get(r.day) ?? 0) + r.minutes)
    return summarize(byDay, today)
  },
})
