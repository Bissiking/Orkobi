# Migrations indépendantes et transition de l’existant

> État DEV : un sous-ensemble `odp/1` existe désormais pour Contacts/PostgreSQL ;
> voir le [guide d’implémentation](../DEV_PLATFORM_FIRST.md). Les statuts
> `draft-1` ci-dessous concernent la cible complète, pas l’absence de ce pilote.

Statut : stratégie cible `draft-1`, non implémentée. Aucune migration actuelle
n’est changée, déplacée hors du runner ou exécutée par cette mission.

## Responsabilités et contrat proposé

Les migrations techniques appartiennent au Core, les migrations métier aux modules.
Le module déclare des opérations ODP versionnées ; ODG orchestre et résout,
ODS autorise le contexte migration, ODE traduit/exécute sur la destination fixée.
Le compte HTTP n’acquiert jamais de privilège DDL pour simplifier cette chaîne.

Chaque migration : module/version/digest, ID ordonné immuable, checksum canonique,
ressource/périmètre, version de structure source/cible, préconditions/capacités,
opérations, risques et stratégie de vérification/reprise/restauration. Une fois
appliqué, son texte/checksum ne change jamais. Toute correction est une nouvelle
migration ; les migrations natives historiques restent intactes par moteur.

Journal durable par module/ressource/connexion/périmètre : checksum, révisions,
acteur interne, début/fin, état, progression bornée et référence de sauvegarde.
États proposés : `planned`, `approved`, `applying`, `verifying`, `applied`, `failed`,
`repair_required`. ODE enregistre les effets connus, pas de secrets ou données.

## Orchestration et échecs

1. Sauvegarder et vérifier une restauration sur environnement isolé adapté.
2. Préflight : droits migration, capacités, versions, volumes et dépendances.
3. Obtenir un verrou interprocessus par périmètre affecté et vérifier à nouveau
   structure/affectation/politique ; suspendre les accès incompatibles.
4. Journaliser l’entrée en exécution durable, appliquer selon garantie réelle.
5. Vérifier structure, contraintes, compteurs, relations et intégrité des données.
6. Marquer appliqué et augmenter la révision de structure ; invalider les plans.
   Activation explicite seulement après vérification.

PostgreSQL : conserver le lot transactionnel et le verrou existants quand adaptés.
MySQL/MariaDB : DDL sans rollback global garanti ; `applying` partiel bloque la
readiness concernée et exige réparation explicite. Aucun effacement de journal,
aucune reprise aveugle après effets partiels. Distinguer idempotence d’une étape,
reprise vérifiée et restauration de sauvegarde. Le Core technique peut rester
administrable quand une ressource future est suspendue ; la granularité de readiness
cible doit être éprouvée sans masquer un historique global actuel incompatible.

## Adoption des migrations intégrées

Aujourd’hui `lib/database/src/migrations.ts` inclut les structures démo et métier ;
`0011_business` existe aussi dans le catalogue natif MySQL/MariaDB.
Le validateur compare ordre et checksum du lot global. **Retirer ces entrées
casserait la validation des installations existantes.**

Stratégie proposée :

- Figer les historiques antérieurs avec leurs checksums et leur exécuteur de
  compatibilité. Ne pas simplement retirer les imports/migrations du runner.
- Introduire ultérieurement un registre de propriété séparé et un mode de bootstrap
  technique pour installations neuves. Définir les deux chemins avant extraction.
- Sur instance existante, contrôler moteur/historique/structures/contraintes, puis
  enregistrer une adoption de baseline métier dans un nouveau journal, sans rejouer
  le SQL et sans falsifier le journal historique. Relier ancienne migration, module,
  ressource et checksum ; l’adoption est auditée et vérifiable.
- Gérer `0011_business` comme baseline partagée par neuf modules : registre de
  propriétaires et références, pas neuf copies de la même migration ni attribution
  exclusive à Contacts. Les nouvelles migrations appartiennent au module concerné.
- Contacts peut d’abord adopter les lignes `crm/contacts` dans le stockage existant,
  via une affectation explicite. Toute copie/extraction ultérieure préserve IDs,
  organisations, permissions, références, révisions, audit et clés d’idempotence.
- Tester installation neuve technique, installation historique, module absent,
  migration interrompue et collision de version sur les trois moteurs existants.

La baseline, le mécanisme de runner double et la compatibilité des FK/partages
sont des propositions techniques à valider avant code. Aucun schéma de compatibilité
qui recréerait du métier obligatoire sur une installation Core neuve n’est accepté.

## Transfert de moteur ou de connexion

Procédure explicite : préflight des garanties cible → sauvegarde restaurable →
verrou et suspension des écritures → copie typée sans perte → validation par
comptages/empreintes/relations/valeurs extrêmes → revue → basculement atomique de
l’affectation avec sa révision → réouverture et surveillance.
Conserver la source en lecture seule jusqu’à acceptation. Un retour arrière n’est
possible qu’en tenant compte des nouvelles écritures ; pas de promesse de downgrade.
Sans mécanisme de delta éprouvé, privilégier une fenêtre de maintenance explicite.

Une référence inter-module n’est pas automatiquement une FK portable ; inventaire
et remappage font partie du transfert. Audit/idempotence nécessitant atomicité sont
colocalisés pour le pilote ou font l’objet d’un protocole démontré, pas de double
écriture non atomique présentée comme équivalente.

Désactivation : accès et jobs suspendus, données/historique conservés. Désinstallation :
retrait du code et des accords selon politique, données conservées par défaut.
Suppression définitive : décision distincte autorisée, dépendances inventoriées,
sauvegarde et trace ; aucune suppression cascade implicite.

## Admission des accès selon l’état de migration

Une résolution persistée avant migration n’est pas une ressource utilisable : le
runtime refuse tant que structure vérifiée, état `applied` et activation/droits
ne sont pas tous satisfaits. `failed`/`repair_required` bloquent le périmètre concerné.
Le journal distingue les intentions durables et les effets DDL effectivement connus ;
sa stratégie de commit dépend du moteur et ne promet pas un même rollback partout.

La preuve d’adoption vérifie les FK et dépendances vers les structures techniques
et les enregistrements partagés. Une nouvelle base métier n’hérite pas des identités,
FK, compteurs, audits ou clés d’opération de la base Core par le seul manifeste.
Les migrations de structure inter-organisation doivent inventorier tous les périmètres
qui partagent la table physique : un verrou par organisation ne protège pas un DDL
sur une structure partagée. Déclarer groupe d’affectations/structure physique et
suspendre tous ses writers concernés avant le changement.

Une migration déclarée par un module ne s’exécute pas avec un compte arbitraire du
module. ODS vérifie acteur d’administration, consentement et effet structurel limité
aux ressources approuvées ; le service de migration technique conserve l’accès DDL.
