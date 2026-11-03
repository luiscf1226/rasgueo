import { useState, type KeyboardEvent } from 'react'
import type { Frets } from '~/content/types'
import { OPEN_MIDI, noteMidi, noteName } from '~/audio/pitch'

const NUT = 70
const FW = 135
const SY = 36
const SG = 28
const FRET_COUNT = 5
const HEIGHT = SG * 5 + 40
/** 0 = 6.ª cuerda, dibujada abajo como en una tablatura. */
const stringY = (i: number) => SY + (5 - i) * SG
const fretX = (fret: number) => (fret === 0 ? NUT - 26 : NUT + FW * (fret - 0.5))

type Props = {
  frets?: Frets
  fingers?: Frets
  onPlay: (stringIndex: number, fret: number) => void
}

const describe = (s: number, f: number) => {
  const n = noteName(noteMidi(s, f))
  return `Cuerda ${6 - s}, ${f === 0 ? 'al aire' : `traste ${f}`}: ${n.spanish}`
}

export function Fretboard({ frets, fingers, onPlay }: Props) {
  // Cursor de teclado: flechas arriba/abajo cambian de cuerda, izquierda/derecha de traste.
  const [cursor, setCursor] = useState({ s: 3, f: 0 })
  const [focused, setFocused] = useState(false)

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const moves: Record<string, [number, number]> = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
    const move = moves[e.key]
    if (move) {
      e.preventDefault()
      setCursor((c) => ({ s: Math.max(0, Math.min(5, c.s + move[0])), f: Math.max(0, Math.min(FRET_COUNT, c.f + move[1])) }))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onPlay(cursor.s, cursor.f)
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg">
      <p id="mastil-ayuda" className="sr-only">Usa las flechas para moverte por cuerdas y trastes, y Enter o Espacio para tocar.</p>
      <svg
        viewBox="0 0 780 214"
        className="block w-full min-w-[600px] touch-manipulation rounded-lg focus-visible:outline-3 focus-visible:outline-brass"
        role="application"
        aria-label="Mástil de guitarra"
        aria-describedby="mastil-ayuda"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <desc>{describe(cursor.s, cursor.f)}</desc>
        <rect x={NUT} y={16} width={FW * FRET_COUNT + 12} height={HEIGHT} rx={4} fill="var(--color-wood)" />
        {[3, 5].map((f) => (
          <circle key={f} cx={NUT + FW * (f - 0.5)} cy={SY + SG * 2.5} r={9} fill="#e9e1d2" opacity={0.85} />
        ))}
        <rect x={NUT - 8} y={16} width={9} height={HEIGHT} rx={2} fill="#efe7d6" />
        {Array.from({ length: FRET_COUNT }, (_, k) => (
          <g key={k}>
            <rect x={NUT + FW * (k + 1) - 2} y={16} width={4} height={HEIGHT} fill="#b9bec6" />
            <text x={NUT + FW * (k + 0.5)} y={208} textAnchor="middle" className="fill-muted font-mono text-[12px]">{k + 1}</text>
          </g>
        ))}
        {OPEN_MIDI.map((midi, i) => (
          <g key={i}>
            <line x1={NUT - 8} y1={stringY(i)} x2={NUT + FW * FRET_COUNT + 12} y2={stringY(i)} stroke="#d9dce1" strokeWidth={0.9 + (5 - i) * 0.38} strokeLinecap="round" />
            <text x={12} y={stringY(i) + 4} className="fill-muted font-mono text-[11px]">{noteName(midi).letter.replace(/\d/, '')}</text>
          </g>
        ))}
        {frets?.map((fret, i) =>
          fret < 0 ? (
            <text key={i} x={NUT - 26} y={stringY(i) + 5} textAnchor="middle" className="fill-muted font-mono text-[15px] font-semibold">×</text>
          ) : fret === 0 ? (
            <circle key={i} cx={NUT - 26} cy={stringY(i)} r={6} fill="none" stroke="#e0a458" strokeWidth={2} />
          ) : (
            <g key={i}>
              <circle cx={fretX(fret)} cy={stringY(i)} r={12} fill="#e0a458" />
              <text x={fretX(fret)} y={stringY(i) + 4.5} textAnchor="middle" fill="#2c1912" className="font-mono text-[12px] font-bold">{fingers?.[i] || ''}</text>
            </g>
          ),
        )}
        {focused && (
          <rect
            x={cursor.f === 0 ? 22 : NUT + FW * (cursor.f - 1)}
            y={stringY(cursor.s) - SG / 2}
            width={cursor.f === 0 ? NUT - 30 : FW}
            height={SG}
            rx={4}
            fill="none"
            stroke="#e9e1d2"
            strokeWidth={2}
            strokeDasharray="5 3"
            pointerEvents="none"
          />
        )}
        {OPEN_MIDI.map((_, i) =>
          Array.from({ length: FRET_COUNT + 1 }, (_, f) => (
            <rect
              key={`${i}-${f}`}
              x={f === 0 ? 22 : NUT + FW * (f - 1)}
              y={stringY(i) - SG / 2}
              width={f === 0 ? NUT - 30 : FW}
              height={SG}
              className="cursor-pointer fill-transparent hover:fill-[#e0a4582e]"
              onPointerDown={(e) => {
                e.preventDefault()
                onPlay(i, f)
              }}
            />
          )),
        )}
      </svg>
      <p className="sr-only" aria-live="polite">{focused ? describe(cursor.s, cursor.f) : ''}</p>
    </div>
  )
}
