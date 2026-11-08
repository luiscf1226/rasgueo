import { describe, expect, it } from 'vitest'
import { chordName, chordsIn, classifyLine, parseAsciiTab, parseChord, shapeFor, suggestCapo, transpose } from './chordText'

const names = (...xs: string[]) => xs.map((x) => parseChord(x)!)

describe('lector de cifrados', () => {
  it('reconoce acordes y rechaza palabras', () => {
    expect(chordName(parseChord('F#m7')!)).toBe('F#m7')
    expect(chordName(parseChord('Bbmaj7')!)).toBe('Bbmaj7')
    expect(chordName(parseChord('G/B')!)).toBe('G/B')
    expect(parseChord('Dsus')!.quality).toBe('sus4')
    expect(parseChord('Amor')).toBeNull()
    expect(parseChord('Hola')).toBeNull()
  })

  it('transporta, también el bajo', () => {
    expect(chordName(transpose(parseChord('E')!, -2))).toBe('D')
    expect(chordName(transpose(parseChord('C#m')!, -2))).toBe('Bm')
    expect(chordName(transpose(parseChord('A/C#')!, 3))).toBe('C/E')
  })

  it('distingue líneas de acordes, de letra, de sección y ChordPro', () => {
    expect(classifyLine('G      D     Em   C').kind).toBe('chords')
    expect(classifyLine('Intro: G D Em C x2').kind).toBe('chords')
    expect(classifyLine('A veces la vida es así').kind).toBe('lyrics')
    expect(classifyLine('[Coro]').kind).toBe('section')
    const pro = classifyLine('[G]Una línea [D]de prueba')
    expect(pro.tokens.filter((t) => t.chord).map((t) => t.text)).toEqual(['G', 'D'])
  })

  it('dibuja con cejilla los acordes que no están en la biblioteca', () => {
    expect(shapeFor(parseChord('G')!).id).toBe('G')
    expect(shapeFor(parseChord('F')!).id).toBe('F-facil')
    const ab = shapeFor(parseChord('Ab')!)
    expect(ab.frets).toEqual([4, 6, 6, 5, 4, 4])
    const cm = shapeFor(parseChord('Cm')!)
    expect(cm.frets).toEqual([-1, 3, 5, 5, 4, 3])
    expect(cm.spanish).toBe('Do menor')
  })

  it('sugiere el capo que deja todos los acordes abiertos', () => {
    // E–C#m–A–B con capo 2 = D–Bm–G–A
    expect(suggestCapo(names('E', 'C#m', 'A', 'B'))).toEqual({ capo: 2, barre: 0 })
    expect(suggestCapo(names('G', 'D', 'Em', 'C'))).toEqual({ capo: 0, barre: 0 })
  })

  it('lista cada acorde una vez', () => {
    const lines = ['G  D', 'texto', 'G  Em'].map(classifyLine)
    expect(chordsIn(lines).map(chordName)).toEqual(['G', 'D', 'Em'])
  })
})

describe('lector de tablaturas', () => {
  it('lee notas, acordes y técnicas en orden', () => {
    const tab = [
      'e|-----------0-----|',
      'B|-------5h7-0-----|',
      'G|---5/7-----0-----|',
      'D|-7-------------12|',
      'A|-----------------|',
      'E|-----------------|',
    ].join('\n')
    const cols = parseAsciiTab(tab)
    expect(cols).toEqual([
      [{ s: 4, f: 7 }],
      [{ s: 3, f: 5 }],
      [{ s: 3, f: 7, tech: '/' }],
      [{ s: 2, f: 5 }],
      [{ s: 2, f: 7, tech: 'h' }],
      [{ s: 1, f: 0 }, { s: 2, f: 0 }, { s: 3, f: 0 }],
      [{ s: 4, f: 12 }],
    ])
  })

  it('une varios sistemas e ignora texto alrededor', () => {
    const block = (f: number) => [`e|-${f}-|`, 'B|---|', 'G|---|', 'D|---|', 'A|---|', 'E|---|'].join('\n')
    expect(parseAsciiTab(`Intro\n${block(1)}\n\n${block(3)}\nfin`).map((c) => c[0]!.f)).toEqual([1, 3])
  })
})
