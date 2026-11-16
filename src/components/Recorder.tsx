import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { CLERK_ENABLED } from '~/lib/env'
import { useSession } from '~/lib/session'
import { buttonClass } from './ui'

const MAX_SECONDS = 30

type Take = { url: string; blob: Blob; seconds: number }

/**
 * Graba hasta 30 s para comparar con el hito. Sin sesión la toma solo se escucha
 * aquí; con sesión se puede guardar en la cuenta.
 */
export function Recorder({ levelId }: { levelId: string }) {
  const { synced } = useSession()
  const saved = useQuery(api.recordings.mine, synced ? { levelId } : 'skip')
  const uploadUrl = useMutation(api.recordings.generateUploadUrl)
  const save = useMutation(api.recordings.save)
  const remove = useMutation(api.recordings.remove)

  const [state, setState] = useState<'idle' | 'recording' | 'saving'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [take, setTake] = useState<Take | null>(null)
  const [error, setError] = useState<string | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(
    () => () => {
      recorder.current?.stream.getTracks().forEach((t) => t.stop())
      if (timer.current) clearInterval(timer.current)
    },
    [],
  )
  useEffect(() => () => void (take && URL.revokeObjectURL(take.url)), [take])

  const start = async () => {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Este navegador no permite grabar audio.')
      return
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setError('No hay permiso para usar el micrófono. Actívalo en la configuración del navegador.')
      return
    }
    const chunks: Blob[] = []
    const rec = new MediaRecorder(stream)
    const startedAt = Date.now()
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      if (timer.current) clearInterval(timer.current)
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' })
      setTake({ blob, url: URL.createObjectURL(blob), seconds: Math.min(MAX_SECONDS, (Date.now() - startedAt) / 1000) })
      setState('idle')
    }
    recorder.current = rec
    rec.start()
    setElapsed(0)
    setState('recording')
    timer.current = setInterval(() => {
      const s = (Date.now() - startedAt) / 1000
      setElapsed(s)
      if (s >= MAX_SECONDS) rec.stop()
    }, 200)
  }

  const upload = async () => {
    if (!take) return
    setState('saving')
    setError(null)
    try {
      const url = await uploadUrl()
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': take.blob.type.split(';')[0] ?? 'audio/webm' }, body: take.blob })
      if (!res.ok) throw new Error()
      const { storageId } = (await res.json()) as { storageId: string }
      await save({ levelId, storageId: storageId as never, durationSec: take.seconds })
      setTake(null)
    } catch {
      setError('No se pudo guardar la grabación. Revisa tu conexión e inténtalo otra vez.')
    }
    setState('idle')
  }

  return (
    <section className="grid gap-3 rounded-lg border border-line bg-surface p-4" aria-labelledby={`grabar-${levelId}`}>
      <h2 id={`grabar-${levelId}`} className="font-display text-lg font-bold">Grábate y compara</h2>
      <p className="text-sm text-muted">Graba hasta 30 segundos tocando el hito y escúchalo junto a la grabación original.</p>
      <div className="flex flex-wrap items-center gap-3">
        {state === 'recording' ? (
          <button onClick={() => recorder.current?.stop()} className={buttonClass.primary}>Detener · {Math.floor(elapsed)} s</button>
        ) : (
          <button onClick={start} disabled={state === 'saving'} className={buttonClass.primary}>{take ? 'Grabar otra vez' : 'Grabar'}</button>
        )}
        {take && synced && (
          <button onClick={upload} disabled={state !== 'idle'} className={buttonClass.secondary}>{state === 'saving' ? 'Guardando…' : 'Guardar en mi cuenta'}</button>
        )}
      </div>
      {take && <audio controls src={take.url} className="w-full" />}
      {take && !synced && <p className="text-xs text-muted">{CLERK_ENABLED ? 'Inicia sesión para guardar tus grabaciones.' : 'Esta grabación solo se escucha aquí y se pierde al salir.'}</p>}
      {error && <p className="text-sm text-[#b42318] dark:text-[#f97066]" role="alert">{error}</p>}
      {saved && saved.length > 0 && (
        <ul className="grid gap-2">
          {saved.map((r) => (
            <li key={r.id} className="grid gap-1">
              <span className="flex justify-between font-mono text-xs text-muted">
                {new Date(r.createdAt).toLocaleDateString('es', { day: 'numeric', month: 'short' })} · {Math.round(r.durationSec)} s
                <button onClick={() => void remove({ id: r.id })} className="font-sans font-semibold text-muted hover:text-ink">Borrar</button>
              </span>
              {r.url && <audio controls src={r.url} className="w-full" />}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
