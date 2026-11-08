import { describe, expect, it } from 'vitest'
import { chordName, chordsIn, classifyLine, layoutChordLine, parseAsciiTab, parseChord, playableFingers, shapeFor, suggestCapo, transpose } from './chordText'

const names = (...xs: string[]) => xs.map((x) => parseChord(x)!)

describe('lector de cifrados', () => {
  it('reconoce acordes y rechaza palabras', () => {
    expect(chordName(parseChord('F#m7')!)).toBe('F#m7')
    expect(chordName(parseChord('Bbmaj7')!)).toBe('Bbmaj7')
    expect(chordName(parseChord('G/B')!)).toBe('G/B')
    expect(parseChord('Dsus')!.quality).toBe('sus4')
    // S1: no cambia la armonía
    expect(chordName(parseChord('Cdim')!)).toBe('Cdim')
    expect(chordName(parseChord('Caug')!)).toBe('Caug')
    expect(chordName(parseChord('C6')!)).toBe('C6')
    expect(chordName(transpose(parseChord('C9')!, 2))).toBe('D9')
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
    // S2: solo formas que existen para esa calidad
    expect(shapeFor(parseChord('Fmaj7')!).frets).toEqual([-1, 8, 10, 9, 10, 8])
    expect(shapeFor(parseChord('Fsus2')!).frets).toEqual([-1, 8, 10, 10, 8, 8])
    expect(shapeFor(parseChord('Cdim')!).frets).toEqual([-1, 3, 4, 5, 4, -1])
    expect(shapeFor(parseChord('C9')!).simplified).toBe('C7')
  })

  it('respeta el bajo de los acordes con barra', () => {
    // S3
    expect(shapeFor(parseChord('C/G')!).frets).toEqual([3, 3, 2, 0, 1, 0])
    expect(shapeFor(parseChord('G/B')!).frets).toEqual([-1, 2, 0, 0, 0, 3])
    expect(shapeFor(parseChord('Am/G')!).frets).toEqual([3, 0, 2, 2, 1, 0])
    // S3: simplificado y sin bajo a la vez
    const both = shapeFor(parseChord('Bmaj9/D#')!)
    expect(both.simplified).toBeDefined()
    expect(both.bassOmitted).toBe(true)
  })

  it('nunca enseña digitaciones imposibles al agregar el bajo', () => {
    // S9
    for (const name of ['C7/Bb', 'Cdim/Eb', 'D/F#', 'C/G', 'Am/G', 'G/B', 'F/C', 'Em/D', 'A/C#', 'Bm/A', 'C/E', 'G/F#']) {
      const s = shapeFor(parseChord(name)!)
      expect(playableFingers(s.frets, s.fingers), name).toBe(true)
      for (let i = 0; i < 6; i++) expect(s.frets[i]! > 0, `${name} cuerda ${6 - i}`).toBe(s.fingers[i]! > 0)
    }
  })

  it('reconoce barras de compás pegadas a los acordes', () => {
    // S4
    const line = classifyLine('|G |D |Em |C |')
    expect(line.kind).toBe('chords')
    expect(line.tokens.filter((t) => t.chord).map((t) => t.text)).toEqual(['G', 'D', 'Em', 'C'])
  })

  it('mantiene las columnas al transportar', () => {
    // S5
    const line = classifyLine('G       D       Em       C')
    const up = layoutChordLine(line.tokens, (c) => chordName(transpose(c, 1)))
    expect(up.map((p) => [p.col, p.text])).toEqual([[0, 'Ab'], [8, 'Eb'], [16, 'Fm'], [25, 'C#']])
    const tight = layoutChordLine(classifyLine('G D').tokens, (c) => chordName(transpose(c, 1)))
    expect(tight.map((p) => [p.col, p.text])).toEqual([[0, 'Ab'], [3, 'Eb']])
    // S5: las barras pegadas no mueven los acordes
    const bars = layoutChordLine(classifyLine('|G       |D       |Em       |C |').tokens, chordName)
    expect(bars.filter((p) => p.chord).map((p) => p.col)).toEqual([1, 10, 19, 29])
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

  it('lee el bend como una sola nota con su destino', () => {
    // S7
    const tab = ['e|-----|', 'B|-7b9-|', 'G|-5b--|', 'D|-----|', 'A|-----|', 'E|-----|'].join('\n')
    expect(parseAsciiTab(tab)).toEqual([[{ s: 2, f: 7, tech: 'b', to: 9 }, { s: 3, f: 5, tech: 'b' }]])
  })

  it('une varios sistemas e ignora texto alrededor', () => {
    const block = (f: number) => [`e|-${f}-|`, 'B|---|', 'G|---|', 'D|---|', 'A|---|', 'E|---|'].join('\n')
    expect(parseAsciiTab(`Intro\n${block(1)}\n\n${block(3)}\nfin`).map((c) => c[0]!.f)).toEqual([1, 3])
  })
})
