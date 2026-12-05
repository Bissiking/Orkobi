# Guides et preuves historiques

Les documents ci-dessous sont conservés à leur emplacement pour les anciens liens.
Ils décrivent le code ou les preuves de leur époque, **pas** la cible Platform First.
Les exceptions historiques (modules officiels compilés, BusinessPort privilégié,
registre fermé et migrations globales métier) ne doivent pas être reproduites.
Les [contrats cibles](ARCHITECTURE.md) et [l’audit actuel](AUDIT_PLATFORM_FIRST.md)
permettent de distinguer patrimoine et travail futur. Les rapports restent inchangés.

| Périmètre antérieur       | Guide                                                                         | Rapport/preuve datée                                                   |
| ------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Bootstrap                 | [BOOTSTRAP](BOOTSTRAP.md)                                                     | [REVIEW_PHASE_0](REVIEW_PHASE_0.md), [GIT_BOOTSTRAP](GIT_BOOTSTRAP.md) |
| Identité et organisations | [PHASE_1](PHASE_1.md)                                                         | [PHASE_1_SECURITY](PHASE_1_SECURITY.md)                                |
| Modules et données        | [PHASE_2](PHASE_2.md)                                                         | Contrôles décrits dans le guide, suites d’intégration présentes        |
| Services avancés          | [PHASE_3](PHASE_3.md)                                                         | [REVIEW_PHASE_3](REVIEW_PHASE_3.md)                                    |
| Plugins QuickJS/WASM      | [PHASE_4](PHASE_4.md)                                                         | [REVIEW_PHASE_4](REVIEW_PHASE_4.md)                                    |
| Multi-SQL et diagnostic   | [PHASE_5](PHASE_5.md), [SERVICES_ADVANCED](SERVICES_ADVANCED.md)              | [REVIEW_PHASE_5](REVIEW_PHASE_5.md)                                    |
| Store                     | [PHASE_6](PHASE_6.md)                                                         | [REVIEW_PHASE_6](REVIEW_PHASE_6.md)                                    |
| Neuf modules métier       | [PHASE_7](PHASE_7.md)                                                         | [REVIEW_PHASE_7](REVIEW_PHASE_7.md)                                    |
| UX novembre               | [Ancienne roadmap UX](ARCHIVE/2026-12-03/ROADMAP_UX.md)                       | [REVIEW_UX](REVIEW_UX.md)                                              |
| Versionnement             | [VERSIONING](VERSIONING.md), [proposition distribution](ORKOBI_VERSIONING.md) | [RELEASE_0_3_0_DEV_1](RELEASE_0_3_0_DEV_1.md)                          |

Les procédures d’exploitation qui correspondent toujours au code restent dans
[INFRASTRUCTURE](INFRASTRUCTURE.md), [JOB_ENGINE](JOB_ENGINE.md) et [UI_SDK](UI_SDK.md).
Les [instantanés des documents remplacés](ARCHIVE/2026-12-03/README.md) conservent
le texte source et son SHA-256. Aucun rapport n’est déplacé ou modifié pour convertir
une ancienne preuve en succès de la cible. Une commande décrite dans un guide
n’est pas une commande exécutée pendant l’audit.
