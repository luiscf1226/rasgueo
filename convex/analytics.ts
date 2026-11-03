import { internalQuery } from './_generated/server'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/**
 * Las 4 métricas de la beta (#25). Correr con `npx convex run analytics:metrics`.
 * Es interna: no se puede llamar desde el navegador.
 */
export const metrics = internalQuery({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query('users').collect()
    const levelDone = await ctx.db.query('events').withIndex('by_name', (q) => q.eq('name', 'level_completed')).collect()
    const songs = await ctx.db.query('events').withIndex('by_name', (q) => q.eq('name', 'song_completed')).collect()
    const modeChanges = await ctx.db.query('events').withIndex('by_name', (q) => q.eq('name', 'mode_changed')).collect()
    const sessions = await ctx.db.query('practiceSessions').collect()

    const finishedLevel1 = new Set(levelDone.filter((e) => e.props?.levelId === 'n1').map((e) => e.userId))

    const daysByUser = new Map<string, Set<string>>()
    for (const s of sessions) {
      const set = daysByUser.get(s.userId) ?? new Set()
      set.add(s.day)
      daysByUser.set(s.userId, set)
    }
    const daysPerWeek = users.flatMap((u) => {
      const weeks = Math.max(1, (Date.now() - u._creationTime) / WEEK_MS)
      const days = daysByUser.get(u._id)?.size ?? 0
      return days ? [days / weeks] : []
    })

    const created = new Map(users.map((u) => [u._id, u._creationTime]))
    const firstSong = new Map<string, number>()
    for (const e of songs) if (e.props?.levelId === 'n4' && !firstSong.has(e.userId)) firstSong.set(e.userId, e._creationTime)
    const weeksToSong = [...firstSong].map(([id, t]) => (t - (created.get(id as never) ?? t)) / WEEK_MS)

    const startedVirtual = new Set(modeChanges.filter((e) => e.props?.from === 'virtual').map((e) => e.userId))
    const everVirtual = new Set([...users.filter((u) => u.mode === 'virtual').map((u) => u._id), ...startedVirtual])
    const movedToPhysical = modeChanges.filter((e) => e.props?.from === 'virtual' && e.props?.to === 'fisica')

    const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
    const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : null)
    return {
      usuarios: users.length,
      terminanNivel1Pct: pct(finishedLevel1.size, users.length),
      diasDePracticaPorSemana: avg(daysPerWeek),
      semanasHastaPrimeraCancion: avg(weeksToSong),
      virtualesQuePasanAFisicaPct: pct(new Set(movedToPhysical.map((e) => e.userId)).size, everVirtual.size),
    }
  },
})
