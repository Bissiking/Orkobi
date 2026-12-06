# Revue critique de Platform First — 3 décembre 2026

## Avis de revue

**La cible n’est pas prête à servir de spécification d’implémentation exhaustive.**
La séparation Core/SDK/modules et les cinq responsabilités constituent une direction
cohérente, mais elles ne résolvent pas le protocole de transaction, la révocation
concurrente, les effets internes d’émulation ni l’expressivité du runtime/UI.
Les traiter comme de simples détails d’implémentation ferait porter les risques
les plus importants aux dernières phases du projet.

Cette revue relève **six risques de niveau élevé** et neuf autres constats.
Aucune vulnérabilité critique exploitable n’est démontrée par un test d’intrusion.
Les niveaux classent le risque architectural ou documentaire, pas des CVE ni une
preuve de compromission du code actuel. Les corrections documentaires avérées sont
appliquées ; les arbitrages restent explicitement soumis à l’initiateur.

## Méthode et limites

Relecture des directives, contrats DATA, sécurité, modules, SDK, design, roadmap,
guides opérationnels et briefs Impeccable cachés dans `apps/web/.impeccable/surfaces`.
Vérification ciblée du broker QuickJS, des transactions/verrous, des dépendances de
workspaces et de l’historique Git. Les limites inter-moteurs ont été confrontées
aux sources primaires citées dans [COMPATIBILITY](../../../DATA/COMPATIBILITY.md).
Pas de développement, benchmark, SQL réel, navigateur applicatif ni test d’intrusion.
Les constats avant correction sont conservés ci-dessous pour rendre les changements
évaluables. Le [bilan initial](REVIEW_PLATFORM_FIRST.md) reste une preuve de la
première passe, avec ses chiffres d’alors, et ne doit pas être lu comme une validation
critique de l’architecture.

## Risques élevés

### CF01 — Risque d’amorçage circulaire du contrôle d’accès

**Sévérité : élevée.** Impact : si la lecture des politiques/affectations passe
par ODG/ODS, qui doit lire ces mêmes politiques/affectations pour autoriser l’appel,
le Core peut rester incapable de démarrer ou créer une exception de sécurité improvisée.

**Preuve :** ODG exige identité, manifeste, politique, affectation et matrice avant
exécution ; les premiers contrats ne distinguaient pas ce chemin technique du
chemin public de module. Le schéma montrait aussi un aller-retour ODS ↔ interpréteur
sans exprimer qui orchestre, ce qui pouvait induire une dépendance runtime cyclique.

**Correction :** [ARCHITECTURE](../../../PLATFORM/ARCHITECTURE.md) définit un contrat ODP pur, ODG
orchestrateur, ODS décidant sans rappeler ODG, snapshots fournis au planner,
ODE sans re-routage et dépôts techniques internes pour l’amorçage. Le schéma est
remplacé par des étapes de contrôle acycliques. Aucune exception n’est ouverte
aux modules officiels. **État : incohérence documentaire corrigée ; preuve Core vide
encore requise en S2/PF6.** Il ne s’agissait pas d’un cycle d’imports déjà démontré
entre des composants ODA/ODG/ODS qui n’existent pas encore.

### CF02 — « Colocaliser l’audit » ne définit pas encore une architecture atomique

**Sévérité : élevée.** Impact : un module peut avoir ses données commités sans audit
ou idempotence cohérents si ces écritures passent sur une autre destination.

**Preuve :** les contrats imposent simultanément séparation des données métier,
audit Core et conservation de l’atomicité, mais ne définissent pas le journal
transactionnel de destination ni la projection d’audit dans le Core.
`BusinessService` (source retirée, historique Git), l.353–376, écrit résultat et
audit sur la transaction interne actuelle ; `business-migration` (source retirée, historique Git),
l.6–30, lie plusieurs structures aux identités/organisations Core. Déplacer simplement
la ressource ne conserve pas ces références ou cette atomicité.

**Options D05 :** pilote dans un même domaine SQL ; journal/audit transactionnel de
destination avec projection ultérieure explicitement qualifiée ; ou coordination
distribuée réellement démontrée. La seconde option ne doit pas présenter une vue
centrale temporairement en retard comme un commit atomique sur deux bases.
**Préférence proposée : même domaine SQL pour le pilote. État : décision bloquante,
non résolue par un ajout de documentation.**

### CF03 — Révocation à l’admission et révocation jusqu’au commit sont confondues

**Sévérité : élevée.** Impact : promettre qu’aucune mutation ne commitera après une
révocation alors qu’une opération distante a déjà passé le contrôle expose à une
garantie de sécurité fausse.

**Preuve :** les contrats associent génération courante et « barrière » sans définir
leur relation au commit du moteur distant. Une lecture de révision juste avant
exécution laisse encore une course. Le verrou actuel de [platform.ts](../../../../lib/database/src/platform.ts),
l.314–317, ne se transfère pas automatiquement à une autre connexion/base.

**Correction :** ODS et sécurité distinguent les deux sémantiques et ne promettent
plus de frontière de commit sans mécanisme attesté. **D06 à trancher :** laisser
finir les opérations déjà admises, ou attendre/fencer leurs commits avec coût,
concurrence et panne explicitement testés. **État : ambiguïté explicitée, choix ouvert.**

### CF04 — Le runtime actuel ne prouve pas le futur lot transactionnel

**Sévérité : élevée.** Impact : adapter le métier au guest sans modèle transactionnel
peut perdre révisions, idempotence ou atomicité ; conserver une transaction ouverte
pendant une exécution guest peut épuiser les pools/verrous.

**Preuve :** le broker [plugins/manager.ts](../../../../apps/core/src/plugins/manager.ts),
l.302–309, ouvre une transaction par RPC ; [sandbox-worker.ts](../../../../apps/core/src/plugins/sandbox-worker.ts),
l.57–70, expose des opérations synchrones via JSON. Le port métier actuel est plus
riche et asynchrone. Les contrats interdisaient à juste titre la transaction SQL
autour de la sandbox, sans démontrer comment réaliser des règles lecture/calcul/écriture
sur un snapshot cohérent.

**Correction de séquence :** preuve S1 dès PF2 avant socle complet, D03/D05 explicites.
Tester plan borné, révision, erreur/arrêt, audit et idempotence sur la même transaction.
Une série de RPC n’est pas un lot atomique. **État : faisabilité non démontrée ; ne pas
masquer l’échec par BusinessPort privilégié.**

### CF05 — Des effets non vus par ODS ou des droits techniques trop larges

**Sévérité : élevée.** Impact : une traduction, cascade ou structure auxiliaire peut
ajouter une lecture/écriture non examinée, ou rendre une opération légitime impossible
si elle exige des droits utilisateur génériques sur l’audit et les compteurs.

**Preuve :** ODS promettait contrôle de chaque effet, ODE traduisait ensuite sans
contrat précis sur les effets introduits. « Pas de super-droit interne » ne définit
pas à lui seul comment une insertion peut écrire son journal d’audit. Les permissions
de migration et de champs n’ont pas encore de schéma complet ; la portée d’un verrou
par organisation est insuffisante pour du DDL sur une table partagée.

**Correction :** aucune traduction native ne rajoute d’effet sémantique après ODS ;
triggers/cascades inventoriés ; migration bloquant tous les writers de la structure
partagée ; effets auxiliaires fermés, jamais accès libre d’un module à l’audit/DDL.
**D17/D19 :** décider droits logiques/effets attestés et granularité des champs.
**État : contraintes corrigées ; modèle d’autorisation détaillé encore bloquant.**

### CF09 — Coût et disponibilité sous-estimés par les seuls quotas de résultat

**Sévérité : élevée.** Impact : petits résultats, matrices en RAM et requêtes déclaratives
peuvent néanmoins provoquer scans complets, expansion de plans, attente de verrous,
explosion des pools et déni de service entre organisations.

**Preuve actuelle :** chaque RPC prend `lockAdministration()` ([manager](../../../../apps/core/src/plugins/manager.ts),
l.302–309 ; [platform](../../../../lib/database/src/platform.ts), l.314–317). Les bornes de
100 RPC et les limites de worker sont visibles dans [sandbox](../../../../apps/core/src/plugins/sandbox.ts),
l.36–79 ; elles ne sont pas un budget global d’instance ni une preuve de débit.
Les limites V8 ne démontrent pas à elles seules la consommation totale de WASM.

**Corrections :** budgets d’analyse/planification/scans/bytes/temps total, essais bornés,
pools et workers bornés globalement, équité, séparation plan paramétré/autorisation.
**D21 :** budget et stratégie de verrou/cache à mesurer avant optimisation. Pas de
remplacement du verrou global sans preuve de la propriété protégée. **État : risque
réel de conception ; aucune régression de performance mesurée dans cette revue.**

## Constats complémentaires

### CF06 — Périmètre d’idempotence incomplet

**Sévérité : moyenne, potentiel de confidentialité élevé selon l’implémentation.**
La clé proposée ne précisait pas l’acteur alors que le résultat persisté pouvait
être restitué. Une même clé choisie par deux acteurs ne doit pas partager une réponse
personnelle. **Correction avérée :** acteur/périmètre/module/ressource/opération inclus,
autorisation courante à chaque rejeu, rétention explicitée dans ODP/ODS. Le code
actuel inclut déjà l’utilisateur dans les opérations métier ; le risque porte sur
le contrat futur, pas une fuite démontrée du code existant.

### CF07 — Le catalogue machine n’est pas encore un évaluateur de compatibilité

**Sévérité : moyenne.** La matrice ne contenait pas d’identifiant ODP explicite ;
le schéma acceptait `Unsupported` sans preuve, contrairement à sa définition.
Les conditions/garanties sont encore des chaînes libres ; les clés ne définissent
pas toutes les sémantiques ni leurs interactions. **Corrections :** champ `protocol`,
preuve obligatoire pour `Unsupported`, qualification d’« inventaire initial ».
Les 85 × 6 résultats restent `Unknown` ; aucune cellule positive créée.
**D07/D22 restent ouverts.** Ne pas présenter « JSON valide » comme « compatibilité
runtime prouvée ». Les tests du schéma incluent ces contre-exemples.

### CF08 — Types universels et exemples ne sont pas entièrement cohérents

**Sévérité : moyenne.** ODA filtrait `active` sans que le manifeste exemple déclare
ce champ ; `displayName` n’avait pas la borne en octets exigée par ODP. **Corrections
appliquées** au manifeste illustratif ; le mode lecture seule est également clarifié
pour ne pas sembler interdire toutes les mutations. Le codec récursif int64/date/binaire dans les
documents, les doublons JSON, les règles null/absent et les résultats d’agrégations
restent à spécifier. Sans codec, `document` JSON n’est pas un type documentaire
universel sans perte. **D02/D22 bloquent les opérateurs concernés.**

### CF10 — La preuve verticale arrivait trop tard dans la roadmap

**Sévérité : moyenne à forte pour le coût du projet.** PF8 arrivait après protocole,
tous les socles, trois moteurs, migrations, runtime et renderer. PF2 exigeait la
sémantique des 85 capacités avant la première preuve. Ce séquencement risque de
faire évoluer simultanément trop de contrats sans retour métier.

**Correction soumise à D23 :** S1 transaction/runtime, S2 amorçage/révocation et S3
UI/paquet dès PF2 ; noyau limité ; première tranche PostgreSQL PF4a/PF5a, branche
MariaDB/MySQL PF4b/PF5b exigée avant PF9. PF8 reste extraction complète/historique,
pas première découverte de la faisabilité. Aucun moteur historique n’est abandonné.
Les critères d’arrêt prévoient un arbitrage si les essais invalident le contrat.
Le report de qualification des nouvelles capacités ne reporte pas les recettes
de non-régression SQL imposées par AGENTS à chaque modification des dépôts existants.

### CF11 — Cycles de packages absents, cycles de services et modules à cadrer

**Sévérité : moyenne.** Graphe des 17 manifests enfants, dépendances locales
`dependencies`/`devDependencies`/`peerDependencies` : **aucun cycle déclaré** trouvé.
Cette vérification ne prouve ni l’absence de cycles d’imports source ni celle de
réentrance des services. Le trajet Jobs → JobRegistry → PluginManager → port Jobs
résolu via ModuleRef est visible dans [jobs/service](../../../../apps/core/src/jobs/service.ts),
l.18/38, [registry](../../../../apps/core/src/jobs/registry.ts), l.1/13,
[plugins/manager](../../../../apps/core/src/plugins/manager.ts), l.19–20 et 343+.
Ce n’est pas, seul, une preuve de deadlock ou de vulnérabilité.

**Correction :** DAG cible documenté ; **D16** doit choisir la politique de cycles
entre modules, contrats optionnels et unités d’activation. Les dépendances de
version ne doivent pas déclencher des migrations/activations récursives sans fin.

### CF12 — D’anciennes consignes pouvaient encore interférer

**Sévérité : moyenne.** Deux briefs cachés parlaient encore de modules seulement
futurs et interdisaient l’actualisation de leurs références pour leur ancienne
mission. Le guide infrastructure formulait la transactionnalité des migrations
sans nommer son scope PostgreSQL ; JOB_ENGINE conservait un interdit absolu de
cache de droits face au nouveau projet de snapshots validés ; UI_SDK montrait du
TSX sans distinguer consommation hôte et frontend tiers déclaratif.

**Corrections :** bandeaux après les frontmatters des briefs (preuves conservées),
portée PostgreSQL explicite, cache actuel séparé de l’étude de snapshots, exemples
UI réservés à l’hôte/SDK approuvé. RELEASE_CHECKLIST distingue workspace courant et
futurs modules versionnés séparément. AGENTS précise les imports privés d’autres
packages et les contraintes de revue sans auto-installation.

### CF13 — Principaux et états de manifeste/migration insuffisamment distingués

**Sévérité : moyenne.** L’intersection générale avec appartenance d’organisation
ne peut pas servir indistinctement à l’amorçage plateforme, aux migrations et aux
jobs. Une résolution persistée ne doit pas être admise alors que sa migration est
`applying`. Un changement de digest ne doit ni déplacer des données ni réutiliser
une approbation sans vérification.

**Corrections :** acteurs/périmètres distingués, résultat `applied` vérifié et activation
requis, résolution candidate vs active, checksums/historique conservés. **D18/D19**
restent à préciser ; pas de compte service ou d’administrateur implicite.

### CF14 — UI déclarative et « toute interface » ne sont pas synonymes

**Sévérité : moyenne.** Des primitives React et un schéma de listes ne prouvent pas
qu’un module indépendant peut exprimer ses règles interactives, références, erreurs
et actions sans changement spécifique du renderer. Le support arbitraire reviendrait
à définir un langage frontend ou un autre isolement, au-delà d’un simple manifeste.

**Correction :** preuve S3 avancée, limites explicites dans UI_SDK ; **D20** propose
une surface initiale Contacts, puis extension de primitives versionnées. Aucun bundle
arbitraire n’est proposé comme solution de secours. L’objectif produit demeure,
mais sa généralité n’est pas démontrée.

### CF15 — Sidecar obsolète et vues de préparation trompeuses

**Sévérité : faible.** Le sidecar daté du 29 octobre décrivait encore création
d’organisation future et ancien texte de design, avec des rampes absentes des tokens.
Il pouvait réintroduire des directives obsolètes lors de travaux UI ultérieurs.

**Correction réalisée sans mise à jour d’Impeccable :** schéma 2 conservé,
28 métadonnées de couleurs liées au frontmatter, rampes non observées retirées,
huit aperçus statiques conservés avec libellés sans promesse de fonctionnalité,
`type="button"` explicite et narrative issue du DESIGN courant. Les breakpoints
et mouvements sont confrontés aux CSS existants ; aucune couleur/palette ou code
applicatif n’a changé. DESIGN.md est préservé octet par octet durant cette revue.
Aucun rendu navigateur nouveau n’est revendiqué. La version installée de l’outil
reste 4.2.0 ; aucun installateur ou commande de mise à jour n’est exécuté.

## Ce qui ne doit pas être généralisé SQL/NoSQL

| Fonction                | Limite concrète                                                                                                            | Conséquence pour Orkobi                                                             |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Transaction             | Redis MULTI/EXEC n’a pas de rollback d’erreur d’exécution ; MongoDB dépend de la topologie et des concerns                 | Garanties séparées, pas équivalence par nom ni connexion unique                     |
| Intégrité relationnelle | FK, unicité et cascades ne traversent pas arbitrairement des connexions ; configuration SQLite à vérifier par connexion    | Refus ou contrat de cohérence distinct, pas simple jointure applicative             |
| Document                | JSONB ne conserve pas tous les attributs d’un texte JSON/BSON ; nombres/dates/binaires ont des représentations différentes | Codec et domaine de valeurs explicites, pas « MongoDB sur SQL » générique           |
| TTL                     | Nettoyage différé ne garantit pas invisibilité immédiate ou suppression à une heure précise                                | Garanties logiques/physiques séparées et coûts inclus dans le plan                  |
| Recherche/tri           | Collations, tokenisation, classement et pagination sous écritures concurrentes varient                                     | Contrats par capacité et configuration ; résultats approchés seulement si autorisés |
| DDL et transfert        | Rollback DDL et basculement sans interruption ne sont pas universels                                                       | Journaux, verrou global de structure, réparation/restauration explicites            |

Références primaires et détails : [COMPATIBILITY](../../../DATA/COMPATIBILITY.md).
Aucune de ces limites ne justifie d’abandonner Multi-SQL ; elles justifient un
noyau portable restreint et des capacités optionnelles correctement qualifiées.

## Arbitrages soumis à l’initiateur

Le registre [DECISIONS](../../../DECISIONS.md) conserve D01–D15 et ajoute D16–D23 avec options,
préférences proposées et preuves requises. Priorité :

1. D03/D05 : même domaine SQL pour le pilote ou coordination distante démontrée ?
2. D06 : révocation à l’admission ou garantie jusqu’au commit des opérations en cours ?
3. D17/D19 : droits logiques/effets auxiliaires attestés, et granularité des champs ?
4. D22/D23 : noyau Contacts et essais précoces, ou socle universel avant pilote ?

Les choix d’acteur (D18), de cycles (D16), d’UI (D20), de budgets (D21), de nommage
Contacts (D01), de codecs (D02) et de schémas/manifestes/confiance restent visibles.
Aucun choix juridique, commercial, de licence ou de version majeure n’est pris.

## Origine des problèmes de vérification

Le [diagnostic détaillé](DIAGNOSTIC_OUTILLAGE.md) sépare trois causes : installation
automatique pnpm + DNS confiné, installation de dépendances incomplète (`tsc` absent),
et bump partiel **commité** dans `4433d02`. Les quatre images locales divergent aussi,
pas seulement les 17 manifests. Hors sandbox, DNS fonctionne et le registre répond
HTTP 200 via curl ; aucun correctif de réseau/CA/dépendance/version n’a été appliqué.

## Vérifications de cette revue

| Contrôle exécuté                    | Résultat et portée                                                                                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Versions, Git et diagnostic réseau  | `matheo`, HEAD inchangé ; échec de version directement reproduit, comparaison DNS sandbox/hors sandbox et HTTPS curl 200 ; aucun correctif                                     |
| Graphe des 17 manifests enfants     | Aucun cycle dans les dépendances locales déclarées ; pas une preuve d’absence de cycles d’imports/réentrance                                                                   |
| JSON DATA et cohérence des exemples | Deux blocs parsés ; projections/filtres ODA déclarés dans le manifeste, bornes de chaîne vérifiées                                                                             |
| Matrice/schema                      | Catalogue valide ; 85 capacités × six profils = 510 `Unknown` ; 12 cas négatifs attendus refusés, trois fixtures synthétiques acceptées, aucune compatibilité moteur qualifiée |
| Sidecar                             | SchémaVersion 2, 28 métadonnées de couleurs reliées au frontmatter, huit aperçus ; pas de script/URL JavaScript, boutons typés, mouvement réduit ; DESIGN.md conservé          |
| Liens/ancres locaux                 | 542 liens locaux vérifiés, aucune cible ou ancre manquante ; liens externes hors compteur                                                                                      |
| Intégrité                           | Douze archives intègres face à HEAD ; onze rapports historiques et le bilan initial identiques à l’état de début de passe                                                      |
| Protection du périmètre             | 288 fichiers non documentaires de l’état initial conservés par SHA-256 ; seules les spécifications JSON et le sidecar autorisé font exception aux Markdown                     |
| Formatage ciblé                     | Réussi sur les 27 fichiers de cette seconde passe avec Prettier en cache ; aucun outil installé                                                                                |
| `git diff --check`                  | Réussi, aucune erreur sur le diff suivi                                                                                                                                        |

Recettes temporaires exécutées :
`python3 /private/tmp/orkobi-critical-verify.py`,
`python3 /private/tmp/orkobi-critical-validate-docs.py`,
`node /private/tmp/orkobi-critical-matrix.cjs`.
La première compare les SHA-256 à l’état initial de cette seconde passe ; la seconde
contrôle fichiers/ancres et archives ; la troisième vérifie schéma et contre-exemples.
Les scripts et logs temporaires ne sont pas ajoutés au dépôt.

`pnpm check`/`pnpm typecheck` n’ont pas été relancés avec leur installation automatique
connue. Le premier reste bloqué par l’assertion reproduite directement ; le second
ne peut pas commencer sans compilateur. Aucune dépendance n’est installée pour
« faire passer » cette revue. Pas de SQL, de benchmark, de navigateur applicatif ni
de production validé par ces contrôles documentaires.

Cette passe utilise les skills `security-best-practices` et `impeccable` ; elle reste
strictement documentaire, avec l’exception explicitement autorisée du sidecar.
Les scripts de vérification résident en `/private/tmp`, aucun outil n’est ajouté au
dépôt. Le formatage emploie le Prettier 3.6.2 déjà disponible en cache, sans installation
(le projet déclare toujours 3.9.10). La validation de matrice utilise une vue Draft-07
équivalente pour Ajv 6 en cache ; pas de qualification moteur ni de validateur natif
2020-12 revendiqué. Les références Internet citées ont été consultées ; les autres
liens externes n’ont pas tous été testés.

## Bilan du diff propre à cette seconde passe

25 fichiers modifiés et 2 rapports créés depuis le début de
cette seconde passe, soit 27 fichiers. Le diff cumulé inclut aussi la première
refonte non commitée ; il ne faut pas attribuer tout ce diff à cette revue.

| Statut  | Fichier                                                                                                                    |
| ------- | -------------------------------------------------------------------------------------------------------------------------- |
| Modifié | [.impeccable/design.json](../../../../.impeccable/design.json)                                                             |
| Modifié | [AGENTS.md](../../../../AGENTS.md)                                                                                         |
| Modifié | [CHANGELOG.md](../../../../CHANGELOG.md)                                                                                   |
| Modifié | [DOCS/ARCHITECTURE.md](../../../PLATFORM/ARCHITECTURE.md)                                                                  |
| Modifié | [DOCS/DATA/COMPATIBILITY.md](../../../DATA/COMPATIBILITY.md)                                                               |
| Modifié | [DOCS/DATA/CONNECTIONS.md](../../../DATA/CONNECTIONS.md)                                                                   |
| Modifié | [DOCS/DATA/MANIFESTS.md](../../../DATA/MANIFESTS.md)                                                                       |
| Modifié | [DOCS/DATA/MIGRATIONS.md](../../../DATA/MIGRATIONS.md)                                                                     |
| Modifié | [DOCS/DATA/ODE.md](../../../DATA/ODE.md)                                                                                   |
| Modifié | [DOCS/DATA/ODG.md](../../../DATA/ODG.md)                                                                                   |
| Modifié | [DOCS/DATA/ODP.md](../../../DATA/ODP.md)                                                                                   |
| Modifié | [DOCS/DATA/ODS.md](../../../DATA/ODS.md)                                                                                   |
| Modifié | [DOCS/DATA/compatibility.draft.json](../../../DATA/compatibility.draft.json)                                               |
| Modifié | [DOCS/DATA/compatibility.schema.json](../../../DATA/compatibility.schema.json)                                             |
| Modifié | [DOCS/DECISIONS.md](../../../DECISIONS.md)                                                                                 |
| Modifié | [DOCS/INFRASTRUCTURE.md](../../../GUIDES/INFRASTRUCTURE.md)                                                                |
| Modifié | [DOCS/JOB_ENGINE.md](../../../GUIDES/JOB_ENGINE.md)                                                                        |
| Modifié | [DOCS/README.md](../../../README.md)                                                                                       |
| Modifié | [DOCS/RELEASE_CHECKLIST.md](../../../GUIDES/RELEASE_CHECKLIST.md)                                                          |
| Modifié | [DOCS/ROADMAP.md](../../../ROADMAP.md)                                                                                     |
| Modifié | [DOCS/SECURITY.md](../../../PLATFORM/SECURITY.md)                                                                          |
| Modifié | [DOCS/UI_SDK.md](../../../GUIDES/UI_SDK.md)                                                                                |
| Modifié | [ROADMAP_UX.md](../../../../ROADMAP_UX.md)                                                                                 |
| Modifié | [apps/web/.impeccable/surfaces/apps-web-src-app-tsx.md](../../../../apps/web/.impeccable/surfaces/apps-web-src-app-tsx.md) |
| Modifié | [apps/web/.impeccable/surfaces/phase-one.md](../../../../apps/web/.impeccable/surfaces/phase-one.md)                       |
| Créé    | [DOCS/CRITIQUE_PLATFORM_FIRST.md](CRITIQUE_PLATFORM_FIRST.md)                                                              |
| Créé    | [DOCS/DIAGNOSTIC_OUTILLAGE.md](DIAGNOSTIC_OUTILLAGE.md)                                                                    |

Les archives initiales, onze rapports historiques et le bilan de première passe
restent inchangés durant cette seconde revue. Les fichiers source, SQL, manifests
applicatifs, lockfile, Compose et configurations d’exécution sont comparés à l’état
de début de cette passe. Aucun commit/changement de branche/tag/push ou publication.
