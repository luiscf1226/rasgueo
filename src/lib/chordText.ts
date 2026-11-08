import { CHORDS } from '~/content/chords'
import type { Chord, Frets, TabNote } from '~/content/types'

/**
 * Lector de cifrados y tablaturas que pega el alumno: reconoce acordes, los transporta,
 * los dibuja (aunque no estén en la biblioteca) y lee tabs en texto. Todo corre en el navegador.
 */

const SHARP = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const
const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const SPANISH = ['Do', 'Do#', 'Re', 'Mib', 'Mi', 'Fa', 'Fa#', 'Sol', 'Lab', 'La', 'Sib', 'Si'] as const

/** Sufijo normalizado del acorde. Se conserva tal cual para nombrarlo y transportarlo. */
export type Quality = string

export type ParsedChord = { root: number; quality: Quality; bass?: number; raw: string }

/** Escrituras alternativas → sufijo normalizado. Solo sinónimos: nunca cambia la armonía. */
const ALIASES: Record<string, Quality> = {
  M: '', maj: '', min: 'm', '-': 'm', mi: 'm', M7: 'maj7', '7M': 'maj7', Maj7: 'maj7', 'Δ': 'maj7', '-7': 'm7', min7: 'm7',
  sus: 'sus4', '2': 'sus2', '4': 'sus4', 'm(add9)': 'madd9', '(add9)': 'add9', 'º': 'dim', o: 'dim', '+': 'aug', ø: 'm7b5', 'm7(b5)': 'm7b5', '7(9)': '9',
}
const KNOWN = new Set(['', 'm', '7', 'm7', 'maj7', 'sus2', 'sus4', '5', 'add9', 'dim', 'aug', '6', 'm6', '9', 'm9', 'madd9', 'maj9', '7sus4', 'dim7', 'm7b5', '11', '13'])

const CHORD_RE = /^([A-G])(#|b)?([^/\s]*)(?:\/([A-G])(#|b)?)?$/

const pcOf = (letter: string, acc?: string) => (PC[letter]! + (acc === '#' ? 1 : acc === 'b' ? 11 : 0)) % 12

export function parseChord(raw: string): ParsedChord | null {
  const m = CHORD_RE.exec(raw.trim())
  if (!m) return null
  const suffix = m[3] ?? ''
  const quality = ALIASES[suffix] ?? suffix
  if (!KNOWN.has(quality)) return null
  return { root: pcOf(m[1]!, m[2]), quality, ...(m[4] && { bass: pcOf(m[4], m[5]) }), raw }
}

export const chordName = (c: { root: number; quality: Quality; bass?: number }) =>
  `${SHARP[c.root]}${c.quality}${c.bass !== undefined && c.bass !== c.root ? `/${SHARP[c.bass]}` : ''}`

const mod12 = (n: number) => ((n % 12) + 12) % 12

export const transpose = (c: ParsedChord, semitones: number): ParsedChord => ({
  ...c,
  root: mod12(c.root + semitones),
  ...(c.bass !== undefined && { bass: mod12(c.bass + semitones) }),
})

/** Acordes de la biblioteca que se tocan sin cejilla, por nombre. */
const OPEN = new Map(
  Object.values(CHORDS)
    .filter((c) => c.variant !== 'cejilla' && c.family !== 'potencia' && !c.id.includes('-'))
    .map((c) => [c.label, c] as const),
)
OPEN.set('F', CHORDS['F-facil'])
const BY_LABEL = new Map(Object.values(CHORDS).filter((c) => !c.id.includes('-')).map((c) => [c.label, c] as const))

const QUALITY_ES: Record<string, string> = {
  '': '', m: ' menor', '7': ' séptima', m7: ' menor séptima', maj7: ' mayor séptima', sus2: ' sus2', sus4: ' sus4', '5': ' quinta',
  dim: ' disminuido', aug: ' aumentado', '6': ' sexta', add9: ' con novena',
}

type Form = { frets: number[]; fingers: number[] }

/** Formas móviles, relativas al traste de la cejilla (forma de E: bajo en la 6.ª; de A: en la 5.ª). -1 = no se toca. */
const SHAPES: Record<'E' | 'A', Partial<Record<Quality, Form>>> = {
  E: {
    '': { frets: [0, 2, 2, 1, 0, 0], fingers: [1, 3, 4, 2, 1, 1] },
    m: { frets: [0, 2, 2, 0, 0, 0], fingers: [1, 3, 4, 1, 1, 1] },
    '7': { frets: [0, 2, 0, 1, 0, 0], fingers: [1, 3, 1, 2, 1, 1] },
    m7: { frets: [0, 2, 0, 0, 0, 0], fingers: [1, 3, 1, 1, 1, 1] },
    '5': { frets: [0, 2, 2, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0] },
    aug: { frets: [0, -1, 2, 1, 1, -1], fingers: [1, 0, 4, 2, 3, 0] },
  },
  A: {
    '': { frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 1, 2, 3, 4, 1] },
    m: { frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 1, 3, 4, 2, 1] },
    '7': { frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 1, 3, 1, 4, 1] },
    m7: { frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 1, 3, 1, 2, 1] },
    maj7: { frets: [-1, 0, 2, 1, 2, 0], fingers: [0, 1, 3, 2, 4, 1] },
    sus2: { frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 1, 3, 4, 1, 1] },
    sus4: { frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 1, 2, 3, 4, 1] },
    '5': { frets: [-1, 0, 2, 2, -1, -1], fingers: [0, 1, 3, 4, 0, 0] },
    dim: { frets: [-1, 0, 1, 2, 1, -1], fingers: [0, 1, 2, 4, 3, 0] },
    '6': { frets: [-1, 0, 2, 2, 2, 2], fingers: [0, 1, 3, 3, 3, 3] },
  },
}

/** Acordes de extensión que se tocan como un acorde más simple que contiene sus notas principales. */
const SIMPLER: Record<string, Quality> = {
  add9: '', madd9: 'm', m6: 'm', '9': '7', '11': '7', '13': '7', m9: 'm7', maj9: 'maj7', '7sus4': 'sus4', dim7: 'dim', m7b5: 'dim',
}

export type Shape = Chord & {
  /** Se toca como un acorde más simple (p. ej. C9 como C7). */
  simplified?: string
  /** El bajo de un acorde con barra no se pudo colocar en esta forma. */
  bassOmitted?: boolean
}

function movable(root: number, quality: Quality): Form & { fret: number } | null {
  const options = (['E', 'A'] as const).flatMap((form) => {
    const base = SHAPES[form][quality]
    if (!base) return []
    const fret = mod12(root - (form === 'E' ? 4 : 9)) || 12
    return [{ ...base, fret }]
  })
  return options.length ? options.reduce((a, b) => (b.fret < a.fret ? b : a)) : null
}

function triad(root: number, quality: Quality): { shape: Chord; simplified?: string } {
  const name = `${SHARP[root]}${quality}`
  const known = OPEN.get(name) ?? BY_LABEL.get(name)
  if (known) return { shape: known }
  const form = movable(root, quality)
  if (form) {
    return {
      shape: {
        id: name,
        label: name,
        spanish: `${SPANISH[root]}${QUALITY_ES[quality] ?? ` ${quality}`}`,
        variant: 'cejilla',
        frets: form.frets.map((f) => (f < 0 ? -1 : f + form.fret)) as unknown as Frets,
        fingers: form.fingers as unknown as Frets,
      },
    }
  }
  const simpler = SIMPLER[quality] ?? (quality.startsWith('m') ? 'm' : '')
  return { shape: triad(root, simpler).shape, simplified: `${SHARP[root]}${simpler}` }
}

/** Una digitación es tocable si cada dedo pisa un solo traste y los dedos van en orden de traste. */
export function playableFingers(frets: readonly number[], fingers: readonly number[]) {
  const at = new Map<number, number>()
  for (let i = 0; i < 6; i++) {
    const f = frets[i]!
    const n = fingers[i]!
    if (f <= 0) continue
    if (n < 1 || n > 4 || (at.has(n) && at.get(n) !== f)) return false
    at.set(n, f)
  }
  const used = [...at].sort((x, y) => x[0] - y[0])
  return used.every(([, f], k) => k === 0 || f >= used[k - 1]![1])
}

/** Dedos para una forma sin cejilla: uno por nota, del traste más bajo al más alto. */
function fingersFor(frets: readonly number[]): number[] | null {
  const notes = frets.flatMap((f, i) => (f > 0 ? [{ i, f }] : [])).sort((x, y) => x.f - y.f || x.i - y.i)
  if (notes.length > 4) return null
  const fingers = frets.map(() => 0)
  notes.forEach((n, k) => (fingers[n.i] = k + 1))
  return fingers
}

/** Pone el bajo de un acorde con barra en la 6.ª o la 5.ª cuerda, si cabe en la mano. */
function withBass(shape: Chord, bass: number): { frets: number[]; fingers: number[] } | null {
  const fretted = shape.frets.filter((f) => f > 0)
  const low = fretted.length ? Math.min(...fretted) : 1
  const reachable = (f: number) => f === 0 || (f >= low - 1 && f <= low + 3)
  const barre = shape.fingers.filter((n) => n === 1).length > 1
  for (const [string, open] of [[0, 4], [1, 9]] as const) {
    const f = mod12(bass - open)
    if (!reachable(f)) continue
    const frets = [...shape.frets]
    let fingers = [...shape.fingers]
    for (let s = 0; s <= string; s++) {
      frets[s] = s === string ? f : -1
      fingers[s] = 0
    }
    if (barre) {
      // Con cejilla se respeta la forma y el bajo usa un dedo libre.
      const free = [1, 2, 3, 4].find((n) => !fingers.includes(n))
      if (f > 0 && free === undefined) return null
      if (f > 0) fingers[string] = free!
    } else {
      const fresh = fingersFor(frets)
      if (!fresh) return null
      fingers = fresh
    }
    return playableFingers(frets, fingers) ? { frets, fingers } : null
  }
  return null
}

/** Cómo tocar un acorde: de la biblioteca si existe; si no, con cejilla (forma de E o de A). */
export function shapeFor(c: ParsedChord): Shape {
  const { shape, simplified } = triad(c.root, c.quality)
  const base: Shape = simplified ? { ...shape, simplified } : shape
  if (c.bass === undefined || c.bass === c.root) return base
  const placed = withBass(shape, c.bass)
  const name = chordName(c)
  return placed
    ? { ...base, id: name, label: name, frets: placed.frets as unknown as Frets, fingers: placed.fingers as unknown as Frets }
    : { ...base, bassOmitted: true }
}

const isOpen = (c: ParsedChord) => OPEN.has(`${SHARP[c.root]}${c.quality}`)

/** Capo (0 a 7) con el que más acordes de la canción se tocan abiertos; a igual resultado, el más bajo. */
export function suggestCapo(chords: readonly ParsedChord[]): { capo: number; barre: number } {
  let best = { capo: 0, barre: Infinity }
  for (let capo = 0; capo <= 7; capo++) {
    const barre = new Set(chords.map((c) => transpose(c, -capo)).filter((c) => !isOpen(c)).map((c) => `${c.root}${c.quality}`)).size
    if (barre < best.barre) best = { capo, barre }
  }
  return best
}

export type Token = { text: string; chord?: ParsedChord }
export type Line = { kind: 'chords' | 'lyrics' | 'blank' | 'section'; tokens: Token[] }

const FILLER = /^(\|+|-+|\/|x\d+|\(?x\d+\)?|\d+x|[()]|%|\.+)$/i

/** Una línea es de acordes si todas sus palabras son acordes (se aceptan |, -, x2 y paréntesis). */
export function classifyLine(line: string): Line {
  if (!line.trim()) return { kind: 'blank', tokens: [] }
  if (/^\s*[[(]?[A-Za-zÁÉÍÓÚáéíóúñ ]+\d*[\])]?:?\s*$/.test(line) && /intro|estrofa|verso|verse|coro|chorus|puente|bridge|final|outro|pre/i.test(line)) {
    return { kind: 'section', tokens: [{ text: line.trim() }] }
  }
  // "Intro: G D Em C": etiqueta seguida de acordes.
  const labeled = /^(\s*[A-Za-zÁÉÍÓÚáéíóúñ ]+\d*:\s*)(\S.*)$/.exec(line)
  if (labeled) {
    const rest = classifyLine(labeled[2]!)
    if (rest.kind === 'chords') return { kind: 'chords', tokens: [{ text: labeled[1]! }, ...rest.tokens] }
  }
  // Las barras de compás pueden ir pegadas al acorde: |G |D |
  const parts = [...line.matchAll(/(\s+)|(\|+)|([^\s|]+)/g)].map((m) => m[0])
  const words = parts.filter((w) => w.trim() && !FILLER.test(w))
  if (words.length && words.every((w) => parseChord(w.replace(/[()]/g, '')))) {
    return { kind: 'chords', tokens: parts.map((text) => ({ text, ...(text.trim() && !FILLER.test(text) && { chord: parseChord(text.replace(/[()]/g, ''))! }) })) }
  }
  // Formato ChordPro: [G]palabra
  if (/\[[A-G][^\]\s]*\]/.test(line)) {
    const tokens: Token[] = []
    for (const m of line.matchAll(/\[([^\]]+)\]|([^[]+)/g)) {
      const chord = m[1] ? parseChord(m[1]) : null
      tokens.push(chord ? { text: m[1]!, chord } : { text: m[0] })
    }
    return { kind: 'lyrics', tokens }
  }
  return { kind: 'lyrics', tokens: [{ text: line }] }
}

/**
 * Coloca cada palabra de una línea de acordes en su columna original para que siga alineada con
 * la letra aunque el nombre cambie de largo al transportar. Si no cabe, va un espacio después.
 */
export function layoutChordLine(tokens: readonly Token[], rename: (c: ParsedChord) => string) {
  const out: { col: number; text: string; chord?: ParsedChord }[] = []
  let col = 0
  let end = 0
  let prevChord = false
  for (const t of tokens) {
    if (!t.text.trim()) {
      col += t.text.length
      continue
    }
    const text = t.chord ? rename(t.chord) : t.text
    // Se empuja solo si se encima, o si dos acordes quedarían pegados (las barras sí pueden ir pegadas).
    const touches = end === col && prevChord && t.chord
    const at = out.length && (end > col || touches) ? end + 1 : Math.max(col, end)
    out.push({ col: at, text, ...(t.chord && { chord: t.chord }) })
    end = at + text.length
    prevChord = Boolean(t.chord)
    col += t.text.length
  }
  return out
}

export const chordsIn = (lines: readonly Line[]) => {
  const seen = new Map<string, ParsedChord>()
  for (const l of lines) for (const t of l.tokens) if (t.chord && !seen.has(chordName(t.chord))) seen.set(chordName(t.chord), t.chord)
  return [...seen.values()]
}

// ---------------------------------------------------------------- Tablaturas en texto

const TAB_LINE = /^\s*([eBGDAEbgdaE])\s*[|:]?(.*[-–].*)$/

export type TabColumn = readonly TabNote[]

/**
 * Lee tablaturas ASCII (bloques de 6 líneas e|B|G|D|A|E|). Devuelve los golpes en orden:
 * cada uno con las notas que suenan juntas. Ignora compases, ritmos y texto alrededor.
 * En un bend (7b9) el segundo número es la nota a la que llega, no otra nota.
 */
export function parseAsciiTab(text: string): TabColumn[] {
  const lines = text.split('\n')
  const out: TabColumn[] = []
  for (let i = 0; i + 5 < lines.length; i++) {
    const block = lines.slice(i, i + 6).map((l) => TAB_LINE.exec(l))
    if (block.some((m) => !m)) continue
    const rows = block.map((m) => m![2]!)
    const skip = rows.map(() => -1)
    const width = Math.max(...rows.map((r) => r.length))
    for (let x = 0; x < width; x++) {
      const notes: TabNote[] = []
      rows.forEach((row, k) => {
        const ch = row[x]
        if (x <= skip[k]! || !ch || !/\d/.test(ch) || /\d/.test(row[x - 1] ?? '')) return
        const num = /^\d{1,2}/.exec(row.slice(x))![0]
        const fret = Number(num) > 24 ? Number(num[0]) : Number(num)
        const len = String(fret).length
        const prev = row[x - 1]
        const bend = /^b(\d{1,2})?/.exec(row.slice(x + len))
        if (bend) {
          const to = bend[1] ? Number(bend[1]) : undefined
          skip[k] = x + len + bend[0].length - 1
          notes.push({ s: (k + 1) as TabNote['s'], f: fret, tech: 'b', ...(to !== undefined && to > fret && { to }) })
          return
        }
        const tech = prev === 'h' || prev === 'p' || prev === '/' ? prev : undefined
        notes.push({ s: (k + 1) as TabNote['s'], f: fret, ...(tech && { tech }) })
      })
      if (notes.length) out.push(notes)
    }
    i += 5
  }
  return out
}
