import { ConvexError, v } from 'convex/values'
import { CHORDS, isChordId } from '../src/content/chords'
import { SONGS } from '../src/content/songs'
import { internalMutation, query } from './_generated/server'
import type { Doc } from './_generated/dataModel'

const section = v.object({ name: v.string(), chords: v.array(v.string()) })

export const songArgs = {
  title: v.string(),
  artist: v.string(),
  capo: v.optional(v.number()),
  level: v.optional(v.number()),
  sections: v.array(section),
  chartUrl: v.optional(v.string()),
  notes: v.optional(v.string()),
}

export const slugify = (title: string) =>
  title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)

const STATIC_SLUGS = new Set(SONGS.map((s) => s.slug))
export const CHORD_IDS = Object.keys(CHORDS)
const CHORD_BY_LOWER = new Map(CHORD_IDS.map((id) => [id.toLowerCase(), id]))

/** Acepta `em` o ` Em ` y devuelve el id exacto; falla con la lista de acordes que sí existen. */
function normalizeChord(raw: string) {
  const id = CHORD_BY_LOWER.get(raw.trim().toLowerCase()) ?? raw.trim()
  if (!isChordId(id)) {
    throw new ConvexError(
      `El acorde "${raw}" no está en Rasgueo. Usa solo ${CHORD_IDS.join(', ')}; si la canción usa otros, transpórtala con capo (capo 2: E→D, C#m→Bm, A→G, B→A).`,
    )
  }
  return id
}

const toSong = (d: Doc<'songs'>) => ({
  slug: d.slug,
  title: d.title,
  artist: d.artist,
  capo: d.capo,
  level: d.level,
  chartUrl: d.chartUrl,
  notes: d.notes,
  sections: d.sections.map((s) => ({ ...s, verified: false })),
  fromClaude: true as const,
})

/** Canciones agregadas desde Claude, las más nuevas primero. */
export const list = query({
  args: {},
  handler: async (ctx) => (await ctx.db.query('songs').order('desc').take(200)).map(toSong),
})

export const bySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const doc = await ctx.db.query('songs').withIndex('by_slug', (q) => q.eq('slug', slug)).unique()
    return doc ? toSong(doc) : null
  },
})

/** Crea la canción o la reemplaza si ya existe una con el mismo título. Solo la llama el servidor MCP. */
export const upsert = internalMutation({
  args: songArgs,
  handler: async (ctx, args) => {
    const title = args.title.trim()
    const artist = args.artist.trim()
    const slug = slugify(title)
    if (!title || title.length > 80 || !slug) throw new ConvexError('El título debe tener entre 1 y 80 caracteres.')
    if (!artist || artist.length > 80) throw new ConvexError('El artista debe tener entre 1 y 80 caracteres.')
    if (STATIC_SLUGS.has(slug)) throw new ConvexError(`"${title}" ya está en el catálogo de Rasgueo.`)
    if (args.capo !== undefined && (!Number.isInteger(args.capo) || args.capo < 0 || args.capo > 9)) throw new ConvexError('El capo va del traste 0 al 9.')
    if (args.level !== undefined && (!Number.isInteger(args.level) || args.level < 0 || args.level > 6)) throw new ConvexError('El nivel va del 0 al 6.')
    if (args.sections.length < 1 || args.sections.length > 12) throw new ConvexError('Una canción tiene entre 1 y 12 secciones.')
    if (args.chartUrl !== undefined && !/^https:\/\/\S+$/.test(args.chartUrl)) throw new ConvexError('chartUrl debe ser un enlace https.')
    if (args.notes !== undefined && args.notes.length > 500) throw new ConvexError('Las notas tienen máximo 500 caracteres.')
    const sections = args.sections.map((s) => {
      const name = s.name.trim()
      if (!name || name.length > 40) throw new ConvexError('Cada sección necesita un nombre de máximo 40 caracteres.')
      if (s.chords.length < 1 || s.chords.length > 32) throw new ConvexError(`La sección "${name}" debe tener entre 1 y 32 acordes.`)
      return { name, chords: s.chords.map(normalizeChord) }
    })
    const doc = { ...args, slug, title, artist, sections, ...(args.capo === 0 && { capo: undefined }) }
    const existing = await ctx.db.query('songs').withIndex('by_slug', (q) => q.eq('slug', slug)).unique()
    if (existing) await ctx.db.replace(existing._id, doc)
    else await ctx.db.insert('songs', doc)
    return { slug, updated: Boolean(existing) }
  },
})

export const remove = internalMutation({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const doc = await ctx.db.query('songs').withIndex('by_slug', (q) => q.eq('slug', slug)).unique()
    if (!doc) throw new ConvexError(`No hay una canción agregada desde Claude con el slug "${slug}".`)
    await ctx.db.delete(doc._id)
  },
})
