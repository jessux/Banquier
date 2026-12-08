import { HttpsProxyAgent } from 'https-proxy-agent'
import { session } from 'electron'
import { fetch as undiciFetch, Agent, ProxyAgent, type Dispatcher } from 'undici'

let _configuredProxy: string | undefined
let _insecureTls = false

/** Appelé depuis ipc.ts lors du chargement et de la sauvegarde des paramètres. */
export function setConfiguredProxy(url: string | undefined, insecureTls = false): void {
  _configuredProxy = url || undefined
  _insecureTls = insecureTls
}

export function isInsecureTls(): boolean {
  return _insecureTls
}

/** Les proxys d'entreprise qui inspectent le TLS installent leur racine dans le
 *  magasin du système, auquel index.ts fait confiance : la vérification reste donc
 *  active, sauf si l'utilisateur l'a désactivée explicitement dans les paramètres. */
export const CERT_ERROR = /CERT|SELF_SIGNED|UNABLE_TO_VERIFY/i
export const CERT_HINT =
  "Certificat HTTPS refusé. Derrière un proxy d'entreprise, activez « Accepter les certificats non vérifiés » dans Paramètres > Réseau."

/**
 * Résout l'agent proxy à utiliser pour une URL donnée.
 * 1. Proxy configuré manuellement dans les paramètres (prioritaire)
 * 2. Variable d'environnement HTTPS_PROXY / HTTP_PROXY
 * 3. Proxy système Windows via Electron (PAC/WPAD/Options Internet)
 * 4. undefined → connexion directe
 */
export async function resolveAgent(url: string): Promise<HttpsProxyAgent<string> | undefined> {
  const proxyUrl = _configuredProxy || process.env.HTTPS_PROXY || process.env.HTTP_PROXY
  if (proxyUrl) return new HttpsProxyAgent(proxyUrl, { rejectUnauthorized: !_insecureTls })

  try {
    const pac = await session.defaultSession.resolveProxy(url)
    const first = pac.split(';')[0].trim()
    const m = first.match(/^(?:PROXY|HTTPS|SOCKS5?)\s+(.+)$/i)
    if (m) {
      const scheme = first.toUpperCase().startsWith('SOCKS') ? 'socks5' : 'http'
      return new HttpsProxyAgent<string>(`${scheme}://${m[1]}`, { rejectUnauthorized: !_insecureTls })
    }
  } catch {
    // session non disponible (tests, démarrage anticipé) — ignoré
  }
  return undefined
}

/**
 * Équivalent de resolveAgent pour les clients basés sur fetch/undici
 * (SDK OpenAI utilisé par LangChain). Même ordre de résolution.
 */
async function resolveDispatcher(url: string): Promise<Dispatcher | undefined> {
  const tlsOpts = { rejectUnauthorized: !_insecureTls }
  const proxyUrl = _configuredProxy || process.env.HTTPS_PROXY || process.env.HTTP_PROXY
  if (proxyUrl) return new ProxyAgent({ uri: proxyUrl, requestTls: tlsOpts, proxyTls: tlsOpts })

  try {
    const pac = await session.defaultSession.resolveProxy(url)
    const first = pac.split(';')[0].trim()
    const m = first.match(/^(?:PROXY|HTTPS)\s+(.+)$/i)
    if (m) {
      return new ProxyAgent({ uri: `http://${m[1]}`, requestTls: tlsOpts, proxyTls: tlsOpts })
    }
  } catch {
    // session non disponible (tests, démarrage anticipé) — ignoré
  }
  return undefined
}

/** fetch proxifié (proxy configuré, variable d'environnement ou proxy système). */
export async function proxyFetch(
  input: Parameters<typeof undiciFetch>[0],
  init?: Parameters<typeof undiciFetch>[1]
): ReturnType<typeof undiciFetch> {
  const dispatcher = (await resolveDispatcher(String(input)))
    ?? (_insecureTls ? new Agent({ connect: { rejectUnauthorized: false } }) : undefined)
  try {
    return await undiciFetch(input, { ...init, dispatcher })
  } catch (err: unknown) {
    const cause = (err as { cause?: NodeJS.ErrnoException }).cause
    const code = cause?.code ?? (err as NodeJS.ErrnoException).code ?? ''
    if (CERT_ERROR.test(code)) throw new Error(CERT_HINT, { cause: err })
    throw err
  }
}
