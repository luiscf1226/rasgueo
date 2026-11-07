/**
 * Golpe de un tiempo del patrón:
 * - 'D' / 'U': rasgueo abajo / arriba
 * - 'X': apagado (chasquido con la mano derecha)
 * - lista de cuerdas: punteo (fingerstyle). 'B' = bajo del acorde, 'B2' = bajo alterno; 1 a 6 = número de cuerda.
 */
export type PickString = 'B' | 'B2' | 1 | 2 | 3 | 4 | 5 | 6
export type Hit = 'D' | 'U' | 'X' | readonly PickString[] | null

export type Rhythm = {
  id: string
  name: string
  /** Estilos donde se usa. */
  styles: string
  /** Etiqueta de cada golpe, para contar en voz alta. */
  counts: readonly string[]
  hits: readonly Hit[]
  /** Golpes por pulso del metrónomo (2 = corcheas en 4/4). */
  perBeat: number
  level: 'principiante' | 'intermedio' | 'avanzado'
  tip: string
}

const E8 = ['1', 'y', '2', 'y', '3', 'y', '4', 'y'] as const
const S16 = ['1', 'e', 'y', 'a', '2', 'e', 'y', 'a', '3', 'e', 'y', 'a', '4', 'e', 'y', 'a'] as const

export const RHYTHMS: readonly Rhythm[] = [
  { id: 'negras', name: 'Cuatro abajo', styles: 'Primer día, cualquier canción', level: 'principiante', perBeat: 1, counts: ['1', '2', '3', '4'], hits: ['D', 'D', 'D', 'D'], tip: 'Un rasgueo abajo por tiempo. Que todos suenen igual de fuerte.' },
  { id: 'balada', name: 'Balada', styles: 'Baladas, alabanza, pop lento', level: 'principiante', perBeat: 2, counts: E8, hits: ['D', null, 'D', 'U', null, 'U', 'D', 'U'], tip: 'La mano nunca se detiene: sube y baja siempre, y solo toca en los golpes marcados.' },
  { id: 'pop', name: 'Pop', styles: 'Pop, rock suave, Ed Sheeran', level: 'principiante', perBeat: 2, counts: E8, hits: ['D', null, 'D', 'U', 'D', 'U', 'D', 'U'], tip: 'Acentúa los tiempos 2 y 4, donde iría la caja de la batería.' },
  { id: 'vals', name: 'Vals / ranchera 3/4', styles: 'Cumpleaños feliz, rancheras, valses', level: 'principiante', perBeat: 1, counts: ['1', '2', '3'], hits: [['B'], 'D', 'D'], tip: 'Bajo en el 1 y dos rasgueos cortos: bum, cha, cha.' },
  { id: 'seis-ocho', name: '6/8', styles: 'Perfect, baladas románticas', level: 'intermedio', perBeat: 1, counts: ['1', '2', '3', '4', '5', '6'], hits: ['D', null, 'U', 'D', 'U', 'U'], tip: 'Cuenta 1 a 6 con acento en el 1 y en el 4: se siente como un balanceo.' },
  { id: 'apagado', name: 'Pop con apagado', styles: 'Pop latino, reggaetón acústico, rock', level: 'intermedio', perBeat: 2, counts: E8, hits: ['D', null, 'X', 'U', null, 'U', 'X', 'U'], tip: 'En el 2 y el 4 apoya la palma sobre las cuerdas al bajar: suena como una caja.' },
  { id: 'bolero', name: 'Bolero', styles: 'Boleros, baladas latinas', level: 'avanzado', perBeat: 2, counts: E8, hits: [['B'], 'U', 'D', 'U', ['B2'], 'U', 'D', 'U'], tip: 'El pulgar toca el bajo en el 1 y en el 3; los demás dedos rasguean suave.' },
  { id: 'semicorcheas', name: 'Semicorcheas', styles: 'Pop rápido, funk', level: 'avanzado', perBeat: 4, counts: S16, hits: ['D', null, 'D', 'U', null, 'U', 'D', 'U', 'D', null, 'D', 'U', null, 'U', 'D', 'U'], tip: 'Cuenta 1-e-y-a. Empieza a 50 bpm: es el doble de rápido de lo que parece.' },
  { id: 'arpegio-basico', name: 'Arpegio p-i-m-a', styles: 'Introducciones, partes suaves', level: 'intermedio', perBeat: 2, counts: E8, hits: [['B'], [3], [2], [1], [2], [3], [2], [1]], tip: 'Pulgar (p) en el bajo; índice (i), medio (m) y anular (a) en las cuerdas 3, 2 y 1.' },
  { id: 'travis', name: 'Travis (bajo alterno)', styles: 'Folk, country, fingerstyle', level: 'avanzado', perBeat: 2, counts: E8, hits: [['B'], [2], ['B2'], [1], ['B'], [2], ['B2'], [1]], tip: 'El pulgar alterna dos bajos como un reloj; los dedos responden entre medio. Primero el pulgar solo.' },
  { id: 'pinza', name: 'Pinza', styles: 'Fingerstyle, baladas acústicas', level: 'intermedio', perBeat: 2, counts: E8, hits: [['B', 1], [3], [2], [3], ['B2', 1], [3], [2], [3]], tip: 'Pulgar y anular tocan a la vez en el 1 y el 3, como una pinza.' },
]

export const findRhythm = (id: string) => RHYTHMS.find((r) => r.id === id)

/**
 * Índice de cuerda (0 = 6.ª) para un punteo sobre un acorde. El bajo alterno va a la 4.ª
 * si el bajo está en la 6.ª (como en G o Em), y si no a la cuerda de al lado (C → 4.ª, D → 3.ª).
 */
export function pickString(frets: readonly number[], s: PickString): number | undefined {
  const sounding = frets.flatMap((f, i) => (f >= 0 ? [i] : []))
  const bass = sounding[0]
  if (s === 'B' || bass === undefined) return bass
  if (s === 'B2') {
    const alt = bass + (bass === 0 ? 2 : 1)
    return sounding.includes(alt) ? alt : sounding[1]
  }
  return 6 - s
}
