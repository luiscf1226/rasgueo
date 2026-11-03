import type { Progression, Song } from './types'

// Estrofas e intro según los cifrados de la comunidad en LaCuerda.
// `verified: false` hasta comprobarlas con la grabación oficial (issue #20). Sin letras (issue #21).
export const SONGS: readonly Song[] = [
  {
    slug: 'mi-ultimo-dia', title: 'Mi último día', level: 4,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/mi_ultimo_dia',
    sections: [
      { name: 'Intro', chords: ['D', 'G', 'D'], progression: 'mi-ultimo-dia-intro', verified: false },
      { name: 'Estrofa', chords: ['D', 'Bm', 'G'], progression: 'mi-ultimo-dia-estrofa', verified: false },
    ],
  },
  {
    slug: 'yo-te-extranare', title: 'Yo te extrañaré', level: 6,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/yo_te_extraniare',
    sections: [{ name: 'Estrofa', chords: ['D', 'F#m', 'G'], progression: 'yo-te-extranare-estrofa', verified: false }],
  },
]

export const PROGRESSIONS: readonly Progression[] = [
  { id: 'mi-ultimo-dia-estrofa', label: 'Mi último día · estrofa', chords: ['D', 'Bm', 'G', 'G'] },
  { id: 'yo-te-extranare-estrofa', label: 'Yo te extrañaré · estrofa', chords: ['D', 'F#m', 'G', 'G'] },
  { id: 'mi-ultimo-dia-intro', label: 'Mi último día · intro', chords: ['D', 'G', 'D', 'D'] },
  { id: 'pop-re', label: 'Ejercicio I–V–vi–IV en Re', chords: ['D', 'A', 'Bm', 'G'] },
  { id: 'nivel-2', label: 'Ejercicio nivel 2: G–D–Em–C', chords: ['G', 'D', 'Em', 'C'] },
  { id: 'em-g', label: 'Cambio Em ↔ G', chords: ['Em', 'G'] },
  { id: 'd-a', label: 'Cambio D ↔ A', chords: ['D', 'A'] },
  { id: 'c-am', label: 'Cambio C ↔ Am', chords: ['C', 'Am'] },
  { id: 'g-d', label: 'Cambio G ↔ D', chords: ['G', 'D'] },
]

export const findProgression = (id: string) => PROGRESSIONS.find((p) => p.id === id)
export const findSong = (slug: string) => SONGS.find((s) => s.slug === slug)
