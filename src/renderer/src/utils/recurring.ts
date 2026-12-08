import type { RecurringExpense } from '../../../shared/types'

const DAY_MS = 86400_000

/** Échéances d'une récurrence entre `from` et `to`, au pas de son intervalle médian.
 *  Une échéance déjà passée sans paiement n'est pas « à venir » : on repart de la suivante. */
export function upcomingDates(item: Pick<RecurringExpense, 'lastDate' | 'intervalDays'>, from: Date, to: Date): Date[] {
  const step = Math.max(1, item.intervalDays) * DAY_MS
  let t = new Date(item.lastDate).getTime() + step
  if (t < from.getTime()) t += Math.ceil((from.getTime() - t) / step) * step
  const out: Date[] = []
  for (; t <= to.getTime() && out.length < 1000; t += step) out.push(new Date(t))
  return out
}

/** Virement d'épargne programmé : sort des comptes suivis (utile au prévisionnel)
 *  mais n'est pas un coût. */
export function isSavings(item: Pick<RecurringExpense, 'category'>): boolean {
  return item.category?.startsWith('Épargne') ?? false
}
