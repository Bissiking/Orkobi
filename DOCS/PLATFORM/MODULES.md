# Applications indépendantes futures

Le registre du Core est vide à l’installation. Aucun paquet métier ou de démonstration
n’est livré, compilé, migré ou activé comme dépendance du socle. Le prototype Store
n’est plus une application présente. Les identifiants retirés d’une ancienne base
restent neutralisés, sans effacement des données.

Le Core conserve les mécanismes génériques nécessaires : identité de module,
manifestes, validation de contrats, droits, connexions, runtime isolé, jobs,
désactivation et audit. Une déclaration n’accorde aucune permission. Ces mécanismes
sont exercés uniquement par des fixtures dans les recettes techniques.

Toutes les applications ultérieures viendront de [packages indépendants](PACKAGES.md),
qu’ils soient disponibles dans un média embarqué, importés depuis un fichier local
ou acquis via le futur Store. Même SDK, même garde et même revue pour toutes.
Dépendances, mises à jour et contributions UI restent à qualifier avant livraison.
Désinstallation du code et suppression des données seront des opérations distinctes.
