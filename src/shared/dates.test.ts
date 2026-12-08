import { describe, it, expect } from 'vitest'
import { localDate } from './dates'

describe('localDate', () => {
  it('garde le jour local aux bornes de mois', () => {
    expect(localDate(new Date(2026, 10, 1))).toBe('2026-11-01')
    expect(localDate(new Date(2026, 10, 30, 23, 59))).toBe('2026-11-30')
    expect(localDate(new Date(2026, 0, 1, 0, 0))).toBe('2026-01-01')
  })
})
