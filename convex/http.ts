import { httpRouter } from 'convex/server'
import { ConvexError } from 'convex/values'
import { SONGS } from '../src/content/songs'
import { internal, api } from './_generated/api'
import { httpAction, type ActionCtx } from './_generated/server'
import { CHORD_IDS } from './songs'

/**
 * Servidor MCP (Streamable HTTP, sin estado) para agregar canciones desde Claude.
 * URL: https://<deployment>.convex.site/mcp. Pide `MCP_TOKEN` como `Authorization: Bearer …` o `?token=…`.
 */
const PROTOCOL = '2025-06-18'

const sectionSchema = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'Intro, Estrofa, Coro, Puente…' },
    chords: { type: 'array', items: { type: 'string', enum: CHORD_IDS }, description: 'Un acorde por compás, en orden.' },
  },
  required: ['name', 'chords'],
}

const TOOLS = [
  {
    name: 'list_chords',
    description: 'Lista los acordes que Rasgueo sabe dibujar y tocar. Las canciones solo pueden usar estos.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'list_songs',
    description: 'Lista las canciones de Rasgueo: las del catálogo y las agregadas desde Claude.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'add_song',
    description:
      'Agrega (o reemplaza, si el título ya existe) una canción en Rasgueo: solo acordes y estructura, nunca letras. ' +
      'Si la canción usa acordes que no están en list_chords, transpórtala y usa capo para que salga con formas abiertas.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        artist: { type: 'string' },
        capo: { type: 'integer', minimum: 0, maximum: 9, description: 'Traste del capo. Los acordes son las formas con capo puesto.' },
        level: { type: 'integer', minimum: 0, maximum: 6, description: 'Nivel de la ruta desde el que se puede tocar.' },
        sections: { type: 'array', items: sectionSchema, minItems: 1, maxItems: 12 },
        chartUrl: { type: 'string', description: 'Enlace https al cifrado de referencia.' },
        notes: { type: 'string', description: 'Consejo corto de ritmo o técnica, en español. Sin letra.' },
      },
      required: ['title', 'artist', 'sections'],
    },
  },
  {
    name: 'remove_song',
    description: 'Borra una canción agregada desde Claude. Las del catálogo no se pueden borrar.',
    inputSchema: { type: 'object', properties: { slug: { type: 'string' } }, required: ['slug'] },
  },
]

type RpcMessage = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }

const text = (value: unknown) => ({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] })

async function callTool(ctx: ActionCtx, name: string, args: Record<string, unknown>) {
  switch (name) {
    case 'list_chords':
      return text({ chords: CHORD_IDS, tip: 'Con capo puedes tocar otras tonalidades: capo 2 convierte las formas de D en E, las de Em en F#m.' })
    case 'list_songs': {
      const added = await ctx.runQuery(api.songs.list, {})
      const all = [...SONGS.map((s) => ({ ...s, fromClaude: false })), ...added]
      return text(all.map((s) => ({ slug: s.slug, title: s.title, artist: s.artist, capo: s.capo, fromClaude: s.fromClaude, sections: s.sections.map((x) => `${x.name}: ${x.chords.join(' ')}`) })))
    }
    case 'add_song': {
      const { slug, updated } = await ctx.runMutation(internal.songs.upsert, args as never)
      const site = process.env.SITE_URL ?? 'https://rasgueo.vercel.app'
      return text(`${updated ? 'Actualizada' : 'Agregada'}: ${site}/canciones/${slug}`)
    }
    case 'remove_song':
      await ctx.runMutation(internal.songs.remove, { slug: String(args.slug ?? '') })
      return text(`Borrada: ${String(args.slug)}`)
    default:
      throw new ConvexError(`Herramienta desconocida: ${name}`)
  }
}

async function handle(ctx: ActionCtx, msg: RpcMessage) {
  const reply = (result: unknown) => ({ jsonrpc: '2.0', id: msg.id ?? null, result })
  const fail = (code: number, message: string) => ({ jsonrpc: '2.0', id: msg.id ?? null, error: { code, message } })
  if (msg.id === undefined) return null // notificación: no lleva respuesta
  switch (msg.method) {
    case 'initialize':
      return reply({
        protocolVersion: typeof msg.params?.protocolVersion === 'string' ? msg.params.protocolVersion : PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: { name: 'rasgueo', version: '1.0.0' },
        instructions: 'Agrega canciones a Rasgueo (aprender guitarra en español). Solo acordes y estructura, sin letras. Llama a list_chords antes de add_song.',
      })
    case 'ping':
      return reply({})
    case 'tools/list':
      return reply({ tools: TOOLS })
    case 'tools/call': {
      const name = String(msg.params?.name ?? '')
      const args = (msg.params?.arguments ?? {}) as Record<string, unknown>
      try {
        return reply(await callTool(ctx, name, args))
      } catch (e) {
        const message = e instanceof ConvexError ? String(e.data) : e instanceof Error ? e.message : String(e)
        return reply({ ...text(message), isError: true })
      }
    }
    default:
      return fail(-32601, `Método no soportado: ${msg.method}`)
  }
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Mcp-Protocol-Version, Mcp-Session-Id',
}

function authorized(req: Request) {
  const expected = process.env.MCP_TOKEN
  if (!expected) return false
  const header = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
  const query = new URL(req.url).searchParams.get('token')
  return header === expected || query === expected
}

const mcp = httpAction(async (ctx, req) => {
  if (!authorized(req)) return new Response('No autorizado', { status: 401, headers: CORS })
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido' } }, { status: 400, headers: CORS })
  }
  const batch = Array.isArray(body)
  const replies = []
  for (const msg of (batch ? body : [body]) as RpcMessage[]) {
    const r = await handle(ctx, msg)
    if (r) replies.push(r)
  }
  if (!replies.length) return new Response(null, { status: 202, headers: CORS })
  return Response.json(batch ? replies : replies[0], { headers: CORS })
})

const http = httpRouter()
http.route({ path: '/mcp', method: 'POST', handler: mcp })
http.route({ path: '/mcp', method: 'OPTIONS', handler: httpAction(async () => new Response(null, { status: 204, headers: CORS })) })
http.route({
  path: '/mcp',
  method: 'GET',
  handler: httpAction(async () => new Response('Usa POST (MCP Streamable HTTP, sin SSE).', { status: 405, headers: { ...CORS, Allow: 'POST' } })),
})
export default http
