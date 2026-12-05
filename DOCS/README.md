# Documentation Orkobi — Platform First

Révision documentaire du **3 décembre 2026**, branche `matheo`.
**Orkobi propose. L’organisation dispose.**

## Lire et interpréter les documents

1. [Consignes de développement](../AGENTS.md), [produit](../PRODUCT.md) et
   [cahier des charges](Cahier_des_charges.md) : exigences issues du brief.
2. [Audit actuel](AUDIT_PLATFORM_FIRST.md) : constats vérifiés dans les fichiers,
   preuves datées et limites des commandes effectivement exécutées.
3. [Architecture cible](ARCHITECTURE.md), [découplage](REFACTORING.md),
   [roadmap](ROADMAP.md) : travail à réaliser, pas fonctionnalités livrées.
4. [Guide DEV Contacts](DEV_PLATFORM_FIRST.md) et [preuves](DEV_PLATFORM_FIRST_PROOFS.md) :
   noyau réellement implémenté, installation, garanties et limites.
5. [Décisions](DECISIONS.md) : orientations validées pour le pilote et arbitrages R&D restants.

Les documents DATA sont une **spécification cible plus large que le pilote**.
Leur révision `draft-1` ne correspond pas au format exécutable `odp/1` du
[guide DEV](DEV_PLATFORM_FIRST.md). Ce noyau est désormais implémenté ; les
exemples futurs et capacités non qualifiées restent des propositions.
Les règles explicites du brief sont retenues ; les formats et algorithmes nouveaux
restent des propositions identifiées, à éprouver par les jalons. Les guides
historiques ne prévalent pas sur ces exigences pour les développements futurs.
Pour exploiter le code actuel, lire ses guides opérationnels et vérifier les sources.

## Références par responsabilité

| Sujet                                       | Document responsable                                                         |
| ------------------------------------------- | ---------------------------------------------------------------------------- |
| Frontières, flux et responsabilités         | [ARCHITECTURE.md](ARCHITECTURE.md)                                           |
| Socle technique sans métier                 | [CORE.md](CORE.md)                                                           |
| Contrat développeur                         | [SDK.md](SDK.md)                                                             |
| Cycle des modules et pilote Contacts        | [MODULES.md](MODULES.md)                                                     |
| Accès aux données                           | [DATA/README.md](DATA/README.md)                                             |
| Interface SDK / passerelle                  | [ODA](DATA/ODA.md), [ODG](DATA/ODG.md)                                       |
| Protocole, types et transformations         | [ODP](DATA/ODP.md)                                                           |
| Exécution et sécurité                       | [ODE](DATA/ODE.md), [ODS](DATA/ODS.md)                                       |
| Matrice exploitable automatiquement         | [COMPATIBILITY](DATA/COMPATIBILITY.md)                                       |
| Manifestes déclaratifs et résolus           | [MANIFESTS](DATA/MANIFESTS.md)                                               |
| Connexions, affectations et caches          | [CONNECTIONS](DATA/CONNECTIONS.md)                                           |
| Transition des migrations                   | [MIGRATIONS](DATA/MIGRATIONS.md)                                             |
| Isolation et révocation                     | [SECURITY.md](SECURITY.md)                                                   |
| Distribution facultative                    | [STORE.md](STORE.md)                                                         |
| Shell et API extensibles                    | [FRONTEND_BFF.md](FRONTEND_BFF.md)                                           |
| Direction visuelle et UX                    | [DESIGN.md](../DESIGN.md), [ROADMAP_UX.md](../ROADMAP_UX.md)                 |
| Composants existants, CSS natif et licences | [UI_SDK.md](UI_SDK.md)                                                       |
| Jobs existants                              | [JOB_ENGINE.md](JOB_ENGINE.md)                                               |
| Installation et exploitation actuelles      | [INFRASTRUCTURE.md](INFRASTRUCTURE.md)                                       |
| Versions et autorisations de livraison      | [VERSIONING.md](VERSIONING.md), [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) |
| Low-Code, No-Code et automatisation         | [NO_CODE.md](NO_CODE.md)                                                     |
| Gouvernance, licence et financement ouverts | [GOVERNANCE.md](GOVERNANCE.md)                                               |
| Bilan documentaire et contrôles             | [REVIEW_PLATFORM_FIRST.md](REVIEW_PLATFORM_FIRST.md)                         |
| Évolutions datées                           | [CHANGELOG.md](../CHANGELOG.md)                                              |

## Histoire et statut

Les [guides et rapports historiques](HISTORY.md) décrivent des contrats antérieurs
et des preuves de leur époque. Leurs cases cochées ne prouvent ni l’état actuel,
ni la réalisation de la cible. Les [instantanés avant refonte](ARCHIVE/2026-12-03/README.md)
conservent les textes remplacés. Aucune preuve historique n’a été réécrite.

Le lancement DEV suivant l’audit a rétabli les 20 manifests privés à
`0.3.0-dev.2`, installation verrouillée et outils locaux disponibles. L’écart
initial reste décrit dans le diagnostic daté ; ce n’est plus l’état courant.

## Revue critique complémentaire

La [revue critique](CRITIQUE_PLATFORM_FIRST.md) recherche les limites et contradictions
résiduelles au moment de la R&D ; les décisions initiales du lancement DEV sont
consignées dans [DECISIONS](DECISIONS.md).
Le [diagnostic outillage](DIAGNOSTIC_OUTILLAGE.md) établit l’origine de l’écart de
versions et des échecs pnpm avant leur remise en état DEV. Les nouveaux
choix D16–D23 complètent le registre de [décisions](DECISIONS.md).
Le sidecar Impeccable est une vue dérivée du design, pas une source supérieure aux
contrats ni un composant d’exécution des modules.
