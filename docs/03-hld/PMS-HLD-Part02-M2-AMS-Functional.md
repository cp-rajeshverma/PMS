# PMS – HLD Part02-M2: Attendance Management System (AMS) Functional Design

Document ID: PMS-HLD-Part02-M2-AMS-Functional-v1.0
Module: Attendance Management System (AMS)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 03-Dec-2026 | Rajesh Verma | First draft of §1–§2 and §3.1, based on the approved BRD set v1.0 (D-107), UX v1.1 (D-105), PMS-HLD-Part01 v1.0 rev 0.9, Part01a v1.0 rev 0.8, the Part02 anchor v1.0 rev 0.6, the Part03 anchor v1.0 rev 0.5 and the EIMS module documents as pattern; AMS Part02 design answers of 3 Dec 2026 – OI-P02-02 re-check at approval, OI-P03-03 no in-memory copy, approved event with from and to time, review grouping (D-147) |
| 1.0 | 0.2 | 03-Dec-2026 | Rajesh Verma | §3.2.1 AMS0010 my attendance drafted: API-AMS-01 one month read, INT-06 leave-dates range read from LMS0070, missing weekdays with any active entry, leave unavailable hides missing days (D-148) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 03-Dec-2026 | §1–§3.1 approved (D-147); §3.2.1 AMS0010 approved (D-148) |
| Product owner | Rajesh Verma | 03-Dec-2026 | §1–§3.1 approved (D-147); §3.2.1 AMS0010 approved (D-148) |
| Business analyst | | | |
| Dev lead | | | |

## 2. Introduction: Function design

This document describes the high-level solution approach for each system function of the Attendance Management System (AMS) module: APIs, events, database, orchestration and scenarios. Architecture-wide decisions (stack, resilience defaults, logging, security) are in PMS-HLD-Part01; cross-module flows and common design conventions (API, events, errors, audit and activity log, frontend) are in the Part02 anchor. Neither is repeated here. It follows the structure and depth of PMS-HLD-Part02-M1-EIMS-Functional.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids `AMS0010` to `AMS0130` in steps of 10 (anchor §4); API references `[API-AMS-nn : METHOD /api/ams/v1/<resource> (Purpose : …)]`, rolled up in §4.2; business statuses stay in PMS-BRD-M2-AMS §6.1; the design is technology-neutral and names the broker, gateway and identity provider by role.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-AMS, VR-AMS, BR-AMS, BR-CMN, FR-CMN, SCR-AMS, SCR-SH, UJ-AMS) and not restated. Column definitions belong to PMS-HLD-Part03-M2-AMS-Datamodel (planned); this document names the entities ATTENDANCE, OUTBOX_EVENT, JOB_LOCK and AUDIT_ENTRY and the rules of the Part03 anchor, not columns.
- Cross-module flows XF-02 to XF-08 stay in the Part02 anchor §5; the function chapters here design only the AMS steps of each flow. The SMS side of the hand-over (SMS0080, SMS0090, SMS0100, SMS0110) is designed in PMS-HLD-Part02-M4-SMS (planned); LMS0070 and LMS0080 in PMS-HLD-Part02-M3-LMS (planned).
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Notifications: none in the POC (C-05, NM is Phase 2). Each function's §3.2.n.5.9 shows "None (C-05)" with its audit and activity-log entries; the in-app items of BRD §10 (NOT-AMS-01 to 06) are calendar flags, dashboard to-do items and inbox items supplied by AMS0010 and AMS0130.
- Every diagram keeps a text-version table.

**Settled in this document (D-147).**

- **Attendance / leave and date-of-joining checks across databases (OI-P02-02).** The save and submit checks stay as the anchor designs them (XF-06, INT-06; never skipped). In addition, the approval (AMS0060) re-checks each item before its transaction: leave on the work date through INT-06 (LMS0070) and the date of joining from the employee details that the approval reads from EIMS anyway (INT-03). LMS re-checks attendance through AMS0110 when leave is approved (LMS0050, PMS-HLD-Part02-M3-LMS). Only approved records count for salary (BR-CMN-17), so two submissions that passed each other's check at the same moment, or a backdated entry saved while the Admin moves the date of joining (XF-07), are refused at decision time and the approver rejects one. The window left – two conflicting records approved at the same instant – is accepted for the POC. No new entity, job or ADR.
- **In-memory copies of employee and approver details (OI-P03-03).** AMS keeps no copy: every request that needs employee details, the approver or the approvees reads them from EIMS at that moment, with one batched call per request (API-EIMS-22 to 25, D-138). A manager change (XF-08) or a deactivation is therefore seen at once. LMS and SMS follow the same rule; a copy is reconsidered only if the load tests PT-02, PT-03 or PT-06 (Part01 §14) miss NFR-01, as a new decision.
- **Event payloads.** `ams.attendance.approved` carries the from and to time with the hours (anchor §6.2), so OI-P03-02 can be decided in PMS-HLD-Part03-M4-SMS without a change to the AMS contract. Schemas in AMS0090.
- **Dead-letter replay (OI-P01a-07).** Reference only: AMS0090 designs the publish side and the hand-off to the dead-letter queue of anchor §6.2; inspection and replay stay with docs/04-standards/api-and-integration (planned).

**Threat review in §3.2.n.5.8 (D-130).** Every function's "Security & data privacy" part keeps the template's five rows and adds one "Threat review" row per trust boundary the function crosses, naming only the STRIDE threats that apply there and the existing control by reference. A threat without an existing control becomes an open item of this document (§5.2). AMS crosses no identity-provider boundary (TB-4).

| Boundary | From → to | Typical threats | Existing controls (reference) |
| --- | --- | --- | --- |
| TB-1 | Browser → edge and API gateway | S (stolen session), T (forged request), I (data in transit), D (request flood) | HttpOnly session cookie and CSRF token (ADR-004, Part01 §9.6); TLS with HSTS, WAF and rate limit at the edge (ADR-005, Part01 §9.8); payload limit 1 MB |
| TB-2 | API gateway → AMS service | S (call without a valid user), E (route or record outside the role or data scope), R (action without a trace) | Gateway route per role group, access token validated again by the service (Part01 §9.7, §9.8); role and data scope in the service and in the query (UM0060); neutral refused response (anchor §6.3, D-99); flow reference and activity log (Part01 §10.3, §10.5) |
| TB-3 | AMS → EIMS, LMS, SMS and the broker; EIMS, LMS, SMS and the shell → AMS | S (caller not the service it claims), E (internal API reached from the browser), I (more data than the caller needs), T / R (event changed or published without a trace) | Service token or relayed user token, network policies per service pair (Part01 §9.9, D-111); `/internal/` APIs never routed by the gateway (anchor §6.1); responses limited to the fields of the integration (INT-01, 02, 06, 07, 09, 10; reconciliation read); broker credentials per service, event envelope with event id, actor and flow reference (Part01 §8.2, anchor §6.2) |
| TB-5 | AMS service → ams database | T (change outside the application), R (change without audit), I (data at rest) | Database per service with its own credentials (Part03 anchor §2.2); audit entry and outbox row in the same transaction, insert-and-select-only grant on AUDIT_ENTRY (Part03 anchor §2.5); encrypted storage and backups (Part03 anchor §6) |

### 2.1 Reference documents

**Requirement documents**

| # | Document | Version |
| --- | --- | --- |
| 1 | PMS-BRD (anchor) – §4.3 roles and data scope, §5.3 dashboard and inbox, §6 BR-CMN, §7 INT-01 to INT-04, INT-06, INT-07, INT-09, INT-10, JOB-CMN-01; PMS-BRD-M2-AMS; PMS-BRD-M5-SUP (FR-UM-015, FR-ADM-101 to 117) | v1.0, approved baseline (D-107) |
| 2 | UX Journey Index and UX Summaries SCR-AMS-01 to 03, SCR-SH-03, SCR-SH-04; mockups `docs/01-ux/mockups/html/scr-ams-0*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-147; ADR-001 to ADR-006 (ADR-001, ADR-004 and ADR-006 above all) |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 | Overall architecture and design: integration catalogue §8.2 (rows 1 to 5, 7, 8, 10, 11), outbox and job lock §8.3, resilience defaults §8.5, authorization §9.7 to §9.9, log record §10.3, flow reference §10.5, masking §10.8, load tests PT-02, PT-03, PT-06 (§14), NFR realization §16.3 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.8 | Principles and patterns (AP-EIP-61, AP-DATA-11 outbox; AP-CP-11, AP-EIP-51 competing consumers in SMS); ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.6 | Function index §4, cross-module flows XF-02 to XF-08 (§5), API, event, error, audit and frontend conventions (§6), roll-up inventories (§7) |
| 4 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.11 | Pattern of this document; EIMS APIs that AMS calls: API-EIMS-22 to 25 (INT-03, INT-04); EIMS0040 calls AMS0120 (INT-09) |
| 5 | PMS-HLD-Part02-M3-LMS, M4-SMS-Functional (planned) | LMS0070 and LMS0050 (INT-06 and the re-check at leave approval); SMS0070 (reopen dialog), SMS0080, SMS0090 (event consumers), SMS0100 (JOB-CMN-01), SMS0110 (INT-10) |
| 6 | PMS-HLD-Part02-M5-SUP-Functional (planned) | UM0060 role and data-scope checks, UM0070 no-access page, ADM0010 to ADM0060 audit, activity log and flow reference |
| 7 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.5 and PMS-HLD-Part03-M2-AMS-Datamodel (planned) | Data model: ams ownership, conventions, common columns, common audit entry, cross-service rows, JOB-AMS-01 clean-up rule; AMS entity definitions |
| 8 | API and event contracts `contracts/openapi/ams-v1.yaml`, `contracts/events/ams.attendance.approved-v1.json`, `contracts/events/ams.attendance.reopened-v1.json` (planned) | OpenAPI 3 contract of the AMS APIs; event schemas |

## 3. Module: Attendance Management System

### 3.1 Preread

#### 3.1.1 Overview

AMS records the hours an employee worked, one entry per day, and is the only source of the hours that SMS pays (BR-CMN-17).

| Item | Detail |
| --- | --- |
| What it does | Daily attendance entry with from and to time in 15-minute steps: save as draft, submit, correct and resubmit after rejection, discard a Draft or Rejected entry; my-attendance month calendar and list with tiles, missing weekdays and leave days; team review with approve (one or several), reject and history; reopen of approved attendance after a salary dispute; hand-over of approvals and reopens to SMS (PMS-BRD-M2-AMS §7) |
| Who uses it | Employee and Manager (own attendance); Manager (direct reports' attendance, active and inactive); Admin (the top-level employee's attendance only, through SCR-AMS-03 and the approvals inbox, D-58, D-63); systems SYS-SMS and SYS-REC (events and the reconciliation read); EIMS and LMS (date checks) – BRD §4 |
| What it owns | Data in the ams database: ATTENDANCE, system tables OUTBOX_EVENT, JOB_LOCK and AUDIT_ENTRY (Part03 anchor §2.2). APIs under `/api/ams/v1`: the screen APIs of SCR-AMS-01 to 03 and the APIs other modules and the shell use – INT-06, INT-07, INT-09 and the reconciliation read (§4.2). Events `ams.attendance.approved` (INT-01) and `ams.attendance.reopened` (INT-02), published through the outbox relay (AMS0090). Job JOB-AMS-01 outbox clean-up |
| What it does not own | Employee details, reporting line and approver – read from EIMS (INT-03, INT-04); leave – read from LMS (INT-06); salary records and their status – SMS (INT-10); the hourly wage rate – never read by AMS |
| Depends on | EIMS (API-EIMS-22 to 25); LMS (LMS0070, INT-06); SMS (SMS0110, INT-10); the broker topic for attendance events; API gateway and shell (session, routing, layout); ADM0010 to ADM0060 for audit, activity log and flow reference |
| Used by | Shell (INT-07: AMS card and inbox items, SH0020 to SH0040; SMS0070 → AMS0080 reopen); SMS (INT-01, INT-02 events; JOB-CMN-01 reads AMS0100); LMS (INT-06, AMS0110); EIMS (INT-09, AMS0120) |
| In-memory copies of other services' data | None (OI-P03-03, D-147): employee details, approver and approvees are read from EIMS on every request that needs them |
| Hand-over to salary | Asynchronous and eventually consistent (ADR-006): the approval or reopen writes an outbox row in the same local transaction as the status change; AMS0090 publishes it; SMS applies it idempotently by event id and attendance version (anchor §6.2); JOB-CMN-01 repairs anything left the next night (XF-04) |

#### 3.1.2 Module process flow

```mermaid
flowchart TD
  E0(["Employee or Manager: My attendance"]) --> F10["AMS0010 View my attendance<br/>(leave days from LMS0070)"]
  F10 --> F20["AMS0020 Save draft<br/>(INT-06 check)"]
  F10 --> F30["AMS0030 Submit or resubmit<br/>(INT-06 check)"]
  F20 --> DR["Draft"]
  DR --> F30
  F30 --> SU["Submitted"]
  DR -- "discard" --> F40["AMS0040 Discard"]
  F40 --> IN["Inactive, date free"]
  M0(["Approver: Team tab or approvals inbox"]) --> F50["AMS0050 Team pending and history<br/>(approvees from EIMS, INT-10 marker)"]
  SU --> F50
  F50 --> Q1{"Decision"}
  Q1 -- "approve, one or several" --> F60["AMS0060 Approve<br/>(re-check leave and joining date)"]
  Q1 -- "reject with remarks" --> F70["AMS0070 Reject"]
  F60 --> AP["Approved, locked<br/>+ outbox row"]
  F70 --> RJ["Rejected"]
  RJ --> F30
  RJ -- "discard" --> F40
  AP -- "salary Disputed (INT-10)" --> F80["AMS0080 Reopen with remarks<br/>(from AMS0050 or SMS0070)"]
  F80 --> RJ2["Rejected + outbox row"]
  RJ2 --> F30
  AP & RJ2 -.-> F90["AMS0090 Outbox relay<br/>publish to the broker topic"]
  F90 -. "INT-01, INT-02" .-> SMS["SMS0080, SMS0090"]
  J1(["SMS JOB-CMN-01, 01:00 IST"]) -.-> F100["AMS0100 Approved attendance, paged"]
  L1(["LMS submit and approve leave"]) -.-> F110["AMS0110 Attendance on leave dates"]
  E1(["EIMS0040 new date of joining"]) -.-> F120["AMS0120 Attendance before the date"]
  SH(["Shell: Home and Approvals"]) -.-> F130["AMS0130 Card, to-do items, missing days, inbox items"]
```

**Text version of the diagram**

| Step | Function id | Actor | From state | Action / decision | To state / handover |
| --- | --- | --- | --- | --- | --- |
| 1 | AMS0010 | Employee, Manager (own) | – | View the month: calendar or list, tiles, missing weekdays, leave days | Read only; leave days read from LMS |
| 2 | AMS0020 | Owner | – or Draft | Save a draft (date rules and the leave check) | Draft |
| 3 | AMS0030 | Owner | –, Draft or Rejected | Submit or resubmit (all rules and the leave check) | Submitted; item for the approver (AMS0130) |
| 4 | AMS0040 | Owner | Draft or Rejected | Discard after confirmation | Inactive (status kept), date free (D-77) |
| 5 | AMS0050 | Manager; Admin for the top-level employee | Submitted, decided | Pending and history views; "Salary disputed" marker from SMS (INT-10) | Read only |
| 6 | AMS0060 | As step 5 | Submitted | Approve one or several; leave and joining date re-checked per item (OI-P02-02) | Approved, locked; outbox row `ams.attendance.approved` |
| 7 | AMS0070 | As step 5 | Submitted | Reject one with remarks | Rejected (back to step 3 or 4) |
| 8 | AMS0080 | As step 5, from SCR-AMS-03, the inbox or SCR-SMS-02 (SMS0070) | Approved, salary record Disputed | Reopen with remarks; salary status checked server-side (INT-10, D-122) | Rejected; outbox row `ams.attendance.reopened` |
| 9 | AMS0090 | System (outbox relay) | Unsent outbox rows | Publish in order, mark sent on broker confirmation; JOB-AMS-01 deletes rows sent more than 90 days ago | Events to SMS (XF-02, XF-03) |
| 10 | AMS0100 | SMS (JOB-CMN-01, service token) | – | Read approved attendance, paged, with versions | Read only (XF-04) |
| 11 | AMS0110 | LMS (service token) | – | Submitted or approved attendance on the leave dates | Read only (XF-06) |
| 12 | AMS0120 | EIMS (service token) | – | Active attendance before a proposed date of joining | Read only (XF-07) |
| 13 | AMS0130 | Shell | – | AMS card, to-do items, missing days, inbox items | Read only (XF-05) |

#### 3.1.3 High-level ER diagram

Entity level only; full definitions in PMS-HLD-Part03-M2-AMS-Datamodel (planned).

```mermaid
flowchart LR
  ATT["ATTENDANCE"]
  OBX["OUTBOX_EVENT<br/>(log, sent rows 90 days)"]
  JL["JOB_LOCK<br/>(control, one row per job)"]
  AUD["AUDIT_ENTRY<br/>(insert-only)"]
  EMP(["Employee in EIMS<br/>(by Employee Id, no FK)"])
  SAL(["Salary record in SMS<br/>(by attendance id, no FK)"])
  ATT -- "belongs to (0..n : 1)" --> EMP
  OBX -. "carries an event of (subject id and version)" .-> ATT
  AUD -. "records changes of (by record type and id)" .-> ATT
  JL -. "serialises" .-> OBX
  SAL -. "generated from (0..n : 1, at most one non-voided)" .-> ATT
```

**Text version of the diagram**

| Entity | Related entity | Relationship | Cardinality | Rule |
| --- | --- | --- | --- | --- |
| ATTENDANCE | Employee (EIMS) | belongs to, by Employee Id | 0..n : 1 | No foreign key across databases (Part03 anchor §2.2); at most one active entry per employee and work date (VR-AMS-01), database backstop in PMS-HLD-Part03-M2-AMS |
| OUTBOX_EVENT | ATTENDANCE | carries an approved or reopened event of | 0..n : 1 | Written in the same local transaction as the status change; envelope and payload as jsonb (Part03 anchor §2.3); sent rows deleted 90 days after sending by JOB-AMS-01, unsent rows never (Part03 anchor §7) |
| JOB_LOCK | OUTBOX_EVENT (clean-up job) | serialises the run of | 1 : 1 per job | One row per AMS job, created by the migrations (Part03 anchor §8); one run at a time across AMS instances |
| AUDIT_ENTRY | ATTENDANCE | records each change | 0..n : 1 | Record type ATTENDANCE; no foreign key; written in the same transaction (Part03 anchor §2.5) |
| Salary record (SMS) | ATTENDANCE | generated from, by attendance id | 0..n : 1 | Cross-service, no foreign key; at most one non-voided record per attendance (NFR-06), kept by SMS (anchor §6.2) |

#### 3.1.4 Status lifecycle

Business statuses and transitions are defined in PMS-BRD-M2-AMS §6.1. Technical handling:

- Attendance status is the `status` of ATTENDANCE with a check constraint of the BRD codes DRAFT, SUBMITTED, APPROVED, REJECTED; a discarded entry keeps its status and gets `is_active` = false (Part03 anchor §2.3, §2.4, D-77).
- Each transition is one command API of the owning function. The service checks the actor, data scope and current status, then updates the record with the version the command carries (row_version + 1); a version or status that no longer matches is refused (AMS-CON-001 or a BUS code) and nothing changes (anchor §6.1).
- Approve and reopen write one outbox row in the same local transaction as the status change, with `subject.version` = the new row_version (anchor §6.2, D-122); no other transition emits an event.
- Every transition writes its audit entries in the same local transaction and an activity-log record with the function's step names (anchor §6.4).

| Transition | Enforced in | Event emitted | Audit / activity entry |
| --- | --- | --- | --- |
| – → Draft (save draft) | AMS0020 | None | ATTENDANCE `created` with initial values |
| Draft → Draft (save draft); save of a Rejected entry is settled with AMS0020 (review R3) | AMS0020 | None | One entry per changed field |
| – → Submitted (submit directly) | AMS0030 | None | ATTENDANCE `created` with initial values and `status` |
| Draft / Rejected → Submitted | AMS0030 | None | Changed fields and `status` |
| Draft / Rejected → inactive (discard) | AMS0040 | None | `is_active` |
| Submitted → Approved | AMS0060 | `ams.attendance.approved` (INT-01) through the outbox | `status`; approver and decision time |
| Submitted → Rejected | AMS0070 | None | `status` with the remarks; approver and decision time |
| Approved → Rejected (reopen) | AMS0080 | `ams.attendance.reopened` (INT-02) through the outbox | `status` with the reopen remarks; approver and decision time |

#### 3.1.5 System function index

| Function id | System function | Type (screen / API / backend job) | UX screen | Delivery phase | Design status |
| --- | --- | --- | --- | --- | --- |
| AMS0010 | View my attendance – month calendar or list, tiles, missing weekdays, leave days (FR-AMS-001 to 008) | Screen | SCR-AMS-01 | POC | Approved |
| AMS0020 | Save an attendance draft (FR-AMS-010, 011, 014, 015; INT-06) | Screen | SCR-AMS-02 | POC | Not started |
| AMS0030 | Submit or resubmit attendance (FR-AMS-012 to 014, 016; INT-04, INT-06) | Screen | SCR-AMS-02 | POC | Not started |
| AMS0040 | Discard a Draft or Rejected entry (FR-AMS-017) | Screen | SCR-AMS-01, SCR-AMS-02 | POC | Not started |
| AMS0050 | View team attendance – pending and history, "Salary disputed" marker (FR-AMS-020, 021, 024, 026, 027; INT-10) | Screen | SCR-AMS-03 | POC | Not started |
| AMS0060 | Approve attendance, one or several, and record the hand-over event (FR-AMS-022, 030; INT-01) | Screen | SCR-AMS-03, SCR-SH-04 | POC | Not started |
| AMS0070 | Reject attendance with remarks (FR-AMS-023) | Screen | SCR-AMS-03, SCR-SH-04 | POC | Not started |
| AMS0080 | Reopen approved attendance after a salary dispute (FR-AMS-025, 031; INT-10, INT-02) | Screen | SCR-AMS-03, SCR-SMS-02, SCR-SH-04 | POC | Not started |
| AMS0090 | Publish attendance events from the outbox (INT-01, INT-02); outbox clean-up JOB-AMS-01 | Backend process | – | POC | Not started |
| AMS0100 | Provide approved attendance for the nightly reconciliation (FR-AMS-032; JOB-CMN-01) | API | – | POC | Not started |
| AMS0110 | Check attendance on leave dates for LMS (INT-06) | API | – | POC | Not started |
| AMS0120 | Check attendance before a new date of joining (INT-09) | API | – | POC | Not started |
| AMS0130 | Supply AMS dashboard tiles, to-do items, missing days and inbox items (INT-07) | API | SCR-SH-03, SCR-SH-04 | POC | Not started |

Review grouping (each review adds a revision row): R1 §1–§3.1 · R2 AMS0010 · R3 AMS0020–AMS0040 · R4 AMS0050 · R5 AMS0060–AMS0070 · R6 AMS0080 · R7 AMS0090 · R8 AMS0100–AMS0120 · R9 AMS0130 · R10 §4–§5.

### 3.2 AMS system functions

#### 3.2.1 AMS0010 – View my attendance (Module: AMS, Approved)

##### 3.2.1.1 Purpose, trigger and conditions

The employee sees one month of their own attendance as a calendar or a list, with the month tiles, missing weekdays, leave days and the entries that need action, and starts an entry from a day.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Employee or Manager opens "Attendance" (menu or dashboard), changes the month, or returns from SCR-AMS-02 |
| Pre-conditions | Signed in as Employee or Manager |
| Post-conditions | None – read only |

##### 3.2.1.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read; starts AMS0020, AMS0030, AMS0040 | Own attendance only: Employee Id from the token, never from the request |
| Manager | Read (own attendance, as Employee); the "Team" tab opens AMS0050 | Own attendance only |
| Admin | None – route refused (AMS-ACC-002); the Admin has no attendance of their own (D-24, D-58) | – |

##### 3.2.1.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-001 to 008; FR-CMN-004; RPT-AMS-04; NOT-AMS-01, 05, 06 |
| BRD business / validation rules | VR-AMS-03, VR-AMS-05; BR-AMS-06; BR-CMN-09, BR-CMN-10, BR-CMN-18 |
| BRD NFRs | NFR-01, NFR-02, NFR-03, NFR-04 |
| UX | UJ-AMS-01, UJ-AMS-02; SCR-AMS-01 |
| Decisions | D-24, D-28, D-58, D-77, D-104, D-105, D-124, D-130, D-138, D-147, D-148 |
| Related functions – depends on | EIMS0170 (API-EIMS-22, own details), LMS0070 (INT-06 leave dates), UM0060, UM0070, ADM0030, ADM0040 |
| Related functions – used by | AMS0020, AMS0030 (day click, "+ Enter attendance"), AMS0040 (discard from the entry), AMS0050 ("Team" tab); AMS0130 uses the same missing-day rule |

##### 3.2.1.4 Navigation & prototype reference

**Navigation:** Menu > Attendance > My attendance (Calendar / List)

**Prototype:** `docs/01-ux/mockups/html/scr-ams-01-my-attendance.html` · UX summary `docs/01-ux/ux-summary/scr-ams-01-my-attendance.md`

##### 3.2.1.5 Solution approach

###### 3.2.1.5.1 Design description

The [View my attendance] function lets users work with the following sections / activities:

1. Month selection and the four tiles
2. Month calendar and list with entries, leave days, missing weekdays and flags
3. Day actions and the profile banner

**Month selection and the four tiles**

1. Prev / Next moves between the joining month and the current month (FR-AMS-001); the tiles show the selected month (FR-AMS-002, RPT-AMS-04).
2. Data fetched via [API-AMS-01 : GET /api/ams/v1/my-attendance (Purpose : one month of the caller's attendance with tiles, leave days, missing weekdays and flags)].
3. DB entity: [ATTENDANCE]
4. Tiles (D-148): approved hours and days = active Approved entries; waiting for approval = active Submitted entries; needs your action = active Draft and Rejected entries; missing weekdays = the count of missing dates (below). The month parameter defaults to the current month (IST, BR-CMN-18).

**Month calendar and list**

1. Calendar and list show the same response; the Calendar / List toggle is client-side (FR-AMS-004, D-24). Each active entry shows date, from, to, hours (BR-AMS-01), status and the approver's remarks; discarded entries are never returned (D-77).
2. Leave days come from LMS through the INT-06 leave-dates read (LMS0070; API id and endpoint in PMS-HLD-Part02-M3-LMS), called by AMS with its service token for the caller's Employee Id and the month (at most 31 days); each leave day carries date, leave type and status (Submitted or Approved), shown as the Leave badge, e.g. "Casual (pending)" (FR-AMS-001, D-148).
3. Missing weekdays (FR-CMN-004, FR-AMS-003, D-104, D-148): Monday to Friday dates from the later of the date of joining and the month start, to the earlier of yesterday and the month end, that have no active entry in any status and no submitted or approved leave; today and weekends are never missing (BR-AMS-06); no holiday calendar in the POC.
4. "Leave on this day – discard" (FR-AMS-007, NOT-AMS-06): set on an active Draft or Rejected entry whose date has submitted or approved leave.
5. If the leave read fails, the response carries `leaveAvailable` = false: entries and the entry tiles are returned, while leave days, missing dates, the missing tile and the leave flags are left out, and the page shows "Leave days unavailable" (FR-AMS-008, D-148) – so a leave day is never shown as Missing.

**Day actions and the profile banner**

1. A click on an empty or missing day up to today opens SCR-AMS-02 with the date (AMS0020, AMS0030); a day with an entry opens that entry; leave days and future days offer no entry (FR-AMS-005). The service enforces the same rules on save and submit (VR-AMS-03, VR-AMS-04).
2. `profileApproved` comes from the caller's own employee details (API-EIMS-22, relayed user token); when false the banner is shown and "+ Enter attendance" is disabled (FR-AMS-006, BR-CMN-09). The read itself is allowed, so existing entries stay visible.

###### 3.2.1.5.2 Design notes

1. **One month read (D-148).** One API returns everything SCR-AMS-01 needs for one month, so the calendar, list and tiles always agree and the page makes one call. The month is at most 31 days and about 23 entries, so no paging is needed (anchor §6.1 paging applies to open-ended lists).
2. **Rules computed in the service.** Missing dates, tiles and leave flags are computed in AMS, not in the browser, because AMS0130 applies the same missing-day rule to the dashboard (to-do item "Attendance missing for <n> day(s)", NOT-AMS-01); both use one shared rule in the AMS service.
3. **Calls per request (OI-P03-03, D-147).** Each call reads the caller's own details from EIMS (API-EIMS-22: date of joining, profile status) and the month's leave from LMS, in parallel, then the month's entries from the ams database; nothing is kept between requests.
4. **Leave read (D-148).** One INT-06 API in LMS (LMS0070) serves every AMS need: a range of at most 31 days for one Employee Id, returning the dates with submitted or approved leave and their type and status; the save and submit check and the approval re-check call it with one date. It is an internal API with the AMS service token (anchor §6.1); AMS passes only the Employee Id from the caller's token, so a user can never read another employee's leave through AMS.
5. **Failure handling.** EIMS is needed for the joining month and profile status: if it cannot be read, the page fails with AMS-SYS-002 and Retry. LMS is optional for this view: its failure or timeout (Part01 §8.5) gives `leaveAvailable` = false, not an error.
6. **Month range.** Months before the joining month or after the current month are refused (AMS-VAL-001); the response returns `firstMonth` and `lastMonth` so the frontend disables Prev and Next at the ends. "Today" is the IST date of the service clock, returned as `today` so the frontend highlights the same day the service used.

###### 3.2.1.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / AMS package
  participant GW as API gateway
  participant A as AMS service
  participant E as EIMS
  participant L as LMS
  participant DB as ams database
  U->>FE: Open My attendance or change the month
  FE->>GW: GET /api/ams/v1/my-attendance?month (session cookie)
  GW->>GW: Session valid, route allowed for Employee or Manager
  alt Admin role
    GW-->>FE: 403 AMS-ACC-002
    FE-->>U: No-access page (UM0070)
  else Employee or Manager
    GW->>A: Same request (access token, X-Flow-Ref)
    par Own details
      A->>E: API-EIMS-22 own details (user token relayed)
      E-->>A: Date of joining, profile status
    and Leave dates
      A->>L: INT-06 leave dates for the month (service token)
      L-->>A: Dates with type and status, or no answer
    end
    alt EIMS not available
      A-->>FE: 503 AMS-SYS-002
    else Month outside joining month to current month
      A-->>FE: 400 AMS-VAL-001
    else Valid
      A->>DB: Select active entries of the month
      DB-->>A: Entries
      A->>A: Tiles, missing dates, leave flags (none if leave unavailable)
      A-->>FE: 200 month view
      FE-->>U: Calendar or list, tiles, banner or note
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | AMS → EIMS | API-EIMS-22 (INT-03) | Read only; required |
| 2 | Sync call, service token | AMS → LMS | INT-06 leave dates (LMS0070) | Read only; optional – failure gives `leaveAvailable` = false |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Open the screen or change the month | – |
| 2 | Frontend → gateway | GET my-attendance with `month` | Session cookie |
| 3 | Gateway | Session and route check | Admin role: 403 AMS-ACC-002, no-access page |
| 4 | Gateway → AMS | Same request with access token and flow reference | – |
| 5 | AMS → EIMS, in parallel with step 6 | Own employee details (API-EIMS-22) | Date of joining, profile status; failure: 503 AMS-SYS-002 |
| 6 | AMS → LMS | Leave dates for the month (INT-06) | Dates with type and status, or `leaveAvailable` = false |
| 7 | AMS | Check the month against joining month and current month | Outside: 400 AMS-VAL-001 |
| 8 | AMS → database | Select the month's active entries | Entries |
| 9 | AMS | Compute tiles, missing dates and leave flags | Leave-dependent parts left out when leave is unavailable |
| 10 | AMS → frontend → user | 200 month view; calendar or list with tiles, banner or note | – |

###### 3.2.1.5.4 Frontend

Only what is not already in the UX summary:

1. The selected month and view (calendar or list) are kept in the page URL query, so refresh and back return to the same month and view; the toggle does not call the API again.
2. Day cells are built from the response only (entries, leave days, missing dates, `today`); the frontend computes no rule. Future days and leave days render without an entry action (FR-AMS-005).
3. On return from SCR-AMS-02 after a save, submit or discard, the month is reloaded (anchor §6.5 state handling).
4. States per UX summary §7: calendar skeleton; profile banner from `profileApproved`; "Leave days unavailable" note from `leaveAvailable` = false; system error panel with Retry and "Reference: <flow reference>".

###### 3.2.1.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-01 | Get my attendance month | GET /api/ams/v1/my-attendance | One month of the caller's attendance with tiles, leave days, missing weekdays and flags | Query: `month` (yyyy-mm, default current month) | month, today, firstMonth, lastMonth, dateOfJoining, profileApproved, leaveAvailable; tiles: approvedHours, approvedDays, waitingCount, needsActionCount, missingCount (left out when leave is unavailable); entries[]: id, workDate, fromTime, toTime, hours, status, remarks, leaveOnDay, version; leaveDays[]: date, leaveType, status; missingDates[] | Employee, Manager (own) |

1. Server-side validation: `month` in the form yyyy-mm and within `firstMonth` to `lastMonth`; anything else is refused with AMS-VAL-001.
2. Read only: one read transaction for the entries; no audit entry, no events.
3. Idempotent and safe; reads may be retried (anchor §6.1). Calls to EIMS and LMS follow the resilience defaults (Part01 §8.5).

###### 3.2.1.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R | Active entries of the caller (Employee Id from the token) with work date in the month |

No in-memory copy of other services' data (OI-P03-03, D-147).

###### 3.2.1.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-AMS-001 month range; anchor §6.1 | UI (Prev / Next disabled) / API | AMS-VAL-001 | 400 | Generic validation message (not reachable from the screen controls) |
| BRD §4.2 – Admin has no access | Gateway / API | AMS-ACC-002 | 403 | "You don't have access to this page." (FR-UM-015) |
| FR-AMS-008 – leave unavailable | API / UI | – | 200 with `leaveAvailable` = false | "Leave days unavailable" |
| – EIMS unavailable | API | AMS-SYS-002 | 503 | Generic message with "Reference: <flow reference>" and Retry |
| – | API | AMS-SYS-001 | 500 | Generic message with "Reference: <flow reference>" |

###### 3.2.1.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-01: gateway route for Employee and Manager; service checks the role claim and reads only the caller's own entries (Employee Id from the token) |
| Sensitive fields | None – attendance and leave are Internal (D-80, Part03 anchor §6); no wage data |
| Masking (UI / API response) | Not needed; only the caller's own data is returned |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage; no field-level encryption (Part03 anchor §6) |
| Logging rule | Activity log holds caller, month, counts and whether leave was available; never remarks (free text, Part01 §10.8) |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie, idle timeout (ADR-004, Part01 §9.6). I: data in transit – TLS and HSTS. D: repeated month changes – gateway rate limit per user (Part01 §9.8) |
| Threat review – TB-2 gateway → AMS | E: Admin calling the route – gateway route per role and service role check (AMS-ACC-002). E / I: reading another employee's month – no Employee Id parameter, owner from the token (Part01 §9.7). T: injected month value – contract validation and parameterised queries (Part01 §16.2 A03) |
| Threat review – TB-3 AMS → EIMS, LMS | S: AMS impersonated – relayed user token to EIMS, service token to LMS, network policies per service pair (Part01 §9.9). I: more leave data than needed – AMS sends only the token's Employee Id and the month; the LMS response is limited to date, type and status (INT-06) |
| Threat review – TB-5 AMS → database | I: data at rest – encrypted storage and backups (Part03 anchor §6). No writes, so no tampering or repudiation threat |

###### 3.2.1.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Month requested | None (C-05); NOT-AMS-01, 05, 06 are shown in place – Missing outline, status badges, leave flag | `process` API-AMS-01; steps `validated`, `employee-read`, `leave-read` or `leave-unavailable`, `listed` (entry count); exit with result and duration | None – read only |
| Refused (Admin role) | None | Event type `refused` with the reason and user (FR-ADM-117) | None |

###### 3.2.1.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0010-S01 | Current month with mixed entries | Positive | FR-AMS-001, 002, 004 | 3 Approved days of 8 h, 1 Submitted, 1 Draft, 1 Rejected | approvedHours 24.00, approvedDays 3, waitingCount 1, needsActionCount 2; 6 entries | API, E2E |
| AMS0010-S02 | Missing weekdays | Positive | FR-AMS-003, FR-CMN-004 | Past Wednesday with no entry and no leave; a Saturday with none; today with none | Wednesday in missingDates; Saturday and today not | API |
| AMS0010-S03 | Draft day is not missing | Edge | D-148 | Only a Draft on a past weekday | Day not missing; counted under needs your action | API |
| AMS0010-S04 | Leave day with pending leave | Positive | FR-AMS-001 | Submitted Casual leave on a weekday | leaveDays has the date with type and SUBMITTED; day not missing | API, E2E |
| AMS0010-S05 | Leave on a Draft entry | Positive | FR-AMS-007 | Draft on 12-Nov; approved leave on 12-Nov | Entry has leaveOnDay true; "Leave on this day – discard" shown | API, E2E |
| AMS0010-S06 | LMS unavailable | Failure | FR-AMS-008 | LMS down | 200 with leaveAvailable false; entries and entry tiles shown; no missing dates, no missing tile, no leave flags; note shown | API, E2E |
| AMS0010-S07 | EIMS unavailable | Failure | NFR-02 | EIMS down | 503 AMS-SYS-002 with flow reference; error panel with Retry | API |
| AMS0010-S08 | Month before joining | Negative | FR-AMS-001 | Joined 15-Oct-2026 | `month=2026-09` → 400 AMS-VAL-001; October returns missing days only from 15-Oct | API |
| AMS0010-S09 | Next month not offered | Negative | FR-AMS-001 | Today 19-Nov-2026 | lastMonth 2026-11; `month=2026-12` → 400 AMS-VAL-001 | API, E2E |
| AMS0010-S10 | Profile not approved | Positive | FR-AMS-006, BR-CMN-09 | Profile Submitted | 200 with profileApproved false; banner; "+ Enter attendance" disabled | API, E2E |
| AMS0010-S11 | Discarded entry hidden | Edge | D-77 | Draft discarded on a past weekday | Not in entries; date shows as missing | API |
| AMS0010-S12 | Admin calls the API | Negative | BRD §4.2, FR-UM-015 | Admin session | 403 AMS-ACC-002; refused entry in the activity log | API |
| AMS0010-S13 | Manager change does not alter own view | Edge | XF-08 | Manager's own entries | Only the caller's own entries, never the team's | API |
| AMS0010-S14 | Response time | Performance | NFR-01 | Month with 23 entries | Service p95 ≤ 500 ms at 25 users; page p95 ≤ 2 s | Performance |

##### 3.2.1.6 Notes, issues & assumptions

1. Note: the INT-06 leave-dates read (range of at most 31 days, date, type and status) is designed by LMS in PMS-HLD-Part02-M3-LMS as LMS0070; the Part02 anchor §7.1 row is updated at the close-out of this document (D-148).
2. Note: hours are shown as calculated by BR-AMS-01; whether they are stored on ATTENDANCE is decided in PMS-HLD-Part03-M2-AMS-Datamodel.
3. Assumption: no public-holiday calendar in the POC, so a holiday on a weekday shows as Missing (reminder only, FR-CMN-004).
