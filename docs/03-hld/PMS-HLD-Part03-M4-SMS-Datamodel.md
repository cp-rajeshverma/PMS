# PMS – HLD Part03-M4: Salary Management System (SMS) Data Model

Document ID: PMS-HLD-Part03-M4-SMS-Datamodel-v1.4
Module: Salary Management System (SMS) – SMS service, database `sms`
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2, based on PMS-BRD-M4-SMS v1.0 (D-107), PMS-HLD-Part03-Datamodel v1.0 rev 0.8, PMS-HLD-Part02-M4-SMS-Functional v1.0 rev 0.9 and the AMS, LMS and EIMS data models as pattern; SMS data-model design answers of 4 Dec 2026 – hours and amount as generated columns from the copied times and the copied rate, void date in its own column, the one-non-voided-record backstop as a partial unique index, five reviews (D-182) |
| 1.0 | 0.2 | 04-Dec-2026 | Rajesh Verma | §3.1 SALARY_RECORD drafted: 25 columns with copied attendance values and version, generated hours and amount, copied rate, separate dispute remark, explanation, disputed, accepted and voided times, void reason in remarks; partial unique key on attendance_id for non-voided rows, per-employee work-date index, status, time, rate, decision, accepted, disputed, explanation, void and is_active checks; classification (D-183) |
| 1.0 | 0.3 | 04-Dec-2026 | Rajesh Verma | §3.2 ATTENDANCE_APPLIED_VERSION (attendance id, applied version, applied by, applied at; row lock of the ordering rule; never deleted) and §3.3 PROCESSED_EVENT (event id, type, subject id and version, processed at; only applied events stored; 90-day clean-up by age index) drafted (D-184) |
| 1.0 | 0.4 | 04-Dec-2026 | Rajesh Verma | §3.4 RECONCILIATION_RUN (run log with status RUNNING, SUCCEEDED, FAILED, four counts, failing step, flow reference and holder; a run left RUNNING closed by the next run), §3.5 RECONCILIATION_MISMATCH (one row per salary record involved, four kinds, non-sensitive detail, FK to the run) and §3.6 JOB_LOCK (row JOB-CMN-01, AMS layout and lease rule, 15-minute lease, seed row) drafted (D-185) |
| 1.0 | 0.5 | 04-Dec-2026 | Rajesh Verma | §3.7 audit list, §4 ER diagram, §5 volumetrics, §6 sample data (generate, duplicate, approve, dispute, reopen and void, regenerate at a new rate, nightly run), open item OI-P03M4-01 and items brought forward drafted; §3.3 processed-event volume aligned with the anchor (about 6,600 rows); all sections reviewed (D-186) |
| 1.0 | 0.6 | 05-Dec-2026 | Rajesh Verma | §6.2 OI-P03M4-01 closed – roll-up confirmed in PMS-HLD-Part03-M5-SUP §6 (D-192, D-194) |
| 1.0 | 0.7 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): current revisions in the reference documents; §5 audit note (OI-P03M4-01 closed, D-192); OI-P03-01 reference closed |
| 1.0 | 0.8 | 09-Dec-2026 | Rajesh Verma | Alignment with no foreign keys (D-201): the mismatch reference to RECONCILIATION_RUN is checked by the service and indexed; FK mark and constraint row removed |
| 1.0 | 0.9 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): reference row for OI-P02M4-01 shown as closed; the business confirmed OI-P03-02 (copied attendance times) |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Change for v1.1 (D-218): SALARY_RECORD `remarks` may hold the Admin justification of BR-SMS-14 (D-214); ck_salary_record_void relaxed accordingly; §2.1 BRD reference updated to v1.1 (D-217, VR-SMS-05, BR-SMS-14) |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change for v1.2 (D-227): SALARY_RECORD `void_seen_at` (NOT-SMS-06, D-223); RECONCILIATION_MISMATCH kind ACCEPTED_NOT_APPROVED (BR-SMS-11, D-223); §2.1 BRD reference updated to v1.5 (D-225) |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change request (D-229), draft: §3.1 note 4 – Accepted is final on every path (BR-SMS-11); classification row – Admin scope includes the BR-SMS-14 exception records |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Change request (D-234), draft – the pre-build fixes of QR-015 (D-232, D-233): §3.5 ck_reconciliation_mismatch_kind allows the five kinds (QF-009); §3.7 audit entry for the Admin justification (QF-010); ck_salary_record_rate greater than 0 (QF-043) |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§2 approved (D-182); §3.1 SALARY_RECORD approved (D-183); §3.2–§3.3 ATTENDANCE_APPLIED_VERSION and PROCESSED_EVENT approved (D-184); §3.4–§3.6 RECONCILIATION_RUN, RECONCILIATION_MISMATCH and JOB_LOCK approved (D-185); audit list and §4–§6 approved, all sections reviewed (D-186) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§2 approved (D-182); §3.1 SALARY_RECORD approved (D-183); §3.2–§3.3 ATTENDANCE_APPLIED_VERSION and PROCESSED_EVENT approved (D-184); §3.4–§3.6 RECONCILIATION_RUN, RECONCILIATION_MISMATCH and JOB_LOCK approved (D-185); audit list and §4–§6 approved, all sections reviewed (D-186) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Data / DB lead | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction

This document defines the entities owned by the Salary Management System (SMS) service in the `sms` database: columns, keys, constraints, relationships, classification, volumetrics and retention. Conventions, common columns (§2.4), the common audit entry (§2.5), data ownership and cross-service consistency are in the Part03 anchor and are not repeated here. It follows the structure and depth of PMS-HLD-Part03-M2-AMS-Datamodel, above all for the system tables.

Reading rules:

- Business statuses and transitions stay in PMS-BRD-M4-SMS §6.1; this document defines only how they are stored. The functions that read and write each entity are in PMS-HLD-Part02-M4-SMS-Functional (§3.2.n.5.6 of each function) and are referenced by function id.
- Column types are those of the chosen database, PostgreSQL 18 (anchor §2, D-115); constraint and index names follow anchor §2.3. Common columns are listed in the entity table as "common columns (anchor §2.4)" and only described where this module adds a rule.
- Columns are defined only here (D-43); no foreign key is used (D-201) and none leaves the `sms` database. Employees are referenced by Employee Id and resolved through EIMS (INT-03 to INT-05); attendance is referenced by its id and the values a salary record needs are copied into it when it is generated – from the approved event or the reconciliation read (anchor §2.2, §5). SMS keeps no replicated table and no in-memory copy of other services' data (OI-P03-03, D-147).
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
| 1 | PMS-BRD-M4-SMS v1.6 (§6.1 salary record lifecycle, §8 rules VR-SMS-01 to 05 and BR-SMS-01 to 14, §9.1 Salary record, §13 volumetrics); PMS-BRD anchor v1.6 (BR-CMN rules, §8.1 volumetrics); PMS-BRD-M5-SUP v1.6 (FR-ADM-101 to 105 audit) | Status lifecycle, data requirements, rules, volumetrics (approved baseline, D-217) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 | Ownership (§2.2), conventions (§2.3), common columns (§2.4), common audit entry (§2.5), entity index (§3.2), cross-service data (§5), classification (§6), volumetrics and clean-up (§7), schema management (§8), OI-P03-02 (§9.1) |
| 3 | PMS-HLD-Part02-M4-SMS-Functional v1.0 rev 0.15 | Functions SMS0010 to SMS0120 that use these entities; high-level ER (§3.1.3), status handling (§3.1.4), API inventory (§4.2), events consumed (§4.3), JOB-CMN-01 (§4.4), error catalogue (§4.5), requirements handed to this document (§5.3) |
| 4 | PMS-HLD-Part03-M2-AMS-Datamodel v1.0 rev 0.8 (JOB_LOCK layout and lease rule §3.3, D-160); PMS-HLD-Part03-M3-LMS-Datamodel v1.0 rev 0.6; PMS-HLD-Part03-M1-EIMS-Datamodel v1.0 rev 0.9 | Pattern of this document |
| 5 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Data architecture and backups (§12), volumetrics (§17), load tests (§14) |
| 6 | Decision log and ADRs | D-01 to D-182; ADR-001 to ADR-006 (ADR-006 outbox, idempotent consumer and reconciliation) |
| 7 | API contract `contracts/openapi/sms-v1.yaml` (planned); event schemas `contracts/events/ams.attendance.approved-v1.json`, `ams.attendance.reopened-v1.json` | SMS API schemas; the event fields copied into SALARY_RECORD |

### 2.2 Entity list

| # | Entity | Type | Purpose | Status |
| --- | --- | --- | --- | --- |
| 1 | SALARY_RECORD | Transaction | One salary record per approved attendance day: copied attendance values, generated hours, copied rate, generated amount, status, decision fields, dispute remark, Keep as is explanation, void reason and date; never deleted; at most one non-voided record per attendance (BRD §9.1, D-05, D-25, D-90) | Approved |
| 2 | ATTENDANCE_APPLIED_VERSION | Control | One row per attendance whose event or reconciliation was applied: the last applied attendance version; its row lock serialises two SMS instances on one attendance (Part02 anchor §6.2, D-122) | Approved |
| 3 | PROCESSED_EVENT | Log | One row per consumed event id; deleted after 90 days by the last step of JOB-CMN-01 (D-128) | Approved |
| 4 | RECONCILIATION_RUN | Log | One row per nightly run: start, end, result, counts, failing step, flow reference; last finished run on the Admin dashboard (D-179) | Approved |
| 5 | RECONCILIATION_MISMATCH | Log | One row per mismatch found by a run, linked to the run (FR-SMS-044, D-179) | Approved |
| 6 | JOB_LOCK | Control | One row per job: the JOB-CMN-01 lease; layout and lease rule of JOB_LOCK (ams) (D-160) | Approved |
| – | AUDIT_ENTRY | History | Defined in the anchor §2.5; SMS records and fields audited in §3.7 | Defined in the anchor |

Not SMS entities: employee details, reporting line, approver and approvees (EIMS, read through INT-03 and INT-04 on every request, D-147); the current hourly wage rate (EIMS, INT-05 – copied into a record only as that record's own value, BR-SMS-02); attendance itself (AMS; events INT-01, INT-02 and API-AMS-11); the approver of a waiting record (resolved at read time, D-123 (5)); tiles, totals, team totals and dashboard counts (computed at read time, SMS0010, SMS0040, SMS0120). No outbox: SMS publishes no events (PMS-HLD-Part02-M4-SMS §4.3).

## 3. Database design

### 3.1 SALARY_RECORD (Approved)

**Purpose:** One row per approved attendance day: the attendance values copied at generation, hours and amount generated by the database, the copied hourly wage rate, status, decision fields, the latest dispute remark and Keep as is explanation, and the void reason and time (BRD §9.1). Created by SMS0080 (approved event) and SMS0100 (reconciliation); status changed by SMS0020 (accept), SMS0030 (dispute), SMS0050 (approve), SMS0060 (Keep as is), SMS0090 (void on the reopened event) and SMS0100 (void by the reconciliation); read by SMS0010, SMS0040, SMS0110 and SMS0120. Never deleted (BR-SMS-10, BR-CMN-06).

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| id | uuid | N | PK | generated by the service | Surrogate key (anchor §2.3); the salary record id in APIs (`/salary-records/{id}`) and in INT-10 answers (`salaryRecordId`) |
| attendance_id | uuid | N | UK (non-voided rows) | | The attendance this record pays for: `subject.id` of the approved event or `attendanceId` of API-AMS-11; no foreign key across databases (anchor §2.2); never changed |
| employee_id | varchar(7) | N | IX | | Owner, copied from the event or the reconciliation read; Employee Id of EIMS, no foreign key; never changed |
| work_date | date | N | IX | | The working day (IST date), copied; never changed |
| from_time | time | N | | | Start of work, copied at generation (OI-P03-02, D-173, D-182); never changed |
| to_time | time | N | | | End of work, copied at generation; never changed |
| day_hours | numeric(5,2) | N | | generated | Generated stored column: (to_time – from_time) in hours, 2 decimals, as AMS (D-157, D-182); BRD "Day Hour" (BR-SMS-05) |
| day_wage_rate | numeric(12,2) | N | | | Hourly wage rate read from EIMS at generation (API-EIMS-26) and copied; never changed by a later rate change (BR-SMS-02, BR-CMN-13); BRD "Day Wage Rate"; Sensitive – pay |
| day_wage_amount | numeric(12,2) | N | | generated | Generated stored column: round(day_hours × day_wage_rate, 2), half up for the positive values of PMS (BR-SMS-05, D-90, D-182); BRD "Day Wage Amount"; Sensitive – pay |
| attendance_version | integer | N | | | The attendance version the record was generated from: `subject.version` of the event or `version` of the API-AMS-11 row (D-177); compared with ATTENDANCE_APPLIED_VERSION at approve (SMS-BUS-002) and by the reconciliation (VERSION_DIFFERS); never changed |
| status | varchar(20) | N | | `GENERATED` | Common column: `GENERATED`, `MANAGER_APPROVED`, `ACCEPTED`, `DISPUTED`, `VOIDED` (BRD §6.1) |
| dispute_remark | varchar(500) | Y | | | The employee's latest dispute remark (VR-SMS-01, BR-SMS-12); replaced by each dispute, kept after Keep as is and void (D-175) |
| resolution_explanation | varchar(500) | Y | | | The approver's latest Keep as is explanation (VR-SMS-02, BR-SMS-12); replaced by each Keep as is, kept after a new dispute (D-175) |
| disputed_at | timestamptz | Y | | | When the employee last disputed the record (BRD "Disputed Date", D-90) |
| accepted_at | timestamptz | Y | | | When the employee accepted the record (BRD "Accepted Date", D-90) |
| voided_at | timestamptz | Y | | | When the record was voided: `data.reopenedAt` of the reopened event, or the reconciliation time (D-182) |
| void_seen_at | timestamptz | Y | | | When the owner saw the voided record (SMS0010 opened, API-SMS-11); null while the home-dashboard notice is shown (NOT-SMS-06, D-223); set only on VOIDED rows |
| approver_id, approved_at | common columns (anchor §2.4) | Y | | | The last approve (SMS0050) or Keep as is (SMS0060): Employee Id or Admin user name and the decision time (BR-CMN-02); never set while Generated (D-123 (5)); kept by accept, dispute and void |
| remarks | common column (anchor §2.4) | Y | | | Void reason (BRD §9.1 "Remarks"): the reopen remarks of the event, or "Voided by the nightly reconciliation: attendance no longer approved" (D-179); set with the void; or the Admin's justification for a BR-SMS-14 approval (D-214), replaced by the void reason if the record is later voided (earlier value in the audit) |
| is_active | boolean | N | | true | Common column; held true – no user action discards a salary record in the POC (BRD §6.1, BR-CMN-06) |
| created_by, created_at, updated_by, updated_at, row_version | common columns (anchor §2.4) | | | | created_by the envelope actor of the approved event or `SYSTEM` (reconciliation); updated_by the acting user, the envelope actor of the reopened event or `SYSTEM`; row_version 1 on creation, + 1 per change (anchor §2.3) |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_salary_record | PK | id | Surrogate key |
| uk_salary_record_attendance_id | UK (partial unique index) | attendance_id, where status <> `VOIDED` | At most one non-voided record per attendance (BR-SMS-01, D-25, NFR-06, D-182); also the index of the INT-10 read (SMS0110), the consumers' check (SMS0080, SMS0090) and the reconciliation's id-range read (SMS0100) |
| ix_salary_record_employee_work_date | Index | (employee_id, work_date) | My salary by period (SMS0010); team views, totals and approval items by the approvees' Employee Ids (SMS0040, SMS0120) |
| ck_salary_record_employee_id | CHECK | employee_id | Matches `EMP` followed by 4 digits (as EIMS) |
| ck_salary_record_status | CHECK | status | `GENERATED`, `MANAGER_APPROVED`, `ACCEPTED`, `DISPUTED`, `VOIDED` |
| ck_salary_record_times | CHECK | from_time, to_time | Whole minutes 0, 15, 30 or 45 and no seconds; to_time > from_time (as AMS, VR-AMS-02, VR-AMS-06) |
| ck_salary_record_rate | CHECK | day_wage_rate | Greater than 0 (every generated record has a positive rate, BRD §8.1, VR-EIMS-06, D-225) |
| ck_salary_record_attendance_version | CHECK | attendance_version | ≥ 1 |
| ck_salary_record_decision | CHECK | status, approver_id, approved_at | `GENERATED` rows have neither; `MANAGER_APPROVED`, `ACCEPTED` and `DISPUTED` rows have both; `VOIDED` rows may have both or neither (voided from Generated) (D-123 (5)) |
| ck_salary_record_accepted | CHECK | status, accepted_at | accepted_at filled when status is `ACCEPTED`; empty when `GENERATED`, `MANAGER_APPROVED` or `DISPUTED` |
| ck_salary_record_disputed | CHECK | status, dispute_remark, disputed_at | `DISPUTED` rows have dispute_remark and disputed_at; `GENERATED` rows have neither |
| ck_salary_record_explanation | CHECK | status, resolution_explanation | Empty on `GENERATED` rows |
| ck_salary_record_void | CHECK | status, remarks, voided_at | voided_at filled exactly when status is `VOIDED`; remarks filled when `VOIDED`, otherwise only a BR-SMS-14 justification (BR-SMS-10, D-182, D-214) |
| ck_salary_record_is_active | CHECK | is_active | Always true in the POC |

Index plan: the partial unique key and the per-employee index; no further index in the POC. An index is added only if a load test (Part01 §14) or the reconciliation run misses its target (NFR-01), as AMS and LMS (D-158, D-170).

Rules left to the service, because they need the caller, another service or the event order: owner and approvee scope (BR-CMN-01, 08), the allowed transitions and VR-SMS-04 (PMS-HLD-Part02-M4-SMS §3.1.4), attendance still Approved at approve (D-177), Voided only by the system (BR-SMS-10 – the user APIs never set it), the ordering rule and duplicate check (ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT), and that copied values and the rate are never updated (the update statements do not include them, BR-SMS-04).

**Relationships**

| Related entity | Cardinality | Via column | Same service / cross-service |
| --- | --- | --- | --- |
| Attendance (AMS) | 0..n : 1, at most one non-voided | attendance_id | Cross-service, no foreign key; events INT-01, INT-02 and API-AMS-11 (anchor §5) |
| Employee (EIMS) | 0..n : 1 | employee_id | Cross-service, no foreign key; details, approver and approvees through INT-03, INT-04 on every request (D-147) |
| ATTENDANCE_APPLIED_VERSION | 0..n : 0..1 | attendance_id | Same (sms), no foreign key – the version row can exist without a record (reopen before approve, D-178) |
| RECONCILIATION_MISMATCH | 1 : 0..n | salary record id held in the mismatch (§3.5) | Same (sms) |
| AUDIT_ENTRY | 1 : 0..n | record_type `SALARY_RECORD`, record_id = id | Same (sms), no foreign key (anchor §2.5) |

**Data classification** (classes of anchor §6)

| Column(s) | Classification | Protection |
| --- | --- | --- |
| day_wage_rate, day_wage_amount | Sensitive – pay (D-71, D-93) | Returned only within the data scope (owner; owner's current manager; Admin for the top-level employee, D-58, and for BR-SMS-14 exception records, D-214); never in logs or INT-10 answers; encrypted storage, no field-level encryption (anchor §6) |
| dispute_remark, resolution_explanation, remarks | Internal; free text never logged (Part01 §10.8) | As the record |
| Other columns | Internal | Ids, dates and statuses may appear in logs |

**Volumetrics & retention:** about 2,200 rows a month and 26,400 a year (one per approved attendance, BRD §13), plus regenerated records after reopens (rare); about 80,000 after 3 years, about 30 MB with the two indexes. Never deleted (BR-SMS-10, BR-CMN-06); no archival.

**Notes:**

1. **Status handling.** The transitions of BRD §6.1 are made by the functions of PMS-HLD-Part02-M4-SMS §3.1.4: user commands under the row lock with the version check on row_version; generate and void by the consumers and the reconciliation under the ATTENDANCE_APPLIED_VERSION lock (D-178, D-179). The database checks the codes and the field combinations above.
2. **Generated values (D-182).** Hours and amount are computed by the database from the copied times and rate, so screens, totals, INT-10 and the reconciliation comparison always read consistent values; totals are sums of the stored rounded amounts (BR-SMS-05).
3. **A void keeps the history.** The record keeps its decision fields, remark and explanation; the void reason and time are added. A voided record is never changed again (BR-SMS-10); a new record follows only from a new approval (FR-SMS-041).
4. **Accepted is final.** No path changes an `ACCEPTED` row: the user APIs never do, and the void consumer (SMS0090) and the reconciliation (SMS0100) leave it unchanged and log it, also when a reopen races a Keep as is and an accept within the event delay (BR-SMS-11, D-223; PMS-HLD-Part02-M4-SMS §3.2.9, §3.2.10).
5. **Not stored.** The approver of a waiting record (resolved at read time), the employee's name and active flag, the current rate, tiles and totals, the salary status for AMS (read from status) – all derived when read.

### 3.2 ATTENDANCE_APPLIED_VERSION (Approved)

**Purpose:** One row per attendance whose approved or reopened event, or whose reconciliation create, SMS has applied: the last applied attendance version, used by the ordering rule (anchor §5, Part02 anchor §6.2, D-122). Its row lock serialises two SMS instances working on one attendance (SMS0080, SMS0090, SMS0100). Read by SMS0040, SMS0050, SMS0110 and SMS0120 for `attendanceVersion` and the attendance-still-Approved check (D-176, D-177). A control table: none of the common columns, not audited (anchor §2.3, §2.5).

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| attendance_id | uuid | N | PK | | The attendance (`subject.id`, or `attendanceId` of API-AMS-11); no foreign key across databases; no foreign key to SALARY_RECORD either – the row can exist without a record (reopened event first, D-178) |
| applied_version | integer | N | | | The highest attendance version applied so far (`subject.version`, or `version` of API-AMS-11 for a reconciliation create); only ever raised (D-122) |
| applied_by | varchar(60) | N | | | What applied it: `ams.attendance.approved`, `ams.attendance.reopened` or `JOB-CMN-01` – for diagnosis and the activity log |
| applied_at | timestamptz | N | | database time | When the version was last raised; the reconciliation's void guard compares it with the run start (D-179) |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_attendance_applied_version | PK | attendance_id | One row per attendance; the row the consumers and the reconciliation lock (D-178) |
| ck_attendance_applied_version_version | CHECK | applied_version | ≥ 1 |
| ck_attendance_applied_version_applied_by | CHECK | applied_by | The three values above |

No other index: every read is by attendance id.

**Use (D-178, D-179).** In the applying transaction the service inserts the row if it does not exist (a second instance's insert waits on the key, then re-reads it) or selects it for update, compares the new version with `applied_version`, and – only when the new version is higher – applies the salary change and sets `applied_version`, `applied_by` and `applied_at` in the same transaction. A reconciliation void does not change the row (D-179).

**Volumetrics & retention:** one row per attendance ever approved: about 26,400 a year, about 80,000 after 3 years, a few MB. Never deleted – the ordering rule needs the version of every attendance for as long as a late event could arrive (anchor §7).

### 3.3 PROCESSED_EVENT (Approved)

**Purpose:** One row per consumed event that SMS applied, so a redelivered or replayed event is recognised by its id and changes nothing (Part02 anchor §6.2, ADR-006). Written by SMS0080 and SMS0090 in the applying transaction; read by their pre-check; rows older than 90 days deleted by the last step of JOB-CMN-01 (SMS0100, D-128). A log table: none of the common columns, not audited.

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| event_id | uuid | N | PK | | The envelope `eventId` (= AMS OUTBOX_EVENT id, D-159) |
| event_type | varchar(60) | N | | | `ams.attendance.approved`, `ams.attendance.reopened` |
| subject_id | uuid | N | | | The attendance id (`subject.id`) |
| subject_version | integer | N | | | `subject.version` of the event |
| processed_at | timestamptz | N | | database time | When the event was applied; the 90-day clean-up reads it |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_processed_event | PK | event_id | Duplicate check; a second insert of the same id fails, so two instances cannot both apply one event |
| ix_processed_event_processed_at | Index | processed_at | The 90-day clean-up deletes by age in batches (D-128) |
| ck_processed_event_event_type | CHECK | event_type | The two event types |
| ck_processed_event_subject_version | CHECK | subject_version | ≥ 1 |

**What is stored.** Only events that were applied – including those that changed no salary record because one already existed or there was nothing to void (D-178), since their version was stored. Duplicates, stale events and invalid events are not stored; they are logged with their outcome in the activity log (Part02 anchor §6.4). Payloads are never stored or logged (anchor §6).

**Volumetrics & retention:** about 2,200 events a month plus reopens (anchor §7, BRD §13), so about 6,600 rows within the 90-day window, under 2 MB. Rows older than 90 days are deleted by JOB-CMN-01 – the only hard delete in sms (D-128). After 90 days a replayed event is still harmless: its version is not above the applied version (§3.2), so it is acknowledged as stale.

### 3.4 RECONCILIATION_RUN (Approved)

**Purpose:** One row per nightly reconciliation run (JOB-CMN-01, SMS0100): start, end, result, counts, failing step and flow reference (FR-SMS-045, D-179). Inserted at the start of the run and closed at its end; the newest finished run is shown on the Admin dashboard (SMS0120, API-SMS-08). A log table: none of the common columns, not audited (anchor §2.3); kept like business records (anchor §3.2).

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| id | uuid | N | PK | generated by the service | Run id; referenced by RECONCILIATION_MISMATCH |
| flow_ref | char(14) | N | | | Flow reference of the run (Part01 §10.5); in every log record, audit entry and alert of the run |
| holder | varchar(100) | N | | | Id of the SMS instance that ran it (the JOB_LOCK holder) |
| started_at | timestamptz | N | | database time | Start of the run (after the lease was taken) |
| finished_at | timestamptz | Y | | | End of the run; empty while RUNNING |
| status | varchar(20) | N | | `RUNNING` | `RUNNING`, `SUCCEEDED`, `FAILED` (D-179); BRD "result" |
| records_created | integer | N | | 0 | Missing records created (FR-SMS-043, 045) |
| records_voided | integer | N | | 0 | Stale records voided |
| mismatches_logged | integer | N | | 0 | RECONCILIATION_MISMATCH rows written by the run (FR-SMS-044) |
| events_deleted | integer | N | | 0 | PROCESSED_EVENT rows deleted by the clean-up step (D-128) |
| failed_step | varchar(40) | Y | | | For FAILED: `page-read`, `rate-read`, `create`, `void`, `cleanup` or `instance-stopped` |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_reconciliation_run | PK | id | Run id |
| ck_reconciliation_run_status | CHECK | status | The three codes |
| ck_reconciliation_run_finished | CHECK | status, finished_at | finished_at empty exactly when RUNNING |
| ck_reconciliation_run_failed_step | CHECK | status, failed_step | failed_step filled exactly when FAILED, with one of the six values |
| ck_reconciliation_run_counts | CHECK | records_created, records_voided, mismatches_logged, events_deleted | Each ≥ 0 |

No other index: about 365 rows a year; the last finished run is the newest row by started_at with a status other than RUNNING (SMS0120).

**Run left RUNNING (D-185).** A run whose instance stops leaves its row RUNNING while its lease expires (D-179). When the next run takes the lease it first closes every other RUNNING row as FAILED with `failed_step` = `instance-stopped` and finished_at = its own start, so the Admin tile and the run history never show a run as still going.

**Volumetrics & retention:** 365 rows a year, about 1,100 after 3 years, well under 1 MB. Kept, never deleted (FR-SMS-045; the run history is the KPI-04 evidence).

### 3.5 RECONCILIATION_MISMATCH (Approved)

**Purpose:** One row per salary record involved in a mismatch found by a run that the reconciliation logs and does not change (FR-SMS-044, BR-SMS-11, D-179). Written by SMS0100; read for operations and data repair; no screen in the POC. A log table: none of the common columns, not audited.

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| id | uuid | N | PK | generated by the service | |
| run_id | uuid | N | IDX | | The run that found it (RECONCILIATION_RUN), checked by the service when the mismatch is written (D-201) |
| kind | varchar(30) | N | | | `MORE_THAN_ONE_NON_VOIDED`, `HOURS_DIFFER`, `OWNER_OR_DATE_DIFFER`, `VERSION_DIFFERS` (D-179), `ACCEPTED_NOT_APPROVED` – an Accepted record whose attendance is no longer Approved; never voided (BR-SMS-11, D-223) |
| attendance_id | uuid | N | | | The attendance concerned; no foreign key across databases |
| salary_record_id | uuid | N | | | The salary record concerned; for MORE_THAN_ONE_NON_VOIDED one row per non-voided record of the attendance. No foreign key, so the log stays valid whatever happens to the record later |
| detail | varchar(200) | Y | | | The differing non-sensitive values, e.g. "record 8.00 h, attendance 7.50 h" or "record version 2, attendance version 5"; never rate, amount or remarks (anchor §6) |
| found_at | timestamptz | N | | database time | When the run logged it |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_reconciliation_mismatch | PK | id | |
| ix_reconciliation_mismatch_run_id | Index | run_id | The mismatches of one run |
| ck_reconciliation_mismatch_kind | CHECK | kind | The five kinds: `MORE_THAN_ONE_NON_VOIDED`, `HOURS_DIFFER`, `OWNER_OR_DATE_DIFFER`, `VERSION_DIFFERS`, `ACCEPTED_NOT_APPROVED` (BR-SMS-11, D-223) |

**Volumetrics & retention:** expected rare – mismatches arise only from data repair or a double event loss; a few rows a year. Kept with their run, never deleted.

### 3.6 JOB_LOCK (Approved)

**Purpose:** One row per SMS job that may run in only one SMS instance at a time: the JOB-CMN-01 lease (SMS0100). Same layout and lease rule as JOB_LOCK (ams) (PMS-HLD-Part03-M2-AMS §3.3.1, D-160); each service has its own table. A control table: none of the common columns, not audited.

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| job_name | varchar(40) | N | PK | | `JOB-CMN-01` |
| holder | varchar(100) | Y | | | Id of the SMS instance holding the lease; empty when free |
| locked_until | timestamptz | Y | | | End of the lease; empty when free; a lease past this time is free for any instance |
| acquired_at | timestamptz | Y | | | When the current holder took the lease (activity log `lease-taken`) |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_job_lock | PK | job_name | One row per job |
| ck_job_lock_job_name | CHECK | job_name | `JOB-CMN-01` |
| ck_job_lock_held | CHECK | holder, locked_until, acquired_at | All three filled (held) or all three empty (free) |

**Lease rule (D-160).** One conditional update takes or renews the lease – where the row is free, its locked_until has passed or the holder is the caller – setting holder, locked_until = database time + lease length and acquired_at (on taking); one row changed means the caller holds it. Times come from the database clock. Releasing clears the three columns.

| Row | Lease length | Renewed | Released |
| --- | --- | --- | --- |
| `JOB-CMN-01` | 15 minutes | Every minute while the run is alive (D-179) | At the end of the run; a stopped run frees itself 15 minutes after the last renewal, and its run row is closed by the next run (D-185) |

**Seed row.** Created free by the sms migrations (anchor §8); no other row is ever added.

**Volumetrics & retention:** 1 row, kept.

### 3.7 Audit list (AUDIT_ENTRY, anchor §2.5)

AUDIT_ENTRY is defined in the anchor §2.5 and not repeated. SMS writes the entries below in the same local transaction as the change, one per changed field; `process` is the API id of the user function, the event type for the consumers or `JOB-CMN-01` for the reconciliation; `changed_by` is the acting Employee Id or Admin user name, the event's envelope actor (Part02 anchor §6.2) or `SYSTEM` for the reconciliation; `changed_at` the time of the change (as D-160).

| Record type | record_id | Field (`field`) | Written when (process) | Values |
| --- | --- | --- | --- | --- |
| SALARY_RECORD | id | `created`, then one entry per initial value: attendance_id, employee_id, work_date, from_time, to_time, day_wage_rate, attendance_version, status | Generate (`ams.attendance.approved` – SMS0080; `JOB-CMN-01` – SMS0100) | Old value empty; changed_by the envelope actor or `SYSTEM` |
| SALARY_RECORD | id | `status` | Approve (API-SMS-05), accept (API-SMS-02) | Old and new status |
| SALARY_RECORD | id | `status`, `remarks` | Approve by the Admin as an exception for a record without an active approver (API-SMS-05 with `justification`, SMS0050; BR-SMS-14, VR-SMS-05, D-214) | Old and new status; the justification (up to 500 characters); changed_by the Admin user name |
| SALARY_RECORD | id | `status`, dispute_remark | Dispute (API-SMS-03) | Old and new status; the new remark (the earlier one is in the previous entry) |
| SALARY_RECORD | id | `status`, resolution_explanation | Keep as is (API-SMS-06) | Old and new status; the new explanation |
| SALARY_RECORD | id | `status` with `remarks` | Void (`ams.attendance.reopened` – SMS0090; `JOB-CMN-01` – SMS0100) | Old status → VOIDED; the void reason; changed_by the envelope actor or `SYSTEM` |

Not audited (as D-160): id (never changes); copied values and the rate after creation (never change, BR-SMS-04); day_hours and day_wage_amount (generated from audited values); approver_id, approved_at, accepted_at, disputed_at and voided_at – the entry's `changed_by` and `changed_at` record who decided, accepted, disputed or voided and when; is_active (never changes); the common columns created_by to row_version; the system tables ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH and JOB_LOCK (logs and control, anchor §2.5). The history of one salary record – every dispute round, explanation, approval and void – is extracted by `ix_audit_entry_record` (anchor §2.5, ADM0020, BR-SMS-12). Rate and amounts are audited only as the rate value at creation, protected like the record (anchor §6, FR-ADM-104).

## 4. ER diagram

SMS entities with their keys and main columns (full column lists in §3); entities of other services are stubs with the key that links them to SMS. Dotted lines are references without a foreign key (anchor §2.2).

```mermaid
erDiagram
  SALARY_RECORD ||..o{ AUDIT_ENTRY : "is recorded by"
  EMPLOYEE ||..o{ SALARY_RECORD : "owns (employee_id, eims)"
  ATTENDANCE ||..o{ SALARY_RECORD : "is paid by (attendance_id, ams)"
  ATTENDANCE ||..o| ATTENDANCE_APPLIED_VERSION : "last applied version (attendance_id)"
  RECONCILIATION_RUN ||--o{ RECONCILIATION_MISMATCH : "finds"
  SALARY_RECORD ||..o{ RECONCILIATION_MISMATCH : "is named in (salary_record_id)"
  SALARY_RECORD {
    uuid id PK
    uuid attendance_id "UK where not VOIDED"
    varchar employee_id "IX with work_date"
    date work_date "copied"
    time from_time "copied"
    time to_time "copied"
    numeric day_hours "generated"
    numeric day_wage_rate "copied from EIMS"
    numeric day_wage_amount "generated"
    integer attendance_version "copied"
    varchar status "GENERATED MANAGER_APPROVED ACCEPTED DISPUTED VOIDED"
    varchar dispute_remark "latest"
    varchar resolution_explanation "latest"
    timestamptz voided_at "with remarks"
    integer row_version
  }
  ATTENDANCE_APPLIED_VERSION {
    uuid attendance_id PK
    integer applied_version
    varchar applied_by
    timestamptz applied_at
  }
  PROCESSED_EVENT {
    uuid event_id PK
    varchar event_type
    uuid subject_id
    integer subject_version
    timestamptz processed_at "90 days"
  }
  RECONCILIATION_RUN {
    uuid id PK
    varchar status "RUNNING SUCCEEDED FAILED"
    timestamptz started_at
    integer records_created
    integer records_voided
  }
  RECONCILIATION_MISMATCH {
    uuid id PK
    uuid run_id
    varchar kind
    uuid salary_record_id
  }
  JOB_LOCK {
    varchar job_name PK "JOB-CMN-01"
    timestamptz locked_until
  }
  AUDIT_ENTRY {
    uuid id PK
    varchar record_type "SALARY_RECORD"
    varchar record_id "record id"
  }
  EMPLOYEE {
    varchar employee_id "stub, eims"
  }
  ATTENDANCE {
    uuid id "stub, ams"
  }
```

**Text version of the diagram**

| Entity | Related entity | Relationship (verb) | Cardinality | Same / cross-service |
| --- | --- | --- | --- | --- |
| AUDIT_ENTRY | SALARY_RECORD | records each change (record_type, record_id) | 0..n : 1 | Same (sms), no foreign key (anchor §2.5) |
| SALARY_RECORD | EMPLOYEE | belongs to (employee_id copied at generation) | 0..n : 1 | Cross-service, no foreign key; read through INT-03, INT-04 (anchor §5) |
| SALARY_RECORD | ATTENDANCE | is paid for (attendance_id); at most one non-voided record per attendance | 0..n : 1 | Cross-service, no foreign key; events INT-01, INT-02 and API-AMS-11 |
| ATTENDANCE_APPLIED_VERSION | ATTENDANCE | holds the last applied version of (attendance_id) | 0..1 : 1 | Cross-service, no foreign key; no foreign key to SALARY_RECORD either (D-184) |
| PROCESSED_EVENT | – | consumed event ids (subject_id = attendance id) | – | Log; no foreign key |
| RECONCILIATION_MISMATCH | RECONCILIATION_RUN | found by (run_id) | 0..n : 1 | Same (sms), application check and index `ix_reconciliation_mismatch_run_id` (D-201) |
| RECONCILIATION_MISMATCH | SALARY_RECORD | names (salary_record_id) | 0..n : 1 | Same (sms), no foreign key (D-185) |
| JOB_LOCK | – | JOB-CMN-01 lease | – | Control row |

## 5. Module volumetrics & retention

Figures from PMS-BRD-M4-SMS §13 and the anchor §7 (about 100 employees, one salary record per approved attendance day, 0 % growth, 20 % headroom).

| Entity | Initial volume | Growth (per month) | 3-year volume | Retention | Archival / purge approach |
| --- | --- | --- | --- | --- | --- |
| SALARY_RECORD | 0 | About 2,200 plus regenerated after reopens | About 80,000 | Never deleted (BR-SMS-10, BR-CMN-06) | None |
| ATTENDANCE_APPLIED_VERSION | 0 | About 2,200 | About 80,000 | Kept – the ordering rule needs it | None |
| PROCESSED_EVENT | 0 | About 2,200 plus reopens | About 6,600 at any time | 90 days after processing | Clean-up step of JOB-CMN-01 (D-128) |
| RECONCILIATION_RUN | 0 | About 30 | About 1,100 | Kept like business records | None |
| RECONCILIATION_MISMATCH | 0 | Near 0 | Small | Kept with the run | None |
| JOB_LOCK | 1 row | 0 | 1 row | Kept | None |
| AUDIT_ENTRY (sms part) | 0 | About 24,000 (estimate: about 11 entries per record – creation with 8 initial values, approve, accept; more for disputes and voids) | About 870,000 | As long as the record (FR-ADM-103) | None |

The sms database stays under 400 MB in year 3, most of it the audit trail; no archival is needed (Part01 §17). The sms share (about 24,000 a month) is part of the anchor §7 total of about 40,000 entries a month for the four databases (OI-P03M4-01 closed, D-192; breakdown in PMS-HLD-Part03-M5-SUP §6).

## 6. Appendix

### 6.1 Sample data – generate, duplicate, approve, dispute, reopen and void, regenerate at a new rate, nightly run

Synthetic data only, no real wage figures (R-04). Ravi Test (EMP0002) reports to Kiran Sample (EMP0001); Ravi's hourly wage rate is ₹ 200.00, raised to ₹ 210.00 on 08-Jan. Attendance a-1 is Ravi's day 04-Jan-2027. Times in IST; stored in UTC.

| # | When | Action / actor | Entities affected |
| --- | --- | --- | --- |
| 1 | 05-Jan-2027 09:00:20 | Event e-1 `ams.attendance.approved` for a-1, version 2, 09:00–17:30, actor EMP0001 (SMS0080) | SALARY_RECORD s-1 GENERATED, from 09:00, to 17:30, day_hours 8.50 (generated), rate 200.00, amount 1700.00 (generated), attendance_version 2, created_by EMP0001, row_version 1; ATTENDANCE_APPLIED_VERSION a-1 = 2 by `ams.attendance.approved`; PROCESSED_EVENT e-1; audit `created` + 8 values |
| 2 | 05-Jan-2027 09:00:40 | e-1 delivered again | Pre-check finds e-1 – acknowledged as `duplicate`; nothing stored |
| 3 | 05-Jan-2027 10:00 | Kiran approves s-1 (API-SMS-05; a-1 applied version 2 = attendance_version 2) | s-1 MANAGER_APPROVED, approver_id EMP0001, approved_at set, row_version 2; audit `status` |
| 4 | 06-Jan-2027 11:00 | Ravi disputes s-1 "Out time was 17:00" (API-SMS-03) | s-1 DISPUTED, dispute_remark set, disputed_at set, row_version 3; audit `status`, dispute_remark |
| 5 | 06-Jan-2027 15:00 | Kiran reopens a-1 from the dialog (API-AMS-10 with version 2; AMS reads DISPUTED through API-SMS-07); event e-2 `ams.attendance.reopened`, version 3 (SMS0090) | s-1 VOIDED, remarks "Out time was 17:00 – please correct", voided_at 15:00, approver_id and approved_at kept, row_version 4; a-1 = 3 by `ams.attendance.reopened`; PROCESSED_EVENT e-2; audit `status` with the remarks, changed_by EMP0001 |
| 6 | 08-Jan-2027 | Rate raised to 210.00 in EIMS | Nothing in sms – s-1 keeps 200.00 (BR-SMS-02) |
| 7 | 09-Jan-2027 09:30 | Ravi corrects a-1 to 09:00–17:00 and resubmits, Kiran approves; event e-3, version 5 (SMS0080) | s-2 GENERATED, day_hours 8.00, rate 210.00, amount 1680.00, attendance_version 5; a-1 = 5; PROCESSED_EVENT e-3; the partial unique key allows s-2 because s-1 is VOIDED |
| 8 | 10-Jan-2027 01:00 | Nightly run (SMS0100) | RECONCILIATION_RUN r-9 RUNNING, then SUCCEEDED, created 0, voided 0, mismatches 0, events deleted 0; JOB_LOCK taken and released |

Rows after step 8 (selected columns):

| Table | Row |
| --- | --- |
| SALARY_RECORD | s-1 · a-1 · EMP0002 · 2027-01-04 · 09:00–17:30 · 8.50 h · 200.00 · 1700.00 · version 2 · VOIDED · approver_id EMP0001 · remarks set · voided_at set · row_version 4 |
| SALARY_RECORD | s-2 · a-1 · EMP0002 · 2027-01-04 · 09:00–17:00 · 8.00 h · 210.00 · 1680.00 · version 5 · GENERATED · approver_id empty · row_version 1 |
| ATTENDANCE_APPLIED_VERSION | a-1 · applied_version 5 · `ams.attendance.approved` |
| PROCESSED_EVENT | e-1, e-2, e-3 (deleted 90 days after processing) |
| RECONCILIATION_RUN | r-9 · SUCCEEDED · 0 · 0 · 0 · 0 |

A late redelivery of e-1 after step 7 is a `duplicate`; after 90 days, with e-1 deleted, its version 2 is not above 5, so it is `stale` (§3.3). INT-10 for a-1 after step 7 answers GENERATED with s-2 and version 5 (SMS0110).

### 6.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-P03M4-01 | The anchor §7 AUDIT_ENTRY roll-up (about 41,000 entries a month for four databases) is below the sms estimate of §5 (about 24,000 a month alone); refresh the roll-up and the Part01 §17 sizing (no impact on the "no archival" conclusion) | Enterprise Architect – set consistency check | Closed (D-192): the module estimates add up to the anchor total (about 40,000 a month for four databases); the anchor row gained the breakdown – PMS-HLD-Part03-M5-SUP §6 |

### 6.3 Items brought forward

Not in the template; records how this document settled the items handed over by its prompt (as in the EIMS, AMS and LMS data models).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) SALARY_RECORD columns, generated or stored amount, OI-P03-02 | Prompt; PMS-HLD-Part02-M4-SMS §5.3; BR-SMS-05 | Hours and amount generated, times, values and attendance version copied, void time in voided_at (D-182, D-183) |
| (b) One non-voided record per attendance | BR-SMS-01, D-25, NFR-06 | Partial unique index `uk_salary_record_attendance_id` where status <> VOIDED (D-182, D-183) |
| (c) Checks | BRD §6.1, §9.1; D-158 pattern | Status, time, rate, version, decision, accepted, disputed, explanation, void and is_active checks; Voided only by the system left to the service (D-183) |
| (d) ATTENDANCE_APPLIED_VERSION and PROCESSED_EVENT; 90-day clean-up | Part02 anchor §6.2; D-122, D-128 | Defined (D-184); only applied events stored; applied_at for the void guard |
| (e) RECONCILIATION_RUN and RECONCILIATION_MISMATCH | D-179 | Defined (D-185); a run left RUNNING closed by the next run |
| (f) JOB_LOCK (sms) | D-160 | AMS layout and lease rule, 15-minute lease, seed row (D-185) |
| (g) Index plan | Part02-M4-SMS reads, Part01 §14 | Partial unique key on attendance_id and (employee_id, work_date) on SALARY_RECORD, processed_at on PROCESSED_EVENT, run_id on RECONCILIATION_MISMATCH; more only after a load-test miss (D-183 to D-185) |
| (h) Audit list | Anchor §2.5, D-160 | SALARY_RECORD creation and status changes with remark, explanation or void reason; envelope actor or SYSTEM; decision times through changed_by and changed_at (D-186); PMS-HLD-Part02-M4-SMS audit cells aligned (rev 0.10) |
| (i) Classification | Anchor §6 | Rate and amount Sensitive – pay, never logged (D-183) |
| OI-P03-02 attendance times in salary records (data side) | Part03 anchor §9.1 | Settled (D-182): from_time and to_time copied at generation; anchor §9.1 closed |
| OI-P03-01 Part01 §12 and §17 alignment | Part03 anchor §9.1 | Closed (D-195) at the set consistency check – Part01 §12 and §17 aligned |
| OI-P02M4-01 | PMS-HLD-Part02-M4-SMS §5.2 | Closed (D-213); the void reason text is a value of remarks, no data-model impact |
