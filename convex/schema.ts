import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export const mode = v.union(v.literal('fisica'), v.literal('virtual'))
export const practiceKind = v.union(v.literal('calentamiento'), v.literal('acordes'), v.literal('ritmo'), v.literal('cancion'))

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    mode,
    timezone: v.string(),
  }).index('by_clerkId', ['clerkId']),

  lessonProgress: defineTable({
    userId: v.id('users'),
    lessonId: v.string(),
    levelId: v.string(),
    completedAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_user_lesson', ['userId', 'lessonId']),

  // Se llenan en #15 (racha) y #18 (grabaciones).
  practiceSessions: defineTable({
    userId: v.id('users'),
    day: v.string(),
    minutes: v.number(),
    kind: practiceKind,
  }).index('by_user_day', ['userId', 'day']),

  recordings: defineTable({
    userId: v.id('users'),
    levelId: v.string(),
    storageId: v.id('_storage'),
    durationSec: v.number(),
  }).index('by_user_level', ['userId', 'levelId']),
})
