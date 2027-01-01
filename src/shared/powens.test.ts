import { describe, expect, it } from 'vitest'
import { catchUpDate, toBanks, type PowensConnection } from './powens'

const ca: PowensConnection = {
  id: 1,
  state: 'webauthRequired',
  last_update: '2026-12-22 19:32:00',
  connector: { name: 'Crédit Agricole' }
}
const bnp: PowensConnection = { id: 34, state: null, last_update: '2027-01-01 02:42:00', connector: { name: 'BNP' } }
const noNames = (): string[] => []

describe('toBanks', () => {
  it('signale un accès expiré et le dit renouvelable', () => {
    const [b] = toBanks([ca], () => ['Compte joint'])
    expect(b).toMatchObject({ id: 1, name: 'Crédit Agricole', accounts: ['Compte joint'], renewable: true })
    expect(b.problem).toBeTruthy()
  })

  it('ne signale rien pour une banque saine ou en cours de synchro', () => {
    const banks = toBanks([bnp, { ...bnp, id: 35, state: 'validating' }], noNames)
    expect(banks.map((b) => [b.problem, b.renewable])).toEqual([[null, false], [null, false]])
  })

  it('ne propose pas de renouveler lors d’une panne passagère', () => {
    const [b] = toBanks([{ ...ca, state: 'websiteUnavailable' }], noNames)
    expect(b.problem).toBeTruthy()
    expect(b.renewable).toBe(false)
  })

  it('ignore une connexion désactivée', () => {
    expect(toBanks([{ ...ca, active: false }], noNames)).toEqual([])
  })
})

describe('catchUpDate', () => {
  const known = toBanks([ca, bnp], noNames)

  it('remonte à la dernière réponse de la banque qui vient de revenir', () => {
    const back = { ...ca, state: null, last_update: '2027-01-02 10:00:00' }
    expect(catchUpDate('2026-12-30', known, [back, bnp])).toBe('2026-12-20')
  })

  it('ne change rien tant que la banque reste muette', () => {
    expect(catchUpDate('2026-12-30', known, [ca, bnp])).toBe('2026-12-30')
  })

  it('ne raccourcit jamais la période, et laisse un import complet complet', () => {
    const next = { ...bnp, last_update: '2027-01-02 02:42:00' }
    expect(catchUpDate('2026-12-25', known, [next])).toBe('2026-12-25')
    expect(catchUpDate(undefined, known, [next])).toBeUndefined()
  })
})
