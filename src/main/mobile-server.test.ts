import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'fs'
import http from 'http'
import os from 'os'
import path from 'path'
import type { AddressInfo } from 'net'
import * as db from './database'
import { localDate } from '../shared/dates'
import type { FamilleConfig } from '../shared/types'
import { donneesFamille, handleRequest, validerLiens, type FamilleStore } from './mobile-server'

let tmpDir: string
beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'banquier-famille-test-'))
  db.initDatabase(path.join(tmpDir, 'test.db'))
  const tx = { account_id: null, date: localDate(), note: null, tags: null }
  const imp = db.createImport('test.csv', 5)
  db.insertTransactions([
    { ...tx, description: 'CARREFOUR SECRET', amount: -80, category: 'Alimentation > Grandes surfaces', import_id: imp.id },
    { ...tx, description: 'BOULANGER', amount: -20, category: 'Alimentation', import_id: imp.id },
    { ...tx, description: 'LIVRET A', amount: -500, category: 'Épargne > Virement épargne', import_id: imp.id },
    { ...tx, description: 'VERS JOINT', amount: -300, category: 'Virement internes', import_id: imp.id },
    { ...tx, description: 'SALAIRE', amount: 2000, category: 'Salaire', import_id: imp.id }
  ], imp.id)
})
afterEach(() => {
  db.closeDatabase()
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

const settings = { currency: 'EUR', locale: 'fr-FR', openrouterApiKey: 'CLE-SECRETE', openrouterModel: '' }

describe('donneesFamille', () => {
  it('ne compte ni épargne, ni virements internes, ni revenus', () => {
    const d = donneesFamille(settings, []) as { mois: { mois: string; total: number; categories: { nom: string }[] }[] }
    expect(d.mois).toHaveLength(13)
    const dernier = d.mois[12]
    expect(dernier.mois).toBe(localDate().slice(0, 7))
    expect(dernier.total).toBe(100)
    expect(dernier.categories.map((c) => c.nom)).toEqual(['Alimentation'])
  })

  it('ne laisse sortir ni libellé ni réglage', () => {
    const json = JSON.stringify(donneesFamille(settings, []))
    expect(json).not.toContain('SECRET')
    expect(JSON.stringify(donneesFamille({}, []))).toContain('"currency":"EUR"')
  })
})

describe('validerLiens', () => {
  const lien = (url: string): unknown => [{ nom: 'CAF', groupe: 'Aides', url }]
  it('accepte http(s) et refuse le reste', () => {
    expect(validerLiens(lien('https://www.caf.fr'))).toEqual([{ nom: 'CAF', groupe: 'Aides', url: 'https://www.caf.fr/' }])
    for (const url of ['javascript:alert(1)', 'data:text/html,x', 'file:///C:/', 'pas une adresse']) {
      expect(validerLiens(lien(url))).toBeNull()
    }
    expect(validerLiens([null])).toBeNull()
    expect(validerLiens({})).toBeNull()
  })
})

describe('accès', () => {
  it('exige le jeton et enregistre les liens', async () => {
    let famille: FamilleConfig = { token: 'bon' }
    const store = { get: (k: string) => (k === 'famille' ? famille : settings), set: (_: string, v: FamilleConfig) => { famille = v } } as unknown as FamilleStore
    const s = http.createServer((q, r) => void handleRequest(q, r, store))
    await new Promise<void>((ok) => s.listen(0, '127.0.0.1', ok))
    const base = `http://127.0.0.1:${(s.address() as AddressInfo).port}`
    const statut = async (chemin: string, init?: RequestInit): Promise<number> => (await fetch(base + chemin, init)).status
    const headers = { 'x-token': 'bon' }
    try {
      expect(await statut('/')).toBe(200)
      expect(await statut('/api/famille')).toBe(401)
      expect(await statut('/api/famille', { headers: { 'x-token': 'faux' } })).toBe(401)
      expect(await statut('/api/famille', { headers })).toBe(200)
      expect(await statut('/api/liens', { method: 'PUT', headers, body: 'pas du json' })).toBe(400)
      expect(await statut('/api/liens', { method: 'PUT', headers, body: '[{"nom":"Cantine","groupe":"Enfants","url":"https://exemple.fr"}]' })).toBe(200)
      expect(famille).toEqual({ token: 'bon', liens: [{ nom: 'Cantine', groupe: 'Enfants', url: 'https://exemple.fr/' }] })
      famille = {}
      expect(await statut('/api/famille')).toBe(401) // jeton révoqué : même une requête sans jeton est refusée
    } finally {
      s.closeAllConnections()
      s.close()
    }
  })
})
