# Migrations : Core et futurs paquets

État du 6 décembre 2026. Aucune migration d’application n’appartient à l’installation
neuve du Core. Les migrations techniques sont gérées par le compte opérateur,
distinct du compte HTTP qui ne possède aucun privilège DDL.

## Catalogue technique et anciens historiques

`0004_module_demo` et `0011_business` sont retirées du catalogue neuf. Leur SQL est
archivé, leurs checksums reconnus exactement ; aucune renumérotation ni mutation
irréversible de données. Le validateur conserve ordre, préfixe et refus des entrées
inconnues/altérées. `0014_core_only` neutralise les anciennes applications sans
effacer leurs données. Voir [la procédure opérateur](../GUIDES/CORE_TRANSITION.md)
et [les archives SQL](../ARCHIVE/SQL/README.md).

Les autres migrations techniques conservent leurs SQL et checksums appliqués.
PostgreSQL utilise transactions et verrou interprocessus ; MySQL/MariaDB écrivent
`applying` avant DDL. Toute erreur pendant la transition doit empêcher sa validation
et demander une réparation explicite, jamais un nettoyage automatique du journal.
Une restauration exige une sauvegarde cohérente, pas un simple retour d’image.

## Contrat ODP de migration présent

Le registre technique conserve les affectations et historiques par
module/ressource/version/checksum. `createResource` v1 est le seul sous-ensemble
exécutable : il crée une ressource générique PostgreSQL déclarée, sans SQL libre
dans un paquet ni DDL du serveur HTTP. Le migrateur vérifie digest, connexion,
état et checksum, sous verrou. Un module retiré ne peut pas migrer ou se réactiver.
Le mécanisme est exercé par des fixtures, aucune ressource applicative n’est créée
pour la seule installation du Core.

## Futurs paquets

Déclarations, évolutions de structure, droits de migration et journal appartiendront
à chaque paquet. Aucun script shell, SQL arbitraire ou accès Node provenant du paquet.
Une mise à jour devra déclarer l’effet, vérifier compatibilité/permissions, suspendre
et drainer les opérations concernées, appliquer puis valider avant réactivation.
L’administrateur choisira les affectations persistantes ; une panne ne change pas
la destination. Une migration inter-connexion ne sera jamais présentée comme une
transaction SQL unique sans mécanisme démontré.

Les évolutions v2, transfert, sauvegarde/restauration applicative et planification
multi-moteur restent à qualifier. Les [packages](../PLATFORM/PACKAGES.md) et la
[roadmap](../ROADMAP.md) ne les décrivent pas comme déjà livrés.
