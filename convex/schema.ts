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

    practiceSessions: defineTable({
    userId: v.id('users'),
    day: v.string(),
    minutes: v.number(),
    kind: practiceKind,
  }).index('by_user_day', ['userId', 'day']),

  milestones: defineTable({
    userId: v.id('users'),
    levelId: v.string(),
  }).index('by_user_level', ['userId', 'levelId']),

  // Eventos para las métricas del MVP (#25). Solo los escribe el servidor.
  events: defineTable({
    userId: v.id('users'),
    name: v.union(
      v.literal('lesson_completed'),
      v.literal('level_completed'),
      v.literal('practice_logged'),
      v.literal('mode_changed'),
      v.literal('song_completed'),
    ),
    props: v.optional(v.record(v.string(), v.union(v.string(), v.number()))),
  })
    .index('by_name', ['name'])
    .index('by_user', ['userId']),

  recordings: defineTable({
    userId: v.id('users'),
    levelId: v.string(),
    storageId: v.id('_storage'),
    durationSec: v.number(),
  }).index('by_user_level', ['userId', 'levelId']),
})
