# PMS – HLD Part03-M5: Supporting Modules (SUP) Data Model

Document ID: PMS-HLD-Part03-M5-SUP-Datamodel-v1.0
Module: Supporting modules – User & access, Notification, Audit & activity log, Reference & master data, Document, Integration & messaging (need basis)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 05-Dec-2026 | Rajesh Verma | First draft of §1–§3, based on the approved BRD set v1.0 (D-107), PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.5 (D-187 to D-191), the Part03 anchor v1.0 rev 0.9, PMS-HLD-Part01 v1.0 rev 0.9 and the EIMS, AMS, LMS and SMS data-model documents as pattern; SUP data-model answers of 5 Dec 2026 – no new PMS entity, read-only audit role defined here and referenced in the anchor §2.3, OI-P03M4-01 closed here, review grouping (D-192) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 05-Dec-2026 | §1–§3 approved (D-192) |
| Product owner | Rajesh Verma | 05-Dec-2026 | §1–§3 approved (D-192) |
| Data / DB lead | | | |
| Security lead | | | |
| Dev lead | | | |

## 2. Introduction

This document records, for each supporting capability, what is kept and where, and defines the entities that the project needs to model itself. The supporting modules are modelled on a need basis only (D-42): where the identity provider, the logging platform or an existing module table provides the capability, the group keeps its heading with "Provided by … – not modelled here". For the POC no new SUP entity is needed; the one PMS-side addition is a read-only database role for the audit history extract (§4.3).

Reading rules:

- Conventions, common columns, the common audit entry (§2.5), ownership and cross-service consistency are in the Part03 anchor and are not repeated. AUDIT_ENTRY is defined only in the anchor §2.5; the module documents list what they audit.
- The functions that use the data are in PMS-HLD-Part02-M5-SUP-Functional and are referenced by function id (UM, AUTH, ADM); the requirements it handed to this document are its §6.3.
- Identity-provider data is described as a provided capability – what it holds, its classification, backup, retention and seed – without columns, since PMS does not define or migrate that store (ADR-003, Part03 anchor §2.2). The product is named only in the Part01 references; this document stays technology-neutral.
- The activity log and the security records are log records in the log store of the logging platform (Part01 §10), not entities of a PMS database.
- Sample data, if any, is synthetic (R-04).
- Every diagram keeps a text-version table.

**Settled in this document (D-192).**

- **Need-basis result (prompt items (a), (b)).** No new PMS entity. User accounts, roles, hashed credentials, lock state, identity-provider sessions and security events are provided by the identity provider's store; the link to PMS is the Employee Id as user name, and EIMS keeps a copy of the role on EMPLOYEE (D-131, D-141). Audit is the anchor's AUDIT_ENTRY; the activity log is in the log store; the outbox, processed-event, applied-version and job-lock tables are already defined in the AMS and SMS documents; notification, reference and master data and documents are Phase 2 or not needed.
- **Gateway sessions (prompt item (c)).** Kept in the gateway's memory per instance with session affinity at the edge (ADR-004, D-110 (6), D-190); no PMS store and no columns. A shared store is Future.
- **Read-only audit role (ADM0020, D-188).** Defined in §4.3; the anchor §2.3 "Database users" row refers to it (anchor revision at the close-out).
- **Audit roll-up (OI-P03M4-01).** The module estimates add up to about 40,000 entries a month (eims a few hundred, ams about 15,000, lms about 700, sms about 24,000), in line with the anchor §7 figure of about 41,000 a month and Part01 §17 (about 490,000 a year); the open item compared the four-database total with the sms share alone. Closed here with the breakdown in §6 and in the anchor §7.
- **Review grouping.** R1 §1–§3; R2 §4–§5; R3 §6–§7.

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD (anchor §4, §8.1) and PMS-BRD-M5-SUP v1.0 (§3 need basis, §8 audit and activity log FR-ADM-101 to 117, §11 data – user account, audit log entry, activity log entry, §12 NFRs) | Roles, supporting requirements, data requirements (approved baseline, D-107) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.9 | Ownership (§2.2), conventions and database users (§2.3), common audit entry (§2.5), entity index (§3.2), classification (§6), volumetrics (§7), schema management and seed (§8), open items (§9.1) |
| 3 | PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.5 | Supporting functions ADM0010 to ADM0060, UM0010 to UM0070, AUTH0010 to AUTH0060; requirements handed to this document (§6.3) |
| 4 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 (§9 authentication and authorization, §10 logging, §12 data architecture, §13 seed data, §17 volumetrics) | Identity, audit and logging architecture; backups and sizing |
| 5 | PMS-HLD-Part03-M1-EIMS v1.0 rev 0.5, M2-AMS v1.0 rev 0.5, M3-LMS v1.0 rev 0.3, M4-SMS v1.0 rev 0.5 | Pattern; EMPLOYEE role copy and USER_ACCOUNT audit entries (EIMS); OUTBOX_EVENT and JOB_LOCK (AMS); PROCESSED_EVENT, ATTENDANCE_APPLIED_VERSION, JOB_LOCK (SMS); audit estimates |
| 6 | Decision log and ADRs | D-01 to D-192; ADR-003 (identity provider holds passwords), ADR-004 (gateway holds the user tokens), ADR-006 (outbox, idempotent consumer, reconciliation) |

## 3. Need-basis assessment

| Group | Needed? (Yes / No / Partial) | Provided by (existing capability) | Local entities modelled | Owning component | Consumer modules |
| --- | --- | --- | --- | --- | --- |
| User & access management | Yes | Identity provider store – accounts keyed by Employee Id (or `pmsadmin`), one role, hashed credentials, temporary flag, failed-attempt count and lock, sessions (ADR-003, UM0010 to UM0050); reporting line in EIMS EMPLOYEE (BR-CMN-01); role copy on EMPLOYEE (D-141) | None – provided, not modelled here (§4.1) | Identity provider; EIMS for the role copy | EIMS (INT-08), every service (token role claim, UM0060), shell |
| Authentication & session (part of the group above in the template) | Yes | Identity provider (credentials, sessions, security events); API gateway (user sessions and tokens in memory, ADR-004, AUTH0040) | None (§4.1) | Identity provider, API gateway | All |
| Notification | No – Phase 2 (C-05, D-57) | – | None (§4.2) | – | – |
| Audit & activity log | Yes | AUDIT_ENTRY – one table in each service database, defined in the anchor §2.5 (ADM0010); activity log and security records in the log store of the logging platform (ADM0030, AUTH0060); security events also in the identity-provider store | None new – AUDIT_ENTRY by reference; read-only audit role (§4.3) | Each module service; logging platform; identity provider | All; IT operations |
| Reference & master data | No – Phase 2 (D-57, D-97) | Statuses and types as check constraints (anchor §2.3); fixed values as deployment settings (PMS-HLD-Part02-M5-SUP §5.5); employee master data in EIMS | None (§4.4) | – | – |
| Document | No – Phase 2 (D-57) | – | None (§4.5) | – | – |
| Integration & messaging | Yes | OUTBOX_EVENT and JOB_LOCK (ams), PROCESSED_EVENT, ATTENDANCE_APPLIED_VERSION and JOB_LOCK (sms) – each in the service that needs it, defined in its module document; no interface log table (activity log instead) | None new – by reference (§4.6) | AMS, SMS | AMS, SMS |
