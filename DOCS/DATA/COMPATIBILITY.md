# Matrice universelle de compatibilité

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : spécification machine proposée `draft-1`, non branchée au runtime.
Le [catalogue](compatibility.draft.json) et son [schéma JSON Schema 2020-12](compatibility.schema.json)
sont des artefacts documentaires. Aucun moteur ODP n’est qualifié par cet audit.

## Sémantique obligatoire

| État          | Définition                                                           |
| ------------- | -------------------------------------------------------------------- |
| `Native`      | Fonction directement disponible avec les garanties requises          |
| `Translated`  | Traduction avec garanties équivalentes justifiées                    |
| `Emulated`    | Reproduction indirecte avec limites explicites et acceptation ciblée |
| `Unsupported` | Indisponibilité établie dans ce profil exact                         |
| `Unknown`     | Compatibilité non vérifiée ou preuve/configuration insuffisante      |

La maturité est orthogonale : `experimental`, `candidate`, `qualified` sont des
labels proposés, pas des niveaux de compatibilité. Expérimental ne signifie ni
compatible ni interdit par nature : la politique administrateur peut le refuser.
Une indisponibilité de connexion n’est pas une compatibilité `Unsupported`.

## Clé d’évaluation et contenu

Une cellule est déterminée par capacité + moteur + version exacte observée +
empreinte de configuration pertinente + adaptateur/version + révision ODP/matrice.
Chaque cellule précise état, maturité, conditions, garanties, limitations,
références de preuve et `emulationId` si nécessaire. Les conditions doivent être
converties en prédicats vérifiables par le futur évaluateur ; une condition en texte
non évaluée n’est jamais réputée satisfaite. Une preuve lie version/configuration,
commande ou spécification primaire et date ; aucune preuve historique hors contexte
n’est transposée automatiquement.

Les champs textuels du draft servent à définir le contenu attendu ; le langage
fermé des conditions/garanties et les schémas de chaque capacité restent à spécifier
au jalon PF2. Tant que ce langage n’est pas disponible, aucun consommateur ne doit
interpréter un texte libre comme une autorisation de compatibilité.

## Couverture de l’inventaire initial

Le catalogue machine énumère CRUD, DDL, les treize types ODP, transactions et
isolation, relations/jointures, index/contraintes, agrégations/recherche, tris et
pagination, chemins/structures documentaires, TTL/nettoyage, migrations et opérations
atomiques. Chaque ID renvoie à la sémantique [ODP](ODP.md). La couverture par défaut
signifie que chaque capacité inventoriée a un résultat déterministe sur chaque profil,
**pas** que chaque résultat est disponible ou déjà testé.

Les six profils initiaux (PostgreSQL, MariaDB, MySQL, SQLite, MongoDB, Redis) sont
`unverified`, sans version/adaptateur qualifié, avec `cells: []`. Par contrat,
**toute cellule absente vaut `Unknown`**. Cela décrit un produit cartésien complet
sans fabriquer des centaines de justifications répétitives. Les adaptateurs SQL
existants ne justifient pas de déclarer les futurs contrats ODP compatibles.

## Algorithme du futur évaluateur

1. Charger une révision validée et vérifier intégrité, schéma et unicité des IDs.
2. Rechercher un profil qualifié correspondant exactement au moteur/version,
   configuration et adaptateur observés. Profil absent/non qualifié → `Unknown`.
3. Rechercher la capacité ; capacité/cellule absente → `Unknown`.
4. Évaluer toutes les conditions. Condition invérifiable → `Unknown` ; condition
   invalide → profil non applicable, pas de réutilisation d’une autre base.
5. Vérifier les garanties obligatoires. `Unknown`/`Unsupported` ne satisfont jamais
   un besoin obligatoire. `Native`/`Translated` exigent une preuve applicable.
6. `Emulated` exige règle versionnée + garanties satisfaites + limites acceptées
   par le module pour cette capacité + choix administrateur approuvé + plan ODS.
7. Besoin facultatif non satisfait : désactiver seulement l’option déclarée et
   expliquer sa limite. Besoin obligatoire non satisfait : refuser activation/plan.

Le futur registre interne et les outils SDK consulteront la même révision et
le même évaluateur, avec une vue publique expurgée. Un simple `has() === true`
ne remplace pas l’examen des garanties.

## Validation automatique requise

Le schéma ferme objets/états, interdit un profil non qualifié avec des cellules
positives et exige preuve/garanties pour les états compatibles, `emulationId` et
limites pour `Emulated`. Des invariants sémantiques supplémentaires sont nécessaires :
IDs de capacités/profils uniques, cellule référencée connue et unique par profil,
preuves applicables, cohérence des garanties et de la configuration, détection des
références d’émulation absentes et des états périmés. Une validation JSON Schema
ne remplace pas ces invariants ni les tests moteurs.

Corpus prévu : version inconnue, option moteur changée, droits insuffisants,
précision décimale, NULL/absent, collation, snapshot/pagination, TTL logique,
transactions read-only, DDL partiel, upsert conflictuel, concurrence et arrêt.
La recette doit produire une révision de matrice avec preuve par cellule, pas un
« tous compatibles » déduit du nom du moteur. Toute évolution sémantique renouvelle
la révision et invalide les plans concernés.

## Émulations et garanties

JSONB documentaire ≠ compatibilité MongoDB intégrale ; table SQL clé-valeur ≠
toutes les commandes Redis ; tâche de nettoyage ≠ expiration visible immédiate.
Ces trois pistes restent R&D, sans cellule positive ici. Les transformations SQL
existantes sont un mécanisme à évaluer, pas une preuve d’équivalence universelle.
Aucune transaction distribuée atomique n’est annoncée. Voir [ODE](ODE.md) et [ODS](ODS.md).

## Réserves de la revue critique et non-équivalences

Les 85 clés constituent un **inventaire initial**, pas une spécification exhaustive
des sémantiques ni de leurs combinaisons. La même capacité peut changer selon les
types, la collation, le volume, la topologie, l’isolation ou les opérations voisines.
Les cellules doivent aussi être liées à `protocol`; une révision du fichier ne
remplace pas l’identification du contrat ODP. Le catalogue reste entièrement inconnu.

| Domaine                  | Ce qui ne se généralise pas automatiquement                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transactions             | Ordre atomique, rollback, durabilité et isolation sont des garanties distinctes. Redis ne rollback pas les erreurs d’exécution ; une connexion unique ne suffit pas |
| MongoDB                  | La disponibilité des transactions dépend notamment de la topologie et des read/write concerns ; « moteur MongoDB » seul ne qualifie rien                            |
| JSON/document            | JSONB ne conserve pas ordre ou doublons des clés ; BSON/types étendus et comparaison de documents nécessitent un codec et une sémantique explicites                 |
| Relations et contraintes | FK/unicité/cascades inter-connexions ne deviennent pas atomiques par jointure applicative ; l’unicité avec null/absent doit être précisée                           |
| SQLite                   | Les FK dépendent aussi de la compilation et de l’activation par connexion ; le nom/version ne suffit pas                                                            |
| TTL                      | Nettoyage physique, invisibilité logique et ordre avec écritures concurrentes sont distincts ; aucun délai exact sans mécanisme attesté                             |
| Recherche/tri            | Collations, tokenisation, classement, Unicode et snapshots paginés ne sont pas équivalents entre moteurs                                                            |

Ces limites sont fondées sur les documentations primaires :
[transactions Redis](https://redis.io/docs/latest/develop/using-commands/transactions/),
[transactions MongoDB](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/),
[read concern MongoDB](https://www.mongodb.com/docs/manual/reference/read-concern/),
[JSON PostgreSQL 18](https://www.postgresql.org/docs/18/datatype-json.html),
[FK SQLite](https://www.sqlite.org/foreignkeys.html).
Ce sont des contre-exemples de généralisation, pas des cellules qualifiées d’adaptateur.

Le schéma documentaire exige désormais aussi une preuve pour `Unsupported`,
conformément à sa définition « indisponibilité établie ». Les bornes de preuve,
prédicats et garanties restent insuffisantes pour une consommation runtime : les
chaînes libres ne constituent pas une politique exécutable. Une preuve technique
vérifie la sémantique ; un test de conformité du futur adaptateur reste nécessaire
avant activation. Aucun état positif n’est ajouté pendant cette revue.
