import { getEngine } from '~/audio/engine'
import type { Chord, NotePos } from '~/content/types'
import { buttonClass } from './ui'

/** Guitarra completa de lado: clavijas a la izquierda, cuerpo a la derecha, 1.ª cuerda (la más delgada) arriba. */
const LABEL_W = 150
const NUT = LABEL_W + 120
const SCALE = 1040 // largo de cuerda en px: el traste 12 queda a la mitad
const fretX = (n: number) => NUT + SCALE * (1 - 2 ** (-n / 12))
const NECK_END = fretX(14)
const BRIDGE = LABEL_W + 880
const TOP = 75
const GAP = 22
/** i: 0 = 6.ª cuerda (abajo) … 5 = 1.ª cuerda (arriba). */
const stringY = (i: number) => TOP + (5 - i) * GAP
const MID = stringY(0) / 2 + stringY(5) / 2
const dotX = (fret: number) => fretX(fret) - 0.38 * (fretX(fret) - fretX(fret - 1))

export const FINGERS = [
  { n: 1, name: 'Índice', color: '#2C5A86' },
  { n: 2, name: 'Medio', color: '#2E7D4F' },
  { n: 3, name: 'Anular', color: '#B4561B' },
  { n: 4, name: 'Meñique', color: '#7A3E8E' },
] as const

const STRINGS = ['6 · Mi grave', '5 · La', '4 · Re', '3 · Sol', '2 · Si', '1 · Mi aguda']

const fingerName = (n: number) => FINGERS[n - 1]?.name.toLowerCase() ?? `dedo ${n}`

function describe(chord: Chord) {
  const parts = chord.frets.map((f, i) =>
    f < 0 ? `cuerda ${6 - i} no se toca` : f === 0 ? `cuerda ${6 - i} al aire` : `${fingerName(chord.fingers[i]!)} en la cuerda ${6 - i}, traste ${f}`,
  )
  return `${chord.label} (${chord.spanish}) en la guitarra: ${parts.join('; ')}.`
}

type Props = {
  /** Sin acorde ni notas, la guitarra muestra el nombre de cada parte. */
  chord?: Chord
  notes?: readonly NotePos[]
  /** Nota de `notes` que está sonando. */
  active?: number
  notesLabel?: string
  /** Capo puesto: "Escuchar" suena en el tono real. */
  capo?: number
  /** Nota bajo la guitarra (p. ej. "Se toca como C7"). */
  note?: string
}

/** Cejilla: el índice pisa varias cuerdas en el traste más bajo del acorde. */
function barreOf(chord: Chord) {
  const strings = chord.fingers.flatMap((f, i) => (f === 1 ? [i] : []))
  const frets = new Set(strings.map((i) => chord.frets[i]))
  if (strings.length < 2 || frets.size !== 1) return null
  return { fret: chord.frets[strings[0]!]!, from: strings[0]!, to: strings[strings.length - 1]! }
}

export function GuitarDiagram({ chord, notes, active, notesLabel, capo, note }: Props) {
  const label = chord
    ? describe(chord)
    : notes
      ? (notesLabel ?? `Notas en el mástil: ${notes.map((n) => `cuerda ${6 - n.s} traste ${n.f}`).join(', ')}.`)
      : 'Partes de la guitarra: clavijas, cejuela, trastes, mástil, boca, puente y las seis cuerdas.'
  const maxFret = Math.max(5, ...(chord?.frets ?? []), ...(notes ?? []).map((n) => n.f))
  const barre = chord ? barreOf(chord) : null
  // En pantallas chicas solo se ve el clavijero y los trastes que se usan.
  const mobileRight = fretX(Math.min(14, maxFret)) + 24
  const art = (
    <>
      {/* Cuerpo */}
      <g transform={`translate(${LABEL_W} 0)`}>
        <path
          d="M600,130 C600,55 650,40 705,52 C745,60 765,80 795,70 C860,25 995,30 995,130 C995,230 860,235 795,190 C765,180 745,200 705,208 C650,220 600,205 600,130 Z"
          fill="#D9A066"
          stroke="#3B2319"
          strokeWidth={4}
        />
        <circle cx={735} cy={MID} r={46} fill="none" stroke="#8A5A2B" strokeWidth={6} />
        <circle cx={735} cy={MID} r={38} fill="#2C1912" />
        <rect x={870} y={MID - 66} width={34} height={132} rx={6} fill="#3B2319" />
        <rect x={874} y={MID - 62} width={5} height={124} fill="#EFE7D6" />
      </g>
      {/* Clavijero */}
      <path d={`M${LABEL_W + 10},48 L${NUT - 4},62 L${NUT - 4},198 L${LABEL_W + 10},212 Q${LABEL_W},130 ${LABEL_W + 10},48 Z`} fill="#2C1912" />
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <rect x={LABEL_W + 26 + k * 28} y={28} width={12} height={22} rx={4} fill="#B9BEC6" />
          <rect x={LABEL_W + 26 + k * 28} y={210} width={12} height={22} rx={4} fill="#B9BEC6" />
        </g>
      ))}
      {/* Mástil y trastes */}
      <rect x={NUT} y={TOP - 12} width={NECK_END - NUT} height={GAP * 5 + 24} fill="var(--color-wood)" />
      {[3, 5, 7, 9].map((n) => (
        <circle key={n} cx={(fretX(n) + fretX(n - 1)) / 2} cy={MID} r={6} fill="#E9E1D2" opacity={0.8} />
      ))}
      {[MID - 33, MID + 33].map((y) => (
        <circle key={y} cx={(fretX(12) + fretX(11)) / 2} cy={y} r={6} fill="#E9E1D2" opacity={0.8} />
      ))}
      {Array.from({ length: 14 }, (_, k) => (
        <rect key={k} x={fretX(k + 1) - 1.5} y={TOP - 12} width={3} height={GAP * 5 + 24} fill="#B9BEC6" />
      ))}
      <rect x={NUT - 4} y={TOP - 12} width={7} height={GAP * 5 + 24} fill="#EFE7D6" />
      {Array.from({ length: Math.min(14, maxFret) }, (_, k) => k + 1).map((n) => (
        <text key={n} x={(fretX(n) + fretX(n - 1)) / 2} y={TOP + GAP * 5 + 30} textAnchor="middle" className="fill-muted font-mono text-[13px] font-semibold">
          {n}
        </text>
      ))}
      <text x={(fretX(5) + fretX(0)) / 2} y={TOP + GAP * 5 + 48} textAnchor="middle" className="fill-muted font-mono text-[11px]">traste</text>
      {/* Cuerdas, de la clavija al puente */}
      {STRINGS.map((name, i) => (
        <g key={name}>
          <line
            x1={LABEL_W + 32 + (i % 3) * 28}
            y1={stringY(i)}
            x2={LABEL_W + 874}
            y2={stringY(i)}
            stroke="#D9DCE1"
            strokeWidth={0.9 + (5 - i) * 0.4}
          />
          <text x={LABEL_W - 8} y={stringY(i) + 4} textAnchor="end" className="fill-ink font-mono text-[13px] font-semibold">{name}</text>
        </g>
      ))}
      {notes ? (
        notes.map((n, k) => {
          const x = n.f === 0 ? NUT - 18 : dotX(n.f)
          const on = k === active
          const color = n.finger ? FINGERS[n.finger - 1]?.color : n.root ? '#B4561B' : '#2C5A86'
          return (
            <g key={k}>
              {on && <circle cx={x} cy={stringY(n.s)} r={18} fill="none" stroke="#E0A458" strokeWidth={3} />}
              <circle cx={x} cy={stringY(n.s)} r={on ? 13 : 11} fill={color} stroke={n.root ? '#FFFFFF' : 'none'} strokeWidth={2} />
              <text x={x} y={stringY(n.s) + 4.5} textAnchor="middle" fill="#FFFFFF" className="font-mono text-[11px] font-bold">{n.label ?? n.finger ?? ''}</text>
            </g>
          )
        })
      ) : chord ? (
        <>
          {barre && (
            <rect
              x={dotX(barre.fret) - 10}
              y={stringY(barre.to) - 12}
              width={20}
              height={stringY(barre.from) - stringY(barre.to) + 24}
              rx={10}
              fill={FINGERS[0].color}
              opacity={0.85}
            />
          )}
          {chord.frets.map((fret, i) => {
            const y = stringY(i)
            if (fret < 0) return <text key={i} x={NUT - 18} y={y + 5} textAnchor="middle" fill="#FF8A65" className="font-mono text-[20px] font-bold">×</text>
            if (fret === 0) return <circle key={i} cx={NUT - 18} cy={y} r={5.5} fill="none" stroke="#E9E1D2" strokeWidth={2} />
            const finger = FINGERS[chord.fingers[i]! - 1]
            return (
              <g key={i}>
                <circle cx={dotX(fret)} cy={y} r={12} fill={finger?.color ?? '#E0A458'} stroke="#FFFFFF" strokeWidth={1.5} />
                <text x={dotX(fret)} y={y + 4.5} textAnchor="middle" fill="#FFFFFF" className="font-mono text-[13px] font-bold">{chord.fingers[i] || ''}</text>
              </g>
            )
          })}
          <text x={LABEL_W + 735} y={22} textAnchor="middle" className="fill-muted text-[13px] font-semibold">Rasguea aquí ↓</text>
        </>
      ) : (
        <g className="fill-ink text-[13px] font-semibold" stroke="none">
          <Callout x={LABEL_W + 60} y={26} tx={LABEL_W + 60} ty={14} text="Clavijas: afinan" />
          <Callout x={NUT} y={TOP - 12} tx={NUT + 20} ty={40} text="Cejuela" />
          <Callout x={(fretX(2) + fretX(1)) / 2} y={TOP + GAP * 5 + 12} tx={(fretX(2) + fretX(1)) / 2} ty={258} text="Trastes" />
          <Callout x={(fretX(9) + fretX(8)) / 2} y={TOP - 12} tx={(fretX(9) + fretX(8)) / 2} ty={40} text="Mástil" />
          <Callout x={LABEL_W + 735} y={MID - 46} tx={LABEL_W + 735} ty={20} text="Boca: rasgueas aquí" />
          <Callout x={LABEL_W + 887} y={MID + 66} tx={LABEL_W + 887} ty={258} text="Puente" />
        </g>
      )}
    </>
  )
  return (
    <figure className="grid gap-3">
      <div className="overflow-x-auto rounded-lg bg-bg">
        {chord || notes ? (
          <>
            <svg viewBox={`44 22 ${mobileRight - 44} 222`} className="block w-full md:hidden" role="img" aria-label={label}>{art}</svg>
            <svg viewBox="0 0 1150 270" className="hidden w-full md:block" role="img" aria-label={label}>{art}</svg>
          </>
        ) : (
          <svg viewBox="0 0 1150 270" className="block w-full min-w-[640px]" role="img" aria-label={label}>{art}</svg>
        )}
      </div>
      {chord && (
        <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <b className="font-display text-lg">{chord.label} · {chord.spanish}</b>
          {FINGERS.filter((f) => chord.fingers.includes(f.n)).map((f) => (
            <span key={f.n} className="inline-flex items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded-full font-mono text-[11px] font-bold text-white" style={{ background: f.color }}>{f.n}</span>
              {f.name}
            </span>
          ))}
          {chord.frets.includes(0) && <span className="text-muted">○ al aire: suena sin pisarla</span>}
          {chord.frets.includes(-1) && <span className="text-muted">× no la toques</span>}
          {barre && <span className="text-muted">▮ cejilla: el índice pisa varias cuerdas en el traste {barre.fret}</span>}
          {note && <span className="w-full text-muted">{note}</span>}
          <button
            onClick={() => {
              const engine = getEngine()
              if (capo === undefined) engine.strum(chord.frets, 'D')
              else engine.withCapo(capo, () => engine.strum(chord.frets, 'D'))
            }}
            className={`${buttonClass.secondary} ml-auto`}
          >
            ▶ Escuchar
          </button>
        </figcaption>
      )}
    </figure>
  )
}

function Callout({ x, y, tx, ty, text }: { x: number; y: number; tx: number; ty: number; text: string }) {
  const below = ty > y
  return (
    <>
      <line x1={x} y1={y} x2={tx} y2={below ? ty - 14 : ty + 6} stroke="var(--color-muted)" strokeWidth={1.2} strokeDasharray="3 3" />
      <text x={tx} y={ty} textAnchor="middle">{text}</text>
    </>
  )
}
