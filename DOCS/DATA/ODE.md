# ODE — Orkobi Data Engine

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : moteur cible non implémenté, proposition `draft-1`.

## Port interne et exécution

Entrée : plan ODP validé et autorisé, affectation persistante exacte, révisions,
contexte scellé par le Core, limite de temps/ressources, signal d’arrêt et mode
courant/migration. Sortie : valeurs ODP typées, compteurs, erreurs normalisées,
statistiques techniques expurgées. Aucun objet natif n’est retourné au module.

ODE possède pools, adaptateurs, traduction native, exécution, transactions,
structures, migrations techniques et remontée des capacités. Il reste ignorant
des règles métier. Il refuse un plan absent, périmé ou non lié à l’affectation
validée. Il ne choisit pas une connexion de secours ni une ressource équivalente.

## Contrat d’adaptateur proposé

| Opération interne  | Garantie requise                                                                |
| ------------------ | ------------------------------------------------------------------------------- |
| `probe`            | Version/configuration/capacités observées, sans secret dans la sortie publique  |
| `validatePlan`     | Toutes les opérations et bornes supportées, pas de traduction partielle         |
| `execute`          | Commandes liées/paramétrées, identifiants issus du registre, résultat normalisé |
| `transaction`      | Isolation/read-only/commit/rollback attestés, une connexion                     |
| `migrate`          | DDL séparé du compte HTTP, verrou et journal, échec explicite                   |
| `cancel` / `close` | Annulation selon capacité, nettoyage et fermeture des pools                     |

Le pool est indexé par connexion et génération de secret ; rotation et révocation
retirent l’ancienne génération en respectant les opérations en cours selon la
politique d’arrêt. Borne de taille et file d’attente, échéance, acquisition et
libération vérifiables. Un timeout n’est pas une preuve de rollback serveur.
Une annulation inconnue après émission d’une mutation produit une issue incertaine.

## Capacités et multi-moteur

Réutiliser les mécanismes SQL présents après tests de conformité, sans renommer
`compileMySql` en traducteur universel : il traite un catalogue privé de SQL.
PostgreSQL/MariaDB/MySQL sont des bases de transition ; SQLite/MongoDB et Redis
en tant que stockage de ressources sont à étudier. Redis cache existant ne vaut
pas adaptateur ODE. Pas de moteur fictif disponible si un fournisseur est absent.
La [matrice](COMPATIBILITY.md) combine contrat d’adaptateur, probes et preuves.

## Limites d’intégrité

Aucune transaction distribuée annoncée. Un ensemble sur plusieurs connexions
est refusé si atomicité exigée. Les coordinations ultérieures devront exposer
leur cohérence et compensations, avec tests ; les garanties existantes d’audit
atomique et idempotence ne doivent pas être dégradées pour faciliter l’extraction.
MySQL/MariaDB : un état `applying` DDL reste bloquant jusqu’à réparation explicite,
jamais effacé automatiquement. Un échec d’un adaptateur ne sélectionne pas un autre.

## Acceptation

Conformité par version/configuration, précision round-trip, contraintes, read-only,
verrous interprocessus, upsert concurrent, rollback réel lorsque possible,
annulation/timeout, rotation du secret et saturation des pools. Aucun secret ou
texte natif dans erreurs/audits/labels. Voir [migrations](MIGRATIONS.md).

## Domaine transactionnel et effets natifs

« Même connexion » n’implique pas que l’ensemble des opérations soit rollbackable
ou couvert par le même domaine atomique. Topologie/partitionnement, isolation,
durabilité, erreurs d’exécution et contraintes de session font partie de la preuve.
Les opérations DDL sont distinctes des transactions de données ; un plan ne peut
les mélanger sous une promesse générique de rollback.

Toute optimisation sémantique a lieu avant la décision ODS finale. La compilation
native conserve exactement ressources, périmètres et effets du plan approuvé.
Déclencheurs/cascades/actions serveur non inventoriés rendent cette propriété
invérifiable et ne doivent pas être introduits implicitement par un adaptateur.
La dérive de schéma/privileges/configuration doit invalider la qualification,
pas seulement les mises à jour de version du moteur.

Les pools sont bornés par connexion **et** globalement par instance. Une connexion
par organisation peut créer une explosion de pools ; l’affectation logique ne
crée pas obligatoirement un pool immédiatement. Prévoir ouverture à la demande,
éviction sûre, budget de workers, file d’attente bornée et équité entre organisations.
Aucun seuil ou débit produit n’est annoncé sans mesure concurrente.
