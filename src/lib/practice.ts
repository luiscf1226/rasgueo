import { useCallback, useEffect, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { localDay, summarize, type PracticeSummary } from './days'
import { isNumberRecord, readJson, writeJson } from './local'
import { useSession } from './session'

export type PracticeKind = 'calentamiento' | 'acordes' | 'ritmo' | 'cancion'
const KEY = 'rasgueo-practica'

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
  useEffect(() => setLocal(readJson(KEY, {}, isNumberRecord)), [])

  const log = useCallback(
    async (kind: PracticeKind, minutes: number) => {
      const d = today()
      if (synced) return await logRemote({ day: d, kind, minutes })
      setLocal((prev) => {
        const next = { ...prev, [d]: (prev[d] ?? 0) + minutes }
        writeJson(KEY, next)
        return next
      })
    },
    [synced, logRemote],
  )

  const summary: PracticeSummary | undefined = synced ? remote : summarize(new Map(Object.entries(local)), day)
  return { summary, log, synced }
}
