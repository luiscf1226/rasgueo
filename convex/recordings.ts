import { ConvexError, v } from 'convex/values'
import { LEVELS } from '../src/content/levels'
import { authedMutation, authedQuery } from './lib/auth'

const LEVEL_IDS = new Set(LEVELS.map((l) => l.id))
const MAX_SECONDS = 30

export const generateUploadUrl = authedMutation({
  args: {},
  handler: async (ctx) => await ctx.storage.generateUploadUrl(),
})

export const save = authedMutation({
  args: { levelId: v.string(), storageId: v.id('_storage'), durationSec: v.number() },
  handler: async (ctx, { levelId, storageId, durationSec }) => {
    const meta = await ctx.db.system.get(storageId)
    const reject = async (msg: string) => {
      await ctx.storage.delete(storageId)
      throw new ConvexError(msg)
    }
    if (!LEVEL_IDS.has(levelId)) return await reject(`El nivel ${levelId} no existe.`)
    if (!meta) throw new ConvexError('No se encontró el archivo subido.')
    if (!meta.contentType?.startsWith('audio/')) return await reject('Solo se aceptan grabaciones de audio.')
    if (meta.size > 2_000_000) return await reject('La grabación pesa demasiado.')
    // Un segundo de margen: MediaRecorder corta un poco después del límite.
    if (durationSec <= 0 || durationSec > MAX_SECONDS + 1) return await reject('La grabación debe durar 30 segundos o menos.')
    return await ctx.db.insert('recordings', { userId: ctx.user._id, levelId, storageId, durationSec })
  },
})

export const mine = authedQuery({
  args: { levelId: v.string() },
  handler: async (ctx, { levelId }) => {
    const rows = await ctx.db
      .query('recordings')
      .withIndex('by_user_level', (q) => q.eq('userId', ctx.user._id).eq('levelId', levelId))
      .order('desc')
      .take(10)
    return await Promise.all(
      rows.map(async (r) => ({ id: r._id, createdAt: r._creationTime, durationSec: r.durationSec, url: await ctx.storage.getUrl(r.storageId) })),
    )
  },
})

export const remove = authedMutation({
  args: { id: v.id('recordings') },
  handler: async (ctx, { id }) => {
    const row = await ctx.db.get(id)
    if (!row || row.userId !== ctx.user._id) throw new ConvexError('Esa grabación no existe.')
    await ctx.storage.delete(row.storageId)
    await ctx.db.delete(id)
  },
})
