import type { Progression, Song } from './types'

// Acordes según los cifrados de la comunidad (LaCuerda y otros), sin letras (issue #21).
// `verified: false` hasta comprobarlos con la grabación oficial (issue #20).
// Las canciones con capo usan formas abiertas: así se tocan con los 9 acordes de la guitarra virtual.
export const SONGS: readonly Song[] = [
  {
    slug: 'mi-ultimo-dia', title: 'Mi último día', artist: 'Tercer Cielo', level: 4,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/mi_ultimo_dia',
    sections: [
      { name: 'Intro', chords: ['D', 'G', 'D'], progression: 'mi-ultimo-dia-intro', verified: false },
      { name: 'Estrofa', chords: ['D', 'Bm', 'G'], progression: 'mi-ultimo-dia-estrofa', verified: false },
    ],
  },
  {
    slug: 'yo-te-extranare', title: 'Yo te extrañaré', artist: 'Tercer Cielo', level: 6,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/yo_te_extraniare',
    sections: [{ name: 'Estrofa', chords: ['D', 'F#m', 'G'], progression: 'yo-te-extranare-estrofa', verified: false }],
  },
  {
    slug: 'cumpleanos-feliz', title: 'Cumpleaños feliz', artist: 'Tradicional', level: 1,
    notes: 'Va en 3/4: cuenta 1-2-3 y da un rasgueo abajo por tiempo. El practicador va en 4/4: úsalo solo para los cambios.',
    sections: [
      { name: 'Frases 1 y 2', chords: ['G', 'D', 'D', 'G'], progression: 'cumpleanos-1', verified: true },
      { name: 'Frases 3 y 4', chords: ['G', 'C', 'G', 'D', 'G'], progression: 'cumpleanos-2', verified: true },
    ],
  },
  {
    slug: 'perfect', title: 'Perfect', artist: 'Ed Sheeran', level: 2, capo: 1,
    chartUrl: 'https://tabs.ultimate-guitar.com/tab/ed-sheeran/perfect-chords-1956589',
    notes: 'Va en 6/8: cuenta 1-2-3-4-5-6 con un rasgueo abajo en el 1 y en el 4 para empezar. El practicador va en 4/4: úsalo solo para los cambios.',
    sections: [
      { name: 'Estrofa', chords: ['G', 'Em', 'C', 'D'], progression: 'perfect-estrofa', verified: false },
      { name: 'Coro', chords: ['Em', 'C', 'G', 'D'], progression: 'perfect-coro', verified: false },
    ],
  },
  {
    slug: 'just-the-way-you-are', title: 'Just the Way You Are', artist: 'Bruno Mars', level: 3, capo: 3,
    notes: 'Los mismos cuatro acordes toda la canción. Original en Fa: con capo 3 se toca con formas de Re.',
    sections: [{ name: 'Toda la canción', chords: ['D', 'Bm', 'G', 'D'], progression: 'just-the-way', verified: false }],
  },
  {
    slug: 'little-things', title: 'Little Things', artist: 'One Direction', level: 3, capo: 5,
    chartUrl: 'https://www.guitartabs.cc/tabs/o/one_direction/little_things_crd_ver_2.html',
    notes: 'Escrita por Ed Sheeran. Suena bien con arpegio en las estrofas y rasgueo suave en el coro.',
    sections: [
      { name: 'Estrofa', chords: ['D', 'G', 'Bm', 'A'], progression: 'little-things-estrofa', verified: false },
      { name: 'Coro', chords: ['Em', 'G', 'Bm', 'A'], progression: 'little-things-coro', verified: false },
    ],
  },
  {
    slug: 'enamorados', title: 'Enamorados', artist: 'Tercer Cielo', level: 3, capo: 2,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/enamorados',
    notes: 'Original en Mi (E–C#m–A–B). Con capo 2 se toca con formas de Re.',
    sections: [
      { name: 'Estrofa', chords: ['D', 'Bm', 'G', 'A'], progression: 'enamorados-estrofa', verified: false },
      { name: 'Coro', chords: ['D', 'G', 'D', 'A'], progression: 'enamorados-coro', verified: false },
    ],
  },
  {
    slug: 'amor-real', title: 'Amor real', artist: 'Tercer Cielo', level: 3, capo: 2,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/amor_real',
    notes: 'Original en F#m (F#m–C#m–Bm–C#m). Con capo 2 se toca con formas de Mi menor.',
    sections: [
      { name: 'Intro y estrofa', chords: ['Em', 'Bm', 'Am', 'Bm'], progression: 'amor-real-estrofa', verified: false },
      { name: 'Coro', chords: ['C', 'G', 'Am', 'Em', 'D', 'Am', 'D'], progression: 'amor-real-coro', verified: false },
    ],
  },
]

export const PROGRESSIONS: readonly Progression[] = [
  { id: 'mi-ultimo-dia-estrofa', label: 'Mi último día · estrofa', chords: ['D', 'Bm', 'G', 'G'] },
  { id: 'yo-te-extranare-estrofa', label: 'Yo te extrañaré · estrofa', chords: ['D', 'F#m', 'G', 'G'] },
  { id: 'mi-ultimo-dia-intro', label: 'Mi último día · intro', chords: ['D', 'G', 'D', 'D'] },
  { id: 'pop-re', label: 'Ejercicio I–V–vi–IV en Re', chords: ['D', 'A', 'Bm', 'G'] },
  { id: 'nivel-2', label: 'Ejercicio nivel 2: G–D–Em–C', chords: ['G', 'D', 'Em', 'C'] },
  { id: 'em-solo', label: 'Solo Em: golpes abajo', chords: ['Em'] },
  { id: 'em-g', label: 'Cambio Em ↔ G', chords: ['Em', 'G'] },
  { id: 'd-a', label: 'Cambio D ↔ A', chords: ['D', 'A'] },
  { id: 'c-am', label: 'Cambio C ↔ Am', chords: ['C', 'Am'] },
  { id: 'g-d', label: 'Cambio G ↔ D', chords: ['G', 'D'] },
  { id: 'cumpleanos-1', label: 'Cumpleaños feliz · frases 1 y 2', chords: ['G', 'D', 'D', 'G'] },
  { id: 'cumpleanos-2', label: 'Cumpleaños feliz · frases 3 y 4', chords: ['G', 'C', 'G', 'D', 'G'] },
  { id: 'perfect-estrofa', label: 'Perfect · estrofa (capo 1)', chords: ['G', 'Em', 'C', 'D'] },
  { id: 'perfect-coro', label: 'Perfect · coro (capo 1)', chords: ['Em', 'C', 'G', 'D'] },
  { id: 'just-the-way', label: 'Just the Way You Are (capo 3)', chords: ['D', 'Bm', 'G', 'D'] },
  { id: 'little-things-estrofa', label: 'Little Things · estrofa (capo 5)', chords: ['D', 'G', 'Bm', 'A'] },
  { id: 'little-things-coro', label: 'Little Things · coro (capo 5)', chords: ['Em', 'G', 'Bm', 'A'] },
  { id: 'enamorados-estrofa', label: 'Enamorados · estrofa (capo 2)', chords: ['D', 'Bm', 'G', 'A'] },
  { id: 'enamorados-coro', label: 'Enamorados · coro (capo 2)', chords: ['D', 'G', 'D', 'A'] },
  { id: 'amor-real-estrofa', label: 'Amor real · estrofa (capo 2)', chords: ['Em', 'Bm', 'Am', 'Bm'] },
  { id: 'amor-real-coro', label: 'Amor real · coro (capo 2)', chords: ['C', 'G', 'Am', 'Em', 'D', 'Am', 'D'] },
]

export const findProgression = (id: string) => PROGRESSIONS.find((p) => p.id === id)
export const findSong = (slug: string) => SONGS.find((s) => s.slug === slug)
