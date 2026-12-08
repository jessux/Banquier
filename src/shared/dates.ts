/** Date locale AAAA-MM-JJ. `toISOString()` passe en UTC : en France (UTC+1/+2),
 *  le 1er du mois à minuit local devient la veille, et les bornes de mois sautent d'un jour. */
export function localDate(d: Date = new Date()): string {
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
