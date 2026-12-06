# ODA — Orkobi Data Adapter

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : contrat public cible non implémenté, proposition `draft-1`.
ODA désigne l’interface du SDK, distincte d’un adaptateur natif interne à ODE.

## Responsabilité et contrat

Construire des demandes [ODP](ODP.md), déclarer ressources/profils/types/migrations,
référencer des requêtes paramétrées, consulter des capacités expurgées et recevoir
des résultats/erreurs standardisés. Un builder typé et la représentation JSON
partagent une même sémantique pour SDK, Low-Code et No-Code.
ODA n’ouvre aucune connexion ; ne connaît aucun secret, hôte, pool, schéma ou
chemin physique ; n’accepte pas de SQL/MongoDB/Redis natif.
La validation SDK améliore l’expérience ; elle ne remplace jamais ODG/ODS.

Entrée : requête structurée ou identifiant de requête prédéfinie avec paramètres
typés, bornes de résultat/durée et clé d’idempotence si pertinente.
Sortie : enveloppe ODP validée et résultat borné. Aucun objet hôte, driver ou
transaction Node ne traverse le pont. Le SDK expose un contexte descriptif en
lecture seule ; l’identité réellement utilisée vient du Core.

## Surface proposée à spécifier en TypeScript après le protocole

| Service logique    | Comportement                                                                    |
| ------------------ | ------------------------------------------------------------------------------- |
| `resources`        | Déclarations logiques validables, sans création physique directe                |
| `queries`          | Construction de l’AST fermé et invocation de requêtes prédéfinies               |
| `data.execute`     | Envoi d’une demande ODP ; pas de décision de destination                        |
| `data.transaction` | Unité bornée sur une connexion, si capacités et permissions satisfaites         |
| `capabilities`     | Résolution effective autorisée, garanties et limites, sans information physique |
| `migrations`       | Déclarations immuables examinées à l’installation, pas DDL courant              |

Ces noms sont indicatifs ; aucun nouvel export n’est créé durant cette mission.
Les besoins obligatoires/facultatifs et émulations admises appartiennent au
[manifeste](MANIFESTS.md). Un échec de capacité ne sélectionne pas une autre base.
Les curseurs sont opaques et liés à requête, organisation, ressource et affectation.

## Exemple de demande JSON proposée

```json
{
  "protocol": "odp/1-draft",
  "requestId": "req-example",
  "resource": "records",
  "operation": "read",
  "query": {
    "select": ["id", "displayName", "revision"],
    "filter": { "eq": [{ "field": "active" }, { "param": "active" }] },
    "sort": [{ "field": "id", "direction": "asc", "nulls": "last" }],
    "page": { "limit": 50 }
  },
  "parameters": { "active": { "type": "boolean", "value": true } }
}
```

Aucun `organizationId` ou `moduleId` transmis ici ne sert d’autorité ; ces champs
sont absents du contrat public proposé. Une requête prédéfinie ne peut pas recevoir
de fragments de langage en paramètres. Les champs sélectionnés et filtrés sont
validés contre le manifeste et les droits, même s’ils ne sont pas retournés.

## Acceptation

Tests de conformité builder/JSON, erreurs de type avant envoi et côté serveur,
compatibilité sans pilote dans le SDK, consommation hors dépôt, refus d’identité
injectée, requêtes positives/négatives identiques depuis module et outils déclaratifs.
