# Guides et preuves historiques

Les documents ci-dessous sont classés dans ARCHIVE avec leurs dates et leurs preuves.
Ils décrivent le code ou les preuves de leur époque, **pas** la cible Platform First.
Les exceptions historiques (modules officiels compilés, BusinessPort privilégié,
registre fermé et migrations globales métier) ne doivent pas être reproduites.
Les [contrats cibles](PLATFORM/ARCHITECTURE.md) et [l’audit actuel](ARCHIVE/PLATFORM_FIRST/2026-12-03/AUDIT_PLATFORM_FIRST.md)
permettent de distinguer patrimoine et travail futur. Le contenu des constats et résultats est conservé ; seuls les liens ont été ajustés au rangement.

| Périmètre antérieur       | Guide                                                                                               | Rapport/preuve datée                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Bootstrap                 | [BOOTSTRAP](ARCHIVE/PHASES/BOOTSTRAP.md)                                                            | [REVIEW_PHASE_0](ARCHIVE/PHASES/REVIEW_PHASE_0.md), [GIT_BOOTSTRAP](ARCHIVE/PHASES/GIT_BOOTSTRAP.md) |
| Identité et organisations | [PHASE_1](ARCHIVE/PHASES/PHASE_1.md)                                                                | [PHASE_1_SECURITY](ARCHIVE/PHASES/PHASE_1_SECURITY.md)                                               |
| Modules et données        | [PHASE_2](ARCHIVE/PHASES/PHASE_2.md)                                                                | Contrôles décrits dans le guide, suites d’intégration présentes                                      |
| Services avancés          | [PHASE_3](ARCHIVE/PHASES/PHASE_3.md)                                                                | [REVIEW_PHASE_3](ARCHIVE/PHASES/REVIEW_PHASE_3.md)                                                   |
| Plugins QuickJS/WASM      | [PHASE_4](ARCHIVE/PHASES/PHASE_4.md)                                                                | [REVIEW_PHASE_4](ARCHIVE/PHASES/REVIEW_PHASE_4.md)                                                   |
| Multi-SQL et diagnostic   | [PHASE_5](ARCHIVE/PHASES/PHASE_5.md), [SERVICES_ADVANCED](GUIDES/SERVICES_ADVANCED.md)              | [REVIEW_PHASE_5](ARCHIVE/PHASES/REVIEW_PHASE_5.md)                                                   |
| Store                     | [PHASE_6](ARCHIVE/PHASES/PHASE_6.md)                                                                | [REVIEW_PHASE_6](ARCHIVE/PHASES/REVIEW_PHASE_6.md)                                                   |
| Neuf modules métier       | [PHASE_7](ARCHIVE/PHASES/PHASE_7.md)                                                                | [REVIEW_PHASE_7](ARCHIVE/PHASES/REVIEW_PHASE_7.md)                                                   |
| UX novembre               | [Ancienne roadmap UX](ARCHIVE/2026-12-03/ROADMAP_UX.md)                                             | [REVIEW_UX](ARCHIVE/PHASES/REVIEW_UX.md)                                                             |
| Versionnement             | [VERSIONING](GUIDES/VERSIONING.md), [proposition distribution](ARCHIVE/PHASES/ORKOBI_VERSIONING.md) | [RELEASE_0_3_0_DEV_1](ARCHIVE/PHASES/RELEASE_0_3_0_DEV_1.md)                                         |

Les procédures d’exploitation qui correspondent toujours au code restent dans
[INFRASTRUCTURE](GUIDES/INFRASTRUCTURE.md), [JOB_ENGINE](GUIDES/JOB_ENGINE.md) et [UI_SDK](GUIDES/UI_SDK.md).
Les [instantanés des documents remplacés](ARCHIVE/2026-12-03/README.md) conservent
le texte source et son SHA-256. Le déplacement des archives ne convertit pas
une ancienne preuve en succès de la cible. Une commande décrite dans un guide
n’est pas une commande exécutée pendant l’audit.
