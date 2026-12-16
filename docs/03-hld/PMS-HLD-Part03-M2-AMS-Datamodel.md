# PMS – HLD Part03-M2: Attendance Management System (AMS) Data Model

Document ID: PMS-HLD-Part03-M2-AMS-Datamodel-v1.4
Module: Attendance Management System (AMS) – AMS service, database `ams`
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 03-Dec-2026 | Rajesh Verma | First draft of §1–§2, based on PMS-BRD-M2-AMS v1.0 (D-107), PMS-HLD-Part03-Datamodel v1.0 rev 0.6, PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.10 and the EIMS data model as pattern; AMS data-model design answers of 3 Dec 2026 – hours as a generated column, time checks in the database, reopened flag as a boolean, five reviews (D-157) |
| 1.0 | 0.2 | 03-Dec-2026 | Rajesh Verma | §3.1 ATTENDANCE drafted: 18 columns with generated hours and the reopened flag, partial unique key on employee and work date for active rows, time and status checks, no further index, classification (D-158) |
| 1.0 | 0.3 | 03-Dec-2026 | Rajesh Verma | §3.2 OUTBOX_EVENT drafted: event id as key, identity sequence for the write order, foreign key to ATTENDANCE, envelope as jsonb, sent time, partial index on unsent rows, no attempt columns (D-159) |
| 1.0 | 0.4 | 03-Dec-2026 | Rajesh Verma | §3.3 JOB_LOCK (two lease rows, conditional-update lease on the database clock, pattern for SMS) and the AMS audit list drafted; PMS-HLD-Part02-M2-AMS audit columns aligned with the list (rev 0.11) (D-160) |
| 1.0 | 0.5 | 03-Dec-2026 | Rajesh Verma | §4 ER diagram, §5 volumetrics, §6 sample data (entry to re-approval after a reopen), open items (none) and items brought forward drafted; all sections drafted (D-161) |
| 1.0 | 0.6 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): current revisions in the reference documents; OI-P03-01 reference closed |
| 1.0 | 0.7 | 09-Dec-2026 | Rajesh Verma | Alignment with no foreign keys (D-201): the outbox reference to ATTENDANCE is written in the same transaction and has no foreign-key constraint; FK mark and constraint row removed |
| 1.0 | 0.8 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): reference row for OI-P02M2-01 to 03 shown as closed |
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
| Architect | Rajesh Verma (Enterprise Architect) | 03-Dec-2026 | §1–§2 approved (D-157); §3.1 ATTENDANCE approved (D-158); §3.2 OUTBOX_EVENT approved (D-159); §3.3 JOB_LOCK and audit list approved (D-160); §4–§6 approved, all sections reviewed (D-161) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 03-Dec-2026 | §1–§2 approved (D-157); §3.1 ATTENDANCE approved (D-158); §3.2 OUTBOX_EVENT approved (D-159); §3.3 JOB_LOCK and audit list approved (D-160); §4–§6 approved, all sections reviewed (D-161) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Data / DB lead | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction

This document defines the entities owned by the Attendance Management System (AMS) service in the `ams` database: columns, keys, constraints, relationships, classification, volumetrics and retention. Conventions, common columns (§2.4), the common audit entry (§2.5), data ownership and cross-service consistency are in the Part03 anchor and are not repeated here. It follows the structure and depth of PMS-HLD-Part03-M1-EIMS-Datamodel.

Reading rules:

- Business statuses and transitions stay in PMS-BRD-M2-AMS §6.1; this document defines only how they are stored. The functions that read and write each entity are in PMS-HLD-Part02-M2-AMS-Functional (§3.2.n.5.6 of each function) and are referenced by function id.
- Column types are those of the chosen database, PostgreSQL 18 (anchor §2, D-115); constraint and index names follow anchor §2.3. Common columns are listed in each entity table as "common columns (anchor §2.4)" and only described where this module adds a rule.
- Columns are defined only here (D-43); no foreign key is used (D-201) and none leaves the `ams` database. Employees are referenced by Employee Id and resolved through EIMS (INT-03, INT-04); salary records reference attendance by its id in `sms` (anchor §2.2, §5). AMS keeps no copy of other services' data, in a table or in memory (OI-P03-03, D-147).
- AUDIT_ENTRY is defined once in the anchor §2.5; §3.3 lists only which AMS records and fields are audited.
- Rules the database backs up are named per entity; the service checks them first and returns the field messages of PMS-HLD-Part02-M2-AMS §4.5. Rules that need today's date, another service or the caller are left to the service.
- Sample data in §6.1 is synthetic; it contains no real personal data (R-04).
- Every diagram keeps a text-version table.

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD-M2-AMS v1.6 (§6.1 attendance lifecycle, §8 rules VR-AMS-01 to 07 and BR-AMS-01 to 06, §9.1 Attendance, §13 volumetrics); PMS-BRD anchor v1.6 (BR-CMN rules, §8.1 volumetrics); PMS-BRD-M5-SUP v1.6 (FR-ADM-101 to 105 audit) | Status lifecycle, data requirements, rules, volumetrics (approved baseline, D-217) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 | Ownership (§2.2), conventions (§2.3), common columns (§2.4), common audit entry (§2.5), entity index (§3.2), cross-service data (§5), classification (§6), volumetrics and the JOB-AMS-01 clean-up rule (§7), schema management and control rows (§8) |
| 3 | PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.15 | Functions AMS0010 to AMS0130 that use these entities; high-level ER (§3.1.3), status handling (§3.1.4), outbox relay, event schemas and JOB-AMS-01 (§3.2.9), API inventory (§4.2), error catalogue (§4.5), requirements handed to this document (§5.3) |
| 4 | PMS-HLD-Part03-M1-EIMS-Datamodel v1.0 rev 0.9 | Pattern of this document |
| 5 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Data architecture and backups (§12), outbox and job lock (§8.3), volumetrics (§17) |
| 6 | Decision log and ADRs | D-01 to D-157; ADR-001 to ADR-006 (ADR-006 outbox, idempotent consumer and nightly reconciliation) |
| 7 | API and event contracts `contracts/openapi/ams-v1.yaml`, `contracts/events/ams.attendance.approved-v1.json`, `contracts/events/ams.attendance.reopened-v1.json` (planned) | AMS API schemas and event schemas v1 (D-153) |

### 2.2 Entity list

| # | Entity | Type | Purpose | Status |
| --- | --- | --- | --- | --- |
| 1 | ATTENDANCE | Transaction | One working day of one employee: work date, from and to time, hours, status, decision fields and the reopened flag; at most one active entry per employee and date (BRD §9.1, D-03, D-77, D-149, D-155) | Approved |
| 2 | OUTBOX_EVENT | Log | Attendance events written in the decision transaction and published in write order by the outbox relay; sent rows kept 90 days (anchor §7, ADR-006, D-153) | Approved |
| 3 | JOB_LOCK | Control | Two rows: the outbox-relay lease (one active publisher) and the JOB-AMS-01 lock (one clean-up run at a time) (anchor §3.2, D-153) | Approved |
| – | AUDIT_ENTRY | History | Defined in the anchor §2.5; AMS records and fields audited in §3.3 | Defined in the anchor |

Not AMS entities: employee details, reporting line and approver (EIMS, read through INT-03 and INT-04 on every request, D-147); leave (LMS, INT-06); salary records and their status (SMS, INT-10); the approver of a waiting entry (resolved at read time, D-123 (5)); dashboard counts (computed at read time, AMS0130).

## 3. Database design

### 3.1 ATTENDANCE (Approved)

**Purpose:** One row per working day an employee records: work date, from and to time, hours, status, decision fields and the reopened flag (BRD §9.1). Created by AMS0020 (draft) or AMS0030 (create and submit); times changed by AMS0020 and AMS0030; status changed by AMS0030 (submit), AMS0060 (approve), AMS0070 (reject) and AMS0080 (reopen); soft-deleted by AMS0040 (discard); read by AMS0010, AMS0050, AMS0100 to AMS0130.

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| id | uuid | N | PK | generated by the service | Surrogate key (anchor §2.3); the attendance id in APIs, in events (`subject.id`) and in SMS (`attendance_id`) |
| employee_id | varchar(7) | N | UK (with work_date, active rows) | | Owner, taken from the caller's token (D-149); Employee Id of EIMS, no foreign key across databases (anchor §2.2); never changed |
| work_date | date | N | UK (with employee_id, active rows) | | The working day as an IST date (BR-CMN-18); VR-AMS-01, VR-AMS-03 (not in the future, not before the date of joining – checked by the service, which needs today and EIMS); never changed once the entry exists (BR-AMS-05) |
| from_time | time | Y | | | Start of work, 15-minute steps from 00:00 (VR-AMS-06, D-77); may be empty in a draft (VR-AMS-07) |
| to_time | time | Y | | | End of work, 15-minute steps up to 23:45, after from_time on the same day (VR-AMS-02, VR-AMS-06); may be empty in a draft |
| hours | numeric(5,2) | Y | | generated | Generated stored column: (to_time – from_time) in hours, 2 decimals (BR-AMS-01, D-157); empty while a time is missing; never written by the service; "Over 12 h" is hours > 12.00 (BR-AMS-03), not stored |
| status | varchar(20) | N | | `DRAFT` | Common column: `DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED` (BRD §6.1); a reopened entry is `REJECTED` (D-78) |
| submitted_at | timestamptz | Y | | | When the entry was last submitted (BRD §9.1 "Submitted Date"); set on every submit and resubmit (AMS0030), kept after the decision |
| reopened | boolean | N | | false | True from a reopen (AMS0080) until the next submit (AMS0030) (D-155, D-157); chooses the NOT-AMS-03 or NOT-AMS-04 text |
| approver_id, approved_at, remarks | common columns (anchor §2.4) | Y | | | Decision of an approval, rejection or reopen (AMS0060 to AMS0080): approver_id the Employee Id or Admin user name, approved_at the decision time, remarks the rejection or reopen reason (BR-CMN-02, BR-CMN-03); cleared by a submit (D-149), the audit keeps the earlier values; never set while waiting (D-123 (5)) |
| is_active | boolean | N | | true | Common column: false = discarded (AMS0040, BR-AMS-04, D-77); a discarded entry keeps its status and frees the date |
| created_by, created_at, updated_by, updated_at, row_version | common columns (anchor §2.4) | | | | created_by is the owner's Employee Id; updated_by the owner or the approver; row_version 1 on creation, + 1 per change, = the command version and the event `subject.version` (D-122) |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_attendance | PK | id | Surrogate key; also the order of the keyset reconciliation read (API-AMS-11, D-154) |
| uk_attendance_employee_work_date | UK (partial unique index) | (employee_id, work_date), where is_active | At most one active entry per employee and date – backstop of VR-AMS-01 (D-149); discarded entries do not count, so the date is free at once; also the index of every per-employee read (below) |
| ck_attendance_employee_id | CHECK | employee_id | Matches `EMP` followed by 4 digits (as EIMS) |
| ck_attendance_status | CHECK | status | `DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED` |
| ck_attendance_from_time, ck_attendance_to_time | CHECK | from_time, to_time | When filled: whole minutes 0, 15, 30 or 45 and no seconds, so 00:00 to 23:45 in 15-minute steps (VR-AMS-06, D-157) |
| ck_attendance_time_order | CHECK | from_time, to_time | to_time > from_time when both are filled – same day, minimum 0.25 h (VR-AMS-02, VR-AMS-06) |
| ck_attendance_times_required | CHECK | status, from_time, to_time | Both times filled when status is `SUBMITTED` or `APPROVED` (VR-AMS-07) |
| ck_attendance_decision | CHECK | status, approver_id, approved_at | `APPROVED` and `REJECTED` rows have approver_id and approved_at; `DRAFT` and `SUBMITTED` rows have neither (D-123 (5), D-149, D-158) |
| ck_attendance_remarks | CHECK | status, remarks | `REJECTED` rows have remarks (BR-CMN-03, D-158) |
| ck_attendance_is_active | CHECK | status, is_active | Only `DRAFT` or `REJECTED` rows can be inactive (BR-AMS-04, D-158) |
| ck_attendance_reopened | CHECK | status, reopened | reopened is true only while status is `REJECTED` (D-157) |

Index plan (D-158): no further index in the POC. The partial unique key serves the month view and the duplicate check (AMS0010, AMS0020, AMS0030), the team views and approval items by the employee list of a manager's few reports (AMS0050, AMS0130), INT-06 and INT-09 (AMS0110, AMS0120). The reconciliation read walks the primary key in id order and skips the few rows that are not Approved (AMS0100). An index is added only if load test PT-06 or the reconciliation run misses its target (NFR-01).

Rules left to the service, because they need today's date, another service or the caller: VR-AMS-03 (not in the future, not before the date of joining), VR-AMS-04 (leave on the date, INT-06), VR-AMS-05 (profile approved, INT-03), BR-AMS-03 (12-hour confirmation), BR-AMS-05 (date never changed – the update statements do not include it), the approver and status-transition rules (PMS-HLD-Part02-M2-AMS §3.1.4).

**Relationships**

| Related entity | Cardinality | Via column | Same service / cross-service |
| --- | --- | --- | --- |
| Employee (EIMS) | 0..n : 1 | employee_id | Cross-service, no foreign key; details and approver read through INT-03, INT-04 on every request (D-147) |
| OUTBOX_EVENT | 1 : 0..n | outbox_event subject id (§3.2) | Same (ams) |
| AUDIT_ENTRY | 1 : 0..n | record_type `ATTENDANCE`, record_id = id | Same (ams), no foreign key (anchor §2.5) |
| Salary record (SMS) | 1 : 0..n, at most one non-voided | attendance_id held in sms | Cross-service, no foreign key; events INT-01, INT-02 and the reconciliation read (anchor §5) |
| Leave request (LMS) | none – the same date cannot carry both | employee_id and dates | Cross-service check INT-06 (AMS0110, LMS0070), re-checked at approval (D-147) |

**Data classification** (classes of anchor §6)

| Column(s) | Classification | Protection |
| --- | --- | --- |
| All columns | Internal – attendance data is not sensitive (D-80) | Returned only within the data scope: the owner, the owner's current manager, the Admin for the top-level employee (D-58); system reads by service token (INT-06, INT-09, reconciliation); ids, dates and statuses may appear in logs; remarks never logged (Part01 §10.8) |

**Volumetrics & retention:** about 2,200 rows a month (100 employees × 22 working days), about 26,400 a year and about 79,200 after 3 years, plus discarded entries (BRD §13, anchor §7); about 20 MB with the index after 3 years. Never deleted (BR-CMN-06); no archival.

**Notes:**

1. **Status handling.** The transitions of BRD §6.1 are made by the functions of PMS-HLD-Part02-M2-AMS §3.1.4, each under the row lock with the version check on row_version; the database checks the allowed codes and the field combinations above.
2. **Generated hours (D-157).** The database computes hours whenever a time changes, so the value used by tiles, team views, events and the reconciliation read never differs from the times; the event payload copies it at the decision (AMS0060).
3. **Reopen (D-152, D-155).** A reopen sets status `REJECTED`, the reopen remarks and decision fields and `reopened` true; the next submit clears the decision fields and `reopened`. Earlier approvals and reopens stay in the audit trail and the outbox (90 days).
4. **Concurrency.** Commands lock the row and compare row_version (AMS-CON-001); two creates for the same date race on the partial unique key, and the loser gets AMS-VAL-005 (D-149).
5. **Not stored.** The approver of a waiting entry (resolved at read time), the employee's name, leave days and the leave flag, missing days, the salary status and the "Over 12 h" flag – all derived when read.

### 3.2 OUTBOX_EVENT (Approved)

**Purpose:** One row per attendance event, written in the same local transaction as the approval (AMS0060) or the reopen (AMS0080) and published by the outbox relay (AMS0090) in write order; sent rows are deleted 90 days after sending by JOB-AMS-01 (ADR-006, anchor §7, D-153). A system table: none of the common columns of anchor §2.4, not audited (anchor §2.3, §2.5).

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| id | uuid | N | PK | generated by the service | The envelope's `eventId` – one id for the row and the event (D-159); message id at the broker; SMS's duplicate check (PROCESSED_EVENT) |
| seq | bigint | N | UK | generated always as identity | Write order read by the relay (D-153, D-159) |
| event_type | varchar(60) | N | | | `ams.attendance.approved`, `ams.attendance.reopened` (anchor §6.2) |
| subject_id | uuid | N | | | The attendance id (`subject.id`), written in the same transaction as the attendance change (D-201); message key at the broker |
| subject_version | integer | N | | | The attendance row_version after the change (`subject.version`, D-122) |
| envelope | jsonb | N | | | The complete event as published: envelope and data per the v1 schemas (PMS-HLD-Part02-M2-AMS §3.2.9); the only jsonb use in ams (anchor §2.3) |
| created_at | timestamptz | N | | current timestamp | Commit time of the decision; the age of the oldest unsent row drives the 5-minute alert (D-153) |
| sent_at | timestamptz | Y | | | Set by the relay after the broker's confirmation; empty = unsent; JOB-AMS-01 deletes rows with sent_at older than 90 days |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_outbox_event | PK | id | One row per event id |
| uk_outbox_event_seq | UK | seq | Write order |
| ck_outbox_event_event_type | CHECK | event_type | The two event types |
| ck_outbox_event_subject_version | CHECK | subject_version | Greater than 0 |
| ck_outbox_event_envelope | CHECK | envelope | A JSON object |
| ck_outbox_event_sent_at | CHECK | sent_at, created_at | sent_at not before created_at when filled |
| ix_outbox_event_unsent | IDX (partial) | (seq), where sent_at is null | The relay's read every 2 seconds touches only the unsent rows (D-159) |

No other index (D-159): the daily clean-up scans about 6,600 rows once a day; no index on subject_id, because no lookup uses it and attendance rows are never deleted; no foreign key (D-201), as the event row is written in the same transaction as its attendance change.

**Relationships**

| Related entity | Cardinality | Via column | Same service / cross-service |
| --- | --- | --- | --- |
| ATTENDANCE | 0..n : 1 | subject_id → attendance.id | Same (ams), application check (D-201) |
| JOB_LOCK | – | relay lease and JOB-AMS-01 lock (§3.3) | Same (ams), no key |
| Broker topic and SMS (PROCESSED_EVENT, ATTENDANCE_APPLIED_VERSION) | 1 : 1 delivery, at least once | id = event id, subject id and version | Cross-service, by event (INT-01, INT-02; anchor §5, §6.2) |

**Data classification** (classes of anchor §6)

| Column(s) | Classification | Protection |
| --- | --- | --- |
| All columns, including the envelope | Internal – attendance data only, no sensitive values (anchor §6); the reopened event carries the reopen remarks (free text) | Read and written only by the AMS service; published to SMS only; the envelope is never logged – the relay logs id, type, subject id and version (D-153) |

**Volumetrics & retention:** about 2,200 rows a month plus reopens; about 6,600 rows at any time (90 days of sent rows) and normally no unsent rows; under 15 MB. Sent rows deleted 90 days after sending by JOB-AMS-01, in batches of 500 (D-153); unsent rows never deleted (anchor §7).

**Notes:**

1. **Writes.** Inserted only by AMS0060 and AMS0080, in the decision transaction; the relay updates only sent_at; JOB-AMS-01 deletes only sent rows older than 90 days – the only physical delete in ams (anchor §2.3).
2. **Order and commit timing (D-159).** seq is taken at insert; a row with a lower seq that commits a moment after a higher one is read as unsent at the next poll. Rows of one attendance cannot interleave, because each decision holds that attendance's row lock, so the per-attendance order holds; across attendances SMS needs no order (anchor §6.2).
3. **No attempt columns (D-159).** Publish attempts and failures are in the activity log with the event id (D-153); the table records what was written and when it was sent.
4. **Restore.** After an ams restore, rows unsent at the backup point are published again; SMS ignores those already applied by event id and version (anchor §8).

### 3.3 JOB_LOCK (Approved) and audit list

#### 3.3.1 JOB_LOCK

**Purpose:** One row per AMS background task that may run in only one AMS instance at a time: the outbox-relay lease (AMS0090, one active publisher) and the JOB-AMS-01 lock (one clean-up run) (anchor §3.2, D-153). A control table: none of the common columns, not audited. The same layout and lease rule are the pattern for the SMS JOB_LOCK of JOB-CMN-01 (PMS-HLD-Part03-M4-SMS), each service with its own table (D-160).

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| job_name | varchar(40) | N | PK | | `outbox-relay`, `JOB-AMS-01` |
| holder | varchar(100) | Y | | | Id of the AMS instance holding the lease; empty when free |
| locked_until | timestamptz | Y | | | End of the lease; empty when free; a lease past this time is free for any instance |
| acquired_at | timestamptz | Y | | | When the current holder took the lease (activity log `lease-taken`, `lock-taken`) |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_job_lock | PK | job_name | One row per task |
| ck_job_lock_job_name | CHECK | job_name | The two AMS task names |
| ck_job_lock_held | CHECK | holder, locked_until, acquired_at | All three filled (held) or all three empty (free) |

No other index (two rows).

**Lease rule (D-160).** An instance takes or renews a lease with one conditional update: set holder, locked_until = database time + lease length and acquired_at (on taking), where the row is free, its locked_until has passed, or the holder is the caller; one row changed means it holds the lease. Times come from the database clock, so instances with different clocks agree. Releasing clears the three columns.

| Row | Lease length | Renewed | Released |
| --- | --- | --- | --- |
| `outbox-relay` | 30 seconds | Every 10 seconds while the instance runs (D-153) | When the instance stops; otherwise taken over 30 seconds after the last renewal |
| `JOB-AMS-01` | 5 minutes | After each batch of 500 deletions | At the end of the run; a stopped run frees itself after 5 minutes, and the next day's run repeats it |

**Seed rows.** Both rows are created free by the ams migrations (anchor §8); no other row is ever added.

**Volumetrics & retention:** 2 rows, kept.

#### 3.3.2 Audit list (AUDIT_ENTRY, anchor §2.5)

AUDIT_ENTRY is defined in the anchor §2.5 and not repeated. AMS writes the entries below in the same local transaction as the change, one per changed field; `process` is the API id of the function, `changed_by` the acting Employee Id or Admin user name, `changed_at` the time of the change (D-160, as D-140).

| Record type | record_id | Field (`field`) | Written when (process) | Values |
| --- | --- | --- | --- | --- |
| ATTENDANCE | id | `created`, then one entry per initial value: work_date, from_time, to_time, status | Create as draft or create and submit (API-AMS-03) | Old value empty |
| ATTENDANCE | id | from_time, to_time | Save draft and submit (API-AMS-04, 05) | Old and new value |
| ATTENDANCE | id | `status`, with `remarks` when set | Submit (API-AMS-03, 05), approve (API-AMS-08), reject (API-AMS-09), reopen (API-AMS-10) | Old and new status; rejection or reopen remarks |
| ATTENDANCE | id | is_active | Discard (API-AMS-06) | true → false |

Not audited (D-160): id and employee_id (never change); work_date after creation (never changes, BR-AMS-05); hours (generated from the audited times); approver_id, approved_at and submitted_at – the entry's `changed_by` and `changed_at` record who decided or submitted and when; reopened – a reopen is the `status` entry APPROVED → REJECTED with its remarks; the common columns created_by to row_version; OUTBOX_EVENT (a log, its own sent time) and JOB_LOCK (control). The history of one attendance is extracted by `ix_audit_entry_record` (anchor §2.5, ADM0020).

## 4. ER diagram

AMS entities with their keys and main columns (full column lists in §3); entities of other services are stubs with the key that links them to AMS. Dotted lines are references without a foreign key (anchor §2.2).

```mermaid
erDiagram
  ATTENDANCE ||--o{ OUTBOX_EVENT : "has events (subject_id)"
  ATTENDANCE ||..o{ AUDIT_ENTRY : "is recorded by"
  EMPLOYEE ||..o{ ATTENDANCE : "owns (employee_id, eims)"
  ATTENDANCE ||..o{ SALARY_RECORD : "is paid by (attendance_id, sms)"
  ATTENDANCE {
    uuid id PK
    varchar employee_id UK "with work_date, active rows"
    date work_date UK "IST date, never changed"
    time from_time "15-minute steps"
    time to_time "after from_time"
    numeric hours "generated"
    varchar status "DRAFT SUBMITTED APPROVED REJECTED"
    timestamptz submitted_at
    boolean reopened "true only while REJECTED"
    varchar approver_id "set only with a decision"
    boolean is_active "false after discard"
    integer row_version "event subject version"
  }
  OUTBOX_EVENT {
    uuid id PK "event id"
    bigint seq UK "write order"
    varchar event_type "approved or reopened"
    uuid subject_id
    integer subject_version
    jsonb envelope
    timestamptz sent_at "empty while unsent"
  }
  JOB_LOCK {
    varchar job_name PK "outbox-relay or JOB-AMS-01"
    varchar holder
    timestamptz locked_until
  }
  AUDIT_ENTRY {
    uuid id PK
    varchar record_type "ATTENDANCE"
    varchar record_id "attendance id"
  }
  EMPLOYEE {
    varchar employee_id "stub, eims"
  }
  SALARY_RECORD {
    uuid attendance_id "stub, sms"
  }
```

**Text version of the diagram**

| Entity | Related entity | Relationship (verb) | Cardinality | Same / cross-service |
| --- | --- | --- | --- | --- |
| OUTBOX_EVENT | ATTENDANCE | carries an approved or reopened event of (subject_id) | 0..n : 1 | Same (ams), application check, written in the same transaction (D-201) |
| AUDIT_ENTRY | ATTENDANCE | records each change (record_type, record_id) | 0..n : 1 | Same (ams), no foreign key (anchor §2.5) |
| JOB_LOCK | – | holds the outbox-relay lease and the JOB-AMS-01 lock | 2 rows | Same (ams), no relationship |
| ATTENDANCE | EMPLOYEE | belongs to (employee_id held in ams); at most one active entry per employee and date | 0..n : 1 | Cross-service, no foreign key; read through INT-03, INT-04 (anchor §5) |
| SALARY_RECORD | ATTENDANCE | is generated from (attendance_id held in sms); at most one non-voided record | 0..n : 1 | Cross-service, no foreign key; events INT-01, INT-02 and the reconciliation read (anchor §5) |

## 5. Module volumetrics & retention

Figures from PMS-BRD-M2-AMS §13 and the anchor §7 (about 100 employees, 22 working days a month, 0 % growth, 20 % headroom).

| Entity | Initial volume | Growth (per month) | 3-year volume | Retention | Archival / purge approach |
| --- | --- | --- | --- | --- | --- |
| ATTENDANCE | 0 | About 2,200 (plus discarded entries) | About 79,200 | Never deleted (BR-CMN-06) | None |
| OUTBOX_EVENT | 0 | About 2,200 plus reopens | About 6,600 at any time | Sent rows 90 days after sending; unsent rows never deleted | JOB-AMS-01, daily 02:00 IST, batches of 500 (D-153) |
| JOB_LOCK | 2 rows (created free) | 0 | 2 rows | Kept | None |
| AUDIT_ENTRY (ams part) | 0 | About 15,000 (estimate: about 7 entries per entry – creation with 4 initial values, submit, decision) | About 0.55 million, the largest share of the anchor's 1.5 million | As long as the record (FR-ADM-103) | None |

The ams database stays at about 0.2 GB in year 3; no archival is needed (Part01 §17).

## 6. Appendix

### 6.1 Sample data – entry, approval, reopen after a salary dispute, re-approval

Synthetic data only (R-04). Ravi Test (EMP0002) reports to Kiran Sample (EMP0001). Times in IST; stored in UTC.

| # | When | Action / actor | Entities affected |
| --- | --- | --- | --- |
| 1 | Install | Migrations create the two JOB_LOCK rows | JOB_LOCK `outbox-relay`, `JOB-AMS-01`, both free |
| 2 | 12-Jan-2027 18:00 | Ravi saves a draft for 12-Jan, From 09:00, no To (API-AMS-03, `submit` false) | ATTENDANCE a-1 DRAFT, hours empty, version 1; audit `created` + work_date, from_time, status |
| 3 | 12-Jan-2027 18:05 | Ravi submits 09:00–17:30 (API-AMS-05) | a-1 SUBMITTED, to_time 17:30, hours 8.50 (generated), submitted_at set, version 2; audit to_time and `status` |
| 4 | 13-Jan-2027 09:30 | Kiran approves (API-AMS-08) | a-1 APPROVED, approver_id EMP0001, approved_at set, version 3; OUTBOX_EVENT e-1 seq 1 `ams.attendance.approved`, subject a-1 version 3; audit `status` |
| 5 | 13-Jan-2027 09:30:02 | Relay holding the lease publishes e-1 | e-1 sent_at set; SMS generates the salary record |
| 6 | 20-Jan-2027 11:00 | Ravi disputes the salary record in SMS; Kiran reopens with remarks "Left at 17:00" (API-AMS-10, salary status Disputed) | a-1 REJECTED, reopened true, remarks set, approver_id EMP0001, approved_at set, version 4; e-2 seq 2 `ams.attendance.reopened`, version 4; audit `status` with the remarks |
| 7 | 20-Jan-2027 11:00:02 | Relay publishes e-2 | e-2 sent; SMS voids the salary record |
| 8 | 20-Jan-2027 14:00 | Ravi corrects to 09:00–17:00 and resubmits (API-AMS-05) | a-1 SUBMITTED, hours 8.00, reopened false, approver_id, approved_at and remarks cleared, version 5; audit to_time and `status` |
| 9 | 21-Jan-2027 09:15 | Kiran approves (API-AMS-08) | a-1 APPROVED, version 6; e-3 seq 3 `ams.attendance.approved`, version 6; published; SMS generates a new record |
| 10 | 23-Apr-2027 02:00 | JOB-AMS-01 under its lease | e-1 and e-2, sent more than 90 days ago, deleted; e-3 kept until 90 days after its sending |

Rows after step 9 (selected columns):

| Table | Row |
| --- | --- |
| ATTENDANCE | a-1 · EMP0002 · 2027-01-12 · 09:00 · 17:00 · hours 8.00 · APPROVED · reopened false · approver_id EMP0001 · is_active true · row_version 6 |
| OUTBOX_EVENT | e-1 · seq 1 · approved · a-1 · version 3 · sent |
| OUTBOX_EVENT | e-2 · seq 2 · reopened · a-1 · version 4 · sent |
| OUTBOX_EVENT | e-3 · seq 3 · approved · a-1 · version 6 · sent |
| JOB_LOCK | `outbox-relay` · held by the active AMS instance · locked_until about 30 s ahead; `JOB-AMS-01` · free |

A second draft by Ravi for 12-Jan would have been refused by the service (AMS-VAL-005) and, failing that, by `uk_attendance_employee_work_date`; a late redelivery of e-1 after step 7 is ignored by SMS because version 3 is lower than the applied version 4 (anchor §6.2).

### 6.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| – | None of this document; the AMS business items stay with PMS-HLD-Part02-M2-AMS §5.2 (OI-P02M2-01 to 03) | – | – |

### 6.3 Items brought forward

Not in the template; records how this document settled the items handed over by its prompt (as in the EIMS data model).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) ATTENDANCE columns – hours, submission time, reopened flag | PMS-HLD-Part02-M2-AMS §3.2.1, §5.3; D-155 | Hours as a generated column, reopened as a boolean (D-157); 18 columns with submitted_at (D-158) |
| (b) One active entry per employee and date | VR-AMS-01, D-149 | Partial unique index `uk_attendance_employee_work_date` on active rows (D-158) |
| (c) Time rules as database checks | VR-AMS-02, 06, 07 | Steps, order and completeness checks, plus status and decision-field checks (D-157, D-158) |
| (d) OUTBOX_EVENT layout | D-153 | Event id as key, identity sequence, attendance id without a foreign key (D-201), jsonb envelope, sent time, partial index on unsent rows, no attempt columns (D-159) |
| (e) JOB_LOCK layout | D-153 | Two lease rows on the database clock; the pattern for the SMS JOB_LOCK (D-160) |
| (f) Index plan | Part02-M2-AMS reads, PT-06 | Primary and partial unique keys only on ATTENDANCE, one partial index on OUTBOX_EVENT; more only after a load-test miss (D-158, D-159) |
| (g) Audit list | Anchor §2.5 | ATTENDANCE creation, times, status with remarks and is_active; decision fields recorded by changed_by and changed_at as EIMS (D-160); PMS-HLD-Part02-M2-AMS rev 0.11 aligned |
| OI-P03-02 attendance times in salary records | Part03 anchor §9.1 | Not an AMS item; the approved event carries the from and to time (D-147); stays with PMS-HLD-Part03-M4-SMS |
| OI-P03-01 Part01 §12 and §17 alignment | Part03 anchor §9.1 | Closed (D-195) at the set consistency check – Part01 §12 and §17 aligned |
| OI-P02M2-01 to 03 | PMS-HLD-Part02-M2-AMS §5.2 | Closed (D-213); no data-model impact |
