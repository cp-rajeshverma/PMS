# PMS – HLD Part03-M3: Leave Management System (LMS) Data Model

Document ID: PMS-HLD-Part03-M3-LMS-Datamodel-v1.0
Module: Leave Management System (LMS) – LMS service, database `lms`
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2, based on PMS-BRD-M3-LMS v1.0 (D-107), PMS-HLD-Part03-Datamodel v1.0 rev 0.7, PMS-HLD-Part02-M3-LMS-Functional v1.0 rev 0.8 and the AMS and EIMS data models as pattern; LMS data-model design answers of 4 Dec 2026 – leave days as a generated column, overlap backstop as an exclusion constraint, no further index, three reviews (D-170) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§2 approved (D-170) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§2 approved (D-170) |
| Data / DB lead | | | |
| Dev lead | | | |

## 2. Introduction

This document defines the entities owned by the Leave Management System (LMS) service in the `lms` database: columns, keys, constraints, relationships, classification, volumetrics and retention. Conventions, common columns (§2.4), the common audit entry (§2.5), data ownership and cross-service consistency are in the Part03 anchor and are not repeated here. It follows the structure and depth of PMS-HLD-Part03-M2-AMS-Datamodel.

Reading rules:

- Business statuses and transitions stay in PMS-BRD-M3-LMS §6.1; this document defines only how they are stored. The functions that read and write each entity are in PMS-HLD-Part02-M3-LMS-Functional (§3.2.n.5.6 of each function) and are referenced by function id.
- Column types are those of the chosen database, PostgreSQL 18 (anchor §2, D-115); constraint and index names follow anchor §2.3. Common columns are listed in the entity table as "common columns (anchor §2.4)" and only described where this module adds a rule.
- Columns are defined only here (D-43); no foreign key leaves the `lms` database. Employees are referenced by Employee Id and resolved through EIMS (INT-03, INT-04); attendance stays in AMS and is checked through INT-06 (anchor §2.2, §5). LMS keeps no copy of other services' data, in a table or in memory (OI-P03-03, D-147).
- LMS has no outbox and no job lock: it publishes and consumes no events and runs no job (PMS-HLD-Part02-M3-LMS §4.3, §4.4, D-162). AUDIT_ENTRY is defined once in the anchor §2.5; §3.2 lists only which LMS records and fields are audited.
- Rules the database backs up are named in §3.1; the service checks them first and returns the field messages of PMS-HLD-Part02-M3-LMS §4.5. Rules that need today's date, another service or the caller are left to the service.
- Sample data in §6.1 is synthetic; it contains no real personal data (R-04).
- Every diagram keeps a text-version table.

**Settled in this document (D-170).**

- **Leave days (prompt item (a)).** A generated stored column computed by the database from the two dates (BR-LMS-01), as the AMS hours (D-157): never written by the service, so the days on screens, tiles and the approval inbox always match the dates. The month and year splits of BR-LMS-08 stay computed in the reads (LMS0010, LMS0090).
- **Overlap backstop (prompt item (b), D-164).** An exclusion constraint on the Employee Id and the inclusive date range of active Submitted and Approved requests: the database refuses the second of two overlapping requests even when both are submitted at the same moment; the service maps the refusal to LMS-VAL-006. It needs the `btree_gist` extension, created by the lms migrations (anchor §8). The constraint name prefix `ex_` is added to the anchor naming rules (anchor §2.3) at the close-out of this document.
- **Index plan (prompt item (d)).** No index beyond the primary key and the GiST index of the exclusion constraint, which serves every per-employee and date-range read; more only after a load-test miss (as AMS, D-158).

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD-M3-LMS v1.0 (§6.1 leave request lifecycle, §8 rules VR-LMS-01 to 07 and BR-LMS-01 to 09, §9.1 Leave, §13 volumetrics); PMS-BRD anchor v1.0 (BR-CMN rules, §8.1 volumetrics); PMS-BRD-M5-SUP v1.0 (FR-ADM-101 to 105 audit) | Status lifecycle, data requirements, rules, volumetrics (approved baseline, D-107) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.7 | Ownership (§2.2), conventions (§2.3), common columns (§2.4), common audit entry (§2.5), entity index (§3.2), cross-service data (§5), classification (§6), volumetrics (§7), schema management (§8) |
| 3 | PMS-HLD-Part02-M3-LMS-Functional v1.0 rev 0.8 | Functions LMS0010 to LMS0090 that use these entities; high-level ER (§3.1.3), status handling (§3.1.4), API inventory (§4.2), error catalogue (§4.5), requirements handed to this document (§5.3) |
| 4 | PMS-HLD-Part03-M2-AMS-Datamodel v1.0 rev 0.5; PMS-HLD-Part03-M1-EIMS-Datamodel v1.0 rev 0.5 | Pattern of this document |
| 5 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 | Data architecture and backups (§12), volumetrics (§17), load tests (§14) |
| 6 | Decision log and ADRs | D-01 to D-170; ADR-001 to ADR-006 |
| 7 | API contract `contracts/openapi/lms-v1.yaml` (planned) | LMS API schemas |

### 2.2 Entity list

| # | Entity | Type | Purpose | Status |
| --- | --- | --- | --- | --- |
| 1 | LEAVE_REQUEST | Transaction | One full-day leave request of one employee for an inclusive date range: type, dates, generated days, request date and submission time, status and decision fields; never discarded or deleted; no two active Submitted or Approved requests of one employee overlap (BRD §9.1, D-04, D-32, D-84, D-164) | Not started |
| – | AUDIT_ENTRY | History | Defined in the anchor §2.5; LMS records and fields audited in §3.2 | Defined in the anchor |

Not LMS entities: employee details, date of joining, profile status, reporting line and approver (EIMS, read through INT-03 and INT-04 on every request, D-147); attendance (AMS, INT-06); the approver of a waiting request (resolved at read time, D-123 (5)); "Also away", tiles and dashboard counts (computed at read time, LMS0010, LMS0040, LMS0090). No outbox, job lock or other system table (D-162).

