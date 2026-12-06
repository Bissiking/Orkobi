# Platform First — noyau Contacts en développement

État du 3 décembre 2026, branche `matheo`, produit `0.3.0-dev.2`.
Le lancement DEV autorise le code, les tests et la remise en état des packages.
Ce guide décrit le sous-ensemble exécutable ; les documents [DATA](../../../DATA/README.md)
restent la cible plus large. Aucune publication ou migration d’une base existante
n’est réalisée par les recettes de vérification.

## Périmètre et frontières

`examples/contacts` est un paquet indépendant de Core, qui ne consomme que
`@orkobi/sdk-data`. Son identité fonctionnelle est `orkobi.contacts`, version
`0.1.0`, distincte du numéro produit. Il n’importe ni SQL, ni bibliothèque interne,
ni fournisseur. Il utilise le même guest QuickJS/WASM qu’un module tiers.
Le code hôte ne contient aucune route ni ressource spécifique à Contacts.

| Responsabilité       | Implémentation de cette tranche                                               |
| -------------------- | ----------------------------------------------------------------------------- |
| ODA                  | `sdk/data/src/index.ts`, `createOda`, transport JSON `odp.execute`            |
| ODP                  | `odp/1`, contrats TypeScript publics et validateurs fermés exécutables        |
| ODG                  | `apps/core/src/data/service.ts`, contexte, résolution, admission et cache     |
| ODS                  | `apps/core/src/data/shield.ts`, permissions et effets du plan normalisé       |
| ODE                  | `lib/database/src/data.ts`, exécution transactionnelle PostgreSQL             |
| Registres techniques | `0012_data_platform`, extension append-only `0013_data_resolution`            |
| Migration métier     | déclaration `createResource` v1 dans le manifeste Contacts                    |
| Transport HTTP       | routes génériques Core/BFF `admin/data/*` et `data/:moduleId/actions/:action` |

Les responsabilités sont des frontières logiques, pas cinq services réseau.
Le SDK ne dépend d’aucun paquet interne ; la base dépend du contrat SDK ; le Core
compose base, garde et runtime. Le migrateur utilise directement les registres
techniques de confiance : aucune boucle de bootstrap via le guest ou ODA.

Le Core conserve ses dépendances compilées historiques `modules/business` et
`modules/demo`. Cette tranche n’achève donc pas son autonomie. Les contacts CRM,
leurs identifiants, leurs droits et leurs routes restent en place. Aucune adoption
ou copie de ces données n’est implicite. L’UI déclarative, les jobs ODP, les
relations inter-modules et les mises à jour de paquet viendront ensuite.

## Contrat effectivement disponible

Un artefact JSON fermé contient `manifest` et `code`. Le manifeste déclare
`formatVersion: 1`, `protocol: "odp/1"`, identité/version, ressources, droits,
besoins, migrations et actions. Le code est limité à 32 Kio UTF-8 ; imports
externes et accès hôte sont refusés. Le code est exécuté exclusivement en QuickJS.
`admin/data/validate` charge le module et vérifie les handlers, hors transaction SQL.
Son analyse statique couvre les déclarations et migrations, pas toutes les branches
JavaScript. Le garde d’exécution reste obligatoire pour chaque appel ODA.

Un lot porte `protocol`, `operations` et, en mutation, un UUID `idempotencyKey`.
Il contient 1 à 16 opérations et au plus 16 Kio. Les identités, connexions, effets
et SQL fournis par un appelant sont des champs interdits.

- Ressource d’organisation, au plus 16 champs : chaînes Unicode bornées en points
  de code et octets UTF-8, booléens et entiers signés 32 bits ; nullabilité explicite.
  Ni int64, ni décimal, ni date, ni JSON imbriqué ne sont implicitement convertis.
- `read` : projection explicite, filtres `eq`/`isNull`, UUID, curseur UUID `after`,
  limite de 50 lignes. Aucun tri métier, recherche textuelle, jointure ou agrégat.
  `id` et `revision` sont les métadonnées publiques de chaque ligne autorisée.
- `insert` : UUID fourni ; les champs nullables absents deviennent explicitement
  `null` **avant ODS**. Ces écritures de valeurs par défaut exigent elles aussi
  les droits de champ. L’adaptateur n’ajoute pas de champ après autorisation.
- `update`/`delete` : UUID et `expectedRevision` obligatoires. Mise à jour partielle
  et incrément de révision, conflit sans révéler l’existence d’une ligne d’un autre tenant.
- Aucun mécanisme d’émulation actif. Les effets sont dérivés du lot normalisé et
  comparés exactement par ODS ; seuls audit et idempotence bornés sont auxiliaires.

Les validateurs exécutables constituent ici le contrat machine. Des JSON Schema
publics du protocole complet restent à livrer ; les exemples `draft-1` ne doivent
pas être envoyés à ces endpoints comme s’ils étaient `odp/1`.

## Installation indépendante et exploitation

Prérequis : Core PostgreSQL dont les migrations techniques vont jusqu’à
`0013_data_resolution`, via la procédure opérateur décrite dans
[INFRASTRUCTURE](../../../GUIDES/INFRASTRUCTURE.md). Appliquer ces migrations sur une base existante
reste une opération explicite de l’exploitant ; la revue et les tests n’y touchent pas.

```sh
pnpm install --frozen-lockfile
pnpm contacts:build
# artefact : output/plugins/orkobi.contacts.json
```

Avec une session administrateur plateforme, passer par le BFF avec le cookie,
l’origine et le jeton CSRF habituels. Aucun secret d’installation ne va dans le
manifeste. Les corps utiles sont :

1. `POST /api/platform/admin/data/validate` : `{ "artifact": <artefact> }`.
   Examiner le manifeste, la matrice, l’analyse limitée et le `digest` retournés.
2. `POST /api/platform/admin/data/install` : `{ "artifact": <artefact>,
"digest": <digest revu>, "confirmId": "orkobi.contacts", "connectionId": "primary" }`.
   Le paquet et ses résolutions sont persistés, encore inactifs ; aucune DDL HTTP.
   Même artefact/destination : reprise idempotente. Autre contenu/destination sous
   le même nom : refus, aucune mise à jour silencieuse.
3. Opérateur, sur **la base explicitement choisie**, après sauvegarde adaptée :
   `pnpm data:migrate orkobi.contacts <digest-revu>`.
   La commande lit les identifiants de migration configurés, jamais ceux du guest.
   Elle applique uniquement les déclarations persistées correspondant au digest.
4. `POST /api/platform/admin/data/state` : `{ "moduleId": "orkobi.contacts",
"organizationId": <uuid>, "enabled": true }` ; refus tant que la migration manque.
5. `POST /api/platform/admin/data/grants` : déclarer explicitement `moduleId`,
   `organizationId`, `roleId` et `resources` ; chaque entrée porte `resource`,
   `operations`, `readFields`, `writeFields`. Les permissions métier
   `orkobi.contacts:read/insert/update/delete` sont synchronisées pour ce rôle,
   dans la même transaction que les accords de champs. Aucun droit au seul install.

`GET /api/platform/admin/data` fournit métadonnées des modules, références de
connexions et compteurs de cache, après contrôle administrateur. Les mots de passe,
hôtes et code source n’y sont pas retournés. La première connexion `primary`
utilise la configuration SQL serveur existante ; il n’existe pas encore d’éditeur
de connexions distantes ou de secrets dans l’interface.

L’utilisateur choisit son organisation par le mécanisme serveur existant puis
appelle `POST /api/platform/data/orkobi.contacts/actions/execute` :

```json
{
  "batch": {
    "protocol": "odp/1",
    "operations": [
      { "operation": "read", "resource": "contacts", "select": ["displayName"], "limit": 20 }
    ]
  }
}
```

Le handler utilise `sdk.oda.execute(input.batch)`. Une décision ODP refusée donne
`{ "ok": false, "error": { "code": "permission_denied" } }` sans données métier.
Les endpoints administratifs utilisent aussi les statuts HTTP 400/403/409/503 ;
les protections de session et CSRF restent celles du Core/BFF.

## Résolutions, capacités et migrations

Le développeur déclare les ressources logiques. La résolution persistée interne
joint module/digest, ressource, connexion, nom physique dérivé par SHA-256,
version de structure, état et révision, moteur/version, révision d’adaptateur et
de matrice. Une panne ne modifie jamais ces affectations ; aucune destination de
repli. Les noms physiques sont générés et validés, les valeurs toujours liées.

La matrice exécutable publique qualifie huit capacités pour PostgreSQL 18, UTF-8,
connexion en écriture, adaptateur `postgres-jsonb-odp1`, révision `1`, matrice
`odp1-pg18-v1`. Elles sont `Translated` : le stockage JSONB n’est pas assimilé à
la sémantique native de toutes les opérations. Les capacités obligatoires sont
aussi déduites des opérations et types, même si le manifeste omet ses besoins.
Configuration inconnue, moteur non qualifié, révision désaccordée ou capacité
manquante : refus. Une montée de version PostgreSQL qui change le numéro exact
épinglé requiert une requalification explicite du registre, pas un fallback.

Le catalogue documentaire des 85 capacités reste `Unknown`, avec son statut R&D.
Il n’est pas le moteur de décision du pilote. Multi-SQL, NoSQL et plusieurs
connexions restent des objectifs obligatoires ; cette tranche ne prétend pas
les exécuter. Les parcours historiques MariaDB/MySQL sont conservés ; l’API ODP
y refuse explicitement les opérations. Aucun fournisseur NoSQL n’est simulé.

Les migrations globales historiques restent immuables. Les nouvelles migrations
Core créent seulement registres/schémas techniques ; MariaDB/MySQL déclarent
explicitement l’indisponibilité du nouvel adaptateur. Le module possède sa
déclaration `createResource` et son journal `(module, ressource, version, checksum)`.
Un verrou interprocessus sérialise les migrations PostgreSQL ; DDL, journal et
résolution sont transactionnels. Le compte HTTP n’a ni CREATE ni modification
du journal. Le rejeu contrôle checksum, état et présence de table. Il ne fait
pas encore un audit exhaustif de dérive DDL ; modification/suppression de schéma
par un opérateur demeure une opération privilégiée à diagnostiquer explicitement.
Les évolutions de structure v2, adoption CRM, transfert de destination et
restauration après perte réelle ne sont pas livrés dans cette tranche.

## Admission, cache et révocation : garantie exacte

Chaque appel ODA réauthentifie session, acteur et organisation. Les permissions
métier, droits de lecture/écriture des champs, activation, résolution et capacités
sont contrôlés à l’admission du lot. Un droit sur un champ de projection ne donne
pas implicitement le droit de filtrer sur un autre champ. Les permissions techniques
audit/idempotence ne sont jamais exposées comme un accès générique du module.

Le cache RAM LRU est borné à 256 snapshots par Core, avec acteur/organisation/module
et génération SQL. Aucune session ni donnée métier n’y est stockée. Des triggers
transactionnels incrémentent la génération sur utilisateurs, organisations, rôles,
appartenances, modules, connexions, résolutions, activations et accords. Le garde
lit cette génération sous verrou partagé via une fonction SQL de confiance ;
une modification de politique doit obtenir le verrou d’écriture correspondant.
Le verrou d’administration historique complète cette sérialisation des transactions
courtes. Les notifications Redis et une TTL ne sont pas nécessaires à la garantie.

**Après commit et réponse de succès de la révocation, tout nouvel appel ODA doit
être admis avec la nouvelle génération.** Un autre processus possédant encore un
snapshot RAM ne peut donc autoriser un nouveau lot avec l’ancienne politique.
Si le registre est inaccessible, le cache ne suffit pas : refus. Un handler déjà
lancé ne réserve aucun droit pour ses prochains appels ODA, qui repassent le garde.

Un lot **déjà admis avant** la révocation peut se terminer. Son échéance monotone
est au plus 5 secondes après admission et ne dépasse pas le budget restant de
l’action. SQL impose `statement_timeout`, `transaction_timeout` et un délai de
verrou d’une seconde ; le signal d’arrêt détruit la connexion si nécessaire.
Ce sont des bornes d’exécution applicatives/SQL, pas une promesse de temps de
réponse réseau ni de disponibilité en cas de panne du système d’exploitation.
La révocation ne garantit donc pas « aucun commit après sa réponse ».
Modifier une liaison suit cette même sémantique d’admission ; une vraie bascule
de destination devra en plus suspendre/drainer les opérations déjà admises.

Ce mécanisme global privilégie la preuve de cohérence initiale. Il ajoute un probe
de connexion et une barrière SQL à chaque lot, et peut devenir un point de contention.
Le remplacer par des générations locales, du fencing ou une diffusion d’événements
exige une nouvelle preuve multi-instance ; ne pas supprimer le verrou pour gagner
un benchmark. Les deux pools de workers historique/nouveau sont chacun bornés à deux.

## Transactions, erreurs et incertitude

QuickJS construit un lot déclaratif ; aucune transaction métier n’est ouverte
pendant l’exécution arbitraire du guest. Après admission, ODE ouvre une transaction
SQL courte. Données Contacts, audit de réussite et résultat d’idempotence sont dans
la **même base et la même transaction**. Un échec de l’un annule les trois.
Les lectures seules sont en transaction read-only, avec projection en SQL.

Une action contenant plusieurs appels ODA n’est pas une transaction globale :
chaque lot peut être déjà commité quand le handler poursuit son calcul. L’idempotence
est liée à module/organisation/acteur/clé, au digest du paquet, à la résolution et
au lot normalisé ; deux processus concurrents partagent le verrou SQL et le résultat.
Une clé réutilisée avec un autre contenu est refusée. Le rejeu repasse les contrôles
de droits et de champs actuels ; il ne rend pas des données devenues interdites.

Un commit dont l’accusé est perdu, ou un guest qui échoue après admission d’une
mutation, peut produire `outcome_unknown`. Ne pas promettre un rollback dans ce cas.
Réessayer le même lot avec la même clé, sous droits courants, permet de retrouver
le résultat ou d’effectuer l’écriture une seule fois. Un handler défectueux qui
échoue systématiquement après la réponse ODA reste défectueux ; l’idempotence
protège la base, elle ne répare pas son code ni sa réponse HTTP.

Après rollback, les refus/échecs sont journalisés séparément, sans payload,
SQL, secret ou adresse métier. Ce journal est borné contre l’abus : 100 événements
par minute/acteur/organisation/instance, 1024 fenêtres mémoire ; ce n’est pas une
garantie d’enregistrement exhaustif sous saturation ou indisponibilité SQL.
Les succès en écriture restent obligatoirement transactionnels. Les lectures ne
créent pas d’audit de succès dans ce pilote. Aucune saga ou atomicité distribuée.

## Vérifications et limites des preuves

`tests/data.test.mjs` éprouve les codecs, capacités, effets/champs et le vrai guest
QuickJS. `tests/data.integration.mjs` utilise Core/BFF, deux instances et PostgreSQL
réels dans un projet Docker aléatoire : installation, DDL indépendante, comptes
séparés, isolation, CRUD, conflits, rollback/audit, idempotence concurrente,
révocation avec écriture admise bloquée, timeout, panne de connexion, arrêt/reprise
et perte de réponse guest après commit. Les injections de panne SQL restent dans
le fixture isolé ; aucune porte de test dans l’application.

`tests/data-restart.mjs` vérifie le témoin Contacts après recréation des conteneurs
sur le volume isolé conservé. `pnpm sdk:test` construit et type un consommateur
Contacts hors workspace à partir des archives SDK locales. La mesure HTTP locale
inclut QuickJS et SQL ; vingt échantillons ne constituent pas un benchmark produit.

Les résultats effectifs et les anomalies de mise en place sont consignés dans
le [journal de vérification](DEV_PLATFORM_FIRST_PROOFS.md). Aucun test navigateur
Contacts, fournisseur externe, base existante, déploiement ou production n’est
revendiqué. Le premier parcours est une API fonctionnelle, pas une UI déclarative
achevée ni la validation de toutes les phases Platform First.
