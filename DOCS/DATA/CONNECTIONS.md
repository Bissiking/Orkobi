# Connexions, affectations et caches techniques

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : proposition cible `draft-1`, non implémentée.

## Registres persistants internes

| Registre          | Données et autorité                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- |
| Connexions        | ID opaque, moteur/version/configuration qualifiée, profil, référence de secret, état, révision ; administration seule |
| Ressources        | Module/digest, ID logique, scope, déclaration/version, besoins et état                                                |
| Affectations      | Clé unique périmètre/module/ressource → connexion et destination, révision et approbation                             |
| Capacités/matrice | Révisions, probes et preuves datées par configuration/adaptateur                                                      |
| Migrations        | Historique immuable et état par module/ressource/connexion/périmètre                                                  |

Les noms physiques sont générés/résolus côté Core, validés et quotés par l’adaptateur,
jamais composés avec un identifiant navigateur libre. Les références de secret ne
sortent pas du Core. La sauvegarde des registres, données et clés nécessaires doit
permettre une restauration cohérente ; la RAM n’est jamais la seule source.

## Affectations et héritage proposé

Étudier des politiques par défaut globales, par module, par ressource et par
organisation. Ces politiques servent à proposer une affectation **à l’installation**,
pas à rechercher dynamiquement une base pendant une lecture. Proposition de priorité
initiale : choix explicite organisation+ressource, puis ressource, puis module,
puis défaut global. Une ambiguïté au même rang est une erreur bloquante.

Après validation, matérialiser une affectation unique par périmètre/module/ressource.
Changer un défaut n’affecte que les futures résolutions ; les affectations existantes
restent stables. Une ressource partagée globalement exige un scope et une autorisation
spécifiques. Une installation simple peut affecter toutes les ressources compatibles
à une seule connexion, sans créer un parcours administratif complexe obligatoire.

Plusieurs connexions d’un même moteur sont des identités distinctes : `sql-a` et
`sql-b` ne sont pas interchangeables. Plusieurs moteurs simultanés sont possibles
par ressource. L’état `unavailable` d’une connexion ne change ni son identité ni
sa destination. Les mécanismes de haute disponibilité internes à une même connexion
ne sont admissibles qu’avec identité et cohérence du jeu de données démontrées ;
ils n’autorisent pas une réaffectation à une autre base.

## Cycle d’administration

Créer et sonder sans loguer de secret → qualifier → approuver les usages → affecter →
exploiter → suspendre/faire tourner les secrets → retirer après inventaire des
ressources. Interdire suppression d’une connexion encore affectée, sauf procédure
explicite de retrait avec sauvegarde. Un changement moteur/destination passe par
[MIGRATIONS](MIGRATIONS.md), jamais par un fallback automatique.
Les pools sont gérés par ODE et séparés du cache des métadonnées.

## RAM et cohérence multi-instance

Mettre en cache des snapshots validés : manifestes, capacités, matrice,
affectations, informations de modules et plans. Pour permissions effectives,
une optimisation future exige une preuve d’actualité, pas seulement une durée TTL.
Le `TechnicalCache` actuel reste réservé aux données techniques non autoritatives.

Proposition de clés : module/digest, organisation, acteur, révision de politique,
révision d’affectation, version de structure, adaptateur/matrice et empreinte de
requête. Ne pas utiliser un plan d’une autre organisation ou d’un autre digest.
Mettre en place budget mémoire, LRU/bornes, expiration, métriques expurgées et
rechargement depuis les registres après redémarrage.

La mutation persistante augmente une génération de politique et écrit un événement
d’invalidation durable dans la même transaction si ce mécanisme est retenu.
Redis peut accélérer la diffusion, mais sa perte ou une notification manquée ne
peut autoriser l’usage d’une ancienne permission. Avant chaque opération, prouver
la génération actuelle par lecture autoritative/barrière transactionnelle ; à défaut,
recharger ou refuser. Le protocole exact de barrière/outbox reste R&D à tester.

Révocation, rôle, désactivation, mise à jour, transfert et changement de matrice
invalident les snapshots concernés. Les sessions ne migrent pas dans un cache.
Une déconnexion du registre ne transforme jamais le cache RAM en autorité.

## Acceptation

Redémarrage sans perte d’affectation, modification des défauts sans déplacement,
perte Redis, message manqué, processus isolé avec ancienne politique, saturation
RAM, rotation de secret et deux moteurs/deux connexions identiques. Une permission
incertaine doit être refusée ; une panne conserve la destination.

## Administration sûre et plans de requête

Les destinations de connexions proviennent de l’administration autorisée, jamais
d’une déclaration de module ou d’un paramètre navigateur non contrôlé. En contexte
auto-hébergé, les réseaux privés sont des destinations légitimes : la politique
d’egress doit permettre explicitement les bases approuvées tout en empêchant une
fonction de test de connexion de devenir un scanner réseau ou un accès aux services
de métadonnées. Protocoles/ports, résolution DNS, redirections éventuelles, TLS et
quotas de probes sont contrôlés, sans afficher les secrets. Aucun secret en clair
n’entre dans une empreinte publique de configuration.

Distinguer cache de plan logique paramétré (hors valeurs, validé par structure) et
état d’exécution lié à l’acteur/organisation/digest/politique courants. Inclure toutes
les valeurs/utilisateurs dans la clé d’un plan partagé crée une forte cardinalité ;
les omettre d’un artefact déjà autorisé crée un risque de confusion de contexte.
Aucun partage n’est admis sans séparation prouvée de ces deux usages (D21).
La preuve d’actualité ne remplace pas la barrière d’exécution de D06.
