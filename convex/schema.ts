import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export const mode = v.union(v.literal('fisica'), v.literal('virtual'))
export const practiceKind = v.union(v.literal('calentamiento'), v.literal('acordes'), v.literal('ritmo'), v.literal('cancion'))

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    // `iss` del token: de qué instancia de Clerk es `clerkId`. Lo usa la reconexión por email.
    clerkIssuer: v.optional(v.string()),
    name: v.string(),
    email: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    mode,
    timezone: v.string(),
  })
    .index('by_clerkId', ['clerkId'])
    .index('by_email', ['email']),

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
      v.literal('account_relinked'),
    ),
    props: v.optional(v.record(v.string(), v.union(v.string(), v.number()))),
  })
    .index('by_name', ['name'])
    .index('by_user', ['userId']),

  // Canciones agregadas desde Claude por el servidor MCP (convex/http.ts). Solo acordes, sin letras.
  songs: defineTable({
    slug: v.string(),
    title: v.string(),
    artist: v.string(),
    capo: v.optional(v.number()),
    level: v.optional(v.number()),
    sections: v.array(v.object({ name: v.string(), chords: v.array(v.string()) })),
    chartUrl: v.optional(v.string()),
    notes: v.optional(v.string()),
  }).index('by_slug', ['slug']),

  recordings: defineTable({
    userId: v.id('users'),
    levelId: v.string(),
    storageId: v.id('_storage'),
    durationSec: v.number(),
  }).index('by_user_level', ['userId', 'levelId']),
})
