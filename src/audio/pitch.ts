/** MIDI de las cuerdas al aire en afinación estándar, de la 6.ª (E2) a la 1.ª (E4). */
export const OPEN_MIDI = [40, 45, 50, 55, 59, 64] as const

const NAMES_ES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'] as const
const LETTERS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const

export const midiToFreq = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

/** `stringIndex` 0 = 6.ª cuerda (Mi grave). */
export const noteMidi = (stringIndex: number, fret: number, capo = 0) => {
  const open = OPEN_MIDI[stringIndex]
  if (open === undefined) throw new RangeError(`Cuerda inválida: ${stringIndex}`)
  return open + capo + fret
}

export const noteName = (midi: number) => {
  const pc = ((midi % 12) + 12) % 12
  return { spanish: NAMES_ES[pc]!, letter: `${LETTERS[pc]}${Math.floor(midi / 12) - 1}` }
}

/**
 * Longitud del bucle de Karplus-Strong. El promedio de dos muestras añade medio
 * periodo de retardo, por eso se resta 0.5 antes de redondear.
 */
export const ksPeriod = (sampleRate: number, freq: number) => Math.max(2, Math.round(sampleRate / freq - 0.5))

/** Frecuencia real que produce un periodo dado (N + 0.5 muestras). */
export const ksFrequency = (sampleRate: number, period: number) => sampleRate / (period + 0.5)

export const cents = (actual: number, target: number) => 1200 * Math.log2(actual / target)
