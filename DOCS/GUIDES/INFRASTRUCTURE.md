# Installation et exploitation du Core

Référence du 6 décembre 2026. Aucune application métier ou Store autonome n’est livré.
Le [guide Core](../PLATFORM/CORE.md) décrit le périmètre ; la
[transition des bases anciennes](CORE_TRANSITION.md) impose une sauvegarde opérateur.

## Préparer l’environnement

Node.js >= 22.22.2, pnpm exact déclaré dans `packageManager`, Docker/Compose pour
la pile locale. Le produit reste `0.3.0-dev.2`.

```sh
pnpm install --frozen-lockfile
pnpm infra:init
# Examiner .env, les ports, les secrets et la base avant toute exécution.
pnpm infra:up
```

`infra:init` prépare la configuration locale ; ne pas publier `.env` ou ses secrets.
La pile utilise le migrateur séparé, puis Core et BFF après succès. La readiness
reflète SQL et l’historique de migrations, la vitalité ne prouve pas l’accès SQL.
BFF sur le port configuré (3000 par défaut), Core interne sur 3001. Le shell
`/setup` demande le jeton d’installation, crée le premier administrateur, puis
permet organisations, utilisateurs, rôles, sessions et audit. `/modules` reste vide.
Le Store et Internet ne sont pas nécessaires à cette initialisation une fois les
images et dépendances techniques disponibles localement.

La construction initiale actuelle peut télécharger des dépendances/image Docker.
Elle n’est donc pas encore un média d’installation intégralement hors ligne ;
voir [le futur packaging](../PLATFORM/PACKAGES.md).

## Développement

```sh
pnpm dev
# ou pnpm dev:core / pnpm dev:bff / pnpm dev:web
```

Le frontend de développement utilise 5173. Le BFF relaie uniquement ses routes
techniques autorisées et applique origine, cookies et protections CSRF. Core
établit toujours l’identité et les droits. Les endpoints métier et Store ont été
retirés ; des URL historiques ne servent pas à réactiver une application.

## Bases et migrations

`DB_ENABLED`, moteur, hôte, base et identifiants sont configurés côté serveur.
Le compte HTTP et le compte de migration sont distincts. Les mots de passe,
jetons, détails de connexion et SQL ne doivent pas apparaître dans les réponses.
Redis est facultatif ; aucun cache ne devient l’autorité des sessions ou droits.

```sh
pnpm db:status
# Après sauvegarde et choix explicite de la base par l’opérateur :
pnpm db:migrate
```

Une base neuve reçoit le catalogue technique seulement. Une ancienne base conserve
ses entrées connues et ses données sous quarantaine. Le migrateur refuse checksum
altéré, trou, ordre incohérent ou migration future inconnue. MariaDB/MySQL conservent
le journal durable `applying` avant DDL ; une réparation est explicite.
Aucun effacement de la base, des volumes ou des données applicatives n’est une
étape automatique de mise à jour.

## Vérifier sans toucher une base existante

```sh
pnpm check
pnpm typecheck
pnpm infra:test
pnpm sql:test
pnpm sdk:test
pnpm plugin:build
pnpm plugin:validate output/plugins/community.cards.json
CORE_BROWSER=true pnpm infra:test
```

Les recettes SQL créent des projets, bases et identifiants aléatoires dédiés.
Elles conservent leurs volumes. Les archives SQL sont montées en lecture seule
uniquement dans les conteneurs de test ; elles ne sont pas incluses dans l’image
Core ni exécutées au démarrage. Les fixtures d’extensions éprouvent les ports
techniques après la preuve initiale de registre vide ; elles ne sont pas livrées.
La recette de transition vérifie la conservation d’un témoin historique et le
retrait de son accès runtime, après la recette de persistance du protocole.

Les [preuves courantes](../CORE_FOUNDATION_PROOFS.md) indiquent les commandes
réellement passées, les identifiants de projets et les limites. Aucun succès de
production, sauvegarde réelle ou livraison externe n’est déduit de ces recettes.
