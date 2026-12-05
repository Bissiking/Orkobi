# Modules indépendants

> Complément DEV du 3 décembre : le [noyau Contacts](DEV_PLATFORM_FIRST.md)
> décrit le sous-ensemble implémenté et ses limites ; les cibles générales et
> constats antérieurs ci-dessous ne valent pas comme statut de ce nouveau noyau.

Statut : cible `draft-1`, non implémentée ; [audit de l’existant](AUDIT_PLATFORM_FIRST.md).

## Propriété et cycle

Un module possède code métier, interfaces, API, permissions, ressources, migrations,
tests et documentation. Son cycle de version/publication et son dépôt peuvent être
indépendants. Dépôts séparés privilégiés ; nombre de dépôts et outillage restent à
étudier. Un mono-dépôt transitoire est acceptable si le Core peut réellement se
construire sans les sources du module et si le paquet est consommable séparément.

Le module officiel n’a aucun import privé, port de confiance ou accès stockage
supplémentaire par rapport au module communautaire. Le Core possède l’identité et
le contexte effectifs ; le module ne choisit pas son organisation en argument.
Les fonctionnalités métier et leurs migrations ne deviennent jamais techniques
simplement pour rester compilées avec le Core.

## Cycle de vie proposé

Paquet acquis localement ou depuis source approuvée → intégrité/compatibilité →
ODS Static Analyzer → revue des droits/résolutions → installation désactivée →
migrations autorisées → vérification → activation plateforme/organisation explicite.
La navigation, les API et jobs ne deviennent disponibles que dans les périmètres
actifs/autorisés. Échec de migration : état visible, aucune activation partielle.

Mise à jour : revue du digest, dépendances et déclarations ; nouveaux droits
explicitement accordés ; accords devenus inutiles retirés ; nouvelle compatibilité
vérifiée avant commit. Conservation du comportement désactivé tant que la procédure
n’est pas complète. Désactivation : arrêter/suspendre jobs et opérations, conserver
les données. Désinstallation : code et données ont des politiques distinctes ;
suppression de données uniquement par action explicite autorisée, auditée et préparée.

## Interactions entre modules

Déclarer dépendances et versions ; fournir contrats publics versionnés pour API,
événements ou références. Les deux côtés autorisent l’utilisateur/organisation et
les ressources concernées. Pas de lecture des tables d’un autre module via ODA,
pas d’appel « interne » qui élève les droits. Les références conservées nécessitent
un comportement explicite quand le fournisseur est absent/désactivé.
Le bus d’événements est un chantier futur : définir outbox, livraison, retries,
déduplication, ordre et rétention avant toute garantie.

## Pilote Contacts et patrimoine CRM

Le code actuel propose l’entité `contacts` du module `crm` dans `modules/business` ;
les données partagent `orkobi_business.records`. Contacts indépendant n’existe pas.
Le pilote reprend d’abord ce périmètre et ses règles, sans créer un CRM complet
supplémentaire. Identifiant final (conserver `orkobi.crm` ou introduire Contacts),
propriété des références et mapping des permissions restent à valider.
L’exemple `example.contacts` des contrats n’est pas une décision de nommage.

Périmètre minimum : liste/recherche bornée, fiche, création/modification, révision,
idempotence, permissions, isolation, migration de structure et UI déclarative FR/EN.
Ne pas imposer facturation, paiement, RH, plateforme externe ou importateur.
Contacts doit pouvoir être développé/testé seul, installé localement, mis à jour,
désactivé puis réactivé en conservant ses données.

Les autres huit périmètres métier et la démo restent préservés jusqu’à leur propre
transition. Les restrictions France/EUR et le blocage de l’émission fiscale existants
suivent les modules concernés. Voir [REFACTORING](REFACTORING.md) et [ROADMAP](ROADMAP.md).
