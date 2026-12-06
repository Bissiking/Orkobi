# Paquets indépendants et installation hors ligne

**Orientation future — 6 décembre 2026.** Le Core est la priorité actuelle.
Aucun lecteur ZIP, dépôt embarqué installable ou Store applicatif n’est livré ici.

## Un format, trois provenances

Le modèle proposé est un Core minimal, puis des fonctionnalités installées à la
demande. Windows Server permet également de choisir des rôles et fonctionnalités
avec une source locale ou un média d’installation ; l’analogie porte sur ce choix,
pas sur une compatibilité de formats. [Référence Microsoft](https://learn.microsoft.com/en-us/windows-server/administration/server-manager/add-remove-roles-features).

| Provenance                                  | Comportement prévu                                                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Dépôt embarqué dans le média d’installation | Ensemble facultatif de paquets signés, versions et dépendances épinglées ; présence sur le média sans installation automatique |
| Fichier local compressé                     | Import d’un paquet via l’administration ou un outil opérateur, sans téléchargement implicite                                   |
| Futur Store                                 | Acquisition des mêmes paquets avec catalogue, recherche et versions ; aucune dépendance d’exécution au Store                   |

« Embarqué » signifie disponible dans le média, pas compilé dans le Core, activé
pour toutes les organisations ou autorisé par défaut. Le profil de base contient
seulement le Core. Une installation personnalisée sélectionnera explicitement ses
paquets ; aucune application particulière n’est choisie maintenant.

## Conteneur proposé

Préférence : **ZIP avec extension `.orkobi.zip`**, afin d’utiliser un conteneur
courant plutôt qu’une compression propriétaire. Le format intérieur est versionné.
Le choix définitif du lecteur et de la bibliothèque ZIP se fera avant implémentation,
sans ajouter de dépendance uniquement pour cette étude.

```text
package.json          # identité, format, compatibilité, dépendances, inventaire de fichiers
signature.json        # signature de l’index canonique, identifiant de clé
module/manifest.json  # déclarations SDK/ODP et besoins de permissions/capacités
module/handler.js     # code destiné uniquement à QuickJS/WASM
module/migrations/   # opérations déclaratives, jamais scripts SQL ou shell libres
module/ui.json        # contributions déclaratives futures, sans bundle tiers dans le shell
LICENSES/             # licences, provenance et notices
```

Le manifeste racine inventorie chaque chemin, taille décompressée et SHA-256.
Sa signature lie aussi format, identité, version, compatibilité et dépendances.
Le digest du fichier ZIP sert au transport ; l’empreinte canonique de l’index sert
à l’identité du contenu. Deux compressions du même contenu ne doivent pas créer
une identité applicative incohérente. Les anciennes signatures de catalogue API 1
ne sont pas implicitement réinterprétées comme signatures de ce nouveau format.

Le SDK et les ressources d’exécution sont fournis par le Core selon une plage
compatible. Une installation de paquet ne lance ni `npm install`, ni script
`postinstall`, ni import Node de son code. Les dépendances applicatives forment
un graphe acyclique résolu sur des versions exactes disponibles localement.
Manque, conflit, cycle ou moteur incapable de satisfaire un besoin : blocage avant
migration/activation, sans recherche Internet automatique.

## Cycle d’installation commun

Acquérir localement → mettre en quarantaine → contrôler archive/intégrité/confiance →
valider compatibilité et dépendances → analyser déclarations et effets ODS → présenter
permissions, connexions et migrations → confirmation de l’administrateur → plan
opérateur de migration → enregistrer → activer pour les organisations choisies →
accorder les droits explicitement. Les nouveaux droits d’une mise à jour exigent
un nouvel accord ; désactiver ou retirer le code ne supprime pas ses données.

Une clé contenue dans un ZIP ne se déclare jamais elle-même digne de confiance.
Les racines approuvées sont configurées par l’opérateur ou choisies explicitement
avec le média d’installation. Ni URL, secret ou identité d’organisation fournis par
le paquet, ni privilège spécial parce que sa source est « officielle ».

Avant extraction : borner le nombre de fichiers, la taille compressée et totale
réellement décompressée, le ratio et le temps ; refuser chemins absolus, `..`,
symlinks, doublons, collisions de casse/normalisation et formats ZIP non pris en
charge. Aucun fichier ne doit écraser le Core. Lire dans un espace temporaire
privé, sans exécuter le contenu, et vérifier toutes les empreintes avant installation.
Les limites chiffrées et le corpus malveillant sont à qualifier, pas inventés ici.

## Hors ligne complet

Un ZIP applicatif ne rend pas à lui seul un serveur installable hors ligne.
Le média doit fournir le runtime, les dépendances techniques préconstruites,
les images de la base sélectionnée, les actifs locaux, les outils de migration,
les clés publiques approuvées et tous les paquets transitifs retenus, pour
l’architecture CPU/OS visée. Aucun téléchargement npm, CDN, fonte ou Store ne doit
être nécessaire à l’initialisation. OIDC et fournisseurs externes restent optionnels.

L’expiration et l’anti-rejeu des sources doivent avoir une politique hors ligne
explicite : un média expiré ne devient pas valide en désactivant le contrôle ; les
applications déjà installées continuent à fonctionner sans appel Store. La forme
finale des signatures de paquet et du catalogue embarqué reste à qualifier avant
le développement de l’installateur. Les anciennes primitives cryptographiques
réutilisables sont dans `lib/packages`, sans application Store autonome.

## Ordre proposé

1. Stabiliser et prouver le Core neuf sans application, ainsi que l’historique SQL.
2. Figer format de paquet, confiance, limites ZIP et manifeste de dépendances.
3. Installer un paquet de test via fichier local ; reprise après panne et désinstallation
   de code sans perte de données, sans créer une application métier de remplacement.
4. Ajouter dépôt embarqué et profil d’initialisation, puis valider sans aucun réseau.
5. Construire le Store comme autre source du même installateur, puis les applications.

La roadmap ne considère aucune de ces étapes de packaging comme déjà livrée.
