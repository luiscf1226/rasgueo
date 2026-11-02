import { useEffect, useRef, useState } from 'react'
import { getEngine } from '~/audio/engine'
import { BALLAD, COUNTS, Practicer, type Tick } from '~/audio/practicer'
import { CHORDS, isChordId } from '~/content/chords'
import { PROGRESSIONS } from '~/content/songs'

const framesOf = (chords: readonly string[]) => chords.filter(isChordId).map((id) => CHORDS[id].frets)

export function PracticePanel({ onChord }: { onChord: (id: string) => void }) {
  const [progId, setProgId] = useState(PROGRESSIONS[0]!.id)
  const [bpm, setBpm] = useState(72)
  const [metronome, setMetronome] = useState(true)
  const [tick, setTick] = useState<Tick | null>(null)
  const practicer = useRef<Practicer | null>(null)
  const prog = PROGRESSIONS.find((p) => p.id === progId) ?? PROGRESSIONS[0]!
  const chordsRef = useRef(prog.chords)
  chordsRef.current = prog.chords

  useEffect(() => () => practicer.current?.stop(), [])
  useEffect(() => {
    practicer.current?.setChords(framesOf(prog.chords))
  }, [prog])
  useEffect(() => {
    if (practicer.current) practicer.current.bpm = bpm
  }, [bpm])
  useEffect(() => {
    if (practicer.current) practicer.current.metronome = metronome
  }, [metronome])

  const toggle = () => {
    if (practicer.current?.playing) {
      practicer.current.stop()
      setTick(null)
      return
    }
    practicer.current ??= new Practicer(getEngine(), framesOf(prog.chords), (t) => {
      setTick(t)
      if (t.slot === 0) onChord(chordsRef.current[t.bar] ?? '')
    })
    practicer.current.bpm = bpm
    practicer.current.metronome = metronome
    practicer.current.start()
    setTick({ slot: 0, bar: 0 })
  }
  const playing = tick !== null

  return (
    <section className="grid gap-4 rounded-lg border border-line bg-surface p-4 md:grid-cols-2" aria-label="Practicador de progresiones">
      <div className="grid gap-3">
        <label className="grid gap-1.5 text-sm font-semibold" htmlFor="prog">
          Progresión
          <select id="prog" value={progId} onChange={(e) => setProgId(e.target.value)} className="rounded-lg border border-line bg-surface p-2 font-normal">
            {PROGRESSIONS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-1.5" aria-live="polite">
          {prog.chords.map((c, i) => (
            <span key={i} className={`font-display rounded-md px-3 py-1.5 font-bold ${tick?.bar === i ? 'bg-ink text-bg' : 'bg-bg'}`}>{c}</span>
          ))}
        </div>
        <label className="grid gap-1.5 text-sm font-semibold" htmlFor="bpm">
          Velocidad: <span className="font-mono">{bpm} bpm</span>
          <input id="bpm" type="range" min={50} max={120} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} />
        </label>
      </div>
      <div className="grid content-start gap-3">
        <p className="text-sm font-semibold">Patrón balada · un compás por acorde</p>
        <div className="grid grid-cols-8 gap-1 text-center font-mono">
          {BALLAD.map((d, i) => (
            <span key={i} className={`rounded-md py-2 text-lg font-semibold ${tick?.slot === i ? 'bg-brass text-brass-ink' : 'bg-bg'}`}>
              {d === 'D' ? '↓' : d === 'U' ? '↑' : '·'}
            </span>
          ))}
          {COUNTS.map((c, i) => (
            <span key={`c${i}`} className="text-[11px] text-muted">{c}</span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={toggle} aria-pressed={playing} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-bold text-bg aria-pressed:bg-brass aria-pressed:text-brass-ink">
            {playing ? 'Detener' : 'Tocar progresión'}
          </button>
          <button onClick={() => setMetronome((m) => !m)} aria-pressed={metronome} className="rounded-lg border-[1.5px] border-line px-4 py-2.5 text-sm font-bold">
            Metrónomo: {metronome ? 'sí' : 'no'}
          </button>
        </div>
      </div>
    </section>
  )
}
