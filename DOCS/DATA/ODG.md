# ODG — Orkobi Data Gateway

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : cible non implémentée, proposition `draft-1`. ODS est une composante
interne obligatoire ; ODG reste indépendant des règles métier.

## Entrées, sorties et déroulement

1. Recevoir le message ODP avec une identité de module liée au paquet/exécution
   par le Core ; établir utilisateur, organisation, type d’exécution et corrélation
   par une source authentifiée. Rejeter toute tentative d’usurpation.
2. Valider taille, version, structure fermée, ressources, paramètres et quotas.
   Normaliser les types, filtres, tris et projections sans perdre de contrainte.
3. Charger manifeste validé, accords et révisions actuelles. ODS autorise la
   requête normalisée, y compris ressources liées, champs utilisés et opération.
4. Résoudre l’[affectation persistante](CONNECTIONS.md), les capacités effectives,
   la version de structure et la politique d’émulation approuvée. Aucune découverte
   d’un autre stockage à l’occasion d’une panne.
5. Faire produire un plan borné par l’interpréteur ODP. Le plan cite ses règles de
   transformation, coûts, garanties et toutes ses opérations internes.
6. Faire autoriser chaque opération du plan par ODS et revalider les révisions.
   Si une garantie obligatoire manque, refuser avant tout effet.
7. Transmettre à ODE un plan autorisé avec affectation exacte, échéance, annulation
   et identité non modifiable. Aucun token de plan réutilisable par le module.
8. Normaliser résultat/erreur, finaliser audit/idempotence selon la transaction
   définie et retourner une vue publique sans secret ou destination physique.

Sorties internes : plan lié à `moduleDigest`, `policyRevision`, `bindingRevision`,
`structureVersion`, `matrixRevision`, `expiresAt`, empreinte de demande et limites.
Ces identifiants sont proposés pour empêcher l’emploi d’un plan périmé ; la forme
exacte reste à valider. Un plan en cache n’est jamais une autorisation réutilisable.

## Résolution et orchestration

À l’installation, ODG propose les connexions compatibles, expose les alternatives
et leurs limites, puis persiste le choix approuvé. La sélection initiale et
l’exécution courante sont des opérations distinctes. Plusieurs ressources d’un
module peuvent être affectées à plusieurs connexions ; une transaction n’en
couvre qu’une tant qu’aucun mécanisme distribué n’est démontré.

Les migrations utilisent une identité d’administration autorisée et un plan
spécialisé, jamais les permissions courantes du module. ODG orchestre préflight,
verrou, exécution ODE, journal, vérification et activation. Il ne maintient pas
une transaction SQL pendant un téléchargement ou une sandbox. Voir [MIGRATIONS](MIGRATIONS.md).

## Pannes et concurrence

Connexion indisponible : erreur `connection_unavailable`, aucune réaffectation.
Affectation absente/ambiguë : `binding_missing`/`binding_conflict`, aucune création
implicite pendant une lecture. Politique ou digest changé : revalidation/refus.
Schéma incomplet : suspension de la ressource, pas de tentative de réparation
silencieuse. Annulation/timeouts : arrêt du plan, rollback seulement si réellement
supporté ; effet indéterminé signalé, aucune répétition aveugle d’une mutation.

## Acceptation

Deux connexions de même moteur, deux organisations, manifeste malformé,
module désactivé pendant une opération, changement de rôle, révision d’affectation
concurrente, transformation interdite, panne après commit et redémarrage.
Aucun cas ne doit exécuter sur une destination autre que celle validée.

## Contrat d’exécution et limites de l’orchestration

ODG fournit les snapshots fiables au planner/ODS, puis transmet le plan à ODE.
ODS retourne une décision ; il n’orchestre pas les étapes suivantes. ODE peut
refuser un plan, mais aucune traduction native ne doit ajouter un accès sémantique
non représenté avant le contrôle final. Triggers, cascades, fonctions ou effets
serveur ne sont admissibles que déclarés et inclus dans le périmètre autorisé ;
aucun mécanisme natif opaque ne vaut raccourci d’émulation.

Une admission, une lecture d’état, une replanification et un rejeu idempotent ont
un nombre maximal d’essais et un budget global d’échéance. Une révocation ne doit
pas provoquer un cycle infini validation → replanification. Les budgets incluent
l’analyse, la normalisation, les expansions, l’attente de pool/verrou, les appels
et les octets scannés/transférés, pas uniquement la taille du résultat final.
Les comparaisons de révisions seules ne ferment pas une course avant commit :
la sémantique de révocation reste à valider selon D06.
