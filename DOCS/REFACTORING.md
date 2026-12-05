# Découplage progressif — stratégie de transition

> Complément DEV du 3 décembre : le [noyau Contacts](DEV_PLATFORM_FIRST.md)
> décrit le sous-ensemble implémenté et ses limites ; les cibles générales et
> constats antérieurs ci-dessous ne valent pas comme statut de ce nouveau noyau.

Statut : proposition de mise en œuvre `draft-1`, non exécutée. Le code et les
données existants sont préservés. Voir [audit et écarts](AUDIT_PLATFORM_FIRST.md).

## Ordre et protection du patrimoine

Caractériser les parcours → définir ports/ODP → construire une tranche publique
bornée → adopter les structures sans réécriture → déplacer l’exécution et les
contributions derrière ces ports → prouver Core vide → extraire Contacts → étendre.
Les [jalons](ROADMAP.md) fixent les dépendances. Pas de suppression des neuf modules,
de migration appliquée ou de route existante pour rendre un test artificiellement vert.

| Couplage réel                                       | Transition proposée                                                           | Condition avant retrait du chemin historique                                   |
| --------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Dépendances Core `module-business`/`module-demo`    | Registre de paquets administrés, interface SDK commune                        | Build/démarrage Core sans package métier et fonctionnalités legacy préservées  |
| `officialModules` et `JobRegistry` compilés         | Déclarations/lifecycle/jobs par contrat public                                | Activation, dépendances, arrêt et révocation testés                            |
| `BusinessService` et `BusinessPort` privilégié      | Cas métier dans module ; ports ODA/SDK communs                                | Atomicité, règles, performances et quotas démontrés dans runtime isolé         |
| Union fermée `BusinessModuleKey` dans contrats/SDK  | Identifiants/logiques génériques + schémas de module                          | Aucun import métier dans contrats techniques, erreurs publiques stables        |
| `PlatformTransaction.business()` et dépôts partagés | Ressources logiques, affectations explicites et historique adopté             | Relations, droits et idempotence conservés, pas de double écriture fragile     |
| `0011_business` et démo dans catalogue global       | Baselines historiques figées, registre de propriété, bootstrap neuf technique | Installations neuves/existantes testées sur les trois moteurs                  |
| Regex/branches `business` au BFF                    | Registre API validé et borné                                                  | CSRF, filtres d’en-têtes, autorisation et anciennes URL conservés              |
| Imports/règles et routes métier dans web            | Contributions de module + renderer SDK UI                                     | Nouveau module sans recompilation spécifique hôte ; rendu/permissions vérifiés |
| Capability Registry `available/limited`             | Vue existante + matrice sémantique versionnée                                 | Aucun `limited` assimilé à une garantie universelle                            |

## Tranche Contacts sans refonte totale préalable

La première tranche couvre types nécessaires aux contacts, lecture/mutation bornée,
révisions/idempotence, permissions, migration simple et contributions de formulaire/liste.
Les autres modules restent sur leurs chemins historiques, clairement identifiés.
Un registre d’adoption empêche que le même identifiant/ressource soit actif dans
deux chemins concurrents. Le mapping CRM/Contacts et les accords sont validés
explicitement ; il n’accorde aucun droit plus large à l’occasion du renommage.

Contacts est aujourd’hui `crm/contacts`. Inventorier ses références, notamment les
références d’autres modules, avant extraction. Préserver IDs, organisation, données,
révisions, auteur, audit et idempotence ; décider du contrat de référence publique.
Un stockage initial sur la même connexion peut préserver les garanties transactionnelles.
Séparer le dépôt n’impose pas de déplacer immédiatement les données physiques.
L’affectation documente cette adoption ; toute copie ultérieure est un transfert explicite.

## Atomicité et runtime : deux risques bloquants

Les opérations métier actuelles utilisent une transaction interne et un port asynchrone
riche ; les plugins ont un port synchrone limité et chaque RPC passe par le broker.
Déplacer simplement le code métier dans QuickJS ne garantit pas la même atomicité.
Proposition privilégiée pour le pilote : lot/plan déclaratif borné exécuté dans une
transaction ODE sur une connexion, avec audit et idempotence colocalisés. La forme
exacte doit être éprouvée ; aucune extension `BusinessPort` hôte brut au guest.
Les temps de verrou et les quotas doivent être mesurés. Un runtime alternatif reste
R&D seulement si le pont actuel ne satisfait pas les contrats avec garanties équivalentes.

La [stratégie de migrations](DATA/MIGRATIONS.md) préserve les journaux antérieurs.
Un bootstrap neuf sans métier et un validateur compatible avec l’historique sont
nécessaires ; l’import du catalogue complet ne doit pas recréer le couplage pour
les nouvelles installations. Le partage de `0011_business` exige une propriété
partagée de baseline, jamais sa duplication par module.

## Dépôts et livraison

Étudier un dépôt Contacts propre avec manifeste/version/tests/docs/CI et artefacts SDK
consommables hors monorepo. Maintenir les dépendances internes actuelles jusqu’à
une transition vérifiée, puis retirer uniquement les dépendances devenues inutiles
avec demande de développement. Aucun dépôt distant, package public, changement de
branche, tag ou publication n’est créé par la présente mission.

## Repli et validation

Un retour applicatif conserve le stockage compatible et les journaux. Dès qu’une
migration/transformation change les données, le repli dépend d’une restauration ou
d’une migration nouvelle vérifiée ; pas de downgrade implicite. Préparer fenêtres
de maintenance et critères de basculement/retrait. Conserver l’ancien chemin en
lecture seule si nécessaire, sans deux writers concurrents sur des règles différentes.

Matrice d’acceptation : Core neuf sans modules ; instance historique avant/après
adoption ; Contacts externe seul ; deux organisations ; plusieurs connexions du
même moteur ; mise à jour nouveaux droits ; arrêt/redémarrage ; panne SQL/Store ;
DDL partiel ; rollback réel/restauration ; références d’autres modules ; UI profonde
ordinateur/mobile. Recettes existantes et exigences supplémentaires dans [AGENTS](../AGENTS.md).
