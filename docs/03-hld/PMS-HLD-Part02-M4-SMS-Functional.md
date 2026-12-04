# PMS – HLD Part02-M4: Salary Management System (SMS) Functional Design

Document ID: PMS-HLD-Part02-M4-SMS-Functional-v1.0
Module: Salary Management System (SMS)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2 and §3.1, based on the approved BRD set v1.0 (D-107), UX v1.1 (D-105), PMS-HLD-Part01 v1.0 rev 0.9, Part01a v1.0 rev 0.8, the Part02 anchor v1.0 rev 0.8, the Part03 anchor v1.0 rev 0.8 and the AMS, LMS and EIMS module documents as pattern; SMS Part02 design answers of 4 Dec 2026 – INT-10 as one batched, scope-checked salary-status read, event consumers with a pre-check, rate read and one transaction, from and to time copied from the approved event (OI-P03-02, functional side), reconciliation under a lease with keyset paging, review grouping (D-173) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§3.1 approved (D-173) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§3.1 approved (D-173) |
| Business analyst | | | |
| Dev lead | | | |

## 2. Introduction: Function design

This document describes the high-level solution approach for each system function of the Salary Management System (SMS) module: APIs, event consumers, the nightly job, database and scenarios. Architecture-wide decisions (stack, resilience defaults, logging, security) are in PMS-HLD-Part01; cross-module flows and common design conventions (API, events, errors, audit and activity log, frontend) are in the Part02 anchor. Neither is repeated here. It follows the structure and depth of PMS-HLD-Part02-M2-AMS-Functional, the producer of the events SMS consumes and the caller of its salary-status read.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids `SMS0010` to `SMS0120` in steps of 10 (anchor §4); API references `[API-SMS-nn : METHOD /api/sms/v1/<resource> (Purpose : …)]`, rolled up in §4.2; business statuses stay in PMS-BRD-M4-SMS §6.1; the design is technology-neutral and names the gateway, broker and identity provider by role.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-SMS, VR-SMS, BR-SMS, BR-CMN, FR-CMN, SCR-SMS, SCR-SH, UJ-SMS, UJ-SYS) and not restated. Column definitions belong to PMS-HLD-Part03-M4-SMS-Datamodel (planned); this document names the entities SALARY_RECORD, ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH, JOB_LOCK (sms) and AUDIT_ENTRY and the rules of the Part03 anchor, not columns.
- Cross-module flows XF-02 to XF-05 and XF-08 stay in the Part02 anchor §5; the function chapters here design only the SMS steps of each flow. The AMS side (AMS0050 and AMS0080 as callers of SMS0110, AMS0080 reopen called from the SMS0070 dialog, AMS0090 outbox relay and event schemas v1, AMS0100 reconciliation read API-AMS-11) is designed in PMS-HLD-Part02-M2-AMS; the EIMS APIs SMS calls (API-EIMS-22 to 26) in PMS-HLD-Part02-M1-EIMS.
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Notifications: none by email in the POC (C-05, NM is Phase 2). Each function's §3.2.n.5.9 shows "None (C-05)" with its audit and activity-log entries; the in-app items of BRD §10 (NOT-SMS-01 to 07) are list statuses, tiles, dashboard to-do items, inbox items and the Admin last-run tile supplied by SMS0010, SMS0040 and SMS0120.
- SMS publishes no events. It consumes `ams.attendance.approved` v1 and `ams.attendance.reopened` v1 through one durable subscription (SMS0080, SMS0090) and runs one scheduled job, JOB-CMN-01 (SMS0100). §4.3 and §4.4 record them.
- Every diagram keeps a text-version table.

**Settled in this document (D-173).**

- **INT-10 salary-status read (prompt item (a), D-150, D-152).** SMS0110 is one batched read for AMS: 1 to 100 attendance ids per call, relayed user token, answered per id with the status of the non-voided salary record (GENERATED, MANAGER_APPROVED, ACCEPTED, DISPUTED) or NONE, and the attendance version SMS last applied. SMS checks the caller's scope itself through API-EIMS-25 (approvees) – it never trusts the caller to have filtered the ids – and returns NOT_IN_SCOPE for ids of other owners. One read serves the AMS0050 History page and the server-side check before a reopen (AMS0080, D-122). API id and endpoint are assigned in §3.2.11 and recorded in the anchor §7.1 INT-10 row at close-out.
- **Attendance id and version in salary-record responses (prompt item (b), D-152).** Every salary-record row SMS returns to an approver (SMS0040 and the approval items of SMS0120) carries `attendanceId` and `attendanceVersion` – the version SMS last applied for that attendance – so the SMS0070 dialog can call AMS0080 [API-AMS-10] with the attendance version.
- **Event consumers (prompt item (c), anchor §6.2, D-122, D-153).** SMS0080 and SMS0090 are idempotent competing consumers of the v1 events. Each delivery is first pre-checked without a transaction: a known event id (PROCESSED_EVENT) or a subject version not above the last applied version (ATTENDANCE_APPLIED_VERSION) is acknowledged with no change and logged as duplicate or stale. For an approved event that still applies, SMS reads the current hourly wage rate through API-EIMS-26 (INT-05, service token) before any lock is taken (XF-02 step 6). Then one local transaction locks or creates the attendance's applied-version row, repeats both checks, writes the salary change, the processed event id, the applied version and the audit entries with the event's actor (anchor §6.2). A rate read or database failure leaves the event unacknowledged: redelivery up to 5 times with backoff, then the dead-letter queue and an alert (Part01 §8.5); the nightly reconciliation repairs the outcome. Dead-letter inspection and replay stay with the standard (OI-P01a-07, reference only).
- **Attendance from and to time (OI-P03-02, functional side).** SMS holds the from and to time shown on the salary screens as values copied into the salary record when it is generated – from the approved event, which carries them since D-147, or from the API-AMS-11 row when the reconciliation generates the record. No read from AMS at view time, so the salary screens do not depend on AMS. The columns are defined in PMS-HLD-Part03-M4-SMS-Datamodel.
- **Nightly reconciliation (prompt item (d), D-24, D-128, D-154, D-160).** SMS0100 runs JOB-CMN-01 at 01:00 IST under the JOB_LOCK (sms) row of the job, with the AMS layout and lease rule (a 15-minute lease on the database clock, renewed while the run is alive). It reads API-AMS-11 in keyset pages of 100 in attendance-id order and merges each page with the non-voided salary records of the same id range: it creates missing records (rate read per record, BR-SMS-02) and voids stale ones, one transaction each, storing the version it read under the same ordering rule as the consumers; other mismatches – more than one non-voided record, hours that differ, owner or work date that differ – are logged in RECONCILIATION_MISMATCH and never changed (FR-SMS-044). A failed page read is retried 3 times with backoff; a run that still fails is logged FAILED with its flow reference and an alert, and the next night repairs. The last step deletes processed event ids older than 90 days (Part03 anchor §7). Each run is logged in RECONCILIATION_RUN.
- **No in-memory copies (OI-P03-03, D-147).** SMS keeps no copy of employee details, approver, approvees or the hourly wage rate: every request that needs them reads EIMS at that moment, one batched call per request (API-EIMS-22 to 26, D-138). The rate is copied into the salary record only as the record's own value (BR-SMS-02), never as a cache.

**Threat review in §3.2.n.5.8 (D-130).** Every function's "Security & data privacy" part keeps the template's five rows and adds one "Threat review" row per trust boundary the function crosses, naming only the STRIDE threats that apply there and the existing control by reference. A threat without an existing control becomes an open item of this document (§5.2). SMS crosses no identity-provider boundary (TB-4).

| Boundary | From → to | Typical threats | Existing controls (reference) |
| --- | --- | --- | --- |
| TB-1 | Browser → edge and API gateway | S (stolen session), T (forged request), I (data in transit), D (request flood) | HttpOnly session cookie and CSRF token (ADR-004, Part01 §9.6); TLS with HSTS, WAF and rate limit at the edge (ADR-005, Part01 §9.8); payload limit 1 MB |
| TB-2 | API gateway → SMS service | S (call without a valid user), E (route or record outside the role or data scope), R (action without a trace), I (wage rate or amount shown outside the scope) | Gateway route per role group, access token validated again by the service (Part01 §9.7, §9.8); role and data scope in the service and in the query (UM0060); neutral refused response (anchor §6.3, D-99); flow reference and activity log (Part01 §10.3, §10.5); rate and amounts never logged (Part01 §10.8) |
| TB-3 | SMS → EIMS and AMS; AMS and the shell → SMS; broker → SMS subscription | S (caller or publisher not the service it claims), E (internal API reached from the browser), I (more data than the caller needs), T (forged or replayed event), D (event flood or poison message) | Service token or relayed user token, network policies per service pair (Part01 §9.9, D-111); `/internal/` APIs never routed by the gateway (anchor §6.1); responses limited to the fields of the integration (INT-03 to 05, 07, 10); broker credentials per service, consume right on the SMS subscription only (Part01 §9.10); event id and subject-version checks (anchor §6.2); redelivery limit, processing time limit and dead-letter queue (Part01 §8.5); flow reference carried on every call and event |
| TB-5 | SMS service → sms database | T (change outside the application), R (change without audit), I (data at rest – wage rate and amounts) | Database per service with its own credentials (Part03 anchor §2.2); audit entry in the same transaction, insert-and-select-only grant on AUDIT_ENTRY (Part03 anchor §2.5); encrypted storage and backups (Part03 anchor §6, Sensitive – pay) |

### 2.1 Reference documents

**Requirement documents**

| # | Document | Version |
| --- | --- | --- |
| 1 | PMS-BRD (anchor) – §4.3 roles and data scope, §5.3 dashboard and inbox, §6 BR-CMN (BR-CMN-13 rate, 15 reopen, 16 voided, 17 approved only), §7 INT-01 to INT-05, INT-07, INT-10, JOB-CMN-01; PMS-BRD-M4-SMS; PMS-BRD-M5-SUP (FR-UM-015, FR-ADM-101 to 117) | v1.0, approved baseline (D-107) |
| 2 | UX Journey Index and UX Summaries SCR-SMS-01, SCR-SMS-02, SCR-SH-03, SCR-SH-04; mockups `docs/01-ux/mockups/html/scr-sms-0*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-173; ADR-001 to ADR-006 (ADR-006 outbox, idempotent consumer and nightly reconciliation above all) |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 | Overall architecture and design: integration catalogue §8.2 (rows 1 to 5, 8, 11), outbox, job lock and broker §8.3, resilience defaults §8.5, authorization §9.7 to §9.9, log record §10.3, flow reference §10.5, alerts §10.7, masking §10.8, load tests (§14), NFR realization §16.3 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.8 | Principles and patterns catalogue; ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.8 | Function index §4, cross-module flows XF-02 to XF-05 and XF-08 (§5), API, event, error, audit and frontend conventions (§6), roll-up inventories (§7) |
| 4 | PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.11 | Pattern of this document; AMS0050 and AMS0080 call SMS0110 (INT-10); AMS0080 [API-AMS-10] called from the SMS0070 dialog; AMS0090 event schemas v1 (§4.3); AMS0100 [API-AMS-11] read by SMS0100 |
| 5 | PMS-HLD-Part02-M3-LMS-Functional v1.0 rev 0.8 | Latest depth; one read per screen, bulk decisions with a result per item, dashboard card and approval items pattern (D-163 to D-168) |
| 6 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.11 | EIMS APIs that SMS calls: API-EIMS-22 to 25 (INT-03, INT-04) and API-EIMS-26 (INT-05, hourly wage rate, service token) |
| 7 | PMS-HLD-Part02-M5-SUP-Functional (planned) | UM0060 role and data-scope checks, UM0070 no-access page, ADM0010 to ADM0060 audit, activity log and flow reference |
| 8 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.8, PMS-HLD-Part03-M2-AMS-Datamodel v1.0 rev 0.5 (JOB_LOCK layout and lease rule, D-160) and PMS-HLD-Part03-M4-SMS-Datamodel (planned) | Data model: sms ownership, conventions, common columns, common audit entry, cross-service rows; SMS entity definitions |
| 9 | API contract `contracts/openapi/sms-v1.yaml` (planned); event schemas `contracts/events/ams.attendance.approved-v1.json` and `ams.attendance.reopened-v1.json` (D-153) | OpenAPI 3 contract of the SMS APIs; the event schemas SMS consumes |

## 3. Module: Salary Management System

### 3.1 Preread

#### 3.1.1 Overview

SMS keeps one salary record per approved attendance day: hours, the hourly wage rate copied at generation and the amount (BR-SMS-01, 02, 05). Records are generated and voided only by the system; people approve, accept, dispute or keep them as is (BR-SMS-04, 06, 10).

| Item | Detail |
| --- | --- |
| What it does | My salary tiles, list and total for a period; accept one or several and dispute one with a remark; team salary with Needs action, All records and team totals; approve generated records (one or several); Keep as is with an explanation; the reopen dialog that calls AMS; generate on attendance approved and void on attendance reopened; nightly reconciliation with a run log; salary status for AMS; SMS card, to-do items, inbox items and the Admin last-run tile for the shell (PMS-BRD-M4-SMS §7, §11, §12) |
| Who uses it | Employee and Manager (own salary); Manager (direct reports' records, active and inactive); Admin (the top-level employee's records only, through SCR-SMS-02 and the approvals inbox, D-58, D-63; the last reconciliation run on the dashboard); AMS (INT-10); the broker subscription (INT-01, INT-02); the scheduler (JOB-CMN-01) – BRD §4 |
| What it owns | Data in the sms database: SALARY_RECORD and the system tables ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH, JOB_LOCK and AUDIT_ENTRY (Part03 anchor §2.2). APIs under `/api/sms/v1`: the screen APIs of SCR-SMS-01 and 02 and the APIs AMS and the shell use – INT-07 and INT-10 (§4.2). The durable SMS subscription on the attendance events topic |
| What it does not own | Attendance and its status – AMS (events INT-01, INT-02; API-AMS-11; the reopen itself, AMS0080); employee details, reporting line, approver and approvees, the hourly wage rate – EIMS (INT-03 to INT-05) |
| Depends on | EIMS (API-EIMS-22 to 26); AMS (API-AMS-10 from the SMS0070 dialog, API-AMS-11 for SMS0100); the broker topic and the SMS subscription; API gateway and shell (session, routing, layout); ADM0010 to ADM0060 for audit, activity log and flow reference |
| Used by | Shell (INT-07: SMS card, inbox items and last-run tile, SH0020 to SH0040); AMS (INT-10, SMS0110 – AMS0050, AMS0080) |
| In-memory copies of other services' data | None (OI-P03-03, D-147). Values copied from the approved event or API-AMS-11 (Employee Id, work date, from and to time, hours) and the rate read at generation are the salary record's own values, kept with it (Part03 anchor §2.2, §5) |
| Events and jobs | Consumes `ams.attendance.approved` v1 (SMS0080) and `ams.attendance.reopened` v1 (SMS0090); runs JOB-CMN-01 (SMS0100); publishes no events (BRD §11) |

#### 3.1.2 Module process flow

```mermaid
flowchart TD
  EV1(["AMS event: attendance approved"]) --> F80["SMS0080 Generate<br/>(rate from EIMS, copied values)"]
  J0(["Scheduler 01:00 IST"]) --> F100["SMS0100 Reconciliation<br/>(create missing, void stale, log mismatches)"]
  F80 --> GE["Generated"]
  F100 --> GE
  M0(["Approver: Team tab or approvals inbox"]) --> F40["SMS0040 Team salary<br/>(Needs action, All records, totals)"]
  GE --> F40
  F40 --> F50["SMS0050 Approve, one or several"]
  F50 --> MA["Manager Approved"]
  E0(["Employee or Manager: My salary"]) --> F10["SMS0010 My salary<br/>(tiles, list, total, Show voided)"]
  MA --> F10
  F10 --> Q1{"Employee decision"}
  Q1 -- "accept, one or several" --> F20["SMS0020 Accept"]
  Q1 -- "dispute one with a remark" --> F30["SMS0030 Dispute"]
  F20 --> AC["Accepted, final"]
  F30 --> DI["Disputed"]
  DI --> Q2{"Approver decision"}
  Q2 -- "keep as is with an explanation" --> F60["SMS0060 Keep as is"]
  F60 --> MA
  Q2 -- "reopen attendance" --> F70["SMS0070 Reopen dialog<br/>(calls AMS0080)"]
  F70 -.-> EV2(["AMS event: attendance reopened"])
  EV2 --> F90["SMS0090 Void"]
  F90 --> VO["Voided, final"]
  F100 -. "attendance no longer Approved" .-> VO
  A1(["AMS0050 History, AMS0080 check"]) -.-> F110["SMS0110 Salary status (INT-10)"]
  SH(["Shell: Home and Approvals"]) -.-> F120["SMS0120 Card, to-do items, inbox items, last run"]
```

**Text version of the diagram**

| Step | Function id | Actor | From state | Action / decision | To state / handover |
| --- | --- | --- | --- | --- | --- |
| 1 | SMS0080 | System (SMS subscription) | – | Attendance approved event: duplicate and version checks, rate read, record generated | Generated; inbox item for the approver (SMS0120) |
| 2 | SMS0100 | System (scheduler, 01:00 IST) | – or any non-voided status | Compare approved attendance with salary records; create missing, void stale, log other mismatches | Generated or Voided; run logged |
| 3 | SMS0040 | Manager; Admin for the top-level employee | Generated, Disputed, decided | Needs action, All records and team totals | Read only |
| 4 | SMS0050 | As step 3 | Generated | Approve one or several (attendance still Approved) | Manager Approved |
| 5 | SMS0010 | Employee, Manager (own) | Any | Tiles, list and total for a period; Show voided; Team tab for a manager | Read only |
| 6 | SMS0020 | Owner | Manager Approved | Accept one or several | Accepted (final) |
| 7 | SMS0030 | Owner | Manager Approved | Dispute one with a remark | Disputed; inbox item for the approver |
| 8 | SMS0060 | As step 3 | Disputed | Keep as is with an explanation | Manager Approved (back to step 5) |
| 9 | SMS0070 | As step 3 | Disputed | Reopen dialog: remarks, then AMS0080 with the attendance version | Attendance Rejected in AMS; reopened event |
| 10 | SMS0090 | System (SMS subscription) | Any non-voided | Attendance reopened event: duplicate and version checks, void | Voided (final) with the reopen remarks and date |
| 11 | SMS0110 | AMS (relayed user token) | – | Salary status for up to 100 attendance ids | Read only (XF-03) |
| 12 | SMS0120 | Shell | – | SMS card, to-do items, inbox items, Admin last-run tile | Read only (XF-05) |

#### 3.1.3 High-level ER diagram

Entity level only; full definitions in PMS-HLD-Part03-M4-SMS-Datamodel (planned).

```mermaid
flowchart LR
  SAL["SALARY_RECORD"]
  AAV["ATTENDANCE_APPLIED_VERSION"]
  PE["PROCESSED_EVENT"]
  RR["RECONCILIATION_RUN"]
  RM["RECONCILIATION_MISMATCH"]
  JL["JOB_LOCK (sms)"]
  AUD["AUDIT_ENTRY<br/>(insert-only)"]
  EMP(["Employee in EIMS<br/>(by Employee Id, no FK)"])
  ATT(["Attendance in AMS<br/>(by attendance id, no FK)"])
  SAL -- "belongs to (0..n : 1)" --> EMP
  SAL -- "is paid for (0..n : 1)" --> ATT
  AAV -. "last applied version of (1 : 1)" .-> ATT
  RM -- "found by (0..n : 1)" --> RR
  AUD -. "records changes of (by record type and id)" .-> SAL
```

**Text version of the diagram**

| Entity | Related entity | Relationship | Cardinality | Rule |
| --- | --- | --- | --- | --- |
| SALARY_RECORD | Employee (EIMS) | belongs to, by Employee Id copied from the attendance | 0..n : 1 | No foreign key across databases (Part03 anchor §2.2) |
| SALARY_RECORD | Attendance (AMS) | is paid for, by attendance id | 0..n : 1 | At most one non-voided record per attendance (BR-SMS-01, NFR-06) – a database rule, handed to PMS-HLD-Part03-M4-SMS; voided records are kept (BR-SMS-10) |
| SALARY_RECORD | Employee (EIMS) | decided by, approver id stored only with the decision | 0..n : 0..1 | Approver resolved from EIMS whenever an item is listed or decided (BR-CMN-02, XF-08) |
| ATTENDANCE_APPLIED_VERSION | Attendance (AMS) | last applied version of, by attendance id | 1 : 1 | One row per attendance whose event or reconciliation was applied; its row lock serialises two SMS instances on one attendance (anchor §6.2) |
| PROCESSED_EVENT | Event of the attendance topic | consumed event id | 1 : 1 | Unique event id; deleted after 90 days by the last step of JOB-CMN-01 (Part03 anchor §7) |
| RECONCILIATION_MISMATCH | RECONCILIATION_RUN | found by | 0..n : 1 | Foreign key inside sms; attendance and salary record held by id |
| JOB_LOCK (sms) | – | – | One row per job | JOB-CMN-01 lease, same layout and lease rule as JOB_LOCK (ams) (D-160) |
| AUDIT_ENTRY | SALARY_RECORD | records each change | 0..n : 1 | Record type SALARY_RECORD; no foreign key; written in the same transaction (Part03 anchor §2.5) |

#### 3.1.4 Status lifecycle

Business statuses and transitions are defined in PMS-BRD-M4-SMS §6.1. Technical handling:

- Salary status is the `status` of SALARY_RECORD with a check constraint of the BRD codes GENERATED, MANAGER_APPROVED, ACCEPTED, DISPUTED, VOIDED. Records are never deleted; `is_active` stays true, no user action sets it in the POC (BR-CMN-06).
- Each user transition is one command API of the owning function. The service checks the actor, data scope and current status, then updates the record with the version the command carries (row_version + 1); a version or status that no longer matches is refused (SMS-CON-001 or a BUS code) and nothing changes (anchor §6.1, VR-SMS-04).
- System transitions (generate, void) are made by the consumers and the reconciliation under the ordering rule of the anchor §6.2; they carry no user version and run in the transaction that stores the applied attendance version.
- No transition emits an event (BRD §11).
- Every transition writes its audit entries in the same local transaction and an activity-log record with the function's step names (anchor §6.4). For system transitions the audit actor is the event's actor (SMS0080, SMS0090) or SYSTEM for the reconciliation. Approver and decision time are recorded as the record's approver id and approved date (BRD §9.1).

| Transition | Enforced in | Event emitted | Audit / activity entry |
| --- | --- | --- | --- |
| – → Generated | SMS0080 (event), SMS0100 (reconciliation) | None | SALARY_RECORD `created` with initial values; actor from the approved event, or SYSTEM |
| Generated → Manager Approved | SMS0050 | None | `status`; approver id and approved date |
| Manager Approved → Accepted | SMS0020 | None | `status`; Accepted Date |
| Manager Approved → Disputed | SMS0030 | None | `status`, dispute remark; Disputed Date |
| Disputed → Manager Approved | SMS0060 | None | `status`, resolution explanation; approver id and approved date |
| Generated, Manager Approved, Disputed → Voided | SMS0090 (event), SMS0100 (reconciliation) | None | `status` with the void reason (reopen remarks and date, or the reconciliation reason); actor from the reopened event, or SYSTEM |

#### 3.1.5 System function index

| Function id | System function | Type (screen / API / backend job) | UX screen | Delivery phase | Design status |
| --- | --- | --- | --- | --- | --- |
| SMS0010 | View my salary – period, tiles, records, voided toggle, total (FR-SMS-001 to 006, 012 to 014) | Screen | SCR-SMS-01 | POC | Not started |
| SMS0020 | Accept salary records, one or several (FR-SMS-007, 008, 011) | Screen | SCR-SMS-01 | POC | Not started |
| SMS0030 | Dispute a salary record with a remark (FR-SMS-009 to 011) | Screen | SCR-SMS-01 | POC | Not started |
| SMS0040 | View team salary – needs action, all records, team totals (FR-SMS-020, 021, 023, 027 to 029) | Screen | SCR-SMS-02 | POC | Not started |
| SMS0050 | Approve generated salary records, one or several (FR-SMS-022, 024) | Screen | SCR-SMS-02, SCR-SH-04 | POC | Not started |
| SMS0060 | Close a dispute with Keep as is (FR-SMS-025) | Screen | SCR-SMS-02, SCR-SH-04 | POC | Not started |
| SMS0070 | Start a reopen from a disputed salary record – dialog calling AMS0080 (FR-SMS-026) | Screen | SCR-SMS-02, SCR-SH-04 | POC | Not started |
| SMS0080 | Generate a salary record on attendance approved (FR-SMS-040, 041; INT-01, INT-05) | Backend process (event) | – | POC | Not started |
| SMS0090 | Void the salary record on attendance reopened (FR-SMS-042; INT-02) | Backend process (event) | – | POC | Not started |
| SMS0100 | Nightly salary reconciliation (FR-SMS-043 to 045; JOB-CMN-01) | Backend job | – | POC | Not started |
| SMS0110 | Provide salary status for approved attendance (FR-SMS-046; INT-10) | API | – | POC | Not started |
| SMS0120 | Supply SMS dashboard tiles, to-do items, inbox items and last reconciliation run (INT-07) | API | SCR-SH-03, SCR-SH-04 | POC | Not started |

Review grouping (each review adds a revision row): R1 §1–§3.1 · R2 SMS0010 · R3 SMS0020–SMS0030 · R4 SMS0040 · R5 SMS0050–SMS0070 · R6 SMS0080–SMS0090 · R7 SMS0100 · R8 SMS0110–SMS0120 · R9 §4–§5.

### 3.2 SMS system functions

Drafted review by review (R2 to R8).

## 4. Module summaries

Drafted in R9.

## 5. Appendix

Drafted in R9.
