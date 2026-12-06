# Audit de l’architecture actuelle et écarts

**3 décembre 2026 — audit documentaire et lecture du code.** Branche réelle
`matheo`, HEAD initial `4433d0279fadc4f5852048bb47c2a4e3b2a0f8b9` ; arbre propre
avant intervention. Aucune base, configuration utilisateur ou production inspectée.
La racine annonce `0.3.0-dev.2` et les 17 manifests privés `0.3.0-dev.1`.
Ce rapport décrit les fichiers, pas un démarrage démontré de tous les services.

## Méthode et niveau de preuve

Inventaire des workspaces, packages, applications, bibliothèques, SDK, modules,
exemples, migrations, scripts et tests ; lecture ciblée des points de couplage et
contrôles de sécurité. Les liens ci-dessous donnent les fichiers et les positions
observées, non des résultats de tests. Les contrats et rapports de phases ont été
consultés comme histoire et confrontés aux sources. La mémoire de la précédente
reprise UX a uniquement guidé la recherche des acquis ; les constats sont revérifiés
sur les fichiers actuels.

**Présent** signifie lu dans le code ; **documenté historiquement** désigne un ancien
rapport ; **exécuté ici** se limite aux commandes du [bilan](REVIEW_PLATFORM_FIRST.md).
Aucune fonction n’est déclarée opérationnelle uniquement d’après une case cochée.
Ce n’est ni une revue ligne par ligne de tout le dépôt ni un pentest.

## Inventaire et classification de réutilisation

Les classifications désignent un potentiel de transition, pas une certification.
« Sans modification majeure » implique encore des tests de caractérisation.

| Composant                                | Preuve actuelle                                                                                                                                                                                                                  | Classe                                                                    | Conséquence                                                                                                                    |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Socle Core HTTP/NestJS et DI             | [app.module](../../../../apps/core/src/app.module.ts), [services.module](../../../../apps/core/src/services/services.module.ts)                                                                                                  | Réutilisable sans modification majeure pour HTTP ; à découpler pour DI    | Conserver sondes/erreurs, sortir l’enregistrement métier obligatoire                                                           |
| Identité, rôles, sessions, organisations | [platform/service](../../../../apps/core/src/platform/service.ts), [persistent-services](../../../../apps/core/src/services/persistent-services.ts)                                                                              | Réutilisable, à adapter                                                   | Contexte/contrôles actuels ; types d’organisation limités à business/association                                               |
| Bibliothèques identité/sécurité          | [identity](../../../../lib/identity/src/index.ts), [security](../../../../lib/security/src/index.ts)                                                                                                                             | Réutilisables                                                             | Conserver les types neutres et refus par défaut ; aucune identité fiable par simple objet                                      |
| Configuration et base Core               | [database.service](../../../../apps/core/src/database.service.ts), [config SQL](../../../../lib/database/src/config.ts)                                                                                                          | À adapter                                                                 | Un seul objet `CoreSqlDatabase`, une configuration DB ; pas de registre multi-connexion                                        |
| Dépôts SQL                               | [postgres](../../../../lib/database/src/postgres.ts), [mysql](../../../../lib/database/src/mysql.ts), [platform](../../../../lib/database/src/platform.ts)                                                                       | À adapter                                                                 | Trois moteurs actuels ; requêtes privées et traduction MySQL spécifique, pas ODP                                               |
| Adaptateur de module SQL                 | [adapter](../../../../lib/database/src/adapter.ts), [ModuleDataService](../../../../apps/core/src/modules/data.ts)                                                                                                               | À adapter/remplacer en façade                                             | CRUD borné et isolation applicative ; tables physiques déclarées et champs textuels                                            |
| Catalogue de capacités                   | [capability-registry](../../../../apps/core/src/modules/capability-registry.ts)                                                                                                                                                  | À adapter                                                                 | `available/limited/unavailable` dépend de readiness et moteur ; pas matrice à cinq états                                       |
| Registre officiel                        | [manager](../../../../apps/core/src/modules/manager.ts), lignes 1–26                                                                                                                                                             | À découpler                                                               | Imports `businessDefinitions` et `demoManifest`, `officialModules` compilé                                                     |
| Modules métier regroupés                 | `definitions` (source retirée, historique Git), `engine` (source retirée, historique Git), `rules` (source retirée, historique Git)                                                                                              | À extraire progressivement                                                | Neuf périmètres, version de manifeste propre 0.1.0, entités métier publiques                                                   |
| Service métier Core                      | `business/service` (source retirée, historique Git), lignes 12–20 et 170+                                                                                                                                                        | À découpler                                                               | Importe règles métier et crée `BusinessPort` sur transaction interne                                                           |
| Contracts et SDK types                   | `contracts/business` (source retirée, historique Git), [sdk/types](../../../../sdk/types/src/index.ts)                                                                                                                           | À découpler                                                               | Union fermée des neuf clés, types/erreurs métier dans contrats communs                                                         |
| SDK Core                                 | [sdk/core](../../../../sdk/core/src/index.ts), [sdk-factory](../../../../apps/core/src/services/sdk-factory.ts)                                                                                                                  | À adapter                                                                 | Façade identité et PluginSdk ; BusinessPort officiel distinct, pas ODA                                                         |
| Migrations historiques                   | [migrations](../../../../lib/database/src/migrations.ts), [mysql-migrations](../../../../lib/database/src/mysql-migrations.ts)                                                                                                   | À préserver/adopter                                                       | Catalogue global/checksums stricts, `0011_business`, démo ; retrait cassant                                                    |
| Stockage métier partagé                  | `business-migration` (source retirée, historique Git), `business repository` (source retirée, historique Git)                                                                                                                    | À découpler                                                               | Enregistrements, compteurs, opérations/idempotence, pièces jointes et FK partagés                                              |
| Plugins tiers                            | [plugins/manager](../../../../apps/core/src/plugins/manager.ts)                                                                                                                                                                  | Réutilisable, à étendre                                                   | Validation/installation, grants, digest vérifié, broker autorisé par appel                                                     |
| QuickJS/WASM                             | [sandbox](../../../../apps/core/src/plugins/sandbox.ts), [worker](../../../../apps/core/src/plugins/sandbox-worker.ts)                                                                                                           | Réutilisable, limites à étudier                                           | Isolation existante ; API 1 synchrone/JSON et quotas, pas port métier guest                                                    |
| Jobs                                     | [service](../../../../apps/core/src/jobs/service.ts), [registry](../../../../apps/core/src/jobs/registry.ts), [repository](../../../../lib/database/src/jobs.ts)                                                                 | Réutilisable, registre à découpler                                        | Durabilité SQL, arrêt et suspension ; handlers démo compilés, plugins via manager                                              |
| Cache technique                          | [cache/service](../../../../apps/core/src/cache/service.ts), lignes 20+                                                                                                                                                          | Réutilisable sans modification majeure pour métadonnées non autoritatives | RAM bornée, Redis facultatif ; pas mécanisme d’autorisation distribuée                                                         |
| Événements                               | [lib/events](../../../../lib/events/src/index.ts)                                                                                                                                                                                | À étudier/implémenter                                                     | Interfaces seulement ; capability `core.events` indisponible                                                                   |
| Store autonome                           | `apps/store` (source retirée, historique Git), `lib/store` (source retirée, historique Git)                                                                                                                                      | Réutilisable, contrats à étendre                                          | API/catalogue et vérification Ed25519 présents ; ne prouve pas publication Internet                                            |
| Revue Store Core                         | `store/service` (source retirée, historique Git)                                                                                                                                                                                 | Réutilisable, à adapter                                                   | Revue liée user/digest, expiration, checkpoint et revalidation avant commit                                                    |
| BFF                                      | [platform](../../../../apps/bff/src/platform.ts), lignes 39–55 et 80+                                                                                                                                                            | À découpler                                                               | Filtrage fermé utile mais regex/query/erreurs spécifiques business                                                             |
| Frontend                                 | [App](../../../../apps/web/src/App.tsx), [routes](../../../../apps/web/src/platform/routes.ts), `business` (source retirée, historique Git)                                                                                      | À découpler                                                               | Catalogue, route business et import package métier dans le workspace web                                                       |
| Kit UI                                   | [index](../../../../sdk/ui/src/index.ts), [styles](../../../../sdk/ui/src/styles.css), [Papicons](../../../../sdk/ui/papicons-sources.json)                                                                                      | Réutilisable sans modification majeure                                    | Primitives/styles/provenance existants ; `Skeleton` reste applicatif, pas export SDK ; pas chargeur universel de contributions |
| Exemple autonome tiers                   | `manifest` (source retirée, historique Git), `plugin` (source retirée, historique Git)                                                                                                                                           | Réutilisable comme recette limitée                                        | Import type SDK, CRUD textuel et UI déclarative ; pas Contacts indépendant                                                     |
| Scripts et tests                         | [infra](../../../../scripts/test-infrastructure.mjs), [SQL](../../../../scripts/test-sql-engines.mjs), `business integration` (source retirée, historique Git), [plugins integration](../../../../tests/plugins.integration.mjs) | Réutilisables, à étendre                                                  | Recettes isolées présentes ; pas exécutées intégralement ici                                                                   |

## Tableau des écarts actuel / cible

| Axe | Actuel observé | Cible | Risque/étape |
| ----------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------- | ----------------------------------- |
| Core autonome | Dépendances `module-business` et `module-demo` dans package Core | Build/install sans métier | PF1/PF6, pas simple désactivation de modules |
| Frontend autonome | Dépend de `module-business`, catalogue et routes métier intégrés | Contributions validées depuis registre | PF7, conserver URL et droits |
| Modules officiels/tiers | BusinessPort privilégié vs PluginSdk limité | Même contrat/runtime public | PF3/PF6, ne pas perdre atomicité |
| Accès universel | CRUD module + requêtes SQL privées | ODA/ODG/ODP/ODE/ODS | PF2–PF4, aucune brique livrée sous ces contrats |
| Compatibilité | Boolean/capability `limited`, profils statiques | Matrice version/config/probes/preuves | PF2/PF4, `limited` ne vaut pas garantie |
| Connexions | Un moteur configuré à la fois pour la base Core | Registres et affectations multi-connexions | PF4, panne sans fallback |
| Migrations | Lots globaux incluant métier et démo | Migrations module indépendantes | PF5, adoption de baseline sans réécriture |
| Types | Champs CRUD texte + JSON métier/types fermés | Types ODP, précision/absence/null explicites | PF2, round-trip exigé |
| Sécurité | Contrôles module/role/digest existants | ODS analyse statique + contrôle requête et plan | PF3, analyse statique complète absente |
| Cache de politiques | TechnicalCache non autoritatif | Snapshots révisés/rechargeables avec preuve d’actualité | PF4, TTL/Redis seul insuffisant |
| Runtime | QuickJS limité, handlers officiels Node compilés | Même isolement pour les modules | PF6, extension sans objet hôte brut |
| Audit et transactions | Transaction interne colocalisée métier | Garanties conservées après extraction | PF5, aucune atomicité inter-moteurs déduite |
| Contacts | Entité `crm/contacts`, pas paquet autonome | Premier module indépendant | PF8/PF9, références et nommage à valider |
| Moteurs futurs | Config autorise PostgreSQL/MariaDB/MySQL ; cache Redis distinct | SQLite/MongoDB/Redis stockage selon besoin | PF10, `Unknown` tant que non qualifié |
| Services futurs | NoSQL/S3/Aion indisponibles, bus événements interfaces | Ports/connecteurs facultatifs | Après fondations, aucune disponibilité simulée |
| Distribution | Store/signatures et packaging local présents | Modules indépendants, confiance et compatibilité ODP | PF7, usage hors Store conservé |
| Organisation | `business                                                        | association` dans validation/contraintes | Aucune forme privilégiée | PF1/PF6, nouvelle migration requise |
| Licence/économie | Orientation et sujets ouverts | Décision collective/validation dédiée | Aucun LICENSE final ou offre imposée |
| Version | Racine dev.2, 17 manifests dev.1 | Cohérence du workspace puis cycles extraits | Écart prouvé, correction hors mission |

## Garanties et limites du patrimoine

Les contrôles de droits courants du broker, les transactions/idempotence/révisions
métier, la séparation compte migration/runtime, l’anti-rejeu Store et le refus de
DDL partiel sont présents dans les sources. Leur présence n’équivaut pas à une
exécution réussie aujourd’hui. Le [rapport métier historique](../../PHASES/REVIEW_PHASE_7.md)
et la [revue UX historique](../../PHASES/REVIEW_UX.md) décrivent des recettes SQL/navigateur
antérieures ; elles ne sont pas relancées ni requalifiées dans cet audit.

Les commandes `pnpm check` et `pnpm typecheck` ont échoué : récupération automatique
de dépendances entravée par DNS npm, écart de version confirmé, puis `tsc` introuvable
pour le typage. `node scripts/check-versions.mjs` échoue directement sur
`tests/types/package.json`, dev.1 contre dev.2. Aucun test applicatif complet réussi
ne peut donc être annoncé. Les validations documentaires exécutées sont dans le
[bilan](REVIEW_PLATFORM_FIRST.md). Aucun vrai service, navigateur ou production
n’a été qualifié par cette mission.

## Contradictions résolues dans la documentation courante

Les anciens textes présentaient parfois le bootstrap comme état courant ou les
modules officiels compilés comme contrat général. Les nouveaux documents séparent
cette implémentation historique de la cible commune. L’ancien interdit de cacher
une autorisation reste valide pour TechnicalCache ; l’étude de snapshots futurs
exige une révision autoritative/barrière, sans cache TTL de décisions `allow`.
Les anciennes versions ne sont pas remplacées dans les preuves datées ; l’écart
actuel est signalé dans les points d’entrée. ODP n’est pas assimilé à un interpréteur
et ODS n’est pas prescrit comme service réseau séparé.

Les questions réellement ouvertes restent dans [DECISIONS](../../../DECISIONS.md), notamment
atomicité dans QuickJS, bootstrap/adoption, révocation multi-instance, nom Contacts
et sémantique complète de la matrice. La stratégie est dans [REFACTORING](../../../PLATFORM/REFACTORING.md).
