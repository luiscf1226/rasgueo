import { useCallback, useEffect, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { localDay, summarize, type PracticeSummary } from './days'
import { isNumberRecord, readJson, writeJson } from './local'
import { useSession } from './session'

export type PracticeKind = 'calentamiento' | 'acordes' | 'ritmo' | 'cancion'
const KEY = 'rasgueo-practica'
/** Avisa a los demás `usePractice` (p. ej. la racha del menú) que cambiaron los minutos del navegador. */
const CHANGED = 'rasgueo-practica-cambio'

export const today = () => localDay(new Date())

/** Minutos practicados y racha. Con sesión vive en Convex; sin ella, en el navegador. */
export function usePractice() {
  const { synced } = useSession()
  const [day, setDay] = useState(today)
  // Si la pestaña queda abierta pasada la medianoche, el día cambia.
  useEffect(() => {
    const t = setInterval(() => setDay(today()), 60_000)
    return () => clearInterval(t)
  }, [])

  const remote = useQuery(api.practice.summary, synced ? { today: day } : 'skip')
  const logRemote = useMutation(api.practice.log)
  const [local, setLocal] = useState<Record<string, number>>({})
  useEffect(() => {
    const load = () => setLocal(readJson(KEY, {}, isNumberRecord))
    load()
    window.addEventListener(CHANGED, load)
    return () => window.removeEventListener(CHANGED, load)
  }, [])

  const log = useCallback(
    async (kind: PracticeKind, minutes: number) => {
      const d = today()
      if (synced) return await logRemote({ day: d, kind, minutes })
      const prev = readJson(KEY, {}, isNumberRecord)
      writeJson(KEY, { ...prev, [d]: (prev[d] ?? 0) + minutes })
      window.dispatchEvent(new Event(CHANGED))
    },
    [synced, logRemote],
  )

  const summary: PracticeSummary | undefined = synced ? remote : summarize(new Map(Object.entries(local)), day)
  return { summary, log, synced }
}
