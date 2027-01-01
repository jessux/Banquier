# Changelog

## [1.40.0](https://github.com/jessux/Banquier/compare/v1.39.0...v1.40.0) (2027-01-01)


### Nouvelles fonctionnalités

* signaler un accès bancaire expiré et le renouveler depuis les paramètres ([89016e1](https://github.com/jessux/Banquier/commit/89016e163c7009aae623e5845d552e9e4a5e97e8))
* signaler un accès bancaire expiré et le renouveler depuis les paramètres ([29acf83](https://github.com/jessux/Banquier/commit/29acf83a87995286a9216f675c3bc5f093122e74))

## [1.39.0](https://github.com/jessux/Banquier/compare/v1.38.0...v1.39.0) (2026-12-30)


### Nouvelles fonctionnalités

* dashboard famille sur le réseau local (dépenses et liens utiles) ([f4b8255](https://github.com/jessux/Banquier/commit/f4b82559314895953d7169742df64a0ca77abbf7))
* dashboard famille sur le réseau local (dépenses et liens utiles) ([07ad86c](https://github.com/jessux/Banquier/commit/07ad86c5e8624f51981a67afcb53dfa731da2083))
* ergonomie (récurrences, budgets, prévisionnel, menu) et vérification HTTPS réactivée ([3c552f2](https://github.com/jessux/Banquier/commit/3c552f2273ce904933a3a85a86c4f60a77418f6a))
* ergonomie (récurrences, budgets, prévisionnel, menu) et vérification HTTPS réactivée ([c471226](https://github.com/jessux/Banquier/commit/c47122651a9751f3ddf347eabb7368d1b554fff6))


### Corrections de bugs

* **dates:** bornes de période en date locale (budgets décalés d'un jour) ([0bb648a](https://github.com/jessux/Banquier/commit/0bb648a6f79c2e6e81f682d8e77952480ca94097))
* **dates:** calculer les bornes de période en date locale ([b4bdb7a](https://github.com/jessux/Banquier/commit/b4bdb7a63a0647fc454582a50bb7e3d08b28308a))

## [1.38.0](https://github.com/jessux/Banquier/compare/v1.37.0...v1.38.0) (2026-12-08)


### Nouvelles fonctionnalités

* serveur MCP stdio (comptes, transactions, catégories, budgets) ([a7619bc](https://github.com/jessux/Banquier/commit/a7619bcf4a760bb555afeb3683fa452da05acc59))
* serveur MCP stdio pour lire et ranger les données de Banquier ([c7829da](https://github.com/jessux/Banquier/commit/c7829dad75438c12a0f2c88c02f05bc88df9d49b))

## [1.37.0](https://github.com/jessux/Banquier/compare/v1.36.0...v1.37.0) (2026-08-27)


### Nouvelles fonctionnalités

* **mobile:** autorisation explicite du fonctionnement en arrière-plan (Android) ([#111](https://github.com/jessux/Banquier/issues/111)) ([d64ccc9](https://github.com/jessux/Banquier/commit/d64ccc976591a0a34ad6540000521a8523b8e3ee))

## [1.36.0](https://github.com/jessux/Banquier/compare/v1.35.0...v1.36.0) (2026-08-26)


### Nouvelles fonctionnalités

* **mobile:** surveillance Powens en arrière-plan, app fermée ([2cbb50c](https://github.com/jessux/Banquier/commit/2cbb50cfd5920574e894ccfc77b4febceacbf0d6))
* **mobile:** surveillance Powens en arrière-plan, app fermée ([cdf4f22](https://github.com/jessux/Banquier/commit/cdf4f22b3271b1d2684ef1b931af600fd3a11e33))

## [1.35.0](https://github.com/jessux/Banquier/compare/v1.34.4...v1.35.0) (2026-08-12)


### Nouvelles fonctionnalités

* **categorisation:** étoffe le dictionnaire d'enseignes françaises ([93ad470](https://github.com/jessux/Banquier/commit/93ad470c6eff020735f2efe0e414c747ef2aa0d4))
* **categorisation:** étoffe le dictionnaire d'enseignes françaises ([4fb0b97](https://github.com/jessux/Banquier/commit/4fb0b979b6fe82887a5fed2ac38556cd09c2149b))
* **categorisation:** recherche web ciblée par marchand en second passage ([47169ce](https://github.com/jessux/Banquier/commit/47169ce87dfbc8c7994c3802f6610ef6f0d7ed0d))


### Corrections de bugs

* **mobile:** erreur à la première connexion Powens alors que la banque est rattachée ([43b5dc7](https://github.com/jessux/Banquier/commit/43b5dc74666290afa6ecd7dd09fafc686d7247f8))
* **mobile:** erreur à la première connexion Powens alors que la banque est rattachée ([88cff24](https://github.com/jessux/Banquier/commit/88cff245d39c4777502e05059fa99ad0e67be478))

## [1.34.4](https://github.com/jessux/Banquier/compare/v1.34.3...v1.34.4) (2026-08-12)


### Corrections de bugs

* **ci:** retente npm ci et le téléchargement Gradle sur échec réseau ([26faf0f](https://github.com/jessux/Banquier/commit/26faf0f9f3e84e9bedbadd7ebf80b6373087175d))

## [1.34.3](https://github.com/jessux/Banquier/compare/v1.34.2...v1.34.3) (2026-08-12)


### Corrections de bugs

* **android:** désactive Auto Backup pour éviter CapacitorSQLitePlugin: null ([80c7584](https://github.com/jessux/Banquier/commit/80c7584b87efc7e5e831917e8df5b43c65510f35))
* **ios:** corrige les chemins Windows dans Package.swift (SPM) ([df88cbe](https://github.com/jessux/Banquier/commit/df88cbec81b30b6053e381334a1106134e3b5856))
* **ios:** corrige les chemins Windows dans Package.swift (SPM) ([c4dde37](https://github.com/jessux/Banquier/commit/c4dde371a52224e36250f67d75699c861a44845a))
* **mobile:** corrige CapacitorSQLitePlugin: null sur iOS et Android ([bf86c85](https://github.com/jessux/Banquier/commit/bf86c85a7c4d773154107fe8608925d818cab702))

## [1.34.2](https://github.com/jessux/Banquier/compare/v1.34.1...v1.34.2) (2026-08-12)


### Corrections de bugs

* corrige "no such column: merchant_key" au démarrage sur base existante ([811891f](https://github.com/jessux/Banquier/commit/811891f855b4bdf27c1f07697777a19f131df314))
* corrige "no such column: merchant_key" au démarrage sur base existante ([bc40e31](https://github.com/jessux/Banquier/commit/bc40e316dc55a3356fb76c9d914f0467b37f2742))

## [1.34.1](https://github.com/jessux/Banquier/compare/v1.34.0...v1.34.1) (2026-08-12)


### Corrections de bugs

* **mobile:** corrige l'ecran noir au premier lancement apres mise a jour ([30b0c4d](https://github.com/jessux/Banquier/commit/30b0c4d37271bd5eb47d450fec12542ee765caea))
* **mobile:** corrige l'ecran noir au premier lancement apres mise a jour ([b538005](https://github.com/jessux/Banquier/commit/b538005109aea4d334441b3a557cc238963ceca0))

## [1.34.0](https://github.com/jessux/Banquier/compare/v1.33.0...v1.34.0) (2026-08-12)


### Nouvelles fonctionnalités

* **categorisation:** cle marchand stable pour regrouper les transactions ([98b20ef](https://github.com/jessux/Banquier/commit/98b20efacf5639600def4f53279f7214f0204d9d))
* **categorisation:** dictionnaire d'enseignes francaises embarque ([79ec52c](https://github.com/jessux/Banquier/commit/79ec52ce384b7e2fc0913dae38512c98c2cdc969))
* **categorisation:** interroge le LLM par marchand et non par transaction ([c3badbf](https://github.com/jessux/Banquier/commit/c3badbfbbb5cd0e6d5d89b7cec0f2b4938fcd6f3))
* **categorisation:** memorise les decisions par marchand et les rejoue ([171477d](https://github.com/jessux/Banquier/commit/171477d5044c1e8864ea218f44677e9db8398a71))
* **categorisation:** mode automatique optionnel et reliquat visible ([a9714c9](https://github.com/jessux/Banquier/commit/a9714c9ffc761203afbf8a52cf6459d0c57ae8d6))
* **categorisation:** rattrape les marchands proches de ceux deja decides ([c02a4a5](https://github.com/jessux/Banquier/commit/c02a4a5fc0fedf6a1f0256246246685d76adb9f9))
* **categorisation:** reduit a neant la penibilite de la categorisation ([7f84dd3](https://github.com/jessux/Banquier/commit/7f84dd3f5011b39e5400a3ceffdd53e05a6585ff))
* **categorisation:** revue des propositions au clavier ([8d0411a](https://github.com/jessux/Banquier/commit/8d0411ad82cf6c48d8862c1b99bda0d5bd7827db))
* **categorisation:** trace la provenance des categories et la donne a piloter ([5ad6b4d](https://github.com/jessux/Banquier/commit/5ad6b4d8fa799ef381bf1017a66b30681c3a36a9))
* **categorisation:** virements internes detectes et regles sans regex ([82fe17c](https://github.com/jessux/Banquier/commit/82fe17c6846af4c63428858b9daf9caaa9a927d3))


### Corrections de bugs

* **db:** defait la migration de schema laissee par les packs de regles ([e27390c](https://github.com/jessux/Banquier/commit/e27390ca7c8bc19869a82c861f3cea5d02376b6c))
* **regles:** retire les packs de regles et la file de partage ([93198ee](https://github.com/jessux/Banquier/commit/93198eee3299ff69cfd63251aa9b5097ec1538c3))
* **regles:** retire les packs de regles et la file de partage ([54b9b37](https://github.com/jessux/Banquier/commit/54b9b37544c6b7a556133b0fc85c3e27edc54543))


### Documentation

* **categorisation:** ajoute le fichier de suivi du chantier ([321aa3b](https://github.com/jessux/Banquier/commit/321aa3bda7f7bae1c4e1d877f53e5ccb1df0c070))
* **categorisation:** corrige le schema de cascade ([019aebb](https://github.com/jessux/Banquier/commit/019aebbe6a6310bb393748372aae2b7a95c2a9f8))
* **categorisation:** met a jour le README et cloture le suivi ([3ac3534](https://github.com/jessux/Banquier/commit/3ac3534bcafde4198c69590d099ebeb28691ac21))

## [1.33.0](https://github.com/jessux/Banquier/compare/v1.32.0...v1.33.0) (2026-08-12)


### Nouvelles fonctionnalités

* **regles:** packs de categories et de regles communautaires ([f8fbc25](https://github.com/jessux/Banquier/commit/f8fbc2516dabcf0858e60dfed856d46ff018c85b))


### Corrections de bugs

* **transactions:** n'exclut plus les factures internet des depenses ([b8224a6](https://github.com/jessux/Banquier/commit/b8224a60da82dbb2583f73a6449b4f5c253f6577))


### Documentation

* update README and add development guide for developers ([69480fe](https://github.com/jessux/Banquier/commit/69480fec80203873f2d03a5689078e7e8f2cd35e))

## [1.32.0](https://github.com/jessux/Banquier/compare/v1.31.1...v1.32.0) (2026-08-10)


### Nouvelles fonctionnalités

* ajoute le prévisionnel de trésorerie et les objectifs d'épargne ([067f9e9](https://github.com/jessux/Banquier/commit/067f9e938d2ef8447ae2450c428f3aa30e440761))
* ajoute un simulateur de prêt/crédit ([880584d](https://github.com/jessux/Banquier/commit/880584ddb754c7835b65d482715e925a158c0ad7))
* simulateur de prêt, prévisionnel de trésorerie et objectifs d'épargne ([fcb6c0d](https://github.com/jessux/Banquier/commit/fcb6c0d38addb48f45a8d7edcc37fb9e237185d9))
* **tests:** add unit tests for database and LLM functionality ([881409c](https://github.com/jessux/Banquier/commit/881409c573c6d4625651ffbf32743ad0c3dd801d))


### Corrections de bugs

* ajoute outDir manquant à tsconfig.web.json ([2af3642](https://github.com/jessux/Banquier/commit/2af3642f3f2673d3dc45ce18af2e4ca4d9299f97))
* remplace les URLs du registre npm interne dans package-lock.json ([8b979cb](https://github.com/jessux/Banquier/commit/8b979cba34d05a4b1522da913ded97ed5da5df16))
* supprime les artefacts .js/.d.ts compilés qui masquaient le vrai code renderer ([d279f91](https://github.com/jessux/Banquier/commit/d279f910663bddaddbbf053a6cd4e3a3b416adea))
* update AI categorization step title and description for clarity ([9b2fb48](https://github.com/jessux/Banquier/commit/9b2fb48d20d62df485d5d7219920ecdd1de77245))


### Documentation

* add limitations section to clarify project status and known issues ([c2eb9c5](https://github.com/jessux/Banquier/commit/c2eb9c5fa9c771301705732a494bd7032554ca4f))
* met à jour le README et la doc mobile pour les nouvelles fonctionnalités ([a7aa1c3](https://github.com/jessux/Banquier/commit/a7aa1c36eb03f2cc75f6ad7ddaba6650033d3d19))

## [1.31.1](https://github.com/jessux/Banquier/compare/v1.31.0...v1.31.1) (2026-08-07)


### Corrections de bugs

* supprime le doublon d'import CategorizationProposal dans window-api ([0a3c8b8](https://github.com/jessux/Banquier/commit/0a3c8b8bcbf8a4658a0fbc7590ec204900a90f3a))

## [1.31.0](https://github.com/jessux/Banquier/compare/v1.30.2...v1.31.0) (2026-08-07)


### Nouvelles fonctionnalités

* add category color utilities and shared types ([dd4031c](https://github.com/jessux/Banquier/commit/dd4031c94c9c8cf13f0838b87611c2cc09e737d7))
* ajout de la catégorisation par IA avec propositions validées par l'utilisateur ([d327a5c](https://github.com/jessux/Banquier/commit/d327a5c99a9c6df4f55aeba91c534d2e3f5e9a2d))
* améliore la catégorisation des transactions avec des propositions d'IA ([7615fc8](https://github.com/jessux/Banquier/commit/7615fc819bbab7ffabf65e4d4cbf4592aae84e31))

## [1.30.2](https://github.com/jessux/Banquier/compare/v1.30.1...v1.30.2) (2026-08-06)


### Corrections de bugs

* **import:** rend l'import PDF 100% hors ligne et généralise le parseur (BNP + Revolut) ([c6c03e5](https://github.com/jessux/Banquier/commit/c6c03e56bbd9e5634932779eab606f528028eebe))

## [1.30.1](https://github.com/jessux/Banquier/compare/v1.30.0...v1.30.1) (2026-08-06)


### Corrections de bugs

* **transactions:** positionne correctement le menu de catégorisation ([6a8153a](https://github.com/jessux/Banquier/commit/6a8153a0dc3a2a983c392e71c2a06ecc3484d243))
* **transactions:** positionne correctement le menu de catégorisation ([77cfabb](https://github.com/jessux/Banquier/commit/77cfabb297df676b9ba33684eb969b2334a3f153))

## [1.30.0](https://github.com/jessux/Banquier/compare/v1.29.1...v1.30.0) (2026-08-05)


### Nouvelles fonctionnalités

* **mobile:** porte l'import PDF (Phase 5) ([1cf1005](https://github.com/jessux/Banquier/commit/1cf10053ec1de06ccd16929055a3886e57d5d737))
* **mobile:** porte l'import PDF (Phase 5) ([f2bc9f5](https://github.com/jessux/Banquier/commit/f2bc9f5fba445ae867bd45c58028c82514b315aa))
* **mobile:** porte l'import PDF (Phase 5) ([#81](https://github.com/jessux/Banquier/issues/81)) ([1cf1005](https://github.com/jessux/Banquier/commit/1cf10053ec1de06ccd16929055a3886e57d5d737))
* **mobile:** porte le suivi du Patrimoine (Phase 4) ([92a1142](https://github.com/jessux/Banquier/commit/92a1142cbbd60409a76dc19564d9d6ff0a969340))
* **mobile:** porte le suivi du Patrimoine (Phase 4) ([f9af988](https://github.com/jessux/Banquier/commit/f9af988295b6fc28fcaec14c22b5de643c9aeffe))
* **mobile:** porte le suivi du Patrimoine (Phase 4) ([#80](https://github.com/jessux/Banquier/issues/80)) ([92a1142](https://github.com/jessux/Banquier/commit/92a1142cbbd60409a76dc19564d9d6ff0a969340))
* **mobile:** porte Récurrences, Comparaison et Simulateur (Phase 6) ([7ae1509](https://github.com/jessux/Banquier/commit/7ae15092b853cd14f2b687fb6cdb98004540de6e))
* **mobile:** porte Récurrences, Comparaison et Simulateur (Phase 6) ([cce6335](https://github.com/jessux/Banquier/commit/cce633560c1acd7019c7a804935e3c75927075e8))
* **mobile:** porte Récurrences, Comparaison et Simulateur (Phase 6) ([#79](https://github.com/jessux/Banquier/issues/79)) ([7ae1509](https://github.com/jessux/Banquier/commit/7ae15092b853cd14f2b687fb6cdb98004540de6e))

## [1.29.1](https://github.com/jessux/Banquier/compare/v1.29.0...v1.29.1) (2026-08-05)


### Corrections de bugs

* **icons:** aligne le fond de l'icône desktop/iOS sur l'indigo --accent de l'app ([cbabb50](https://github.com/jessux/Banquier/commit/cbabb50c6ee399c7c90b7270ddcbeaa2407b54cf))
* **icons:** recentre le glyphe B sur toutes les icônes ([afbad56](https://github.com/jessux/Banquier/commit/afbad56277941fd733361a2d9097f6d5988e1393))
* **mobile:** ouvre le lien de mise à jour APK hors Custom Tab ([6adafb9](https://github.com/jessux/Banquier/commit/6adafb9babdd85084c368ab64e39f4a087713f58))

## [1.29.0](https://github.com/jessux/Banquier/compare/v1.28.0...v1.29.0) (2026-08-05)


### Nouvelles fonctionnalités

* **mobile:** publie le build simulateur iOS sur les releases ([1c56982](https://github.com/jessux/Banquier/commit/1c5698252db8286e3675dce7e8be473046164094))
* **mobile:** publie le build simulateur iOS sur les releases ([5abcd47](https://github.com/jessux/Banquier/commit/5abcd47bd52bf36951667732d48b0fd5b8a7ef39))

## [1.28.0](https://github.com/jessux/Banquier/compare/v1.27.5...v1.28.0) (2026-08-04)


### Nouvelles fonctionnalités

* **mobile:** liste de transactions façon appli bancaire mobile ([91af3cb](https://github.com/jessux/Banquier/commit/91af3cb0baf2f5af91c4e0c748e8a6cbb3efd76b))


### Corrections de bugs

* **mobile:** fausse "Connexion annulée" quand Powens tarde à enregistrer la banque ([d78d000](https://github.com/jessux/Banquier/commit/d78d000e3aef61c49af16b51f298687d2e22457b))
* **mobile:** fausse Connexion annulée quand Powens tarde à enregistrer la banque ([425fa03](https://github.com/jessux/Banquier/commit/425fa03ed9b0da302e7dd6c77be72d850f03b8e9))
* **mobile:** ne plus jamais lever "Connexion annulée" depuis powensConnect ([378f441](https://github.com/jessux/Banquier/commit/378f4411ba07300e6e3d2b19ab22c4d0e8dfd940))

## [1.27.5](https://github.com/jessux/Banquier/compare/v1.27.4...v1.27.5) (2026-08-04)


### Corrections de bugs

* **mobile:** délai deep link, toast fermable, topbar plus grande ([068039e](https://github.com/jessux/Banquier/commit/068039e35ee90f1fe66b9912cef979258b3afa04))
* **mobile:** délai deep link, toast fermable, topbar plus grande, icône B, thème clair, tableaux ([ce92088](https://github.com/jessux/Banquier/commit/ce92088b5297fb80ffbc549bb9085dc420097aa8))
* **mobile:** icône B, thème clair cassé sur plusieurs pages, tableaux non scrollables ([99c4a57](https://github.com/jessux/Banquier/commit/99c4a57cb0fdc0232d62af007d76ee4f7ab6cded))

## [1.27.4](https://github.com/jessux/Banquier/compare/v1.27.3...v1.27.4) (2026-08-04)


### Corrections de bugs

* **mobile:** corriger le crash SQLite, la signature APK et ajouter la vérif de mise à jour ([1963330](https://github.com/jessux/Banquier/commit/19633308382e2000cee5298d4cbb2c437e668cbe))
* **mobile:** crash SQLite, signature APK, vérif de mise à jour, délai deep link ([91a451f](https://github.com/jessux/Banquier/commit/91a451f4a4cbacedc6b15e079f7e91fc7bc6776d))
* **mobile:** réduire le délai de grâce du deep link Powens à 2s ([b766033](https://github.com/jessux/Banquier/commit/b766033e353eec72d7c40738b7532204d77c2c28))

## [1.27.3](https://github.com/jessux/Banquier/compare/v1.27.2...v1.27.3) (2026-08-04)


### Corrections de bugs

* **mobile:** débloquer la connexion Powens et ajouter les notifications système ([fb9f6ba](https://github.com/jessux/Banquier/commit/fb9f6ba1f9ff79949baa98d402da0560c6afb6c1))
* **mobile:** débloquer la connexion Powens et ajouter les notifications système ([ece8500](https://github.com/jessux/Banquier/commit/ece85002a277e47a9460e36481db6171003930ab))

## [1.27.2](https://github.com/jessux/Banquier/compare/v1.27.1...v1.27.2) (2026-08-04)


### Corrections de bugs

* **mobile:** allonger le délai de grâce du deep link Powens ([2d7bb3f](https://github.com/jessux/Banquier/commit/2d7bb3ffcdf97cbdc5b573e9b9e9068dbdadd7b5))
* **mobile:** allonger le délai de grâce du deep link Powens ([084fbb4](https://github.com/jessux/Banquier/commit/084fbb46929f97d04d11aa00d75b93d707e5ca09))
* **mobile:** délai de grâce du deep link Powens insuffisant ([f175957](https://github.com/jessux/Banquier/commit/f17595762637c7323a9ac920dcbd5ef5dc38e2f0))
* **mobile:** remonter le délai de grâce du deep link Powens à 8s ([6348eea](https://github.com/jessux/Banquier/commit/6348eea74835e293bc14aca11b2980310324e283))
* **mobile:** réparer l'ajout de compte Powens ([ef36e9a](https://github.com/jessux/Banquier/commit/ef36e9aa1648f70b7f176a4b76c93d685024394d))
* **mobile:** réparer l'ajout de compte Powens ([c361a69](https://github.com/jessux/Banquier/commit/c361a692cd83ad915ca9a177573a173cb5e01699))
* **mobile:** sérialiser les transactions SQLite pour éviter beginTransactionAlready ([584ebce](https://github.com/jessux/Banquier/commit/584ebce8d3926d2fb0f62bc56fb12ad3a1fe73fe))
* **mobile:** sérialiser les transactions SQLite pour éviter beginTransactionAlready ([7c969fb](https://github.com/jessux/Banquier/commit/7c969fb7736e99bf10f37bfa7c1f383a580884b8))

## [1.27.1](https://github.com/jessux/Banquier/compare/v1.27.0...v1.27.1) (2026-07-27)


### Corrections de bugs

* afficher un retour visuel pour la sync Powens automatique au démarrage ([5f3fee7](https://github.com/jessux/Banquier/commit/5f3fee786c013c8e0b0f6c2f9af5f07687750ca3))

## [1.27.0](https://github.com/jessux/Banquier/compare/v1.26.1...v1.27.0) (2026-07-21)


### Nouvelles fonctionnalités

* dashboard insights, comparaison de périodes, thème clair ([ecd9fed](https://github.com/jessux/Banquier/commit/ecd9fed82e4cb4de5c81f0daac5720e5cc3a4e04))

## [1.26.1](https://github.com/jessux/Banquier/compare/v1.26.0...v1.26.1) (2026-07-09)


### Corrections de bugs

* **nat-upnp:** patch typo crash on UPnP gateway timeout ([5d3dc10](https://github.com/jessux/Banquier/commit/5d3dc10ba409e12f6128b0186253d5af670947b2))

## [1.26.0](https://github.com/jessux/Banquier/compare/v1.25.0...v1.26.0) (2026-07-06)


### Nouvelles fonctionnalités

* **Dashboard:** implement error state handling and display error message on load failure ([2801bb8](https://github.com/jessux/Banquier/commit/2801bb89d414782d996f868e82f4c0cbac894110))
* **ErrorBoundary:** add ErrorBoundary component for error handling in the application ([2801bb8](https://github.com/jessux/Banquier/commit/2801bb89d414782d996f868e82f4c0cbac894110))

## [1.25.0](https://github.com/jessux/Banquier/compare/v1.24.0...v1.25.0) (2026-07-06)


### Nouvelles fonctionnalités

* **dashboard:** implement toggle for account balances visibility and improve sorting of subcategories ([572a2f4](https://github.com/jessux/Banquier/commit/572a2f4525e57bc9526b3514ac788247ffc94ecf))

## [1.24.0](https://github.com/jessux/Banquier/compare/v1.23.3...v1.24.0) (2026-07-06)


### Nouvelles fonctionnalités

* **dashboard:** display account balances and total in dashboard ([de61371](https://github.com/jessux/Banquier/commit/de613712b74ad81b214038dfa78beedaaeabf038))
* **database:** add balance column to accounts and update balance on import ([de61371](https://github.com/jessux/Banquier/commit/de613712b74ad81b214038dfa78beedaaeabf038))

## [1.23.3](https://github.com/jessux/Banquier/compare/v1.23.2...v1.23.3) (2026-07-05)


### Corrections de bugs

* **ci:** remove conflicting standalone vite dep and switch to Node 24 ([fe3b1c5](https://github.com/jessux/Banquier/commit/fe3b1c5ea7fdd03cdfd99dca5d5787de03164a38))
* **dependencies:** downgrade nat-upnp to 0.2.1 and update electron, electron-builder, and electron-vite versions ([465192e](https://github.com/jessux/Banquier/commit/465192ee7fde78b916f449549bc4bbff7048b97e))
* **packages:** Implement code changes to enhance functionality and improve performance ([684d722](https://github.com/jessux/Banquier/commit/684d72220376c0d48ba08a2d044ba93005b30bbb))

## [1.23.2](https://github.com/jessux/Banquier/compare/v1.23.1...v1.23.2) (2026-07-04)


### Corrections de bugs

* **dependencies:** update electron version to 31.7.7 ([e7a038b](https://github.com/jessux/Banquier/commit/e7a038b9eed0899abc44d73808e7f8590129f844))

## [1.23.1](https://github.com/jessux/Banquier/compare/v1.23.0...v1.23.1) (2026-07-04)


### Corrections de bugs

* **npmrc:** uncomment electron_get_use_proxy configuration ([6afa85b](https://github.com/jessux/Banquier/commit/6afa85b8a3b81b6d86bf60a2619fc2f6f191f421))

## [1.23.0](https://github.com/jessux/Banquier/compare/v1.22.0...v1.23.0) (2026-07-04)


### Nouvelles fonctionnalités

* **category:** add getCategoryMonthlyHistory function and integrate with IPC and UI ([9580590](https://github.com/jessux/Banquier/commit/95805905a9cf6502ca83264d03e8d406c9a5f9c4))

## [1.22.0](https://github.com/jessux/Banquier/compare/v1.21.0...v1.22.0) (2026-07-04)


### Nouvelles fonctionnalités

* **chat:** enhance error handling with retry option for rate limits ([0b88470](https://github.com/jessux/Banquier/commit/0b884709b4ae7975fea7b6916ee698e531548226))
* **chat:** improve retry logic for rate-limit errors in message display ([c1038fb](https://github.com/jessux/Banquier/commit/c1038fb09fbde334ac6155cbf9be604a78f6dd9c))
* **database:** enhance getMonthlyStats to support category exclusion ([6938c8d](https://github.com/jessux/Banquier/commit/6938c8d72ab2f4b6dec16aba2b81a2b15d29a2a1))
* implement AI memory retrieval and management ([145723a](https://github.com/jessux/Banquier/commit/145723a4536facc06922e752e22acf39c59c56f0))

## [1.21.0](https://github.com/jessux/Banquier/compare/v1.20.0...v1.21.0) (2026-07-04)


### Nouvelles fonctionnalités

* **budget:** add getCategoryMonthlyAverage API and integrate into Budget page ([d3f692a](https://github.com/jessux/Banquier/commit/d3f692a28c65613ad30e7a0b42c6225259ed9ac5))
* **patrimoine:** implement historical data filtering and variation calculation ([d3f692a](https://github.com/jessux/Banquier/commit/d3f692a28c65613ad30e7a0b42c6225259ed9ac5))


### Corrections de bugs

* **simulateur:** correct payment count reset logic and improve rendering ([d3f692a](https://github.com/jessux/Banquier/commit/d3f692a28c65613ad30e7a0b42c6225259ed9ac5))

## [1.20.0](https://github.com/jessux/Banquier/compare/v1.19.0...v1.20.0) (2026-07-02)


### Nouvelles fonctionnalités

* **patrimoine:** saisir quantité + ticker au lieu de la valeur pour actions/ETF/crypto ([787b4fc](https://github.com/jessux/Banquier/commit/787b4fc9f86833fe794700a5155e24884fb3a5a0))


### Corrections de bugs

* **powens:** la suppression d'un compte Powens ne tenait pas à la prochaine synchro ([787b4fc](https://github.com/jessux/Banquier/commit/787b4fc9f86833fe794700a5155e24884fb3a5a0))


### Documentation

* add Ko-fi support link to README ([702785f](https://github.com/jessux/Banquier/commit/702785f050794d5b6988030e38895b81b82d6f6b))

## [1.19.0](https://github.com/jessux/Banquier/compare/v1.18.0...v1.19.0) (2026-06-30)


### Nouvelles fonctionnalités

* **updater:** add backup functionality before auto-update installation ([a489786](https://github.com/jessux/Banquier/commit/a489786d882a2d547f4e0da33ff6ac95b88d670b))

## [1.18.0](https://github.com/jessux/Banquier/compare/v1.17.1...v1.18.0) (2026-06-30)


### Nouvelles fonctionnalités

* **profiles:** implement profile management with create, rename, switch, and delete functionalities ([0bcfd8e](https://github.com/jessux/Banquier/commit/0bcfd8e46152fbdcc859b38b200c2f7b0f81976c))

## [1.17.1](https://github.com/jessux/Banquier/compare/v1.17.0...v1.17.1) (2026-06-30)


### Corrections de bugs

* **proxy:** ensure NODE_TLS_REJECT_UNAUTHORIZED is set to '0' for self-signed certs ([d1eb57a](https://github.com/jessux/Banquier/commit/d1eb57aed7b88df04aea48e7b162921aadb71a7f))

## [1.17.0](https://github.com/jessux/Banquier/compare/v1.16.0...v1.17.0) (2026-06-30)


### Nouvelles fonctionnalités

* **index:** ensure proxy-aware behavior is enabled at runtime ([541aae3](https://github.com/jessux/Banquier/commit/541aae37fc31be563be8d88bcf43f2c94f647d95))
* **powens:** enable insecure TLS agent for self-signed certificates ([541aae3](https://github.com/jessux/Banquier/commit/541aae37fc31be563be8d88bcf43f2c94f647d95))
* **Simulateur:** add frequency of compounding option and update calculations ([541aae3](https://github.com/jessux/Banquier/commit/541aae37fc31be563be8d88bcf43f2c94f647d95))

## [1.16.0](https://github.com/jessux/Banquier/compare/v1.15.0...v1.16.0) (2026-06-30)


### Nouvelles fonctionnalités

* **build:** enable proxy settings for Windows build process ([c0ff495](https://github.com/jessux/Banquier/commit/c0ff4951cdd173282f4449029418ca9ff6aafd87))

## [1.15.0](https://github.com/jessux/Banquier/compare/v1.14.4...v1.15.0) (2026-06-30)


### Nouvelles fonctionnalités

* **settings:** add manual proxy configuration for corporate networks ([3642e70](https://github.com/jessux/Banquier/commit/3642e706b3726c736c375f578cdc8eff2c6eb9a3))

## [1.14.4](https://github.com/jessux/Banquier/compare/v1.14.3...v1.14.4) (2026-06-30)


### Corrections de bugs

* **build:** remove invalid createUninstaller nsis option ([44aec23](https://github.com/jessux/Banquier/commit/44aec23be201884fbf0e0a56bba19615ed9fa810))

## [1.14.3](https://github.com/jessux/Banquier/compare/v1.14.2...v1.14.3) (2026-06-30)


### Corrections de bugs

* **build:** enable nsis uninstaller and installation wizard for windows ([dd979d9](https://github.com/jessux/Banquier/commit/dd979d9523fe26950cec95df3051b477316f56b6))

## [1.14.2](https://github.com/jessux/Banquier/compare/v1.14.1...v1.14.2) (2026-06-30)


### Corrections de bugs

* **simulateur:** add interest column to amortization schedule table ([a42c7d0](https://github.com/jessux/Banquier/commit/a42c7d07a2e70ad7fed3cc52cf396230fbc78c84))

## [1.14.1](https://github.com/jessux/Banquier/compare/v1.14.0...v1.14.1) (2026-06-30)


### Corrections de bugs

* **powens:** improve error handling for SSL certificate issues in API requests ([26242f9](https://github.com/jessux/Banquier/commit/26242f9d334f16a3e54775ea46e0d31f99973d9c))

## [1.14.0](https://github.com/jessux/Banquier/compare/v1.13.0...v1.14.0) (2026-06-29)


### Nouvelles fonctionnalités

* **dashboard:** enhance category stats view with combined net balance and category filtering ([fd5884e](https://github.com/jessux/Banquier/commit/fd5884ed0968ccdcab13f342fb9889a6d820cff8))
* **simulateur:** add savings simulator page and integrate into navigation ([d5b8cc6](https://github.com/jessux/Banquier/commit/d5b8cc6ed32f252cf9bb892b5c4169a735c8b852))

## [1.13.0](https://github.com/jessux/Banquier/compare/v1.12.0...v1.13.0) (2026-06-29)


### Nouvelles fonctionnalités

* **onboarding:** add external link functionality and onboarding review option ([5abf34b](https://github.com/jessux/Banquier/commit/5abf34b223fc7386c07655bab0516787ae8a165d))
* **onboarding:** add onboarding modal and settings integration ([bacd757](https://github.com/jessux/Banquier/commit/bacd757601eb37e0c4b8cf1a2523c51ba470aac8))

## [1.12.0](https://github.com/jessux/Banquier/compare/v1.11.0...v1.12.0) (2026-06-29)


### Nouvelles fonctionnalités

* **budgets:** implement budget management features including CRUD operations and UI integration ([e8aee77](https://github.com/jessux/Banquier/commit/e8aee77fc9d7fac05d0ee373ea0cb5037726ba2a))
* **database:** add restore database functionality and IPC handler ([e9c4e50](https://github.com/jessux/Banquier/commit/e9c4e5046304e71674651b6f0aaab75a5e85c7f6))
* **transactions:** add note and tags functionality for transactions with alerts for budget overspending ([a9db8a5](https://github.com/jessux/Banquier/commit/a9db8a577b13f66c9f303b334251e7095760d76d))
* **transactions:** implement pagination and advanced filtering options ([f4ef4c2](https://github.com/jessux/Banquier/commit/f4ef4c2d70dd62e76e4bb463ad44efcaed6c2dde))

## [1.11.0](https://github.com/jessux/Banquier/compare/v1.10.1...v1.11.0) (2026-06-27)


### Nouvelles fonctionnalités

* **settings:** version, vérification MAJ, suppression et devise des comptes ([8289a57](https://github.com/jessux/Banquier/commit/8289a575e395d38d19c60be7c528e68c4a916373))


### Corrections de bugs

* **dashboard:** afficher dépenses et revenus par catégorie en même temps ([d10698e](https://github.com/jessux/Banquier/commit/d10698e0d9d39b90739676d995ef8abf2d41409b))

## [1.10.1](https://github.com/jessux/Banquier/compare/v1.10.0...v1.10.1) (2026-06-27)


### Corrections de bugs

* **csv:** parseDate robuste aux séparateurs point et tiret ([d26953e](https://github.com/jessux/Banquier/commit/d26953e42332a612ffaa32697d9745c6cb68b46a))

## [1.10.0](https://github.com/jessux/Banquier/compare/v1.9.3...v1.10.0) (2026-06-27)


### Nouvelles fonctionnalités

* **dashboard:** exclusion de catégorie inline + toggle dépenses/revenus ([2ba12ae](https://github.com/jessux/Banquier/commit/2ba12ae3d385f8b5f0d9ed78e759ebb3bb316a70))

## [1.9.3](https://github.com/jessux/Banquier/compare/v1.9.2...v1.9.3) (2026-06-27)


### Corrections de bugs

* **powens:** pagination relationnelle + limit 1000 + first_date dans la popup ([cb7f92c](https://github.com/jessux/Banquier/commit/cb7f92c0cc0845e8ae0518338905d9ac947cfee6))
* **powens:** startup sync incrémentale depuis la dernière transaction connue ([8de16c1](https://github.com/jessux/Banquier/commit/8de16c137ca1fd1555aea275527cafd8ddeff45c))

## [1.9.2](https://github.com/jessux/Banquier/compare/v1.9.1...v1.9.2) (2026-06-27)


### Corrections de bugs

* **powens:** filtre local par minDate manquant lors de la sync manuelle ([9c05353](https://github.com/jessux/Banquier/commit/9c05353cdcef841bdc272096e1391e1226448c42))

## [1.9.1](https://github.com/jessux/Banquier/compare/v1.9.0...v1.9.1) (2026-06-27)


### Corrections de bugs

* **settings:** fragment React manquant autour de la modal de sync ([e2fa37c](https://github.com/jessux/Banquier/commit/e2fa37c3be651a82095713a9e62b51e4ad27477a))

## [1.9.0](https://github.com/jessux/Banquier/compare/v1.8.0...v1.9.0) (2026-06-27)


### Nouvelles fonctionnalités

* **dashboard:** catégories de revenus et popup de dates pour la sync Powens ([7e88838](https://github.com/jessux/Banquier/commit/7e88838b44c2ea62394df8a4c1885ee739c7fed6))

## [1.8.0](https://github.com/jessux/Banquier/compare/v1.7.0...v1.8.0) (2026-06-27)


### Nouvelles fonctionnalités

* **settings:** vider toutes les transactions avec double confirmation ([#16](https://github.com/jessux/Banquier/issues/16)) ([a06432a](https://github.com/jessux/Banquier/commit/a06432ac70978468bf7e8d64f845bc36dca10de3))

## [1.7.0](https://github.com/jessux/Banquier/compare/v1.6.1...v1.7.0) (2026-06-27)


### Nouvelles fonctionnalités

* **powens:** historique 1 an à la première connexion bancaire ([#14](https://github.com/jessux/Banquier/issues/14)) ([e8a6430](https://github.com/jessux/Banquier/commit/e8a6430b668556a5b90309d8e1ede44fa2efe819))

## [1.6.1](https://github.com/jessux/Banquier/compare/v1.6.0...v1.6.1) (2026-06-26)


### Corrections de bugs

* permet de filtrer les transactions par compte bancaire ([3bedb42](https://github.com/jessux/Banquier/commit/3bedb4275aa09c375bc917f6e19933120eedcba9))

## [1.6.0](https://github.com/jessux/Banquier/compare/v1.5.0...v1.6.0) (2026-06-26)


### Nouvelles fonctionnalités

* **database:** améliore le filtrage des transactions par catégorie pour inclure les sous-catégories ([5e74878](https://github.com/jessux/Banquier/commit/5e74878d978b5a7fc41598a86bc598e46a3aacfe))


### Corrections de bugs

* supprime le doublon de categorie Remboursement (singulier) ([c693891](https://github.com/jessux/Banquier/commit/c693891a33c2087e06b653b3835a1cc0f4beb1c4))

## [1.5.0](https://github.com/jessux/Banquier/compare/v1.4.0...v1.5.0) (2026-06-26)


### Nouvelles fonctionnalités

* ajoute l'agrégation bancaire via Powens ([25c6f87](https://github.com/jessux/Banquier/commit/25c6f873e0a8f557e5c2f60564dd582a3db93032))
* ajoute l'open banking gratuit via GoCardless Bank Account Data ([4b5f750](https://github.com/jessux/Banquier/commit/4b5f7500d98a5ddf8353aede0b1430e5c4f71496))
* ajoute le module Patrimoine (immobilier, actions, ETF, crypto…) ([0802c4b](https://github.com/jessux/Banquier/commit/0802c4bac218ff408249c857b4ab541f3d0481b5))
* ajoute une intégration Woob (open banking gratuit et 100% local) ([2ffa0bc](https://github.com/jessux/Banquier/commit/2ffa0bcc8b499cb964a1031ae55031eaa62614c4))
* **patrimoine:** cotation automatique et investissement programmé (DCA) ([cda5ec7](https://github.com/jessux/Banquier/commit/cda5ec722f049c174aa6d5f0fcb0232dc56936e8))
* **patrimoine:** lots d'achat et plus/moins-value pour actions/ETF/crypto ([79b2441](https://github.com/jessux/Banquier/commit/79b244170186f9949b7343bca3fd1bcd11720bdb))
* **powens:** flux via /auth/init + code temporaire, et attente de synchro ([58989cd](https://github.com/jessux/Banquier/commit/58989cdb8883199b3992b756c49b8faac58e8556))
* renommage de comptes, correction des règles sur comptes Powens et sync au démarrage ([f3c4696](https://github.com/jessux/Banquier/commit/f3c46964f7c4a7cbcc20af3f04c499e3193e0103))
* **woob:** capture une trace HTTP de debug en cas d'échec de connexion ([913735b](https://github.com/jessux/Banquier/commit/913735be9b542118fff09a18c4be9646cf49cffb))


### Corrections de bugs

* affiche un menu déroulant pour les champs Woob à choix (ex: Caisse Régionale du Crédit Agricole) ([1c9a8dc](https://github.com/jessux/Banquier/commit/1c9a8dc7338fcbf05c091e9e1cde95b88de1bd65))


### Documentation

* met à jour le README avec des liens vers les dernières versions et des instructions de téléchargement ([da2c30f](https://github.com/jessux/Banquier/commit/da2c30f6c04ec2fe15d43b51e1e4027dc93ee995))

## [1.4.0](https://github.com/jessux/Banquier/compare/banquier-v1.3.1...banquier-v1.4.0) (2026-06-24)


### Nouvelles fonctionnalités

* ajoute la mise à jour automatique via GitHub Releases ([#8](https://github.com/jessux/Banquier/issues/8)) ([45da915](https://github.com/jessux/Banquier/commit/45da9157c33ff16af29527335346f8be7d448d20))

## [1.3.1](https://github.com/jessux/Banquier/compare/banquier-v1.3.0...banquier-v1.3.1) (2026-06-24)


### Corrections de bugs

* le filtre « Tout » du dashboard couvre tout l'historique ([b8ad6ac](https://github.com/jessux/Banquier/commit/b8ad6ac300c25e8af737e68bea344ea81546a3b0))
* met à jour le modèle OpenRouter par défaut vers openrouter/free ([588c6ab](https://github.com/jessux/Banquier/commit/588c6abaadad5d734a4f02c4db9e78f2d0ea70b3))

## [1.3.0](https://github.com/jessux/Banquier/compare/banquier-v1.2.0...banquier-v1.3.0) (2026-06-24)


### Nouvelles fonctionnalités

* onglet Récurrences et outils d'analyse IA ([611d489](https://github.com/jessux/Banquier/commit/611d489105e6236455b5daed0296e377ada382bd))

## [1.2.0](https://github.com/jessux/Banquier/compare/banquier-v1.1.0...banquier-v1.2.0) (2026-06-23)


### Nouvelles fonctionnalités

* recherche et filtre par catégorie dans les règles automatiques ([6d12283](https://github.com/jessux/Banquier/commit/6d122834fc5cd1c0b50c8d9fd81e523c2d8b3b44))
* tendance du dashboard calée sur la période filtrée ([04ec80f](https://github.com/jessux/Banquier/commit/04ec80f6f167ac6f8be9b2baf93e3a1d2252fc03))


### Corrections de bugs

* détection robuste du délimiteur et de l'en-tête des CSV bancaires ([49c1d2a](https://github.com/jessux/Banquier/commit/49c1d2ae6e1e86bebb060eabfc957c2806debade))

## [1.1.0](https://github.com/jessux/Banquier/compare/banquier-v1.0.0...banquier-v1.1.0) (2026-06-22)


### Nouvelles fonctionnalités

* automated releases + mobile phone dashboard access ([628ea16](https://github.com/jessux/Banquier/commit/628ea16bf923ebe37267c5a7abc2af626ba51b0b))
* automated releases + mobile phone dashboard access ([62bfed2](https://github.com/jessux/Banquier/commit/62bfed2578e8c7b7f763aecccf734dabebd10169))
* UPnP automatic port forwarding for 4G mobile server access ([eb1216e](https://github.com/jessux/Banquier/commit/eb1216ecff5d0e5d0fc9e27071f27e2a98b8c8c3))
* UPnP automatic port forwarding for 4G mobile server access ([c9e0d41](https://github.com/jessux/Banquier/commit/c9e0d414d109bf764f47d408cc576e7860c3b7b5))


### Corrections de bugs

* commit package-lock.json and fix CI workflow ([5cbb1f9](https://github.com/jessux/Banquier/commit/5cbb1f9667108d588c82ba8516d19dd352e9daab))


### Documentation

* add SQLite export/restore section to README ([63eeb81](https://github.com/jessux/Banquier/commit/63eeb817dedc143e44dc9becf8048fe487ab96a7))
