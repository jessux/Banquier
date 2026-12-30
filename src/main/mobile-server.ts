import http from 'http'
import crypto from 'crypto'
import dgram from 'dgram'
import QRCode from 'qrcode'
import * as db from './database'
import { localDate } from '../shared/dates'
import type { FamilleConfig, LienUtile, MobileServerInfo, Settings } from '../shared/types'
import page from './famille.html?raw'

// Dashboard famille : servi sur le réseau local uniquement (pas d'UPnP, IPv4 seulement).
// Le jeton est permanent pour que le favori du téléphone survive aux redémarrages ;
// « Désactiver » dans les paramètres le révoque.

/** Sous-ensemble d'electron-store utilisé ici (remplaçable dans les tests). */
export interface FamilleStore {
  get(key: 'settings'): Settings
  get(key: 'famille'): FamilleConfig | undefined
  set(key: 'famille', value: FamilleConfig): void
}

// ponytail: port fixe, sinon le favori casse. À rendre réglable si 8787 est déjà pris chez quelqu'un.
const PORT = 8787
const MOIS_AFFICHES = 13

export const LIENS_PAR_DEFAUT: LienUtile[] = [
  { groupe: 'Santé', nom: 'Ameli', url: 'https://assure.ameli.fr' },
  { groupe: 'Santé', nom: 'Doctolib', url: 'https://www.doctolib.fr' },
  { groupe: 'Santé', nom: 'Mon espace santé', url: 'https://www.monespacesante.fr' },
  { groupe: 'Enfants et aides', nom: 'CAF', url: 'https://www.caf.fr' },
  { groupe: 'Enfants et aides', nom: 'MSA', url: 'https://www.msa.fr' },
  { groupe: 'Enfants et aides', nom: 'Pajemploi', url: 'https://www.pajemploi.urssaf.fr' },
  { groupe: 'Administratif', nom: 'Impôts', url: 'https://www.impots.gouv.fr' },
  { groupe: 'Administratif', nom: 'Service-Public', url: 'https://www.service-public.gouv.fr' },
  { groupe: 'Administratif', nom: 'FranceConnect', url: 'https://www.franceconnect.gouv.fr' }
]

let server: http.Server | null = null
let info: MobileServerInfo | null = null

/** Adresse de l'interface qui mène à la box. `os.networkInterfaces()` peut renvoyer
 *  d'abord une carte virtuelle (Hyper-V, VPN), injoignable depuis un téléphone. */
function getLocalIp(): Promise<string> {
  return new Promise((resolve) => {
    const sock = dgram.createSocket('udp4')
    const done = (ip: string): void => { sock.close(); resolve(ip) }
    sock.once('error', () => done('127.0.0.1'))
    // connect() UDP n'envoie aucun paquet : il fait seulement choisir la route.
    sock.connect(53, '192.0.2.1', () => done(sock.address().address))
  })
}

/** Épargne et virements entre comptes : de l'argent déplacé, pas dépensé. */
function categoriesHorsDepenses(): string[] {
  const parents = [...db.getCategoryPaths(), ...db.getDistinctCategories()].map((c) => c.split(' > ')[0])
  return [...new Set(parents)].filter((c) => /^(épargne|virements? internes?)$/i.test(c))
}

/** Totaux par mois et par catégorie. Volontairement ni opérations, ni soldes, ni comptes. */
export function donneesFamille(settings: Partial<Settings>, liens: LienUtile[]): object {
  const aujourdhui = localDate()
  const derniere = db.getTransactions({ limit: 1 })[0]?.date ?? aujourdhui
  const fin = derniere < aujourdhui ? derniere : aujourdhui
  const exclues = categoriesHorsDepenses()
  const [annee, mois] = fin.split('-').map(Number)

  return {
    currency: settings.currency || 'EUR',
    locale: settings.locale || 'fr-FR',
    donneesAu: fin,
    budgets: db.getBudgets().map((b) => ({ categorie: b.category, montant: b.amount })),
    mois: Array.from({ length: MOIS_AFFICHES }, (_, i) => {
      const m = localDate(new Date(annee, mois - MOIS_AFFICHES + i, 1)).slice(0, 7)
      const categories = db.getCategoryStatsGrouped(`${m}-01`, `${m}-31`, exclues).map((c) => ({
        nom: c.category,
        total: c.total,
        sous: c.subcategories.map((s) => ({ nom: s.category, total: s.total }))
      }))
      return { mois: m, total: categories.reduce((somme, c) => somme + c.total, 0), categories }
    }),
    liens
  }
}

/** Valide la liste envoyée par la page ; null si elle est invalide. */
export function validerLiens(data: unknown): LienUtile[] | null {
  if (!Array.isArray(data) || data.length > 100) return null
  const liens: LienUtile[] = []
  for (const l of data as Partial<LienUtile>[]) {
    const nom = typeof l?.nom === 'string' ? l.nom.trim() : ''
    const groupe = typeof l?.groupe === 'string' ? l.groupe.trim() : ''
    if (!nom || nom.length > 60 || !groupe || groupe.length > 60 || typeof l?.url !== 'string') return null
    if (!URL.canParse(l.url)) return null
    const url = new URL(l.url)
    // http(s) seulement : un lien « javascript: » s'exécuterait dans la page.
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    liens.push({ nom, groupe, url: url.href })
  }
  return liens
}

async function lireCorps(req: http.IncomingMessage): Promise<string> {
  let corps = ''
  for await (const morceau of req) {
    corps += morceau
    if (corps.length > 64 * 1024) throw new Error('Requête trop volumineuse')
  }
  return corps
}

function sendJson(res: http.ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(data))
}

export async function handleRequest(req: http.IncomingMessage, res: http.ServerResponse, store: FamilleStore): Promise<void> {
  const { pathname } = new URL(req.url || '/', 'http://localhost')

  if (pathname === '/' && req.method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'"
    })
    res.end(page)
    return
  }

  const famille = store.get('famille') ?? {}
  if (!famille.token || req.headers['x-token'] !== famille.token) {
    sendJson(res, 401, { error: 'Accès refusé' })
    return
  }

  if (pathname === '/api/famille' && req.method === 'GET') {
    sendJson(res, 200, donneesFamille(store.get('settings'), famille.liens ?? LIENS_PAR_DEFAUT))
    return
  }

  if (pathname === '/api/liens' && req.method === 'PUT') {
    let liens: LienUtile[] | null = null
    try { liens = validerLiens(JSON.parse(await lireCorps(req))) } catch { /* JSON invalide ou trop gros */ }
    if (!liens) {
      sendJson(res, 400, { error: 'Lien invalide : il faut un nom et une adresse http(s).' })
      return
    }
    store.set('famille', { ...famille, liens })
    sendJson(res, 200, liens)
    return
  }

  sendJson(res, 404, { error: 'Introuvable' })
}

export async function startMobileServer(store: FamilleStore): Promise<MobileServerInfo> {
  if (server) await stopMobileServer()

  const famille = store.get('famille') ?? {}
  const token = famille.token ?? crypto.randomBytes(16).toString('hex')
  if (!famille.token) store.set('famille', { ...famille, token })

  const s = http.createServer((req, res) => {
    handleRequest(req, res, store).catch((err) => {
      console.error('[famille]', err)
      if (!res.headersSent) sendJson(res, 500, { error: 'Erreur interne' })
      else res.end()
    })
  })
  await new Promise<void>((resolve, reject) => {
    s.once('error', reject)
    s.listen(PORT, '0.0.0.0', resolve)
  })
  server = s

  // Jeton après le # : il n'est ni envoyé dans l'URL des requêtes, ni journalisé.
  const url = `http://${await getLocalIp()}:${PORT}/#${token}`
  info = { url, qrSvg: await QRCode.toString(url, { type: 'svg', margin: 1 }), port: PORT, running: true }
  return info
}

export async function stopMobileServer(): Promise<void> {
  const s = server
  server = null
  info = null
  if (!s) return
  s.closeAllConnections()
  await new Promise<void>((resolve) => s.close(() => resolve()))
}

/** Rend l'ancien lien inutilisable ; le prochain démarrage en crée un nouveau. */
export function revoquerJeton(store: FamilleStore): void {
  store.set('famille', { ...store.get('famille'), token: undefined })
}

export function getMobileServerInfo(): MobileServerInfo | null {
  return info
}
