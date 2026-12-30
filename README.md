# 🏦 Banquier

> **Vos relevés bancaires enfin sous contrôle — sans abonnement, sans revente de données.**

### ⬇️ Télécharger Banquier

- **[➡️ Dernière version (installeur Windows)](https://github.com/jessux/Banquier/releases/latest)** — le plus simple, téléchargez le `.exe` et lancez-le
- **[🍎 macOS](https://github.com/jessux/Banquier/releases/latest)** — le fichier `.dmg` de la même release (build non signé, voir note ci-dessous)
- **[🐧 Linux](https://github.com/jessux/Banquier/releases/latest)** — `.AppImage` (portable) ou `.deb` (Debian/Ubuntu) de la même release
- **[📱 Android](https://github.com/jessux/Banquier/releases/latest)** — le fichier `.apk` de la même release (voir [`docs/mobile.md`](docs/mobile.md) pour les fonctionnalités déjà portées)
- **[📜 Toutes les versions / historique des releases](https://github.com/jessux/Banquier/releases)** — versions précédentes et notes de version

> Astuce : dans la page d'une release, les fichiers se trouvent dans la section **« Assets »** (cliquez pour la déplier) : `.exe` pour Windows, `.dmg` pour macOS, `.AppImage`/`.deb` pour Linux, `.apk` pour Android.

> **macOS** : le build n'est pas signé (pas de compte développeur Apple). Gatekeeper bloquera l'ouverture directe — clic droit → Ouvrir, ou `xattr -cr /Applications/Banquier.app` après installation.

Banquier est une application de bureau qui importe vos relevés (CSV, PDF), les catégorise automatiquement par IA, et vous donne une vision claire de vos finances. Tout tourne sur votre machine. Vos données ne quittent jamais votre disque.

---

## Pourquoi Banquier ?

Les apps de gestion de budget en ligne sont pratiques — jusqu'au jour où elles revendent vos données, augmentent leurs tarifs, ou ferment. Banquier prend le contre-pied : **open source, zéro abonnement, vos données sous votre contrôle**.

- Vos relevés restent sur votre machine (SQLite dans `AppData`)
- Le cœur de l'application fonctionne **100 % hors ligne** (import CSV/PDF, catégories, règles, budgets, récurrences, comparaison, simulateur)
- Trois fonctionnalités optionnelles font appel à des services externes :
  - **Powens (OpenBanking)** — synchronisation automatique depuis votre banque via l'API Powens
  - **IA (OpenRouter)** — catégorisation assistée et chat financier via un LLM externe
  - **Cotations marché (CoinGecko / Yahoo Finance)** — cours en direct pour le module Patrimoine (actions, ETF, cryptomonnaies)
- Sans ces options, aucune donnée ne quitte votre machine

---

## Ce que ça fait

| Fonctionnalité | Détail |
|---|---|
| 🚀 **Onboarding** | Assistant pas-à-pas : connexion Powens ou import manuel, transactions, catégorisation, IA |
| 📥 **Import** | CSV et PDF depuis n'importe quelle banque française — le parsing est 100 % local, aucune donnée envoyée en ligne |
| 🧠 **Mémoire marchand** | Chaque catégorie que vous posez est retenue pour ce marchand et rejouée aux imports suivants : la même question ne se repose jamais. Un dictionnaire d'enseignes françaises embarqué couvre le premier import |
| 🤖 **Catégorisation IA** | OpenRouter propose une catégorie par **marchand** restant (avec recherche web), avec un indice de confiance ; les propositions sûres sont pré-cochées, les douteuses signalées « à vérifier ». Rien n'est écrit sans votre validation, sauf si vous activez le mode automatique |
| 📋 **Règles automatiques** | "Le libellé contient AMAZON → Shopping" (ou une regex si vous préférez), appliquées à chaque import et rejouables à la demande |
| 🔄 **Virements internes** | Détection des mouvements entre vos propres comptes, qui gonflent artificiellement dépenses et revenus |
| 🔍 **Filtres avancés** | Recherche, catégorie, compte, date, montant min/max, tags, virements internes |
| 📄 **Pagination** | Affichage 75 transactions/page, tri serveur — fluide même sur 10 000+ entrées |
| 📊 **Dashboard** | Dépenses, revenus, tendances mois par mois, répartition par catégorie, top marchands + aperçu des budgets |
| 🎯 **Budgets** | Plafonds mensuels par catégorie, montant suggéré automatiquement, alertes visuelles de dépassement |
| 🏆 **Objectifs d'épargne** | Montant cible + échéance optionnelle, progression automatique si lié à un compte, ou saisie manuelle sinon |
| 🔁 **Récurrences** | Détection automatique des abonnements/prélèvements récurrents, statut actif/probablement résilié, coût mensuel/annuel estimé |
| ⚖️ **Comparaison** | Compare les dépenses par catégorie entre deux périodes (mois, année ou plage personnalisée) |
| 📈 **Prévisionnel** | Projette le solde de vos comptes sur 3/6/12 mois à partir des revenus et dépenses récurrents détectés |
| 💰 **Patrimoine** | Suivi multi-actifs (immobilier, actions, ETF, crypto, liquidités, assurance-vie…) avec cours en direct, lots d'achat, plan d'investissement programmé (DCA) et historique de valeur nette |
| 🧮 **Simulateurs** | Épargne (intérêts composés, versement ↔ capital final) et prêt (mensualité ↔ montant empruntable, tableau d'amortissement, hors assurance) |
| 💬 **Chat financier** | Assistant IA multi-conversations avec mémoire, streaming et appel d'outils sur vos données réelles |
| 🏦 **Multi-comptes** | Courant, épargne, multi-devises avec taux de conversion saisi manuellement |
| 📝 **Notes & Tags** | Annotez et taguez vos transactions librement |
| 👤 **Profils** | Plusieurs profils indépendants sur une même installation, chacun avec sa propre base SQLite (ex. perso / pro) |
| 👨‍👩‍👧 **Dashboard famille** | Page web pour les appareils de la maison (Wi-Fi uniquement, QR code) : dépenses par mois et par catégorie, sans opérations ni soldes, et liens utiles modifiables (CAF, Ameli, cantine…) |
| 🔒 **Vie privée** | Données stockées localement (SQLite) — IA, Powens et cotations Patrimoine sont les 3 seules fonctions qui contactent des services externes, et restent optionnelles |

---

## Android & iOS

Banquier est aussi disponible en app Android, avec l'essentiel des fonctionnalités desktop portées : cœur hors-ligne (comptes, transactions, import CSV, catégories, règles, budgets, dashboard), catégorisation IA et chat, sync Powens, Patrimoine, import PDF, récurrences/comparaison/simulateur. Seul le cœur hors-ligne est aujourd'hui validé en usage réel ; le reste fonctionne mais n'a pas encore été testé de bout en bout sur un appareil physique. Voir [`docs/mobile.md`](docs/mobile.md) pour le détail.

Le portage iOS n'en est qu'à ses débuts : pas encore de version installable sur iPhone.

---

## Sauvegarder et restaurer vos données

Toutes vos données sont dans un seul fichier SQLite. Banquier vous donne deux façons de les exporter depuis **Paramètres → Export**.

### Export SQLite (sauvegarde complète)

Exporte une copie exacte de la base : transactions, catégories, règles, comptes, budgets. Fichier produit : `banquier-backup-YYYY-MM-DD.db`.

**Restaurer une sauvegarde** — depuis **Paramètres → Données → Restaurer une sauvegarde…** :

1. Cliquez sur "Restaurer une sauvegarde…" et confirmez
2. Sélectionnez votre fichier `.db`
3. L'application recharge automatiquement avec les données restaurées

Vous pouvez aussi restaurer manuellement (application fermée) en remplaçant :
```
%APPDATA%\banquier\banquier.db   ← Windows
```

### Export CSV (transactions uniquement)

Exporte toutes vos transactions dans un fichier `transactions-YYYY-MM-DD.csv` — pratique pour ouvrir dans Excel ou migrer vers un autre outil.

> **Emplacement de la base de données**
> ```
> Windows : %APPDATA%\banquier\banquier.db
> ```
> Vous pouvez copier ce fichier à tout moment (application fermée) pour faire une sauvegarde manuelle.

---

## Configurer l'IA (optionnel)

L'IA tourne via [OpenRouter](https://openrouter.ai) — un seul accès pour des dizaines de modèles (Claude, GPT-4, Mistral…).

1. Créez un compte sur **openrouter.ai** et générez une clé API
2. Dans Banquier : **Paramètres → Clé API**
3. Choisissez votre modèle (recommandé (gratuit): `openrouter/free`)

Sans clé API, tout le reste de l'application fonctionne normalement.

---

## Serveur MCP (Claude et autres clients MCP)

Banquier inclut un serveur [MCP](https://modelcontextprotocol.io) (transport stdio) pour qu'un assistant comme Claude lise et range vos données directement, sans piloter l'interface. Il ouvre la même base SQLite que l'application (profil actif) et **ne fait aucun appel réseau** : pas de Powens, pas d'IA, aucun paiement. Les seules écritures possibles sont la catégorie des transactions et les budgets.

| Outil | Rôle |
|---|---|
| `list_accounts` | Comptes et soldes |
| `list_transactions` | Recherche : texte, catégorie (parente incluant ses sous-catégories), compte, dates, montants, non catégorisées |
| `list_categories` | Catégories `Parent > Sous-catégorie` |
| `set_transaction_category` | Recatégorise une ou plusieurs transactions par id |
| `categorize_by_pattern` | Recatégorise par regex (`dry_run` pour prévisualiser, `save_rule` pour créer une règle auto) |
| `list_budgets` / `set_budget` / `delete_budget` | Plafonds mensuels par catégorie |
| `budget_status` | Dépensé vs budget pour un mois `AAAA-MM` |
| `list_recurring` | Dépenses récurrentes détectées |

**Construire puis enregistrer le serveur** (depuis le dossier du dépôt) :

```bash
npm install
npm run build:mcp          # produit out/mcp/server.js
claude mcp add banquier -- node "D:/Dev/Banquier/out/mcp/server.js"
```

Ou dans un `.mcp.json` (Claude Code) / la config de Claude Desktop :

```json
{
  "mcpServers": {
    "banquier": {
      "command": "node",
      "args": ["D:/Dev/Banquier/out/mcp/server.js"]
    }
  }
}
```

Variables d'environnement facultatives : `BANQUIER_DB` (chemin d'une autre base `.db`), `BANQUIER_USER_DATA` (dossier de données si différent de `%APPDATA%\banquier`).

> Les modifications faites via MCP apparaissent dans l'application après rafraîchissement de la page. Évitez de modifier les mêmes données dans l'appli et via MCP au même instant : la base n'a pas de verrou inter-processus.

Test : `npm test` inclut `src/mcp/server.test.ts`, qui démarre le serveur sur une base temporaire et appelle les outils.

---

## Proxy d'entreprise

Si vous êtes sur un PC professionnel derrière un proxy, Banquier le détecte automatiquement (Internet Options / registre Windows) — aucune action requise dans la plupart des cas.

Les certificats HTTPS sont vérifiés, y compris ceux d'un proxy qui inspecte le trafic : Banquier fait confiance au magasin de certificats du système, où l'entreprise installe sa racine. Si les connexions restent bloquées malgré tout, cochez **Paramètres → Réseau → Accepter les certificats HTTPS non vérifiés** puis redémarrez (à réserver à ce cas : l'option désactive une protection contre l'interception).

---

## Soutenir le projet

Si Banquier vous est utile, vous pouvez soutenir son développement sur [Ko-fi](https://ko-fi.com/gabrielkahlouche).

---

## Limites connues

Le projet est fonctionnel mais tout n'a pas le même niveau de maturité (tests, portage mobile, signature macOS…) — détail dans [`docs/limitations.md`](docs/limitations.md).

---

## Vous êtes développeur ?

La stack technique, les commandes de build et la structure du code sont documentées dans [`docs/developpement.md`](docs/developpement.md).

---

*Fait pour ceux qui veulent comprendre où passe leur argent — sans payer pour ça.*
