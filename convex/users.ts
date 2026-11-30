import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { authedMutation, getCurrentUser } from './lib/auth'
import { track } from './lib/events'
import { mode } from './schema'
import { pickRelinkCandidate, verifiedEmail } from '../src/lib/accountLink'

/** Crea o actualiza el usuario de la sesión actual. Idempotente. */
export const store = mutation({
  args: { timezone: v.string() },
  handler: async (ctx, { timezone }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new ConvexError('No hay sesión.')
    const email = verifiedEmail(identity)
    const fields = {
      name: identity.name ?? identity.nickname ?? 'Alumno',
      email: email ?? identity.email,
      imageUrl: identity.pictureUrl,
      clerkIssuer: identity.issuer,
    }
    const existing = await getCurrentUser(ctx)
    if (existing) {
      await ctx.db.patch(existing._id, fields)
      return existing._id
    }
    // Cuenta creada con otra instancia de Clerk (p. ej. desarrollo antes de pasar a producción):
    // mismo email verificado → se le pone el id nuevo y conserva su progreso. Ver src/lib/accountLink.ts.
    if (email) {
      const emails = identity.email && identity.email !== email ? [email, identity.email] : [email]
      const candidates = []
      for (const e of emails) {
        candidates.push(...(await ctx.db.query('users').withIndex('by_email', (q) => q.eq('email', e)).take(10)))
      }
      const previous = pickRelinkCandidate(identity, candidates)
      if (previous) {
        await ctx.db.patch(previous._id, { clerkId: identity.subject, ...fields })
        await track(ctx, previous._id, 'account_relinked', { from: previous.clerkId, fromIssuer: previous.clerkIssuer ?? '' })
        return previous._id
      }
    }
    return await ctx.db.insert('users', { clerkId: identity.subject, mode: 'fisica', timezone, ...fields })
  },
})

export const me = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx)
    return user && { name: user.name, mode: user.mode, imageUrl: user.imageUrl }
  },
})

export const setMode = authedMutation({
  args: { mode },
  handler: async (ctx, args) => {
    if (ctx.user.mode === args.mode) return
    await ctx.db.patch(ctx.user._id, { mode: args.mode })
    await track(ctx, ctx.user._id, 'mode_changed', { from: ctx.user.mode, to: args.mode })
  },
})

/** Borra al usuario de la sesión y todo su progreso. */
export const removeAccount = authedMutation({
  args: {},
  handler: async (ctx) => {
    const id = ctx.user._id
    for (const row of await ctx.db.query('lessonProgress').withIndex('by_user', (q) => q.eq('userId', id)).collect()) {
      await ctx.db.delete(row._id)
    }
    for (const row of await ctx.db.query('practiceSessions').withIndex('by_user_day', (q) => q.eq('userId', id)).collect()) {
      await ctx.db.delete(row._id)
    }
    for (const row of await ctx.db.query('events').withIndex('by_user', (q) => q.eq('userId', id)).collect()) {
      await ctx.db.delete(row._id)
    }
    for (const row of await ctx.db.query('milestones').withIndex('by_user_level', (q) => q.eq('userId', id)).collect()) {
      await ctx.db.delete(row._id)
    }
    for (const row of await ctx.db.query('recordings').withIndex('by_user_level', (q) => q.eq('userId', id)).collect()) {
      await ctx.storage.delete(row.storageId)
      await ctx.db.delete(row._id)
    }
    await ctx.db.delete(id)
  },
})
