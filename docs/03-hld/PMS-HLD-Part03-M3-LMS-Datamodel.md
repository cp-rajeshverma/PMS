# PMS – HLD Part03-M3: Leave Management System (LMS) Data Model

Document ID: PMS-HLD-Part03-M3-LMS-Datamodel-v1.4
Module: Leave Management System (LMS) – LMS service, database `lms`
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2, based on PMS-BRD-M3-LMS v1.0 (D-107), PMS-HLD-Part03-Datamodel v1.0 rev 0.7, PMS-HLD-Part02-M3-LMS-Functional v1.0 rev 0.8 and the AMS and EIMS data models as pattern; LMS data-model design answers of 4 Dec 2026 – leave days as a generated column, overlap backstop as an exclusion constraint, no further index, three reviews (D-170) |
| 1.0 | 0.2 | 04-Dec-2026 | Rajesh Verma | §3.1 LEAVE_REQUEST drafted: 18 columns with generated days, request date and submission time, exclusion constraint against overlapping Submitted or Approved requests, type, status, date-order, decision-field, remarks and is_active checks, no further index, classification (D-171) |
| 1.0 | 0.3 | 04-Dec-2026 | Rajesh Verma | §3.2 audit list, §4 ER diagram, §5 volumetrics, §6 sample data (submit, overlap refused, reject, fix and approve, cancel), open items (none) and items brought forward drafted; all sections reviewed (D-172) |
| 1.0 | 0.4 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): current revisions in the reference documents; OI-P03-01 reference closed |
| 1.0 | 0.5 | 09-Dec-2026 | Rajesh Verma | Alignment with no foreign keys (D-201): wording of the scope note; no foreign-key constraint existed in this module |
| 1.0 | 0.6 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): reference row for OI-P02M3-01 shown as closed |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.1 (D-218): BRD reference updated to the approved baseline v1.1 (D-217); no design change |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.2 (D-227): BRD reference updated to v1.5 (D-225); no design change |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.3 (D-229): BRD reference updated to v1.6; no design change |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.4 (D-234): no design change |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§2 approved (D-170); §3.1 LEAVE_REQUEST approved (D-171); audit list and §4–§6 approved, all sections reviewed (D-172) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§2 approved (D-170); §3.1 LEAVE_REQUEST approved (D-171); audit list and §4–§6 approved, all sections reviewed (D-172) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Data / DB lead | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction

This document defines the entities owned by the Leave Management System (LMS) service in the `lms` database: columns, keys, constraints, relationships, classification, volumetrics and retention. Conventions, common columns (§2.4), the common audit entry (§2.5), data ownership and cross-service consistency are in the Part03 anchor and are not repeated here. It follows the structure and depth of PMS-HLD-Part03-M2-AMS-Datamodel.

Reading rules:

- Business statuses and transitions stay in PMS-BRD-M3-LMS §6.1; this document defines only how they are stored. The functions that read and write each entity are in PMS-HLD-Part02-M3-LMS-Functional (§3.2.n.5.6 of each function) and are referenced by function id.
- Column types are those of the chosen database, PostgreSQL 18 (anchor §2, D-115); constraint and index names follow anchor §2.3. Common columns are listed in the entity table as "common columns (anchor §2.4)" and only described where this module adds a rule.
- Columns are defined only here (D-43); no foreign key is used (D-201) and none leaves the `lms` database. Employees are referenced by Employee Id and resolved through EIMS (INT-03, INT-04); attendance stays in AMS and is checked through INT-06 (anchor §2.2, §5). LMS keeps no copy of other services' data, in a table or in memory (OI-P03-03, D-147).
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
| 1 | PMS-BRD-M3-LMS v1.6 (§6.1 leave request lifecycle, §8 rules VR-LMS-01 to 07 and BR-LMS-01 to 09, §9.1 Leave, §13 volumetrics); PMS-BRD anchor v1.6 (BR-CMN rules, §8.1 volumetrics); PMS-BRD-M5-SUP v1.6 (FR-ADM-101 to 105 audit) | Status lifecycle, data requirements, rules, volumetrics (approved baseline, D-217) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 | Ownership (§2.2), conventions (§2.3), common columns (§2.4), common audit entry (§2.5), entity index (§3.2), cross-service data (§5), classification (§6), volumetrics (§7), schema management (§8) |
| 3 | PMS-HLD-Part02-M3-LMS-Functional v1.0 rev 0.11 | Functions LMS0010 to LMS0090 that use these entities; high-level ER (§3.1.3), status handling (§3.1.4), API inventory (§4.2), error catalogue (§4.5), requirements handed to this document (§5.3) |
| 4 | PMS-HLD-Part03-M2-AMS-Datamodel v1.0 rev 0.8; PMS-HLD-Part03-M1-EIMS-Datamodel v1.0 rev 0.9 | Pattern of this document |
| 5 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Data architecture and backups (§12), volumetrics (§17), load tests (§14) |
| 6 | Decision log and ADRs | D-01 to D-170; ADR-001 to ADR-006 |
| 7 | API contract `contracts/openapi/lms-v1.yaml` (planned) | LMS API schemas |

### 2.2 Entity list

| # | Entity | Type | Purpose | Status |
| --- | --- | --- | --- | --- |
| 1 | LEAVE_REQUEST | Transaction | One full-day leave request of one employee for an inclusive date range: type, dates, generated days, request date and submission time, status and decision fields; never discarded or deleted; no two active Submitted or Approved requests of one employee overlap (BRD §9.1, D-04, D-32, D-84, D-164) | Approved |
| – | AUDIT_ENTRY | History | Defined in the anchor §2.5; LMS records and fields audited in §3.2 | Defined in the anchor |

Not LMS entities: employee details, date of joining, profile status, reporting line and approver (EIMS, read through INT-03 and INT-04 on every request, D-147); attendance (AMS, INT-06); the approver of a waiting request (resolved at read time, D-123 (5)); "Also away", tiles and dashboard counts (computed at read time, LMS0010, LMS0040, LMS0090). No outbox, job lock or other system table (D-162).

## 3. Database design

### 3.1 LEAVE_REQUEST (Approved)

**Purpose:** One row per leave request of one employee for an inclusive range of calendar days: type, dates, generated days, request date, last submission time, status and decision fields (BRD §9.1). Created Submitted by LMS0020 (submit, API-LMS-03); type and dates changed and status set back to Submitted by LMS0020 (resubmit, API-LMS-04); status changed by LMS0030 (cancel), LMS0050 (approve) and LMS0060 (reject); read by LMS0010, LMS0040, LMS0070, LMS0080 and LMS0090. Never discarded or deleted (D-85, BR-CMN-06).

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| id | uuid | N | PK | generated by the service | Surrogate key (anchor §2.3); the request id in APIs (`/leave-requests/{id}`) |
| employee_id | varchar(7) | N | EX (with the date range) | | Owner, taken from the caller's token (D-164); Employee Id of EIMS, no foreign key across databases (anchor §2.2); never changed |
| leave_type | varchar(10) | N | | | `CASUAL`, `SICK`, `EARNED` (VR-LMS-05, D-04); may change on resubmit (D-84) |
| from_date | date | N | EX (with to_date) | | First day of leave, inclusive, IST date (BR-CMN-18); VR-LMS-02 (not before the date of joining – checked by the service, which needs EIMS); no limit on past or future (D-84); may change on resubmit |
| to_date | date | N | EX (with from_date) | | Last day of leave, inclusive, on or after from_date (VR-LMS-01); may change on resubmit |
| days | integer | N | | generated | Generated stored column: to_date − from_date + 1, calendar days with weekends (BR-LMS-01, D-32, D-170); never written by the service; month and year splits (BR-LMS-08) computed in the reads |
| request_date | date | N | | | IST date of the first submission (BRD "Request Date", shown as "Requested"); set on create, never updated – the resubmit statement does not include it (BR-LMS-07, D-171) |
| submitted_at | timestamptz | N | | | When the request was last submitted (BRD "Submitted Date"); set on create and on every resubmit (BR-LMS-07), kept after the decision |
| status | varchar(20) | N | | `SUBMITTED` | Common column: `SUBMITTED`, `APPROVED`, `REJECTED`, `CANCELLED` (BRD §6.1); no draft (D-32) |
| approver_id, approved_at, remarks | common columns (anchor §2.4) | Y | | | Decision of an approval or rejection (LMS0050, LMS0060): approver_id the Employee Id or Admin user name, approved_at the decision time, remarks the rejection reason (BR-CMN-02, BR-CMN-03); cleared by a resubmit (D-164), the audit keeps the earlier values; never set while waiting or after a cancel (D-123 (5)) |
| is_active | boolean | N | | true | Common column, always true in the POC: leave is never discarded (D-85); kept for the anchor's common-column set, held true by a check (D-171) |
| created_by, created_at, updated_by, updated_at, row_version | common columns (anchor §2.4) | | | | created_by is the owner's Employee Id; updated_by the owner (resubmit, cancel) or the approver; row_version 1 on creation, + 1 per change, = the command version (anchor §6.1 of Part02) |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_leave_request | PK | id | Surrogate key |
| ex_leave_request_no_overlap | EXCLUDE (GiST) | employee_id with =, inclusive date range of from_date and to_date with overlap; where is_active and status in (`SUBMITTED`, `APPROVED`) | No two active Submitted or Approved requests of one employee share a date – backstop of VR-LMS-03, also for two submissions at the same moment (D-164, D-170); Rejected and Cancelled requests do not count, so a fix can reuse its own dates; needs the `btree_gist` extension; its GiST index serves the per-employee and date-range reads (below) |
| ck_leave_request_employee_id | CHECK | employee_id | Matches `EMP` followed by 4 digits (as EIMS and AMS) |
| ck_leave_request_leave_type | CHECK | leave_type | `CASUAL`, `SICK`, `EARNED` (VR-LMS-05) |
| ck_leave_request_status | CHECK | status | `SUBMITTED`, `APPROVED`, `REJECTED`, `CANCELLED` |
| ck_leave_request_date_order | CHECK | from_date, to_date | to_date ≥ from_date (VR-LMS-01); gives days ≥ 1 |
| ck_leave_request_decision | CHECK | status, approver_id, approved_at | `APPROVED` and `REJECTED` rows have approver_id and approved_at; `SUBMITTED` and `CANCELLED` rows have neither (D-123 (5), D-164, as D-158) |
| ck_leave_request_remarks | CHECK | status, remarks | `REJECTED` rows have remarks (BR-CMN-03); `SUBMITTED` and `CANCELLED` rows have none (cleared on resubmit) |
| ck_leave_request_is_active | CHECK | is_active | is_active is true – no discard in the POC (D-85, D-171) |

Index plan (D-170): no further index in the POC. The GiST index of `ex_leave_request_no_overlap` holds the active Submitted and Approved rows by employee and date range and serves the overlap check (LMS0020), "Also away" (LMS0040), the INT-06 leave-dates read (LMS0070) and the approval items and waiting counts (LMS0040, LMS0050, LMS0090, Submitted rows of the approvees' Employee Ids). Reads that include Rejected or Cancelled rows – my leave (LMS0010), team History (LMS0040), the INT-09 read (LMS0080), the rejected to-do items (LMS0090) – read one employee's or a manager's few reports' rows, at most a few dozen each, from about 3,600 rows after 3 years. An index is added only if a load test (Part01 §14) misses NFR-01.

Rules left to the service, because they need today's date, another service or the caller: VR-LMS-02 (from date not before the date of joining, INT-03), VR-LMS-04 (attendance on a date, INT-06), VR-LMS-06 (profile approved), BR-LMS-04 to 06 and the status-transition and approver rules (PMS-HLD-Part02-M3-LMS §3.1.4), BR-LMS-07 (request_date never changed – the update statements do not include it), BR-LMS-09 ("Also away", computed).

**Relationships**

| Related entity | Cardinality | Via column | Same service / cross-service |
| --- | --- | --- | --- |
| Employee (EIMS) | 0..n : 1 | employee_id | Cross-service, no foreign key; details, approver and approvees read through INT-03, INT-04 on every request (D-147) |
| AUDIT_ENTRY | 1 : 0..n | record_type `LEAVE_REQUEST`, record_id = id | Same (lms), no foreign key (anchor §2.5) |
| Attendance (AMS) | none – the same date cannot carry both | employee_id and dates | Cross-service check INT-06 (AMS0110, LMS0070) at submit and save, re-checked at approval in both modules (D-147, D-166) |

**Data classification** (classes of anchor §6)

| Column(s) | Classification | Protection |
| --- | --- | --- |
| All columns | Internal – leave data, the Sick type included, is not sensitive (D-87) | Returned only within the data scope: the owner, the owner's current manager, the Admin for the top-level employee (D-58); system reads by service token (INT-06, INT-09) return dates, types and statuses only; ids, dates, types and statuses may appear in logs; remarks never logged (Part01 §10.8) |

**Volumetrics & retention:** about 100 requests a month (about 1 per employee, BRD §13), about 1,200 a year and about 3,600 after 3 years (anchor §7); under 2 MB with the index after 3 years. Never deleted (BR-CMN-06); no archival.

**Notes:**

1. **Status handling.** The transitions of BRD §6.1 are made by the functions of PMS-HLD-Part02-M3-LMS §3.1.4, each under the row lock with the version check on row_version; the database checks the allowed codes and the field combinations above.
2. **Generated days (D-170).** The database computes days whenever a date changes, so tiles, lists, the inbox and the History never differ from the dates.
3. **Resubmit (D-164).** A resubmit may change type and dates, sets status `SUBMITTED` and a new submitted_at, and clears approver_id, approved_at and remarks; request_date is kept. The exclusion constraint does not compare the request with its own Rejected row, because a Rejected row is outside its condition.
4. **Concurrency.** Commands lock the row and compare row_version (LMS-CON-001); two overlapping submissions of one employee race on the exclusion constraint, and the loser gets LMS-VAL-006 (D-164).
5. **Not stored.** The approver of a waiting request (resolved at read time), the employee's name, "Also away", tiles, month and year splits and counts – all derived when read.

### 3.2 Audit list (AUDIT_ENTRY, anchor §2.5) (Approved)

AUDIT_ENTRY is defined in the anchor §2.5 and not repeated. LMS writes the entries below in the same local transaction as the change, one per changed field; `process` is the API id of the function, `changed_by` the acting Employee Id or Admin user name, `changed_at` the time of the change (as the AMS and EIMS lists, D-160, D-140).

| Record type | record_id | Field (`field`) | Written when (process) | Values |
| --- | --- | --- | --- | --- |
| LEAVE_REQUEST | id | `created`, then one entry per initial value: leave_type, from_date, to_date, status | Submit a new request (API-LMS-03) | Old value empty |
| LEAVE_REQUEST | id | leave_type, from_date, to_date (only those changed) | Resubmit (API-LMS-04) | Old and new value |
| LEAVE_REQUEST | id | `status`, with `remarks` when set | Resubmit (API-LMS-04), cancel (API-LMS-05), approve (API-LMS-07), reject (API-LMS-08) | Old and new status; rejection remarks |

Not audited (D-172): id and employee_id (never change); days (generated from the audited dates); request_date (set once on creation, the same day as the `created` entry); submitted_at, approver_id and approved_at – the entry's `changed_by` and `changed_at` record who submitted or decided and when; remarks cleared on resubmit (the earlier value stays in the rejection's `status` entry); is_active (always true); the common columns created_by to row_version. The history of one request is extracted by `ix_audit_entry_record` (anchor §2.5, ADM0020).

## 4. ER diagram

LMS entities with their keys and main columns (full column list in §3.1); entities of other services are stubs with the key that links them to LMS. Dotted lines are references without a foreign key (anchor §2.2).

```mermaid
erDiagram
  LEAVE_REQUEST ||..o{ AUDIT_ENTRY : "is recorded by"
  EMPLOYEE ||..o{ LEAVE_REQUEST : "owns (employee_id, eims)"
  LEAVE_REQUEST {
    uuid id PK
    varchar employee_id "EX with the date range"
    varchar leave_type "CASUAL SICK EARNED"
    date from_date "inclusive, IST"
    date to_date "on or after from_date"
    integer days "generated"
    date request_date "first submission, never changed"
    timestamptz submitted_at "every submission"
    varchar status "SUBMITTED APPROVED REJECTED CANCELLED"
    varchar approver_id "set only with a decision"
    boolean is_active "always true"
    integer row_version
  }
  AUDIT_ENTRY {
    uuid id PK
    varchar record_type "LEAVE_REQUEST"
    varchar record_id "request id"
  }
  EMPLOYEE {
    varchar employee_id "stub, eims"
  }
  ATTENDANCE {
    date work_date "stub, ams, checked by INT-06"
  }
```

**Text version of the diagram**

| Entity | Related entity | Relationship (verb) | Cardinality | Same / cross-service |
| --- | --- | --- | --- | --- |
| AUDIT_ENTRY | LEAVE_REQUEST | records each change (record_type, record_id) | 0..n : 1 | Same (lms), no foreign key (anchor §2.5) |
| LEAVE_REQUEST | EMPLOYEE | belongs to (employee_id held in lms); no two active Submitted or Approved requests of one employee overlap | 0..n : 1 | Cross-service, no foreign key; read through INT-03, INT-04 (anchor §5) |
| LEAVE_REQUEST | ATTENDANCE | checked against on the same employee and date; no stored reference | – | Cross-service check INT-06 (AMS0110, LMS0070), re-checked at approval in both modules (anchor §5, D-147) |

## 5. Module volumetrics & retention

Figures from PMS-BRD-M3-LMS §13 and the anchor §7 (about 100 employees, about one request per employee a month, 0 % growth, 20 % headroom).

| Entity | Initial volume | Growth (per month) | 3-year volume | Retention | Archival / purge approach |
| --- | --- | --- | --- | --- | --- |
| LEAVE_REQUEST | 0 | About 100 | About 3,600 | Never deleted (BR-CMN-06) | None |
| AUDIT_ENTRY (lms part) | 0 | About 700 (estimate: about 7 entries per request – creation with 4 initial values, decision, an occasional resubmit or cancel) | About 25,000 | As long as the record (FR-ADM-103) | None |

The lms database stays under 20 MB in year 3; no archival is needed (Part01 §17).

## 6. Appendix

### 6.1 Sample data – submit, overlap refused, reject, fix and approve, cancel

Synthetic data only (R-04). Ravi Test (EMP0002) reports to Kiran Sample (EMP0001). Times in IST; stored in UTC.

| # | When | Action / actor | Entities affected |
| --- | --- | --- | --- |
| 1 | 04-Jan-2027 10:00 | Ravi submits Earned leave 22- to 26-Jan (API-LMS-03) | LEAVE_REQUEST l-1 SUBMITTED, days 5 (generated), request_date 2027-01-04, submitted_at set, version 1; audit `created` + leave_type, from_date, to_date, status |
| 2 | 04-Jan-2027 10:00 | A second tab submits Casual leave 26- to 27-Jan at the same moment (API-LMS-03) | Refused by `ex_leave_request_no_overlap` – 26-Jan already in l-1; LMS-VAL-006; nothing stored |
| 3 | 05-Jan-2027 09:00 | Kiran rejects l-1 with remarks "Team release on 26-Jan" (API-LMS-08) | l-1 REJECTED, approver_id EMP0001, approved_at set, remarks set, version 2; audit `status` with the remarks |
| 4 | 05-Jan-2027 12:00 | Ravi fixes l-1 to 22- to 24-Jan and resubmits (API-LMS-04) | l-1 SUBMITTED, days 3, submitted_at new, request_date kept 2027-01-04, approver_id, approved_at and remarks cleared, version 3; audit to_date and `status` |
| 5 | 06-Jan-2027 09:15 | Kiran approves l-1 (API-LMS-07; AMS shows no attendance on 22- to 24-Jan) | l-1 APPROVED, approver_id EMP0001, approved_at set, version 4; audit `status` |
| 6 | 10-Jan-2027 08:00 | Ravi submits Sick leave 12-Jan (API-LMS-03) and cancels it at 09:00 (API-LMS-05) | l-2 SUBMITTED, days 1, version 1, then CANCELLED, version 2; audit `created` + values, then `status`; 12-Jan free again for attendance |

Rows after step 6 (selected columns):

| Table | Row |
| --- | --- |
| LEAVE_REQUEST | l-1 · EMP0002 · EARNED · 2027-01-22 · 2027-01-24 · days 3 · request_date 2027-01-04 · APPROVED · approver_id EMP0001 · is_active true · row_version 4 |
| LEAVE_REQUEST | l-2 · EMP0002 · SICK · 2027-01-12 · 2027-01-12 · days 1 · request_date 2027-01-10 · CANCELLED · approver_id empty · is_active true · row_version 2 |

In step 4 the exclusion constraint does not compare l-1 with itself: the old dates were on a Rejected row, outside its condition (VR-LMS-03 "own earlier dates do not count", D-84). An INT-06 read by AMS for January after step 6 returns 22, 23 and 24-Jan as EARNED APPROVED and nothing for 12-Jan (LMS0070).

### 6.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| – | None of this document; the LMS business item stays with PMS-HLD-Part02-M3-LMS §5.2 (OI-P02M3-01) | – | – |

### 6.3 Items brought forward

Not in the template; records how this document settled the items handed over by its prompt (as in the EIMS and AMS data models).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) LEAVE_REQUEST columns – days, request date, submission time, is_active | PMS-HLD-Part02-M3-LMS §5.3; BR-LMS-01, BR-LMS-07; D-85 | Days as a generated column (D-170); request_date `date` set once and submitted_at on every submission; is_active kept and held true by a check (D-171) |
| (b) Overlap backstop | VR-LMS-03, D-164 | Exclusion constraint `ex_leave_request_no_overlap` on active Submitted and Approved rows, `btree_gist` extension (D-170, D-171) |
| (c) Checks | VR-LMS-01, VR-LMS-05, BRD §6.1, D-158 | Leave type, status, date order, decision fields, remarks and is_active checks (D-171) |
| (d) Index plan | Part02-M3-LMS reads, Part01 §14 | Primary key and the exclusion constraint's GiST index only; more only after a load-test miss (D-170, D-171) |
| (e) Audit list | Anchor §2.5 | LEAVE_REQUEST creation, type and dates, status with remarks; submission and decision recorded by changed_by and changed_at as AMS (D-172) |
| No outbox, job lock or other system table | Anchor §2.2; PMS-HLD-Part02-M3-LMS §4.3, §4.4 | Confirmed (D-162, D-170) |
| OI-P03-01 Part01 §12 and §17 alignment | Part03 anchor §9.1 | Closed (D-195) at the set consistency check – Part01 §12 and §17 aligned |
| OI-P03-02 attendance times in salary records | Part03 anchor §9.1 | Not an LMS item; stays with PMS-HLD-Part03-M4-SMS |
| OI-P02M3-01 | PMS-HLD-Part02-M3-LMS §5.2 | Closed (D-213); no data-model impact |

