# Architecture d’accès aux données

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

**Cible générale `draft-1`, 3 décembre 2026.** Un noyau exécutable `odp/1`
est désormais livré en développement pour module de référence/PostgreSQL :
[guide, limites et correspondance des composants](../ARCHIVE/PLATFORM_FIRST/2026-12-03/DEV_PLATFORM_FIRST.md).
Les cinq noms expriment des responsabilités, pas des services réseau obligatoires.

| Contrat                                             | Autorité documentaire             |
| --------------------------------------------------- | --------------------------------- |
| Interface développeur publique                      | [ODA](ODA.md)                     |
| Validation, contexte, résolution et orchestration   | [ODG](ODG.md)                     |
| Protocole, types, opérations et transformations     | [ODP](ODP.md)                     |
| Exécution et adaptateurs                            | [ODE](ODE.md)                     |
| Analyse statique et autorisation courante           | [ODS](ODS.md)                     |
| Compatibilité versionnée et qualification           | [COMPATIBILITY](COMPATIBILITY.md) |
| Déclarations développeur / résolutions administrées | [MANIFESTS](MANIFESTS.md)         |
| Registres, affectations, connexions et cache        | [CONNECTIONS](CONNECTIONS.md)     |
| Migrations et transition des données                | [MIGRATIONS](MIGRATIONS.md)       |

Module/Low-Code/No-Code → ODA → ODG avec ODS → interprétation et transformation
ODP → contrôle ODS du plan produit → ODE → adaptateur → destination.
ODP est aussi le contrat transversal de cette chaîne. ODS n’est pas un filtre
facultatif et ne se limite pas à l’installation.

Les exemples JSON `draft-1` restent des propositions de contrat. Utiliser uniquement
le format `odp/1` décrit dans le guide DEV pour le pilote exécutable.
Le [catalogue machine](compatibility.draft.json) et son [schéma](compatibility.schema.json)
sont des artefacts documentaires ; aucun composant actuel ne les consomme.
Cette matrice documentaire reste `Unknown`. Une matrice exécutable distincte dans
`@orkobi/sdk-data` qualifie huit capacités du pilote PostgreSQL ; son périmètre et
ses conditions sont explicités dans le guide DEV.
L’[audit](../ARCHIVE/PLATFORM_FIRST/2026-12-03/AUDIT_PLATFORM_FIRST.md) recense les mécanismes réutilisables.
