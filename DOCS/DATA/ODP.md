# ODP — Orkobi Data Protocol

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : **spécification cible de travail non implémentée**, proposition `draft-1`.
Le marqueur d’exemple `odp/1-draft` n’est pas un numéro d’API publié. Un schéma
JSON normatif complet et un corpus de conformité sont requis au jalon PF2.

## Spécification, interprétation et transformations

ODP définit langage, sémantique, types, structures et erreurs ; il ne possède ni
connexion ni moteur. L’interpréteur interne valide/normalise l’AST, résout les
capacités et construit un plan. Les règles versionnées de transformation décrivent
préconditions, opérations dérivées, garanties, limitations et coûts. ODE traduit
le plan autorisé en commandes natives et normalise les résultats.
ODP reste indépendant de SQL, MongoDB et Redis. Pas de fragments natifs, scripts,
expressions JavaScript ou noms de tables physiques dans les demandes de module.

## Enveloppe proposée

| Champ                | Sens et validation                                                      |
| -------------------- | ----------------------------------------------------------------------- |
| `protocol`           | Version exacte négociée ; majeure inconnue refusée                      |
| `requestId`          | Corrélation opaque, bornée, sans autorité ni secret                     |
| `resource`           | Identifiant logique déclaré par le module lié au canal                  |
| `operation`          | Enumération fermée ci-dessous                                           |
| `query` ou `queryId` | AST fermé ou requête prédéfinie déclarée ; exclusifs                    |
| `parameters`         | Map de valeurs typées conformes aux paramètres déclarés                 |
| `idempotencyKey`     | Requise pour les mutations selon le contrat d’opération                 |
| `expectedRevision`   | Condition de concurrence explicite sur une mutation                     |
| `limits`             | Bornes demandées, réduites par le Core, jamais augmentées par le module |

Objets fermés, champs inconnus rejetés, limites de profondeur/taille/nombre
obligatoires, références cycliques interdites. Pas de valeurs non JSON (`NaN`,
`Infinity`, `undefined`). Identité utilisateur/module/organisation et destination
ne sont pas des champs d’autorité de cette enveloppe. JSON est un transport,
une chaîne ne remplace pas un type déclaré.

## Types universels proposés

Chaque déclaration précise `nullable` (défaut false), bornes, valeur par défaut
constante éventuelle et règles de validation. Champ absent signifie omission ;
`null` signifie valeur nulle explicite autorisée. Une mise à jour partielle ne
transforme pas un champ absent en `null`. Conversion implicite avec perte interdite.

| Type       | Représentation JSON canonique                   | Contraintes et garanties                                                                      |
| ---------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `boolean`  | `true` / `false`                                | Aucune conversion depuis texte/nombre                                                         |
| `int32`    | Entier JSON                                     | −2147483648 à 2147483647                                                                      |
| `int64`    | Chaîne décimale signée canonique                | −9223372036854775808 à 9223372036854775807 ; pas de passage par Number                        |
| `decimal`  | Chaîne décimale sans exposant                   | `precision` 1..38, `scale` 0..precision ; refus de troncature/arrondi implicite               |
| `float64`  | Nombre JSON fini                                | Approximation IEEE 754 explicite ; pas adapté aux montants exacts                             |
| `string`   | Chaîne Unicode valide                           | `maxLength` obligatoire en points de code et borne UTF-8 ; comparaison/collation explicites   |
| `id`       | Chaîne opaque                                   | Format et taille déclarés ; `uuid` optionnel ; aucune autorité par sa seule valeur            |
| `date`     | `YYYY-MM-DD`                                    | Date grégorienne valide, année 0001..9999 ; sans fuseau                                       |
| `time`     | `HH:mm:ss.ffffff`                               | Heure civile, sans fuseau, précision 0..6 ; pas d’instant implicite                           |
| `instant`  | ISO UTC `YYYY-MM-DDTHH:mm:ss.ffffffZ`           | Précision 0..6, UTC ; offset normalisé sans perte, seconde intercalaire refusée dans ce draft |
| `binary`   | Objet `{ "encoding": "base64", "data": "..." }` | Base64 canonique, `maxBytes` obligatoire après décodage ; jamais logué                        |
| `document` | Objet JSON                                      | Schéma fermé par défaut, profondeur/taille bornées ; ni prototype ni code                     |
| `array`    | Tableau JSON homogène                           | Type d’élément, cardinalité maximale et nullabilité des éléments explicites                   |

Une valeur typée de transport suit `{ "type": "int64", "value": "9007199254740993" }`.
Précision, taille et fuseau sont validés à l’entrée et à la sortie, avec tests
round-trip. Un adaptateur incapable de garantir ces bornes doit annoncer la limite
et refuser la ressource incompatible. Les choix 38 chiffres / microsecondes sont
proposés pour un noyau commun ; ils ne promettent pas ces capacités sur tous les moteurs.

## Opérations et structures

| Famille             | Opérations proposées                                                          |
| ------------------- | ----------------------------------------------------------------------------- |
| Lecture             | `read`, `count`, `aggregate`, `search`                                        |
| Mutation            | `insert`, `update`, `delete`, `upsert`, `compareAndSet`, `increment`          |
| Transaction         | `transaction` avec lot borné et même connexion/organisation                   |
| Structure/migration | `createResource`, `alterResource`, `createIndex`, `dropIndex`, `dropResource` |
| Inspection          | `capabilities` sur la vue autorisée                                           |

Les opérations structurelles ne sont admises que dans le contexte migration.
Une ressource définit champs, identifiant, contraintes, index, relations, profil et
version de structure. Une relation nomme ressource/champs logiques et cardinalité ;
les règles de suppression sont explicites, sans cascade inter-module implicite.
Index : champs ordonnés, unicité, collation, conditions et algorithme déclarés si
requis. Une relation vers une autre connexion n’implique ni FK native ni jointure.

Filtres : AST composé de `and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`,
`in`, `isNull`, `exists`, `contains` et opérateurs documentaires déclarés.
Comparaisons typées ; `eq(null)` est refusé au profit de `isNull` ; champ absent
reste distinct de null pour un document. Les chemins sont des segments validés,
pas du texte de langage natif. Aucun accès à un champ non déclaré/autorisé.

Tri : champ, direction, placement des nulls et collation identifiables ; un
identifiant unique complète l’ordre pour stabiliser la pagination. Une collation
non qualifiée est refusée plutôt qu’approximée. Pagination par curseur opaque
liée au tri/filtre/affectation ; offset seulement si déclaré. Une lecture paginée
n’est pas un snapshot sans garantie spécifique de la matrice.

Agrégations : groupements explicites, `count`, `sum`, `min`, `max`, `avg`, résultats
typés et bornés. Débordement entier/décimal signalé. Jointures nomment relations,
projections et cardinalités bornées ; aucun produit cartésien implicite.
Recherche textuelle et documentaire exigent des capacités distinctes : aucune
équivalence implicite d’analyse linguistique, d’ordre ou de classement.

## Transactions, idempotence et cohérence

Le module demande isolation et garanties, jamais un handle de driver. ODG vérifie
une seule connexion et les capacités réelles. Toute demande multi-connexion est
refusée avant effet dans le périmètre initial. Le Core impose le mode lecture seule
et l’échéance déclarés ; toute mutation dans un lot lecture seule est refusée.
Les mutations possèdent une clé d’idempotence liée à l’acteur effectif, au module,
à l’organisation/périmètre, à la ressource et à l’opération, ainsi qu’à l’empreinte
canonique de la demande et de ses paramètres. Un acteur de tâche est lié à son
identité d’exécution contrôlée, jamais à une clé globale fournie par le guest. Même clé/autre empreinte : conflit.
Même clé/même demande : restituer l’issue persistée si elle est connue ; aucune
réexécution automatique si l’issue est indéterminée.

L’empreinte inclut version de protocole et requête normalisée, jamais un secret.
Révisions optimistes et contraintes uniques sont des garanties distinctes. Un
upsert ne remplace jamais la cible par une autre ligne au nom unique identique.

## Réponses, erreurs et négociation

Succès proposé : `{ "ok": true, "requestId": "req-example", "value": { "rows": [],
"nextCursor": null }, "meta": { "protocol": "odp/1-draft", "warnings": [] } }`.
Erreur : `{ "ok": false, "requestId": "req-example", "error": { "code":
"permission_denied", "messageKey": "data.permissionDenied", "retryable": false } }`.
Pas de SQL natif, hôte, identité privée, token ou contenu de données dans l’erreur.

Codes proposés : `invalid_request`, `unsupported_protocol`, `type_mismatch`,
`permission_denied`, `resource_unavailable`, `capability_unsatisfied`,
`emulation_denied`, `binding_missing`, `binding_conflict`, `connection_unavailable`,
`revision_conflict`, `idempotency_conflict`, `quota_exceeded`, `deadline_exceeded`,
`cancelled`, `migration_required`, `outcome_unknown`, `internal_error`.
Les détails et la répétabilité sont filtrés selon le contexte ; `outcome_unknown`
n’autorise pas à répéter une mutation. Une ressource non visible ne doit pas être
énumérable via des différences d’erreur.

Le module annonce les versions acceptées ; le Core choisit une version commune
exacte et qualifiée. Une modification sémantique exige une nouvelle révision,
un corpus et une stratégie de compatibilité ; aucun fallback de majeure implicite.

## Émulations à étudier

Document sur PostgreSQL JSONB, clé-valeur sur table SQL et TTL par date+nettoyage
sont des pistes R&D. Chaque règle documente limite de taille, sémantique null/absent,
index, cohérence, transaction, coûts et opération interne autorisée. Un TTL logique
filtre les expirés dès la lecture et toutes les mutations pertinentes ; le nettoyage
différé seul n’est pas un TTL équivalent. Aucune de ces pistes n’est qualifiée ici.
Voir [matrice](COMPATIBILITY.md) et [ODS](ODS.md).

## Points de sémantique bloquant une généralisation

Une connexion unique est nécessaire dans le périmètre initial, mais ne suffit pas
à garantir rollback, isolation, durabilité ou atomicité de toutes les opérations.
Le plan doit rester dans un domaine transactionnel qualifié (topologie, configuration,
partitionnement et opérations comprises). Une API nommée « transaction » n’établit
pas une équivalence avec une transaction SQL. Voir [COMPATIBILITY](COMPATIBILITY.md).

Le rejeu idempotent contrôle les droits actuels avant toute restitution de résultat.
La clé est non transférable entre acteurs/organisations ; révision de droit et
politique de rétention des résultats sont explicites. Une révocation ne doit pas
laisser un résultat personnel accessible via le cache d’idempotence. Une empreinte
ne remplace ni l’autorisation ni le journal transactionnel.

La représentation récursive des types étendus dans `document`/`array` n’est pas
encore fixée : JSON seul ne distingue pas un int64 d’une chaîne ou une date métier
d’un texte. Le corpus doit définir des codecs typés sans collision avec les clés
utilisateur, et refuser les doublons de clés avant normalisation/canonicalisation.
Les champs/chemins ne sont jamais fusionnés comme des objets JavaScript arbitraires ;
les clés de prototype et accès non déclarés sont rejetés ou traités comme données
inertes par un codec attesté. Aucun contrat sérialisé n’autorise une injection de
prototype, fonction ou expression native.

Le noyau PF2 ne prétend pas résoudre tout le catalogue : `contains`, égalité
profonde, `in` avec null/absent, `not`, chemins de tableaux, collation Unicode,
arrondi de `avg`, overflow et portée de l’unicité exigent chacun une sémantique et
des tests. Un opérateur dont la sémantique n’est pas fixée reste hors du noyau
exécutable, même si sa clé existe dans l’inventaire. Voir décision D22.

Les jointures applicatives, FK inter-connexions, cascades, recherche linguistique,
TTL exact et transfert sans interruption ne sont pas des garanties portables
implicites. Un changement de nom ou de moteur ne les rend pas généralisables.
