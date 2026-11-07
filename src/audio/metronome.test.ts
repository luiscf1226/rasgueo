import { describe, expect, it } from 'vitest'
import { tapTempo } from './metronome'

describe('tap tempo', () => {
  it('promedia los últimos toques', () => {
    expect(tapTempo([0, 500, 1000, 1500])).toBe(120)
    expect(tapTempo([0, 1000])).toBe(60)
  })
  it('necesita dos toques y olvida pausas largas', () => {
    expect(tapTempo([1000])).toBeNull()
    expect(tapTempo([0, 5000, 5500])).toBe(120)
  })
})
