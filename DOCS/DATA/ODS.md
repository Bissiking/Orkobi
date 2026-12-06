# ODS — Orkobi Data Shield

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](../PLATFORM/CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : sécurité cible non implémentée, proposition `draft-1`. ODS est privilégié
comme composant interne à ODG. **Tout ce qui n’est pas explicitement autorisé est interdit.**

## ODS Static Analyzer

Avant installation/mise à jour : valider paquet, empreinte, versions, schémas,
manifestes, ressources, opérations, permissions, migrations, requêtes et contributions.
Analyser le code pour appels interdits, imports/runtime natifs, communications non
permises et divergences déclarations/usages. Comparer les déclarations à la version
installée et signaler les nouveaux droits et dépendances. Une analyse incomplète
produit une incertitude explicite, jamais une garantie de sécurité complète.

Rapport proposé, lié au digest du paquet : `analyzerRevision`, `rulesRevision`,
`manifestDigest`, `findings[]` avec règle/sévérité/emplacement et explication,
`declaredOperations`, `observedOperations`, `unknownDynamicOperations`,
`requestedGrants`, `migrationEffects`, `blockingReasons` et décision de revue.
Le rapport est expurgé, consultable par l’administrateur, persisté et invalidé si
le paquet ou les règles pertinentes changent. Pas d’exécution arbitraire du paquet
pour déduire qu’il est sûr. Le validateur/sandbox actuel ne constitue pas encore
cet analyseur exhaustif.

## ODS Runtime Guard

Pour chaque opération, intersection de :

- Acteur effectif authentifié par le Core : utilisateur d’organisation, administrateur
  plateforme ou exécution de tâche liée à son initiateur autorisé. Aucun acteur
  technique ne reçoit implicitement les droits d’un administrateur.
- Périmètre et politique adaptés à cet acteur. Appartenance/rôle d’organisation
  sont requis pour ses opérations d’organisation, pas une condition impossible
  pour amorcer le premier administrateur plateforme.
- Module installé/actif, digest exécuté et dépendances actives.
- Ressource/operation/champs déclarés et accords administrateur réellement accordés.
- Permissions utilisateur exactes, restrictions inter-modules et périmètre de ressource.
- Politique courante, affectation, capacités, limites et contexte courant/migration.

Aucun élément de cette liste ne peut élargir un autre. Un droit demandé n’est
jamais accordé automatiquement ; capability et permission sont distinctes.
Les actions sont séparées : lecture, insertion, modification, suppression,
agrégation/recherche, création/modification/suppression de structure, création et
suppression d’index. Les droits de migration ne deviennent pas des droits runtime.
Les droits historiques `:write` nécessitent un mapping explicite examiné, pas une
extension automatique vers tous les futurs verbes ODP.

## Autoriser la normalisation et chaque effet dérivé

ODS contrôle d’abord l’AST normalisé ; après transformation il contrôle le plan
entier. Chaque nœud contient la demande d’origine, les ressources/champs touchés,
la permission, la règle de transformation et les garanties. Une émulation nécessitant
une lecture interne non autorisée est refusée ; le moteur n’obtient aucun super-droit
parce que l’étape est interne. Les structures auxiliaires (compteurs d’idempotence, audit, index d’émulation)
sont sous contrôle du Core ; leur propriété physique ne crée pas une permission.
Une action publique ne confère pas un accès libre à ces structures. Le modèle
d’autorisation de ces effets internes doit être défini et certifié selon D17,
sans exiger ou accorder implicitement des droits génériques d’audit/DDL au module. Un plan inclut toutes les ressources relationnelles,
agrégations et usages de filtres même non projetés.

Les contrôles sont liés à la génération de politique/digest/affectation. Un changement
concurrent avant la frontière d’exécution impose revalidation ou refus ; une révocation
arrête l’admission de nouvelles opérations, puis annule celles encore annulables.
Les effets déjà commités ne sont pas effacés magiquement. Pour empêcher des écritures
après révocation concurrente, prévoir verrou/barrière de génération à la frontière
transactionnelle et éprouver cette propriété sur plusieurs instances.

## Refus, audit et cache

Bloquer avant émission native et journaliser un événement expurgé selon une politique
bornée contre le déni de service. Auditer acteur interne, périmètre et code de raison
sans secrets, valeurs de champs ou requêtes complètes. L’accès à l’audit est autorisé.
Les opérations sensibles nécessitant une preuve durable refusent en cas d’impossibilité
d’écrire l’audit selon leur contrat ; pas de succès silencieux.

Le cache technique actuel n’est jamais utilisé pour réutiliser un `allow`.
La cible autorise l’étude de snapshots RAM de permissions seulement si une révision
courante est prouvée avant opération ; sinon relire la source persistante ou refuser.
Une TTL seule, une notification Redis ou un plan validé hier ne prouve pas cette
actualité. Voir [CONNECTIONS](CONNECTIONS.md) et [sécurité](../PLATFORM/SECURITY.md).

## Acceptation

Official/community identiques, code dynamique, identité forgée, filtre sur champ
interdit, accès inter-organisation/inter-module, analyse favorable mais opération
runtime interdite, émulation élargissant les droits, mise à jour augmentant les
permissions, révocation multi-instance et cache incohérent : tous refusés sans effet.

## Frontière de révocation et périmètre du garde

Ne pas annoncer « aucune écriture après révocation » à partir d’un simple numéro
de génération. D06 doit choisir si la révocation prend effet à l’admission ou si
elle attend/empêche le commit des opérations en cours. Ces garanties diffèrent.
Une destination distante ne partage pas automatiquement le verrou SQL des politiques
Core ; une validation au début laisse une fenêtre de concurrence. Une garantie
jusqu’au commit exige coordination/fencing vérifiables ou restriction de déploiement.
Aucun de ces protocoles n’est livré ici. Le refus reste obligatoire quand la validité
de l’admission ne peut pas être établie.

Les permissions de lecture d’un résultat d’idempotence sont revérifiées. Un curseur,
plan ou résultat en cache n’est jamais un bearer token d’autorisation.
Les effets auxiliaires restent une question de contrat public/plan interne à trancher
(D17) ; ils ne permettent ni lecture arbitraire de données ni accès inter-module.
Une politique de champ éventuelle doit être déclarable dans le manifeste : sa syntaxe
et les droits de filtre/tri/agrégation restent à spécifier (D19).

Les jobs liés à un utilisateur revérifient son état/droits au moment du travail ;
une session navigateur expirée n’est pas, à elle seule, une identité de tâche.
Les identités de service autonomes sont un choix futur (D18), pas un superutilisateur
implicite pour la planification ou les migrations.
