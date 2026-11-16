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
} as const satisfies Record<string, Chord>

export type ChordId = keyof typeof CHORDS

export const isChordId = (id: string): id is ChordId => id in CHORDS
