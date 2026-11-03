import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useConvexAuth, useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { isStringArray, readJson, writeJson } from './local'

export const LOCAL_PROGRESS_KEY = 'rasgueo-progreso'
export const LOCAL_MILESTONES_KEY = 'rasgueo-hitos'

type Session = {
  /** Hay sesión y el usuario ya existe en Convex: los datos se leen y escriben ahí. */
  synced: boolean
  me: { name: string; mode: 'fisica' | 'virtual'; imageUrl?: string } | null | undefined
}

const SessionContext = createContext<Session>({ synced: false, me: null })

/**
 * Crea el usuario en Convex al iniciar sesión y sube una sola vez lo que había en
 * el navegador (lecciones e hitos).
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useConvexAuth()
  const me = useQuery(api.users.me, isAuthenticated ? {} : 'skip')
  const store = useMutation(api.users.store)
  const importLocal = useMutation(api.progress.importLocal)
  const setMilestone = useMutation(api.progress.setMilestone)
  const [stored, setStored] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return setStored(false)
    let cancelled = false
    void (async () => {
      await store({ timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })
      const lessons = readJson(LOCAL_PROGRESS_KEY, [], isStringArray)
      if (lessons.length) await importLocal({ lessonIds: lessons })
      for (const levelId of readJson(LOCAL_MILESTONES_KEY, [], isStringArray)) {
        await setMilestone({ levelId, achieved: true }).catch(() => undefined)
      }
      writeJson(LOCAL_PROGRESS_KEY, undefined)
      writeJson(LOCAL_MILESTONES_KEY, undefined)
      if (!cancelled) setStored(true)
    })()
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, store, importLocal, setMilestone])

  return <SessionContext.Provider value={{ synced: stored && me != null, me: isAuthenticated ? me : null }}>{children}</SessionContext.Provider>
}

export const useSession = () => useContext(SessionContext)
