# PMS – HLD Part02-M3: Leave Management System (LMS) Functional Design

Document ID: PMS-HLD-Part02-M3-LMS-Functional-v1.0
Module: Leave Management System (LMS)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2 and §3.1, based on the approved BRD set v1.0 (D-107), UX v1.1 (D-105), PMS-HLD-Part01 v1.0 rev 0.9, Part01a v1.0 rev 0.8, the Part02 anchor v1.0 rev 0.7, the Part03 anchor v1.0 rev 0.7 and the AMS and EIMS module documents as pattern; LMS Part02 design answers of 4 Dec 2026 – attendance check of long requests in windows of at most 366 days, INT-09 counts every status except Cancelled, date of joining and attendance re-checked at approval, review grouping (D-162) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§3.1 approved (D-162) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§3.1 approved (D-162) |
| Business analyst | | | |
| Dev lead | | | |

## 2. Introduction: Function design

This document describes the high-level solution approach for each system function of the Leave Management System (LMS) module: APIs, database, orchestration and scenarios. Architecture-wide decisions (stack, resilience defaults, logging, security) are in PMS-HLD-Part01; cross-module flows and common design conventions (API, errors, audit and activity log, frontend) are in the Part02 anchor. Neither is repeated here. It follows the structure and depth of PMS-HLD-Part02-M2-AMS-Functional, the closest module.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids `LMS0010` to `LMS0090` in steps of 10 (anchor §4); API references `[API-LMS-nn : METHOD /api/lms/v1/<resource> (Purpose : …)]`, rolled up in §4.2; business statuses stay in PMS-BRD-M3-LMS §6.1; the design is technology-neutral and names the gateway and identity provider by role.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-LMS, VR-LMS, BR-LMS, BR-CMN, FR-CMN, SCR-LMS, SCR-SH, UJ-LMS) and not restated. Column definitions belong to PMS-HLD-Part03-M3-LMS-Datamodel (planned); this document names the entities LEAVE_REQUEST and AUDIT_ENTRY and the rules of the Part03 anchor, not columns.
- Cross-module flows XF-05 to XF-08 stay in the Part02 anchor §5; the function chapters here design only the LMS steps of each flow. The AMS side of the date check (AMS0110, API-AMS-12) and AMS0010 to AMS0060 and AMS0130 as callers of LMS0070 are designed in PMS-HLD-Part02-M2-AMS; the EIMS side of XF-07 (EIMS0040) and the EIMS APIs LMS calls (API-EIMS-22 to 25) in PMS-HLD-Part02-M1-EIMS.
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Notifications: none in the POC (C-05, NM is Phase 2). Each function's §3.2.n.5.9 shows "None (C-05)" with its audit and activity-log entries; the in-app items of BRD §10 (NOT-LMS-01 to 05) are list statuses, form banners, dashboard to-do items and inbox items supplied by LMS0010, LMS0020, LMS0040 and LMS0090.
- LMS publishes and consumes no events and has no scheduled job (PMS-BRD-M3-LMS §11): approved leave earns no wage, so nothing is handed to SMS (BR-CMN-17). §4.3 and §4.4 record this.
- Every diagram keeps a text-version table.

**Settled in this document (D-162).**

- **Attendance check of long requests (prompt item (c)).** API-AMS-12 answers at most 366 days per call (D-154), while a leave request has no length limit (FR-LMS-011, VR-LMS-02, D-84). LMS splits a longer range into consecutive windows of at most 366 days and calls them in parallel; if any window fails, the action is refused as for a single call. No change to AMS or the BRD.
- **Leave before a new date of joining (prompt item (d), INT-09).** LMS0080 reports every request in any status except Cancelled whose from date lies before the proposed date – Submitted, Approved and Rejected, since a Rejected request can still be resubmitted for its dates (D-71, INT-09). Shaped like API-AMS-13: count and up to 50 requests.
- **Re-check at approval (OI-P02-02, XF-06 and XF-07, LMS side).** The submit check stays as the anchor designs it (XF-06, INT-06, never skipped). In addition LMS0050 re-checks each item before its transaction: submitted or approved attendance on the leave dates through AMS0110 (API-AMS-12, D-147, D-154) and the from date against the current date of joining, read once per request from EIMS (API-EIMS-23), as AMS0060 does (D-151). A failed re-check fails only that item; the approver rejects it. The window of two conflicting records approved at the same instant is accepted for the POC (D-147).
- **No in-memory copies (OI-P03-03, D-147).** LMS keeps no copy of employee details, approver or approvees: every request that needs them reads EIMS at that moment, one batched call per request (API-EIMS-22 to 25, D-138), so a manager change (XF-08) or a deactivation is seen at once.

**Threat review in §3.2.n.5.8 (D-130).** Every function's "Security & data privacy" part keeps the template's five rows and adds one "Threat review" row per trust boundary the function crosses, naming only the STRIDE threats that apply there and the existing control by reference. A threat without an existing control becomes an open item of this document (§5.2). LMS crosses no identity-provider boundary (TB-4) and uses no broker.

| Boundary | From → to | Typical threats | Existing controls (reference) |
| --- | --- | --- | --- |
| TB-1 | Browser → edge and API gateway | S (stolen session), T (forged request), I (data in transit), D (request flood) | HttpOnly session cookie and CSRF token (ADR-004, Part01 §9.6); TLS with HSTS, WAF and rate limit at the edge (ADR-005, Part01 §9.8); payload limit 1 MB |
| TB-2 | API gateway → LMS service | S (call without a valid user), E (route or record outside the role or data scope), R (action without a trace) | Gateway route per role group, access token validated again by the service (Part01 §9.7, §9.8); role and data scope in the service and in the query (UM0060); neutral refused response (anchor §6.3, D-99); flow reference and activity log (Part01 §10.3, §10.5) |
| TB-3 | LMS → EIMS and AMS; EIMS, AMS and the shell → LMS | S (caller not the service it claims), E (internal API reached from the browser), I (more data than the caller needs) | Service token or relayed user token, network policies per service pair (Part01 §9.9, D-111); `/internal/` APIs never routed by the gateway (anchor §6.1); responses limited to the fields of the integration (INT-03, 04, 06, 07, 09); flow reference carried on every call |
| TB-5 | LMS service → lms database | T (change outside the application), R (change without audit), I (data at rest) | Database per service with its own credentials (Part03 anchor §2.2); audit entry in the same transaction, insert-and-select-only grant on AUDIT_ENTRY (Part03 anchor §2.5); encrypted storage and backups (Part03 anchor §6) |

### 2.1 Reference documents

**Requirement documents**

| # | Document | Version |
| --- | --- | --- |
| 1 | PMS-BRD (anchor) – §4.3 roles and data scope, §5.3 dashboard and inbox, §6 BR-CMN (BR-CMN-10 attendance / leave clash), §7 INT-03, INT-04, INT-06, INT-07, INT-09; PMS-BRD-M3-LMS; PMS-BRD-M5-SUP (FR-UM-015, FR-ADM-101 to 117) | v1.0, approved baseline (D-107) |
| 2 | UX Journey Index and UX Summaries SCR-LMS-01 to 03, SCR-SH-03, SCR-SH-04; mockups `docs/01-ux/mockups/html/scr-lms-0*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-162; ADR-001 to ADR-006 (ADR-001 and ADR-004 above all) |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 | Overall architecture and design: integration catalogue §8.2 (rows 4, 5, 7, 8, 10), resilience defaults §8.5, authorization §9.7 to §9.9, log record §10.3, flow reference §10.5, masking §10.8, load tests (§14), NFR realization §16.3 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.8 | Principles and patterns catalogue; ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.7 | Function index §4, cross-module flows XF-05 to XF-08 (§5), API, error, audit and frontend conventions (§6), roll-up inventories (§7) |
| 4 | PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.11 | Pattern of this document; AMS0110 (API-AMS-12, INT-06) called by LMS0020 and LMS0050; AMS0010 to AMS0060 and AMS0130 call LMS0070 |
| 5 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.11 | EIMS APIs that LMS calls: API-EIMS-22 to 25 (INT-03, INT-04); EIMS0040 calls LMS0080 (INT-09) |
| 6 | PMS-HLD-Part02-M5-SUP-Functional (planned) | UM0060 role and data-scope checks, UM0070 no-access page, ADM0010 to ADM0060 audit, activity log and flow reference |
| 7 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.7 and PMS-HLD-Part03-M3-LMS-Datamodel (planned) | Data model: lms ownership, conventions, common columns, common audit entry, cross-service rows; LMS entity definitions |
| 8 | API contract `contracts/openapi/lms-v1.yaml` (planned) | OpenAPI 3 contract of the LMS APIs |

## 3. Module: Leave Management System

### 3.1 Preread

#### 3.1.1 Overview

LMS records full-day leave requests – Casual, Sick and Earned – for a date range of calendar days, and their decision by the approver. Leave is recorded only: no balances are kept and approved leave earns no wage (BR-LMS-03, BR-CMN-17).

| Item | Detail |
| --- | --- |
| What it does | Submit a leave request directly (no draft, D-32); correct and resubmit a rejected request; cancel while Submitted; my-leave tiles and list; team review with "Also away", approve (one or several), reject with remarks, and history; leave dates for AMS and leave before a new date of joining for EIMS; LMS card and inbox items for the shell (PMS-BRD-M3-LMS §7, §11, §12) |
| Who uses it | Employee and Manager (own leave); Manager (direct reports' leave, active and inactive); Admin (the top-level employee's leave only, through SCR-LMS-03 and the approvals inbox, D-58, D-63); AMS and EIMS (date checks) – BRD §4 |
| What it owns | Data in the lms database: LEAVE_REQUEST and the system table AUDIT_ENTRY (Part03 anchor §2.2). APIs under `/api/lms/v1`: the screen APIs of SCR-LMS-01 to 03 and the APIs other modules and the shell use – INT-06, INT-07 and INT-09 (§4.2) |
| What it does not own | Employee details, date of joining, profile status, reporting line, approver and approvees – read from EIMS (INT-03, INT-04); attendance – read from AMS (INT-06); salary – nothing handed over (BR-CMN-17) |
| Depends on | EIMS (API-EIMS-22 to 25); AMS (AMS0110, API-AMS-12, INT-06); API gateway and shell (session, routing, layout); ADM0010 to ADM0060 for audit, activity log and flow reference |
| Used by | Shell (INT-07: LMS card and inbox items, SH0020 to SH0040); AMS (INT-06, LMS0070 – AMS0010 to AMS0060, AMS0130); EIMS (INT-09, LMS0080 – EIMS0040) |
| In-memory copies of other services' data | None (OI-P03-03, D-147): employee details, approver and approvees are read from EIMS on every request that needs them |
| Events and jobs | None: LMS publishes and consumes no events and has no scheduled job (BRD §11) |

#### 3.1.2 Module process flow

```mermaid
flowchart TD
  E0(["Employee or Manager: My leave"]) --> F10["LMS0010 View my leave<br/>(tiles, list, filters)"]
  F10 --> F20["LMS0020 Submit or resubmit<br/>(INT-06 check with AMS0110)"]
  F20 --> SU["Submitted"]
  SU -- "cancel before the decision" --> F30["LMS0030 Cancel"]
  F30 --> CA["Cancelled, final"]
  M0(["Approver: Team tab or approvals inbox"]) --> F40["LMS0040 Team pending and history<br/>(approvees from EIMS, Also away)"]
  SU --> F40
  F40 --> Q1{"Decision"}
  Q1 -- "approve, one or several" --> F50["LMS0050 Approve<br/>(re-check attendance and joining date)"]
  Q1 -- "reject with remarks" --> F60["LMS0060 Reject"]
  F50 --> AP["Approved, locked"]
  F60 --> RJ["Rejected"]
  RJ -- "fix type or dates" --> F20
  A1(["AMS: month view, save, submit, approve, dashboard"]) -.-> F70["LMS0070 Leave dates in a range"]
  E1(["EIMS0040 new date of joining"]) -.-> F80["LMS0080 Leave before the date"]
  SH(["Shell: Home and Approvals"]) -.-> F90["LMS0090 Card, to-do items, inbox items"]
```

**Text version of the diagram**

| Step | Function id | Actor | From state | Action / decision | To state / handover |
| --- | --- | --- | --- | --- | --- |
| 1 | LMS0010 | Employee, Manager (own) | – | View tiles for the current year, the request list with filters; Team tab for a manager | Read only |
| 2 | LMS0020 | Owner | – or Rejected | Submit or resubmit (all rules, overlap with own leave, attendance check through AMS0110) | Submitted; item for the approver (LMS0090) |
| 3 | LMS0030 | Owner | Submitted | Cancel after confirmation | Cancelled (final) |
| 4 | LMS0040 | Manager; Admin for the top-level employee | Submitted, decided | Pending view with "Also away", History view | Read only |
| 5 | LMS0050 | As step 4 | Submitted | Approve one or several; attendance and date of joining re-checked per item (D-147, D-162) | Approved, locked |
| 6 | LMS0060 | As step 4 | Submitted | Reject one with remarks | Rejected (back to step 2) |
| 7 | LMS0070 | AMS (service token) | – | Submitted or approved leave of one employee in a range of at most 31 days | Read only (XF-06) |
| 8 | LMS0080 | EIMS (service token) | – | Leave other than Cancelled before a proposed date of joining | Read only (XF-07) |
| 9 | LMS0090 | Shell | – | LMS card, to-do items, inbox items | Read only (XF-05) |

#### 3.1.3 High-level ER diagram

Entity level only; full definitions in PMS-HLD-Part03-M3-LMS-Datamodel (planned).

```mermaid
flowchart LR
  LV["LEAVE_REQUEST"]
  AUD["AUDIT_ENTRY<br/>(insert-only)"]
  EMP(["Employee in EIMS<br/>(by Employee Id, no FK)"])
  ATT(["Attendance in AMS<br/>(checked by employee and date, no reference)"])
  LV -- "belongs to (0..n : 1)" --> EMP
  AUD -. "records changes of (by record type and id)" .-> LV
  LV -. "checked against on the same employee and date (INT-06)" .-> ATT
```

**Text version of the diagram**

| Entity | Related entity | Relationship | Cardinality | Rule |
| --- | --- | --- | --- | --- |
| LEAVE_REQUEST | Employee (EIMS) | belongs to, by Employee Id | 0..n : 1 | No foreign key across databases (Part03 anchor §2.2); submitted and approved requests of one employee never overlap (VR-LMS-03) – how a simultaneous second submission is stopped is settled with LMS0020 (review R3) |
| LEAVE_REQUEST | Employee (EIMS) | decided by, approver id stored only with the decision | 0..n : 0..1 | Approver resolved from EIMS whenever an item is listed or decided (BR-CMN-02, XF-08) |
| AUDIT_ENTRY | LEAVE_REQUEST | records each change | 0..n : 1 | Record type LEAVE_REQUEST; no foreign key; written in the same transaction (Part03 anchor §2.5) |
| LEAVE_REQUEST | Attendance (AMS) | checked against on the same employee and date | – | Cross-service, no stored reference; check-then-act closed by the re-check at approval in both modules (Part03 anchor §5, D-147) |

#### 3.1.4 Status lifecycle

Business statuses and transitions are defined in PMS-BRD-M3-LMS §6.1. Technical handling:

- Leave status is the `status` of LEAVE_REQUEST with a check constraint of the BRD codes SUBMITTED, APPROVED, REJECTED, CANCELLED. There is no draft: a request is created Submitted (D-32). Requests are never discarded or deleted; `is_active` stays true, no user action sets it in the POC (D-85, BR-CMN-06).
- Each transition is one command API of the owning function. The service checks the actor, data scope and current status, then updates the record with the version the command carries (row_version + 1); a version or status that no longer matches is refused (LMS-CON-001 or a BUS code) and nothing changes (anchor §6.1).
- No transition emits an event (BRD §11).
- Every transition writes its audit entries in the same local transaction and an activity-log record with the function's step names (anchor §6.4). Approver and decision time are recorded as the request's changed_by and changed_at, as in AMS (D-160).

| Transition | Enforced in | Event emitted | Audit / activity entry |
| --- | --- | --- | --- |
| – → Submitted (submit) | LMS0020 | None | LEAVE_REQUEST `created` with initial values and `status`; Request Date and Submitted Date set (BR-LMS-07) |
| Rejected → Submitted (resubmit) | LMS0020 | None | Changed type and dates, and `status`; Submitted Date set, Request Date kept (BR-LMS-07) |
| Submitted → Cancelled | LMS0030 | None | `status` |
| Submitted → Approved | LMS0050 | None | `status`; approver and decision time recorded as the request's changed_by and changed_at |
| Submitted → Rejected | LMS0060 | None | `status` with the remarks; approver and decision time recorded as the request's changed_by and changed_at |

#### 3.1.5 System function index

| Function id | System function | Type (screen / API / backend job) | UX screen | Delivery phase | Design status |
| --- | --- | --- | --- | --- | --- |
| LMS0010 | View my leave – tiles, list, filters, team tab entry (FR-LMS-001 to 003, 006 to 009) | Screen | SCR-LMS-01 | POC | Not started |
| LMS0020 | Submit or resubmit a leave request (FR-LMS-010 to 016; INT-04, INT-06) | Screen | SCR-LMS-02 | POC | Not started |
| LMS0030 | Cancel a submitted leave request (FR-LMS-004, 005) | Screen | SCR-LMS-01 | POC | Not started |
| LMS0040 | View team leave – pending with "Also away", history (FR-LMS-020 to 022, 026 to 028) | Screen | SCR-LMS-03 | POC | Not started |
| LMS0050 | Approve leave, one or several (FR-LMS-023, 025; INT-03, INT-04, INT-06) | Screen | SCR-LMS-03, SCR-SH-04 | POC | Not started |
| LMS0060 | Reject leave with remarks (FR-LMS-024) | Screen | SCR-LMS-03, SCR-SH-04 | POC | Not started |
| LMS0070 | Provide leave dates in a range for AMS (INT-06) | API | – | POC | Not started |
| LMS0080 | Check leave before a new date of joining (INT-09) | API | – | POC | Not started |
| LMS0090 | Supply LMS dashboard tiles, to-do items and inbox items (INT-07) | API | SCR-SH-03, SCR-SH-04 | POC | Not started |

Review grouping (each review adds a revision row): R1 §1–§3.1 · R2 LMS0010 · R3 LMS0020–LMS0030 · R4 LMS0040 · R5 LMS0050–LMS0060 · R6 LMS0070–LMS0080 · R7 LMS0090 · R8 §4–§5.

### 3.2 LMS system functions

