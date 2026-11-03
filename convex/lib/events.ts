import type { Doc, Id } from '../_generated/dataModel'
import type { MutationCtx } from '../_generated/server'

export async function track(
  ctx: MutationCtx,
  userId: Id<'users'>,
  name: Doc<'events'>['name'],
  props?: Record<string, string | number>,
) {
  await ctx.db.insert('events', { userId, name, ...(props && { props }) })
}
