import type { Chord } from './types'

const chord = (c: Chord) => c

export const CHORDS = {
  Em: chord({ id: 'Em', label: 'Em', spanish: 'Mi menor', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] }),
  G: chord({ id: 'G', label: 'G', spanish: 'Sol', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] }),
  D: chord({ id: 'D', label: 'D', spanish: 'Re', frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] }),
  A: chord({ id: 'A', label: 'A', spanish: 'La', frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] }),
  C: chord({ id: 'C', label: 'C', spanish: 'Do', frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] }),
  Am: chord({ id: 'Am', label: 'Am', spanish: 'La menor', frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] }),
  E: chord({ id: 'E', label: 'E', spanish: 'Mi', frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] }),
  Bm: chord({ id: 'Bm', label: 'Bm', spanish: 'Si menor', variant: 'facil', frets: [-1, -1, 4, 4, 3, 2], fingers: [0, 0, 3, 4, 2, 1] }),
  'F#m': chord({ id: 'F#m', label: 'F#m', spanish: 'Fa# menor', variant: 'facil', frets: [-1, -1, 4, 2, 2, 2], fingers: [0, 0, 3, 1, 1, 1] }),
  'Bm-cejilla': chord({ id: 'Bm-cejilla', label: 'Bm', spanish: 'Si menor', variant: 'cejilla', frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1] }),
  'F#m-cejilla': chord({ id: 'F#m-cejilla', label: 'F#m', spanish: 'Fa# menor', variant: 'cejilla', frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1] }),
  // Biblioteca: acordes para tutoriales intermedios y avanzados.
  Dm: chord({ id: 'Dm', label: 'Dm', spanish: 'Re menor', family: 'menor', frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] }),
  'F-facil': chord({ id: 'F-facil', label: 'F', spanish: 'Fa', variant: 'facil', family: 'mayor', frets: [-1, -1, 3, 2, 1, 1], fingers: [0, 0, 3, 2, 1, 1] }),
  F: chord({ id: 'F', label: 'F', spanish: 'Fa', variant: 'cejilla', family: 'cejilla', frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1] }),
  Bb: chord({ id: 'Bb', label: 'Bb', spanish: 'Si bemol', variant: 'cejilla', family: 'cejilla', frets: [-1, 1, 3, 3, 3, 1], fingers: [0, 1, 2, 3, 4, 1] }),
  B: chord({ id: 'B', label: 'B', spanish: 'Si', variant: 'cejilla', family: 'cejilla', frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1] }),
  Gm: chord({ id: 'Gm', label: 'Gm', spanish: 'Sol menor', variant: 'cejilla', family: 'cejilla', frets: [3, 5, 5, 3, 3, 3], fingers: [1, 3, 4, 1, 1, 1] }),
  'C#m': chord({ id: 'C#m', label: 'C#m', spanish: 'Do# menor', variant: 'cejilla', family: 'cejilla', frets: [-1, 4, 6, 6, 5, 4], fingers: [0, 1, 3, 4, 2, 1] }),
  E7: chord({ id: 'E7', label: 'E7', spanish: 'Mi séptima', family: 'septima', frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] }),
  A7: chord({ id: 'A7', label: 'A7', spanish: 'La séptima', family: 'septima', frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0] }),
  D7: chord({ id: 'D7', label: 'D7', spanish: 'Re séptima', family: 'septima', frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] }),
  G7: chord({ id: 'G7', label: 'G7', spanish: 'Sol séptima', family: 'septima', frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] }),
  C7: chord({ id: 'C7', label: 'C7', spanish: 'Do séptima', family: 'septima', frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0] }),
  B7: chord({ id: 'B7', label: 'B7', spanish: 'Si séptima', family: 'septima', frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4] }),
  Am7: chord({ id: 'Am7', label: 'Am7', spanish: 'La menor séptima', family: 'septima', frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0] }),
  Em7: chord({ id: 'Em7', label: 'Em7', spanish: 'Mi menor séptima', family: 'septima', frets: [0, 2, 2, 0, 3, 0], fingers: [0, 1, 2, 0, 3, 0] }),
  Cmaj7: chord({ id: 'Cmaj7', label: 'Cmaj7', spanish: 'Do mayor séptima', family: 'color', frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0] }),
  Cadd9: chord({ id: 'Cadd9', label: 'Cadd9', spanish: 'Do con novena', family: 'color', frets: [-1, 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0] }),
  Dsus2: chord({ id: 'Dsus2', label: 'Dsus2', spanish: 'Re sus2', family: 'color', frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0] }),
  Dsus4: chord({ id: 'Dsus4', label: 'Dsus4', spanish: 'Re sus4', family: 'color', frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 2, 3] }),
  Asus2: chord({ id: 'Asus2', label: 'Asus2', spanish: 'La sus2', family: 'color', frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0] }),
  E5: chord({ id: 'E5', label: 'E5', spanish: 'Mi quinta (power chord)', family: 'potencia', frets: [0, 2, 2, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0] }),
  A5: chord({ id: 'A5', label: 'A5', spanish: 'La quinta (power chord)', family: 'potencia', frets: [-1, 0, 2, 2, -1, -1], fingers: [0, 0, 1, 2, 0, 0] }),
  G5: chord({ id: 'G5', label: 'G5', spanish: 'Sol quinta (power chord)', family: 'potencia', frets: [3, 5, 5, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0] }),
  C5: chord({ id: 'C5', label: 'C5', spanish: 'Do quinta (power chord)', family: 'potencia', frets: [-1, 3, 5, 5, -1, -1], fingers: [0, 1, 3, 4, 0, 0] }),
  D5: chord({ id: 'D5', label: 'D5', spanish: 'Re quinta (power chord)', family: 'potencia', frets: [-1, 5, 7, 7, -1, -1], fingers: [0, 1, 3, 4, 0, 0] }),
  Asus4: chord({ id: 'Asus4', label: 'Asus4', spanish: 'La sus4', family: 'color', frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0] }),
} as const satisfies Record<string, Chord>

export type ChordId = keyof typeof CHORDS

/** Familia de un acorde para agruparlo en la biblioteca. */
export const familyOf = (c: Chord) => c.family ?? (c.variant === 'cejilla' ? 'cejilla' : c.spanish.includes('menor') ? 'menor' : 'mayor')

export const isChordId = (id: string): id is ChordId => id in CHORDS
