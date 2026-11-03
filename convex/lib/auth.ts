import { customCtx, customMutation, customQuery } from 'convex-helpers/server/customFunctions'
import { ConvexError } from 'convex/values'
import { mutation, query, type QueryCtx } from '../_generated/server'

export async function getCurrentUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity()
  if (!identity) return null
  return await ctx.db
    .query('users')
    .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
    .unique()
}

async function requireUser(ctx: QueryCtx) {
  const user = await getCurrentUser(ctx)
  if (!user) throw new ConvexError('Inicia sesión para guardar tu progreso.')
  return user
}

/** Query que exige sesión y un usuario ya creado con `users.store`. */
export const authedQuery = customQuery(query, customCtx(async (ctx) => ({ user: await requireUser(ctx) })))

/** Mutation que exige sesión y un usuario ya creado con `users.store`. */
export const authedMutation = customMutation(mutation, customCtx(async (ctx) => ({ user: await requireUser(ctx) })))
