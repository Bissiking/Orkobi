# Décisions et questions ouvertes

Révision du 3 décembre 2026. L’initiateur tranche les choix stratégiques et
architecturaux. « Proposition » signifie non validé, pas fonctionnalité présente.
Le lancement DEV suivant la revue a validé les orientations du tableau ci-dessous ;
les autres questions restent ouvertes sans bloquer la première tranche autorisée.

## Orientations du lancement DEV — 3 décembre 2026

| Décisions                | Orientation retenue et application initiale                                                                                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D03, D05                 | Lots déclaratifs QuickJS ; données Contacts, réussite et idempotence dans la même transaction PostgreSQL. Échecs/refus journalisés indépendamment après rollback.                               |
| D06                      | Frontière de révocation et cache multi-instance ?                                                                                                                                               | Admission retenue ; génération SQL sous barrière, nouveaux lots refusés après commit de révocation, anciens lots bornés | Optimisation PF4      |
| D17, D19                 | Permissions métier, champs et effets auxiliaires distincts. Normalisation des valeurs par défaut avant contrôle ; aucun accès libre audit/DDL.                                                  |
| D22, D23                 | Développement incrémental : premier parcours Contacts/PostgreSQL maintenant, Multi-SQL/NoSQL/multi-connexion maintenus comme objectifs obligatoires. UI et adoption complètes viennent ensuite. |
| D15                      | Remédiation de l’écart de version actuel ?                                                                                                                                                      | Réalisée avec autorisation DEV : `0.3.0-dev.2` conservé, installation reproductible et 20 manifests cohérents           | Résolu pour le pilote |
| D01 (technique initiale) | `orkobi.contacts` pour le pilote indépendant ; conserver `orkobi.crm`, ses droits, données et URL. Mapping/adoption historiques restent à trancher avant migration.                             |
| D02 (technique initiale) | `odp/1` expérimental fermé : CRUD, chaînes/booléens/int32, révisions et lots bornés. Aucun type universel implicite.                                                                            |

Les choix mineurs et garanties exactes sont documentés dans le
[guide DEV](DEV_PLATFORM_FIRST.md), avec [preuves et limites](DEV_PLATFORM_FIRST_PROOFS.md).
Le namespace est partagé entre formats d’installation, sans réservation d’un
chemin privilégié aux modules officiels. Les mises à jour restent refusées.

## Exigences retenues du brief

Platform First, Core sans métier, même mécanisme public officiel/communautaire,
ODA/ODG/ODP/ODE/ODS logiques, ODS interne à ODG privilégié, refus par défaut,
affectations persistantes sans fallback, Multi-SQL maintenu, Store/Redis/cloud
facultatifs, migrations immuables, Contacts pilote, identité visuelle conservée,
aucune licence/version/publication définitive décidée.

## Questions de la R&D et reste à qualifier

| ID  | Question                                                 | Proposition à évaluer                                                                                                     | Bloque                  |
| --- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| D01 | Identité Contacts et mapping CRM/références/droits ?     | Pilote `orkobi.contacts` retenu ; mapping/adoption de `orkobi.crm` restent à définir, sans changement implicite de droits | Adoption PF1/PF8        |
| D02 | Version finale ODP, schémas et bornes de types ?         | `odp/1` minimal implémenté ; décimaux/int64/temps et schémas publics complets restent à qualifier                         | Généralisation PF2      |
| D03 | Lot transactionnel et modèle des handlers ?              | Orientation retenue : lot déclaratif borné via QuickJS, transaction uniquement pendant son exécution ODE ; S1 prouvé      | Extension PF6           |
| D04 | Adoption baseline et bootstrap neuf ?                    | Historique global figé + journal de propriété/adoption et bootstrap technique distinct                                    | PF5/PF6                 |
| D05 | Atomicité données/audit/idempotence hors base Core ?     | Orientation retenue : même domaine SQL pour Contacts ; aucune double écriture distante présentée comme atomique           | Futurs domaines PF4/PF5 |
| D06 | Frontière de révocation et cache multi-instance ?        | Admission retenue ; génération SQL sous barrière, nouveaux lots refusés après commit de révocation, anciens lots bornés   | Optimisation PF4        |
| D07 | Sémantique machine des conditions/garanties de matrice ? | Schémas fermés par capacité et corpus moteur/version/configuration                                                        | PF2/PF4                 |
| D08 | Paquets/fichiers de manifestes et canonicalisation ?     | Entrée signée + fichiers digestés, mono-fichier accepté pour module simple                                                | PF2/PF7                 |
| D09 | Registres API/UI et maintien des URL ?                   | Namespaces validés et mapping explicite des anciennes routes ; aucune syntaxe finale imposée ici                          | PF2/PF7                 |
| D10 | Profils et priorité de résolution initiale ?             | Organisation+ressource → ressource → module → global, matérialisé après revue                                             | PF4                     |
| D11 | Dépôts et artefacts SDK/module ?                         | Pilote externe, versions propres, tests sur packages publics locaux                                                       | PF6/PF8                 |
| D12 | Nouveaux moteurs/émulations à prioriser ?                | Après SQL/Contacts ; besoins concrets, pas tous les moteurs immédiatement                                                 | PF10                    |
| D13 | Signature locale hors catalogue et confiance ?           | Politique admin explicite avec intégrité/provenance, même revue ODS                                                       | PF7                     |
| D14 | Transactions/relations inter-connexions ?                | Refus initial si atomicité exigée ; coordination/compensations ultérieures explicites                                     | PF2 puis R&D            |
| D15 | Remédiation de l’écart de version actuel ?               | Réalisée avec autorisation DEV : `0.3.0-dev.2` conservé, installation reproductible et 20 manifests cohérents             | Résolu pour le pilote   |

## Gouvernance à discuter

Licence définitive (AGPL v3 privilégiée), politique de licences/modules payants,
financement/dons/sponsors/partenariats/éventuel SaaS, modalités de contribution et
numéro d’une éventuelle refonte majeure. Aucune réponse n’est imposée ici ; voir
[GOVERNANCE](../../../GOVERNANCE.md). La publication d’un registre Internet est une opération
séparée explicitement autorisée.

Une décision future doit consigner date, auteur validant, alternatives, garanties,
critères d’essai, impacts de migration et liens vers contrats affectés. Mettre les
références à jour sans réécrire les preuves historiques.

## Questions complémentaires issues de la revue critique

La revue elle-même ne validait aucun choix. Les orientations D17/D19/D22/D23
ont depuis été retenues pour le pilote par le lancement DEV décrit en tête ; les
options générales des tableaux gardent leur rôle d’inventaire R&D. Voir
[CRITIQUE_PLATFORM_FIRST](CRITIQUE_PLATFORM_FIRST.md) pour le constat daté.

| ID  | Choix à trancher                                        | Options et préférence proposée                                                                                                                                                                                                                   | Preuve/dépendance                                                                |
| --- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| D16 | Cycles de dépendances de modules et de services ?       | Préférer DAG de dépendances d’installation ; cycles métier par contrats optionnels. Tout support d’un groupe cyclique demanderait activation/migrations atomiques coordonnées. Ports de jobs évitant la réentrance                               | Avant contrats de lifecycle PF2/PF6 ; Core vide sans boucle de métadonnées       |
| D17 | Permissions logiques et effets techniques auxiliaires ? | Orientation retenue : droit métier et champs distincts, auxiliaires attestés/fermés/bornés, pas de droit générique audit/DDL                                                                                                                     | Autres traductions PF3                                                           |
| D18 | Principaux plateforme, organisation et tâches ?         | Préférer tâches initiales liées à l’utilisateur initiateur et ses droits actuels ; administrateur plateforme distinct. Identités de service autonomes seulement si contrat explicite. Aucun bypass sous prétexte d’absence de session navigateur | Avant PF3 ; installation initiale, migration, rôle révoqué et tâche sans session |
| D19 | Autorisation de champs dès le premier noyau ?           | Retenue et implémentée pour projection, filtres, mutations et valeurs par défaut ; tri/agrégations non pris en charge                                                                                                                            | Extension PF2/PF3                                                                |
| D20 | Expressivité minimale des interfaces de module ?        | Préférer preuve liste/fiche/formulaire/actions Contacts via renderer ; enrichir seulement par primitives versionnées. Une UI arbitraire exige un autre modèle à discuter, pas l’injection d’un bundle tiers                                      | Preuve S3 avant socle UI complet                                                 |
| D21 | Budgets et partage de plans/cache/verrous ?             | Séparer plan logique paramétré et autorisation d’exécution ; fixer bornes globales/équité par mesures. Réduire le verrou global uniquement avec preuve de la garantie remplacée                                                                  | Dès S1/PF3, avant optimisation et multi-instance                                 |
| D22 | Noyau portable réellement promis ?                      | CRUD/conditions/types utiles à Contacts sur PostgreSQL retenus ; huit capacités qualifiées, autres moteurs et types à qualifier explicitement                                                                                                    | Multi-SQL/NoSQL PF4/PF10                                                         |
| D23 | Séquencement expérimental révisé ?                      | Lancement DEV validé : verticale PostgreSQL fonctionnelle avant généralisation, sans abandonner les autres moteurs ; S3 UI reste ouvert                                                                                                          | Jalons suivants                                                                  |

### Décisions suivantes, sans blocage du pilote PostgreSQL

D04 : adoption CRM et bootstrap Core autonome ; D07 : contrats machine plus larges
et qualification des deux autres SQL ; D10 : profils et affectations par organisation,
plusieurs connexions ; D13 : confiance/signature locale et mises à jour ; D16/D18 :
dépendances inter-modules et identités de tâches ; D20 : renderer UI déclaratif ;
D21 : budgets mesurés et réduction démontrée du verrou global. Aucune de ces cibles
n’est déclarée acquise par la première tranche. La licence, le financement, la
publication et un numéro de version future restent soumis à décision explicite.
