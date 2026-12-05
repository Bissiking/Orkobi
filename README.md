# Orkobi — 0.3.0-dev.2

**Orkobi s’adapte à vous.** Une plateforme ERP universelle, modulaire,
multi-organisation et auto-hébergeable, indépendante de LUMA et de Kyros.

**Orkobi propose. L’organisation dispose.** Entreprises, microentreprises,
associations, fédérations, réseaux, collectivités et autres organisations doivent
pouvoir choisir leurs modules, leurs fournisseurs et leur mode de fonctionnement.
Le Store et le cloud restent facultatifs.

## État réel et nouvelle direction

Le code contient un Core NestJS, un BFF NestJS, un frontend React/Vite, un SDK,
des dépôts PostgreSQL/MariaDB/MySQL, des jobs, un moteur tiers QuickJS/WASM,
un Store signé et neuf modules métier expérimentaux regroupés dans le monorepo.
Le Core et le frontend dépendent encore de ces modules compilés.
La cible Platform First consiste à rendre le socle installable et fonctionnel
sans métier, puis les modules installables par les mêmes contrats publics.
Un premier noyau **ODA → ODG/ODS → ODP → ODE → PostgreSQL** est implémenté
pour Contacts, en API via QuickJS. Voir le [guide DEV](DOCS/DEV_PLATFORM_FIRST.md)
et ses [preuves](DOCS/DEV_PLATFORM_FIRST_PROOFS.md) ; le découplage complet du Core,
l’UI déclarative et les nouveaux adaptateurs restent à réaliser.

Commencer par [l’index documentaire](DOCS/README.md),
[l’audit et le tableau des écarts](DOCS/AUDIT_PLATFORM_FIRST.md),
[l’architecture](DOCS/ARCHITECTURE.md) et [la nouvelle roadmap](DOCS/ROADMAP.md).
Le paquet Contacts indépendant est dans `examples/contacts` ; aucun module existant n’est supprimé.

Version produit observée : `0.3.0-dev.2` dans `package.json` racine, canal `dev`.
Les 20 manifests privés, racine comprise, sont alignés sur `0.3.0-dev.2`.
L’installation utilise le lockfile conservé ; aucune dépendance externe ni Impeccable
n’a été mis à jour. Aucun nouveau numéro produit décidé.

## Développer et vérifier le code actuel

Node.js >= 22.22.2, pnpm déclaré dans `packageManager`. Packages actuellement privés.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

La configuration locale est décrite dans [INFRASTRUCTURE.md](DOCS/INFRASTRUCTURE.md).
Le développement web utilise `http://127.0.0.1:5173`, le BFF le port 3000 et le Core
le port 3001 par défaut. `/health` ne prouve pas la disponibilité SQL.
Ne pas lancer une migration sur une base existante pour une simple vérification.

| Commande existante                                           | Portée                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------- |
| `pnpm dev`, `pnpm dev:core`, `pnpm dev:bff`, `pnpm dev:web`  | Supervision locale                                       |
| `pnpm build`, `pnpm typecheck`                               | Compilation et typage des workspaces                     |
| `pnpm check`                                                 | Versions, formatage, lint, tests Node et contrats        |
| `pnpm infra:test`                                            | PostgreSQL/Redis et Core/BFF dans un projet Docker isolé |
| `pnpm sql:test`                                              | Parcours MariaDB/MySQL isolés                            |
| `pnpm sdk:test`, `pnpm plugin:build`, `pnpm plugin:validate` | Artefacts SDK/plugins locaux                             |
| `pnpm store:test`                                            | Contrats et distribution locale Store                    |
| `PHASE7_BROWSER=true pnpm infra:test`                        | Navigateur optionnel sur pile PostgreSQL isolée          |

Ces commandes sont des recettes disponibles ; leurs résultats pendant cet audit
sont consignés dans [le bilan documentaire](DOCS/REVIEW_PLATFORM_FIRST.md).
Les vérifications DEV sont séparées dans [les preuves du noyau](DOCS/DEV_PLATFORM_FIRST_PROOFS.md).
Les [guides historiques](DOCS/HISTORY.md) détaillent le fonctionnement actuel.
Le [guide SDK](DOCS/SDK.md) sépare exports existants et futurs contrats.

## Organisation

`apps/` contient Core, BFF, web et Store ; `lib/` les mécanismes internes ; `sdk/`
les façades publiques et le kit UI ; `modules/business/` les neuf modules regroupés ;
`modules/demo/` le module de démonstration ; `examples/plugin-demo/` l’exemple tiers ;
`examples/contacts/` le pilote ODP ; `tests/` et `scripts/` les recettes. Cette arborescence ne prouve pas l’indépendance
des modules. Voir [la stratégie de transition](DOCS/REFACTORING.md).

L’orientation est gratuite, communautaire et open source. La licence définitive
reste ouverte (AGPL v3 privilégiée) ; aucune licence finale ni offre commerciale
n’est décidée. Voir [la gouvernance](DOCS/GOVERNANCE.md).
Aucun commit, tag, push, publication ou déploiement n’est autorisé implicitement.
