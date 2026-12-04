# PMS – HLD Part03-M4: Salary Management System (SMS) Data Model

Document ID: PMS-HLD-Part03-M4-SMS-Datamodel-v1.0
Module: Salary Management System (SMS) – SMS service, database `sms`
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2, based on PMS-BRD-M4-SMS v1.0 (D-107), PMS-HLD-Part03-Datamodel v1.0 rev 0.8, PMS-HLD-Part02-M4-SMS-Functional v1.0 rev 0.9 and the AMS, LMS and EIMS data models as pattern; SMS data-model design answers of 4 Dec 2026 – hours and amount as generated columns from the copied times and the copied rate, void date in its own column, the one-non-voided-record backstop as a partial unique index, five reviews (D-182) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§2 approved (D-182) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§2 approved (D-182) |
| Data / DB lead | | | |
| Dev lead | | | |

## 2. Introduction

This document defines the entities owned by the Salary Management System (SMS) service in the `sms` database: columns, keys, constraints, relationships, classification, volumetrics and retention. Conventions, common columns (§2.4), the common audit entry (§2.5), data ownership and cross-service consistency are in the Part03 anchor and are not repeated here. It follows the structure and depth of PMS-HLD-Part03-M2-AMS-Datamodel, above all for the system tables.

Reading rules:

- Business statuses and transitions stay in PMS-BRD-M4-SMS §6.1; this document defines only how they are stored. The functions that read and write each entity are in PMS-HLD-Part02-M4-SMS-Functional (§3.2.n.5.6 of each function) and are referenced by function id.
- Column types are those of the chosen database, PostgreSQL 18 (anchor §2, D-115); constraint and index names follow anchor §2.3. Common columns are listed in the entity table as "common columns (anchor §2.4)" and only described where this module adds a rule.
- Columns are defined only here (D-43); no foreign key leaves the `sms` database. Employees are referenced by Employee Id and resolved through EIMS (INT-03 to INT-05); attendance is referenced by its id and the values a salary record needs are copied into it when it is generated – from the approved event or the reconciliation read (anchor §2.2, §5). SMS keeps no replicated table and no in-memory copy of other services' data (OI-P03-03, D-147).
- System tables (ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH, JOB_LOCK) have none of the common columns and are not audited (anchor §2.3, §2.5). AUDIT_ENTRY is defined once in the anchor §2.5; the audit list lists only which SMS records and fields are audited.
- Rules the database backs up are named per entity; the service checks them first and returns the codes of PMS-HLD-Part02-M4-SMS §4.5. Rules that need another service, the caller or the event order are left to the service.
- Sample data in §6.1 is synthetic; it contains no real personal data and no real wage figures (R-04).
- Every diagram keeps a text-version table.

**Settled in this document (D-182).**

- **Hours and amount (prompt item (a)).** `day_hours` is a generated stored column computed from the copied from and to time, as the AMS hours (D-157); `day_wage_amount` is a generated stored column, `round(day_hours × day_wage_rate, 2)` – for the positive values of PMS this rounds half up (BR-SMS-05, D-90). The service writes neither, so hours, rate and amount on a record can never disagree; totals are sums of the stored amounts (BR-SMS-05).
- **Attendance from and to time (OI-P03-02, data side).** Two `time` columns copied when the record is generated, from the approved event (D-147) or the API-AMS-11 row (D-173, D-179); never changed. The data side of OI-P03-02 is settled with this document.
- **Void date.** The void reason is the common `remarks` column (BRD §9.1); the void time is its own column `voided_at` – the reopen time of the event or the reconciliation time – so `approver_id` and `approved_at` keep the last approve or Keep as is decision (D-90).
- **One non-voided record per attendance (prompt item (b), BR-SMS-01, D-25, NFR-06).** A partial unique index on `attendance_id` for rows whose status is not VOIDED, as the AMS one-active-entry key (D-158): two simultaneous creates for one attendance cannot both succeed. The same index serves the INT-10 read, the consumers and the reconciliation lookup by attendance id.
- **Review grouping.** R1 §1–§2 · R2 §3.1 SALARY_RECORD · R3 §3.2 ATTENDANCE_APPLIED_VERSION and §3.3 PROCESSED_EVENT · R4 §3.4 RECONCILIATION_RUN, §3.5 RECONCILIATION_MISMATCH and §3.6 JOB_LOCK · R5 §3.7 audit list and §4–§6.

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD-M4-SMS v1.0 (§6.1 salary record lifecycle, §8 rules VR-SMS-01 to 04 and BR-SMS-01 to 13, §9.1 Salary record, §13 volumetrics); PMS-BRD anchor v1.0 (BR-CMN rules, §8.1 volumetrics); PMS-BRD-M5-SUP v1.0 (FR-ADM-101 to 105 audit) | Status lifecycle, data requirements, rules, volumetrics (approved baseline, D-107) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.8 | Ownership (§2.2), conventions (§2.3), common columns (§2.4), common audit entry (§2.5), entity index (§3.2), cross-service data (§5), classification (§6), volumetrics and clean-up (§7), schema management (§8), OI-P03-02 (§9.1) |
| 3 | PMS-HLD-Part02-M4-SMS-Functional v1.0 rev 0.9 | Functions SMS0010 to SMS0120 that use these entities; high-level ER (§3.1.3), status handling (§3.1.4), API inventory (§4.2), events consumed (§4.3), JOB-CMN-01 (§4.4), error catalogue (§4.5), requirements handed to this document (§5.3) |
| 4 | PMS-HLD-Part03-M2-AMS-Datamodel v1.0 rev 0.5 (JOB_LOCK layout and lease rule §3.3, D-160); PMS-HLD-Part03-M3-LMS-Datamodel v1.0 rev 0.3; PMS-HLD-Part03-M1-EIMS-Datamodel v1.0 rev 0.5 | Pattern of this document |
| 5 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 | Data architecture and backups (§12), volumetrics (§17), load tests (§14) |
| 6 | Decision log and ADRs | D-01 to D-182; ADR-001 to ADR-006 (ADR-006 outbox, idempotent consumer and reconciliation) |
| 7 | API contract `contracts/openapi/sms-v1.yaml` (planned); event schemas `contracts/events/ams.attendance.approved-v1.json`, `ams.attendance.reopened-v1.json` | SMS API schemas; the event fields copied into SALARY_RECORD |

### 2.2 Entity list

| # | Entity | Type | Purpose | Status |
| --- | --- | --- | --- | --- |
| 1 | SALARY_RECORD | Transaction | One salary record per approved attendance day: copied attendance values, generated hours, copied rate, generated amount, status, decision fields, dispute remark, Keep as is explanation, void reason and date; never deleted; at most one non-voided record per attendance (BRD §9.1, D-05, D-25, D-90) | Draft |
| 2 | ATTENDANCE_APPLIED_VERSION | Control | One row per attendance whose event or reconciliation was applied: the last applied attendance version; its row lock serialises two SMS instances on one attendance (Part02 anchor §6.2, D-122) | Draft |
| 3 | PROCESSED_EVENT | Log | One row per consumed event id; deleted after 90 days by the last step of JOB-CMN-01 (D-128) | Draft |
| 4 | RECONCILIATION_RUN | Log | One row per nightly run: start, end, result, counts, failing step, flow reference; last finished run on the Admin dashboard (D-179) | Draft |
| 5 | RECONCILIATION_MISMATCH | Log | One row per mismatch found by a run, linked to the run (FR-SMS-044, D-179) | Draft |
| 6 | JOB_LOCK | Control | One row per job: the JOB-CMN-01 lease; layout and lease rule of JOB_LOCK (ams) (D-160) | Draft |
| – | AUDIT_ENTRY | History | Defined in the anchor §2.5; SMS records and fields audited in §3.7 | Defined in the anchor |

Not SMS entities: employee details, reporting line, approver and approvees (EIMS, read through INT-03 and INT-04 on every request, D-147); the current hourly wage rate (EIMS, INT-05 – copied into a record only as that record's own value, BR-SMS-02); attendance itself (AMS; events INT-01, INT-02 and API-AMS-11); the approver of a waiting record (resolved at read time, D-123 (5)); tiles, totals, team totals and dashboard counts (computed at read time, SMS0010, SMS0040, SMS0120). No outbox: SMS publishes no events (PMS-HLD-Part02-M4-SMS §4.3).

## 3. Database design

Drafted review by review (R2 to R5).

## 4. ER diagram

Drafted in R5.

## 5. Module volumetrics & retention

Drafted in R5.

## 6. Appendix

Drafted in R5.
