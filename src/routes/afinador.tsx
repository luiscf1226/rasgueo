import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { getEngine } from '~/audio/engine'
import { OPEN_MIDI, noteName } from '~/audio/pitch'
import { detectPitch, read, type TunerReading } from '~/audio/tuner'
import { buttonClass } from '~/components/ui'

export const Route = createFileRoute('/afinador')({
  head: () => ({ meta: [{ title: 'Afinador · Rasgueo' }] }),
  component: Afinador,
})

const IN_TUNE_CENTS = 5

function Afinador() {
  const [listening, setListening] = useState(false)
  const [reading, setReading] = useState<TunerReading | null>(null)
  const [error, setError] = useState<string | null>(null)
  const stop = useRef<() => void>(() => undefined)

  useEffect(() => () => stop.current(), [])

  const start = async () => {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Este navegador no permite usar el micrófono.')
      return
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
    } catch {
      setError('No hay permiso para usar el micrófono. Actívalo en la configuración del navegador y vuelve a intentar.')
      return
    }
    const ctx = new AudioContext()
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 4096
    ctx.createMediaStreamSource(stream).connect(analyser)
    const buf = new Float32Array(analyser.fftSize)
    let last = 0
    let raf = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (t - last < 60) return // ~16 lecturas por segundo bastan y ahorran batería
      last = t
      analyser.getFloatTimeDomainData(buf)
      const f = detectPitch(buf, ctx.sampleRate)
      if (f) setReading(read(f))
    }
    raf = requestAnimationFrame(loop)
    stop.current = () => {
      cancelAnimationFrame(raf)
      stream.getTracks().forEach((tr) => tr.stop())
      void ctx.close()
      setListening(false)
    }
    setListening(true)
  }

  const c = reading ? Math.max(-50, Math.min(50, reading.stringCents)) : 0
  const inTune = reading && Math.abs(reading.stringCents) <= IN_TUNE_CENTS

  return (
    <main className="wrap grid max-w-2xl gap-6 py-12">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Afinador</h1>
        <p className="mt-2 text-muted">Toca una cuerda al aire cerca del micrófono. El audio se analiza en tu dispositivo y no se envía a ningún lado.</p>
      </div>

      <section className="grid gap-5 rounded-lg border border-line bg-surface p-6 text-center" aria-live="polite">
        <div>
          <div className="font-display text-6xl font-extrabold">{reading ? reading.note : '—'}</div>
          <div className="font-mono text-sm text-muted">
            {reading ? `${reading.letter} · ${reading.freq.toFixed(1)} Hz · cuerda ${6 - reading.stringIndex}` : listening ? 'Escuchando…' : 'Pulsa Empezar'}
          </div>
        </div>
        <svg viewBox="0 0 300 60" className="mx-auto w-full max-w-md" role="img" aria-label={reading ? `${Math.round(reading.stringCents)} cents` : 'Sin lectura'}>
          <rect x={10} y={26} width={280} height={8} rx={4} className="fill-line" />
          <rect x={150 - (IN_TUNE_CENTS / 50) * 140} y={22} width={(IN_TUNE_CENTS / 50) * 280} height={16} rx={3} className="fill-brass-soft" />
          {[-50, -25, 0, 25, 50].map((v) => (
            <text key={v} x={150 + (v / 50) * 140} y={56} textAnchor="middle" className="fill-muted font-mono text-[10px]">{v > 0 ? `+${v}` : v}</text>
          ))}
          <line x1={150 + (c / 50) * 140} x2={150 + (c / 50) * 140} y1={8} y2={44} strokeWidth={4} strokeLinecap="round" className={inTune ? 'stroke-brass' : 'stroke-ink'} />
        </svg>
        <p className="font-semibold">
          {!reading ? '' : inTune ? 'Afinada' : reading.stringCents < 0 ? 'Baja: aprieta la clavija' : 'Alta: afloja la clavija'}
        </p>
        <div className="flex justify-center">
          {listening ? (
            <button onClick={() => stop.current()} className={buttonClass.secondary}>Detener</button>
          ) : (
            <button onClick={start} className={buttonClass.primary}>Empezar</button>
          )}
        </div>
        {error && <p className="text-sm text-[#b42318] dark:text-[#f97066]" role="alert">{error}</p>}
      </section>

      <section aria-labelledby="referencia">
        <h2 id="referencia" className="mb-2 font-display text-xl font-bold">Notas de referencia</h2>
        <p className="mb-3 text-sm text-muted">Si no tienes micrófono, afina de oído con estas notas.</p>
        <div className="flex flex-wrap gap-2">
          {OPEN_MIDI.map((m, i) => (
            <button key={i} onClick={() => getEngine().pluck(i, 0)} className={buttonClass.secondary}>
              {6 - i}.ª · {noteName(m).spanish} <span className="font-mono text-xs text-muted">{noteName(m).letter}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
