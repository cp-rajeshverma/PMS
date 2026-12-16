# PMS – HLD Part03-M5: Supporting Modules (SUP) Data Model

Document ID: PMS-HLD-Part03-M5-SUP-Datamodel-v1.4
Module: Supporting modules – User & access, Notification, Audit & activity log, Reference & master data, Document, Integration & messaging (need basis)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 05-Dec-2026 | Rajesh Verma | First draft of §1–§3, based on the approved BRD set v1.0 (D-107), PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.5 (D-187 to D-191), the Part03 anchor v1.0 rev 0.9, PMS-HLD-Part01 v1.0 rev 0.9 and the EIMS, AMS, LMS and SMS data-model documents as pattern; SUP data-model answers of 5 Dec 2026 – no new PMS entity, read-only audit role defined here and referenced in the anchor §2.3, OI-P03M4-01 closed here, review grouping (D-192) |
| 1.0 | 0.2 | 05-Dec-2026 | Rajesh Verma | §4 drafted per group – identity-provider store described as a provided capability (items, link by Employee Id, backup, seed) and gateway sessions in memory; Notification, Reference & master data and Document Phase 2; Audit & activity log – AUDIT_ENTRY by reference, USER_ACCOUNT record type, read-only role `audit_reader`, activity-log record mapped to the BRD entry; Integration & messaging by reference to the AMS and SMS tables; §5 ER view with stubs (D-193) |
| 1.0 | 0.3 | 05-Dec-2026 | Rajesh Verma | §6 volumetrics and retention (identity-provider accounts, sessions and events, gateway sessions, audit breakdown per database, activity log) and §7 appendix (no open item of its own, items brought forward (a) to (e), the SUP Part02 hand-over and OI-P03M4-01 closed) drafted; all sections drafted (D-194) |
| 1.0 | 0.4 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): current revisions in the reference documents; §6 audit figure about 40,000 a month; OI-P03-01 reference closed |
| 1.0 | 0.5 | 09-Dec-2026 | Rajesh Verma | Alignment with the 12 standards (D-198 to D-209): restore reference to PMS-STD-04 (OI-P02M1-01 closed, D-201) |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.1 (D-218): BRD reference updated to the approved baseline v1.1 (D-217); no design change |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.2 (D-227): BRD reference updated to v1.5 (D-225); no design change |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.3 (D-229): BRD reference updated to v1.6; no design change |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Change request (D-234), draft – the pre-build fixes of QR-015 (D-232, D-233): §4.1 failed-attempt count and lock cleared on reset, disable and take-over (QF-018) |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 05-Dec-2026 | §1–§3 approved (D-192); §4–§5 approved (D-193); §6–§7 approved, all sections reviewed (D-194) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 05-Dec-2026 | §1–§3 approved (D-192); §4–§5 approved (D-193); §6–§7 approved, all sections reviewed (D-194) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Data / DB lead | | | |
| Security lead | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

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
- **Audit roll-up (OI-P03M4-01).** The module estimates add up to about 40,000 entries a month (eims a few hundred, ams about 15,000, lms about 700, sms about 24,000), in line with the anchor §7 and Part01 §17 (about 490,000 a year); the open item compared the four-database total with the sms share alone. Closed here with the breakdown in §6 and in the anchor §7.
- **Review grouping.** R1 §1–§3; R2 §4–§5; R3 §6–§7.

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD (anchor §4, §8.1) and PMS-BRD-M5-SUP v1.6 (§3 need basis, §8 audit and activity log FR-ADM-101 to 117, §11 data – user account, audit log entry, activity log entry, §12 NFRs) | Roles, supporting requirements, data requirements (approved baseline, D-217) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 | Ownership (§2.2), conventions and database users (§2.3), common audit entry (§2.5), entity index (§3.2), classification (§6), volumetrics (§7), schema management and seed (§8), open items (§9.1) |
| 3 | PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.10 | Supporting functions ADM0010 to ADM0060, UM0010 to UM0070, AUTH0010 to AUTH0060; requirements handed to this document (§6.3) |
| 4 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 (§9 authentication and authorization, §10 logging, §12 data architecture, §13 seed data, §17 volumetrics) | Identity, audit and logging architecture; backups and sizing |
| 5 | PMS-HLD-Part03-M1-EIMS v1.0 rev 0.6, M2-AMS v1.0 rev 0.5, M3-LMS v1.0 rev 0.3, M4-SMS v1.0 rev 0.5 | Pattern; EMPLOYEE role copy and USER_ACCOUNT audit entries (EIMS); OUTBOX_EVENT and JOB_LOCK (AMS); PROCESSED_EVENT, ATTENDANCE_APPLIED_VERSION, JOB_LOCK (SMS); audit estimates |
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

## 4. Database design

### 4.1 User & access management

**Provided by the identity provider – not modelled here** (ADR-003, Part03 anchor §2.2). PMS defines no table for users, roles, credentials or sessions; the identity provider keeps them in its own database (one per environment, Part01 §9.2, §12). What it holds and how PMS relies on it:

| Item held by the identity provider | Key / link to PMS | Mastered by | Changed by | Classification | Notes |
| --- | --- | --- | --- | --- | --- |
| User account | User name = Employee Id (stored in lower case, sign-in not case-sensitive) or `pmsadmin`; internal account id used only inside INT-08 calls | Identity provider | EIMS through INT-08 (UM0010, UM0040); IT operations for `pmsadmin` (UM0020) | Internal | Never deleted; user name never reused (FR-UM-003) |
| Role (one of EMPLOYEE, MANAGER, ADMIN) | On the account; issued as the token role claim | Identity provider (authority) | EIMS through INT-08 (UM0010, UM0050) | Internal | EIMS keeps a copy on EMPLOYEE for the directory and rules, never for access (D-131, D-141, D-189) |
| Credential (own or temporary password) | On the account | Identity provider | User (AUTH0020, AUTH0030); EIMS (UM0010, UM0030 – temporary) | Secret – hashed only, never readable (ADR-003, NFR-SUP-01) | Temporary flag = change required at next sign-in; no expiry (FR-AUTH-013) |
| Enabled state | On the account | Identity provider | EIMS (UM0010 take-over, UM0040) | Internal | Disabled = inactive employee (BR-CMN-06) |
| Failed-attempt count and lock | On the account | Identity provider | Sign-in (AUTH0010) counts and locks; EIMS clears the count and the lock on a password reset (UM0030), before disabling the account on deactivation (UM0040) and when it takes over an existing account at onboarding (UM0010), so an enabled account always starts at 0 (BR-AUTH-05, D-132, D-187) | Internal | 5 failures → 15 minutes (BR-AUTH-01); attempts on a Disabled account are not counted (BR-AUTH-05) |
| Identity-provider sessions | Session id (`sid` in tokens) | Identity provider | Sign-in, log out, limits, admin "end all sessions" | Secret (session secrets) | 30 minutes idle, 10 hours absolute (D-111) |
| Security events (user and admin) | User name, session id, time | Identity provider | Recorded automatically (AUTH0060) | Internal – no passwords, admin events without request bodies | 90 days, also forwarded to the log store (D-190) |
| Realm settings, clients, policies | – | Realm configuration as code (Part01 §9.2) | Pipeline at installation and release | Client secrets in the secret store | Deployment settings (PMS-HLD-Part02-M5-SUP §5.5) |

**Link to EIMS.** The Employee Id is the only key shared between the identity provider and PMS; there is no foreign key across the two stores (Part03 anchor §2.3). EIMS writes the account change and its USER_ACCOUNT audit entries in one local transaction around the INT-08 call (D-132 to D-134).

**Backup and restore.** The identity provider's database is in the environment's database server and is backed up with the others: daily logical backup, RPO 24 h, RTO 8 h (Part01 §12, D-112). A restore of eims or of the identity-provider database may leave accounts and employees out of step (accounts above the restored Employee Id counter): the compare-and-repair procedure, OI-P02M1-01, is closed by D-201 (docs/04-standards/PMS-STD-04-Database-and-Data.md, STD-DB-24).

**Installation seed.** The realm configuration creates the realm roles EMPLOYEE, MANAGER and ADMIN, the clients and the `pmsadmin` account with a temporary initial password from the secret store (UM0020, Part03 anchor §8). In Dev and QA the seed job creates about 20 synthetic accounts through the identity-provider admin interface together with the employees (Part01 §13); in Production employees and accounts are created only by onboarding (D-104).

**Gateway sessions (AUTH, ADR-004).** **Kept in gateway memory – not modelled here.** Each gateway instance holds its own sessions: session id (the random cookie value), Employee Id or `pmsadmin`, identity-provider session id, the access, refresh and ID tokens, the CSRF token, sign-in time and last request time. Classification: Secret (tokens and session secrets); never logged or written to disk; ended by the idle and absolute limits, log out or back-channel logout (AUTH0040, AUTH0050); lost on a gateway restart (users sign in again); session affinity at the edge sends a browser to the instance that holds its session (D-110 (6)). A shared session store is Future; it would then be modelled here with its keys, expiry and classification.

### 4.2 Notification

**Not applicable in the POC – Phase 2 (C-05, D-57).** No notification template, rule or transaction table.

### 4.3 Audit & activity log

**AUDIT_ENTRY – defined in the anchor §2.5, not repeated here.** One table in each service database, written in the same local transaction as the change (ADM0010). SUP-related record type:

| Record type | Database | Written by | Fields audited | Notes |
| --- | --- | --- | --- | --- |
| USER_ACCOUNT | eims | EIMS0020 (with UM0010), EIMS0040 (with UM0050), EIMS0050 (with UM0040), EIMS0060 (with UM0030) | `created` (with the role), `role`, `enabled`, `password-reset` (no old or new value) | record_id = Employee Id; never a password (FR-ADM-104); listed in PMS-HLD-Part03-M1-EIMS audit list |

**Read-only audit role (ADM0020, D-188, D-192).**

| Item | Definition |
| --- | --- |
| Name | `audit_reader` – one in each service database (eims, ams, lms, sms) |
| Rights | SELECT on `audit_entry` only; no other table, no write right, no schema rights |
| Login | The role itself has no login; IT operations' named database accounts are granted it in Production by the operations procedure of ADM0020, with credentials in the platform secret store (Part01 §9.10) |
| Created by | Each service's migrations, with the schema-owner user (Part03 anchor §8) |
| Used by | ADM0020 history extract only; every extraction recorded in the IT operations request record |
| Index used | `ix_audit_entry_record (record_type, record_id, changed_at)` (anchor §2.5) |

**Activity log – a log record in the log store, not an entity.** The standard log record of Part01 §10.3 (timestamp, level, service, environment, correlation_id = flow reference, trace ids, user_id, event_type, message, business keys, error code, module, operation, process, result, duration_ms) is written by every service and the gateway (ADM0030) and kept in the log store of the logging platform: 90 days in Production, 14 days in Dev and QA (FR-ADM-116, Part01 §10.8). Fields are allow-listed – ids, statuses, codes, counts, outcomes; never request bodies, sensitive attributes, wage rates, amounts, remarks, passwords, tokens or cookies (FR-ADM-115, BR-ADM-02). The BRD's activity log entry (PMS-BRD-M5-SUP §11.3) maps to it: flow reference → correlation_id; module, operation, process → module, operation, process; stage → event_type; result and reason → result and error code; duration → duration_ms; user → user_id; logged at → timestamp.

**Security records.** Identity-provider events (AUTH0060) and gateway session records (`session-start`, `session-end`, `back-channel-logout`, `refused`) are log records of the same store, 90 days in Production (Part01 §10.2).

### 4.4 Reference & master data

**Not applicable in the POC – Phase 2 (D-57, D-97).** No lookup, configuration-parameter or calendar table: statuses and types are check constraints (anchor §2.3); fixed business values are deployment settings (PMS-HLD-Part02-M5-SUP §5.5); employee master data is EIMS (PMS-HLD-Part03-M1-EIMS).

### 4.5 Document

**Not applicable in the POC – Phase 2 (D-57).** No document table.

### 4.6 Integration & messaging

**Provided by the module documents – not modelled here.** Each service holds its own copy of the tables it needs; there is no shared integration database.

| Table | Service / database | Purpose | Defined in |
| --- | --- | --- | --- |
| OUTBOX_EVENT | AMS / ams | Events written with the status change, published by the relay (ADR-006) | PMS-HLD-Part03-M2-AMS §3.2 |
| JOB_LOCK | AMS / ams; SMS / sms | One active relay or job run at a time (lease) | PMS-HLD-Part03-M2-AMS §3.3; PMS-HLD-Part03-M4-SMS §3.6 |
| PROCESSED_EVENT | SMS / sms | Idempotent consumer – one row per consumed event id | PMS-HLD-Part03-M4-SMS §3.3 |
| ATTENDANCE_APPLIED_VERSION | SMS / sms | Ordering rule per attendance | PMS-HLD-Part03-M4-SMS §3.2 |
| RECONCILIATION_RUN, RECONCILIATION_MISMATCH | SMS / sms | Job run log and mismatches (instead of a generic job-run log) | PMS-HLD-Part03-M4-SMS §3.4, §3.5 |
| Interface log | – | Not needed – the activity log records every call, event and job step with the flow reference (ADM0030) | – |

## 5. ER diagram

Supporting data and its links; entities of functional modules and provided stores are shown as stubs with their key only.

```mermaid
erDiagram
  IDP_USER_ACCOUNT ||--o| EMPLOYEE : "user name equals employee_id"
  IDP_USER_ACCOUNT ||--o{ IDP_SESSION : "has"
  IDP_USER_ACCOUNT ||--o{ IDP_SECURITY_EVENT : "is subject of"
  IDP_SESSION ||--o| GATEWAY_SESSION : "backs"
  EMPLOYEE ||--o{ AUDIT_ENTRY : "changes recorded as EMPLOYEE and USER_ACCOUNT"
  IDP_USER_ACCOUNT {
    string user_name "Employee Id or pmsadmin - identity provider"
  }
  EMPLOYEE {
    string employee_id "stub - eims"
  }
  IDP_SESSION {
    string sid "identity provider"
  }
  IDP_SECURITY_EVENT {
    string event_type "identity provider - 90 days"
  }
  GATEWAY_SESSION {
    string session_id "gateway memory"
  }
  AUDIT_ENTRY {
    string record_id "anchor section 2.5 - eims"
  }
```

**Text version of the diagram**

| Entity | Related entity | Relationship (verb) | Cardinality | Same / cross-service |
| --- | --- | --- | --- | --- |
| User account (identity provider) | EMPLOYEE (eims) | User name equals `employee_id`; the `pmsadmin` account has no employee | 1 : 0..1 | Cross-store, no foreign key (anchor §2.3) |
| User account | Identity-provider session | Has | 1 : 0..n (several sessions allowed, FR-AUTH-021) | Same (identity provider) |
| User account | Security event | Is subject of | 1 : 0..n | Same (identity provider); also in the log store |
| Identity-provider session | Gateway session | Backs | 1 : 0..1 | Cross-component (`sid` held in gateway memory) |
| EMPLOYEE | AUDIT_ENTRY | Changes recorded with record_type EMPLOYEE or USER_ACCOUNT and record_id = employee_id | 1 : 0..n | Same (eims), no foreign key (anchor §2.5) |

## 6. Volumetrics & retention

Figures from Part01 §17, the Part03 anchor §7 and the module data-model documents (about 100 employees and 1 PMS Administrator, 0 % growth, 20 % headroom, load-tested to 2×). Initial volume none (greenfield) apart from the installation seed.

| Entity | Initial volume | Growth (per month) | 3-year volume | Retention | Archival / purge approach |
| --- | --- | --- | --- | --- | --- |
| User accounts (identity provider) | 1 (`pmsadmin`); about 100 onboarded at go-live | About 0 (replacements only; disabled accounts kept) | About 101 plus disabled leavers | Never deleted (FR-UM-003) | None |
| Identity-provider sessions | 0 | Transient – at most about 25 concurrent at peak, several per user allowed | Transient | Until idle (30 minutes), absolute limit (10 hours), log out or end by an account change | Ended by the identity provider |
| Security events (identity-provider store and log store) | 0 | About 4,200 (about 50,000 a year, Part01 §17) | About 12,500 at any time (90 days) | 90 days (D-190) | Event expiry in the identity provider; log-store retention |
| Gateway sessions (memory) | 0 | Transient, as identity-provider sessions | Transient | As the session | Dropped on end or restart |
| AUDIT_ENTRY – eims | 0 | Go-live about 30 per onboarded and approved employee; then a few hundred a month (change requests, Admin changes, account changes) | Small share | As long as the record (FR-ADM-103) | None |
| AUDIT_ENTRY – ams | 0 | About 15,000 | About 0.55 million | As above | None |
| AUDIT_ENTRY – lms | 0 | About 700 | About 25,000 | As above | None |
| AUDIT_ENTRY – sms | 0 | About 24,000 | About 0.87 million | As above | None |
| AUDIT_ENTRY – all four databases | 0 | About 40,000 (about 490,000 a year, anchor §7 and Part01 §17) | About 1.5 million (about 0.45 GB at 0.3 KB) | As above | None; all databases stay below 3 GB in year 5 (Part01 §17) |
| Activity log and security records (log store) | 0 | About 20,000 records a day at year-1 usage, about 0.5 KB each | About 1 GB at any time (90 days) | 90 days Production; 14 days Dev and QA (FR-ADM-116) | Log-store retention |

The audit breakdown closes OI-P03M4-01 (D-192): the module estimates add up to the anchor and Part01 §17 totals, so neither total changes; the anchor §7 row gains the breakdown.

## 7. Appendix

### 7.1 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| – | No open item of this document. Open items that touch SUP data stay where they are: OI-P02M1-01 (restore with the identity provider – closed, D-201; docs/04-standards/PMS-STD-04-Database-and-Data.md, STD-DB-24), OI-P03-01 (Part01 §12 and §17 alignment – closed at the set consistency check, D-195), OI-P02M5-02 (identity-provider extension and back-channel logout – build start) | – | – |

### 7.2 Items brought forward

Not in the template; records how the prompt points and the items handed over were settled (as the module data-model documents).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) Need-basis result per template group | SUP Part03 prompt | §3: no new PMS entity; each group provided, by reference or Phase 2 (D-192) |
| (b) Identity-provider store as a provided capability | SUP Part03 prompt | §4.1: items, link by Employee Id, classification, backup 24 h / 8 h, security events 90 days, installation seed (D-193) |
| (c) PMS-owned store for gateway sessions | SUP Part03 prompt; PMS-HLD-Part02-M5-SUP §6.3 item 4 | §4.1: in gateway memory, no store and no columns; Secret; shared store Future (D-192, D-193) |
| (d) Audit and activity-log data side | SUP Part03 prompt | §4.3: AUDIT_ENTRY by reference, USER_ACCOUNT record type, `audit_reader` role, activity-log record mapped to the BRD entry (D-193) |
| (e) ER view and volumetrics; audit roll-up | SUP Part03 prompt | §5 ER view; §6 with the audit breakdown; OI-P03M4-01 closed (D-192) |
| PMS-HLD-Part02-M5-SUP §6.3 items 1 to 6 | SUP Part02 | 1 identity-provider store – §4.1; 2 USER_ACCOUNT entries – §4.3; 3 read-only role – §4.3; 4 gateway sessions – §4.1; 5 log store and volumes – §4.3, §6; 6 `flow_ref` – unchanged, as defined in the anchor §2.5 and the AMS and SMS documents |
| OI-P03M4-01 audit roll-up | PMS-HLD-Part03-M4-SMS | Closed (D-192) – §6; anchor §7 row and the SMS document's open-item row updated at the close-out |
| OI-P03-01 | Part03 anchor §9.1 | Closed (D-195) at the set consistency check – Part01 §12 and §17 aligned |
| OI-P02M1-01 | PMS-HLD-Part02-M1-EIMS | Reference only – §4.1 backup and restore |
