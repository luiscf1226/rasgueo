import { useCallback, useEffect, useState } from 'react'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { readJson, writeJson } from './local'
import { useSession } from './session'

export type Mode = 'fisica' | 'virtual'
const KEY = 'rasgueo-modo'
const isMode = (v: unknown): v is Mode => v === 'fisica' || v === 'virtual'

/** Guitarra física o virtual: en la cuenta con sesión, en el navegador sin ella. */
export function useMode() {
  const { synced, me } = useSession()
  const [local, setLocal] = useState<Mode>('fisica')
  useEffect(() => setLocal(readJson(KEY, 'fisica', isMode)), [])
  const setRemote = useMutation(api.users.setMode)
  const mode = synced && me ? me.mode : local
  const setMode = useCallback(
    (m: Mode) => {
      setLocal(m)
      writeJson(KEY, m)
      if (synced) void setRemote({ mode: m })
    },
    [synced, setRemote],
  )
  return [mode, setMode] as const
}
