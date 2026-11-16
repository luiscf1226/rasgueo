import type { Progression, Song } from './types'

// Acordes según los cifrados de la comunidad (LaCuerda y otros). Sin letras (issue #21), salvo dominio público.
// `verified: false` hasta comprobarlos con la grabación oficial (issue #20).
// Las canciones con capo usan formas abiertas: así se tocan con los 9 acordes de la guitarra virtual.
export const SONGS: readonly Song[] = [
  {
    slug: 'mi-ultimo-dia', title: 'Mi último día', artist: 'Tercer Cielo', level: 4, meter: 4,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/mi_ultimo_dia',
    sections: [
      { name: 'Intro', chords: ['D', 'G', 'D', 'D'], verified: false },
      { name: 'Estrofa', chords: ['D', 'Bm', 'G', 'A', 'D'], verified: false },
      { name: 'Puente', chords: ['G', 'A', 'D', 'D'], verified: false },
      { name: 'Final', chords: ['D', 'A', 'Bm', 'G', 'A', 'D'], verified: false },
    ],
    form: ['Intro', 'Estrofa', 'Estrofa', 'Puente', 'Estrofa', 'Final'],
  },
  {
    slug: 'yo-te-extranare', title: 'Yo te extrañaré', artist: 'Tercer Cielo', level: 6, meter: 4,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/yo_te_extraniare',
    notes: 'El cifrado público solo trae intro, estrofa e intermedio; el coro se agrega al verificarlo con la grabación.',
    sections: [
      { name: 'Intro', chords: ['D', 'F#m', 'G', 'D'], verified: false },
      { name: 'Estrofa', chords: ['D', 'F#m', 'G', 'D'], repeat: 2, verified: false },
      { name: 'Intermedio', chords: ['D', 'F#m', 'G', 'D'], verified: false },
      { name: 'Final', chords: ['D'], verified: false },
    ],
    form: ['Intro', 'Estrofa', 'Intermedio', 'Estrofa', 'Final'],
  },
  {
    slug: 'cumpleanos-feliz', title: 'Cumpleaños feliz', artist: 'Tradicional', level: 1, meter: 3,
    notes: 'Va en 3/4: cuenta 1-2-3 y da un rasgueo abajo por tiempo. En la frase 3 di el nombre de quien cumple años.',
    sections: [
      { name: 'Frase 1', chords: ['G', 'D'], lyric: 'Cumpleaños feliz', verified: true },
      { name: 'Frase 2', chords: ['D', 'G'], lyric: 'te deseamos a ti', verified: true },
      { name: 'Frase 3', chords: ['G', 'C'], lyric: 'cumpleaños, querido (nombre)', verified: true },
      { name: 'Frase 4', chords: ['G', 'D', 'G'], lyric: 'que los cumplas feliz', verified: true },
    ],
  },
  {
    slug: 'perfect', title: 'Perfect', artist: 'Ed Sheeran', level: 2, capo: 1, meter: 6,
    chartUrl: 'https://tabs.ultimate-guitar.com/tab/ed-sheeran/perfect-chords-1956589',
    notes: 'Va en 6/8: cuenta 1-2-3-4-5-6 con un rasgueo abajo en el 1 y en el 4. Intro y estrofas suaves; el coro, más fuerte.',
    sections: [
      { name: 'Intro', chords: ['G', 'Em', 'C', 'D'], verified: false },
      { name: 'Estrofa', chords: ['G', 'Em', 'C', 'D'], repeat: 2, verified: false },
      { name: 'Pre-coro', chords: ['Em', 'C', 'G', 'D'], verified: false },
      { name: 'Coro', chords: ['Em', 'C', 'G', 'D'], repeat: 2, verified: false },
      { name: 'Interludio', chords: ['G', 'Em', 'C', 'D'], verified: false },
      { name: 'Final', chords: ['G'], verified: false },
    ],
    form: ['Intro', 'Estrofa', 'Pre-coro', 'Coro', 'Estrofa', 'Pre-coro', 'Coro', 'Interludio', 'Coro', 'Final'],
  },
  {
    slug: 'just-the-way-you-are', title: 'Just the Way You Are', artist: 'Bruno Mars', level: 3, capo: 3, meter: 4,
    notes: 'Los mismos cuatro acordes toda la canción. Original en Fa: con capo 3 se toca con formas de Re.',
    sections: [
      { name: 'Intro', chords: ['D', 'Bm', 'G', 'D'], verified: false },
      { name: 'Estrofa', chords: ['D', 'Bm', 'G', 'D'], repeat: 4, verified: false },
      { name: 'Coro', chords: ['D', 'Bm', 'G', 'D'], repeat: 2, verified: false },
      { name: 'Puente', chords: ['D', 'Bm', 'G', 'D'], repeat: 2, verified: false },
      { name: 'Final', chords: ['D'], verified: false },
    ],
    form: ['Intro', 'Estrofa', 'Coro', 'Estrofa', 'Coro', 'Puente', 'Coro', 'Final'],
  },
  {
    slug: 'little-things', title: 'Little Things', artist: 'One Direction', level: 3, capo: 5, meter: 4,
    chartUrl: 'https://www.guitartabs.cc/tabs/o/one_direction/little_things_crd_ver_2.html',
    notes: 'Escrita por Ed Sheeran. Suena bien con arpegio en las estrofas y rasgueo suave en el coro.',
    sections: [
      { name: 'Intro', chords: ['D', 'G', 'Bm', 'A', 'G', 'A', 'D'], verified: false },
      { name: 'Estrofa', chords: ['D', 'G', 'Bm', 'A', 'G', 'A', 'D'], repeat: 2, verified: false },
      { name: 'Coro', chords: ['Em', 'G', 'Bm', 'A', 'G', 'G', 'Bm', 'A', 'G', 'D'], verified: false },
      { name: 'Puente', chords: ['Em', 'G', 'D', 'A', 'Em', 'G', 'Bm', 'A', 'Em', 'G', 'D', 'A', 'Em', 'G', 'D', 'A'], verified: false },
      { name: 'Final', chords: ['D'], verified: false },
    ],
    form: ['Intro', 'Estrofa', 'Coro', 'Estrofa', 'Coro', 'Estrofa', 'Coro', 'Puente', 'Coro', 'Coro', 'Final'],
  },
  {
    slug: 'enamorados', title: 'Enamorados', artist: 'Tercer Cielo', level: 3, capo: 2, meter: 4,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/enamorados',
    notes: 'Original en Mi (E–C#m–A–B). Con capo 2 se toca con formas de Re.',
    sections: [
      { name: 'Intro', chords: ['D', 'Bm', 'G', 'A'], verified: false },
      { name: 'Estrofa', chords: ['D', 'Bm', 'G', 'A'], repeat: 2, verified: false },
      { name: 'Pre-coro', chords: ['D', 'Bm', 'G', 'A'], verified: false },
      { name: 'Coro', chords: ['D', 'G', 'D', 'A'], repeat: 2, verified: false },
      { name: 'Final', chords: ['D'], verified: false },
    ],
    form: ['Intro', 'Estrofa', 'Pre-coro', 'Coro', 'Estrofa', 'Pre-coro', 'Coro', 'Coro', 'Final'],
  },
  {
    slug: 'amor-real', title: 'Amor real', artist: 'Tercer Cielo', level: 3, capo: 2, meter: 4,
    chartUrl: 'https://acordes.lacuerda.net/tercer_cielo/amor_real',
    notes: 'Original en F#m (F#m–C#m–Bm–C#m). Con capo 2 se toca con formas de Mi menor.',
    sections: [
      { name: 'Intro', chords: ['Em', 'Bm', 'Am', 'Bm'], repeat: 2, verified: false },
      { name: 'Estrofa', chords: ['Em', 'Bm', 'Am', 'Bm'], repeat: 2, verified: false },
      { name: 'Coro', chords: ['C', 'G', 'Am', 'Em', 'D', 'Am', 'D'], verified: false },
      { name: 'Estrofa 2', chords: ['Em', 'D', 'Am', 'D'], repeat: 2, verified: false },
      { name: 'Puente', chords: ['Em', 'D', 'Am', 'D'], verified: false },
      { name: 'Final', chords: ['Em'], verified: false },
    ],
    form: ['Intro', 'Estrofa', 'Coro', 'Estrofa 2', 'Coro', 'Puente', 'Coro', 'Final'],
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
