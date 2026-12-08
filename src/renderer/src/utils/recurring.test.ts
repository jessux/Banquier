import { describe, it, expect } from 'vitest'
import { upcomingDates, isSavings } from './recurring'

describe('upcomingDates', () => {
  const day = (s: string): Date => new Date(`${s}T00:00:00Z`)

  it('saute les échéances passées sans paiement', () => {
    const d = upcomingDates({ lastDate: '2026-09-01', intervalDays: 30 }, day('2026-12-08'), day('2027-01-31'))
    expect(d.map((x) => x.toISOString().slice(0, 10))).toEqual(['2026-12-30', '2027-01-29'])
  })

  it("garde l'échéance du jour et s'arrête à l'horizon", () => {
    const d = upcomingDates({ lastDate: '2026-11-08', intervalDays: 30 }, day('2026-12-08'), day('2026-12-20'))
    expect(d.map((x) => x.toISOString().slice(0, 10))).toEqual(['2026-12-08'])
  })

  it("repère l'épargne par sa catégorie", () => {
    expect(isSavings({ category: 'Épargne > Virement épargne' })).toBe(true)
    expect(isSavings({ category: 'Restaurants > Fast-food' })).toBe(false)
    expect(isSavings({ category: null })).toBe(false)
  })
})
