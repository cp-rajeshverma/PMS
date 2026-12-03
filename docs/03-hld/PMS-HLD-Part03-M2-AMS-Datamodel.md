# PMS – HLD Part03-M2: Attendance Management System (AMS) Data Model

Document ID: PMS-HLD-Part03-M2-AMS-Datamodel-v1.0
Module: Attendance Management System (AMS) – AMS service, database `ams`
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 03-Dec-2026 | Rajesh Verma | First draft of §1–§2, based on PMS-BRD-M2-AMS v1.0 (D-107), PMS-HLD-Part03-Datamodel v1.0 rev 0.6, PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.10 and the EIMS data model as pattern; AMS data-model design answers of 3 Dec 2026 – hours as a generated column, time checks in the database, reopened flag as a boolean, five reviews (D-157) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 03-Dec-2026 | §1–§2 approved (D-157) |
| Product owner | Rajesh Verma | 03-Dec-2026 | §1–§2 approved (D-157) |
| Data / DB lead | | | |
| Dev lead | | | |

## 2. Introduction

This document defines the entities owned by the Attendance Management System (AMS) service in the `ams` database: columns, keys, constraints, relationships, classification, volumetrics and retention. Conventions, common columns (§2.4), the common audit entry (§2.5), data ownership and cross-service consistency are in the Part03 anchor and are not repeated here. It follows the structure and depth of PMS-HLD-Part03-M1-EIMS-Datamodel.

Reading rules:

- Business statuses and transitions stay in PMS-BRD-M2-AMS §6.1; this document defines only how they are stored. The functions that read and write each entity are in PMS-HLD-Part02-M2-AMS-Functional (§3.2.n.5.6 of each function) and are referenced by function id.
- Column types are those of the chosen database, PostgreSQL 18 (anchor §2, D-115); constraint and index names follow anchor §2.3. Common columns are listed in each entity table as "common columns (anchor §2.4)" and only described where this module adds a rule.
- Columns are defined only here (D-43); no foreign key leaves the `ams` database. Employees are referenced by Employee Id and resolved through EIMS (INT-03, INT-04); salary records reference attendance by its id in `sms` (anchor §2.2, §5). AMS keeps no copy of other services' data, in a table or in memory (OI-P03-03, D-147).
- AUDIT_ENTRY is defined once in the anchor §2.5; §3.3 lists only which AMS records and fields are audited.
- Rules the database backs up are named per entity; the service checks them first and returns the field messages of PMS-HLD-Part02-M2-AMS §4.5. Rules that need today's date, another service or the caller are left to the service.
- Sample data in §6.1 is synthetic; it contains no real personal data (R-04).
- Every diagram keeps a text-version table.

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD-M2-AMS v1.0 (§6.1 attendance lifecycle, §8 rules VR-AMS-01 to 07 and BR-AMS-01 to 06, §9.1 Attendance, §13 volumetrics); PMS-BRD anchor v1.0 (BR-CMN rules, §8.1 volumetrics); PMS-BRD-M5-SUP v1.0 (FR-ADM-101 to 105 audit) | Status lifecycle, data requirements, rules, volumetrics (approved baseline, D-107) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.6 | Ownership (§2.2), conventions (§2.3), common columns (§2.4), common audit entry (§2.5), entity index (§3.2), cross-service data (§5), classification (§6), volumetrics and the JOB-AMS-01 clean-up rule (§7), schema management and control rows (§8) |
| 3 | PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.10 | Functions AMS0010 to AMS0130 that use these entities; high-level ER (§3.1.3), status handling (§3.1.4), outbox relay, event schemas and JOB-AMS-01 (§3.2.9), API inventory (§4.2), error catalogue (§4.5), requirements handed to this document (§5.3) |
| 4 | PMS-HLD-Part03-M1-EIMS-Datamodel v1.0 rev 0.5 | Pattern of this document |
| 5 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 | Data architecture and backups (§12), outbox and job lock (§8.3), volumetrics (§17) |
| 6 | Decision log and ADRs | D-01 to D-157; ADR-001 to ADR-006 (ADR-006 outbox, idempotent consumer and nightly reconciliation) |
| 7 | API and event contracts `contracts/openapi/ams-v1.yaml`, `contracts/events/ams.attendance.approved-v1.json`, `contracts/events/ams.attendance.reopened-v1.json` (planned) | AMS API schemas and event schemas v1 (D-153) |

### 2.2 Entity list

| # | Entity | Type | Purpose | Status |
| --- | --- | --- | --- | --- |
| 1 | ATTENDANCE | Transaction | One working day of one employee: work date, from and to time, hours, status, decision fields and the reopened flag; at most one active entry per employee and date (BRD §9.1, D-03, D-77, D-149, D-155) | Draft |
| 2 | OUTBOX_EVENT | Log | Attendance events written in the decision transaction and published in write order by the outbox relay; sent rows kept 90 days (anchor §7, ADR-006, D-153) | Draft |
| 3 | JOB_LOCK | Control | Two rows: the outbox-relay lease (one active publisher) and the JOB-AMS-01 lock (one clean-up run at a time) (anchor §3.2, D-153) | Draft |
| – | AUDIT_ENTRY | History | Defined in the anchor §2.5; AMS records and fields audited in §3.3 | Defined in the anchor |

Not AMS entities: employee details, reporting line and approver (EIMS, read through INT-03 and INT-04 on every request, D-147); leave (LMS, INT-06); salary records and their status (SMS, INT-10); the approver of a waiting entry (resolved at read time, D-123 (5)); dashboard counts (computed at read time, AMS0130).

## 3. Database design

Drafted entity by entity in reviews R2 to R4.
