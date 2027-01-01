import type { PowensBank } from './types'

/** Une banque rattachée par l'utilisateur. `state` vaut null quand tout va bien ;
 *  `last_update` est renseigné dès que Powens a fini de rapatrier les données. */
export interface PowensConnection {
  id: number
  id_connector?: number
  state?: string | null
  error?: string | null
  error_message?: string | null
  last_update?: string | null
  active?: boolean
  connector?: { name?: string }
}

/** Traduction des états d'erreur Powens en messages actionnables. Ces états
 *  bloquent la récupération des transactions : sans les remonter, l'app afficherait
 *  « 0 transaction » sans que l'utilisateur puisse comprendre pourquoi. */
const CONNECTION_STATE_LABELS: Record<string, string> = {
  wrongpass: 'identifiants refusés par la banque — reconnectez-la',
  additionalInformationNeeded: 'la banque demande une information supplémentaire',
  actionNeeded: 'une action est requise sur le site de votre banque',
  SCARequired: 'authentification forte à revalider',
  webauthRequired: 'reconnexion à la banque nécessaire',
  decoupled: "validation en attente dans l'application de votre banque",
  passwordExpired: 'mot de passe bancaire expiré',
  websiteUnavailable: 'site de la banque temporairement indisponible',
  rateLimiting: 'trop de tentatives, réessayez dans quelques minutes',
  bug: 'erreur technique côté Powens'
}

/** Pannes qui passent toutes seules : se reconnecter n'y changerait rien. */
const TEMPORARY_STATES = ['websiteUnavailable', 'rateLimiting', 'bug']

/** `validating` signifie que Powens est encore en train de synchroniser : ce n'est
 *  pas une erreur, juste une attente. */
export type ConnectionStatus = 'ok' | 'syncing' | 'error'

export function classifyConnection(c: PowensConnection): ConnectionStatus {
  if (c.state === 'validating') return 'syncing'
  if (c.state) return 'error'
  return c.last_update ? 'ok' : 'syncing'
}

function stateLabel(c: PowensConnection): string {
  return (c.state && CONNECTION_STATE_LABELS[c.state]) || c.error_message || c.state || 'erreur inconnue'
}

/** Message lisible pour une connexion en erreur, préfixé du nom de la banque. */
export function connectionErrorLabel(c: PowensConnection): string {
  return `${c.connector?.name ? `${c.connector.name} : ` : ''}${stateLabel(c)}`
}

/** État des banques tel qu'affiché dans les Paramètres. `accountNames` distingue
 *  deux accès à la même banque (deux titulaires, par exemple). */
export function toBanks(
  connections: PowensConnection[],
  accountNames: (connectionId: number) => string[]
): PowensBank[] {
  return connections
    .filter((c) => c.active !== false)
    .map((c) => {
      const failing = classifyConnection(c) === 'error'
      return {
        id: c.id,
        name: c.connector?.name ?? 'Banque',
        accounts: accountNames(c.id),
        problem: failing ? stateLabel(c) : null,
        renewable: failing && !TEMPORARY_STATES.includes(c.state ?? ''),
        lastUpdate: c.last_update ?? null
      }
    })
}

/** Deux jours avant une date Powens (« AAAA-MM-JJ HH:MM:SS ») : marge pour les
 *  opérations que la banque date après coup. */
export function twoDaysBefore(date: string): string {
  return new Date(Date.parse(`${date.slice(0, 10)}T00:00:00Z`) - 2 * 86400000).toISOString().slice(0, 10)
}

/**
 * Recule la date de départ d'un import quand une banque se remet à répondre.
 *
 * La synchro courante part de la dernière transaction connue, toutes banques
 * confondues : si une seule banque reste muette dix jours pendant que les autres
 * avancent, ses dix jours manquants ne seraient jamais demandés.
 */
export function catchUpDate(
  minDate: string | undefined,
  known: PowensBank[],
  connections: PowensConnection[]
): string | undefined {
  if (!minDate) return minDate
  return connections.reduce((min, c) => {
    const before = known.find((b) => b.id === c.id)?.lastUpdate
    if (!before || !c.last_update || c.last_update <= before) return min
    const since = twoDaysBefore(before)
    return since < min ? since : min
  }, minDate)
}
