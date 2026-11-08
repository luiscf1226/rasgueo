import { CHORDS } from '~/content/chords'
import type { Chord, Frets, TabNote } from '~/content/types'

/**
 * Lector de cifrados y tablaturas que pega el alumno: reconoce acordes, los transporta,
 * los dibuja (aunque no estén en la biblioteca) y lee tabs en texto. Todo corre en el navegador.
 */

const SHARP = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const
const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const SPANISH = ['Do', 'Do#', 'Re', 'Mib', 'Mi', 'Fa', 'Fa#', 'Sol', 'Lab', 'La', 'Sib', 'Si'] as const

export type Quality = '' | 'm' | '7' | 'm7' | 'maj7' | 'sus2' | 'sus4' | '5' | 'add9'

export type ParsedChord = { root: number; quality: Quality; bass?: number; raw: string }

const QUALITY_ALIASES: Record<string, Quality> = {
  '': '', M: '', maj: '', m: 'm', min: 'm', '-': 'm', '7': '7', dom7: '7', m7: 'm7', min7: 'm7', '-7': 'm7',
  maj7: 'maj7', M7: 'maj7', '7M': 'maj7', sus2: 'sus2', sus4: 'sus4', sus: 'sus4', '5': '5', add9: 'add9', '9': '7', '6': '', m6: 'm', dim: 'm', aug: '',
  '2': 'sus2', '4': 'sus4', m9: 'm7', 'm(add9)': 'm', madd9: 'm',
}

const CHORD_RE = /^([A-G])(#|b)?([^/\s]*)(?:\/([A-G])(#|b)?)?$/

const pcOf = (letter: string, acc?: string) => (PC[letter]! + (acc === '#' ? 1 : acc === 'b' ? 11 : 0)) % 12

export function parseChord(raw: string): ParsedChord | null {
  const m = CHORD_RE.exec(raw.trim())
  if (!m) return null
  const quality = QUALITY_ALIASES[m[3] ?? '']
  if (quality === undefined) return null
  return { root: pcOf(m[1]!, m[2]), quality, ...(m[4] && { bass: pcOf(m[4], m[5]) }), raw }
}

export const chordName = (c: { root: number; quality: Quality; bass?: number }) =>
  `${SHARP[c.root]}${c.quality}${c.bass !== undefined && c.bass !== c.root ? `/${SHARP[c.bass]}` : ''}`

export const transpose = (c: ParsedChord, semitones: number): ParsedChord => ({
  ...c,
  root: (((c.root + semitones) % 12) + 12) % 12,
  ...(c.bass !== undefined && { bass: (((c.bass + semitones) % 12) + 12) % 12 }),
})

/** Acordes de la biblioteca que se tocan sin cejilla, por nombre. */
const OPEN = new Map(
  Object.values(CHORDS)
    .filter((c) => c.variant !== 'cejilla' && c.family !== 'potencia' && !c.id.includes('-'))
    .map((c) => [c.label, c] as const),
)
OPEN.set('F', CHORDS['F-facil'])
const BY_LABEL = new Map(Object.values(CHORDS).filter((c) => !c.id.includes('-')).map((c) => [c.label, c] as const))

const QUALITY_ES: Record<Quality, string> = {
  '': '', m: ' menor', '7': ' séptima', m7: ' menor séptima', maj7: ' mayor séptima', sus2: ' sus2', sus4: ' sus4', '5': ' quinta', add9: '',
}

/** Formas móviles con cejilla, relativas al traste de la cejilla. -1 = no se toca. */
const SHAPES: Record<'E' | 'A', Partial<Record<Quality, { frets: number[]; fingers: number[] }>>> = {
  E: {
    '': { frets: [0, 2, 2, 1, 0, 0], fingers: [1, 3, 4, 2, 1, 1] },
    m: { frets: [0, 2, 2, 0, 0, 0], fingers: [1, 3, 4, 1, 1, 1] },
    '7': { frets: [0, 2, 0, 1, 0, 0], fingers: [1, 3, 1, 2, 1, 1] },
    m7: { frets: [0, 2, 0, 0, 0, 0], fingers: [1, 3, 1, 1, 1, 1] },
    '5': { frets: [0, 2, 2, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0] },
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
  },
}

/** Cómo tocar un acorde: de la biblioteca si existe; si no, con cejilla (forma de E o de A). */
export function shapeFor(c: ParsedChord): Chord {
  const name = `${SHARP[c.root]}${c.quality}`
  const known = OPEN.get(name) ?? BY_LABEL.get(name)
  if (known) return known
  // add9 y las calidades sin forma móvil se tocan como la tríada.
  const quality: Quality = c.quality === 'add9' ? '' : c.quality
  const options = (['E', 'A'] as const).flatMap((shape) => {
    const base = SHAPES[shape][quality] ?? SHAPES[shape][quality.startsWith('m') ? 'm' : '']!
    const fret = (((c.root - (shape === 'E' ? 4 : 9)) % 12) + 12) % 12 || 12
    return [{ base, fret }]
  })
  const best = options.reduce((a, b) => (b.fret < a.fret ? b : a))
  const frets = best.base.frets.map((f) => (f < 0 ? -1 : f + best.fret)) as unknown as Frets
  return {
    id: name,
    label: name,
    spanish: `${SPANISH[c.root]}${QUALITY_ES[quality]}`,
    variant: 'cejilla',
    frets,
    fingers: best.base.fingers as unknown as Frets,
  }
}

const isOpen = (c: ParsedChord) => OPEN.has(`${SHARP[c.root]}${c.quality === 'add9' ? 'add9' : c.quality}`)

/** Capo (0 a 7) con el que más acordes de la canción se tocan abiertos; a igual resultado, el más bajo. */
export function suggestCapo(chords: readonly ParsedChord[]): { capo: number; barre: number } {
  let best = { capo: 0, barre: Infinity }
  for (let capo = 0; capo <= 7; capo++) {
    const barre = new Set(chords.map((c) => transpose(c, -capo)).filter((c) => !isOpen(c)).map(chordName)).size
    if (barre < best.barre) best = { capo, barre }
  }
  return best
}

export type Token = { text: string; chord?: ParsedChord }
export type Line = { kind: 'chords' | 'lyrics' | 'blank' | 'section'; tokens: Token[] }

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
  const words = line.trim().split(/\s+/)
  const filler = /^(\||-+|\/|x\d+|\(?x\d+\)?|\d+x|[()])$/i
  const chordWords = words.filter((w) => !filler.test(w))
  const chords = chordWords.filter((w) => parseChord(w.replace(/[()]/g, '')))
  if (chordWords.length && chords.length === chordWords.length) {
    const tokens: Token[] = []
    for (const m of line.matchAll(/(\s+)|(\S+)/g)) {
      const text = m[0]
      const chord = m[2] ? parseChord(text.replace(/[()]/g, '')) : null
      tokens.push(chord ? { text, chord } : { text })
    }
    return { kind: 'chords', tokens }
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
 */
export function parseAsciiTab(text: string): TabColumn[] {
  const lines = text.split('\n')
  const out: TabColumn[] = []
  for (let i = 0; i + 5 < lines.length; i++) {
    const block = lines.slice(i, i + 6).map((l) => TAB_LINE.exec(l))
    if (block.some((m) => !m)) continue
    const rows = block.map((m) => m![2]!)
    const width = Math.max(...rows.map((r) => r.length))
    for (let x = 0; x < width; x++) {
      const notes: TabNote[] = []
      rows.forEach((row, k) => {
        const ch = row[x]
        if (!ch || !/\d/.test(ch) || /\d/.test(row[x - 1] ?? '')) return
        const num = /^\d{1,2}/.exec(row.slice(x))![0]
        const fret = Number(num) > 24 ? Number(num[0]) : Number(num)
        const prev = row[x - 1]
        const tech = prev === 'h' || prev === 'p' || prev === '/' ? prev : row[x + num.length] === 'b' ? 'b' : undefined
        notes.push({ s: (k + 1) as TabNote['s'], f: fret, ...(tech && { tech }) })
      })
      if (notes.length) out.push(notes)
    }
    i += 5
  }
  return out
}
