# Transition vers le Core sans applications

Cette intervention ne se connecte à aucune base existante et n’efface aucune donnée
utilisateur. Le nouveau catalogue et la transition sont vérifiés en bases isolées.

## Conséquences pour une instance déjà utilisée

Les routes et écrans des anciennes applications disparaissent. Les applications
installées avant la migration `0014_core_only` sont marquées retirées, désactivées
et masquées des registres actifs ; leurs tâches en attente/en cours sont suspendues.
Les accords applicatifs sont révoqués, en conservant les permissions fondamentales
attachées aux rôles. Les sources de code retirées ne sont pas exécutées.

Les anciennes données Contacts, CRM, devis, factures préparatoires, RH, pièces
jointes et journaux restent dans leurs tables. Le compte HTTP perd ses droits sur
les anciens schémas métier/démonstration et les ressources ODP déjà présentes.
Le compte opérateur conserve la possibilité de les sauvegarder et de les exporter.
Cela ne vaut ni effacement RGPD ni conversion vers un futur paquet. Les anciens
identifiants de paquets retirés ne peuvent pas être réactivés par un simple bouton.

## Sauvegarde avant toute transition réelle

1. Arrêter les anciens writers et les workers de l’instance concernée ; suspendre
   le trafic applicatif pendant la sauvegarde et le changement de version.
2. Sauvegarder la base complète avec l’outil natif (`pg_dump` en format custom,
   ou dump MariaDB/MySQL adapté à la version et au moteur), ainsi que les volumes,
   fichiers, configurations et secrets nécessaires à sa restauration. Ne jamais
   placer secrets ou sauvegardes dans Git, le webroot ou les journaux.
3. Conserver l’ancienne image applicative et le numéro du commit. Vérifier la
   restauration sur une instance isolée et les volumes/documentations associés.
4. Inventorier organisations, applications, lignes, pièces jointes, journaux et
   dépendances avant d’appliquer le nouveau migrateur avec le compte opérateur.
5. Vérifier le registre technique, les sessions/permissions et l’absence d’application
   active. Une restauration vers l’ancienne application exige la restauration
   cohérente de la sauvegarde ; aucun rollback automatique de schéma n’est promis.

Ces opérations d’exploitation sont à effectuer explicitement par l’opérateur sur
la base choisie. Aucune sauvegarde réelle n’a été créée par les tests de ce dépôt.
**Aucun DROP des anciennes données n’est inclus.** Leur suppression physique future
nécessitera un inventaire, une sauvegarde restaurée avec succès et une autorisation
explicite pour les données concernées.

## Historique des migrations

Le SQL de `0004_module_demo` et `0011_business` est retiré du catalogue exécutable
neuf et conservé dans [les archives SQL](../ARCHIVE/SQL/README.md). Leurs checksums
historiques restent dans une liste de reconnaissance immuable, distincte du SQL.
Les autres migrations sont conservées exactement ; aucune renumérotation ni
modification de checksum déjà enregistré.

Le validateur reconnaît uniquement un préfixe cohérent des migrations techniques,
plus les anciennes entrées connues avec leur checksum exact et leur position.
Entrée inconnue, trou, doublon, checksum altéré ou état natif `applying` : refus.
La readiness ne devient vraie qu’après toutes les migrations techniques requises.
MySQL/MariaDB conservent leur journal avant DDL et exigent une réparation explicite
en cas de lot partiellement appliqué. Ne jamais supprimer leur entrée `applying`
pour forcer un succès.

`0014_core_only` applique la mise en quarantaine décrite plus haut. Une base neuve
ne possédant aucune application ne reçoit aucune table métier. Une ancienne base
conserve son historique et ses données sous contrôle opérateur. Les fixtures de
test qui reconstruisent un ancien schéma ne sont jamais exécutées au démarrage.
