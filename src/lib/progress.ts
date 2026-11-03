import { useCallback, useEffect, useState } from 'react'
import { useConvexAuth, useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'

const KEY = 'rasgueo-progreso'

export const readLocal = (): string[] => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}
const writeLocal = (ids: string[]) => {
  try {
    if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids))
    else localStorage.removeItem(KEY)
  } catch {
    // Sin almacenamiento (modo privado): el progreso vive solo en memoria.
  }
}

/**
 * Crea el usuario en Convex al iniciar sesión y sube una sola vez el progreso que
 * había en el navegador. Devuelve `true` cuando el usuario ya existe.
 */
export function useStoreUser() {
  const { isAuthenticated } = useConvexAuth()
  const me = useQuery(api.users.me, isAuthenticated ? {} : 'skip')
  const store = useMutation(api.users.store)
  const importLocal = useMutation(api.progress.importLocal)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return setReady(false)
    let cancelled = false
    void (async () => {
      await store({ timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })
      const local = readLocal()
      if (local.length) {
        await importLocal({ lessonIds: local })
        writeLocal([])
      }
      if (!cancelled) setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, store, importLocal])

  return ready && me != null
}

/** Lecciones completadas: en Convex con sesión, en el navegador sin ella. */
export function useProgress() {
  const synced = useStoreUser()
  const remote = useQuery(api.progress.mine, synced ? {} : 'skip')
  const [local, setLocal] = useState<string[]>([])
  useEffect(() => setLocal(readLocal()), [])

  const complete = useMutation(api.progress.complete).withOptimisticUpdate((store, { lessonId }) => {
    const cur = store.getQuery(api.progress.mine, {})
    if (cur && !cur.includes(lessonId)) store.setQuery(api.progress.mine, {}, [...cur, lessonId])
  })
  const uncomplete = useMutation(api.progress.uncomplete).withOptimisticUpdate((store, { lessonId }) => {
    const cur = store.getQuery(api.progress.mine, {})
    if (cur) store.setQuery(api.progress.mine, {}, cur.filter((id) => id !== lessonId))
  })

  const done = new Set(synced ? (remote ?? []) : local)

  const toggle = useCallback(
    (lessonId: string, value: boolean) => {
      if (synced) {
        void (value ? complete({ lessonId }) : uncomplete({ lessonId }))
        return
      }
      setLocal((prev) => {
        const next = value ? [...new Set([...prev, lessonId])] : prev.filter((id) => id !== lessonId)
        writeLocal(next)
        return next
      })
    },
    [synced, complete, uncomplete],
  )

  return { done, toggle, synced, loading: synced && remote === undefined }
}
