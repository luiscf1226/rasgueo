import type { Frets } from '~/content/types'
import { OPEN_MIDI, noteName } from '~/audio/pitch'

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

export function Fretboard({ frets, fingers, onPlay }: Props) {
  return (
    <div className="overflow-x-auto rounded-lg">
      <svg viewBox="0 0 780 214" className="block w-full min-w-[600px] touch-manipulation" role="group" aria-label="Mástil de guitarra">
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
    </div>
  )
}
