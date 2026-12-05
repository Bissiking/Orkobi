# SDK — contrat public de la plateforme

Statut : surface historique conservée, nouveau noyau `odp/1` implémenté,
cible générale `draft-1` encore partielle. Voir [DEV](DEV_PLATFORM_FIRST.md).

## Exports existants à préserver pendant la transition

`@orkobi/sdk-types` sélectionne des types de `lib/contracts` ; `@orkobi/sdk-core`
définit `CoreSdk` (identité/permissions/capacités), tâches et `PluginSdk` synchrone
API 1 (CRUD textuel, jobs et contexte). Il expose aussi un `BusinessPort` réservé
aux modules officiels compilés. Cette exception actuelle est un **écart à résorber**,
pas une règle normative pour les futurs modules.
`@orkobi/sdk-ui` fournit composants React et CSS natif indépendants de NestJS/SQL.
`@orkobi/sdk-data` fournit désormais ODA, les contrats et validateurs `odp/1`,
les erreurs et la matrice du pilote. Aucun protocole universel complet ni bus
d’événements n’est annoncé. Les packages restent privés, en archives locales.
Les [guides historiques](HISTORY.md) décrivent l’API 1 exacte et ses limites.

## Cible publique commune

| Domaine       | Contrat à construire                                                            |
| ------------- | ------------------------------------------------------------------------------- |
| Données       | [ODA](DATA/ODA.md), types/[ODP](DATA/ODP.md), résultats/erreurs et capacités    |
| Manifestes    | Déclarations de ressources, permissions, requêtes, migrations et versions       |
| Identité      | Vue minimale liée au contexte Core, aucune autorité fabriquée par le module     |
| API           | Contributions nommées, paramètres/sorties fermés, permissions et limites        |
| Jobs          | Déclarations et planification, arrêt, idempotence, droits actuels et suspension |
| Événements    | Enveloppes versionnées, autorisation émission/réception et isolation            |
| Inter-modules | Contrats nommés/versionnés, dépendances et droits des deux côtés                |
| UI            | Contributions déclaratives rendues avec [SDK UI](UI_SDK.md) et contrat hôte     |
| Outils        | Validation manifeste/paquet/ODP, tests de conformité et environnement isolé     |

Le module consomme exclusivement les exports publics. Interdire imports `lib/*`,
sous-chemins `src/`/`dist/`, pilotes, SQL brut, réseau/système non accordé ou contexte
organisation forgé. Aucun SDK ne transporte secrets, destination physique ou objet
hôte brut. Les réponses publiques restent expurgées. Les builders ne constituent
pas une autorisation ; le Core contrôle toujours les droits actuels.

## Versions et compatibilité

Version du module, du SDK, du Core, du protocole et de la structure sont distinctes.
Les plages déclarées sont contrôlées avant installation/chargement et une version
exacte de protocole est sélectionnée. Les tests de consommation hors monorepo sont
obligatoires. Aucun nouveau nom de package, numéro d’API finale ou numéro produit
n’est fixé par ce document. Voir [VERSIONING](VERSIONING.md) et [DECISIONS](DECISIONS.md).

## Environnement et test développeur

Conserver le pont JSON QuickJS/WASM et les quotas comme point de départ ; étendre
les contrats après preuve de précision, transactions et annulation. Aucun remplacement
par import Node de modules officiels au motif de performances. Les handlers API 1
sont synchrones ; l’évolution vers un contrat différent exige une décision explicite.

Recettes actuelles : `pnpm sdk:test`, `pnpm plugin:build`, `pnpm plugin:validate`,
suites `plugins.integration.mjs` et tests types. Cible : Contacts construit dans un
dépôt externe uniquement sur les artefacts SDK, installé par le même mécanisme qu’un
paquet communautaire, sans modification de Core/BFF/web et sans Store obligatoire.
Le mock développeur ne prouve ni isolation réelle, ni transaction moteur.
