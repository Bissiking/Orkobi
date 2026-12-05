# Core — fondations techniques autonomes

> Complément DEV du 3 décembre : le [noyau Contacts](DEV_PLATFORM_FIRST.md)
> décrit le sous-ensemble implémenté et ses limites ; les cibles générales et
> constats antérieurs ci-dessous ne valent pas comme statut de ce nouveau noyau.

Statut : cible `draft-1` ; fonctionnement actuel décrit par l’[audit](AUDIT_PLATFORM_FIRST.md).

## Responsabilité exclusive

Identité/authentification, organisations et appartenances, utilisateurs, rôles,
permissions, sessions, administration, audit, registres de modules/capacités et
connexions, infrastructure, jobs, sécurité et services communs. Le Core établit
l’identité et contrôle les droits actuels à chaque opération. Les organisations
ne devront pas rester limitées à `business|association`, limitation actuelle à
faire évoluer par des migrations nouvelles.

Aucune définition CRM, commerciale, stock, projet, associative ou RH ne doit
être indispensable à son démarrage, sa compilation ou son installation cible.
Les migrations techniques appartiennent au Core ; les migrations métier aux
modules. Les historiques existants restent immuables.

## Services publics et internes

Le module reçoit le SDK public ; `lib/*`, transactions privées, pilotes et
configuration de connexion restent internes. Les services ODG/ODS/ODE résident
dans le périmètre de confiance du Core. Le transport des appels du guest ne
transporte aucune autorité fournie par le guest. L’API vérifie identité, session,
CSRF et permissions côté serveur ; le BFF n’est pas l’autorité.

Les capacités décrivent ce qui est disponible, pas ce qui est permis.
Le Core administre leurs versions et les résolutions. Les jobs doivent conserver
arrêt, idempotence, droits actuels, exclusion de concurrence, suspension lors de
la désactivation et audit. Voir [JOB_ENGINE.md](JOB_ENGINE.md).

## Parcours sans métier à démontrer

Installation fraîche avec seulement structures techniques ; création du premier
administrateur ; authentification locale ; organisation de plusieurs formes ;
appartenances/rôles ; changement d’organisation ; révocation ; audit ; registre
vide ; configuration technique ; redémarrage avec persistance. Le shell explique
l’absence de modules et propose facultativement les sources configurées.
Une panne Store ne bloque aucun de ces parcours. Aucune donnée métier n’est
créée en préparation d’un module absent.

## Préserver l’exploitation actuelle

Core HTTP actuel dans `apps/core`, BFF distinct. `/health` contrôle la vitalité ;
`/ready` contrôle l’état SQL selon l’implémentation actuelle. Swagger interne reste
explicitement activable, pas une API développeur publique implicite.
Le [guide infrastructure](INFRASTRUCTURE.md) et les [guides historiques](HISTORY.md)
conservent les procédures d’exécution ; aucune variable d’exécution n’est changée
par cette refonte documentaire.

La suppression des dépendances métier compilées se fera après création des ports
publics et tests de transition, jamais en supprimant simplement les imports.
Voir [REFACTORING.md](REFACTORING.md).
