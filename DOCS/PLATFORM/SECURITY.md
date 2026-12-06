# Sécurité et isolation — stratégie cible

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : exigences du brief + propositions `draft-1`. Ce document n’est ni une
certification, ni une preuve de résistance complète ; l’[audit](../ARCHIVE/PLATFORM_FIRST/2026-12-03/AUDIT_PLATFORM_FIRST.md)
qualifie la lecture du code et les contrôles effectivement exécutés.

## Frontières de confiance

Navigateur et paquets sont non fiables. BFF relaie une liste autorisée de requêtes ;
Core établit identité, organisation, module et contexte d’exécution. Le guest ne
peut fournir ces valeurs comme autorité. ODG/ODS contrôlent les demandes et effets ;
ODE et les registres de secrets restent internes. Les composants TypeScript compilés
dans un processus Node ne constituent pas une isolation des modules.

| Risque                        | Protection requise                                                     | Vérification future                                      |
| ----------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------- |
| Usurpation de module/contexte | Liaison serveur à paquet/digest/session/tâche                          | Contexte forgé ignoré/refusé                             |
| Lecture inter-organisation    | Scope serveur sur chaque lecture/mutation et relation                  | Deux organisations avec IDs connus                       |
| Contournement officiel        | Même runtime et pont public                                            | module de référence officiel et communautaire identiques |
| Injection                     | AST fermé, paramètres typés, identifiants résolus et quotés            | Payloads dans filtres/chemins/noms/tri                   |
| Élévation par émulation       | ODS sur requête normalisée et plan complet                             | Opération dérivée sans droit refusée                     |
| Autorisation périmée          | Générations actuelles et barrière d’exécution                          | Révocation concurrente multi-instance                    |
| Épuisement CPU/RAM/SQL        | Quotas, coûts, échéance, arrêt, limites de résultats                   | Boucle infinie, fan-out et pool saturé                   |
| Exfiltration                  | Aucun réseau/système natif au guest ; connecteurs séparés et autorisés | Imports/réseau/process/env indisponibles                 |
| Paquet substitué              | Signature/intégrité, revue liée au digest/admin                        | Changement entre revue et commit refusé                  |
| DDL malveillant/partiel       | Droits migration séparés, journal/verrou, compte dédié                 | Interruption et réparation explicite                     |
| Fuite par diagnostic          | Erreurs expurgées, labels sans identité/hôte/secret                    | Assertions de redaction                                  |

## QuickJS/WASM existant et limites

`sandbox-worker.ts` crée un contexte QuickJS/WASM, bloque le module loader, expose
un pont sérialisé, limite le moteur à 16 Mio et la pile à 256 Kio, avec interruption
sur échéance. `sandbox.ts` utilise un worker jetable (limite V8 64 Mio/pile 2 Mio),
borne les appels RPC à 100 et termine le worker à l’échéance externe. Le broker
revérifie les droits/digest courants. Ces valeurs sont des constats du code, pas
un benchmark exécuté ni un plafond global démontré du processus/WASM.

Les handlers API 1 sont synchrones ; entrée RPC limitée, sortie bornée et API CRUD
textuelle. Pas de transaction guest multi-appels ni `ancien port métier retiré` dans le guest.
Le contrôle `evalCode` est celui du moteur QuickJS isolé : ne pas le confondre avec
`eval()` Node ni introduire un chargeur Node pour le code tiers.
Le pont contient une fonction hôte sérialisée minimale : ne jamais y transférer
un objet/fonction hôte brut exploitable par le guest ou un handle de driver.

Conserver ce socle, puis éprouver précision ODP, plans transactionnels, annulation
et quotas agrégés avant extension. L’analyse statique complète ODS n’existe pas
encore. Le remplacement de runtime est R&D, soumis à comparaison des garanties ;
aucune exception implicite pour les modules officiels.

## Révocation, données et audit

Permissions demandées ≠ accords d’installation ≠ rôle utilisateur ≠ capacités.
Leur intersection et les restrictions de ressource/contexte font foi. Révocation
et désactivation invalident les snapshots, empêchent les nouvelles admissions et
suspendent les jobs. L’arrêt ne garantit pas l’annulation d’un commit déjà réalisé.
Un cache incohérent conduit à relire l’autorité ou refuser ; Redis n’est pas requis.
Les sessions restent dans leur stockage autoritatif, pas dans le cache technique.

Séparer accès normal, administration, migration et suppression définitive des données.
Journaliser les refus et changements sensibles selon une politique de rétention et
de volume autorisée, sans payload, secret, SQL natif ou token. Les compensations
métier sont explicites ; ne pas effacer l’audit pour « annuler » une opération.
L’atomicité données/audit/idempotence actuelle ne doit pas devenir une double écriture
multi-connexion sans preuve de garanties équivalentes.

Références : [ODS](../DATA/ODS.md), [connexions et cache](../DATA/CONNECTIONS.md),
[migrations](../DATA/MIGRATIONS.md), [distribution](STORE.md).

## Risques architecturaux restant ouverts

La lecture des métadonnées techniques doit s’amorcer sans réentrer dans ODA/ODG/ODS ;
ce chemin interne contrôlé n’est accessible à aucun module (voir [architecture](ARCHITECTURE.md)).
Le garde n’appelle jamais sa propre passerelle pour lire la politique qui doit l’autoriser.
La distinction acteurs organisation/plateforme/tâche et le contrôle de chaque
restitution idempotente sont précisés dans [ODS](../DATA/ODS.md).

Une analyse statique favorable ne prouve ni l’absence d’opération dynamique ni la
sécurité d’un interpréteur ou adaptateur. Les quotas doivent protéger aussi le parseur,
la normalisation, les expansions, le réseau de probes et l’ensemble des workers/pools.
Un `LIMIT 50` n’empêche ni un scan intégral ni une jointure coûteuse. Une validation
locale ne justifie aucun objectif de débit ou de latence production.

Le broker actuel prend un verrou global d’administration par RPC :
`plugins/manager.ts` puis `PlatformTransaction.lockAdministration()`.
Cela réduit les courses mais peut sérialiser des organisations indépendantes ;
aucun benchmark concurrent n’est effectué ici. Ne pas supprimer ce verrou sans
preuve des garanties qu’il protège. La barrière future D06 et le découpage des
verrous restent à décider, en tenant compte des deadlocks et de la contention.

Les futures connexions permettent légitimement des hôtes privés auto-hébergés.
Leurs probes exigent une politique d’egress administrée, quotas et gestion des secrets,
pas un refus aveugle de tout LAN ni une URL libre fournie par le module.
Le renderer déclaratif doit aussi contrôler URLs/actions, ne pas interpréter des
chaînes comme du JavaScript, conserver CSRF et isolation de contexte. Les besoins
UI impossibles à exprimer dans son schéma sont un sujet de D20 ; aucun contournement
par bundle tiers n’est autorisé pour les couvrir.
