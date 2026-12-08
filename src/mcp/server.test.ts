// Construit le serveur MCP, le démarre sur une base temporaire et appelle quelques outils.
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { execSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { Database } from 'node-sqlite3-wasm'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const root = path.resolve(__dirname, '../..')
let tmpDir: string
let dbPath: string
let client: Client

async function call(name: string, args: Record<string, unknown> = {}): Promise<{ isError?: boolean; data: any }> {
  const res = (await client.callTool({ name, arguments: args })) as { isError?: boolean; content: { text: string }[] }
  return { isError: res.isError, data: res.isError ? undefined : JSON.parse(res.content[0].text) }
}

beforeAll(async () => {
  execSync('npm run build:mcp', { cwd: root, stdio: 'ignore' })
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'banquier-mcp-test-'))
  dbPath = path.join(tmpDir, 'test.db')
  client = new Client({ name: 'test', version: '1.0.0' })
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [path.join(root, 'out/mcp/server.js')],
      env: { ...process.env, BANQUIER_DB: dbPath } as Record<string, string>,
      stderr: 'ignore'
    })
  )
}, 30_000)

afterAll(async () => {
  await client?.close()
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

describe('serveur MCP', () => {
  it('liste les catégories, recatégorise par motif et calcule le budget du mois', async () => {
    const { tools } = await client.listTools()
    expect(tools.map((t) => t.name)).toContain('budget_status')

    // Base créée et catégories par défaut semées au démarrage du serveur.
    const cats = await call('list_categories')
    expect(cats.data.paths).toContain('Restaurants > Fast-food')

    // Données de test insérées directement dans la base (autre connexion, comme l'appli).
    const raw = new Database(dbPath)
    raw.run("INSERT INTO accounts (name, bank, currency) VALUES ('Courant', 'test', 'EUR')")
    raw.run("INSERT INTO transactions (account_id, date, description, amount) VALUES (1, '2026-11-03', 'CB MCDONALDS 0311', -12.5)")
    raw.run("INSERT INTO transactions (account_id, date, description, amount) VALUES (1, '2026-11-10', 'CB BURGER KING', -9.5)")
    raw.run("INSERT INTO transactions (account_id, date, description, amount) VALUES (1, '2026-11-28', 'SALAIRE', 2000)")
    raw.close()

    expect((await call('set_budget', { category: 'Inexistante', amount: 10 })).isError).toBe(true)

    const preview = await call('categorize_by_pattern', { pattern: 'mcdonald|burger', category: 'Restaurants > Fast-food', dry_run: true })
    expect(preview.data.would_update).toBe(2)
    const applied = await call('categorize_by_pattern', { pattern: 'mcdonald|burger', category: 'Restaurants > Fast-food' })
    expect(applied.data.updated).toBe(2)

    expect((await call('list_transactions', { category: 'Restaurants' })).data.total).toBe(2)

    await call('set_budget', { category: 'Restaurants', amount: 20 })
    const status = await call('budget_status', { month: '2026-11' })
    expect(status.data.budgets[0]).toMatchObject({ category: 'Restaurants', spent: 22, over_budget: true })

    expect((await call('list_accounts')).data[0].transactions_sum).toBe(1978)
  })
})
