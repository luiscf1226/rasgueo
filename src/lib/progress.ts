import { useCallback, useEffect, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { isStringArray, readJson, writeJson } from './local'
import { LOCAL_MILESTONES_KEY, LOCAL_PROGRESS_KEY, useSession } from './session'

/** Lista de ids guardada en Convex con sesión y en el navegador sin ella. */
function useLocalSet(key: string) {
  const [local, setLocal] = useState<string[]>([])
  useEffect(() => setLocal(readJson(key, [], isStringArray)), [key])
  const set = useCallback(
    (id: string, value: boolean) =>
      setLocal((prev) => {
        const next = value ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)
        writeJson(key, next.length ? next : undefined)
        return next
      }),
    [key],
  )
  return [local, set] as const
}

/** Lecciones completadas. */
export function useProgress() {
  const { synced } = useSession()
  const remote = useQuery(api.progress.mine, synced ? {} : 'skip')
  const [local, setLocal] = useLocalSet(LOCAL_PROGRESS_KEY)

  const complete = useMutation(api.progress.complete).withOptimisticUpdate((store, { lessonId }) => {
    const cur = store.getQuery(api.progress.mine, {})
    if (cur && !cur.includes(lessonId)) store.setQuery(api.progress.mine, {}, [...cur, lessonId])
  })
  const uncomplete = useMutation(api.progress.uncomplete).withOptimisticUpdate((store, { lessonId }) => {
    const cur = store.getQuery(api.progress.mine, {})
    if (cur) store.setQuery(api.progress.mine, {}, cur.filter((id) => id !== lessonId))
  })

  const toggle = useCallback(
    (lessonId: string, value: boolean) => {
      if (synced) void (value ? complete({ lessonId }) : uncomplete({ lessonId }))
      else setLocal(lessonId, value)
    },
    [synced, complete, uncomplete, setLocal],
  )

  return { done: new Set(synced ? (remote ?? []) : local), toggle, synced, loading: synced && remote === undefined }
}

/** Niveles cuyo hito el alumno marcó como logrado. */
export function useMilestones() {
  const { synced } = useSession()
  const remote = useQuery(api.progress.milestones, synced ? {} : 'skip')
  const [local, setLocal] = useLocalSet(LOCAL_MILESTONES_KEY)
  const setRemote = useMutation(api.progress.setMilestone).withOptimisticUpdate((store, { levelId, achieved }) => {
    const cur = store.getQuery(api.progress.milestones, {})
    if (cur) store.setQuery(api.progress.milestones, {}, achieved ? [...new Set([...cur, levelId])] : cur.filter((x) => x !== levelId))
  })
  const toggle = useCallback(
    (levelId: string, achieved: boolean) => {
      if (synced) void setRemote({ levelId, achieved })
      else setLocal(levelId, achieved)
    },
    [synced, setRemote, setLocal],
  )
  return { achieved: new Set(synced ? (remote ?? []) : local), toggle }
}
