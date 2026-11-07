import type { ChordId } from './chords'
import type { NotePos, TabNote } from './types'

/** Enlaces internos que puede abrir un tutorial. */
export type ToolRoute = '/afinador' | '/metronomo' | '/entrenador' | '/acordes' | '/canciones' | '/guitarra' | '/plan'

export type Block =
  | { kind: 'h'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'tip'; text: string }
  | { kind: 'list'; items: readonly string[] }
  | { kind: 'chords'; chords: readonly ChordId[] }
  | { kind: 'rhythm'; rhythm?: string; chords: readonly ChordId[] }
  | { kind: 'tab'; title: string; notes: readonly TabNote[]; bpm?: number }
  | { kind: 'notes'; title: string; notes: readonly NotePos[] }
  | { kind: 'table'; head: readonly string[]; rows: readonly (readonly string[])[] }
  | { kind: 'link'; to: ToolRoute; label: string }

export type TutorialLevel = 'principiante' | 'intermedio' | 'avanzado'

export type Tutorial = {
  slug: string
  title: string
  level: TutorialLevel
  minutes: number
  summary: string
  /** Lo que debes poder hacer al terminar. */
  goal: string
  blocks: readonly Block[]
}

export const LEVEL_INFO: Record<TutorialLevel, { title: string; text: string }> = {
  principiante: { title: 'Principiante', text: 'Postura, afinación, rasgueos y cambios limpios. La base para tocar canciones completas.' },
  intermedio: { title: 'Intermedio', text: 'Arpegios, séptimas, cejilla, notas del mástil y tablaturas. Aquí empiezas a sonar como guitarrista.' },
  avanzado: { title: 'Avanzado', text: 'Escalas, solos, técnicas de mano izquierda, fingerstyle y armonía. El camino a pro.' },
}

const n = (s: number, f: number, label?: string, finger?: number, root?: boolean): NotePos => ({ s, f, ...(label && { label }), ...(finger && { finger }), ...(root && { root }) })

const SPIDER: TabNote[] = ([6, 5, 4, 3, 2, 1] as const).flatMap((s) => [1, 2, 3, 4].map((f) => ({ s, f })))

export const TUTORIALS: readonly Tutorial[] = [
  // ------------------------------------------------------------ Principiante
  {
    slug: 'postura-y-pua', title: 'Postura, púa y manos', level: 'principiante', minutes: 8,
    summary: 'Cómo sentarte, sostener la guitarra y la púa, y dónde poner cada dedo para que no duela ni zumbe.',
    goal: 'Sostener la guitarra sin tensión y pisar una nota limpia con cada dedo.',
    blocks: [
      { kind: 'h', text: 'El cuerpo' },
      { kind: 'list', items: ['Siéntate en el borde de la silla, espalda recta.', 'La curva de la guitarra descansa en tu pierna derecha (si eres diestro).', 'El mástil apunta un poco hacia arriba, nunca hacia el piso.', 'El brazo derecho se apoya en el borde del cuerpo, cerca de la boca.'] },
      { kind: 'h', text: 'La mano izquierda' },
      { kind: 'list', items: ['El pulgar va detrás del mástil, a la altura del dedo medio.', 'Pisa con la yema, con el dedo arqueado como si sostuvieras una pelota.', 'Pisa justo detrás del traste (la barra de metal), no encima ni en medio.', 'Solo aprieta lo necesario: si suena limpio, ya es suficiente fuerza.'] },
      { kind: 'h', text: 'La púa' },
      { kind: 'p', text: 'Sostén la púa entre el pulgar y el costado del índice, con solo 2 o 3 mm de punta afuera. Empieza con una púa media (0,60 a 0,73 mm). Si prefieres rasguear con los dedos, usa la uña del índice al bajar y la yema del pulgar al subir.' },
      { kind: 'tip', text: 'Si una cuerda zumba, acerca el dedo al traste. Si suena apagada, arquea más el dedo: lo está tocando otro dedo.' },
      { kind: 'link', to: '/afinador', label: 'Afina antes de empezar' },
    ],
  },
  {
    slug: 'afinar-de-oido', title: 'Afinar de oído', level: 'principiante', minutes: 10,
    summary: 'El método del traste 5: afina sin afinador comparando cada cuerda con la anterior. Entrena el oído desde el día uno.',
    goal: 'Afinar las 6 cuerdas tomando la 6.ª como referencia.',
    blocks: [
      { kind: 'p', text: 'Con la 6.ª cuerda afinada (con el afinador o con otro instrumento), cada cuerda se afina contra la de abajo: la nota del traste 5 de una cuerda es igual a la siguiente cuerda al aire. La única excepción es la 3.ª: para afinar la 2.ª se usa el traste 4.' },
      { kind: 'notes', title: 'Pares que deben sonar igual', notes: [n(0, 5, 'La'), n(1, 0, 'La'), n(1, 5, 'Re'), n(2, 0, 'Re'), n(2, 5, 'Sol'), n(3, 0, 'Sol'), n(3, 4, 'Si', undefined, true), n(4, 0, 'Si'), n(4, 5, 'Mi'), n(5, 0, 'Mi')] },
      { kind: 'list', items: ['Toca el traste 5 de la 6.ª y luego la 5.ª al aire.', 'Si la 5.ª suena más grave, apriétala girando la clavija poco a poco; si suena más aguda, aflójala.', 'Cuando suenan igual, el sonido deja de “ondular”.', 'Repite con cada par. En la 3.ª cuerda usa el traste 4.'] },
      { kind: 'tip', text: 'Afina siempre subiendo hacia la nota: si te pasas, afloja por debajo y vuelve a subir. Así la cuerda no se desafina mientras tocas.' },
      { kind: 'link', to: '/afinador', label: 'Comprueba con el afinador' },
    ],
  },
  {
    slug: 'rasgueos-esenciales', title: 'Los 4 rasgueos esenciales', level: 'principiante', minutes: 15,
    summary: 'Con estos cuatro patrones puedes acompañar la mayoría de las canciones: cuatro abajo, balada, pop y vals.',
    goal: 'Tocar cada patrón cuatro vueltas seguidas sin detener la mano.',
    blocks: [
      { kind: 'p', text: 'La regla de oro: la mano derecha se mueve siempre, abajo en los números y arriba en las “y”. Los patrones solo deciden cuándo tocas las cuerdas y cuándo pasas sin tocarlas.' },
      { kind: 'rhythm', rhythm: 'negras', chords: ['G', 'C', 'D', 'G'] },
      { kind: 'rhythm', rhythm: 'balada', chords: ['G', 'D', 'Em', 'C'] },
      { kind: 'rhythm', rhythm: 'pop', chords: ['C', 'G', 'Am', 'F-facil'] },
      { kind: 'rhythm', rhythm: 'vals', chords: ['G', 'D', 'D', 'G'] },
      { kind: 'tip', text: 'Empieza a 60. Cuando salga cuatro veces seguidas sin parar, sube 5. Nunca subas si todavía te trabas.' },
      { kind: 'link', to: '/metronomo', label: 'Practica con el metrónomo' },
    ],
  },
  {
    slug: 'cambios-limpios', title: 'Cambios de acorde limpios', level: 'principiante', minutes: 12,
    summary: 'El secreto para cambiar rápido: dedos ancla, mover los dedos en bloque y el ejercicio de un minuto.',
    goal: '30 cambios limpios en un minuto entre G y D, y entre C y G.',
    blocks: [
      { kind: 'h', text: 'Tres trucos' },
      { kind: 'list', items: ['Dedo ancla: si un dedo está en el mismo lugar en los dos acordes, no lo levantes (C → Am: el índice y el medio se quedan).', 'Mueve los dedos juntos, como una forma, no uno por uno.', 'Mira el acorde siguiente antes de llegar a él: tu mano llega donde miran tus ojos.'] },
      { kind: 'chords', chords: ['G', 'D', 'C', 'Am', 'Em'] },
      { kind: 'h', text: 'El ejercicio de un minuto' },
      { kind: 'p', text: 'Pon un cronómetro de 60 segundos y cambia entre dos acordes tantas veces como puedas, rasgueando una vez en cada uno. Anota cuántos lograste y repite mañana. En una semana el número se duplica.' },
      { kind: 'rhythm', rhythm: 'negras', chords: ['G', 'D', 'G', 'D'] },
      { kind: 'rhythm', rhythm: 'negras', chords: ['C', 'Am', 'C', 'Am'] },
    ],
  },
  {
    slug: 'dedos-independientes', title: 'Dedos fuertes e independientes', level: 'principiante', minutes: 10,
    summary: 'El ejercicio de la araña (1-2-3-4) calienta, da fuerza y enseña a usar el meñique.',
    goal: 'Tocar la araña completa a 80 sin que suenen notas apagadas.',
    blocks: [
      { kind: 'p', text: 'Un dedo por traste: índice en el 1, medio en el 2, anular en el 3 y meñique en el 4. Sube de la 6.ª cuerda a la 1.ª sin mover la mano.' },
      { kind: 'tab', title: 'La araña 1-2-3-4', notes: SPIDER, bpm: 70 },
      { kind: 'tip', text: 'Deja cada dedo pisado hasta que necesites el siguiente. Si el meñique no llega, empieza en el traste 5 (los trastes son más cortos) y baja poco a poco.' },
    ],
  },

  // ------------------------------------------------------------ Intermedio
  {
    slug: 'arpegios-fingerstyle', title: 'Arpegios y fingerstyle', level: 'intermedio', minutes: 15,
    summary: 'Tocar las notas del acorde una por una con los dedos: el sonido de las introducciones y las partes suaves.',
    goal: 'Arpegio p-i-m-a sobre C–Am–F–G sin mirar la mano derecha.',
    blocks: [
      { kind: 'p', text: 'Cada dedo de la mano derecha tiene su cuerda: pulgar (p) para el bajo (6.ª, 5.ª o 4.ª), índice (i) en la 3.ª, medio (m) en la 2.ª y anular (a) en la 1.ª.' },
      { kind: 'rhythm', rhythm: 'arpegio-basico', chords: ['C', 'Am', 'F-facil', 'G'] },
      { kind: 'rhythm', rhythm: 'pinza', chords: ['G', 'Em', 'C', 'D'] },
      { kind: 'tip', text: 'El pulgar busca el bajo del acorde: la cuerda más grave que suena. En C es la 5.ª, en D la 4.ª, en G y Em la 6.ª.' },
    ],
  },
  {
    slug: 'septimas-y-color', title: 'Séptimas, sus y acordes con color', level: 'intermedio', minutes: 12,
    summary: 'Pequeños cambios en acordes que ya sabes hacen que suenes mucho más profesional.',
    goal: 'Tocar un blues en La con A7–D7–E7 y una progresión pop con Cadd9 y Dsus4.',
    blocks: [
      { kind: 'h', text: 'Séptimas: el sonido del blues' },
      { kind: 'chords', chords: ['A7', 'D7', 'E7', 'G7', 'C7', 'B7'] },
      { kind: 'p', text: 'Un blues de 12 compases en La: A7 cuatro compases, D7 dos, A7 dos, E7 uno, D7 uno, A7 dos.' },
      { kind: 'rhythm', rhythm: 'pop', chords: ['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'] },
      { kind: 'h', text: 'Color: sus, add9 y maj7' },
      { kind: 'chords', chords: ['Cadd9', 'Dsus4', 'Dsus2', 'Asus2', 'Asus4', 'Cmaj7', 'Em7', 'Am7'] },
      { kind: 'p', text: 'Truco pop: toca G–Cadd9–Dsus4–Em7 dejando los dedos 3 y 4 fijos en la 2.ª y 1.ª cuerda, traste 3. Solo se mueven los dedos de los bajos.' },
      { kind: 'rhythm', rhythm: 'pop', chords: ['G', 'Cadd9', 'Dsus4', 'Em7'] },
    ],
  },
  {
    slug: 'cejilla', title: 'La cejilla sin dolor', level: 'intermedio', minutes: 15,
    summary: 'De F fácil a F completo y Bm con cejilla, paso a paso. La puerta a tocar en cualquier tonalidad.',
    goal: 'F y Bm con cejilla sonando en todas sus cuerdas.',
    blocks: [
      { kind: 'list', items: ['Empieza con F fácil: el índice pisa solo las cuerdas 1 y 2.', 'Coloca el índice recto y un poco de lado, con la parte dura (cerca del pulgar) sobre las cuerdas.', 'El codo cerca del cuerpo: la fuerza viene del brazo que jala hacia atrás, no de apretar con el pulgar.', 'Comprueba cuerda por cuerda y mueve el índice un milímetro hasta que todas suenen.'] },
      { kind: 'chords', chords: ['F-facil', 'F', 'Bm-cejilla', 'B', 'Bb', 'F#m-cejilla', 'Gm', 'C#m'] },
      { kind: 'rhythm', rhythm: 'balada', chords: ['C', 'F-facil', 'G', 'C'] },
      { kind: 'rhythm', rhythm: 'balada', chords: ['D', 'Bm-cejilla', 'G', 'A'] },
      { kind: 'tip', text: 'Practica la cejilla 5 minutos al día, no 30 de golpe. La mano necesita semanas para acostumbrarse; mientras tanto usa F fácil y Bm fácil en las canciones.' },
    ],
  },
  {
    slug: 'notas-del-mastil', title: 'Las notas del mástil', level: 'intermedio', minutes: 12,
    summary: 'Aprende las notas de las cuerdas 6 y 5: con ellas encuentras cualquier acorde con cejilla y cualquier power chord.',
    goal: 'Nombrar en menos de 3 segundos cualquier nota de las cuerdas 6 y 5 hasta el traste 12.',
    blocks: [
      { kind: 'p', text: 'Las notas naturales son Do Re Mi Fa Sol La Si. Entre casi todas hay un traste vacío (un sostenido), excepto entre Mi–Fa y Si–Do, que están pegadas. En el traste 12 las notas se repiten.' },
      { kind: 'notes', title: 'Cuerda 6 (Mi grave)', notes: [n(0, 0, 'Mi'), n(0, 1, 'Fa'), n(0, 3, 'Sol'), n(0, 5, 'La'), n(0, 7, 'Si'), n(0, 8, 'Do'), n(0, 10, 'Re'), n(0, 12, 'Mi')] },
      { kind: 'notes', title: 'Cuerda 5 (La)', notes: [n(1, 0, 'La'), n(1, 2, 'Si'), n(1, 3, 'Do'), n(1, 5, 'Re'), n(1, 7, 'Mi'), n(1, 8, 'Fa'), n(1, 10, 'Sol'), n(1, 12, 'La')] },
      { kind: 'tip', text: 'Usa los puntos del mástil como mapa: en la 6.ª cuerda, traste 3 = Sol, 5 = La, 7 = Si, 12 = Mi.' },
      { kind: 'link', to: '/entrenador', label: 'Juega al entrenador de notas' },
    ],
  },
  {
    slug: 'leer-tablaturas', title: 'Leer tablaturas', level: 'intermedio', minutes: 8,
    summary: 'La tablatura es la forma más rápida de leer música para guitarra: cada línea es una cuerda y cada número un traste.',
    goal: 'Leer y tocar la escala de Do en primera posición desde la tab.',
    blocks: [
      { kind: 'list', items: ['Seis líneas: la de arriba es la 1.ª cuerda (Mi aguda), la de abajo la 6.ª (Mi grave).', 'El número es el traste; 0 es la cuerda al aire.', 'Se lee de izquierda a derecha. Números uno encima de otro se tocan a la vez.', 'Letras entre números: h = hammer-on, p = pull-off, / = slide, b = bend.'] },
      { kind: 'tab', title: 'Escala de Do mayor (primera posición)', notes: [{ s: 5, f: 3 }, { s: 4, f: 0 }, { s: 4, f: 2 }, { s: 4, f: 3 }, { s: 3, f: 0 }, { s: 3, f: 2 }, { s: 2, f: 0 }, { s: 2, f: 1 }], bpm: 70 },
      { kind: 'notes', title: 'La misma escala en el mástil', notes: [n(1, 3, 'Do', 3, true), n(2, 0, 'Re'), n(2, 2, 'Mi', 2), n(2, 3, 'Fa', 3), n(3, 0, 'Sol'), n(3, 2, 'La', 2), n(4, 0, 'Si'), n(4, 1, 'Do', 1, true)] },
      { kind: 'tab', title: 'Ejercicio: escala de bajada', notes: [{ s: 2, f: 1 }, { s: 2, f: 0 }, { s: 3, f: 2 }, { s: 3, f: 0 }, { s: 4, f: 3 }, { s: 4, f: 2 }, { s: 4, f: 0 }, { s: 5, f: 3 }], bpm: 70 },
    ],
  },
  {
    slug: 'apagado-y-seis-ocho', title: 'Apagado y 6/8: ritmos con groove', level: 'intermedio', minutes: 12,
    summary: 'El chasquido de la mano derecha suena como una batería; el 6/8 es el balanceo de las baladas románticas.',
    goal: 'Mantener el patrón con apagado y el de 6/8 a 80 sin perder el pulso.',
    blocks: [
      { kind: 'p', text: 'Para el apagado, al bajar deja caer la palma (el borde de la mano) sobre las cuerdas mientras la púa las golpea. Las cuerdas no suenan: solo queda el golpe seco.' },
      { kind: 'rhythm', rhythm: 'apagado', chords: ['Am', 'F-facil', 'C', 'G'] },
      { kind: 'p', text: 'En 6/8 se cuentan seis corcheas con dos apoyos: 1 y 4.' },
      { kind: 'rhythm', rhythm: 'seis-ocho', chords: ['G', 'Em', 'C', 'D'] },
      { kind: 'link', to: '/canciones', label: 'Prueba el 6/8 con Perfect' },
    ],
  },

  // ------------------------------------------------------------ Avanzado
  {
    slug: 'pentatonica-y-solos', title: 'Pentatónica menor: tu primer solo', level: 'avanzado', minutes: 20,
    summary: 'La escala de cinco notas con la que se improvisan casi todos los solos de rock, blues y pop.',
    goal: 'Tocar la pentatónica de La menor subiendo y bajando a 100, e improvisar sobre Am–G–F.',
    blocks: [
      { kind: 'p', text: 'Posición 1 de La menor, desde el traste 5. Un dedo por traste: índice en el 5, anular en el 7, meñique en el 8. Las notas con borde blanco son La, la nota “casa”: los solos suenan resueltos cuando terminan ahí.' },
      { kind: 'notes', title: 'Pentatónica de La menor, posición 1', notes: [n(0, 5, 'La', 1, true), n(0, 8, 'Do', 4), n(1, 5, 'Re', 1), n(1, 7, 'Mi', 3), n(2, 5, 'Sol', 1), n(2, 7, 'La', 3, true), n(3, 5, 'Do', 1), n(3, 7, 'Re', 3), n(4, 5, 'Mi', 1), n(4, 8, 'Sol', 4), n(5, 5, 'La', 1, true), n(5, 8, 'Do', 4)] },
      { kind: 'tab', title: 'Frase de ejemplo (termina en La)', notes: [{ s: 3, f: 5 }, { s: 3, f: 7, tech: 'h' }, { s: 2, f: 5 }, { s: 2, f: 8 }, { s: 1, f: 5 }, { s: 2, f: 8 }, { s: 2, f: 5 }, { s: 3, f: 7 }, { s: 3, f: 5 }, { s: 4, f: 7 }, { s: 4, f: 5 }, { s: 5, f: 7 }, { s: 6, f: 5 }], bpm: 90 },
      { kind: 'p', text: 'Ahora improvisa: pon esta base y toca notas de la escala, despacio, dejando silencios. Menos notas con intención suenan mejor que muchas notas rápidas.' },
      { kind: 'rhythm', rhythm: 'balada', chords: ['Am', 'G', 'F-facil', 'G'] },
    ],
  },
  {
    slug: 'tecnicas-de-solo', title: 'Hammer-on, pull-off, slide y bend', level: 'avanzado', minutes: 15,
    summary: 'Las técnicas de mano izquierda que dan expresión a los solos: ligados, deslizamientos y estiramientos.',
    goal: 'Hacer sonar el ligado y el bend afinados, sin volver a tocar con la púa.',
    blocks: [
      { kind: 'tab', title: 'Hammer-on (h): martilla el dedo sin tocar con la púa', notes: [{ s: 3, f: 5 }, { s: 3, f: 7, tech: 'h' }, { s: 3, f: 5 }, { s: 3, f: 7, tech: 'h' }, { s: 2, f: 5 }, { s: 2, f: 8, tech: 'h' }], bpm: 70 },
      { kind: 'tab', title: 'Pull-off (p): jala la cuerda hacia abajo al soltar', notes: [{ s: 2, f: 8 }, { s: 2, f: 5, tech: 'p' }, { s: 2, f: 8 }, { s: 2, f: 5, tech: 'p' }, { s: 3, f: 7 }, { s: 3, f: 5, tech: 'p' }], bpm: 70 },
      { kind: 'tab', title: 'Slide (/): desliza sin despegar el dedo', notes: [{ s: 3, f: 5 }, { s: 3, f: 7, tech: '/' }, { s: 2, f: 5 }, { s: 2, f: 8, tech: '/' }], bpm: 70 },
      { kind: 'tab', title: 'Bend (b): empuja la cuerda hasta que suene un tono arriba', notes: [{ s: 2, f: 8 }, { s: 2, f: 8, tech: 'b' }, { s: 1, f: 5 }, { s: 2, f: 8 }], bpm: 60 },
      { kind: 'tip', text: 'En el bend, ayuda al dedo 3 con los dedos 1 y 2 detrás, en la misma cuerda. Compara con la nota dos trastes arriba: deben sonar igual.' },
    ],
  },
  {
    slug: 'power-chords', title: 'Power chords y rock', level: 'avanzado', minutes: 12,
    summary: 'El acorde de dos o tres notas del rock: una sola forma que se mueve por todo el mástil.',
    goal: 'Tocar G5–C5–D5 con apagado, cambiando sin cortar el ritmo.',
    blocks: [
      { kind: 'p', text: 'La forma es siempre la misma: índice en la nota que da el nombre (cuerda 6 o 5) y anular y meñique dos trastes arriba en las cuerdas siguientes. Las demás cuerdas se apagan con los dedos que sobran.' },
      { kind: 'chords', chords: ['E5', 'A5', 'G5', 'C5', 'D5'] },
      { kind: 'rhythm', rhythm: 'apagado', chords: ['G5', 'C5', 'D5', 'C5'] },
      { kind: 'tip', text: 'Palm mute: apoya el borde de la mano derecha justo sobre el puente. El sonido se vuelve corto y grave, el típico “chug” del rock.' },
      { kind: 'link', to: '/entrenador', label: 'Encuentra cualquier power chord con las notas de las cuerdas 6 y 5' },
    ],
  },
  {
    slug: 'travis-picking', title: 'Travis picking', level: 'avanzado', minutes: 20,
    summary: 'El pulgar alterna dos bajos como un reloj mientras los dedos tocan la melodía: suena como dos guitarras.',
    goal: 'Mantener el bajo alterno sobre C–Am–G–C a 80.',
    blocks: [
      { kind: 'list', items: ['Primero solo el pulgar: bajo y bajo alterno, cuatro por compás, hasta que salga sin pensar.', 'Agrega el medio en la 2.ª cuerda entre el 1 y el 2.', 'Agrega el anular en la 1.ª entre el 2 y el 3: así completas el patrón.', 'Sube la velocidad solo cuando el pulgar no se detenga nunca.'] },
      { kind: 'rhythm', rhythm: 'travis', chords: ['C', 'Am', 'G', 'C'] },
      { kind: 'rhythm', rhythm: 'bolero', chords: ['Am', 'Dm', 'E7', 'Am'] },
    ],
  },
  {
    slug: 'armonia-practica', title: 'Armonía práctica: tonalidades y capo', level: 'avanzado', minutes: 15,
    summary: 'Por qué ciertos acordes van juntos, la progresión I–V–vi–IV y cómo usar el capo para cantar en tu tono.',
    goal: 'Encontrar los acordes de una canción conociendo su tonalidad, y transportarla con capo.',
    blocks: [
      { kind: 'p', text: 'Cada tonalidad tiene seis acordes que suenan “en familia”. Se numeran con romanos: mayúsculas los mayores (I, IV, V) y minúsculas los menores (ii, iii, vi). Si sabes la tonalidad de una canción, casi siempre usa estos acordes.' },
      { kind: 'table', head: ['Tonalidad', 'I', 'ii', 'iii', 'IV', 'V', 'vi'], rows: [['Do', 'C', 'Dm', 'Em', 'F', 'G', 'Am'], ['Sol', 'G', 'Am', 'Bm', 'C', 'D', 'Em'], ['Re', 'D', 'Em', 'F#m', 'G', 'A', 'Bm'], ['La', 'A', 'Bm', 'C#m', 'D', 'E', 'F#m'], ['Mi', 'E', 'F#m', 'G#m', 'A', 'B', 'C#m']] },
      { kind: 'p', text: 'La progresión I–V–vi–IV está en cientos de canciones de pop y alabanza. En Sol: G–D–Em–C.' },
      { kind: 'rhythm', rhythm: 'pop', chords: ['G', 'D', 'Em', 'C'] },
      { kind: 'h', text: 'El capo' },
      { kind: 'p', text: 'El capo sube todo medio tono por traste. Tocas las mismas formas fáciles y suena en otra tonalidad. Usa esta tabla con formas de Sol (G) o de Re (D):' },
      { kind: 'table', head: ['Capo', 'Formas de G suenan en', 'Formas de D suenan en'], rows: [['1', 'Ab', 'Eb'], ['2', 'A', 'E'], ['3', 'Bb', 'F'], ['4', 'B', 'F#'], ['5', 'C', 'G']] },
      { kind: 'link', to: '/canciones', label: 'Mira cómo se usa el capo en las canciones' },
    ],
  },
  {
    slug: 'rutina-pro', title: 'La rutina de 30 minutos de un pro', level: 'avanzado', minutes: 5,
    summary: 'Cómo repartir tu práctica diaria para mejorar en todo a la vez sin aburrirte.',
    goal: 'Practicar 30 minutos al día, 5 días a la semana, durante un mes.',
    blocks: [
      { kind: 'table', head: ['Minutos', 'Qué', 'Dónde'], rows: [['5', 'Calentamiento: araña 1-2-3-4 y estiramientos', 'Tutorial “Dedos fuertes”'], ['5', 'Técnica: escala o cejilla con metrónomo', 'Metrónomo'], ['5', 'Ritmo: un patrón nuevo sobre acordes que ya sabes', 'Tutorial de ritmos'], ['5', 'Oído y teoría: entrenador de notas', 'Entrenador'], ['10', 'Repertorio: una canción completa, de principio a fin', 'Canciones paso a paso']] },
      { kind: 'list', items: ['Anota tu tempo de cada ejercicio: ver el número subir motiva.', 'Grábate una vez por semana y escúchate.', 'Termina siempre tocando algo que te guste, aunque sea fácil.', 'Un día de descanso a la semana: los dedos y la memoria también mejoran descansando.'] },
      { kind: 'link', to: '/metronomo', label: 'Abrir el metrónomo' },
    ],
  },
]

export const findTutorial = (slug: string) => TUTORIALS.find((t) => t.slug === slug)
