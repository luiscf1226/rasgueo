import type { ReactNode } from 'react'
import type { Chord } from '~/content/types'
import { CLERK_ENABLED } from '~/lib/env'
import { useMode } from '~/lib/mode'
import { usePractice } from '~/lib/practice'

export function Tag({ children, tone = 'brass' }: { children: ReactNode; tone?: 'brass' | 'sky' }) {
  const color = tone === 'brass' ? 'bg-brass-soft text-brass' : 'bg-sky/15 text-sky'
  return <span className={`inline-block rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide uppercase ${color}`}>{children}</span>
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div className="h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-full rounded-full bg-brass transition-[width] motion-reduce:transition-none" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function ModeToggle() {
  const [mode, setMode] = useMode()
  const options = [
    ['fisica', 'Guitarra física'],
    ['virtual', 'Guitarra virtual'],
  ] as const
  return (
    <div className="inline-flex gap-0.5 rounded-full bg-line/60 p-[3px]" role="group" aria-label="Mi guitarra">
      {options.map(([value, label]) => (
        <button
          key={value}
          aria-pressed={mode === value}
          onClick={() => setMode(value)}
          className="rounded-full px-3 py-1.5 text-xs font-semibold text-muted aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-sm"
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export function StreakBadge() {
  const { summary } = usePractice()
  if (!summary?.streak) return null
  return (
    <span className="font-mono text-xs font-semibold text-brass" title="Días seguidos practicando">
      {summary.streak} {summary.streak === 1 ? 'día' : 'días'} seguidos
    </span>
  )
}

/** Diagrama vertical de acorde: cuerdas de la 6.ª (izquierda) a la 1.ª. */
export function ChordDiagram({ chord }: { chord: Chord }) {
  const pos = chord.frets.filter((f) => f > 0)
  const base = Math.max(0, ...pos) > 4 ? Math.min(...pos) : 1
  const X0 = 14
  const Y0 = 26
  const DX = 10
  const DY = 14
  return (
    <svg viewBox="0 0 70 92" className="w-16" role="img" aria-label={`${chord.label}, ${chord.spanish}${chord.variant === 'cejilla' ? ' con cejilla' : ''}: ${chord.frets.map((f) => (f < 0 ? 'x' : f)).join(' ')}`}>
      <text x={39} y={11} textAnchor="middle" className="fill-ink font-display text-[12px] font-bold">{chord.label}</text>
      {base === 1 ? (
        <rect x={X0} y={Y0 - 3} width={DX * 5} height={3} className="fill-ink" />
      ) : (
        <text x={X0 - 4} y={Y0 + 10} textAnchor="end" className="fill-muted font-mono text-[8px]">{base}</text>
      )}
      {[0, 1, 2, 3, 4].map((r) => (
        <line key={`f${r}`} x1={X0} y1={Y0 + r * DY} x2={X0 + DX * 5} y2={Y0 + r * DY} className="stroke-muted" strokeWidth={0.8} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={`s${i}`} x1={X0 + i * DX} y1={Y0} x2={X0 + i * DX} y2={Y0 + 4 * DY} className="stroke-muted" strokeWidth={0.8} />
      ))}
      {chord.frets.map((fret, i) => {
        const x = X0 + i * DX
        if (fret < 0) return <text key={i} x={x} y={Y0 - 6} textAnchor="middle" className="fill-muted font-mono text-[8px]">×</text>
        if (fret === 0) return <circle key={i} cx={x} cy={Y0 - 8} r={2.6} fill="none" className="stroke-muted" />
        return <circle key={i} cx={x} cy={Y0 + (fret - base + 0.5) * DY} r={4} className="fill-brass" />
      })}
    </svg>
  )
}

export function Milestone({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-r-md border-l-4 border-brass bg-brass-soft px-3 py-2 text-sm">
      <b className="block font-mono text-xs tracking-wider text-brass uppercase">Hito</b>
      {children}
    </div>
  )
}

export const buttonClass = {
  primary: 'inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-bold text-bg disabled:opacity-50',
  secondary: 'inline-flex items-center gap-2 rounded-lg border-[1.5px] border-line px-4 py-2.5 text-sm font-bold hover:border-ink disabled:opacity-50',
  brass: 'inline-flex items-center gap-2 rounded-full bg-brass px-5 py-3 font-bold text-brass-ink',
} as const

export function SavedHint({ synced }: { synced: boolean }) {
  return (
    <span className="text-sm text-muted">
      {synced ? 'Guardado en tu cuenta' : CLERK_ENABLED ? 'Guardado en este navegador. Inicia sesión para no perderlo.' : 'Guardado en este navegador'}
    </span>
  )
}
