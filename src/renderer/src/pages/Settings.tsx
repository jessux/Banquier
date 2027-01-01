import { useEffect, useRef, useState } from 'react'
import CategorizationPanel from '../components/CategorizationPanel'
import { dismiss as dismissPowensJob, startConnect, startSync, usePowensJob } from '../utils/powensJob'
import type {
  Settings,
  MobileServerInfo,
  NotificationsStatus,
  BackgroundSyncStatus,
  PowensStatus
} from '../../../shared/types'
import type { Account } from '../../../shared/types'
import { localDate } from '../../../shared/dates'

const CURRENCIES = ['EUR', 'USD', 'CHF', 'GBP', 'CAD']

export default function SettingsPage(): JSX.Element {
  const [settings, setSettings] = useState<Settings>({
    openrouterApiKey: '',
    openrouterModel: 'openrouter/free',
    currency: 'EUR',
    locale: 'fr-FR'
  })
  const [saved, setSaved] = useState(false)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [newAccount, setNewAccount] = useState({ name: '', bank: '', currency: 'EUR' })
  const [accountSaved, setAccountSaved] = useState(false)
  const [editingAccount, setEditingAccount] = useState<{ id: number; name: string } | null>(null)
  const [showKey, setShowKey] = useState(false)
  const [exportStatus, setExportStatus] = useState<'idle' | 'ok' | 'err'>('idle')
  const [restoreStep, setRestoreStep] = useState<0 | 1>(0)
  const [restoreStatus, setRestoreStatus] = useState<'idle' | 'err'>('idle')
  const [restoreError, setRestoreError] = useState('')
  const [clearStep, setClearStep] = useState<0 | 1 | 2>(0)
  const [clearBusy, setClearBusy] = useState(false)
  const [appVersion, setAppVersion] = useState('')
  const [updateChecking, setUpdateChecking] = useState(false)
  const [updateResult, setUpdateResult] = useState<{ status: string; version?: string; message?: string } | null>(null)
  const [deletingAccountId, setDeletingAccountId] = useState<number | null>(null)
  const [editingCurrency, setEditingCurrency] = useState<{ id: number; currency: string } | null>(null)
  const [editingFxRate, setEditingFxRate] = useState<{ id: number; rate: string } | null>(null)
  const [mobileServer, setMobileServer] = useState<MobileServerInfo | null>(null)
  const [mobileLoading, setMobileLoading] = useState(false)
  const [mobileError, setMobileError] = useState('')
  const [urlCopied, setUrlCopied] = useState(false)
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [models, setModels] = useState<{ id: string; name: string; free: boolean }[]>([])

  // Catalogue OpenRouter (public, sans clé) pour proposer des modèles qui existent
  // vraiment ; en cas d'échec le champ reste une saisie libre.
  useEffect(() => {
    fetch('https://openrouter.ai/api/v1/models')
      .then((r) => r.json())
      .then((j: { data?: { id: string; name: string; pricing?: { prompt?: string } }[] }) =>
        setModels((j.data ?? []).map((m) => ({ id: m.id, name: m.name, free: Number(m.pricing?.prompt ?? 1) === 0 })))
      )
      .catch(() => {})
  }, [])

  useEffect(() => {
    window.api.getMobileServerStatus().then(setMobileServer).catch(() => {})
  }, [])

  // Powens — l'avancement vient du job partagé, qui survit au changement de page.
  const powensJob = usePowensJob()
  const powensBusy =
    powensJob.phase === 'webview' || powensJob.phase === 'waiting' || powensJob.phase === 'importing'
  const [powens, setPowens] = useState<PowensStatus>({ configured: false, connected: false })
  const [showSyncModal, setShowSyncModal] = useState(false)

  // Notifications système — null tant que non chargé, et sur desktop où
  // window.api.notifications est absent (la section entière est alors masquée).
  const [notif, setNotif] = useState<NotificationsStatus | null>(null)
  const [notifBusy, setNotifBusy] = useState(false)

  // Surveillance en arrière-plan — même logique : null hors mobile, section masquée.
  const [bgSync, setBgSync] = useState<BackgroundSyncStatus | null>(null)
  const [bgSyncBusy, setBgSyncBusy] = useState(false)
  const [syncMinDate, setSyncMinDate] = useState(() => {
    const d = new Date(); d.setMonth(d.getMonth() - 1); return localDate(d)
  })
  const [syncMaxDate, setSyncMaxDate] = useState(() => localDate())
  const [powensFirstDate, setPowensFirstDate] = useState<string | null>(null)

  useEffect(() => {
    window.api.getSettings().then(setSettings)
    window.api.getAccounts().then(setAccounts)
    window.api.powensStatus().then(setPowens)
    window.api.getAppVersion().then(setAppVersion)
    window.api.notifications?.status().then(setNotif).catch(() => {})
    window.api.backgroundSync
      ?.status()
      .then((s) => setBgSync(s.supported ? s : null))
      .catch(() => {})
  }, [])

  const updateNotifications = async (action: () => Promise<NotificationsStatus>): Promise<void> => {
    setNotifBusy(true)
    try {
      setNotif(await action())
    } catch (err) {
      console.error('[notifications]', err)
    } finally {
      setNotifBusy(false)
    }
  }

  const updateBackgroundSync = async (
    action: () => Promise<BackgroundSyncStatus>
  ): Promise<void> => {
    setBgSyncBusy(true)
    try {
      const next = await action()
      // Runner devenu injoignable : on masque la section plutôt que d'afficher un
      // état dont plus rien ne garantit qu'il reflète la réalité.
      setBgSync(next.supported ? next : null)
    } catch (err) {
      console.error('[background-sync]', err)
    } finally {
      setBgSyncBusy(false)
    }
  }

  const requestNotifications = (): void => {
    void updateNotifications(async () => {
      const next = await window.api.notifications!.request()
      if (next.granted) await window.api.notifications!.test()
      return next
    })
  }

  // Le job Powens n'est plus attendu ici : il tourne en fond et publie son
  // avancement. La page reste utilisable pendant la synchronisation, qui peut
  // durer plusieurs minutes le temps que la banque réponde.
  const connectPowens = (): void => {
    void startConnect()
  }

  const syncPowens = (minDate?: string, maxDate?: string): void => {
    void startSync(minDate, maxDate)
  }

  // Rafraîchit comptes/état/profondeur d'historique dès qu'une synchro aboutit.
  useEffect(() => {
    if (powensJob.phase !== 'done' || !powensJob.result) return
    window.api.powensStatus().then(setPowens)
    window.api.getAccounts().then(setAccounts)
    // La banque vient peut-être d'être rattachée : la surveillance de fond passe
    // alors de « rien à observer » à configurable, et son compteur d'attente à zéro.
    window.api.backgroundSync
      ?.status()
      .then((st) => setBgSync(st.supported ? st : null))
      .catch(() => {})
    if (powensJob.result.firstDate) {
      setPowensFirstDate(powensJob.result.firstDate)
      setSyncMinDate(powensJob.result.firstDate)
    }
  }, [powensJob.phase, powensJob.result])

  const disconnectPowens = async (): Promise<void> => {
    await window.api.powensDisconnect()
    window.api.powensStatus().then(setPowens)
    // La surveillance de fond vient d'être coupée côté runner : la section doit
    // repasser sur « rattachez d'abord une banque » au lieu d'afficher un
    // interrupteur qui n'agit plus sur rien.
    window.api.backgroundSync
      ?.status()
      .then((st) => setBgSync(st.supported ? st : null))
      .catch(() => {})
    dismissPowensJob()
  }

  const toggleMobileServer = async (): Promise<void> => {
    setMobileLoading(true)
    setMobileError('')
    try {
      if (mobileServer) {
        await window.api.stopMobileServer()
        setMobileServer(null)
      } else {
        setMobileServer(await window.api.startMobileServer())
      }
      // Sinon « Enregistrer » réécrirait l'ancienne valeur et la page ne redémarrerait plus.
      setSettings((s) => ({ ...s, mobileServerEnabled: !mobileServer }))
    } catch (e) {
      setMobileError(`Impossible de démarrer la page : ${(e as Error).message}`)
    } finally {
      setMobileLoading(false)
    }
  }

  const copyUrl = (): void => {
    if (!mobileServer) return
    navigator.clipboard.writeText(mobileServer.url)
    setUrlCopied(true)
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current)
    copyTimeoutRef.current = setTimeout(() => setUrlCopied(false), 2000)
  }

  const save = async (): Promise<void> => {
    await window.api.saveSettings(settings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const clearAllTransactions = async (): Promise<void> => {
    if (clearStep === 0) { setClearStep(1); return }
    setClearBusy(true)
    try {
      await window.api.clearAllTransactions()
      setClearStep(0)
    } finally {
      setClearBusy(false)
    }
  }

  const doRestore = async (): Promise<void> => {
    if (restoreStep === 0) { setRestoreStep(1); return }
    setRestoreStatus('idle')
    const result = await window.api.restoreDb()
    if (!result.success) {
      setRestoreStatus('err')
      setRestoreError(result.error ?? 'Erreur inconnue')
      setRestoreStep(0)
    }
    // Si succès, la fenêtre se recharge automatiquement côté main
  }

  const doExport = async (type: 'db' | 'csv'): Promise<void> => {
    const result = await (type === 'db' ? window.api.exportDb() : window.api.exportCsv())
    if (result.success) {
      setExportStatus('ok')
      setTimeout(() => setExportStatus('idle'), 2500)
    }
  }

  const addAccount = async (): Promise<void> => {
    if (!newAccount.name) return
    await window.api.createAccount(newAccount.name, newAccount.bank, newAccount.currency)
    setNewAccount({ name: '', bank: '', currency: 'EUR' })
    setAccountSaved(true)
    setTimeout(() => setAccountSaved(false), 2000)
    window.api.getAccounts().then(setAccounts)
  }

  const saveAccountName = async (): Promise<void> => {
    if (!editingAccount || !editingAccount.name.trim()) return
    await window.api.renameAccount(editingAccount.id, editingAccount.name.trim())
    setEditingAccount(null)
    window.api.getAccounts().then(setAccounts)
  }

  const deleteAccount = async (id: number): Promise<void> => {
    await window.api.deleteAccount(id)
    setDeletingAccountId(null)
    window.api.getAccounts().then(setAccounts)
  }

  const saveCurrency = async (): Promise<void> => {
    if (!editingCurrency) return
    await window.api.updateAccountCurrency(editingCurrency.id, editingCurrency.currency)
    setEditingCurrency(null)
    window.api.getAccounts().then(setAccounts)
  }

  const saveFxRate = async (): Promise<void> => {
    if (!editingFxRate) return
    const rate = parseFloat(editingFxRate.rate.replace(',', '.'))
    if (isNaN(rate) || rate <= 0) return
    await window.api.updateAccountFxRate(editingFxRate.id, rate)
    setEditingFxRate(null)
    window.api.getAccounts().then(setAccounts)
  }

  const checkForUpdates = async (): Promise<void> => {
    setUpdateChecking(true)
    setUpdateResult(null)
    try {
      const result = await window.api.checkForUpdates()
      setUpdateResult(result)
    } finally {
      setUpdateChecking(false)
    }
  }

  return (
    <>
    <div style={{ maxWidth: 600 }}>
      <div className="page-header">
        <h1 className="page-title">Paramètres</h1>
      </div>

      {/* LLM */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 16 }}>OpenRouter (LLM)</h3>
        <div className="form-group">
          <label>Clé API OpenRouter</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type={showKey ? 'text' : 'password'}
              value={settings.openrouterApiKey}
              onChange={(e) => setSettings({ ...settings, openrouterApiKey: e.target.value })}
              placeholder="sk-or-v1-..."
            />
            <button className="btn btn-secondary" style={{ flexShrink: 0 }} onClick={() => setShowKey(!showKey)}>
              {showKey ? '🙈' : '👁️'}
            </button>
          </div>
          <p className="text-muted text-sm" style={{ marginTop: 4 }}>Obtenez une clé sur openrouter.ai</p>
        </div>
        <div className="form-group">
          <label>Modèle</label>
          <input
            list="openrouter-models"
            value={settings.openrouterModel}
            onChange={(e) => setSettings({ ...settings, openrouterModel: e.target.value })}
            placeholder="ex: openrouter/free"
          />
          <datalist id="openrouter-models">
            <option value="openrouter/free">Auto (gratuit)</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.free ? `${m.name} · gratuit` : m.name}</option>)}
          </datalist>
          <p className="text-muted text-sm" style={{ marginTop: 4 }}>
            {models.length > 0
              ? `Commencez à taper pour choisir parmi les ${models.length} modèles OpenRouter (« free » pour les gratuits).`
              : 'Identifiant OpenRouter du modèle, ex : openrouter/free, anthropic/claude-haiku-4-5.'}
          </p>
        </div>
      </div>

      {/* Réseau */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 16 }}>Réseau</h3>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Proxy HTTP/HTTPS</label>
          <input
            value={settings.proxyUrl ?? ''}
            onChange={(e) => setSettings({ ...settings, proxyUrl: e.target.value })}
            placeholder="http://proxy.entreprise.com:8080"
          />
          <p className="text-muted text-sm" style={{ marginTop: 4 }}>
            Laisser vide pour la détection automatique. À renseigner si vous êtes derrière un proxy d'entreprise.
          </p>
        </div>
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 14, fontSize: 13, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={settings.insecureTls ?? false}
            onChange={(e) => setSettings({ ...settings, insecureTls: e.target.checked })}
            style={{ accentColor: 'var(--accent)', marginTop: 2 }}
          />
          <span>
            Accepter les certificats HTTPS non vérifiés
            <span className="text-muted text-sm" style={{ display: 'block', marginTop: 2 }}>
              À n'activer que si votre proxy d'entreprise bloque encore les connexions : cette option désactive
              une protection contre l'interception de vos données bancaires. Redémarrage requis.
            </span>
          </span>
        </label>
      </div>

      {/* Préférences */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 16 }}>Préférences</h3>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Devise</label>
            <select value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })}>
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Locale</label>
            <select value={settings.locale} onChange={(e) => setSettings({ ...settings, locale: e.target.value })}>
              <option value="fr-FR">Français (FR)</option>
              <option value="fr-BE">Français (BE)</option>
              <option value="fr-CH">Français (CH)</option>
              <option value="en-US">English (US)</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Thème</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['dark', 'light'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={settings.theme === t || (!settings.theme && t === 'dark') ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{ flex: 1 }}
                  onClick={() => {
                    setSettings((s) => ({ ...s, theme: t }))
                    document.documentElement.setAttribute('data-theme', t)
                  }}
                >
                  {t === 'dark' ? '🌙 Sombre' : '☀️ Clair'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <button className="btn btn-primary" onClick={save}>{saved ? '✓ Sauvegardé' : 'Sauvegarder'}</button>
      </div>

      {/* Notifications système — Android uniquement */}
      {notif && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 4 }}>Notifications</h3>
          <p className="text-muted text-sm" style={{ marginBottom: 16 }}>
            Notifications système Android : elles s’affichent dans la barre de statut même
            lorsque Banquier est fermé.
          </p>

          {!notif.granted ? (
            <div style={{ padding: '10px 14px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.35)', borderRadius: 8 }}>
              <div style={{ fontSize: 13, marginBottom: 10, color: 'var(--text2)' }}>
                Android n’autorise pas encore Banquier à vous envoyer des notifications.
              </div>
              <button className="btn btn-primary" style={{ fontSize: 13 }} disabled={notifBusy} onClick={requestNotifications}>
                Autoriser les notifications
              </button>
            </div>
          ) : (
            <>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 14 }}>
                <input
                  type="checkbox"
                  checked={notif.enabled}
                  disabled={notifBusy}
                  onChange={(e) => updateNotifications(() => window.api.notifications!.setEnabled(e.target.checked))}
                />
                <span className="text-sm">
                  Me prévenir des nouvelles transactions, budgets dépassés et banques à reconnecter
                </span>
              </label>

              <div className="form-group" style={{ marginBottom: 14, maxWidth: 320 }}>
                <label style={{ fontSize: 12 }}>Rappel quotidien de synchronisation</label>
                <select
                  value={notif.dailyHour ?? ''}
                  disabled={notifBusy || !notif.enabled}
                  onChange={(e) =>
                    updateNotifications(() =>
                      window.api.notifications!.setDailyHour(e.target.value === '' ? null : Number(e.target.value))
                    )
                  }
                >
                  <option value="">Désactivé</option>
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
                  ))}
                </select>
              </div>

              <button
                className="btn btn-secondary"
                style={{ fontSize: 13 }}
                disabled={notifBusy || !notif.enabled}
                onClick={() => window.api.notifications?.test()}
              >
                Envoyer une notification de test
              </button>
            </>
          )}
        </div>
      )}

      {/* Surveillance bancaire en arrière-plan — mobile uniquement */}
      {bgSync && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 4 }}>Surveillance en arrière-plan</h3>
          <p className="text-muted text-sm" style={{ marginBottom: 16 }}>
            Banquier interroge Powens environ toutes les {bgSync.intervalMinutes} minutes,
            même fermé, et vous notifie dès qu’une nouvelle transaction apparaît.
            L’import dans vos comptes, lui, se fait à l’ouverture suivante de l’app :
            la tâche de fond tourne hors de l’application et n’a pas accès à sa base de
            données.
          </p>

          {!bgSync.configured ? (
            <div className="text-muted text-sm">
              Rattachez d’abord une banque (« Agrégation Powens », dans « Comptes bancaires » ci-dessous).
            </div>
          ) : (
            <>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 14 }}>
                <input
                  type="checkbox"
                  checked={bgSync.enabled}
                  disabled={bgSyncBusy}
                  onChange={(e) =>
                    updateBackgroundSync(() => window.api.backgroundSync!.setEnabled(e.target.checked))
                  }
                />
                <span className="text-sm">Surveiller mes comptes en arrière-plan</span>
              </label>

              {bgSync.enabled && (
                <div className="text-muted text-sm" style={{ marginBottom: 14, lineHeight: 1.7 }}>
                  <div>
                    Dernière vérification :{' '}
                    {bgSync.lastCheckAt
                      ? new Date(bgSync.lastCheckAt).toLocaleString(settings.locale || 'fr-FR')
                      : 'aucune pour l’instant'}
                  </div>
                  {bgSync.pendingCount > 0 && (
                    <div>
                      {bgSync.pendingCount} transaction{bgSync.pendingCount > 1 ? 's' : ''} en attente
                      d’import.
                    </div>
                  )}
                  {bgSync.lastError && <div>Dernière erreur : {bgSync.lastError}</div>}
                </div>
              )}

              <button
                className="btn btn-secondary"
                style={{ fontSize: 13 }}
                disabled={bgSyncBusy || !bgSync.enabled}
                onClick={() => updateBackgroundSync(() => window.api.backgroundSync!.checkNow())}
              >
                {bgSyncBusy ? 'Vérification…' : 'Vérifier maintenant'}
              </button>

              {/* Autorisation d'arrière-plan Android. Sans exemption d'optimisation de
                  batterie, la tâche est bien enregistrée mais le Doze la repousse au point
                  qu'elle peut ne jamais se déclencher : c'est donc un avertissement, pas une
                  option de confort. */}
              {bgSync.enabled && bgSync.batteryExempt === false && (
                <div style={{ marginTop: 14, padding: '10px 14px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 8 }}>
                  <div style={{ fontSize: 13, marginBottom: 10, color: 'var(--text2)' }}>
                    Android n’autorise pas encore Banquier à s’exécuter en arrière-plan. La
                    surveillance est active, mais le mode Doze peut repousser les vérifications
                    de plusieurs heures — voire les empêcher tant que le téléphone n’est pas
                    rebranché.
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ fontSize: 13 }}
                    disabled={bgSyncBusy}
                    onClick={() =>
                      updateBackgroundSync(() => window.api.backgroundSync!.requestBatteryExemption())
                    }
                  >
                    Autoriser le fonctionnement en arrière-plan
                  </button>
                </div>
              )}

              {bgSync.enabled && bgSync.batteryExempt === true && (
                <p className="text-muted text-sm" style={{ marginTop: 14, marginBottom: 0 }}>
                  Fonctionnement en arrière-plan autorisé.{' '}
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      void updateBackgroundSync(() => window.api.backgroundSync!.openBatterySettings())
                    }}
                  >
                    Revenir sur cette autorisation
                  </a>
                  . Android reste malgré tout maître de la cadence réelle, et certaines
                  surcouches constructeur ajoutent leurs propres restrictions
                  (voir dontkillmyapp.com).
                </p>
              )}

              {bgSync.enabled && bgSync.batteryExempt === null && (
                <p className="text-muted text-sm" style={{ marginTop: 14, marginBottom: 0 }}>
                  L’OS reste maître de la cadence réelle : économie d’énergie et regroupement
                  des réveils peuvent l’espacer nettement.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* Dashboard famille */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>Dashboard famille</h3>
            <p className="text-muted text-sm">
              Une page web pour voir les dépenses du mois et vos liens utiles depuis n’importe quel appareil de la maison.
              Uniquement en Wi-Fi, quand ce PC est allumé et Banquier ouvert. Elle montre des totaux par catégorie, sans
              les opérations ni les soldes.
            </p>
          </div>
          <button
            className={`btn ${mobileServer ? 'btn-secondary' : 'btn-primary'}`}
            style={{ flexShrink: 0, marginLeft: 16 }}
            onClick={toggleMobileServer}
            disabled={mobileLoading}
          >
            {mobileLoading ? 'Démarrage...' : mobileServer ? 'Désactiver' : 'Activer'}
          </button>
        </div>
        {mobileError && <p className="text-sm" style={{ color: 'var(--red)' }}>{mobileError}</p>}
        {mobileServer && (
          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginTop: 16 }}>
            <div style={{
              flexShrink: 0, background: '#fff', borderRadius: 8, padding: 8,
              border: '1px solid var(--border)', width: 140, height: 140
            }} dangerouslySetInnerHTML={{ __html: mobileServer.qrSvg }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p className="text-sm" style={{ marginBottom: 8, fontWeight: 500 }}>
                Scannez le QR code, puis ajoutez la page à l’écran d’accueil :
              </p>
              <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', fontFamily: 'monospace', fontSize: 11, wordBreak: 'break-all', marginBottom: 8, color: 'var(--text-muted)' }}>
                {mobileServer.url}
              </div>
              <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={copyUrl}>
                {urlCopied ? '✓ Copié' : 'Copier le lien'}
              </button>
              <p className="text-muted text-sm" style={{ marginTop: 8 }}>
                Le lien reste valable après un redémarrage. « Désactiver » l’annule définitivement.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Comptes bancaires + Powens */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 16 }}>Comptes bancaires</h3>

        {accounts.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            {accounts.map((a) => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                {editingAccount?.id === a.id ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                    <input
                      autoFocus
                      value={editingAccount.name}
                      onChange={(e) => setEditingAccount({ id: a.id, name: e.target.value })}
                      onKeyDown={(e) => { if (e.key === 'Enter') saveAccountName(); if (e.key === 'Escape') setEditingAccount(null) }}
                      style={{ flex: 1, maxWidth: 240 }}
                    />
                    <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={saveAccountName} disabled={!editingAccount.name.trim()}>OK</button>
                    <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => setEditingAccount(null)}>✕</button>
                  </div>
                ) : deletingAccountId === a.id ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                    <span style={{ fontSize: 13, color: 'var(--red)', flex: 1 }}>
                      Supprimer <strong>{a.name}</strong> et toutes ses transactions ?
                    </span>
                    <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: 12, borderColor: 'rgba(239,68,68,0.5)', color: 'var(--red)' }} onClick={() => deleteAccount(a.id)}>Confirmer</button>
                    <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => setDeletingAccountId(null)}>Annuler</button>
                  </div>
                ) : editingCurrency?.id === a.id ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'flex-end' }}>
                    <select value={editingCurrency.currency} onChange={(e) => setEditingCurrency({ id: a.id, currency: e.target.value })} style={{ padding: '4px 8px', fontSize: 12 }}>
                      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                    <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={saveCurrency}>OK</button>
                    <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => setEditingCurrency(null)}>✕</button>
                  </div>
                ) : (
                  <>
                    <div>
                      <span style={{ fontWeight: 500 }}>{a.name}</span>
                      {a.bank && <span className="text-muted" style={{ marginLeft: 8, fontSize: 12 }}>{a.bank}</span>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setEditingCurrency({ id: a.id, currency: a.currency })}>
                        {a.currency}
                      </button>
                      {a.currency !== settings.currency && (
                        editingFxRate?.id === a.id ? (
                          <>
                            <span style={{ fontSize: 11, color: 'var(--text2)' }}>1 {a.currency} =</span>
                            <input
                              autoFocus
                              type="number"
                              step="0.0001"
                              value={editingFxRate.rate}
                              onChange={(e) => setEditingFxRate({ id: a.id, rate: e.target.value })}
                              onKeyDown={(e) => { if (e.key === 'Enter') saveFxRate(); if (e.key === 'Escape') setEditingFxRate(null) }}
                              style={{ width: 72, padding: '3px 6px', fontSize: 12 }}
                            />
                            <span style={{ fontSize: 11, color: 'var(--text2)' }}>{settings.currency}</span>
                            <button className="btn btn-primary" style={{ padding: '3px 8px', fontSize: 12 }} onClick={saveFxRate}>OK</button>
                            <button className="btn btn-secondary" style={{ padding: '3px 6px', fontSize: 12 }} onClick={() => setEditingFxRate(null)}>✕</button>
                          </>
                        ) : (
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '4px 10px', fontSize: 12, color: 'var(--yellow)', borderColor: 'rgba(245,158,11,0.4)' }}
                            title={`Taux de conversion utilisé dans les statistiques`}
                            onClick={() => setEditingFxRate({ id: a.id, rate: String(a.fx_rate ?? 1) })}
                          >
                            ×{a.fx_rate ?? 1}
                          </button>
                        )
                      )}
                      <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setEditingAccount({ id: a.id, name: a.name })}>Renommer</button>
                      <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: 12, borderColor: 'rgba(239,68,68,0.3)', color: 'var(--red)' }} onClick={() => setDeletingAccountId(a.id)}>✕</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Powens */}
        <div style={{ borderTop: accounts.length > 0 ? '1px solid var(--border)' : 'none', paddingTop: accounts.length > 0 ? 16 : 0, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <p className="text-sm" style={{ fontWeight: 500 }}>Agrégation Powens</p>
            {powens.connected && (powens.banks?.some((b) => b.problem)
              ? <span style={{ fontSize: 12, color: 'var(--yellow)' }}>⚠ Banque à vérifier</span>
              : <span style={{ fontSize: 12, color: 'var(--green)' }}>✓ Connecté</span>)}
          </div>
          {!!powens.banks?.length && (
            <div style={{ marginBottom: 14 }}>
              {powens.banks.map((b) => (
                <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <span style={{ fontWeight: 500 }}>{b.name}</span>
                    {b.accounts.length > 0 && <span className="text-muted" style={{ marginLeft: 8, fontSize: 12 }}>{b.accounts.join(', ')}</span>}
                    <div style={{ fontSize: 12, marginTop: 2, color: b.problem ? 'var(--yellow)' : 'var(--text2)' }}>
                      {b.problem ? `⚠ ${b.problem}` : '✓ Accès valide'}
                      {b.lastUpdate && ` · dernières données le ${b.lastUpdate.slice(0, 10).split('-').reverse().join('/')}`}
                    </div>
                  </div>
                  {b.renewable && (
                    <button className="btn btn-primary" style={{ flexShrink: 0 }} onClick={() => void startConnect(b.id)} disabled={powensBusy}>
                      Renouveler l’accès
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={connectPowens} disabled={powensBusy}>
              {powens.connected ? '+ Ajouter une banque' : 'Connecter ma banque'}
            </button>
            {powens.connected && (
              <>
                <button className="btn btn-secondary" onClick={() => setShowSyncModal(true)} disabled={powensBusy}>↻ Synchroniser</button>
                <button className="btn btn-secondary" onClick={disconnectPowens} disabled={powensBusy}>Déconnecter</button>
              </>
            )}
          </div>

          {powensBusy && (
            <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.35)', borderRadius: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="spinner" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{powensJob.message || 'Synchronisation…'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
                    Vous pouvez quitter cet écran, la synchronisation continue en arrière-plan.
                  </div>
                </div>
              </div>
            </div>
          )}

          {powensJob.phase === 'error' && powensJob.error && (
            <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--red)', marginBottom: 4 }}>Erreur de synchronisation</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 10 }}>{powensJob.error}</div>
              <button className="btn btn-primary" style={{ fontSize: 12, padding: '4px 14px', background: 'rgba(239,68,68,0.2)', borderColor: 'rgba(239,68,68,0.5)', color: 'var(--red)' }} onClick={() => (powens.banks?.length ? syncPowens() : connectPowens())} disabled={powensBusy}>
                {powens.banks?.length ? 'Réessayer' : 'Reconnecter ma banque'}
              </button>
            </div>
          )}

          {powensJob.phase === 'done' && powensJob.result?.warning && (
            <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.35)', borderRadius: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--yellow)', marginBottom: 4 }}>Banque à vérifier</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 10 }}>{powensJob.result.warning}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 14px' }} onClick={() => syncPowens()} disabled={powensBusy}>
                  Réessayer la récupération
                </button>
                {/* Ce parcours AJOUTE une banque : inutile dès que la liste ci-dessus propose le renouvellement. */}
                {!powens.banks?.length && (
                  <button className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 14px' }} onClick={connectPowens} disabled={powensBusy}>
                    Reconnecter ma banque
                  </button>
                )}
              </div>
            </div>
          )}

          {powensJob.phase === 'done' && powensJob.result && !powensJob.result.warning && (
            <p className="text-sm" style={{ marginTop: 10, color: 'var(--text2)' }}>
              {`Synchronisé : ${powensJob.result.imported} nouvelle(s) transaction(s), ${powensJob.result.duplicates} doublon(s), ${powensJob.result.accounts} compte(s).`}
            </p>
          )}
        </div>

        {/* Ajouter manuellement */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
          <p className="text-sm" style={{ fontWeight: 500, marginBottom: 12 }}>Ajouter manuellement</p>
          <div className="grid-3" style={{ marginBottom: 12 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Nom</label>
              <input value={newAccount.name} onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })} placeholder="Compte courant" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Banque</label>
              <input value={newAccount.bank} onChange={(e) => setNewAccount({ ...newAccount, bank: e.target.value })} placeholder="BNP Paribas" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Devise</label>
              <select value={newAccount.currency} onChange={(e) => setNewAccount({ ...newAccount, currency: e.target.value })}>
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={addAccount} disabled={!newAccount.name}>
            {accountSaved ? '✓ Ajouté' : '+ Ajouter le compte'}
          </button>
        </div>
      </div>

      <CategorizationPanel />

      {/* Export / Restauration */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 8 }}>Données</h3>
        <p className="text-muted text-sm" style={{ marginBottom: 16 }}>
          Sauvegardez vos données, exportez vos transactions ou restaurez une sauvegarde précédente.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => doExport('db')}>Backup SQLite (.db)</button>
          <button className="btn btn-secondary" onClick={() => doExport('csv')}>Transactions CSV</button>
          {restoreStep === 0 ? (
            <button className="btn btn-secondary" onClick={doRestore}>Restaurer une sauvegarde…</button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--yellow)' }}>L'application va recharger. Continuer ?</span>
              <button className="btn btn-secondary" style={{ fontSize: 12, borderColor: 'rgba(245,158,11,0.5)', color: 'var(--yellow)' }} onClick={doRestore}>Choisir le fichier</button>
              <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => setRestoreStep(0)}>Annuler</button>
            </div>
          )}
        </div>
        {exportStatus === 'ok' && (
          <p style={{ marginTop: 10, fontSize: 13, color: 'var(--green)' }}>Fichier exporté avec succès.</p>
        )}
        {restoreStatus === 'err' && (
          <p style={{ marginTop: 10, fontSize: 13, color: 'var(--red)' }}>Erreur lors de la restauration : {restoreError}</p>
        )}
      </div>

      {/* Onboarding */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>Guide de démarrage</h3>
            <p className="text-muted text-sm">Revoir le wizard d'introduction pas-à-pas.</p>
          </div>
          <button
            className="btn btn-secondary"
            onClick={async () => {
              await window.api.saveSettings({ onboardingDone: false })
              window.location.reload()
            }}
          >
            Revoir l'onboarding
          </button>
        </div>
      </div>

      {/* Version & mises à jour */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>Application</h3>
            {appVersion && <p className="text-muted text-sm">Version {appVersion}</p>}
          </div>
          <button className="btn btn-secondary" onClick={checkForUpdates} disabled={updateChecking}>
            {updateChecking ? 'Vérification…' : '↻ Vérifier les mises à jour'}
          </button>
        </div>
        {updateResult && (
          <div style={{ marginTop: 12, fontSize: 13, padding: '8px 12px', borderRadius: 6, background: updateResult.status === 'up-to-date' ? 'rgba(34,197,94,0.08)' : updateResult.status === 'error' ? 'rgba(239,68,68,0.08)' : 'rgba(99,102,241,0.08)', color: updateResult.status === 'up-to-date' ? 'var(--green)' : updateResult.status === 'error' ? 'var(--red)' : 'var(--accent)' }}>
            {updateResult.status === 'up-to-date' && '✓ Application à jour'}
            {updateResult.status === 'available' && (
              // Sur Android il n'y a pas de téléchargement/installation automatique
              // (ça demanderait la permission REQUEST_INSTALL_PACKAGES, jamais testée
              // sur un appareil réel) : on ouvre le lien de l'APK dans le navigateur,
              // à installer manuellement comme n'importe quelle APK téléchargée.
              notif
                ? `Mise à jour disponible : v${updateResult.version} — téléchargement de l'APK lancé dans le navigateur.`
                : `Mise à jour disponible : v${updateResult.version} — téléchargement en cours…`
            )}
            {updateResult.status === 'downloading' && `Téléchargement ${updateResult.version ? `de la v${updateResult.version}` : 'de la mise à jour'} en cours…`}
            {updateResult.status === 'error' && `Erreur : ${updateResult.message}`}
          </div>
        )}
      </div>

      {/* Zone danger */}
      <div className="card" style={{ marginBottom: 20, borderColor: 'rgba(239,68,68,0.3)' }}>
        <h3 style={{ marginBottom: 8, color: 'var(--red)' }}>Zone danger</h3>
        <p className="text-muted text-sm" style={{ marginBottom: 16 }}>
          Ces actions sont irréversibles. Assurez-vous d'avoir exporté vos données avant de continuer.
        </p>
        {clearStep === 0 && (
          <button
            className="btn btn-secondary"
            style={{ borderColor: 'rgba(239,68,68,0.5)', color: 'var(--red)' }}
            onClick={clearAllTransactions}
          >
            Vider toutes les transactions
          </button>
        )}
        {clearStep === 1 && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '12px 16px' }}>
            <p className="text-sm" style={{ marginBottom: 12, color: 'var(--red)', fontWeight: 500 }}>
              Toutes les transactions et l'historique d'imports seront supprimés définitivement. Cette action est irréversible.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn btn-secondary"
                style={{ borderColor: 'rgba(239,68,68,0.5)', color: 'var(--red)' }}
                onClick={clearAllTransactions}
                disabled={clearBusy}
              >
                {clearBusy ? 'Suppression…' : 'Oui, tout supprimer'}
              </button>
              <button className="btn btn-secondary" onClick={() => setClearStep(0)} disabled={clearBusy}>
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>
    </div>

    {showSyncModal && (
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: 28, width: 360, maxWidth: '92vw' }}>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Plage de dates à synchroniser</div>
          {powensFirstDate && (
            <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 16 }}>
              Données disponibles depuis le {new Date(powensFirstDate + 'T00:00:00').toLocaleDateString('fr-FR')}
            </div>
          )}
          <div className="form-group">
            <label>Date de début</label>
            <input type="date" value={syncMinDate} min={powensFirstDate ?? undefined} onChange={(e) => setSyncMinDate(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Date de fin</label>
            <input type="date" value={syncMaxDate} onChange={(e) => setSyncMaxDate(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <button className="btn btn-secondary" onClick={() => setShowSyncModal(false)}>Annuler</button>
            <button
              className="btn btn-primary"
              onClick={() => { setShowSyncModal(false); syncPowens(syncMinDate || undefined, syncMaxDate || undefined) }}
            >
              ↻ Synchroniser
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  )
}