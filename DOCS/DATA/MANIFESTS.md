# Manifestes — déclaration et résolution

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : proposition de contrats `draft-1`, non implémentée. Les manifestes plugins
API 1 actuels restent inchangés ; aucune conversion automatique n’est livrée.

## Deux familles et des autorités distinctes

**ODP Manifest** : fourni/versionné par le développeur et distribué dans le paquet.
Déclare les besoins et opérations possibles, ne contient aucun secret, hôte ou
chemin physique inutilement imposé. **ODE Manifest** : produit/persisté par Orkobi,
protégé, décrit les affectations administrées. Le module ne le modifie jamais.
Le manifeste résolu complet est interne ; ODA n’en reçoit qu’une vue logique.

Proposition : un point d’entrée signé `module.json` référence des fichiers fermés
spécialisés (`resources`, `queries`, `migrations`, `ui`) par chemin relatif borné et
digest. Rejeter traversées, doublons, symlinks hors paquet et références réseau.
Le digest canonique du paquet couvre tous les fichiers ; la granularité reste à
valider. Un seul fichier est permis pour un petit module. Les déclarations sont
résolues/validées entièrement avant installation, sans téléchargement implicite.

## ODP Manifest : champs requis et optionnels

| Champ                                  | Règle proposée                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `schemaVersion`, `moduleId`, `version` | Révision du format, identité namespacée stable, version propre au module        |
| `compatibility`                        | Plages Core/SDK/ODP explicites ; sélection exacte au chargement                 |
| `resources[]`                          | Identifiant unique, scope, profil, structure/version et types universels        |
| `operations[]`, `permissions[]`        | Association ressource/opération → clé de permission ; pas d’accord implicite    |
| `queries[]`                            | Identité, AST, paramètres typés et bornés, opérations/ressources déclarées      |
| `requirements[]`                       | Capacité, obligatoire/facultative, garanties et émulation acceptée par capacité |
| `dependencies[]`                       | Module/version, caractère requis/optionnel et contrats inter-modules            |
| `migrations[]`                         | Ordre, identifiant, checksum, versions de structure et opérations ODP           |
| `contributions`                        | UI/API/jobs/événements déclarés, selon schémas publics versionnés               |

Scopes proposés : `organization` par défaut, `platform` seulement si besoin explicite
approuvé ; aucun module ne peut déclarer une ressource globale pour contourner
l’isolation. La capacité facultative possède un comportement de repli nommé et sûr.
Un refus d’émulation est explicite par capacité ; aucun `allowAllEmulations` global.

Extrait JSON illustratif (pas un paquet installable) :

```json
{
  "schemaVersion": "draft-1",
  "moduleId": "example.records",
  "version": "0.1.0",
  "compatibility": {
    "core": "RANGE_TO_VALIDATE",
    "sdk": "RANGE_TO_VALIDATE",
    "odp": ["odp/1-draft"]
  },
  "resources": [
    {
      "id": "records",
      "scope": "organization",
      "profile": "relational",
      "structureVersion": 1,
      "fields": {
        "id": { "type": "id", "format": "uuid", "maxLength": 36, "nullable": false },
        "displayName": { "type": "string", "maxLength": 200, "maxBytes": 800, "nullable": false },
        "active": { "type": "boolean", "nullable": false },
        "revision": { "type": "int32", "nullable": false }
      },
      "primaryKey": ["id"]
    }
  ],
  "operations": [
    { "resource": "records", "operation": "read", "permission": "example.records:read" }
  ],
  "permissions": [{ "key": "example.records:read", "description": "Lire les records" }],
  "requirements": [
    {
      "resource": "records",
      "capability": "crud.read",
      "required": true,
      "acceptedStates": ["Native", "Translated"],
      "emulationIds": []
    }
  ],
  "queries": [],
  "dependencies": [],
  "migrations": []
}
```

`RANGE_TO_VALIDATE` est un placeholder volontairement non valide pour installation :
aucune compatibilité de la cible avec une version publiée n’est affirmée.
Le pilote final aura des déclarations de mutation et de migration complètes.

## ODE Manifest : résolution protégée

| Champ                                                       | Sens                                                                         |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `schemaVersion`, `resolutionId`, `revision`                 | Format, identité et génération persistants                                   |
| `moduleId`, `moduleDigest`, `resourceId`                    | Déclaration exacte à laquelle la résolution est liée                         |
| `scope`, `organizationId` si nécessaire                     | Périmètre unique, fixé par le Core                                           |
| `connectionId`, `engine`, `engineVersion`                   | Référence interne et caractéristiques observées                              |
| `adapterId`, `adapterVersion`, `configurationDigest`        | Adaptateur et configuration technique qualifiée expurgée                     |
| `physicalDestination`                                       | Namespace/table/collection/clé administrés, jamais modifiables par le module |
| `capabilities[]`, `matrixRevision`, `emulationPlans[]`      | États/garanties/preuves utilisés pour le choix                               |
| `structureVersion`, `migrationState`, `migrationHistoryRef` | État réellement validé, pas simplement demandé                               |
| `approvedBy`, `approvedAt`, `declarationDigest`             | Autorité de revue, date et déclaration approuvée                             |

Aucun mot de passe/token dans ce manifeste : références de secrets seulement dans
le registre protégé des connexions. Intégrité : écriture Core uniquement, transaction,
contrôle de révision, audit et permissions d’administration distinctes. La signature
locale éventuelle du manifeste résolu est une option R&D, pas une protection livrée.

## Cycle de résolution et mise à jour

Analyser → comparer les permissions/capacités → proposer des connexions compatibles →
revue administrateur → verrou/revalidation de révisions → persister résolution →
migrer → vérifier → activer explicitement. Les nouveaux droits d’une mise à jour
restent refusés jusqu’à accord ; nettoyer les anciens accords dormants.
Aucune nouvelle affectation n’est choisie à l’exécution après panne.

Changement de scope/connexion : procédure de transfert dédiée, copie vérifiée,
barrière d’écriture et basculement explicite ; ne pas éditer simplement l’ID dans
un manifeste. Voir [connexions](CONNECTIONS.md) et [migrations](MIGRATIONS.md).

## Invariants supplémentaires à spécifier avant implémentation

Toute opération runtime est déclarée et associée à une permission ; une ressource
sans opération accordée n’est pas accessible. Les migrations peuvent demander
`createResource`/`alterResource`/index via des accords séparés, sans ajouter ces
verbes aux permissions runtime courantes. Les schémas finaux distingueront déclaration
d’une permission, demande d’accord d’installation et permission effective de l’acteur.
Le modèle `operations` illustré ne définit pas encore les droits de champs : ce
point reste ouvert en D19, sans considérer les champs non spécifiés comme librement
interrogeables.

`moduleDigest`/`declarationDigest` dans la résolution désignent la déclaration dont
la compatibilité de structure est approuvée ; une mise à jour de code n’implique pas
un transfert physique. L’exécution lie toujours le digest courant réellement approuvé.
Une nouvelle résolution candidate ne remplace pas la résolution active avant
migrations et vérification. La transition est contrôlée par révision atomique du
registre ; une résolution `applying` est inexécutable par un module.

Le scope global `platform` ne vaut pas permission inter-organisation. Les conflits
de dépendances, cycles d’installation et versions incompatibles doivent être refusés
ou traités par une unité d’installation explicitement définie : aucune récursion
d’activation/migration sans fin n’est admise. La politique de cycles de modules
reste à trancher en D16.
