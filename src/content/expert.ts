import type { ToolRoute } from './tutorials'

export type ExpertMonth = {
  month: number
  title: string
  /** Lo que sabes hacer al terminar el mes. */
  goal: string
  /** Metas medibles que el alumno marca. */
  skills: readonly string[]
  tutorials: readonly string[]
  tools: readonly { to: ToolRoute | '/leer'; label: string }[]
}

/**
 * De cero a guitarrista avanzado en 12 meses, con 30 minutos al día y 5 días a la semana.
 * Cada mes se apoya en el anterior; no avances si no cumpliste las metas.
 */
export const EXPERT_PLAN: readonly ExpertMonth[] = [
  {
    month: 1, title: 'Acordes abiertos y tus primeras canciones',
    goal: 'Tocar 3 canciones completas con acordes abiertos y capo.',
    skills: ['Termino el plan de 2 semanas', 'Cambio G ↔ D 30 veces en un minuto', 'Toco el patrón balada a 80 sin parar', 'Leo cualquier cifrado en el lector y elijo el capo'],
    tutorials: ['postura-y-pua', 'afinar-de-oido', 'rasgueos-esenciales', 'cambios-limpios', 'dedos-independientes'],
    tools: [{ to: '/plan', label: 'Plan de 2 semanas' }, { to: '/leer', label: 'Lector' }],
  },
  {
    month: 2, title: 'Ritmo de verdad',
    goal: 'Acompañar cualquier canción pop o balada con el ritmo correcto.',
    skills: ['Toco pop, balada, vals y 6/8 con metrónomo', 'Hago el apagado (chasquido) sin perder el pulso', 'Cambios de acorde a 100 bpm', '6 canciones completas en mi cancionero'],
    tutorials: ['apagado-y-seis-ocho'],
    tools: [{ to: '/metronomo', label: 'Metrónomo' }, { to: '/canciones', label: 'Canciones paso a paso' }],
  },
  {
    month: 3, title: 'Arpegios y acordes con color',
    goal: 'Tocar una canción completa en arpegio y sonar “profesional” con sus, add9 y séptimas.',
    skills: ['Arpegio p-i-m-a sin mirar la mano derecha', 'Pinza a 80', 'Blues de 12 compases en La con A7–D7–E7', 'G–Cadd9–Dsus4–Em7 con dedos fijos'],
    tutorials: ['arpegios-fingerstyle', 'septimas-y-color'],
    tools: [{ to: '/acordes', label: 'Biblioteca de acordes' }],
  },
  {
    month: 4, title: 'La cejilla y el mástil',
    goal: 'Tocar F, Bm y B con cejilla y encontrar cualquier nota en las cuerdas 6 y 5.',
    skills: ['F completo suena en las 6 cuerdas', 'Bm y B con cejilla en una canción real', 'Racha de 30 en el entrenador (cuerdas 6 y 5)', 'Toco cualquier acorde con cejilla moviendo la forma'],
    tutorials: ['cejilla', 'notas-del-mastil'],
    tools: [{ to: '/entrenador', label: 'Entrenador de notas' }],
  },
  {
    month: 5, title: 'Leer música de guitarra',
    goal: 'Leer cualquier tablatura y cifrado sin ayuda.',
    skills: ['Leo y toco la tab de una intro de canción a la primera', 'Cambio el tono de una canción para mi voz con el lector', '15 canciones en mi cancionero', 'Saco de oído una progresión I–V–vi–IV'],
    tutorials: ['leer-tablaturas', 'armonia-practica'],
    tools: [{ to: '/leer', label: 'Lector de canciones y tabs' }],
  },
  {
    month: 6, title: 'Tu primer solo',
    goal: 'Tocar un solo sencillo completo e improvisar 1 minuto sobre una base.',
    skills: ['Pentatónica de La menor arriba y abajo a 100', 'Hammer-on, pull-off, slide y bend afinados', 'Toco completo el solo de una canción que me guste', 'Improviso sobre Am–G–F terminando en La'],
    tutorials: ['pentatonica-y-solos', 'tecnicas-de-solo'],
    tools: [{ to: '/leer', label: 'Lector de tabs' }],
  },
  {
    month: 7, title: 'Rock y power chords',
    goal: 'Tocar riffs con power chords y palm mute con energía y precisión.',
    skills: ['Power chords en las cuerdas 6 y 5 en cualquier nota', 'Palm mute a 120 en corcheas', 'Cambios de power chord sin cortar el ritmo', 'Semicorcheas a 70'],
    tutorials: ['power-chords'],
    tools: [{ to: '/metronomo', label: 'Metrónomo' }],
  },
  {
    month: 8, title: 'Fingerstyle',
    goal: 'Tocar una canción completa en fingerstyle, con bajo alterno.',
    skills: ['Travis picking sobre C–Am–G–C a 80', 'Bolero con bajos en 1 y 3', 'Arreglo propio en arpegio de una canción romántica', 'Toco y canto a la vez en arpegio'],
    tutorials: ['travis-picking'],
    tools: [{ to: '/canciones', label: 'Canciones' }],
  },
  {
    month: 9, title: 'Improvisación y blues',
    goal: 'Improvisar con intención sobre un blues de 12 compases.',
    skills: ['Pentatónica en las posiciones 1 y 2 (traste 5 y 8)', 'Frases de pregunta y respuesta', 'Blues a 110 con séptimas y apagado', 'Grabo una improvisación de 2 minutos y la escucho'],
    tutorials: ['pentatonica-y-solos', 'septimas-y-color'],
    tools: [{ to: '/metronomo', label: 'Metrónomo' }],
  },
  {
    month: 10, title: 'Todo el mástil',
    goal: 'Tocar cada acorde en dos lugares del mástil (formas de E y de A).',
    skills: ['Mayores, menores y séptimas con forma de E en cualquier traste', 'Lo mismo con forma de A', 'Entrenador en todas las cuerdas con racha de 20', 'Toco una canción solo con cejillas'],
    tutorials: ['cejilla', 'notas-del-mastil'],
    tools: [{ to: '/entrenador', label: 'Entrenador (todas las cuerdas)' }, { to: '/acordes', label: 'Acordes' }],
  },
  {
    month: 11, title: 'Repertorio y voz',
    goal: 'Tocar y cantar 10 canciones de memoria.',
    skills: ['10 canciones de memoria, de principio a fin', 'Cada una en el tono de mi voz (capo o transporte)', 'Dinámica: suave en estrofas, fuerte en coros', 'Me grabo en video una vez por semana'],
    tutorials: ['armonia-practica', 'rutina-pro'],
    tools: [{ to: '/leer', label: 'Cancionero (lector)' }],
  },
  {
    month: 12, title: 'Concierto',
    goal: 'Dar un concierto de 5 canciones y un solo para tu gente.',
    skills: ['Repertorio de 5 canciones con una intro o solo', 'Toco sin detenerme aunque me equivoque', 'Toco con otra persona (voz u otro instrumento)', 'Sigo la rutina pro de 30 minutos 5 días a la semana'],
    tutorials: ['rutina-pro'],
    tools: [{ to: '/metronomo', label: 'Metrónomo' }, { to: '/leer', label: 'Cancionero' }],
  },
]

export const skillId = (month: number, k: number) => `m${month}-${k}`
