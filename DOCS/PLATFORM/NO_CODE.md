# SDK, Low-Code, No-Code et automatisation

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : orientation future/R&D. Aucun éditeur ou moteur de workflow n’est livré
par la refonte documentaire ; il ne bloque aucun jalon Core/SDK/module de référence.

Trois modes de création pourront partager les mêmes contrats : développement
complet SDK, déclarations Low-Code et éditeur graphique No-Code. Les formulaires,
ressources, permissions, migrations et requêtes produits doivent être des artefacts
validables comme ceux d’un module écrit à la main. Le graphe visuel ne devient pas
un chemin privilégié vers SQL, un secret ou une identité fabriquée.

Distinguer **créer un module** (ressources, règles, UI et cycle propre) et
**automatiser entre modules** (événements, conditions, actions, connecteurs,
exécution et reprise). Un éditeur de graphes peut s’inspirer de Power Automate
sans imposer fournisseur, cloud ou compatibilité avec son format.

Avant automatisation : contrats d’événements réellement exécutables, droits des
deux modules, consentement par organisation, idempotence, arrêt, retries bornés,
compensation, audit et explication des effets. Une suite d’actions multi-connexions
n’est pas une transaction atomique. Un workflow planifié perd ses droits lors
d’une révocation et se suspend selon sa politique ; aucune identité administrateur
implicite pour « finir le graphe ».

Connecteurs d’imports depuis d’autres logiciels, paiements et services spécialisés
sont des modules/ports indépendants lorsque pertinent, avec réseau/secrets gérés
par le Core et autorisations explicites. Aucun prestataire ne devient une dépendance
obligatoire de la première version. Voir [SDK](SDK.md) et [roadmap](../ROADMAP.md).
