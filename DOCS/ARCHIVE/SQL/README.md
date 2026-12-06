# Historique SQL antérieur au Core autonome

Les deux fichiers JSON conservent les migrations PostgreSQL et MySQL/MariaDB
à `8737d6b`, avec SQL et checksums exacts. Ils servent à l’inventaire et aux tests
isolés de compatibilité ; le Core ne les charge pas pour installer une base neuve.

- [PostgreSQL](postgresql-legacy.json).
- [MySQL/MariaDB](mysql-legacy.json).

Seuls `0004_module_demo` et `0011_business` sont retirés du catalogue exécutable.
Les autres migrations techniques y restent identiques. Les anciennes entrées
connues sont reconnues par checksum ; aucune falsification ou renumérotation de
l’historique d’une base existante. Voir [la procédure de sauvegarde et transition](../../GUIDES/CORE_TRANSITION.md).
