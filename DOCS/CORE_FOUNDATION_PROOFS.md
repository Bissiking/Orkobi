# Preuves du Core autonome

Intervention du **6 décembre 2026**, branche `matheo`, produit `0.3.0-dev.2`.
Ce journal remplace comme état courant les preuves du pilote Contacts archivées.
Aucun module métier de remplacement n’est développé.

## Retrait et structure

Les workspaces `modules/business`, `modules/demo`, `examples/contacts`,
`examples/plugin-demo` et `apps/store` sont retirés. Les sources métier, routes,
formulaires, modèles, dépôts, handlers, styles spécifiques, port SDK privilégié,
serveur Store et ses scripts de publication sont supprimés. Les tests applicatifs
retirés ne sont pas rebaptisés tests Core. `tests/fixtures` conserve des entrées
techniques pour éprouver les ports ; elles ne sont ni des workspaces ni installées
au démarrage. `lib/store` devient `lib/packages`, sans serveur Store.

Le dépôt compte 15 manifests privés et trois étiquettes Compose, tous en
`0.3.0-dev.2`. Aucun paquet externe n’est mis à jour. Le build du Core, du BFF,
du web et des SDK ne dépend d’aucune application.

41 documents ont été classés dans `PLATFORM`, `GUIDES` et `ARCHIVE`. Les contrats
courants, décisions, roadmap et index décrivent le Core sans application. Les
preuves antérieures gardent leurs dates ; leurs liens ont été ajustés au rangement.
Les douze instantanés initiaux restent figés. Le
[modèle de paquets](PLATFORM/PACKAGES.md) est une proposition explicite, pas un
lecteur ZIP ou un Store livré.

## Vérifications

Tous les contrôles ci-dessous se sont terminés avec le code 0 :

| Contrôle                                                                          | Résultat et artefact                                                                                                                                                                                     |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --offline --frozen-lockfile`                                        | Réinstallation depuis le cache local, 15 workspaces ; aucune résolution externe modifiée                                                                                                                 |
| `pnpm check`                                                                      | Versions, formatage, lint, compilation, contrats de types et 91 tests Node réussis, zéro échec                                                                                                           |
| `pnpm typecheck`                                                                  | Build et typage des 15 composants conservés                                                                                                                                                              |
| `pnpm sdk:test`                                                                   | Archives SDK consommées hors workspace, sans port métier                                                                                                                                                 |
| `pnpm plugin:build` et `pnpm plugin:validate output/plugins/community.cards.json` | Fixture technique API 1 valide ; aucune publication                                                                                                                                                      |
| `CORE_BROWSER=true pnpm infra:test`                                               | Projet isolé `orkobi-verify-a5300981c5cc`, Core neuf, transition, persistance et Chrome réels ; `output/infrastructure/a5300981c5cc/result.json`                                                         |
| `pnpm sql:test`                                                                   | MariaDB/MySQL, projet isolé `orkobi-sql-301b268aab81` ; `output/sql-engines/301b268aab81/result.json`                                                                                                    |
| Chrome headless via CDP                                                           | Ordinateur 1440×1000 FR/clair, mobile 390×844 EN/sombre, focus clavier, aucun débordement, registre vide, anciennes routes et onglets absents ; `output/infrastructure/a5300981c5cc/browser/result.json` |
| Documentation                                                                     | Liens locaux et ancres contrôlés ; instantanés initiaux byte à byte conservés ; `git diff --check` sans erreur                                                                                           |

Les captures ont été inspectées visuellement sur les deux formats. Les sorties
ignorées par Git sont locales ; les assertions restent dans les tests sources.
Les volumes isolés sont conservés et les conteneurs arrêtés/nettoyés. Aucun service
local habituel ni base existante n’a servi de cible. Les logs de session sont dans
`/private/tmp/orkobi-core-*.log` et peuvent disparaître.

- Compilation du workspace et `pnpm typecheck` : réussis sur les composants conservés.
- Tests unitaires et contrats : 91 tests réussis après retrait des suites applicatives ;
  nouveaux contrôles d’absence de workspace applicatif et de cohérence d’historique.
- `pnpm sdk:test` : archives publiques consommées hors workspace, sans port métier.
- Recettes SQL : Core neuf puis identité/organisations, sessions, permissions,
  jobs et runtime génériques, ODP sur PostgreSQL, pannes et persistance.
- `tests/core-empty.integration.mjs` : absence de schémas/tables métier sur base
  neuve, registres vides, administration/organisation et redémarrage sans application,
  anciennes routes métier et Store introuvables.
- `tests/legacy-migrations.integration.mjs` : reconstruction d’une ancienne base
  **uniquement dans le projet de test**, reconnaissance des anciennes empreintes,
  données conservées après mise en quarantaine, refus de lecture runtime et
  readiness bloquée si un checksum archivé est altéré.

Les recettes de jobs injectent des handlers contrôlés pour les cas de concurrence
et d’arrêt ; la suite plugins exerce aussi le vrai runtime QuickJS. Les fixtures
ODP vérifient transactions, audit, idempotence, droits et révocation entre deux Core.
Les matrices d’autres moteurs ODP ne sont pas déclarées disponibles par ces tests.

## Migrations et données

Le SQL des migrations techniques conservées est vérifié identique aux archives.
Seules `0004_module_demo` et `0011_business` sont retirées du catalogue neuf, leurs
checksums restent reconnus. `0014_core_only` neutralise les anciennes applications,
révoque les accords et les accès SQL, sans effacer leurs données ou leur historique.
La revue a corrigé une première implémentation native qui inspectait les privilèges
de l’autre compte via une vue non suffisamment visible au migrateur. Le migrateur
énumère désormais les tables héritées connues et retire leurs privilèges ; seule
l’erreur documentée d’absence de grant (1147) est tolérée. La révocation se fait
avant validation du journal de transition, avec un compte limité à sa base.
[Référence MySQL 8.4](https://dev.mysql.com/doc/refman/8.4/en/revoke.html).

Aucune base existante n’est connectée, migrée ou effacée par cette intervention.
Aucune sauvegarde réelle n’est prétendue effectuée. La
[procédure opérateur](GUIDES/CORE_TRANSITION.md) impose arrêt des writers, inventaire,
sauvegarde et restauration vérifiée avant transition réelle ; aucune suppression
physique des anciennes données n’est incluse.

## Limites

Le Core et ses dépendances techniques actuelles peuvent être initialisés sans
application ni Store. Un téléchargement initial npm/Docker reste possible pendant
la construction : le média entièrement hors ligne n’est pas encore développé.
Les paquets ZIP, dépôt embarqué installable, boutique et nouvelles applications
restent des travaux futurs. Aucune publication, déploiement, nouvelle licence
ou validation de production n’est réalisé.

Impeccable installé a été consulté pour le shell ; aucune mise à jour de l’outil
ou réparation automatique de ses anciens briefs n’a été effectuée.
