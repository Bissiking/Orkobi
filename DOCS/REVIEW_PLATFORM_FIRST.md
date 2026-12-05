# Bilan de la refonte documentaire — 3 décembre 2026

Mission exécutée sur `matheo`, HEAD conservé
`4433d0279fadc4f5852048bb47c2a4e3b2a0f8b9`. Arbre initial propre.
Le brief joint et son schéma définissent les exigences ; les propositions de
formats/algorithmes sont identifiées `draft-1`, sans autorisation de développement.

## Livrables et décisions d’organisation

[Audit et écarts](AUDIT_PLATFORM_FIRST.md), [cahier des charges](Cahier_des_charges.md),
[AGENTS](../AGENTS.md), [DESIGN](../DESIGN.md), [architecture](ARCHITECTURE.md),
[contrats DATA](DATA/README.md), [SDK](SDK.md), [modules](MODULES.md),
[sécurité](SECURITY.md), [découplage](REFACTORING.md), [roadmap](ROADMAP.md) et
[questions ouvertes](DECISIONS.md) composent la base des prochains développements.

Un document possède chaque contrat ; l’index référence ces autorités. Les guides
opérationnels restent accessibles et les guides de phases sont contextualisés.
Douze textes remplacés sont archivés sous forme source avec SHA-256, sans faire
revivre leurs anciennes directives. Les rapports historiques restent intacts.
Cette organisation évite un déplacement massif des liens ou une réécriture des preuves.

La matrice comprend un schéma et un catalogue machine sous DOCS/DATA : artefacts
de spécification, pas configuration d’exécution. 85 capacités × six profils,
soit 510 résultats `Unknown` ; aucune compatibilité ODP n’est déclarée acquise.
Les responsabilités ODA/ODG/ODP/ODE/ODS, contexte, contrôle avant/après transformation,
manifestes, migrations et affectations sont distinguées.

## Contrôles effectivement exécutés

| Contrôle                                                                       | Résultat et portée                                                                                                                                                       |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `git branch --show-current`, `git status --porcelain=v1`, `git rev-parse HEAD` | `matheo`, arbre initial propre, HEAD inchangé                                                                                                                            |
| `pnpm check`                                                                   | **Échec**. Récupération automatique de dépendances entravée par DNS npm ; le contrôle de version atteint échoue dev.1/dev.2. Pas de succès de lint/tests annoncé         |
| `pnpm typecheck`                                                               | **Échec**. Récupération entravée, puis `sdk/ui build` et `lib/contracts build` : `sh: tsc: command not found`. Aucun typage réussi                                       |
| `node scripts/check-versions.mjs`                                              | **Échec reproduit** : `tests/types/package.json : version différente de la racine`, actual dev.1 / expected dev.2                                                        |
| Liens/ancres locaux Markdown                                                   | 478 liens locaux vérifiés, aucune cible ou ancre manquante, fichiers et ancres résolus ; anciens liens conservés, archives source exclues de l’interprétation du contenu |
| Exemples JSON DATA et catalogue                                                | Deux blocs JSON parsés ; IDs uniques ; 85 capacités, six profils et 510 valeurs par défaut `Unknown` vérifiés                                                            |
| Schéma matrice et cas de validation                                            | Schéma et catalogue validés dans une vue Draft-07 équivalente via Ajv en cache ; deux fixtures positives et dix cas négatifs attendus ; aucune qualification moteur      |
| Intégrité archives et rapports                                                 | Douze payloads d’archive comparés octet par octet à HEAD et SHA-256 vérifiés ; onze rapports historiques identiques à HEAD                                               |
| Formatage documentaire ciblé                                                   | Réussi sur les 61 fichiers documentaires avec Prettier 3.6.2 déjà en cache (version du projet 3.9.10 non disponible) ; aucun outil installé                              |
| `git diff --check`                                                             | Réussi, aucune erreur sur le diff suivi                                                                                                                                  |
| Périmètre du diff                                                              | 61 fichiers documentaires uniquement : 59 Markdown et deux JSON de spécification sous DOCS/DATA ; HEAD et branche conservés, aucun fichier supprimé                      |

Le validateur Ajv disponible en cache est en version 6. Le schéma publié est
JSON Schema 2020-12 mais n’utilise ici que des mots-clés de validation Draft-07.
La vue de vérification change uniquement `$schema`, renomme `$defs` en `definitions`
et réécrit les références locales correspondantes. Il ne s’agit pas d’une validation
avec un moteur natif 2020-12. Les fixtures positives sont synthétiques en mémoire,
pas des cellules de compatibilité ajoutées au catalogue.

Les dix cas négatifs couvrent état par défaut permissif, propriété inconnue,
cellule positive sur profil non qualifié, qualification sans identité technique,
preuve manquante, garantie manquante, état inconnu, émulation sans règle/limites,
règle d’émulation sur état natif et propriété inconnue d’une cellule.
Les invariants sémantiques futurs et les preuves moteurs restent nécessaires.

Vérifications temporaires (hors dépôt) : `python3 /private/tmp/orkobi-validate-docs.py`
et `node /private/tmp/orkobi-validate-matrix.cjs` ; elles inspectent les liens locaux,
les blocs JSON, le périmètre Git, les archives et les invariants indiqués ci-dessus.
Les sorties des tentatives pnpm sont dans `/private/tmp/orkobi-platform-check.log`
et `/private/tmp/orkobi-platform-typecheck.log` ; les diagnostics utiles sont repris
ici pour conserver une preuve documentaire même après nettoyage des fichiers temporaires.

## Contrôles non exécutés et limites

Aucun test SQL réel, Docker, navigateur, provider, publication de package ou
production n’est exécuté pour cette mission sans code/SQL/UI modifié. Les recettes
`infra:test`, `sql:test`, `sdk:test`, `plugin:build`, `plugin:validate` et `store:test`
restent requises selon les futurs changements ; leurs anciens résultats restent
[historiques](HISTORY.md). Les URL externes ne sont pas téléchargées : le contrôle
de liens porte sur les fichiers et ancres locaux.

Les dépendances n’étaient pas disponibles pour les commandes pnpm ; aucun ajout
de dépendance déclarée ou changement de lockfile n’a été réalisé. Les vérifications
documentaires utilisent les outils déjà disponibles et un Prettier en cache,
sans installation supplémentaire ni modification de configuration.
La correction des versions est hors périmètre. Aucun changement de code applicatif,
SQL, migration, configuration d’exécution ou numéro produit. Aucune brique cible
implémentée, aucun LICENSE final créé. Aucun commit/changement de branche/tag/push,
publication/déploiement ou suppression de module/données.

## Inventaire exact des fichiers

26 fichiers existants modifiés, 22 documents/spécifications créés,
13 fichiers d’archive créés (douze instantanés + index),
soit 61 fichiers documentaires concernés. Aucun fichier supprimé.

### Documents existants modifiés

| Fichier                                                     |
| ----------------------------------------------------------- |
| [AGENTS.md](../AGENTS.md)                                   |
| [CHANGELOG.md](../CHANGELOG.md)                             |
| [DESIGN.md](../DESIGN.md)                                   |
| [DOCS/ARCHITECTURE.md](../DOCS/ARCHITECTURE.md)             |
| [DOCS/CORE.md](../DOCS/CORE.md)                             |
| [DOCS/Cahier_des_charges.md](../DOCS/Cahier_des_charges.md) |
| [DOCS/FRONTEND_BFF.md](../DOCS/FRONTEND_BFF.md)             |
| [DOCS/INFRASTRUCTURE.md](../DOCS/INFRASTRUCTURE.md)         |
| [DOCS/JOB_ENGINE.md](../DOCS/JOB_ENGINE.md)                 |
| [DOCS/ORKOBI_VERSIONING.md](../DOCS/ORKOBI_VERSIONING.md)   |
| [DOCS/PHASE_1.md](../DOCS/PHASE_1.md)                       |
| [DOCS/PHASE_2.md](../DOCS/PHASE_2.md)                       |
| [DOCS/PHASE_3.md](../DOCS/PHASE_3.md)                       |
| [DOCS/PHASE_4.md](../DOCS/PHASE_4.md)                       |
| [DOCS/PHASE_5.md](../DOCS/PHASE_5.md)                       |
| [DOCS/PHASE_6.md](../DOCS/PHASE_6.md)                       |
| [DOCS/PHASE_7.md](../DOCS/PHASE_7.md)                       |
| [DOCS/README.md](../DOCS/README.md)                         |
| [DOCS/ROADMAP.md](../DOCS/ROADMAP.md)                       |
| [DOCS/SDK.md](../DOCS/SDK.md)                               |
| [DOCS/SERVICES_ADVANCED.md](../DOCS/SERVICES_ADVANCED.md)   |
| [DOCS/UI_SDK.md](../DOCS/UI_SDK.md)                         |
| [DOCS/VERSIONING.md](../DOCS/VERSIONING.md)                 |
| [PRODUCT.md](../PRODUCT.md)                                 |
| [README.md](../README.md)                                   |
| [ROADMAP_UX.md](../ROADMAP_UX.md)                           |

### Documents et spécifications créés

| Fichier                                                                       |
| ----------------------------------------------------------------------------- |
| [DOCS/AUDIT_PLATFORM_FIRST.md](../DOCS/AUDIT_PLATFORM_FIRST.md)               |
| [DOCS/DATA/COMPATIBILITY.md](../DOCS/DATA/COMPATIBILITY.md)                   |
| [DOCS/DATA/CONNECTIONS.md](../DOCS/DATA/CONNECTIONS.md)                       |
| [DOCS/DATA/MANIFESTS.md](../DOCS/DATA/MANIFESTS.md)                           |
| [DOCS/DATA/MIGRATIONS.md](../DOCS/DATA/MIGRATIONS.md)                         |
| [DOCS/DATA/ODA.md](../DOCS/DATA/ODA.md)                                       |
| [DOCS/DATA/ODE.md](../DOCS/DATA/ODE.md)                                       |
| [DOCS/DATA/ODG.md](../DOCS/DATA/ODG.md)                                       |
| [DOCS/DATA/ODP.md](../DOCS/DATA/ODP.md)                                       |
| [DOCS/DATA/ODS.md](../DOCS/DATA/ODS.md)                                       |
| [DOCS/DATA/README.md](../DOCS/DATA/README.md)                                 |
| [DOCS/DATA/compatibility.draft.json](../DOCS/DATA/compatibility.draft.json)   |
| [DOCS/DATA/compatibility.schema.json](../DOCS/DATA/compatibility.schema.json) |
| [DOCS/DECISIONS.md](../DOCS/DECISIONS.md)                                     |
| [DOCS/GOVERNANCE.md](../DOCS/GOVERNANCE.md)                                   |
| [DOCS/HISTORY.md](../DOCS/HISTORY.md)                                         |
| [DOCS/MODULES.md](../DOCS/MODULES.md)                                         |
| [DOCS/NO_CODE.md](../DOCS/NO_CODE.md)                                         |
| [DOCS/REFACTORING.md](../DOCS/REFACTORING.md)                                 |
| [DOCS/REVIEW_PLATFORM_FIRST.md](../DOCS/REVIEW_PLATFORM_FIRST.md)             |
| [DOCS/SECURITY.md](../DOCS/SECURITY.md)                                       |
| [DOCS/STORE.md](../DOCS/STORE.md)                                             |

### Archives créées (originaux remplacés, aucun rapport déplacé)

| Fichier                                                                                                       |
| ------------------------------------------------------------------------------------------------------------- |
| [DOCS/ARCHIVE/2026-12-03/AGENTS.md](../DOCS/ARCHIVE/2026-12-03/AGENTS.md)                                     |
| [DOCS/ARCHIVE/2026-12-03/DESIGN.md](../DOCS/ARCHIVE/2026-12-03/DESIGN.md)                                     |
| [DOCS/ARCHIVE/2026-12-03/DOCS--ARCHITECTURE.md](../DOCS/ARCHIVE/2026-12-03/DOCS--ARCHITECTURE.md)             |
| [DOCS/ARCHIVE/2026-12-03/DOCS--CORE.md](../DOCS/ARCHIVE/2026-12-03/DOCS--CORE.md)                             |
| [DOCS/ARCHIVE/2026-12-03/DOCS--Cahier_des_charges.md](../DOCS/ARCHIVE/2026-12-03/DOCS--Cahier_des_charges.md) |
| [DOCS/ARCHIVE/2026-12-03/DOCS--FRONTEND_BFF.md](../DOCS/ARCHIVE/2026-12-03/DOCS--FRONTEND_BFF.md)             |
| [DOCS/ARCHIVE/2026-12-03/DOCS--README.md](../DOCS/ARCHIVE/2026-12-03/DOCS--README.md)                         |
| [DOCS/ARCHIVE/2026-12-03/DOCS--ROADMAP.md](../DOCS/ARCHIVE/2026-12-03/DOCS--ROADMAP.md)                       |
| [DOCS/ARCHIVE/2026-12-03/DOCS--SDK.md](../DOCS/ARCHIVE/2026-12-03/DOCS--SDK.md)                               |
| [DOCS/ARCHIVE/2026-12-03/PRODUCT.md](../DOCS/ARCHIVE/2026-12-03/PRODUCT.md)                                   |
| [DOCS/ARCHIVE/2026-12-03/README.md](../DOCS/ARCHIVE/2026-12-03/README.md)                                     |
| [DOCS/ARCHIVE/2026-12-03/ROADMAP_UX.md](../DOCS/ARCHIVE/2026-12-03/ROADMAP_UX.md)                             |
| [DOCS/ARCHIVE/2026-12-03/ROOT--README.md](../DOCS/ARCHIVE/2026-12-03/ROOT--README.md)                         |

Le [registre d’archives](ARCHIVE/2026-12-03/README.md) associe chaque source à son
instantané et à son empreinte. Les choix en attente figurent dans [DECISIONS](DECISIONS.md).
