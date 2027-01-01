import { contextBridge, ipcRenderer } from 'electron'
import type {
  TransactionFilters,
  CsvMapping,
  Settings,
  ProfilesState,
  CategorizationProposal,
  PowensProgress,
  MobileServerInfo
} from '../shared/types'

const api = {
  // Accounts
  getAccounts: () => ipcRenderer.invoke('get-accounts'),
  createAccount: (name: string, bank: string, currency: string) =>
    ipcRenderer.invoke('create-account', name, bank, currency),
  renameAccount: (id: number, name: string) => ipcRenderer.invoke('rename-account', id, name),

  // Transactions
  getTransactions: (filters?: TransactionFilters) =>
    ipcRenderer.invoke('get-transactions', filters),
  countTransactions: (filters?: TransactionFilters) =>
    ipcRenderer.invoke('count-transactions', filters),
  updateTransactionCategory: (id: number, category: string, applyToSimilar?: boolean) =>
    ipcRenderer.invoke('update-transaction-category', id, category, applyToSimilar),
  deleteTransactions: (importId: number) => ipcRenderer.invoke('delete-transactions', importId),
  getCategories: () => ipcRenderer.invoke('get-categories'),
  countPattern: (pattern: string) => ipcRenderer.invoke('count-pattern', pattern),
  applyCategoryPattern: (category: string, pattern: string) =>
    ipcRenderer.invoke('apply-category-pattern', category, pattern),
  getCategoryTree: () => ipcRenderer.invoke('get-category-tree'),
  getCategoryPaths: () => ipcRenderer.invoke('get-category-paths'),
  createCategory: (name: string, parentId?: number) =>
    ipcRenderer.invoke('create-category', name, parentId),
  deleteCategory: (id: number) => ipcRenderer.invoke('delete-category', id),
  renameCategory: (id: number, name: string) => ipcRenderer.invoke('rename-category', id, name),
  setTransactionInternal: (id: number, isInternal: boolean) =>
    ipcRenderer.invoke('set-transaction-internal', id, isInternal),
  setInternalByCategory: (category: string, isInternal: boolean) =>
    ipcRenderer.invoke('set-internal-by-category', category, isInternal),
  deleteTransaction: (id: number) => ipcRenderer.invoke('delete-transaction', id),
  clearAllTransactions: () => ipcRenderer.invoke('clear-all-transactions'),
  findDuplicates: () => ipcRenderer.invoke('find-duplicates'),
  findInternalTransfers: () => ipcRenderer.invoke('find-internal-transfers'),
  markTransactionsInternal: (ids: number[]) =>
    ipcRenderer.invoke('mark-transactions-internal', ids),
  getCategoryRulesAll: () => ipcRenderer.invoke('get-category-rules-all'),
  getCategorizationStats: () => ipcRenderer.invoke('get-categorization-stats'),
  getMerchantMemory: () => ipcRenderer.invoke('get-merchant-memory'),
  forgetMerchantCategory: (merchantKey: string) =>
    ipcRenderer.invoke('forget-merchant-category', merchantKey),
  clearMerchantMemory: () => ipcRenderer.invoke('clear-merchant-memory'),
  clearCategoriesBySource: (source: string) =>
    ipcRenderer.invoke('clear-categories-by-source', source),
  deleteCategoryRule: (id: number) => ipcRenderer.invoke('delete-category-rule', id),
  updateCategoryRule: (id: number, pattern: string, category: string) =>
    ipcRenderer.invoke('update-category-rule', id, pattern, category),
  upsertCategoryRule: (pattern: string, category: string) =>
    ipcRenderer.invoke('upsert-category-rule', pattern, category),

  // Import
  previewCsv: (filePath: string) => ipcRenderer.invoke('preview-csv', filePath),
  importCsv: (filePath: string, mapping: CsvMapping, accountId: number | null) =>
    ipcRenderer.invoke('import-csv', filePath, mapping, accountId),
  importPdf: (filePath: string, accountId: number | null) =>
    ipcRenderer.invoke('import-pdf', filePath, accountId),
  getImports: () => ipcRenderer.invoke('get-imports'),

  // Stats
  getMonthlyStats: (months?: number) => ipcRenderer.invoke('get-monthly-stats', months),
  getCategoryStats: (startDate?: string, endDate?: string) =>
    ipcRenderer.invoke('get-category-stats', startDate, endDate),
  getDashboardSummary: (startDate?: string, endDate?: string, excludeCategories?: string[]) =>
    ipcRenderer.invoke('get-dashboard-summary', startDate, endDate, excludeCategories),
  getRecurringExpenses: (startDate?: string, endDate?: string) =>
    ipcRenderer.invoke('get-recurring-expenses', startDate, endDate),
  getRecurringIncome: (startDate?: string, endDate?: string) =>
    ipcRenderer.invoke('get-recurring-income', startDate, endDate),
  getTopMerchants: (startDate?: string, endDate?: string, limit?: number) =>
    ipcRenderer.invoke('get-top-merchants', startDate, endDate, limit),
  getUncategorized: (startDate?: string, endDate?: string, limit?: number) =>
    ipcRenderer.invoke('get-uncategorized', startDate, endDate, limit),
  comparePeriods: (aStart: string, aEnd: string, bStart: string, bEnd: string) =>
    ipcRenderer.invoke('compare-periods', aStart, aEnd, bStart, bEnd),

  // AI Categorization
  categorizeAi: (onlyUncategorized: boolean, onProgress: (done: number, total: number) => void) => {
    ipcRenderer.on('categorize-progress', (_, p: { done: number; total: number }) =>
      onProgress(p.done, p.total)
    )
    const promise = ipcRenderer.invoke('categorize-ai', onlyUncategorized)
    promise.finally(() => ipcRenderer.removeAllListeners('categorize-progress'))
    return promise as Promise<{ proposals: CategorizationProposal[] }>
  },
  categorizeAiAuto: (onProgress: (done: number, total: number) => void) => {
    const listener = (_e: unknown, p: { done: number; total: number }): void =>
      onProgress(p.done, p.total)
    ipcRenderer.on('categorize-progress', listener)
    return ipcRenderer
      .invoke('categorize-ai-auto')
      .finally(() => ipcRenderer.removeListener('categorize-progress', listener))
  },
  applyCategorization: (updates: { id: number; category: string }[]) =>
    ipcRenderer.invoke('apply-categorization', updates) as Promise<number>,

  // Chat threads (mémoire conversationnelle)
  chatThreadsList: () => ipcRenderer.invoke('chat-threads-list'),
  chatThreadCreate: () => ipcRenderer.invoke('chat-thread-create'),
  chatThreadMessages: (threadId: number) => ipcRenderer.invoke('chat-thread-messages', threadId),
  chatThreadRename: (id: number, title: string) => ipcRenderer.invoke('chat-thread-rename', id, title),
  chatThreadDelete: (id: number) => ipcRenderer.invoke('chat-thread-delete', id),

  // LLM Chat
  chat: (
    threadId: number,
    content: string,
    onChunk: (chunk: string) => void,
    onToolCall?: (name: string) => void,
    onReasoning?: (chunk: string) => void
  ) => {
    ipcRenderer.on('chat-chunk', (_, chunk: string) => onChunk(chunk))
    if (onToolCall) ipcRenderer.on('chat-tool-call', (_, name: string) => onToolCall(name))
    if (onReasoning) ipcRenderer.on('chat-reasoning', (_, chunk: string) => onReasoning(chunk))
    const promise = ipcRenderer.invoke('chat', threadId, content)
    promise.finally(() => {
      ipcRenderer.removeAllListeners('chat-chunk')
      ipcRenderer.removeAllListeners('chat-tool-call')
      ipcRenderer.removeAllListeners('chat-reasoning')
      ipcRenderer.removeAllListeners('chat-done')
    })
    return promise
  },

  // Mémoire IA (informations importantes, base du RAG)
  memoriesList: () => ipcRenderer.invoke('memories-list'),
  memoryAdd: (content: string) => ipcRenderer.invoke('memory-add', content),
  memoryDelete: (id: number) => ipcRenderer.invoke('memory-delete', id),
  onChatDone: (cb: () => void) => {
    ipcRenderer.once('chat-done', cb)
  },

  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings: Partial<Settings>) => ipcRenderer.invoke('save-settings', settings),

  // File dialog
  openFileDialog: (filters: { name: string; extensions: string[] }[]) =>
    ipcRenderer.invoke('open-file-dialog', filters),
  openExternal: (url: string) => ipcRenderer.invoke('shell-open-external', url),

  // Powens (agrégation bancaire)
  powensStatus: () => ipcRenderer.invoke('powens-status'),
  powensConnect: (connectionId?: number) => ipcRenderer.invoke('powens-connect', connectionId),
  powensSync: (minDate?: string, maxDate?: string) => ipcRenderer.invoke('powens-sync', minDate, maxDate),
  powensDisconnect: () => ipcRenderer.invoke('powens-disconnect'),
  powensStartupSync: () => ipcRenderer.invoke('powens-startup-sync') as Promise<import('../shared/types').PowensSyncResult | null>,
  onPowensProgress: (cb: (p: PowensProgress) => void) => {
    const listener = (_e: unknown, p: PowensProgress): void => cb(p)
    ipcRenderer.on('powens-progress', listener)
    return () => {
      ipcRenderer.removeListener('powens-progress', listener)
    }
  },

  // Patrimoine
  getAssets: () => ipcRenderer.invoke('get-assets'),
  getPatrimoineSummary: () => ipcRenderer.invoke('get-patrimoine-summary'),
  getAssetLots: (assetId: number) => ipcRenderer.invoke('get-asset-lots', assetId),
  getDcaPlan: (assetId: number) => ipcRenderer.invoke('get-dca-plan', assetId),
  createAsset: (input: unknown) => ipcRenderer.invoke('create-asset', input),
  updateAsset: (id: number, input: unknown) => ipcRenderer.invoke('update-asset', id, input),
  deleteAsset: (id: number) => ipcRenderer.invoke('delete-asset', id),
  searchSymbol: (type: string, query: string) =>
    ipcRenderer.invoke('search-symbol', type, query),
  previewSymbol: (type: string, symbol: string) =>
    ipcRenderer.invoke('preview-symbol', type, symbol),
  refreshQuotes: () => ipcRenderer.invoke('refresh-quotes'),

  // Export / Restore
  exportDb: () => ipcRenderer.invoke('export-db') as Promise<{ success: boolean }>,
  exportCsv: () => ipcRenderer.invoke('export-csv') as Promise<{ success: boolean }>,
  restoreDb: () => ipcRenderer.invoke('restore-db') as Promise<{ success: boolean; error?: string }>,

  // App info & updates
  getAppVersion: () => ipcRenderer.invoke('get-app-version') as Promise<string>,
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),

  // Account management
  deleteAccount: (id: number) => ipcRenderer.invoke('delete-account', id),
  updateAccountCurrency: (id: number, currency: string) =>
    ipcRenderer.invoke('update-account-currency', id, currency),
  updateAccountFxRate: (id: number, fxRate: number) =>
    ipcRenderer.invoke('update-account-fx-rate', id, fxRate),

  // Notes / Tags
  setTransactionNote: (id: number, note: string | null) =>
    ipcRenderer.invoke('set-transaction-note', id, note),
  setTransactionTags: (id: number, tags: string | null) =>
    ipcRenderer.invoke('set-transaction-tags', id, tags),

  // Budgets
  getBudgets: () => ipcRenderer.invoke('get-budgets'),
  getBudgetsWithSpent: (startDate?: string, endDate?: string) =>
    ipcRenderer.invoke('get-budgets-with-spent', startDate, endDate),
  upsertBudget: (category: string, amount: number) =>
    ipcRenderer.invoke('upsert-budget', category, amount),
  deleteBudget: (id: number) => ipcRenderer.invoke('delete-budget', id),
  getCategoryMonthlyAverage: (category: string, months?: number) =>
    ipcRenderer.invoke('get-category-monthly-average', category, months),
  getCategoryMonthlyHistory: (category: string, months?: number) =>
    ipcRenderer.invoke('get-category-monthly-history', category, months),

  // Objectifs d'épargne
  getSavingsGoals: () => ipcRenderer.invoke('get-savings-goals'),
  createSavingsGoal: (name: string, targetAmount: number, targetDate: string | null, accountId: number | null) =>
    ipcRenderer.invoke('create-savings-goal', name, targetAmount, targetDate, accountId),
  updateSavingsGoal: (id: number, name: string, targetAmount: number, targetDate: string | null, accountId: number | null) =>
    ipcRenderer.invoke('update-savings-goal', id, name, targetAmount, targetDate, accountId),
  updateSavingsGoalAmount: (id: number, amount: number) =>
    ipcRenderer.invoke('update-savings-goal-amount', id, amount),
  deleteSavingsGoal: (id: number) => ipcRenderer.invoke('delete-savings-goal', id),

  // Profiles
  getProfiles: () => ipcRenderer.invoke('get-profiles') as Promise<ProfilesState>,
  createProfile: (name: string) => ipcRenderer.invoke('create-profile', name) as Promise<ProfilesState>,
  renameProfile: (id: string, name: string) => ipcRenderer.invoke('rename-profile', id, name) as Promise<ProfilesState>,
  deleteProfile: (id: string) => ipcRenderer.invoke('delete-profile', id) as Promise<ProfilesState>,
  switchProfile: (id: string) => ipcRenderer.invoke('switch-profile', id) as Promise<void>,

  // Mobile server
  startMobileServer: () => ipcRenderer.invoke('start-mobile-server') as Promise<MobileServerInfo>,
  stopMobileServer: () => ipcRenderer.invoke('stop-mobile-server'),
  getMobileServerStatus: () => ipcRenderer.invoke('get-mobile-server-status') as Promise<MobileServerInfo | null>
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.api = api
}
