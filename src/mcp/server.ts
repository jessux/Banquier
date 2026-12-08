// Serveur MCP (stdio) de Banquier : lecture des comptes / transactions / budgets / récurrences,
// écriture limitée aux catégories de transactions et aux budgets.
// ponytail: pas de verrou inter-processus (node-sqlite3-wasm n'en a pas) ; si l'appli et MCP écrivent
// en même temps ça peut entrer en conflit. Passer par l'IPC de l'appli si ça pose problème.
// Aucun appel réseau : pas de Powens, pas d'IA, pas de paiement. Tout reste sur la machine.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import * as db from '../main/database'
import { getActiveDbPath } from '../main/profiles'

const json = (data: unknown): { content: { type: 'text'; text: string }[] } => ({
  content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
})

const fail = (message: string): { content: { type: 'text'; text: string }[]; isError: true } => ({
  content: [{ type: 'text', text: message }],
  isError: true
})

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format AAAA-MM-JJ')
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Format AAAA-MM')

function monthRange(m: string): { start: string; end: string } {
  const [y, mo] = m.split('-').map(Number)
  const last = new Date(Date.UTC(y, mo, 0)).getUTCDate()
  return { start: `${m}-01`, end: `${m}-${String(last).padStart(2, '0')}` }
}

/** Catégories connues : arbre de catégories + catégories déjà utilisées par des transactions. */
function knownCategories(): Set<string> {
  return new Set([...db.getCategoryPaths(), ...db.getDistinctCategories()])
}

function checkCategory(category: string): string | null {
  if (knownCategories().has(category)) return null
  return `Catégorie inconnue : « ${category} ». Utilisez list_categories (format « Parent > Sous-catégorie »).`
}

function compile(pattern: string): RegExp | string {
  try {
    return new RegExp(pattern, 'i')
  } catch (e) {
    return `Expression régulière invalide : ${(e as Error).message}`
  }
}

function createServer(): McpServer {
  const server = new McpServer({ name: 'banquier', version: '1.0.0' })

  server.registerTool(
    'list_accounts',
    {
      description:
        "Liste les comptes avec leur solde. `balance` est le dernier solde connu (synchro bancaire), null pour un compte manuel ; `transactions_sum` est la somme des transactions importées.",
      inputSchema: {},
      annotations: { readOnlyHint: true }
    },
    async () => {
      const sums = new Map<number, number>()
      for (const t of db.getTransactions()) {
        if (t.account_id != null) sums.set(t.account_id, (sums.get(t.account_id) ?? 0) + t.amount)
      }
      return json(
        db.getAccounts().map((a) => ({
          ...a,
          transactions_sum: Math.round((sums.get(a.id) ?? 0) * 100) / 100
        }))
      )
    }
  )

  server.registerTool(
    'list_transactions',
    {
      description:
        "Liste / recherche les transactions (plus récentes d'abord). Un filtre `category` parent inclut ses sous-catégories. Montants négatifs = dépenses.",
      inputSchema: {
        search: z.string().optional().describe('Texte contenu dans le libellé'),
        category: z.string().optional().describe('Catégorie exacte ou parente, ex. « Banque » ou « Banque > Crédit immobilier »'),
        uncategorized: z.boolean().optional().describe('Seulement les transactions sans catégorie'),
        account_id: z.number().int().optional(),
        start_date: date.optional(),
        end_date: date.optional(),
        min_amount: z.number().optional(),
        max_amount: z.number().optional(),
        limit: z.number().int().min(1).max(500).default(50),
        offset: z.number().int().min(0).default(0)
      },
      annotations: { readOnlyHint: true }
    },
    async (a) => {
      const filters = {
        search: a.search,
        category: a.uncategorized ? '__none__' : a.category,
        accountId: a.account_id,
        startDate: a.start_date,
        endDate: a.end_date,
        minAmount: a.min_amount,
        maxAmount: a.max_amount
      }
      return json({
        total: db.countTransactions(filters),
        transactions: db.getTransactions({ ...filters, limit: a.limit, offset: a.offset })
      })
    }
  )

  server.registerTool(
    'list_categories',
    {
      description: 'Liste les catégories au format « Parent > Sous-catégorie », avec l’arbre (id, parent_id).',
      inputSchema: {},
      annotations: { readOnlyHint: true }
    },
    async () => json({ paths: [...knownCategories()].sort(), tree: db.getCategoryTree() })
  )

  server.registerTool(
    'set_transaction_category',
    {
      description: 'Change la catégorie d’une ou plusieurs transactions, par identifiant.',
      inputSchema: {
        ids: z.array(z.number().int()).min(1).max(1000),
        category: z.string().min(1)
      },
      annotations: { destructiveHint: false, idempotentHint: true }
    },
    async ({ ids, category }) => {
      const err = checkCategory(category)
      if (err) return fail(err)
      db.batchUpdateCategories(ids.map((id) => ({ id, category })))
      return json({ updated: ids.length, category })
    }
  )

  server.registerTool(
    'categorize_by_pattern',
    {
      description:
        'Catégorise toutes les transactions dont le libellé correspond à une expression régulière (insensible à la casse). Utilisez d’abord dry_run=true pour voir ce qui serait modifié. save_rule=true crée aussi une règle auto pour les futurs imports (comme dans l’appli).',
      inputSchema: {
        pattern: z.string().min(1).describe('Regex JavaScript, ex. « NETFLIX|SPOTIFY »'),
        category: z.string().min(1),
        dry_run: z.boolean().default(false),
        save_rule: z.boolean().default(false)
      },
      annotations: { destructiveHint: false, idempotentHint: true }
    },
    async ({ pattern, category, dry_run, save_rule }) => {
      const err = checkCategory(category)
      if (err) return fail(err)
      const regex = compile(pattern)
      if (typeof regex === 'string') return fail(regex)
      if (dry_run) {
        const matches = db.getTransactions().filter((t) => regex.test(t.description))
        return json({
          would_update: matches.length,
          sample: matches.slice(0, 20).map(({ id, date, description, amount, category }) => ({ id, date, description, amount, category }))
        })
      }
      const updated = db.updateCategoryByPattern(category, pattern)
      if (save_rule) db.upsertCategoryRule(pattern, category)
      return json({ updated, category, rule_saved: save_rule })
    }
  )

  server.registerTool(
    'list_budgets',
    {
      description: 'Liste les budgets : un plafond mensuel (€) par catégorie (sous-catégories incluses).',
      inputSchema: {},
      annotations: { readOnlyHint: true }
    },
    async () => json(db.getBudgets())
  )

  server.registerTool(
    'set_budget',
    {
      description: 'Crée ou modifie le plafond mensuel d’une catégorie (en général une catégorie parente).',
      inputSchema: { category: z.string().min(1), amount: z.number().positive() },
      annotations: { destructiveHint: false, idempotentHint: true }
    },
    async ({ category, amount }) => {
      const err = checkCategory(category)
      if (err) return fail(err)
      return json(db.upsertBudget(category, amount))
    }
  )

  server.registerTool(
    'delete_budget',
    {
      description: 'Supprime le budget d’une catégorie.',
      inputSchema: { category: z.string().min(1) },
      annotations: { destructiveHint: true, idempotentHint: true }
    },
    async ({ category }) => {
      const budget = db.getBudgets().find((b) => b.category === category)
      if (!budget) return fail(`Aucun budget pour « ${category} ».`)
      db.deleteBudget(budget.id)
      return json({ deleted: category })
    }
  )

  server.registerTool(
    'budget_status',
    {
      description:
        'Dépenses réelles par rapport au budget pour un mois (hors virements internes), comme la page Budgets.',
      inputSchema: { month: month.describe('Mois AAAA-MM, ex. 2026-11') },
      annotations: { readOnlyHint: true }
    },
    async ({ month }) => {
      const { start, end } = monthRange(month)
      const rows = db.getBudgetsWithSpent(start, end).map((b) => ({
        category: b.category,
        budget: b.amount,
        spent: Math.round(b.spent * 100) / 100,
        remaining: Math.round((b.amount - b.spent) * 100) / 100,
        percent: Math.round((b.spent / b.amount) * 100),
        over_budget: b.spent > b.amount
      }))
      const sum = (k: 'budget' | 'spent'): number => Math.round(rows.reduce((s, r) => s + r[k], 0) * 100) / 100
      return json({ month, start, end, total_budget: sum('budget'), total_spent: sum('spent'), budgets: rows })
    }
  )

  server.registerTool(
    'list_recurring',
    {
      description:
        'Dépenses récurrentes détectées (abonnements, prélèvements) avec fréquence et estimation mensuelle/annuelle.',
      inputSchema: {
        start_date: date.optional(),
        end_date: date.optional(),
        active_only: z.boolean().default(false),
        include_transactions: z.boolean().default(false)
      },
      annotations: { readOnlyHint: true }
    },
    async ({ start_date, end_date, active_only, include_transactions }) => {
      const summary = db.getRecurringExpenses(start_date, end_date)
      const items = summary.items
        .filter((i) => !active_only || i.active)
        .map((i) => (include_transactions ? i : { ...i, transactions: undefined }))
      return json({ ...summary, items })
    }
  )

  return server
}

const dbPath = process.env.BANQUIER_DB || getActiveDbPath()
db.initDatabase(dbPath)
createServer()
  .connect(new StdioServerTransport())
  .then(() => console.error(`[banquier-mcp] base : ${dbPath}`))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
