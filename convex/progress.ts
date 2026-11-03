import { ConvexError, v } from 'convex/values'
import { LEVELS } from '../src/content/levels'
import type { MutationCtx } from './_generated/server'
import type { Doc } from './_generated/dataModel'
import { authedMutation, authedQuery } from './lib/auth'

const LEVEL_OF = new Map(LEVELS.flatMap((level) => level.lessons.map((lesson) => [lesson.id, level.id] as const)))

async function findRow(ctx: MutationCtx, user: Doc<'users'>, lessonId: string) {
  return await ctx.db
    .query('lessonProgress')
    .withIndex('by_user_lesson', (q) => q.eq('userId', user._id).eq('lessonId', lessonId))
    .unique()
}

async function markDone(ctx: MutationCtx, user: Doc<'users'>, lessonId: string) {
  const levelId = LEVEL_OF.get(lessonId)
  if (!levelId) throw new ConvexError(`La lección ${lessonId} no existe.`)
  if (await findRow(ctx, user, lessonId)) return
  await ctx.db.insert('lessonProgress', { userId: user._id, lessonId, levelId, completedAt: Date.now() })
}

/** Ids de las lecciones completadas por el usuario de la sesión. */
export const mine = authedQuery({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query('lessonProgress')
      .withIndex('by_user', (q) => q.eq('userId', ctx.user._id))
      .collect()
    return rows.map((r) => r.lessonId)
  },
})

export const complete = authedMutation({
  args: { lessonId: v.string() },
  handler: async (ctx, { lessonId }) => markDone(ctx, ctx.user, lessonId),
})

export const uncomplete = authedMutation({
  args: { lessonId: v.string() },
  handler: async (ctx, { lessonId }) => {
    const row = await findRow(ctx, ctx.user, lessonId)
    if (row) await ctx.db.delete(row._id)
  },
})

/** Sube el progreso guardado en el navegador antes de iniciar sesión. Ignora ids que ya no existen. */
export const importLocal = authedMutation({
  args: { lessonIds: v.array(v.string()) },
  handler: async (ctx, { lessonIds }) => {
    const valid = [...new Set(lessonIds)].filter((id) => LEVEL_OF.has(id)).slice(0, 200)
    for (const id of valid) await markDone(ctx, ctx.user, id)
    return valid.length
  },
})
