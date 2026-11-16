import { useCallback, useEffect, useState } from 'react'
import { isStringArray, readJson, writeJson } from './local'

const KEY = 'rasgueo-tutoriales'
const CHANGED = 'rasgueo-tutoriales-cambio'

/** Tutoriales completados, guardados en este navegador. */
export function useTutorialsDone() {
  const [done, setDone] = useState<string[]>([])
  useEffect(() => {
    const load = () => setDone(readJson(KEY, [], isStringArray))
    load()
    window.addEventListener(CHANGED, load)
    return () => window.removeEventListener(CHANGED, load)
  }, [])
  const toggle = useCallback((slug: string, value: boolean) => {
    const prev = readJson(KEY, [], isStringArray)
    const next = value ? [...new Set([...prev, slug])] : prev.filter((s) => s !== slug)
    writeJson(KEY, next.length ? next : undefined)
    window.dispatchEvent(new Event(CHANGED))
  }, [])
  return { done: new Set(done), toggle }
}
