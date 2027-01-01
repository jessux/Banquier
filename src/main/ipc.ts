import { ipcMain, dialog, BrowserWindow, app, shell } from 'electron'
import fs from 'fs'
import Store from 'electron-store'
import path from 'path'
import * as db from './database'
import * as profiles from './profiles'
import { previewCsv, parseCsvToTransactions } from './parsers/csv'
import { extractPdfTransactions } from './parsers/pdf'
import {
  callOpenRouterOnce,
  runFinancialChat,
  buildFinancialSystemPrompt,
  buildChatMessages,
  categorizeBatch
} from './llm'
import { retrieveRelevantMemories } from './memory'
import { AUTO_ACCEPT_CONFIDENCE, WEB_SEARCH_CONFIDENCE_THRESHOLD, groupByMerchant } from '../shared/categorization'
import { startMobileServer, stopMobileServer, revoquerJeton, getMobileServerInfo, type FamilleStore } from './mobile-server'
import { checkForUpdatesManual, type UpdateCheckResult } from './updater'
import { is } from '@electron-toolkit/utils'
import {
  getCurrentPriceEur,
  getHistoricalSeriesEur,
  priceAt,
  isMarketType,
  searchSymbols
} from './quotes'
import {
  initAuth,
  getTempCode,
  getConnections,
  getAccounts as getPowensAccounts,
  getTransactions as getPowensTransactions,
  openConnectWebview,
  POWENS_CREDS,
  type PowensCreds
} from './powens'
import { setConfiguredProxy } from './proxy'
import type {
  Settings,
  CsvMapping,
  TransactionFilters,
  AssetInput,
  AssetType,
  QuoteRefreshResult,
  DcaPlan,
  PowensBank,
  PowensProgress,
  PowensStatus,
  PowensSyncResult,
  CategorizationProposal,
  CategorySource,
  FamilleConfig
} from '../shared/types'
import { localDate } from '../shared/dates'
import { catchUpDate, toBanks, twoDaysBefore, type PowensConnection } from '../shared/powens'


interface StoreSchema {
  settings: Settings
  famille?: FamilleConfig
  /** État des banques à la dernière synchro (aussi lu par des scripts externes). */
  powensBanks?: PowensBank[]
}

const store = new Store<StoreSchema>({
  defaults: {
    settings: {
      openrouterApiKey: '',
      openrouterModel: 'openrouter/free',
      currency: 'EUR',
      locale: 'fr-FR'
    }
  }
})

export function registerIpcHandlers(): void {
  // Initialise le proxy configuré dès le démarrage
  setConfiguredProxy(store.get('settings').proxyUrl, store.get('settings').insecureTls)
  // --- Accounts ---
  ipcMain.handle('get-accounts', () => db.getAccounts())
  ipcMain.handle('rename-account', (_, id: number, name: string) => db.renameAccount(id, name))
  ipcMain.handle('create-account', (_, name: string, bank: string, currency: string) =>
    db.createAccount(name, bank, currency)
  )

  // --- Transactions ---
  ipcMain.handle('get-transactions', (_, filters?: TransactionFilters) =>
    db.getTransactions(filters)
  )
  ipcMain.handle('count-transactions', (_, filters?: TransactionFilters) =>
    db.countTransactions(filters)
  )
  ipcMain.handle('update-transaction-category', (_, id: number, category: string, applyToSimilar?: boolean) =>
    db.updateTransactionCategory(id, category, applyToSimilar)
  )
  ipcMain.handle('delete-transactions', (_, importId: number) =>
    db.deleteTransactionsByImport(importId)
  )
  ipcMain.handle('get-categories', () => db.getDistinctCategories())
  ipcMain.handle('count-pattern', (_, pattern: string) => db.countTransactionsByPattern(pattern))
  ipcMain.handle('apply-category-pattern', (_, category: string, pattern: string) => {
    const updated = db.updateCategoryByPattern(category, pattern)
    db.upsertCategoryRule(pattern, category)
    return updated
  })
  ipcMain.handle('get-category-tree', () => db.getCategoryTree())
  ipcMain.handle('get-category-paths', () => db.getCategoryPaths())
  ipcMain.handle('create-category', (_, name: string, parentId?: number) =>
    db.createCategory(name, parentId)
  )
  ipcMain.handle('delete-category', (_, id: number) => db.deleteCategory(id))
  ipcMain.handle('rename-category', (_, id: number, name: string) => db.renameCategory(id, name))
  ipcMain.handle('set-transaction-internal', (_, id: number, isInternal: boolean) =>
    db.setTransactionInternal(id, isInternal)
  )
  ipcMain.handle('set-internal-by-category', (_, category: string, isInternal: boolean) =>
    db.setTransactionInternalByCategory(category, isInternal)
  )
  ipcMain.handle('delete-transaction', (_, id: number) => db.deleteTransaction(id))
  ipcMain.handle('clear-all-transactions', () => db.clearAllTransactions())
  ipcMain.handle('find-duplicates', () => db.findDuplicateTransactions())
  ipcMain.handle('find-internal-transfers', () => db.findInternalTransferCandidates())
  ipcMain.handle('mark-transactions-internal', (_, ids: number[]) =>
    db.markTransactionsInternal(ids)
  )
  ipcMain.handle('get-category-rules-all', () => db.getCategoryRulesWithId())

  // --- Mémoire marchand & pilotage de la catégorisation ---
  ipcMain.handle('get-categorization-stats', () => db.getCategorizationStats())
  ipcMain.handle('get-merchant-memory', () => db.getMerchantMemory())
  ipcMain.handle('forget-merchant-category', (_, merchantKey: string) =>
    db.forgetMerchantCategory(merchantKey)
  )
  ipcMain.handle('clear-merchant-memory', () => db.clearMerchantMemory())
  ipcMain.handle('clear-categories-by-source', (_, source: CategorySource) =>
    db.clearCategoriesBySource(source)
  )
  ipcMain.handle('delete-category-rule', (_, id: number) => db.deleteCategoryRule(id))
  ipcMain.handle('update-category-rule', (_, id: number, pattern: string, category: string) =>
    db.updateCategoryRule(id, pattern, category)
  )
  ipcMain.handle('upsert-category-rule', (_, pattern: string, category: string) =>
    db.upsertCategoryRule(pattern, category)
  )

  // --- CSV Import ---
  ipcMain.handle('preview-csv', (_, filePath: string) => previewCsv(filePath))

  ipcMain.handle(
    'import-csv',
    (_, filePath: string, mapping: CsvMapping, accountId: number | null) => {
      const transactions = parseCsvToTransactions(filePath, mapping, accountId)
      const filename = path.basename(filePath)
      const importRecord = db.createImport(filename, transactions.length)
      const txWithImport = transactions.map((t) => ({ ...t, import_id: importRecord.id }))
      const { imported, duplicates, insertedIds } = db.insertTransactions(txWithImport, importRecord.id)
      const categorized = insertedIds.length > 0 ? db.autoCategorize(insertedIds) : 0
      return { imported, duplicates, errors: 0, importId: importRecord.id, categorized }
    }
  )

  // --- PDF Import ---
  // Analyse 100% locale (aucun appel réseau) : le tableau du relevé est
  // reconstruit à partir des positions du texte dans le PDF. Voir
  // src/shared/pdfBankStatement.ts.
  ipcMain.handle('import-pdf', async (_, filePath: string, accountId: number | null) => {
    const transactions = await extractPdfTransactions(filePath)
    if (transactions.length === 0) {
      return { imported: 0, duplicates: 0, errors: 1, importId: -1, categorized: 0 }
    }

    const txWithAccount = transactions.map((t) => ({ ...t, account_id: accountId }))
    const filename = path.basename(filePath)
    const importRecord = db.createImport(filename, txWithAccount.length)
    const txWithImport = txWithAccount.map((t) => ({ ...t, import_id: importRecord.id }))
    const { imported, duplicates, insertedIds } = db.insertTransactions(txWithImport, importRecord.id)
    const categorized = insertedIds.length > 0 ? db.autoCategorize(insertedIds) : 0
    return { imported, duplicates, errors: 0, importId: importRecord.id, categorized }
  })

  // --- Imports ---
  ipcMain.handle('get-imports', () => db.getImports())

  // --- Stats ---
  ipcMain.handle('get-monthly-stats', (_, months?: number) => db.getMonthlyStats(months))
  ipcMain.handle('get-category-stats', (_, startDate?: string, endDate?: string) =>
    db.getCategoryStats(startDate, endDate)
  )
  ipcMain.handle('get-dashboard-summary', (_, startDate?: string, endDate?: string, excludeCategories?: string[]) =>
    db.getDashboardSummary(startDate, endDate, excludeCategories)
  )
  ipcMain.handle('get-category-monthly-history', (_, category: string, months?: number) =>
    db.getCategoryMonthlyHistory(category, months)
  )
  ipcMain.handle('get-recurring-expenses', (_, startDate?: string, endDate?: string) =>
    db.getRecurringExpenses(startDate, endDate)
  )
  ipcMain.handle('get-recurring-income', (_, startDate?: string, endDate?: string) =>
    db.getRecurringIncome(startDate, endDate)
  )
  ipcMain.handle('get-top-merchants', (_, startDate?: string, endDate?: string, limit?: number) =>
    db.getTopMerchants(startDate, endDate, limit)
  )
  ipcMain.handle('get-uncategorized', (_, startDate?: string, endDate?: string, limit?: number) =>
    db.getUncategorized(startDate, endDate, limit)
  )
  ipcMain.handle('compare-periods', (_, aStart: string, aEnd: string, bStart: string, bEnd: string) =>
    db.comparePeriods(aStart, aEnd, bStart, bEnd)
  )

  // --- AI Categorization ---
  // La catégorisation par IA ne fait que proposer : elle renvoie des suggestions
  // que l'utilisateur valide via `apply-categorization`. Les règles utilisateur
  // et la mémoire marchand, elles, restent déterministes et s'appliquent
  // directement.
  //
  // Deux passages au LLM, hybrides :
  //  1. Un batch de marchands à la fois, sur les seules connaissances internes
  //     du modèle — rapide et peu coûteux, une requête web partagée par 30
  //     marchands hétérogènes n'ayant de toute façon pas de sujet assez précis
  //     pour être utile.
  //  2. Pour les propositions qui en ressortent trop incertaines (voir
  //     WEB_SEARCH_CONFIDENCE_THRESHOLD), un second appel marchand par
  //     marchand, avec une recherche web ciblée cette fois.
  //
  // Seul le mode automatique (réglage autoCategorizeAi, désactivé par défaut)
  // écrit sans validation ligne à ligne, et uniquement au-dessus du seuil de
  // confiance — ce qui reste en dessous redescend en revue.
  async function buildProposals(
    onProgress: (done: number, total: number) => void,
    onlyUncategorized: boolean
  ): Promise<CategorizationProposal[]> {
    const settings = store.get('settings')
    const rules = db.getCategoryRules()

    // Première passe déterministe et locale : règles, mémoire, rattrapage,
    // dictionnaire. Elle ne sert pas qu'à gagner du temps — tout ce qu'elle
    // tranche est autant de transactions qui ne partent pas au LLM et que
    // l'utilisateur n'aura pas à valider.
    const allTxForRules = db.getTransactions({})
    const ruleTargets = onlyUncategorized ? allTxForRules.filter((t) => !t.category) : allTxForRules
    if (ruleTargets.length > 0) db.autoCategorize(ruleTargets.map((t) => t.id))

    // Seconde passe : propositions IA pour ce qu'il reste, regroupées par
    // marchand. Un relevé de 300 lignes inconnues ne contient souvent qu'une
    // quinzaine de marchands distincts — c'est autant d'appels économisés et de
    // décisions en moins pour l'utilisateur.
    const afterRules = db.getTransactions({})
    const groups = groupByMerchant(afterRules.filter((t) => !t.category))
    if (groups.length === 0) return []

    const BATCH_SIZE = 30
    const proposals: CategorizationProposal[] = []
    const batches = Math.ceil(groups.length / BATCH_SIZE)
    const catPaths = db.getCategoryPaths()
    const catList = catPaths.length > 0 ? catPaths : undefined

    onProgress(0, groups.length)

    for (let i = 0; i < batches; i++) {
      const batch = groups.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE)

      try {
        // L'index dans le lot sert d'identifiant : le modèle répond par
        // position, et un groupe n'a pas d'id propre.
        const results = await categorizeBatch(
          batch.map((g, idx) => ({ id: idx, description: g.description, amount: g.amount })),
          settings,
          catList,
          rules
        )
        for (const r of results) {
          const group = batch[r.id]
          if (!group) continue
          proposals.push({
            merchant: group.merchant,
            category: r.category,
            confidence: r.confidence,
            transactionIds: group.transactionIds,
            description: group.description,
            total: group.total
          })
        }
      } catch (err) {
        console.error(`[categorize-ai] batch ${i + 1}/${batches} failed:`, err)
      }

      onProgress(Math.min((i + 1) * BATCH_SIZE, groups.length), groups.length)
    }

    // Second passage, marchand par marchand avec recherche web ciblée, pour
    // ce que le premier passage n'a pas su trancher.
    const toRefine = proposals
      .map((p, index) => ({ p, index }))
      .filter(({ p }) => p.confidence < WEB_SEARCH_CONFIDENCE_THRESHOLD)

    if (toRefine.length > 0) {
      const REFINE_CONCURRENCY = 4
      let refined = 0
      onProgress(groups.length, groups.length + toRefine.length)

      for (let i = 0; i < toRefine.length; i += REFINE_CONCURRENCY) {
        const chunk = toRefine.slice(i, i + REFINE_CONCURRENCY)
        await Promise.all(
          chunk.map(async ({ p, index }) => {
            try {
              const [result] = await categorizeBatch(
                [{ id: 0, description: p.description, amount: p.total }],
                settings,
                catList,
                rules,
                true
              )
              // Une confiance qui reste faible même après recherche web est une
              // vraie ambiguïté du marchand : on la laisse telle quelle plutôt
              // que d'en tirer un faux sentiment de certitude.
              if (result) proposals[index] = { ...p, category: result.category, confidence: result.confidence }
            } catch (err) {
              console.error(`[categorize-ai] recherche web pour "${p.merchant}" échouée:`, err)
            }
          })
        )
        refined += chunk.length
        onProgress(groups.length + refined, groups.length + toRefine.length)
      }
    }

    return proposals
  }

  ipcMain.handle('categorize-ai', async (event, onlyUncategorized: boolean) => {
    const proposals = await buildProposals(
      (done, total) => event.sender.send('categorize-progress', { done, total }),
      onlyUncategorized
    )
    return { proposals }
  })

  // Mode automatique : applique d'office ce dont le modèle est sûr, et laisse
  // le reste en revue. Sans clé API, on ne tente rien plutôt que de faire
  // remonter une erreur après chaque import.
  ipcMain.handle('categorize-ai-auto', async (event) => {
    const settings = store.get('settings')
    if (!settings.openrouterApiKey) return { applied: 0, pending: [] }

    const proposals = await buildProposals(
      (done, total) => event.sender.send('categorize-progress', { done, total }),
      true
    )

    const sure = proposals.filter((p) => p.confidence >= AUTO_ACCEPT_CONFIDENCE)
    const updates = sure.flatMap((p) =>
      p.transactionIds.map((id) => ({ id, category: p.category }))
    )
    db.batchUpdateCategories(updates)

    return {
      applied: updates.length,
      pending: proposals.filter((p) => p.confidence < AUTO_ACCEPT_CONFIDENCE)
    }
  })

  ipcMain.handle('apply-categorization', (_, updates: { id: number; category: string }[]) => {
    db.batchUpdateCategories(updates)
    return updates.length
  })

  // --- Chat threads (mémoire conversationnelle) ---
  ipcMain.handle('chat-threads-list', () => db.getChatThreads())
  ipcMain.handle('chat-thread-create', () => db.createChatThread())
  ipcMain.handle('chat-thread-messages', (_, threadId: number) => db.getChatMessages(threadId))
  ipcMain.handle('chat-thread-rename', (_, id: number, title: string) => db.renameChatThread(id, title))
  ipcMain.handle('chat-thread-delete', (_, id: number) => db.deleteChatThread(id))

  // --- Mémoire IA (informations importantes, base du RAG) ---
  ipcMain.handle('memories-list', () => db.getChatMemories())
  ipcMain.handle('memory-add', (_, content: string) => db.addChatMemory(content))
  ipcMain.handle('memory-delete', (_, id: number) => db.deleteChatMemory(id))

  // --- LLM Chat ---
  ipcMain.handle('chat', async (event, threadId: number, content: string) => {
    const settings = store.get('settings')

    // Persiste le message utilisateur et (au besoin) titre la conversation.
    db.addChatMessage(threadId, 'user', content)
    db.autoTitleChatThread(threadId, content)

    // Reconstruit l'historique complet du thread depuis la base.
    const history = db.getChatMessages(threadId)
    const summary = db.getDashboardSummary()

    // RAG : récupère les mémoires pertinentes pour la question et les injecte
    // dans le prompt système.
    const relevantMemories = retrieveRelevantMemories(content, db.getChatMemories())
    const systemPrompt = buildFinancialSystemPrompt(
      summary,
      settings.currency,
      relevantMemories.map((m) => m.content)
    )
    const initialMessages = buildChatMessages(history, systemPrompt)

    const toolExecutors = {
      getTransactions: (filters: Record<string, unknown>) =>
        db.getTransactions(filters as Parameters<typeof db.getTransactions>[0]),
      getCategoryStats: (startDate?: string, endDate?: string) =>
        db.getCategoryStats(startDate, endDate),
      getMonthlyStats: (months?: number) =>
        db.getMonthlyStats(months),
      getAccounts: () =>
        db.getAccounts(),
      getTopMerchants: (startDate?: string, endDate?: string, limit?: number) =>
        db.getTopMerchants(startDate, endDate, limit),
      getLargestTransactions: (startDate?: string, endDate?: string, limit?: number, direction?: 'debit' | 'credit') =>
        db.getLargestTransactions(startDate, endDate, limit, direction),
      comparePeriods: (aStart: string, aEnd: string, bStart: string, bEnd: string) =>
        db.comparePeriods(aStart, aEnd, bStart, bEnd),
      getUncategorized: (startDate?: string, endDate?: string, limit?: number) =>
        db.getUncategorized(startDate, endDate, limit),
      getNetBalance: (startDate?: string, endDate?: string) =>
        db.getNetBalance(startDate, endDate),
      saveMemory: (memoryContent: string) => {
        db.addChatMemory(memoryContent)
      }
    }

    const collectedTools: string[] = []
    let finalText = ''
    let reasoningText = ''
    try {
      const result = await runFinancialChat(
        initialMessages,
        settings,
        toolExecutors,
        (chunk) => event.sender.send('chat-chunk', chunk),
        (name) => {
          collectedTools.push(name)
          event.sender.send('chat-tool-call', name)
        },
        (chunk) => event.sender.send('chat-reasoning', chunk)
      )
      finalText = result.text
      reasoningText = result.reasoning
    } catch (e) {
      const errStr = String(e)
      const errMsg = `\n\n*Erreur : ${errStr}*`
      event.sender.send('chat-chunk', errMsg)
      finalText += errMsg
      if (errStr.includes('429') || errStr.toLowerCase().includes('ratelimit') || errStr.toLowerCase().includes('rate limit')) {
        event.sender.send('chat-error', 'rate_limit')
      }
    }

    // Persiste la réponse de l'assistant (avec les outils utilisés et le raisonnement).
    db.addChatMessage(threadId, 'assistant', finalText, collectedTools, reasoningText || undefined)
    event.sender.send('chat-done')
  })

  // --- Settings ---
  ipcMain.handle('get-settings', () => store.get('settings'))
  ipcMain.handle('save-settings', (_, settings: Partial<Settings>) => {
    const current = store.get('settings')
    const merged = { ...current, ...settings }
    store.set('settings', merged)
    setConfiguredProxy(merged.proxyUrl, merged.insecureTls)
  })

  // --- Patrimoine ---
  ipcMain.handle('get-assets', () => db.getAssets())
  ipcMain.handle('get-patrimoine-summary', () => db.getPatrimoineSummary())
  ipcMain.handle('get-asset-lots', (_, assetId: number) => db.getAssetLots(assetId))
  ipcMain.handle('get-dca-plan', (_, assetId: number) => db.getDcaPlanByAsset(assetId) ?? null)
  ipcMain.handle('delete-asset', (_, id: number) => db.deleteAsset(id))

  ipcMain.handle('create-asset', async (_, input: AssetInput) => {
    const asset = db.createAsset(input)
    if (input.dca && isMarketType(input.type) && input.symbol) {
      const planId = db.createDcaPlan(asset.id, input.dca)
      await applyDca(asset.id, input.type, input.symbol, { ...input.dca, id: planId, asset_id: asset.id, active: 1 })
    }
    return db.getAssets().find((a) => a.id === asset.id)
  })

  ipcMain.handle('update-asset', async (_, id: number, input: AssetInput) => {
    db.updateAsset(id, input)
    db.deleteDcaPlansByAsset(id)
    if (input.dca && isMarketType(input.type) && input.symbol) {
      const planId = db.createDcaPlan(id, input.dca)
      await applyDca(id, input.type, input.symbol, { ...input.dca, id: planId, asset_id: id, active: 1 })
    }
  })

  // Suggestions de tickers pour la liste déroulante de recherche du formulaire.
  ipcMain.handle('search-symbol', async (_, type: AssetType, query: string) => {
    try {
      return await searchSymbols(type, query)
    } catch {
      return []
    }
  })

  // Aperçu d'un cours pour valider un ticker dans le formulaire.
  ipcMain.handle('preview-symbol', async (_, type: AssetType, symbol: string) => {
    try {
      return { price: await getCurrentPriceEur(type, symbol) }
    } catch (e) {
      return { price: null, error: String(e instanceof Error ? e.message : e) }
    }
  })

  // Met à jour les cours (et régénère les lots DCA jusqu'à aujourd'hui).
  ipcMain.handle('refresh-quotes', async (): Promise<QuoteRefreshResult> => {
    const assets = db.getAssets().filter((a) => a.symbol && isMarketType(a.type))
    const updated: QuoteRefreshResult['updated'] = []
    const failed: QuoteRefreshResult['failed'] = []
    for (const a of assets) {
      try {
        const plan = db.getDcaPlanByAsset(a.id)
        if (plan) {
          const value = await applyDca(a.id, a.type, a.symbol as string, plan)
          updated.push({ id: a.id, label: a.label, value })
          continue
        }
        const qty = a.lot_quantity > 0 ? a.lot_quantity : a.quantity ?? 0
        if (qty <= 0) {
          failed.push({ label: a.label, reason: 'quantité inconnue' })
          continue
        }
        const price = await getCurrentPriceEur(a.type, a.symbol as string)
        if (price == null) {
          failed.push({ label: a.label, reason: 'cours introuvable' })
          continue
        }
        const value = qty * price
        db.setAssetValue(a.id, value)
        updated.push({ id: a.id, label: a.label, value })
      } catch (e) {
        failed.push({ label: a.label, reason: String(e instanceof Error ? e.message : e) })
      }
    }
    return { updated, failed }
  })

  // --- Powens (agrégation bancaire) ---
  ipcMain.handle('powens-status', (): PowensStatus => {
    return {
      configured: true,
      connected: !!store.get('settings').powensToken,
      banks: store.get('powensBanks') ?? []
    }
  })

  // Avec `connectionId` : renouvelle l'accès à cette banque au lieu d'en ajouter une.
  ipcMain.handle('powens-connect', async (event, connectionId?: number): Promise<PowensSyncResult> => {
    const creds = POWENS_CREDS
    const parent = BrowserWindow.getFocusedWindow() ?? undefined

    // Token permanent d'abord (création de l'utilisateur Powens au besoin).
    let token = store.get('settings').powensToken
    if (!token) {
      token = await initAuth(creds)
      const s = store.get('settings')
      store.set('settings', { ...s, powensToken: token })
    }

    const before = connectionId
      ? (await getConnections(creds, token)).find((c) => c.id === connectionId)
      : undefined
    if (connectionId && !before) throw new Error("Cette banque n'est plus rattachée : ajoutez-la à nouveau.")

    // Webview rattaché à notre utilisateur via un code temporaire.
    const tempCode = await getTempCode(creds, token)
    const result = await openConnectWebview(creds, tempCode, parent, connectionId)
    if (result.error) {
      throw new Error(result.errorDescription || `Connexion refusée (${result.error}).`)
    }

    if (before?.last_update) {
      const progress: PowensProgress = {
        phase: 'waiting',
        message: 'Accès renouvelé. Votre banque prépare vos données…'
      }
      event.sender.send('powens-progress', progress)
      await waitForRefresh(creds, token, before)
      return importPowens(creds, token, twoDaysBefore(before.last_update))
    }

    const now = new Date()
    const minDate = `${now.getFullYear() - 1}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
    return importPowens(creds, token, minDate)
  })

  ipcMain.handle('powens-sync', async (_, minDate?: string, maxDate?: string): Promise<PowensSyncResult> => {
    const creds = POWENS_CREDS
    const token = store.get('settings').powensToken
    if (!token) throw new Error('Aucune connexion Powens. Connectez d\'abord une banque.')
    return importPowens(creds, token, minDate, maxDate)
  })

  ipcMain.handle('powens-disconnect', () => {
    const s = store.get('settings')
    store.set('settings', { ...s, powensToken: undefined })
    store.delete('powensBanks')
  })

  ipcMain.handle('powens-startup-sync', async (): Promise<PowensSyncResult | null> => {
    const token = store.get('settings').powensToken
    if (!token) return null
    try {
      const latest = db.getLatestPowensTransactionDate()
      const minDate = latest ? twoDaysBefore(latest) : undefined
      return await importPowens(POWENS_CREDS, token, minDate)
    } catch (err) {
      console.error('[powens-startup-sync]', err)
      const msg = err instanceof Error ? err.message : String(err)
      return { imported: 0, duplicates: 0, accounts: 0, categorized: 0, firstDate: null, error: msg }
    }
  })

  // --- File Dialog ---
  ipcMain.handle(
    'open-file-dialog',
    async (_, filters: { name: string; extensions: string[] }[]) => {
      const win = BrowserWindow.getFocusedWindow()
      if (!win) return null
      const result = await dialog.showOpenDialog(win, {
        properties: ['openFile'],
        filters
      })
      return result.canceled ? null : result.filePaths[0]
    }
  )

  // --- Mobile Server ---
  ipcMain.handle('start-mobile-server', async () => {
    const info = await startMobileServer(store as FamilleStore)
    store.set('settings', { ...store.get('settings'), mobileServerEnabled: true })
    return info
  })

  ipcMain.handle('stop-mobile-server', async () => {
    const settings = store.get('settings')
    store.set('settings', { ...settings, mobileServerEnabled: false })
    await stopMobileServer()
    revoquerJeton(store as FamilleStore)
  })

  ipcMain.handle('get-mobile-server-status', () => getMobileServerInfo())

  // --- Export ---
  ipcMain.handle('export-db', async () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return { success: false }
    const today = localDate()
    const result = await dialog.showSaveDialog(win, {
      title: 'Exporter la base de données',
      defaultPath: `banquier-backup-${today}.db`,
      filters: [{ name: 'SQLite Database', extensions: ['db'] }]
    })
    if (result.canceled || !result.filePath) return { success: false }
    db.exportDb(result.filePath)
    return { success: true }
  })

  ipcMain.handle('restore-db', async () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return { success: false }
    const result = await dialog.showOpenDialog(win, {
      title: 'Restaurer une sauvegarde',
      properties: ['openFile'],
      filters: [{ name: 'SQLite Database', extensions: ['db'] }]
    })
    if (result.canceled || !result.filePaths[0]) return { success: false }
    try {
      db.restoreDb(result.filePaths[0])
      win.webContents.reload()
      return { success: true }
    } catch (e) {
      return { success: false, error: String(e instanceof Error ? e.message : e) }
    }
  })

  ipcMain.handle('export-csv', async () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return { success: false }
    const today = localDate()
    const result = await dialog.showSaveDialog(win, {
      title: 'Exporter les transactions',
      defaultPath: `transactions-${today}.csv`,
      filters: [{ name: 'CSV', extensions: ['csv'] }]
    })
    if (result.canceled || !result.filePath) return { success: false }
    const csv = db.exportTransactionsToCsv()
    fs.writeFileSync(result.filePath, csv, 'utf8')
    return { success: true }
  })

  // --- Profiles ---
  ipcMain.handle('get-profiles', () => profiles.getProfiles())
  ipcMain.handle('create-profile', (_, name: string) => profiles.createProfile(name))
  ipcMain.handle('rename-profile', (_, id: string, name: string) => profiles.renameProfile(id, name))
  ipcMain.handle('delete-profile', (_, id: string) => profiles.deleteProfile(id))
  ipcMain.handle('switch-profile', (_, id: string) => {
    const newPath = profiles.switchProfile(id)
    db.initDatabase(newPath)
    BrowserWindow.getFocusedWindow()?.webContents.reload()
  })

  ipcMain.handle('shell-open-external', (_, url: string) => shell.openExternal(url))

  ipcMain.handle('get-app-version', () => app.getVersion())

  ipcMain.handle('check-for-updates', async (): Promise<UpdateCheckResult> => {
    if (is.dev) return { status: 'error', message: 'Vérification indisponible en mode développement.' }
    return checkForUpdatesManual()
  })

  // --- Notes / Tags ---
  ipcMain.handle('set-transaction-note', (_, id: number, note: string | null) =>
    db.setTransactionNote(id, note)
  )
  ipcMain.handle('set-transaction-tags', (_, id: number, tags: string | null) =>
    db.setTransactionTags(id, tags)
  )

  // --- Budgets ---
  ipcMain.handle('get-budgets', () => db.getBudgets())
  ipcMain.handle('get-budgets-with-spent', (_, startDate?: string, endDate?: string) =>
    db.getBudgetsWithSpent(startDate, endDate)
  )
  ipcMain.handle('upsert-budget', (_, category: string, amount: number) =>
    db.upsertBudget(category, amount)
  )
  ipcMain.handle('delete-budget', (_, id: number) => db.deleteBudget(id))
  ipcMain.handle('get-category-monthly-average', (_, category: string, months?: number) =>
    db.getCategoryMonthlyAverage(category, months)
  )

  // --- Objectifs d'épargne ---
  ipcMain.handle('get-savings-goals', () => db.getSavingsGoalsWithProgress())
  ipcMain.handle(
    'create-savings-goal',
    (_, name: string, targetAmount: number, targetDate: string | null, accountId: number | null) =>
      db.createSavingsGoal(name, targetAmount, targetDate, accountId)
  )
  ipcMain.handle(
    'update-savings-goal',
    (_, id: number, name: string, targetAmount: number, targetDate: string | null, accountId: number | null) =>
      db.updateSavingsGoal(id, name, targetAmount, targetDate, accountId)
  )
  ipcMain.handle('update-savings-goal-amount', (_, id: number, amount: number) =>
    db.updateSavingsGoalManualAmount(id, amount)
  )
  ipcMain.handle('delete-savings-goal', (_, id: number) => db.deleteSavingsGoal(id))

  ipcMain.handle('delete-account', (_, id: number) => db.deleteAccount(id))

  ipcMain.handle('update-account-currency', (_, id: number, currency: string) =>
    db.updateAccountCurrency(id, currency)
  )

  ipcMain.handle('update-account-fx-rate', (_, id: number, fxRate: number) =>
    db.updateAccountFxRate(id, fxRate)
  )
}

// --- Helpers Powens ---

/** Une fois l'accès renouvelé, Powens interroge la banque en différé : on attend que
 *  sa date de mise à jour bouge, 3 min au plus. Au-delà, catchUpDate() rattrapera
 *  les opérations au prochain import. */
async function waitForRefresh(creds: PowensCreds, token: string, before: PowensConnection): Promise<void> {
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 3000))
    const connections = await getConnections(creds, token).catch(() => [before])
    if (connections.find((c) => c.id === before.id)?.last_update !== before.last_update) return
  }
}

/** Récupère comptes + transactions Powens et les importe dans la base locale. */
async function importPowens(
  creds: PowensCreds,
  token: string,
  minDate?: string,
  maxDate?: string
): Promise<PowensSyncResult> {
  // État des banques, lu AVANT les transactions : une banque qui répond entre les
  // deux sera vue comme « de retour » à l'import suivant, jamais oubliée.
  const connections = await getConnections(creds, token).catch((err): PowensConnection[] => {
    console.warn('[powens] lecture des connexions impossible', err)
    return []
  })
  // Une période qui s'arrête dans le passé est un choix de l'utilisateur : on ne
  // l'élargit pas, et on ne considère pas les banques comme à jour pour autant.
  const upToNow = !maxDate || maxDate >= localDate()
  if (upToNow) minDate = catchUpDate(minDate, store.get('powensBanks') ?? [], connections)

  // Powens synchronise la banque de façon asynchrone. On attend :
  //   1. qu'au moins un compte apparaisse (jusqu'à ~30 s, 10 × 3 s)
  //   2. que les transactions arrivent (jusqu'à ~60 s supplémentaires, 12 × 5 s)
  //      — surtout nécessaire lors de la première connexion où l'historique
  //      est récupéré en arrière-plan par Powens.
  let accounts = await getPowensAccounts(creds, token)
  for (let i = 0; i < 10 && accounts.length === 0; i++) {
    await new Promise((r) => setTimeout(r, 3000))
    accounts = await getPowensAccounts(creds, token)
  }
  let result = accounts.length > 0
    ? await getPowensTransactions(creds, token, minDate, maxDate)
    : { transactions: [], firstDate: null }

  // Si les comptes existent mais que les transactions sont vides, la banque est
  // encore en cours de synchronisation → on patiente et on réessaie.
  if (accounts.length > 0 && result.transactions.length === 0) {
    for (let i = 0; i < 12 && result.transactions.length === 0; i++) {
      await new Promise((r) => setTimeout(r, 5000))
      result = await getPowensTransactions(creds, token, minDate, maxDate)
    }
  }

  let transactions = result.transactions
  const firstDate = result.firstDate
  if (minDate) transactions = transactions.filter((t) => (t.rdate || t.date || '').slice(0, 10) >= minDate)
  if (maxDate) transactions = transactions.filter((t) => (t.rdate || t.date || '').slice(0, 10) <= maxDate)

  // Mappe chaque compte Powens vers un compte Banquier (clé : bank = "powens:<id>"),
  // en ignorant les comptes que l'utilisateur a explicitement supprimés côté Banquier.
  const excludedPowensIds = db.getExcludedPowensAccountIds()
  const existing = db.getAccounts()
  const accountIdByPowens = new Map<number, number>()
  for (const acc of accounts) {
    if (excludedPowensIds.has(String(acc.id))) continue
    const key = `powens:${acc.id}`
    const found = existing.find((a) => a.bank === key)
    const accountId = found?.id ?? db.createAccount(acc.name || 'Compte', key, acc.currency?.id || 'EUR').id
    accountIdByPowens.set(acc.id, accountId)
    if (acc.balance != null) db.updateAccountBalance(accountId, acc.balance)
  }

  const names = new Map(db.getAccounts().map((a) => [a.bank, a.name]))
  const banks = toBanks(connections, (id) =>
    accounts
      .filter((a) => a.id_connection === id)
      .map((a) => names.get(`powens:${a.id}`))
      .filter((n): n is string => !!n)
  )
  const problems = banks.filter((b) => b.problem).map((b) => `${b.name} : ${b.problem}`)
  const warning = [...new Set(problems)].join(' · ') || undefined
  const saveBanks = (): void => {
    if (upToNow && banks.length > 0) store.set('powensBanks', banks)
  }

  const rows = transactions
    .filter((t) => !t.coming)
    .filter((t) => !excludedPowensIds.has(String(t.id_account)))
    .map((t) => ({
      account_id: accountIdByPowens.get(t.id_account) ?? null,
      date: (t.rdate || t.date || '').slice(0, 10),
      description: (t.wording || t.original_wording || t.simplified_wording || 'Transaction').trim(),
      amount: t.value,
      category: null,
      import_id: null,
      is_internal: 0
    }))
    .filter((r) => r.date && r.amount != null)

  if (rows.length === 0) {
    saveBanks()
    return { imported: 0, duplicates: 0, accounts: accounts.length, categorized: 0, firstDate, warning }
  }

  const importRecord = db.createImport('Powens', rows.length)
  const withImport = rows.map((r) => ({ ...r, import_id: importRecord.id }))
  const { imported, duplicates, insertedIds } = db.insertTransactions(withImport, importRecord.id)
  saveBanks()

  // On ré-applique les règles aux transactions nouvellement insérées ET à toutes
  // celles encore non catégorisées de ces comptes : Powens dédoublonne à chaque
  // synchro, donc des transactions importées avant la création d'une règle ne
  // seraient sinon jamais catégorisées automatiquement.
  const accountIds = [...accountIdByPowens.values()]
  const targetIds = new Set<number>(insertedIds)
  for (const id of db.getUncategorizedTransactionIds(accountIds)) targetIds.add(id)
  const categorized = targetIds.size > 0 ? db.autoCategorize([...targetIds]) : 0
  return { imported, duplicates, accounts: accounts.length, categorized, firstDate, warning }
}

// --- Helpers DCA (investissement programmé) ---

const dayMs = 86400_000
const toSec = (isoDate: string): number => Math.floor(Date.parse(`${isoDate}T12:00:00Z`) / 1000)
const fmtDate = (d: Date): string => d.toISOString().slice(0, 10)

/** Dates programmées d'un plan DCA, du début jusqu'à aujourd'hui. */
function scheduledDates(plan: DcaPlan): string[] {
  const out: string[] = []
  const start = new Date(`${plan.start_date}T12:00:00Z`)
  const today = new Date()
  if (isNaN(start.getTime())) return out

  if (plan.frequency === 'hebdomadaire') {
    const target = ((plan.day_ref % 7) + 7) % 7
    const d = new Date(start)
    while (d.getUTCDay() !== target) d.setUTCDate(d.getUTCDate() + 1)
    while (d.getTime() <= today.getTime()) {
      out.push(fmtDate(d))
      d.setTime(d.getTime() + 7 * dayMs)
    }
  } else {
    // mensuel
    let y = start.getUTCFullYear()
    let m = start.getUTCMonth()
    while (true) {
      const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
      const day = Math.min(Math.max(plan.day_ref, 1), daysInMonth)
      const d = new Date(Date.UTC(y, m, day, 12))
      if (d.getTime() > today.getTime()) break
      if (d.getTime() >= start.getTime()) out.push(fmtDate(d))
      m++
      if (m > 11) { m = 0; y++ }
    }
  }
  return out
}

/**
 * Génère les lots d'un plan DCA à partir des cours historiques, met à jour la
 * valeur actuelle de l'actif, et renvoie cette valeur.
 */
async function applyDca(
  assetId: number,
  type: AssetType,
  symbol: string,
  plan: DcaPlan
): Promise<number> {
  let dates = scheduledDates(plan)
  // CoinGecko gratuit : historique crypto limité à ~365 jours.
  if (type === 'crypto') {
    const minSec = Math.floor(Date.now() / 1000) - 364 * 86400
    dates = dates.filter((d) => toSec(d) >= minSec)
  }
  if (dates.length === 0) {
    db.replaceDcaLots(assetId, plan.id, [])
    return 0
  }

  const fromSec = toSec(dates[0]) - 3 * 86400
  const toSecNow = Math.floor(Date.now() / 1000)
  const series = await getHistoricalSeriesEur(type, symbol, fromSec, toSecNow)

  const lots: { date: string; quantity: number; unit_price: number; fees: number }[] = []
  for (const d of dates) {
    const price = priceAt(series, toSec(d))
    if (!price || price <= 0) continue
    lots.push({ date: d, quantity: plan.amount / price, unit_price: price, fees: plan.fees || 0 })
  }
  db.replaceDcaLots(assetId, plan.id, lots)

  const totalQty = lots.reduce((s, l) => s + l.quantity, 0)
  const current = await getCurrentPriceEur(type, symbol)
  const value = current ? totalQty * current : 0
  db.setAssetValue(assetId, value)
  return value
}
