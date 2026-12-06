# Documentation Orkobi

État du **6 décembre 2026** : Core autonome, aucune application livrée.
Les anciens modules métier, la démonstration et le prototype d’application Store
sont retirés. Les paquets applicatifs seront développés ultérieurement.

## Commencer ici

1. [Core : contenu, installation et limites](PLATFORM/CORE.md).
2. [Installation et exploitation](GUIDES/INFRASTRUCTURE.md).
3. [Roadmap actuelle](ROADMAP.md) et [décisions](DECISIONS.md).
4. [Paquets locaux, embarqués et futur Store](PLATFORM/PACKAGES.md) : contrat cible,
   pas une fonction ZIP déjà disponible.
5. [Transition des anciennes bases et sauvegarde](GUIDES/CORE_TRANSITION.md).
6. [Vérifications de cette intervention](CORE_FOUNDATION_PROOFS.md).

## Références actives

| Dossier                              | Contenu                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------ |
| [PLATFORM](PLATFORM/ARCHITECTURE.md) | Architecture, Core, SDK, modules, sécurité, shell et distribution future |
| [DATA](DATA/README.md)               | ODA, ODG, ODS, ODP et ODE ; protocoles et cibles de compatibilité        |
| [GUIDES](GUIDES/INFRASTRUCTURE.md)   | Exploitation, jobs, SDK UI, versions, transition et livraison            |
| Racine DOCS                          | Index, roadmap, décisions, gouvernance et cahier des charges             |
| [ARCHIVE](ARCHIVE/README.md)         | Anciennes phases, audits, preuves datées et historique SQL retiré        |

Un document décrit son état : exécutable aujourd’hui, objectif futur ou archive.
Une ancienne preuve Contacts/CRM/Store ne prouve plus la présence de cette application.
Les contrats ODP génériques et le runtime QuickJS restent dans le socle ; leurs
recettes utilisent des fixtures de test, jamais des applications installées par défaut.

La version produit reste `0.3.0-dev.2`. Les packages privés restants suivent cette
version ; aucune dépendance externe ni Impeccable n’est mis à jour pour ce nettoyage.
Voir aussi les [directives](../AGENTS.md), le [produit](../PRODUCT.md), le
[design](../DESIGN.md), le [changelog](../CHANGELOG.md) et la [gouvernance](GOVERNANCE.md).
