# PMS – HLD Part02-M3: Leave Management System (LMS) Functional Design

Document ID: PMS-HLD-Part02-M3-LMS-Functional-v1.4
Module: Leave Management System (LMS)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2 and §3.1, based on the approved BRD set v1.0 (D-107), UX v1.1 (D-105), PMS-HLD-Part01 v1.0 rev 0.9, Part01a v1.0 rev 0.8, the Part02 anchor v1.0 rev 0.7, the Part03 anchor v1.0 rev 0.7 and the AMS and EIMS module documents as pattern; LMS Part02 design answers of 4 Dec 2026 – attendance check of long requests in windows of at most 366 days, INT-09 counts every status except Cancelled, date of joining and attendance re-checked at approval, review grouping (D-162) |
| 1.0 | 0.2 | 04-Dec-2026 | Rajesh Verma | §3.2.1 LMS0010 my leave drafted: API-LMS-01 one read with tiles for the current year and one page of requests, order by Request Date, EIMS details and approver read per call (503 when unavailable), Team tab count from the LMS0090 approval-items read (D-163) |
| 1.0 | 0.3 | 04-Dec-2026 | Rajesh Verma | §3.2.2 LMS0020 and §3.2.3 LMS0030 drafted: API-LMS-02 to 05 (open with decider name, submit new, resubmit with the form, cancel), attendance check in windows of at most 366 days, overlap backstop in the database, cancel without remote calls; OI-P02M3-01 (D-164) |
| 1.0 | 0.4 | 04-Dec-2026 | Rajesh Verma | §3.2.4 LMS0040 team leave drafted: API-LMS-06 with Pending and History views, scope from API-EIMS-25 my approvees, "Also away" of active reports in one query per page, History by date overlap with the current month as default, decider names through API-EIMS-23 (D-165) |
| 1.0 | 0.5 | 04-Dec-2026 | Rajesh Verma | §3.2.5 LMS0050 approve and §3.2.6 LMS0060 reject drafted: API-LMS-07 bulk approve with one transaction per item and the re-check of attendance (per owner span) and date of joining, cancelled-meanwhile code, API-LMS-08 reject with remarks (D-166) |
| 1.0 | 0.6 | 04-Dec-2026 | Rajesh Verma | §3.2.7 LMS0070 and §3.2.8 LMS0080 drafted: internal APIs API-LMS-09 (INT-06 leave dates, one item per date, up to 31 days) and API-LMS-10 (INT-09 leave other than Cancelled before a date, count and up to 50 requests) (D-167) |
| 1.0 | 0.7 | 04-Dec-2026 | Rajesh Verma | §3.2.9 LMS0090 drafted: API-LMS-11 dashboard card (Leave this month, to-do items per rejected request and one pending summary, waiting count) and API-LMS-12 approval items, oldest submission first, counts from totalItems; all 9 functions drafted (D-168) |
| 1.0 | 0.8 | 04-Dec-2026 | Rajesh Verma | §4 (NFR summary, API inventory API-LMS-01 to 12, no events or jobs, error catalogue of 20 codes) and §5 (future scope, open item OI-P02M3-01, items brought forward (a) to (d) and requirements handed to PMS-HLD-Part03-M3-LMS) drafted; all sections reviewed (D-169) |
| 1.0 | 0.9 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): forward references to the written documents and current revisions; §5 note on the aligned AMS text for API-LMS-09 |
| 1.0 | 0.10 | 09-Dec-2026 | Rajesh Verma | Open item OI-P02M3-01 prepared for the business in PMS-HLD-Open-Items-Note §1 (recommendation A, decision by 10 Dec 2026); still open (D-196) |
| 1.0 | 0.11 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): LMS0080 extended with API-LMS-13 (INT-11, LMS-VAL-011); approved texts; OI-P02M3-01 closed |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.1 (D-218): BRD reference updated to the approved baseline v1.1 (D-217); no design change |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change for v1.2 (D-227): LMS0080 / API-LMS-10 count only Submitted and Approved leave before a new date of joining (BR-LMS-11, D-225; amends D-162), scenario LMS0080-S02; LMS0020 message when AMS is unavailable (FR-LMS-031, D-225); §2.1 BRD reference updated to v1.5 (D-225) |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change request (D-229), draft: LMS0080 design note 1, sequence and text version – only Submitted and Approved requests count (BR-LMS-11, D-225) |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Change request (D-234), draft – the pre-build fixes of QR-015 (D-232, D-233): LMS0020 one message for AMS unavailable at submit, the form keeps the entered values, scenario S09, frontend note 5 (QF-016); LMS0070 called on submit only (QF-015); LMS0080 trigger and note for the role change Manager → Employee (QF-001) |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§3.1 approved (D-162); §3.2.1 LMS0010 approved (D-163); §3.2.2–§3.2.3 LMS0020–LMS0030 approved (D-164); §3.2.4 LMS0040 approved (D-165); §3.2.5–§3.2.6 LMS0050–LMS0060 approved (D-166); §3.2.7–§3.2.8 LMS0070–LMS0080 approved (D-167); §3.2.9 LMS0090 approved (D-168); §4–§5 approved, all sections reviewed (D-169) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§3.1 approved (D-162); §3.2.1 LMS0010 approved (D-163); §3.2.2–§3.2.3 LMS0020–LMS0030 approved (D-164); §3.2.4 LMS0040 approved (D-165); §3.2.5–§3.2.6 LMS0050–LMS0060 approved (D-166); §3.2.7–§3.2.8 LMS0070–LMS0080 approved (D-167); §3.2.9 LMS0090 approved (D-168); §4–§5 approved, all sections reviewed (D-169) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Business analyst | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction: Function design

This document describes the high-level solution approach for each system function of the Leave Management System (LMS) module: APIs, database, orchestration and scenarios. Architecture-wide decisions (stack, resilience defaults, logging, security) are in PMS-HLD-Part01; cross-module flows and common design conventions (API, errors, audit and activity log, frontend) are in the Part02 anchor. Neither is repeated here. It follows the structure and depth of PMS-HLD-Part02-M2-AMS-Functional, the closest module.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids `LMS0010` to `LMS0090` in steps of 10 (anchor §4); API references `[API-LMS-nn : METHOD /api/lms/v1/<resource> (Purpose : …)]`, rolled up in §4.2; business statuses stay in PMS-BRD-M3-LMS §6.1; the design is technology-neutral and names the gateway and identity provider by role.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-LMS, VR-LMS, BR-LMS, BR-CMN, FR-CMN, SCR-LMS, SCR-SH, UJ-LMS) and not restated. Column definitions belong to PMS-HLD-Part03-M3-LMS-Datamodel; this document names the entities LEAVE_REQUEST and AUDIT_ENTRY and the rules of the Part03 anchor, not columns.
- Cross-module flows XF-05 to XF-08 stay in the Part02 anchor §5; the function chapters here design only the LMS steps of each flow. The AMS side of the date check (AMS0110, API-AMS-12) and AMS0010 to AMS0060 and AMS0130 as callers of LMS0070 are designed in PMS-HLD-Part02-M2-AMS; the EIMS side of XF-07 (EIMS0040) and the EIMS APIs LMS calls (API-EIMS-22 to 25) in PMS-HLD-Part02-M1-EIMS.
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Notifications: none in the POC (C-05, NM is Phase 2). Each function's §3.2.n.5.9 shows "None (C-05)" with its audit and activity-log entries; the in-app items of BRD §10 (NOT-LMS-01 to 05) are list statuses, form banners, dashboard to-do items and inbox items supplied by LMS0010, LMS0020, LMS0040 and LMS0090.
- LMS publishes and consumes no events and has no scheduled job (PMS-BRD-M3-LMS §11): approved leave earns no wage, so nothing is handed to SMS (BR-CMN-17). §4.3 and §4.4 record this.
- Every diagram keeps a text-version table.

**Settled in this document (D-162).**

- **Attendance check of long requests (prompt item (c)).** API-AMS-12 answers at most 366 days per call (D-154), while a leave request has no length limit (FR-LMS-011, VR-LMS-02, D-84). LMS splits a longer range into consecutive windows of at most 366 days and calls them in parallel; if any window fails, the action is refused as for a single call. No change to AMS or the BRD.
- **Leave before a new date of joining (prompt item (d), INT-09).** LMS0080 reports every Submitted or Approved request whose from date lies before the proposed date; Cancelled and Rejected requests do not count (BR-LMS-11, FR-LMS-029, D-225, which replaces D-162 on this point). A Rejected request left before the new date stays for history; it cannot be resubmitted for those dates because VR-LMS-02 refuses a from date before the date of joining (D-71, INT-09). Shaped like API-AMS-13: count and up to 50 requests.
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
| 1 | PMS-BRD (anchor) – §4.3 roles and data scope, §5.3 dashboard and inbox, §6 BR-CMN (BR-CMN-10 attendance / leave clash), §7 INT-03, INT-04, INT-06, INT-07, INT-09; PMS-BRD-M3-LMS; PMS-BRD-M5-SUP (FR-UM-015, FR-ADM-101 to 117) | v1.6, approved baseline (D-231) |
| 2 | UX Journey Index and UX Summaries SCR-LMS-01 to 03, SCR-SH-03, SCR-SH-04; mockups `docs/01-ux/mockups/html/scr-lms-0*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-162; ADR-001 to ADR-006 (ADR-001 and ADR-004 above all) |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Overall architecture and design: integration catalogue §8.2 (rows 4, 5, 7, 8, 10), resilience defaults §8.5, authorization §9.7 to §9.9, log record §10.3, flow reference §10.5, masking §10.8, load tests (§14), NFR realization §16.3 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.10 | Principles and patterns catalogue; ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.14 | Function index §4, cross-module flows XF-05 to XF-08 (§5), API, error, audit and frontend conventions (§6), roll-up inventories (§7) |
| 4 | PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.15 | Pattern of this document; AMS0110 (API-AMS-12, INT-06) called by LMS0020 and LMS0050; AMS0010 to AMS0060 and AMS0130 call LMS0070 |
| 5 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.16 | EIMS APIs that LMS calls: API-EIMS-22 to 25 (INT-03, INT-04); EIMS0040 calls LMS0080 (INT-09) |
| 6 | PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.10 | UM0060 role and data-scope checks, UM0070 no-access page, ADM0010 to ADM0060 audit, activity log and flow reference |
| 7 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 and PMS-HLD-Part03-M3-LMS-Datamodel | Data model: lms ownership, conventions, common columns, common audit entry, cross-service rows; LMS entity definitions |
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
| 8 | LMS0080 | EIMS (service token) | – | Submitted or Approved leave before a proposed date of joining | Read only (XF-07) |
| 9 | LMS0090 | Shell | – | LMS card, to-do items, inbox items | Read only (XF-05) |

#### 3.1.3 High-level ER diagram

Entity level only; full definitions in PMS-HLD-Part03-M3-LMS-Datamodel.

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
| LMS0010 | View my leave – tiles, list, filters, team tab entry (FR-LMS-001 to 003, 006 to 009) | Screen | SCR-LMS-01 | POC | Approved |
| LMS0020 | Submit or resubmit a leave request (FR-LMS-010 to 016; INT-04, INT-06) | Screen | SCR-LMS-02 | POC | Approved |
| LMS0030 | Cancel a submitted leave request (FR-LMS-004, 005) | Screen | SCR-LMS-01 | POC | Approved |
| LMS0040 | View team leave – pending with "Also away", history (FR-LMS-020 to 022, 026 to 028) | Screen | SCR-LMS-03 | POC | Approved |
| LMS0050 | Approve leave, one or several (FR-LMS-023, 025; INT-03, INT-04, INT-06) | Screen | SCR-LMS-03, SCR-SH-04 | POC | Approved |
| LMS0060 | Reject leave with remarks (FR-LMS-024) | Screen | SCR-LMS-03, SCR-SH-04 | POC | Approved |
| LMS0070 | Provide leave dates in a range for AMS (INT-06) | API | – | POC | Approved |
| LMS0080 | Check leave before a new date of joining (INT-09) | API | – | POC | Approved |
| LMS0090 | Supply LMS dashboard tiles, to-do items and inbox items (INT-07) | API | SCR-SH-03, SCR-SH-04 | POC | Approved |

Review grouping (each review adds a revision row): R1 §1–§3.1 · R2 LMS0010 · R3 LMS0020–LMS0030 · R4 LMS0040 · R5 LMS0050–LMS0060 · R6 LMS0070–LMS0080 · R7 LMS0090 · R8 §4–§5.

### 3.2 LMS system functions

#### 3.2.1 LMS0010 – View my leave (Module: LMS, Approved)

##### 3.2.1.1 Purpose, trigger and conditions

The employee sees their own leave requests with their status and the year's tiles, filters the list, and starts a new request, a fix of a rejected request or a cancel.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Employee or Manager opens "Leave" (menu or dashboard to-do), changes a filter or a page, or returns from SCR-LMS-02 or a cancel |
| Pre-conditions | Signed in as Employee or Manager |
| Post-conditions | None – read only |

##### 3.2.1.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read; starts LMS0020 ("+ Request leave", Edit) and LMS0030 (Cancel) | Own requests only: Employee Id from the token, never from the request |
| Manager | Read (own requests, as Employee); the "Team" tab opens LMS0040 | Own requests only |
| Admin | None – route refused (LMS-ACC-002); the Admin has no leave of their own (D-24, D-58) | – |

##### 3.2.1.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-001 to 003, 006 to 009; RPT-LMS-04; NOT-LMS-03, 05 |
| BRD business / validation rules | VR-LMS-06; BR-LMS-01, 03, 07, 08; BR-CMN-09, BR-CMN-18 |
| BRD NFRs | NFR-01, NFR-02, NFR-03, NFR-04 |
| UX | UJ-LMS-01, UJ-LMS-02, UJ-LMS-03; SCR-LMS-01 |
| Decisions | D-04, D-24, D-32, D-58, D-84, D-105, D-124, D-130, D-138, D-147, D-162 |
| Related functions – depends on | EIMS0170 (API-EIMS-22, own details), EIMS0180 (API-EIMS-24, own approver), UM0060, UM0070, ADM0030, ADM0040 |
| Related functions – used by | LMS0020 ("+ Request leave", Edit), LMS0030 (Cancel), LMS0040 ("Team" tab, count from the LMS0090 approval-items read) |

##### 3.2.1.4 Navigation & prototype reference

**Navigation:** Menu > Leave > My leave (Team tab for a manager)

**Prototype:** `docs/01-ux/mockups/html/scr-lms-01-my-leave.html` · UX summary `docs/01-ux/ux-summary/scr-lms-01-my-leave.md`

##### 3.2.1.5 Solution approach

###### 3.2.1.5.1 Design description

The [View my leave] function lets users work with the following sections / activities:

1. Tiles and the information note
2. Request list with filters and row actions
3. Profile banner and the Team tab

**Tiles and the information note**

1. Four tiles: approved Casual, Sick and Earned days in the current calendar year, and the pending requests with "Waiting for <approver>" (FR-LMS-001, RPT-LMS-04). The information note on balances and calendar days is static text of the page (FR-LMS-002, BR-LMS-03).
2. Data fetched via [API-LMS-01 : GET /api/lms/v1/my-leave (Purpose : the caller's leave tiles for the current year and one page of their requests, with the profile flag and the approver name)].
3. DB entity: [LEAVE_REQUEST]
4. Approved days per type = the days of the caller's Approved requests that fall in the current calendar year (IST): a request across the year end counts only its days inside the year (BR-LMS-01, BR-LMS-08; FR-LMS-001 example 30-Dec to 02-Jan gives 2 days in 2026). Pending = the count of Submitted requests. The approver name is the caller's current approver from EIMS (API-EIMS-24), so after a manager change it shows the new manager (XF-08). Tiles ignore the list filters and the page.

**Request list with filters and row actions**

1. One page of the caller's requests in every status, Cancelled included (shown dimmed by the frontend), with dates, type, days (BR-LMS-01), requested date (Request Date, BR-LMS-07), status and remarks (FR-LMS-003).
2. Order: Request Date descending, then the request id descending, so a resubmitted request keeps its place (D-162); no sort parameter. Server-side paging per anchor §6.1 (`page`, `size` default 25); optional filters `status` and `leaveType`, one code each.
3. Row actions are derived from the status in the response: Cancel only on Submitted (LMS0030, FR-LMS-004), Edit only on Rejected (LMS0020, FR-LMS-006), none on Approved and Cancelled (BR-LMS-05, BR-LMS-06). The service enforces the same rules on the commands.

**Profile banner and the Team tab**

1. `profileApproved` comes from the caller's own employee details (API-EIMS-22, relayed user token); when false the banner is shown and "+ Request leave" is disabled (FR-LMS-007, VR-LMS-06, BR-CMN-09). The read itself is allowed, so existing requests stay visible.
2. The Team tab and its pending count are shown for the Manager role only (FR-LMS-009). The count comes from the LMS0090 approval-items read with `size=1` (`totalItems`), as the AMS inbox count; API-LMS-01 never reads the approvees (D-162).

###### 3.2.1.5.2 Design notes

1. **One read, paged (D-162).** One API returns the tiles, the flags and one page of the list, so the page makes one call; a filter or page change calls it again. The tiles are computed over all of the caller's requests on every call (about 12 requests a year per employee, BRD §13), which is cheap and keeps tiles and list consistent.
2. **Calls per request (OI-P03-03, D-147).** Each call reads the caller's own details (API-EIMS-22: profile status) and approver (API-EIMS-24: approver name) from EIMS in parallel with the lms reads; nothing is kept between requests.
3. **Failure handling (D-162).** Profile status and approver name come from EIMS: if EIMS cannot be read, the read is refused with 503 LMS-SYS-002 and the page shows the alert with Retry and the reference (FR-LMS-008), as AMS0010.
4. **Year.** The current calendar year is the IST year of the service clock (BR-CMN-18), returned as `year`; no other year is offered in the POC (FR-LMS-001).

###### 3.2.1.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / LMS package
  participant GW as API gateway
  participant L as LMS service
  participant E as EIMS
  participant DB as lms database
  U->>FE: Open My leave, change a filter or a page
  FE->>GW: GET /api/lms/v1/my-leave?status&leaveType&page&size (session cookie)
  GW->>GW: Session valid, route allowed for Employee or Manager
  alt Admin role
    GW-->>FE: 403 LMS-ACC-002
    FE-->>U: No-access page (UM0070)
  else Employee or Manager
    GW->>L: Same request (access token, X-Flow-Ref)
    L->>L: Validate filters and paging
    par Own details and approver
      L->>E: API-EIMS-22 own details and API-EIMS-24 own approver (user token relayed)
      E-->>L: Profile status, approver name
    and Requests
      L->>DB: Tiles for the year and one page of own requests
      DB-->>L: Tiles, page, total
    end
    alt EIMS not available
      L-->>FE: 503 LMS-SYS-002
    else Valid
      L-->>FE: 200 tiles, flags, page of requests
      FE-->>U: Tiles, note, list, banner if needed
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | API-EIMS-22 (INT-03), API-EIMS-24 (INT-04) | Read only; required |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Open the screen, change a filter or a page | – |
| 2 | Frontend → gateway | GET my-leave with filters and paging | Session cookie |
| 3 | Gateway | Session and route check | Admin role: 403 LMS-ACC-002, no-access page |
| 4 | Gateway → LMS | Same request with access token and flow reference | – |
| 5 | LMS | Validate filters and paging | Invalid: 400 LMS-VAL-001 |
| 6 | LMS → EIMS, in parallel with step 7 | Own details and own approver | Profile status, approver name; failure: 503 LMS-SYS-002 |
| 7 | LMS → database | Tiles for the current year and one page of own requests | Tiles, items, total |
| 8 | LMS → frontend → user | 200 with tiles, flags and the page | Tiles, note, list, banner |

###### 3.2.1.5.4 Frontend

Only what is not already in the UX summary:

1. Filters and page are kept in the page URL query, so refresh and back return to the same view.
2. Days, row actions and the dimmed style come from the response (`days`, `status`); the frontend computes no rule.
3. The Team tab is rendered for the Manager role only; its count is read from the LMS0090 approval-items read with `size=1` and fails on its own (no count shown) without affecting the list.
4. On return from SCR-LMS-02 or after a cancel, the page is reloaded (anchor §6.5 state handling).
5. States per UX summary §7: table skeleton; empty message (FR-LMS-008); profile banner from `profileApproved`; system error alert with Retry and "Reference: <flow reference>".

###### 3.2.1.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-01 | Get my leave | GET /api/lms/v1/my-leave | The caller's tiles for the current year and one page of their requests | Query: `status` (SUBMITTED, APPROVED, REJECTED, CANCELLED; optional), `leaveType` (CASUAL, SICK, EARNED; optional), `page`, `size` | year, today, profileApproved; tiles: casualDays, sickDays, earnedDays, pendingCount, approverName; items[]: id, leaveType, fromDate, toDate, days, requestDate, submittedAt, status, remarks, version; page, size, totalItems | Employee, Manager (own) |

1. Server-side validation: filter codes and paging per anchor §6.1; anything else is refused with LMS-VAL-001.
2. Read only: one read transaction for tiles and page; no audit entry, no events.
3. Idempotent and safe; reads may be retried (anchor §6.1). Calls to EIMS follow the resilience defaults (Part01 §8.5).

###### 3.2.1.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | The caller's Approved requests overlapping the current year (tiles), Submitted count, one page of all their requests ordered by Request Date and id |

No in-memory copy of other services' data (OI-P03-03, D-147). Index needs for the per-employee reads are settled in PMS-HLD-Part03-M3-LMS.

###### 3.2.1.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – filter codes and paging | UI (filter lists) / API | LMS-VAL-001 | 400 | Generic validation message (not reachable from the screen controls) |
| BRD §4.2 – Admin has no access | Gateway / API | LMS-ACC-002 | 403 | "You don't have access to this page." (FR-UM-015) |
| FR-LMS-008 – EIMS unavailable | API | LMS-SYS-002 | 503 | Alert with Retry and "Reference: <flow reference>" |
| – | API | LMS-SYS-001 | 500 | Generic message with "Reference: <flow reference>" |

###### 3.2.1.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-01: gateway route for Employee and Manager; service checks the role claim and reads only the caller's own requests (Employee Id from the token) |
| Sensitive fields | None – leave, the Sick type included, is Internal (D-87, Part03 anchor §6) |
| Masking (UI / API response) | Not needed; only the caller's own data is returned |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage; no field-level encryption (Part03 anchor §6) |
| Logging rule | Activity log holds caller, filters and counts; never remarks (free text, Part01 §10.8) |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie, idle timeout (ADR-004, Part01 §9.6). I: data in transit – TLS and HSTS. D: repeated reloads – gateway rate limit per user (Part01 §9.8) |
| Threat review – TB-2 gateway → LMS | E: Admin calling the route – gateway route per role and service role check (LMS-ACC-002). E / I: reading another employee's leave – no Employee Id parameter, owner from the token (Part01 §9.7). T: injected filter value – contract validation and parameterised queries (Part01 §16.2 A03) |
| Threat review – TB-3 LMS → EIMS | S: LMS impersonated – relayed user token, network policy per service pair (Part01 §9.9). I: EIMS applies the caller's own scope to API-EIMS-22 and 24 (D-138) |
| Threat review – TB-5 LMS → database | I: data at rest – encrypted storage and backups (Part03 anchor §6). No writes |

###### 3.2.1.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| My leave requested | None (C-05); NOT-LMS-03 and 05 are shown in place – status and tiles, "Waiting for <approver>" | `process` API-LMS-01; steps `validated`, `employee-read`, `listed` (item count); exit with result and duration | None – read only |
| Refused (Admin role) | None | Event type `refused` with the reason and user (FR-ADM-117) | None |

###### 3.2.1.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0010-S01 | Tiles for the year | Positive | FR-LMS-001 | Approved Casual 3 days and Sick 1 day in 2026; 1 Submitted, 1 Rejected | casualDays 3, sickDays 1, earnedDays 0, pendingCount 1 with the approver name | API, E2E |
| LMS0010-S02 | Request across the year end | Edge | FR-LMS-001, BR-LMS-08 | Approved Casual 30-Dec-2026 to 02-Jan-2027 | 2026 tile counts 2 days; the row shows 4 days | API |
| LMS0010-S03 | Order and filters | Positive | FR-LMS-003 | 5 requests; one Rejected request resubmitted last | List by Request Date descending, the resubmitted one keeps its place; `status=REJECTED` lists only Rejected | API |
| LMS0010-S04 | Cancelled shown | Positive | FR-LMS-003 | 1 Cancelled request | Listed with status CANCELLED, no action | API, E2E |
| LMS0010-S05 | Row actions | Positive | FR-LMS-004, 006 | Submitted, Rejected, Approved rows | Cancel only on Submitted, Edit only on Rejected, none on Approved | E2E |
| LMS0010-S06 | Profile not approved | Positive | FR-LMS-007, BR-CMN-09 | Profile Submitted | 200 with profileApproved false; banner; "+ Request leave" disabled | API, E2E |
| LMS0010-S07 | No requests | Positive | FR-LMS-008 | New employee | Empty items; empty message | E2E |
| LMS0010-S08 | EIMS unavailable | Failure | FR-LMS-008, NFR-02 | EIMS down | 503 LMS-SYS-002 with flow reference; alert with Retry | API |
| LMS0010-S09 | Manager change | Edge | XF-08 | Manager changed while a request is Submitted | Pending tile names the new manager | API |
| LMS0010-S10 | Team tab | Positive | FR-LMS-009 | Manager with 2 pending team requests; Employee without the role | Manager sees Team with 2; Employee sees no Team tab | E2E |
| LMS0010-S11 | Admin calls the API | Negative | BRD §4.2, FR-UM-015 | Admin session | 403 LMS-ACC-002; refused entry in the activity log | API |
| LMS0010-S12 | Invalid filter | Negative | Anchor §6.1 | – | `status=DRAFT` → 400 LMS-VAL-001 | API |
| LMS0010-S13 | Response time | Performance | NFR-01 | Employee with 40 requests | Service p95 ≤ 500 ms at 25 users; page p95 ≤ 2 s | Performance |

##### 3.2.1.6 Notes, issues & assumptions

1. Note: the API id of the LMS0090 approval-items read used for the Team tab count is assigned with LMS0090 (review R7).
2. Note: Approved requests that fall partly in the current year count only their days inside the year; the dashboard "Leave this month" tile applies the same split per month (LMS0090, BR-LMS-08).

#### 3.2.2 LMS0020 – Submit or resubmit a leave request (Module: LMS, Approved)

##### 3.2.2.1 Purpose, trigger and conditions

The employee requests full-day leave for a date range and submits it directly to the approver, or corrects a rejected request and resubmits it; every rule is checked, including the attendance check with AMS (XF-06).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "+ Request leave" or "Edit" on a Rejected row in SCR-LMS-01, then "Submit for approval" on SCR-LMS-02 |
| Pre-conditions | Signed in as Employee or Manager; for a resubmit, an own request in status Rejected |
| Post-conditions | Request Submitted: Request Date set on the first submission, Submitted Date on every submission (BR-LMS-07); decision fields of an earlier rejection cleared; item listed for the approver (LMS0040, LMS0090) |

##### 3.2.2.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write | Own requests only: owner from the token; another employee's request returns the neutral 404 |
| Manager | Read-write (own requests, as Employee) | Own requests only |
| Admin | None – route refused (LMS-ACC-002) | – |

##### 3.2.2.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-006, 010 to 016; NOT-LMS-01, 02 |
| BRD business / validation rules | VR-LMS-01 to 07; BR-LMS-01, 02, 05, 07; BR-CMN-04, BR-CMN-09, BR-CMN-10, BR-CMN-18 |
| BRD NFRs | NFR-01, NFR-02, NFR-03, NFR-06 |
| UX | UJ-LMS-01, UJ-LMS-03; SCR-LMS-02 |
| Decisions | D-04, D-07, D-32, D-77, D-84, D-123, D-124, D-130, D-138, D-147, D-154, D-162, D-164 |
| Related functions – depends on | EIMS0170 (API-EIMS-22: own details; decider name), EIMS0180 (API-EIMS-24: own approver), AMS0110 (API-AMS-12, INT-06), UM0060, ADM0030, ADM0040 |
| Related functions – used by | LMS0010 (return to the list), LMS0040, LMS0050, LMS0060, LMS0090 (the submitted request) |

##### 3.2.2.4 Navigation & prototype reference

**Navigation:** Menu > Leave > My leave > "+ Request leave" or "Edit" > Leave request

**Prototype:** `docs/01-ux/mockups/html/scr-lms-02-request.html` · UX summary `docs/01-ux/ux-summary/scr-lms-02-request.md`

##### 3.2.2.5 Solution approach

###### 3.2.2.5.1 Design description

The [Submit or resubmit a leave request] function lets users work with the following sections / activities:

1. Open a rejected request for the fix
2. Submit a new request
3. Resubmit a corrected request

**Open a rejected request for the fix**

1. "Edit" on a Rejected row opens the form filled in with type and dates, and the red banner with the approver's name, decision date and remarks (FR-LMS-006, FR-LMS-015, NOT-LMS-02).
2. Data fetched via [API-LMS-02 : GET /api/lms/v1/leave-requests/{id} (Purpose : open one own request with its status, decision fields, decider name and version)].
3. DB entity: [LEAVE_REQUEST]
4. The decider name is read for the stored approver id: an Employee Id through API-EIMS-22 with the LMS service token (INT-03 names only, D-138); the Admin's user name is shown as "Admin". If EIMS cannot be read, the form opens without the name (`deciderName` empty) – the fix is not blocked. A request that is not Rejected opens read only (no Submit).

**Submit a new request**

1. Type (Casual pre-selected), from and to date; days and range are shown live by the frontend (BR-LMS-01, FR-LMS-010); the rules panel is static text (FR-LMS-012).
2. Saved via [API-LMS-03 : POST /api/lms/v1/leave-requests (Purpose : create a new own request directly in status Submitted)].
3. DB entities: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. Rules: VR-LMS-07 required fields, VR-LMS-05 type, VR-LMS-01 to ≥ from; VR-LMS-06 profile approved and VR-LMS-02 from date not before the date of joining, both from the current employee details (API-EIMS-22); VR-LMS-03 no overlap with own Submitted or Approved requests; VR-LMS-04 no Submitted or Approved attendance on any date (API-AMS-12, BR-CMN-10). No limit on past or future dates or on the length (FR-LMS-011). Request Date = the IST date of this submission, Submitted Date = now (BR-LMS-07).

**Resubmit a corrected request**

1. Type and both dates may change (FR-LMS-015, D-84); Submit sends the request back to Submitted.
2. Saved via [API-LMS-04 : POST /api/lms/v1/leave-requests/{id}/submit (Purpose : resubmit an own Rejected request with the corrected form)].
3. DB entities: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. Rules as for a new request; the request itself is never counted as an overlap (VR-LMS-03); status Rejected (BR-LMS-05, BR-CMN-04); version as sent. Submitted Date = now, Request Date kept (BR-LMS-07); approver id, decision time and remarks are cleared on the record and stay in the audit history.

###### 3.2.2.5.2 Design notes

1. **Create and submit action (D-164).** No draft (D-32): a new request is created Submitted in one transaction (API-LMS-03, 201), a Rejected one is resubmitted with the whole form through the action sub-resource (API-LMS-04), as AMS (D-149) and the anchor resource naming (§6.1). Cancel is LMS0030.
2. **Remote reads before the transaction, in parallel.** Own employee details (API-EIMS-22: profile status, date of joining), the own approver for the success message (API-EIMS-24) and the attendance dates (API-AMS-12, LMS service token) for the request's range – split into consecutive windows of at most 366 days, called in parallel, when the range is longer (D-162). Any read failing refuses the submit: EIMS with 503 LMS-SYS-002 and "Leave request could not be submitted. Please try again." (FR-LMS-014), AMS with 503 LMS-SYS-003 and the single message of FR-LMS-031, "Attendance data unavailable – your request was not submitted. Try again later."; nothing is saved and the form keeps the entered values; the check is never skipped (XF-06, Part01 §8.2 row 7).
3. **Attendance conflicts (D-164).** Every date returned by AMS is a conflict (AMS returns only active Submitted or Approved entries, D-77): the error is given at the date fields with the first date in the message "You already have attendance on <date>" (FR-LMS-014) and every conflicting date listed in `errors[]`.
4. **Overlap with own leave, also when two submissions arrive at once (D-164).** The service checks VR-LMS-03 inside the transaction against the employee's active Submitted and Approved requests, excluding the request itself. As a backstop, PMS-HLD-Part03-M3-LMS adds a database rule that no two active Submitted or Approved requests of one employee have overlapping date ranges; a refusal by that rule – the second of two simultaneous submissions – is returned as the same overlap error (LMS-VAL-006). No lock table.
5. **Waiting request without approver (D-123 (5)).** The approver is only shown, never stored on a waiting request; it is resolved from the current Manager Id whenever the request is listed or decided (XF-08).
6. **Check-then-act with AMS.** Attendance submitted at the same moment can pass the AMS-side check; the conflict is refused when either record is approved (LMS0050, AMS0060, D-147).

###### 3.2.2.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / LMS package
  participant GW as API gateway
  participant L as LMS service
  participant E as EIMS
  participant A as AMS
  participant DB as lms database
  U->>FE: Submit for approval
  FE->>GW: POST leave-requests, or POST leave-requests/id/submit (CSRF token)
  GW->>L: Same request (access token, X-Flow-Ref)
  L->>L: Validate fields (VR-LMS-01, 05, 07)
  alt Field errors
    L-->>FE: 400 with one LMS-VAL code per field
  else Valid
    par Own details and approver
      L->>E: API-EIMS-22 and API-EIMS-24 for the own Employee Id (user token relayed)
      E-->>L: Profile status, date of joining, approver name
    and Attendance on the dates
      L->>A: API-AMS-12 per window of at most 366 days (service token)
      A-->>L: Dates with Submitted or Approved attendance
    end
    alt EIMS or AMS not available
      L-->>FE: 503 LMS-SYS-002 or LMS-SYS-003
    else Profile, joining date or attendance rule fails
      L-->>FE: 400 LMS-VAL code with the dates
    else Checks pass
      L->>DB: Begin, insert or lock the row, check status, version and overlap
      alt Changed, wrong status or overlap
        L->>DB: Rollback
        L-->>FE: 409 LMS-CON-001, 422 LMS-BUS-001 or 400 LMS-VAL-006
      else OK
        L->>DB: Type, dates, status Submitted, dates of submission, clear decision fields, version, audit, commit
        L-->>FE: 201 or 200 request, approverName, version
        FE-->>U: Type leave range submitted to approver
      end
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | API-EIMS-22 (INT-03), API-EIMS-24 (INT-04) | Read only; required |
| 2 | Sync call, service token | LMS → AMS | API-AMS-12 (INT-06), one call per window of at most 366 days | Read only; required, never skipped; conflicts from simultaneous submissions refused at approval (D-147) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → LMS | Submit: POST leave-requests for a new request, or POST …/submit with type, dates and version | – |
| 2 | LMS | Validate required fields, type and from ≤ to | Errors: 400 per field, nothing changed |
| 3 | LMS → EIMS, in parallel with step 4 | Own details and approver (API-EIMS-22, 24) | Profile status, date of joining, approver name |
| 4 | LMS → AMS | Attendance dates for the range, one call per window (API-AMS-12) | Conflicting dates or none |
| 5 | LMS | Dependency, profile, joining-date and attendance checks | 503 LMS-SYS-002 / 003, or 400 LMS-VAL code |
| 6 | LMS → database | Insert, or lock the row; check status, version and overlap (database backstop for simultaneous submissions) | 409 LMS-CON-001, 422 LMS-BUS-001 or 400 LMS-VAL-006 |
| 7 | LMS → database | Type, dates, status Submitted, Request Date (first submission) and Submitted Date, decision fields cleared, version, audit; commit | – |
| 8 | LMS → frontend → user | 201 / 200 with approverName and the new version | "<Type> leave <range> submitted to <approver>." |

###### 3.2.2.5.4 Frontend

Only what is not already in the UX summary:

1. Days and range are computed in the browser for display only (to − from + 1); the service computes them again and returns `days`.
2. The to date defaults to the from date; the client checks VR-LMS-01 and VR-LMS-07 before sending, the service checks again.
3. Field errors from `errors[]` are shown at the date fields; for an attendance conflict the message names the first date and the field hint lists the others.
4. Submit is disabled while the request runs (FR-LMS-014); after success the app returns to SCR-LMS-01, which reloads and shows the message as a toast. Cancel on the form calls no API (FR-LMS-016).
5. When the submit is refused with 503 (LMS-SYS-002 or LMS-SYS-003) the form stays open with the entered values kept, so the employee can submit again (FR-LMS-031).

###### 3.2.2.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-02 | Get my leave request | GET /api/lms/v1/leave-requests/{id} | Open one own request | – | id, leaveType, fromDate, toDate, days, requestDate, submittedAt, status, remarks, approvedAt, deciderName, version | Employee, Manager (own) |
| API-LMS-03 | Submit leave request | POST /api/lms/v1/leave-requests | Create a new own request in status Submitted | leaveType, fromDate, toDate | 201 request with status SUBMITTED, days, approverName, version 1 | Employee, Manager (own) |
| API-LMS-04 | Resubmit leave request | POST /api/lms/v1/leave-requests/{id}/submit | Resubmit an own Rejected request with the corrected form | leaveType, fromDate, toDate, version | 200 request with status SUBMITTED, days, approverName, new version | Employee, Manager (own) |

1. Server-side validation as §3.2.2.5.1; one local transaction for the row and its audit entries.
2. Not idempotent: a repeated submit is refused by the overlap rule (new) or the status and version check (resubmit) – no idempotency key (anchor §6.1). No events.
3. API-LMS-02 is read only; idempotent and safe.

###### 3.2.2.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | C / R / U | Create Submitted; lock and update a Rejected request; read own Submitted and Approved requests for the overlap check |
| AUDIT_ENTRY | C | `created` with initial values and `status` (new); changed type and dates and `status` (resubmit) |

Database rule for PMS-HLD-Part03-M3-LMS (D-164): no two active Submitted or Approved requests of one employee with overlapping date ranges. No in-memory copy of other services' data (D-147).

###### 3.2.2.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-LMS-07 – type, from and to required | UI / API | LMS-VAL-002 | 400 | Required-field message |
| VR-LMS-05 – type Casual, Sick or Earned | UI / API | LMS-VAL-003 | 400 | Generic validation message (not reachable from the option buttons) |
| VR-LMS-01 – to on or after from | UI / API | LMS-VAL-004 | 400 | "To date must be on or after From date" |
| VR-LMS-02 – from not before the date of joining | API | LMS-VAL-005 | 400 | "The from date can't be before your date of joining (<date>)." (D-213) |
| VR-LMS-03 – overlap with own Submitted or Approved leave | API / DB backstop | LMS-VAL-006 | 400 | "Overlaps your submitted <type> leave (<range>)" (approved likewise) |
| VR-LMS-04, BR-CMN-10 – Submitted or Approved attendance on a date | API (through API-AMS-12) | LMS-VAL-007 | 400 | "You already have attendance on <date>"; all dates in `errors[]` |
| VR-LMS-06, BR-CMN-09 – profile not approved | API | LMS-VAL-008 | 400 | Profile-not-approved message (FR-LMS-007 banner text) |
| BR-LMS-05, BR-CMN-04 – resubmit only from Rejected | API | LMS-BUS-001 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 – version mismatch | API | LMS-CON-001 | 409 | "This item was changed by someone else. Refresh to see the latest." |
| Not own or not found | API | LMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 – Admin | Gateway / API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| EIMS unavailable | API | LMS-SYS-002 | 503 | "Leave request could not be submitted. Please try again." with the reference |
| FR-LMS-031, VR-LMS-04 – AMS unavailable, attendance check not possible, never skipped | API | LMS-SYS-003 | 503 | The only message for this case: "Attendance data unavailable – your request was not submitted. Try again later." with the reference; nothing saved, the form keeps the entered values, a Rejected request stays Rejected and can be submitted again (D-225) |
| – | API | LMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.2.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-02, 03, 04: gateway route for Employee and Manager; owner from the token; a request of another employee returns LMS-ACC-001 (neutral) |
| Sensitive fields | None – leave is Internal (D-87) |
| Masking (UI / API response) | Not needed; own data only; the decider is returned by name only |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage (Part03 anchor §6) |
| Logging rule | Activity log holds caller, request id, type, range and outcome; never remarks |
| Threat review – TB-1 browser → gateway | T: forged submit – CSRF token on every POST (ADR-004). S: session theft – HttpOnly cookie, idle timeout. D: repeated submits – rate limit (Part01 §9.8) |
| Threat review – TB-2 gateway → LMS | E: submitting for another employee – no Employee Id in the body, owner from the token. E: resubmitting another employee's request – owner check, neutral 404. T: tampered dates or type – server-side validation of every rule; parameterised queries |
| Threat review – TB-3 LMS → EIMS, AMS | S: LMS impersonated – relayed user token to EIMS, service token to AMS and for the decider name, network policies (Part01 §9.9). I: AMS returns only dates and statuses (API-AMS-12); EIMS returns only INT-03 names for the service-token read |
| Threat review – TB-5 LMS → database | T / R: row and audit entries in one transaction, insert-only audit grant (Part03 anchor §2.5); database backstop for the overlap rule |

###### 3.2.2.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Request submitted or resubmitted | None (C-05); NOT-LMS-01 is the approver's inbox item (LMS0090) | `process` API-LMS-03 or API-LMS-04; steps `validated`, `employee-read`, `attendance-checked` (window count, conflict count), `submitted`; exit with result and duration | New: LEAVE_REQUEST `created` with type, from date, to date and status. Resubmit: changed type, from date, to date and `status` |
| Fix form opened | None; NOT-LMS-02 is the red banner | `process` API-LMS-02; steps `validated`, `decider-read` or `decider-unavailable` | None – read only |
| Refused (scope, status, version, rule) | None | Event type `refused` or the error code with the reason (FR-ADM-117) | None |

###### 3.2.2.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0020-S01 | Submit a new request | Positive | FR-LMS-010, 013 | Profile approved; no conflicts | Fri 13-Nov to Mon 16-Nov: 201, 4 days, status SUBMITTED, Request Date today; message names the approver | API, E2E |
| LMS0020-S02 | Past sick leave | Positive | FR-LMS-011 | From date three weeks ago, after the date of joining | Submitted | API |
| LMS0020-S03 | To before from | Negative | VR-LMS-01 | – | 400 LMS-VAL-004 at the to date | API, E2E |
| LMS0020-S04 | Before the date of joining | Negative | VR-LMS-02 | Joined 15-Oct-2026 | From 10-Oct → 400 LMS-VAL-005 | API |
| LMS0020-S05 | Overlap with own leave | Negative | VR-LMS-03 | Submitted Casual 20- to 22-Nov | New request 22- to 23-Nov → 400 LMS-VAL-006 naming Casual 20–22 Nov | API, E2E |
| LMS0020-S06 | Attendance on a date | Negative | VR-LMS-04, FR-LMS-014 | Submitted attendance on Tue 10-Nov | Leave 09- to 11-Nov → 400 LMS-VAL-007 naming 10-Nov; nothing saved | API, E2E |
| LMS0020-S07 | Draft attendance does not block | Edge | VR-LMS-04, D-77 | Draft attendance on 10-Nov | Leave 09- to 11-Nov submitted | API |
| LMS0020-S08 | Long request | Edge | FR-LMS-011, D-162 | Range of 400 days | Two API-AMS-12 calls (366 + 34 days) in parallel; submitted when both return no dates | API |
| LMS0020-S09 | AMS unavailable | Failure | XF-06, FR-LMS-014, FR-LMS-031 | AMS down | 503 LMS-SYS-003; nothing saved; the form keeps the entered values; the single message "Attendance data unavailable – your request was not submitted. Try again later." (FR-LMS-031, D-225) | API, E2E |
| LMS0020-S10 | EIMS unavailable | Failure | NFR-02 | EIMS down | 503 LMS-SYS-002; nothing saved | API |
| LMS0020-S11 | Profile not approved | Negative | VR-LMS-06 | Profile Submitted | 400 LMS-VAL-008 | API |
| LMS0020-S12 | Resubmit with new dates | Positive | FR-LMS-015, D-84 | Rejected Earned 22–26 Dec | Changed to 22–24 Dec: 200, SUBMITTED, own earlier dates not an overlap; Request Date kept, Submitted Date now; remarks cleared, kept in audit | API, E2E |
| LMS0020-S13 | Resubmit a Submitted request | Negative | BR-LMS-05 | Request already Submitted, current version | 422 LMS-BUS-001 | API |
| LMS0020-S14 | Stale version | Concurrency | FR-CMN-014 | Version 3 sent, row at 4 | 409 LMS-CON-001 | API |
| LMS0020-S15 | Two submissions at once | Concurrency | VR-LMS-03, D-164 | Two overlapping requests submitted in parallel by one employee | One 201; the other 400 LMS-VAL-006 from the database backstop | API |
| LMS0020-S16 | Another employee's request | Negative | FR-UM-015 | Id of a colleague's request | 404 LMS-ACC-001 | API |
| LMS0020-S17 | Fix form | Positive | FR-LMS-006, 015 | Rejected by the manager | API-LMS-02 returns remarks, decision time and deciderName; EIMS down gives the form without the name | API, E2E |
| LMS0020-S18 | Response time | Performance | NFR-01 | Request of 5 days | Service p95 ≤ 500 ms at 25 users | Performance |

##### 3.2.2.6 Notes, issues & assumptions

1. Decided (D-213; OI-P02M3-01 closed): the texts of VR-LMS-02 and VR-LMS-06 at submit are approved as in §4.5.
2. Note: a long request is checked in windows of at most 366 days (D-162); with no realistic request over a year, one call is the normal case.
3. Assumption: until AMS is delivered, LMS can be built against a stub of API-AMS-12 that returns no dates (DEP-LMS-02).

#### 3.2.3 LMS0030 – Cancel a submitted leave request (Module: LMS, Approved)

##### 3.2.3.1 Purpose, trigger and conditions

The employee withdraws an own request that is still waiting for the approver; the request becomes Cancelled, final, and frees its dates (BR-LMS-04).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Cancel" on a Submitted row in SCR-LMS-01, confirmed in the dialog (FR-LMS-004) |
| Pre-conditions | Signed in as Employee or Manager; own request in status Submitted |
| Post-conditions | Request Cancelled; no longer listed for the approver (NOT-LMS-04); its dates no longer block attendance or other leave |

##### 3.2.3.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write | Own requests only: owner from the token; another employee's request returns the neutral 404 |
| Manager | Read-write (own requests, as Employee) | Own requests only |
| Admin | None – route refused (LMS-ACC-002) | – |

##### 3.2.3.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-004, 005, 025 (approver side); NOT-LMS-04 |
| BRD business / validation rules | BR-LMS-04, 05, 06; BR-CMN-06 |
| BRD NFRs | NFR-01, NFR-06 |
| UX | UJ-LMS-02; SCR-LMS-01 |
| Decisions | D-07, D-32, D-84, D-124, D-130, D-164 |
| Related functions – depends on | LMS0020 (the Submitted request), UM0060, ADM0030, ADM0040 |
| Related functions – used by | LMS0010 (row action and reload); LMS0050, LMS0060 (a cancelled item fails with the cancelled message) |

##### 3.2.3.4 Navigation & prototype reference

**Navigation:** Menu > Leave > My leave > "Cancel" on a Submitted row > confirmation dialog

**Prototype:** `docs/01-ux/mockups/html/scr-lms-01-my-leave.html` · UX summary `docs/01-ux/ux-summary/scr-lms-01-my-leave.md`

##### 3.2.3.5 Solution approach

###### 3.2.3.5.1 Design description

The [Cancel a submitted leave request] function covers one activity:

1. Cancel with confirmation

**Cancel with confirmation**

1. The dialog explains that the request is withdrawn before the manager decides and cannot be undone (FR-LMS-004); on confirmation the request becomes Cancelled: "Leave request cancelled."
2. Saved via [API-LMS-05 : POST /api/lms/v1/leave-requests/{id}/cancel (Purpose : cancel an own Submitted request)].
3. DB entities: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. Rules: own request (scope), status Submitted (BR-LMS-04), version as shown in the list; Rejected and Approved requests cannot be cancelled (BR-LMS-05, BR-LMS-06). The request stays in the list, dimmed (BR-CMN-06).

###### 3.2.3.5.2 Design notes

1. **No remote calls.** Cancelling needs neither EIMS nor AMS: the owner comes from the token and the status from the lms database, so the cancel works while other services are down.
2. **Decided meanwhile (FR-LMS-005).** An approval or rejection raises the version, so the cancel carrying the list's version is refused with 409 LMS-CON-001 and the refresh message; the request keeps the approver's decision. A request whose version still matches but whose status is not Submitted is refused with 422 LMS-BUS-001 (not reachable from the screen).
3. **Approver side.** A cancelled request leaves the Pending view and the inbox at their next load; an approver acting on it meanwhile gets "This request was cancelled by the employee." (LMS0050, LMS0060, FR-LMS-025).

###### 3.2.3.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / LMS package
  participant GW as API gateway
  participant L as LMS service
  participant DB as lms database
  U->>FE: Cancel on a Submitted row and confirm
  FE->>GW: POST leave-requests/id/cancel with version (CSRF token)
  GW->>L: Same request (access token, X-Flow-Ref)
  L->>DB: Begin, lock the own request
  alt Not found or not own
    L-->>FE: 404 LMS-ACC-001
  else Version changed
    L->>DB: Rollback
    L-->>FE: 409 LMS-CON-001
  else Status not Submitted
    L->>DB: Rollback
    L-->>FE: 422 LMS-BUS-001
  else OK
    L->>DB: Status Cancelled, version, audit, commit
    L-->>FE: 200 request with status CANCELLED
    FE-->>U: Leave request cancelled, list reloaded
  end
```

Single-service synchronous function: no cross-service steps.

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Cancel on a Submitted row, confirmed | – |
| 2 | Frontend → gateway → LMS | POST …/cancel with the version | – |
| 3 | LMS → database | Lock the own request | Not found or not own: 404 LMS-ACC-001 |
| 4 | LMS | Check version and status | 409 LMS-CON-001 or 422 LMS-BUS-001, nothing changed |
| 5 | LMS → database | Status Cancelled, version, audit; commit | – |
| 6 | LMS → frontend → user | 200; list reloaded | "Leave request cancelled." |

###### 3.2.3.5.4 Frontend

Only what is not already in the UX summary:

1. The dialog sends the version of the row as listed; on 409 the refresh message is shown and the list is reloaded, showing the decided status (FR-LMS-005).

###### 3.2.3.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-05 | Cancel leave request | POST /api/lms/v1/leave-requests/{id}/cancel | Cancel an own Submitted request | version | 200 request with status CANCELLED, new version | Employee, Manager (own) |

1. One local transaction for the status change and its audit entry; no events.
2. Not idempotent: a repeated cancel is refused by the version check (anchor §6.1).

###### 3.2.3.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R / U | Lock the own request; set status Cancelled (is_active stays true, D-85) |
| AUDIT_ENTRY | C | `status` Submitted → Cancelled |

###### 3.2.3.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-LMS-04 to 06 – only Submitted | UI (no Cancel action) / API | LMS-BUS-001 | 422 | Action not possible in the current status; refresh |
| FR-LMS-005, FR-CMN-014 – decided meanwhile | API | LMS-CON-001 | 409 | "This item was changed by someone else. Refresh to see the latest." |
| Not own or not found | API | LMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 – Admin | Gateway / API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | LMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.3.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-05: gateway route for Employee and Manager; owner from the token; another employee's request returns LMS-ACC-001 (neutral) |
| Sensitive fields | None (D-87) |
| Masking (UI / API response) | Not needed; own data only |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage |
| Logging rule | Caller, request id and outcome |
| Threat review – TB-1 browser → gateway | T: forged cancel – CSRF token on POST (ADR-004). S: session theft – HttpOnly cookie, idle timeout |
| Threat review – TB-2 gateway → LMS | E: cancelling another employee's request – owner check in the query, neutral 404. R: cancel without trace – audit entry and activity log with the flow reference |
| Threat review – TB-5 LMS → database | T / R: status change and audit entry in one transaction, insert-only audit grant |

###### 3.2.3.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Request cancelled | None (C-05); NOT-LMS-04 is the item leaving the approver's inbox and the message if the approver acts on it | `process` API-LMS-05; steps `validated`, `cancelled`; exit with result and duration | `status` SUBMITTED → CANCELLED |
| Refused | None | Error code with the reason (FR-ADM-117) | None |

###### 3.2.3.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0030-S01 | Cancel a Submitted request | Positive | FR-LMS-004 | Own Submitted request | 200 CANCELLED; "Leave request cancelled."; row dimmed; dates free for attendance | API, E2E |
| LMS0030-S02 | Approved meanwhile | Concurrency | FR-LMS-005 | Approver approved after the list loaded | 409 LMS-CON-001; request stays Approved; refresh message | API, E2E |
| LMS0030-S03 | Rejected request | Negative | BR-LMS-05 | Own Rejected request, current version | 422 LMS-BUS-001; no Cancel action on the screen | API |
| LMS0030-S04 | Another employee's request | Negative | FR-UM-015 | Colleague's request id | 404 LMS-ACC-001 | API |
| LMS0030-S05 | Approver acts after the cancel | Concurrency | FR-LMS-025 | Request cancelled while the approver's page is open | Approve or reject of that item fails with "This request was cancelled by the employee." (LMS0050, LMS0060) | API, E2E |
| LMS0030-S06 | EIMS and AMS down | Failure | Design note 1 | EIMS and AMS unavailable | Cancel still succeeds | API |

##### 3.2.3.6 Notes, issues & assumptions

1. Note: cancelling approved leave is Future scope (D-84, BRD §17.1).

#### 3.2.4 LMS0040 – View team leave (Module: LMS, Approved)

##### 3.2.4.1 Purpose, trigger and conditions

The approver sees the leave requests waiting for their decision, with who else in the team is away on those dates, and the decided requests of their team, and starts an approval or a rejection.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Manager opens Leave > Team (Pending or History), or "Open" on a leave row in the approvals inbox (SCR-SH-04); Admin through "Open" in the inbox; filter, page or sort change; return after a decision |
| Pre-conditions | Signed in as Manager or Admin |
| Post-conditions | None – read only |

##### 3.2.4.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (LMS-ACC-002) | – |
| Manager | Read; starts LMS0050 and LMS0060 | Requests of the current approvees (API-EIMS-25): direct reports, active and inactive; never the manager's own requests (BR-CMN-08, FR-LMS-027) |
| Admin | Read; starts LMS0050 and LMS0060 | Requests of the top-level employee only (D-58, D-63) |

##### 3.2.4.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-020 to 022, 026 to 028; RPT-LMS-05 |
| BRD business / validation rules | BR-LMS-01, BR-LMS-09; BR-CMN-01, BR-CMN-06, BR-CMN-08 |
| BRD NFRs | NFR-01, NFR-02, NFR-03, NFR-04 |
| UX | UJ-LMS-04; SCR-LMS-03, SCR-SH-04 |
| Decisions | D-24, D-58, D-63, D-84, D-88, D-104, D-124, D-130, D-138, D-147, D-150, D-165 |
| Related functions – depends on | EIMS0180 (API-EIMS-25 my approvees), EIMS0170 (API-EIMS-23 decider names), UM0060, UM0070, ADM0030, ADM0040 |
| Related functions – used by | LMS0050, LMS0060 (row and bulk actions); LMS0010 (Team tab entry); XF-08 (team view after a manager change) |

##### 3.2.4.4 Navigation & prototype reference

**Navigation:** Menu > Leave > Team > Pending / History (Manager); Approvals > Leave > "Open" (Manager, Admin)

**Prototype:** `docs/01-ux/mockups/html/scr-lms-03-team-review.html` · UX summary `docs/01-ux/ux-summary/scr-lms-03-team-review.md`

##### 3.2.4.5 Solution approach

###### 3.2.4.5.1 Design description

The [View team leave] function lets users work with the following sections / activities:

1. Pending view with "Also away"
2. History view
3. Filters, paging and order

**Pending view with "Also away"**

1. Submitted requests of the approvees with employee, type, dates, days (BR-LMS-01) and submitted time of the last submission (FR-LMS-021); no date range, so no waiting request is hidden; the tab count is `totalItems` (FR-LMS-020).
2. Data fetched via [API-LMS-06 : GET /api/lms/v1/team-leave (Purpose : the approver's team requests – Pending with "Also away" or History – in the caller's approvees scope)] with `view` = PENDING.
3. DB entity: [LEAVE_REQUEST]
4. "Also away" (FR-LMS-022, BR-LMS-09, D-165): for each row, the caller's other **active** approvees with Submitted or Approved leave overlapping the row's dates, as names and a count. The owner of the row is never in their own list. For the Admin's view – the top-level employee's requests – it is always empty (BR-LMS-09).
5. With nothing pending: "Nothing pending – All leave requests have been decided." (FR-LMS-028).

**History view**

1. Approved and Rejected requests of the approvees (D-165) with decision, approver, decision time, remarks and status (FR-LMS-026); Cancelled requests are not listed – they were never decided and stay in the owner's list.
2. Same API with `view` = HISTORY and a date range `from` ≤ `to`: a request is listed when its leave dates overlap the range; default the first to the last day of the current month (IST), so leave later in the month is included (FR-LMS-020, D-165).
3. Reports who became inactive are included and marked "Inactive" from the approvees response (FR-LMS-020, BR-CMN-06).
4. The approver of a decided request is shown by name: the stored approver ids of the page are resolved in one call to API-EIMS-23 with the LMS service token (names only, D-138), because the decider may be a former manager outside the caller's scope (XF-08); the Admin is shown as "Admin". If that call fails, the page is returned with the names left out (`decidersAvailable` = false).

**Filters, paging and order**

1. Filters: team member (`employeeId`, Manager only – the Admin view has no team-member filter, UX summary §2) and leave type; History also `from` / `to`. An `employeeId` outside the approvees gives an empty list.
2. Paging per anchor §6.1. Default order (D-165): Pending by from date ascending (soonest leave first), History by from date descending, then employee name, the request id last; sortable `fromDate`, `employeeName`, `submittedAt`, `approvedAt` (History).

###### 3.2.4.5.2 Design notes

1. **Scope read on every call (D-147, D-150 pattern).** The approvees come from API-EIMS-25 with the relayed user token: a manager's direct reports, active and inactive, or the Admin's top-level employee; the caller is never among them. After a manager change only the new manager sees the employee, with the full history (XF-08). No stored approver is used for scope. If EIMS cannot be read, the view is refused with 503 LMS-SYS-002, never shown from an old reporting line.
2. **Names without copies.** Employee names and the Inactive marker come from the approvees response of the same call; names are joined to the rows in the service, and the `employeeName` sort uses the same response.
3. **"Also away" in one query per page.** After the page is read, one lms query returns the active Submitted and Approved requests of the other active approvees that overlap the earliest from date and the latest to date of the page's rows; the service matches them per row. A team of a manager is small (direct reports only), so the read stays cheap.
4. **History range by overlap (D-165).** Leave is a date range, so the History filter selects requests whose dates touch the range, the same rule a calendar view would use; a request across the month end appears in both months.
5. **Fresh at decision time.** The list may be outdated when the approver acts: a request cancelled meanwhile or decided by someone else fails in LMS0050 / LMS0060 with its own message (FR-LMS-025).

###### 3.2.4.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Manager / Admin
  participant FE as Shell / LMS package
  participant GW as API gateway
  participant L as LMS service
  participant E as EIMS
  participant DB as lms database
  U->>FE: Open Team Pending or History, filter, page or sort
  FE->>GW: GET /api/lms/v1/team-leave?view&employeeId&leaveType&from&to&page&size&sort
  GW->>L: Same request (access token, X-Flow-Ref)
  alt Employee role
    L-->>FE: 403 LMS-ACC-002
  else Manager or Admin
    L->>L: Validate parameters
    L->>E: API-EIMS-25 my approvees (user token relayed)
    alt EIMS not available
      L-->>FE: 503 LMS-SYS-002
    else Approvees read
      L->>DB: One page of requests of the approvees for the view
      DB-->>L: Rows and total
      opt Pending view, not the Admin
        L->>DB: Submitted or Approved leave of the other active approvees overlapping the page dates
        DB-->>L: Overlapping requests
      end
      opt History view
        L->>E: API-EIMS-23 decider names (service token)
        E-->>L: Names, or no answer
      end
      L-->>FE: 200 page with names, Inactive marker, Also away or decision fields
      FE-->>U: Pending or History table
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | API-EIMS-25 (INT-04) | Read only; required |
| 2 | Sync call, service token | LMS → EIMS | API-EIMS-23 (INT-03), History only | Read only; optional – failure leaves the decider names out |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → LMS | GET team-leave with view, filters, paging and sort | Employee role: 403 LMS-ACC-002 |
| 2 | LMS | Validate parameters | Invalid: 400 LMS-VAL-001 |
| 3 | LMS → EIMS | My approvees (API-EIMS-25, user token) | Approvees with names and active flag; failure: 503 LMS-SYS-002 |
| 4 | LMS → database | One page of the approvees' requests for the view | Rows and total |
| 5 | LMS → database (Pending, Manager) | Leave of the other active approvees overlapping the page's dates | Matched per row as "Also away" |
| 6 | LMS → EIMS (History) | Decider names (API-EIMS-23, service token) | Names, or `decidersAvailable` = false |
| 7 | LMS → frontend → user | 200 page | Pending or History table |

###### 3.2.4.5.4 Frontend

Only what is not already in the UX summary:

1. View, filters, page and sort are kept in the page URL query; the History range defaults are filled by the service and echoed in the response (`from`, `to`).
2. "Also away" is rendered as names and the count in text, never colour only (UX summary §8).
3. The Admin view hides the team-member filter and the "My leave" tab (UX summary §2).
4. Row checkboxes feed the bulk bar of LMS0050; after a decision the view is reloaded (anchor §6.5).

###### 3.2.4.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-06 | Get team leave | GET /api/lms/v1/team-leave | Pending (with "Also away") or History of the caller's approvees | Query: `view` (PENDING, HISTORY), `employeeId`, `leaveType`, `from`, `to` (History), `page`, `size`, `sort` | view, from, to, decidersAvailable (History); items[]: id, employeeId, employeeName, employeeActive, leaveType, fromDate, toDate, days, submittedAt, status, version; Pending: alsoAway[] (employeeId, name), alsoAwayCount; History: approverId, deciderName, approvedAt, remarks; page, size, totalItems | Manager, Admin |

1. Server-side validation: `view` required; codes, dates (`from` ≤ `to`), paging and sort fields per anchor §6.1; otherwise LMS-VAL-001.
2. Read only; idempotent and safe; reads may be retried. Calls to EIMS follow the resilience defaults (Part01 §8.5).

###### 3.2.4.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | One page of the approvees' Submitted requests (Pending) or Approved and Rejected requests overlapping the range (History); Submitted and Approved requests of the other active approvees overlapping the page's dates ("Also away") |

No in-memory copy of other services' data (D-147). Index needs for the per-employee and date-range reads are settled in PMS-HLD-Part03-M3-LMS.

###### 3.2.4.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-LMS-020 – `from` ≤ `to`; anchor §6.1 parameters | UI / API | LMS-VAL-001 | 400 | Generic validation message |
| BRD §4.2 – Employee has no access | Gateway / API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| FR-LMS-027 – member outside the approvees | API | – | 200, empty list | Empty state |
| EIMS unavailable (approvees) | API | LMS-SYS-002 | 503 | Alert with Retry and the reference |
| EIMS unavailable (decider names, History) | API | – | 200 with `decidersAvailable` = false | Names left out |
| – | API | LMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.4.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-06: gateway route for Manager and Admin; rows limited in the query to the approvees from API-EIMS-25; the caller's own requests never listed |
| Sensitive fields | None – leave is Internal (D-87) |
| Masking (UI / API response) | "Also away" carries names only – no type or dates of the other reports' leave |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage |
| Logging rule | Caller, view, filters and counts; never remarks |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie, idle timeout. D: repeated reloads – rate limit per user |
| Threat review – TB-2 gateway → LMS | E: Employee calling the route – route per role and service role check (LMS-ACC-002). E / I: reading leave outside the team – scope from API-EIMS-25 in the query; an `employeeId` outside it gives an empty list. T: injected parameters – contract validation and parameterised queries |
| Threat review – TB-3 LMS → EIMS | S: LMS impersonated – relayed user token for the approvees (EIMS derives them from the token, never from a parameter, D-138), service token for decider names, network policies. I: EIMS returns names only for the service-token read |
| Threat review – TB-5 LMS → database | I: encrypted storage. No writes |

###### 3.2.4.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Team view requested | None (C-05); NOT-LMS-01 and 04 are shown as rows appearing and leaving Pending | `process` API-LMS-06; steps `validated`, `approvees-read`, `listed` (row count), `deciders-read` or `deciders-unavailable` (History) | None – read only |
| Refused (Employee role) | None | Event type `refused` with the reason (FR-ADM-117) | None |

###### 3.2.4.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0040-S01 | Pending with count | Positive | FR-LMS-020, 021 | 3 Submitted requests of 2 reports | 3 rows by from date ascending; totalItems 3; submitted time of the last submission | API, E2E |
| LMS0040-S02 | Also away | Positive | FR-LMS-022 | Two other reports with approved leave overlapping one of the dates | Row shows both names and "2" | API, E2E |
| LMS0040-S03 | Also away ignores inactive and cancelled | Edge | BR-LMS-09, D-165 | Overlapping leave of an inactive report and a Cancelled request of an active report | Neither listed | API |
| LMS0040-S04 | Admin view | Positive | D-58, BR-LMS-09 | Top-level employee has a Submitted request | Admin sees only that request; Also away empty | API, E2E |
| LMS0040-S05 | Own requests never listed | Negative | FR-LMS-027, BR-CMN-08 | Manager has a Submitted request of their own | Not in Pending | API |
| LMS0040-S06 | History default | Positive | FR-LMS-020, 026 | Approved leave 28-Nov to 03-Dec; today 19-Nov | Default range 01- to 30-Nov lists it with approver, decision time and status | API |
| LMS0040-S07 | Inactive report in History | Positive | FR-LMS-020 | Report deactivated last week with October leave | Listed in October, marked Inactive | API, E2E |
| LMS0040-S08 | Cancelled not in History | Edge | D-165 | A cancelled request in the range | Not listed | API |
| LMS0040-S09 | Manager change | Edge | XF-08 | Employee moved to a new manager with a Submitted request | New manager sees it in Pending and the full History; old manager does not | API |
| LMS0040-S10 | Decider names unavailable | Failure | D-165 | EIMS answers API-EIMS-25 but not API-EIMS-23 | 200 History with decidersAvailable false, names left out | API |
| LMS0040-S11 | EIMS unavailable | Failure | NFR-02 | EIMS down | 503 LMS-SYS-002 | API |
| LMS0040-S12 | Employee calls the API | Negative | BRD §4.2 | Employee session | 403 LMS-ACC-002 | API |
| LMS0040-S13 | Nothing pending | Positive | FR-LMS-028 | No Submitted requests | Empty list; empty message | E2E |
| LMS0040-S14 | Response time | Performance | NFR-01 | Manager with 10 reports, 25 rows | Service p95 ≤ 500 ms at 25 users | Performance |

##### 3.2.4.6 Notes, issues & assumptions

1. Note: the inbox Leave tab (SCR-SH-04) lists the same Submitted requests through the LMS0090 approval-items read; LMS0040 is the module review screen behind "Open".

#### 3.2.5 LMS0050 – Approve leave, one or several (Module: LMS, Approved)

##### 3.2.5.1 Purpose, trigger and conditions

The approver approves one or several submitted leave requests of their team; each request is re-checked against attendance and the date of joining and is approved and locked on its own.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Approve" on a row or "Approve selected" in SCR-LMS-03 (LMS0040) or in the Leave tab of the approvals inbox (SCR-SH-04, SH0040) |
| Pre-conditions | Signed in as Manager or Admin; the selected requests are Submitted |
| Post-conditions | Each request that passes is Approved and locked, with approver id and decision time (BR-CMN-02); failed items stay Submitted and selected with their own error (FR-CMN-014); no event (BRD §11) |

##### 3.2.5.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (LMS-ACC-002) | – |
| Manager | Approve | Requests of the current approvees (API-EIMS-25), never own (BR-CMN-08); requests of a report deactivated while waiting can still be decided (BR-CMN-06) |
| Admin | Approve | Requests of the top-level employee only (D-58) |

##### 3.2.5.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-023, 025; FR-CMN-011, FR-CMN-014; NOT-LMS-03 |
| BRD business / validation rules | VR-LMS-02, VR-LMS-04; BR-CMN-01, 02, 05, 06, 08, 10, 12 |
| BRD NFRs | NFR-01, NFR-02, NFR-06 |
| UX | UJ-LMS-04; SCR-LMS-03, SCR-SH-04 |
| Decisions | D-24, D-58, D-104, D-124, D-130, D-138, D-147, D-151, D-154, D-162, D-166 |
| Related functions – depends on | LMS0040 (selection), EIMS0180 (API-EIMS-25), EIMS0170 (API-EIMS-23), AMS0110 (API-AMS-12, INT-06), UM0060, ADM0030, ADM0040 |
| Related functions – used by | SH0040 (inbox approve), LMS0010 and LMS0090 (Approved status and tiles) |

##### 3.2.5.4 Navigation & prototype reference

**Navigation:** Menu > Leave > Team > Pending > Approve / Approve selected; Approvals > Leave > Approve / Approve selected

**Prototype:** `docs/01-ux/mockups/html/scr-lms-03-team-review.html`, `docs/01-ux/mockups/html/scr-sh-04-approvals.html` · UX summaries `scr-lms-03-team-review.md`, `scr-sh-04-approvals.md`

##### 3.2.5.5 Solution approach

###### 3.2.5.5.1 Design description

The [Approve leave] function covers one activity:

1. Approve the selected requests with the re-check

**Approve the selected requests with the re-check**

1. One request carries 1 to 100 items (request id and version), processed in request order; the response gives a result per item; success per item "Leave for <name> approved.", bulk "<n> item(s) approved." in the inbox (FR-LMS-023, SCR-SH-04).
2. Saved via [API-LMS-07 : POST /api/lms/v1/leave-requests/approve (Purpose : approve 1 to 100 Submitted requests of the caller's approvees, one transaction per item, result per item)].
3. DB entities: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. Re-check at approval per item (D-147, D-162): no Submitted or Approved attendance on any date of the request (VR-LMS-04, BR-CMN-10) – otherwise LMS-BUS-002 "Attendance on <date> – reject this request instead."; the from date not before the owner's current date of joining (VR-LMS-02, XF-07) – otherwise LMS-BUS-003 "From date is before the employee's date of joining – reject this request instead." The item stays Submitted and selected; the approver rejects it (LMS0060); no automatic decision.
5. Under the row lock per item: owner among the approvees (LMS-ACC-001); status Cancelled → LMS-BUS-004 "This request was cancelled by the employee." (FR-LMS-025, D-166), checked before the version; other status not Submitted → LMS-BUS-001; version (LMS-CON-001). Then status Approved, approver id = the caller (Employee Id or Admin user name), decision time = now, version + 1, audit.

###### 3.2.5.5.2 Design notes

1. **Remote reads once per request, before any transaction (D-151 pattern).** The service first reads the items' owners and dates from lms, then in parallel: API-EIMS-25 (approvees, the approver check and names for the messages), API-EIMS-23 (owners' dates of joining, up to 100 Employee Ids) and API-AMS-12 once per owner over the span from that owner's earliest from date to latest to date, split into windows of at most 366 days (D-162, D-166). Each item is then checked against the attendance dates inside its own range.
2. **Failures.** EIMS unavailable refuses the whole request with 503 LMS-SYS-002 (no approver check possible). AMS not answering for an owner fails that owner's items with LMS-SYS-003 "Couldn't check attendance – please try again." and they stay selected; other owners' items are still decided (D-166). The re-check is never skipped.
3. **One local transaction per item (FR-CMN-014).** An item's failure never undoes another item; a bulk request that is valid always returns 200 with `results[]` (anchor §6.1); only an invalid request (0 or over 100 items, duplicates, missing version) is refused with LMS-VAL-009.
4. **Cancelled meanwhile (D-166).** The cancelled status is checked before the version, so the row is removed with the employee-cancelled message instead of a refresh message (FR-LMS-025).
5. **Approver at decision time (XF-08).** The approvees are read at decision time, so after a manager change the old manager's approval of a moved request fails with LMS-ACC-001 and the new manager decides it.
6. **Same-instant window.** Attendance submitted after the read and approved at the same instant is the window accepted for the POC (D-147).

###### 3.2.5.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Manager / Admin
  participant FE as Shell / LMS package or inbox
  participant GW as API gateway
  participant L as LMS service
  participant E as EIMS
  participant A as AMS
  participant DB as lms database
  U->>FE: Approve one or several
  FE->>GW: POST leave-requests/approve with items id and version (CSRF token)
  GW->>L: Same request (access token, X-Flow-Ref)
  L->>L: Validate 1 to 100 unique items
  L->>DB: Owners and dates of the items
  par Approvees
    L->>E: API-EIMS-25 my approvees (user token relayed)
  and Dates of joining
    L->>E: API-EIMS-23 owners (user token relayed)
  and Attendance per owner
    L->>A: API-AMS-12 per owner span and window (service token)
  end
  alt EIMS not available
    L-->>FE: 503 LMS-SYS-002
  else Reads done
    loop Each item in request order
      alt AMS failed for the owner, attendance on a date, or from date before joining
        L->>L: Item failed LMS-SYS-003, LMS-BUS-002 or LMS-BUS-003
      else Re-check passed
        L->>DB: Begin, lock, check approvees, cancelled, status, version
        alt Refused
          L->>DB: Rollback
        else OK
          L->>DB: Status Approved, approver id, decision time, version, audit, commit
        end
      end
    end
    L-->>FE: 200 results per item
    FE-->>U: Approved rows removed, failed rows stay selected with their error
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | API-EIMS-25, API-EIMS-23 (INT-04, INT-03) | Read only; required for the whole request |
| 2 | Sync call, service token | LMS → AMS | API-AMS-12 (INT-06), per owner span and window | Read only; required per owner – failure fails that owner's items |
| 3 | Local transaction per item | LMS | – | Status, decision fields, version and audit in one transaction |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → LMS | POST approve with 1 to 100 items (id, version) | Invalid request: 400 LMS-VAL-009 |
| 2 | LMS → database | Owners and dates of the items | Unknown id: item fails LMS-ACC-001 |
| 3 | LMS → EIMS and AMS, in parallel | Approvees, owners' dates of joining, attendance per owner span | EIMS failure: 503 LMS-SYS-002 |
| 4 | LMS, per item | Re-check attendance and joining date | LMS-SYS-003, LMS-BUS-002 or LMS-BUS-003 for the item |
| 5 | LMS → database, per item | Lock; approvees, cancelled, status, version | LMS-ACC-001, LMS-BUS-004, LMS-BUS-001 or LMS-CON-001 for the item |
| 6 | LMS → database, per item | Approved, approver id, decision time, version, audit; commit | Item done |
| 7 | LMS → frontend → user | 200 with results per item | Done rows removed; failed rows selected with their error |

###### 3.2.5.5.4 Frontend

Only what is not already in the UX summaries:

1. The bulk bar sends the selected rows with their listed versions; results are shown per row (FR-CMN-014); a row failed with LMS-BUS-004 is removed with its message, rows failed with LMS-BUS-002 / 003 keep "Reject" at hand.
2. After the response the view (or inbox tab) is reloaded (anchor §6.5).

###### 3.2.5.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-07 | Approve leave requests | POST /api/lms/v1/leave-requests/approve | Approve 1 to 100 Submitted requests of the approvees, one transaction per item | items[]: id, version | results[]: id, outcome (done, failed), version, error (code, message, dates) | Manager, Admin |

1. Not idempotent: a repeated approval is refused per item by the status and version check (anchor §6.1). No events.
2. Used by SCR-LMS-03 and the approvals inbox (SH0040), one request per module (XF-05 step 6).

###### 3.2.5.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R / U | Owners and dates of the items; lock and approve each item |
| AUDIT_ENTRY | C | `status` SUBMITTED → APPROVED per item; approver and decision time recorded as the request's changed_by and changed_at |

###### 3.2.5.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – 1 to 100 unique items with version | API | LMS-VAL-009 | 400 | Generic validation message |
| VR-LMS-04, BR-CMN-10 – attendance found at approval (D-147) | API | LMS-BUS-002 | 422 / item | "Attendance on <date> – reject this request instead." |
| VR-LMS-02 – from date before the current date of joining (D-162) | API | LMS-BUS-003 | 422 / item | "From date is before the employee's date of joining – reject this request instead." |
| FR-LMS-025 – cancelled by the employee (D-166) | API | LMS-BUS-004 | 422 / item | "This request was cancelled by the employee." |
| BR-CMN-05, BR-CMN-12 – status not Submitted | API | LMS-BUS-001 | 422 / item | Action not possible in the current status; refresh |
| FR-CMN-014 – version mismatch | API | LMS-CON-001 | 409 / item | "This item was changed by someone else. Refresh to see the latest." |
| BR-CMN-08, FR-LMS-027 – not an approvee, own request, or not found | API | LMS-ACC-001 | 404 / item | "You don't have access to this page." |
| BRD §4.2 – Employee | Gateway / API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| EIMS unavailable | API | LMS-SYS-002 | 503 | Retry message with the reference |
| AMS unavailable for the owner – never skipped | API | LMS-SYS-003 | 503 / item | "Couldn't check attendance – please try again." with the reference |
| – | API | LMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.5.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-07: gateway route for Manager and Admin; each item's owner checked against API-EIMS-25 under the row lock; own requests never among the approvees (BR-CMN-08) |
| Sensitive fields | None (D-87) |
| Masking (UI / API response) | Item errors carry the conflicting dates only, no attendance times |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage |
| Logging rule | Caller, item ids, outcomes and error codes |
| Threat review – TB-1 browser → gateway | T: forged approval – CSRF token on POST (ADR-004). D: large bulk requests – at most 100 items, payload limit 1 MB |
| Threat review – TB-2 gateway → LMS | E: approving outside the team or own leave – approvees check per item at decision time, neutral per-item 404. R: approval without trace – approver id, audit and activity log with the flow reference |
| Threat review – TB-3 LMS → EIMS, AMS | S: LMS impersonated – relayed user token to EIMS, service token to AMS, network policies (Part01 §9.9). I: AMS returns dates and statuses only; EIMS returns INT-03 fields within the caller's scope |
| Threat review – TB-5 LMS → database | T / R: status, decision fields and audit in one transaction per item, insert-only audit grant |

###### 3.2.5.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Approval requested | None (C-05); NOT-LMS-03 is the Approved status and tiles for the employee | `process` API-LMS-07; steps `validated`, `approvees-read`, `employees-read`, `attendance-rechecked` (owners, windows), `approved` per item (id) or the item's error code; exit with done and failed counts | Per approved item: `status` SUBMITTED → APPROVED (changed_by = approver, changed_at = decision time) |

###### 3.2.5.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0050-S01 | Approve three | Positive | FR-LMS-023 | 3 Submitted requests of 2 reports | 200, 3 done; Approved with approver id and decision time | API, E2E |
| LMS0050-S02 | Attendance found at approval | Negative | VR-LMS-04, D-147 | Attendance on 10-Nov submitted at the same moment as leave 09- to 11-Nov | Item fails LMS-BUS-002 naming 10-Nov; stays Submitted and selected | API |
| LMS0050-S03 | Joining date moved | Negative | VR-LMS-02, D-162 | Date of joining moved to after the from date while the request waited | Item fails LMS-BUS-003 | API |
| LMS0050-S04 | Cancelled meanwhile | Concurrency | FR-LMS-025, D-166 | Employee cancelled after the page loaded | Item fails LMS-BUS-004 "This request was cancelled by the employee."; row removed | API, E2E |
| LMS0050-S05 | Changed meanwhile | Concurrency | FR-CMN-014 | Rejected by the Admin path in between (stale version) | Item fails LMS-CON-001; others done | API |
| LMS0050-S06 | AMS down for one owner | Failure | D-166 | AMS fails for owner A, answers for owner B | A's items fail LMS-SYS-003; B's done | API |
| LMS0050-S07 | EIMS down | Failure | NFR-02 | EIMS unavailable | 503 LMS-SYS-002; nothing approved | API |
| LMS0050-S08 | Moved to another manager | Edge | XF-08 | Report moved to a new manager before the old manager approves | Item fails LMS-ACC-001 for the old manager; new manager can approve | API |
| LMS0050-S09 | Inactive owner | Edge | BR-CMN-06 | Report deactivated while the request waits | Approved | API |
| LMS0050-S10 | Own request | Negative | BR-CMN-08 | Manager sends own request id | Item fails LMS-ACC-001 | API |
| LMS0050-S11 | 101 items | Negative | Anchor §6.1 | – | 400 LMS-VAL-009 | API |
| LMS0050-S12 | Long requests of one owner | Edge | D-162, D-166 | Owner's items span 400 days | Two API-AMS-12 calls for that owner | API |
| LMS0050-S13 | Admin approves the top-level employee | Positive | D-58 | Top-level employee's Submitted request | Done; approver id = Admin user name | API, E2E |
| LMS0050-S14 | Response time | Performance | NFR-01 | 25 items of 10 owners | Service p95 ≤ 2 s for the bulk request at 25 users | Performance |

##### 3.2.5.6 Notes, issues & assumptions

1. Note: a request whose re-check fails is never decided automatically; the approver rejects it with remarks (LMS0060), as AMS0060 (D-151).

#### 3.2.6 LMS0060 – Reject leave with remarks (Module: LMS, Approved)

##### 3.2.6.1 Purpose, trigger and conditions

The approver rejects one submitted request with remarks; it returns to the employee, who can correct and resubmit it (BR-CMN-03, BR-CMN-04).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Reject" on a row in SCR-LMS-03 or in the Leave tab of the approvals inbox, remarks entered in the dialog (one at a time, D-24) |
| Pre-conditions | Signed in as Manager or Admin; the request is Submitted |
| Post-conditions | Request Rejected with remarks, approver id and decision time; to-do item for the employee (LMS0090, NOT-LMS-02); its dates no longer blocked |

##### 3.2.6.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (LMS-ACC-002) | – |
| Manager | Approve (reject) | As LMS0050 |
| Admin | Approve (reject) | Top-level employee only (D-58) |

##### 3.2.6.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-024, 025; NOT-LMS-02 |
| BRD business / validation rules | BR-CMN-01, 02, 03, 06, 08 |
| BRD NFRs | NFR-01, NFR-06 |
| UX | UJ-LMS-04; SCR-LMS-03, SCR-SH-04 |
| Decisions | D-24, D-58, D-124, D-130, D-138, D-151, D-166 |
| Related functions – depends on | LMS0040, EIMS0180 (API-EIMS-25), UM0060, ADM0030, ADM0040 |
| Related functions – used by | SH0040 (inbox reject), LMS0020 (fix and resubmit), LMS0090 (to-do item) |

##### 3.2.6.4 Navigation & prototype reference

**Navigation:** Menu > Leave > Team > Pending > Reject; Approvals > Leave > Reject

**Prototype:** `docs/01-ux/mockups/html/scr-lms-03-team-review.html`, `docs/01-ux/mockups/html/scr-sh-04-approvals.html`

##### 3.2.6.5 Solution approach

###### 3.2.6.5.1 Design description

The [Reject leave with remarks] function covers one activity:

1. Reject one request with remarks

**Reject one request with remarks**

1. The dialog requires remarks, up to 500 characters (FR-LMS-024, BR-CMN-03); on success "Leave rejected and returned to <name>."
2. Saved via [API-LMS-08 : POST /api/lms/v1/leave-requests/{id}/reject (Purpose : reject one Submitted request of the caller's approvees with remarks)].
3. DB entities: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. Under the row lock: owner among the approvees (LMS-ACC-001), cancelled (LMS-BUS-004, D-166), status Submitted (LMS-BUS-001), version (LMS-CON-001). Then status Rejected, remarks, approver id = the caller, decision time = now, version + 1, audit. The decision fields stay on the request until it is resubmitted (LMS0020).

###### 3.2.6.5.2 Design notes

1. **Approvees read only (D-151 pattern).** No attendance or date-of-joining check – rejecting is always allowed; EIMS unavailable refuses with 503 LMS-SYS-002.
2. **One at a time (D-24).** No bulk reject; the inbox sends one request per rejected item.

###### 3.2.6.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Manager / Admin
  participant FE as Shell / LMS package or inbox
  participant GW as API gateway
  participant L as LMS service
  participant E as EIMS
  participant DB as lms database
  U->>FE: Reject with remarks
  FE->>GW: POST leave-requests/id/reject with remarks and version (CSRF token)
  GW->>L: Same request (access token, X-Flow-Ref)
  L->>L: Remarks required, at most 500 characters
  L->>E: API-EIMS-25 my approvees (user token relayed)
  alt EIMS not available
    L-->>FE: 503 LMS-SYS-002
  else Approvees read
    L->>DB: Begin, lock, check approvees, cancelled, status, version
    alt Refused
      L->>DB: Rollback
      L-->>FE: 404 LMS-ACC-001, 422 LMS-BUS-004 or LMS-BUS-001, or 409 LMS-CON-001
    else OK
      L->>DB: Status Rejected, remarks, approver id, decision time, version, audit, commit
      L-->>FE: 200 request
      FE-->>U: Leave rejected and returned to name
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | API-EIMS-25 (INT-04) | Read only; required |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → LMS | POST …/reject with remarks and version | Remarks missing or too long: 400 LMS-VAL-010 |
| 2 | LMS → EIMS | My approvees | Failure: 503 LMS-SYS-002 |
| 3 | LMS → database | Lock; approvees, cancelled, status, version | 404 LMS-ACC-001, 422 LMS-BUS-004 / 001, 409 LMS-CON-001 |
| 4 | LMS → database | Rejected, remarks, approver id, decision time, version, audit; commit | – |
| 5 | LMS → frontend → user | 200 | "Leave rejected and returned to <name>." |

###### 3.2.6.5.4 Frontend

Only what is not already in the UX summaries:

1. The dialog checks remarks before sending ("Remarks are required to reject."); the service checks again.

###### 3.2.6.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-08 | Reject leave request | POST /api/lms/v1/leave-requests/{id}/reject | Reject one Submitted request of the approvees with remarks | remarks, version | 200 request with status REJECTED, remarks, approvedAt, new version | Manager, Admin |

1. One local transaction for the status change and its audit entries; not idempotent (status and version check); no events.

###### 3.2.6.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R / U | Lock and reject the request |
| AUDIT_ENTRY | C | `status` SUBMITTED → REJECTED with the remarks (changed_by = approver, changed_at = decision time) |

###### 3.2.6.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-CMN-03 – remarks required, at most 500 characters | UI / API | LMS-VAL-010 | 400 | "Remarks are required to reject." |
| FR-LMS-025 – cancelled by the employee | API | LMS-BUS-004 | 422 | "This request was cancelled by the employee." |
| Status not Submitted | API | LMS-BUS-001 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 – version mismatch | API | LMS-CON-001 | 409 | Refresh message |
| BR-CMN-08 – not an approvee, own request, or not found | API | LMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 – Employee | Gateway / API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| EIMS unavailable | API | LMS-SYS-002 | 503 | Retry message with the reference |
| – | API | LMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.6.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-08: gateway route for Manager and Admin; owner checked against API-EIMS-25 under the row lock |
| Sensitive fields | None (D-87); remarks are free text |
| Masking (UI / API response) | Remarks returned to the owner and the approvers only |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage |
| Logging rule | Caller, request id and outcome; never the remarks (Part01 §10.8) |
| Threat review – TB-1 browser → gateway | T: forged reject – CSRF token on POST (ADR-004) |
| Threat review – TB-2 gateway → LMS | E: rejecting outside the team – approvees check at decision time, neutral 404. R: reject without trace – audit with remarks and activity log |
| Threat review – TB-3 LMS → EIMS | S: relayed user token, network policy; EIMS derives the approvees from the token (D-138) |
| Threat review – TB-5 LMS → database | T / R: status, remarks and audit in one transaction, insert-only audit grant |

###### 3.2.6.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Request rejected | None (C-05); NOT-LMS-02 is the employee's to-do item and the red banner | `process` API-LMS-08; steps `validated`, `approvees-read`, `rejected`; exit with result and duration | `status` SUBMITTED → REJECTED with the remarks (changed_by = approver, changed_at = decision time) |

###### 3.2.6.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0060-S01 | Reject with remarks | Positive | FR-LMS-024 | Submitted request of a report | 200 REJECTED with remarks; employee sees the to-do item | API, E2E |
| LMS0060-S02 | Empty remarks | Negative | BR-CMN-03 | – | 400 LMS-VAL-010 "Remarks are required to reject." | API, E2E |
| LMS0060-S03 | 501 characters | Negative | BR-CMN-03 | – | 400 LMS-VAL-010 | API |
| LMS0060-S04 | Cancelled meanwhile | Concurrency | FR-LMS-025 | Employee cancelled after the page loaded | 422 LMS-BUS-004; row removed with the message | API, E2E |
| LMS0060-S05 | Not an approvee | Negative | BR-CMN-08 | Request of another team | 404 LMS-ACC-001 | API |
| LMS0060-S06 | Reject although attendance exists | Positive | D-147 | Item failed LMS-BUS-002 at approval | Reject succeeds; dates free for the attendance | API |
| LMS0060-S07 | EIMS down | Failure | NFR-02 | EIMS unavailable | 503 LMS-SYS-002 | API |

##### 3.2.6.6 Notes, issues & assumptions

1. Note: approver remarks are kept on the request until it is resubmitted, and in the audit history for good (FR-ADM-103).

#### 3.2.7 LMS0070 – Provide leave dates in a range for AMS (Module: LMS, Approved)

##### 3.2.7.1 Purpose, trigger and conditions

An internal API tells AMS which dates of a range carry submitted or approved leave for one employee, with the leave type and status, so a date never carries both attendance and leave (BR-CMN-10, INT-06, XF-06) and the AMS views can show leave days.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | AMS month view (AMS0010), submit check (AMS0030), approval re-check (AMS0060, D-147) and dashboard missing days (AMS0130) |
| Pre-conditions | Called with the AMS service token |
| Post-conditions | None – read only |

##### 3.2.7.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System – AMS service token | Read | The Employee Id in the path, the range asked (at most 31 days); dates, types and statuses only |
| User tokens and other service clients | None – refused (LMS-ACC-002) | – |

##### 3.2.7.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-001, 003, 007, 008, 011, 012, 014; FR-CMN-004 (consumers) |
| BRD business / validation rules | BR-CMN-10; VR-AMS-04 |
| BRD NFRs | NFR-01, NFR-02 |
| UX | SCR-AMS-01, SCR-AMS-02, SCR-SH-03 (through AMS) |
| Decisions | D-77, D-124, D-147, D-148, D-155, D-167 |
| Related functions – depends on | LMS0020, LMS0030, LMS0050, LMS0060 (set the statuses read); ADM0030, ADM0040 |
| Related functions – used by | AMS0010, AMS0030, AMS0060, AMS0130 |

##### 3.2.7.4 Navigation & prototype reference

**Navigation:** None – internal API

**Prototype:** None

##### 3.2.7.5 Solution approach

###### 3.2.7.5.1 Design description

The [Provide leave dates in a range for AMS] function covers one activity:

1. Return the leave dates in a range

**Return the leave dates in a range**

1. AMS sends one Employee Id and a date range `from` ≤ `to` of at most 31 days (D-148); the save and submit check and the approval re-check send a one-day range.
2. Data fetched via [API-LMS-09 : GET /api/lms/v1/internal/employees/{employeeId}/leave-dates (Purpose : dates in a range covered by active Submitted or Approved leave of one employee, with leave type and status)].
3. DB entity: [LEAVE_REQUEST]
4. One item per date (D-167): every date inside the asked range covered by a Submitted or Approved request, with its leave type and status, in date order; dates of the request outside the range are not returned. Rejected and Cancelled requests never block (BR-CMN-10, D-84). An unknown Employee Id simply returns no dates.

###### 3.2.7.5.2 Design notes

1. **One read for every AMS need (D-148).** The 31-day limit covers a month view; with no overlapping submitted or approved requests per employee (VR-LMS-03, database backstop D-164) a date appears at most once.
2. **Dates expanded by LMS (D-167).** AMS receives the dates directly as D-148 describes and computes no leave rule; at most 31 items, so no paging.
3. **Check-then-act.** The answer is true at the time of the read; a conflict created at the same moment is refused at approval in either module (OI-P02-02, D-147).

###### 3.2.7.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant A as AMS (AMS0010 to AMS0060, AMS0130)
  participant L as LMS service
  participant DB as lms database
  A->>L: GET internal/employees/id/leave-dates?from&to (AMS service token, X-Flow-Ref)
  L->>L: Check the service client, range at most 31 days
  L->>DB: Active Submitted or Approved requests of the employee overlapping the range
  DB-->>L: Requests
  L->>L: Expand to dates inside the range
  L-->>A: 200 dates with leave type and status (empty if none)
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | AMS → LMS | API-LMS-09 (INT-06) | Read only; AMS refuses its submit, or fails the approval item, when the call fails (never skipped); the month view and dashboard degrade (D-148, D-155) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | AMS → LMS | Leave dates for one employee and range, with the flow reference | Wrong client: 403 LMS-ACC-002; bad range: 400 LMS-VAL-001 |
| 2 | LMS → database | Active Submitted or Approved requests overlapping the range | Requests |
| 3 | LMS | Expand to the dates inside the range | Dates with type and status |
| 4 | LMS → AMS | 200 with the dates (empty when none) | – |

###### 3.2.7.5.4 Frontend

None – internal API.

###### 3.2.7.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-09 | Leave dates in a range (INT-06) | GET /api/lms/v1/internal/employees/{employeeId}/leave-dates | Dates in a range covered by active Submitted or Approved leave | Path: employeeId; query: `from`, `to` (at most 31 days) | items[]: date, leaveType, status | AMS service token only |

Read only; idempotent and safe; reads may be retried (Part01 §8.5); never routed by the gateway (anchor §6.1).

###### 3.2.7.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | Active Submitted or Approved requests of one employee overlapping the range |

###### 3.2.7.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| D-148 – dates, `from` ≤ `to`, at most 31 days | API | LMS-VAL-001 | 400 | Generic validation message |
| Not the AMS service client | API | LMS-ACC-002 | 403 | Not allowed |
| – | API | LMS-SYS-001 | 500 | Generic message with the flow reference |

###### 3.2.7.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-09: service token of the AMS client only; user tokens refused; not routed by the gateway |
| Sensitive fields | None – leave, the Sick type included, is Internal (D-87) |
| Masking (UI / API response) | Dates, types and statuses only – no remarks, request ids or decision fields |
| Encryption (in transit / at rest / field-level) | Cluster-internal call per Part01 §9.9; encrypted storage |
| Logging rule | Employee Id, range and count |
| Threat review – TB-3 AMS → LMS | S: caller not AMS – client credentials and client check, network policy. E: internal API from the browser – never routed. I: response limited to dates, types and statuses (INT-06); AMS sends only the Employee Id of its own caller (D-148) |
| Threat review – TB-5 LMS → database | I: encrypted storage. No writes |

###### 3.2.7.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Dates requested | None | `process` API-LMS-09 with the caller's flow reference; steps `validated`, `listed` (date count) | None – read only |

###### 3.2.7.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0070-S01 | Approved leave in the month | Positive | BR-CMN-10 | Approved Casual 10- to 12-Nov | Range 01- to 30-Nov returns 10, 11, 12-Nov CASUAL APPROVED | API |
| LMS0070-S02 | Request across the range end | Edge | D-167 | Submitted Sick 29-Nov to 02-Dec | Range 01- to 30-Nov returns 29 and 30-Nov only | API |
| LMS0070-S03 | Rejected and Cancelled | Edge | BR-CMN-10 | Rejected and Cancelled requests on 15-Nov | Empty | API |
| LMS0070-S04 | One-day check | Positive | XF-06 | Submitted leave on 12-Nov | Range 12- to 12-Nov returns 12-Nov SUBMITTED | API |
| LMS0070-S05 | Range over 31 days | Negative | D-148 | – | 400 LMS-VAL-001 | API |
| LMS0070-S06 | Wrong caller | Negative | Anchor §6.1 | Employee token or the EIMS client | 403 LMS-ACC-002 | API |

##### 3.2.7.6 Notes, issues & assumptions

1. Note: the Part02 anchor §7.1 row of the INT-06 leave-dates read gets API-LMS-09 and its endpoint at the close-out of this document (D-148).

#### 3.2.8 LMS0080 – Check leave before a new date of joining (Module: LMS, Approved)

##### 3.2.8.1 Purpose, trigger and conditions

An internal API tells EIMS whether an employee has leave before a proposed new date of joining, so the date is moved only when no Submitted or Approved leave lies before it (D-71, BR-LMS-11, D-225, INT-09, XF-07). A second internal API tells EIMS which leave requests of a list of employees are waiting for a decision, so that a manager is not deactivated, or changed to the Employee role, while an inactive report's request has no approver (FR-EIMS-018, FR-LMS-029, INT-11, D-213, D-223).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The Admin saves a new date of joining (EIMS0040); the Admin deactivates a manager who has inactive reports (EIMS0050, INT-11) or changes a manager's role to Employee (EIMS0040, INT-11) |
| Pre-conditions | Called with the EIMS service token |
| Post-conditions | None – read only |

##### 3.2.8.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System – EIMS service token | Read | The Employee Id in the path; dates, types and statuses of requests before the date; for INT-11 the Employee Ids in the query and the dates of their Submitted requests |
| User tokens and other service clients | None – refused (LMS-ACC-002) | – |

##### 3.2.8.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-015, FR-EIMS-018 (consumer) |
| BRD business / validation rules | D-71 rule on the date of joining; VR-LMS-02; BR-CMN-14 |
| BRD NFRs | NFR-01, NFR-02 |
| UX | SCR-EIMS-02 (through EIMS) |
| Decisions | D-71, D-124, D-147, D-154, D-162, D-167, D-213 |
| Related functions – depends on | LMS0020 to LMS0060 (set the statuses read); ADM0030, ADM0040 |
| Related functions – used by | EIMS0040 (EIMS-BUS-001); EIMS0050 (EIMS-BUS-008) |

##### 3.2.8.4 Navigation & prototype reference

**Navigation:** None – internal API

**Prototype:** None

##### 3.2.8.5 Solution approach

###### 3.2.8.5.1 Design description

The [Check leave before a new date of joining] function covers two activities:

1. Return the leave before a date
2. Return the leave waiting for a decision

**Return the leave before a date**

1. EIMS sends one Employee Id and the proposed date.
2. Data fetched via [API-LMS-10 : GET /api/lms/v1/internal/employees/{employeeId}/leave-before (Purpose : count and up to 50 Submitted or Approved requests whose from date lies before the date)].
3. DB entity: [LEAVE_REQUEST]
4. Every active request in status Submitted or Approved whose from date is before `date` counts; Cancelled and Rejected do not (BR-LMS-11, D-225, replacing D-162 on this point): `totalItems` and up to 50 requests, oldest from date first, each with from date, to date, leave type and status – shaped like API-AMS-13 (D-154).

**Return the leave waiting for a decision**

1. EIMS sends the Employee Ids of a manager's inactive reports (1 to 50); LMS returns the number of their Submitted requests and up to 50 of them, oldest from date first (INT-11, D-213).
2. Data fetched via [API-LMS-13 : GET /api/lms/v1/internal/waiting-decisions (Purpose : Submitted requests of the given employees, which wait for their approver's decision)].
3. DB entity: [LEAVE_REQUEST]
4. Only status Submitted waits for a decision; each item has employee id, from date and to date, shaped like API-AMS-16.

###### 3.2.8.5.2 Design notes

1. **Only Submitted and Approved count (BR-LMS-11, D-225).** Cancelled and Rejected requests do not block the move; this replaces the D-162 rule that a Rejected request counts.
2. **Check-then-act.** A backdated request submitted while the Admin moves the date is refused at approval by the date-of-joining re-check of LMS0050 (D-162).

3. **Waiting requests (D-213).** EIMS0050 refuses to deactivate a manager, and EIMS0040 refuses to change the role to Employee (D-223), while an inactive report has a Submitted request, because after the deactivation nobody could decide it (OI-P02M1-03 closed). An inactive employee cannot submit or cancel, so the set can only shrink between the check and the commit.

###### 3.2.8.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant E as EIMS (EIMS0040)
  participant L as LMS service
  participant DB as lms database
  E->>L: GET internal/employees/id/leave-before?date (EIMS service token, X-Flow-Ref)
  L->>L: Check the service client and the date
  L->>DB: Active Submitted or Approved requests with from date before the date
  DB-->>L: Count and the oldest 50
  L-->>E: 200 totalItems and items
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | EIMS → LMS | API-LMS-10 (INT-09) | Read only; EIMS refuses the change when the call fails (Part01 §8.2 row 10) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | EIMS → LMS | Leave before the date for one employee, with the flow reference | Wrong client: 403 LMS-ACC-002; bad date: 400 LMS-VAL-001 |
| 2 | LMS → database | Active Submitted or Approved requests with from date before the date | Count and the oldest 50 |
| 3 | LMS → EIMS | 200 with totalItems and items (0 when none) | – |

###### 3.2.8.5.3a Sequence – waiting decisions (INT-11)

```mermaid
sequenceDiagram
  participant E as EIMS (EIMS0050, EIMS0040)
  participant L as LMS service
  participant DB as lms database
  E->>L: GET internal/waiting-decisions?employeeIds (EIMS service token, X-Flow-Ref)
  L->>L: Check the service client and 1 to 50 ids
  L->>DB: Submitted requests of the given employees, oldest from date first
  DB-->>L: Count and the oldest 50
  L-->>E: 200 totalItems and items (empty if none)
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | EIMS → LMS | API-LMS-13 (INT-11) | Read only; EIMS refuses the deactivation or role change when the call fails (EIMS-SYS-003) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | EIMS → LMS | Waiting decisions of up to 50 employees, with the flow reference | Wrong client: 403 LMS-ACC-002; bad ids: 400 LMS-VAL-011 |
| 2 | LMS → database | Submitted requests of the given employees, oldest from date first | Count and the oldest 50 |
| 3 | LMS → EIMS | 200 with totalItems and items (0 when none) | – |

###### 3.2.8.5.4 Frontend

None – internal API.

###### 3.2.8.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-10 | Leave before a date of joining (INT-09) | GET /api/lms/v1/internal/employees/{employeeId}/leave-before | Count and up to 50 Submitted or Approved requests before the date | Path: employeeId; query: `date` | totalItems; items[]: fromDate, toDate, leaveType, status | EIMS service token only |
| API-LMS-13 | Leave waiting for a decision (INT-11) | GET /api/lms/v1/internal/waiting-decisions | Count and up to 50 Submitted requests of the given employees | Query: `employeeIds` (1 to 50, comma-separated) | totalItems; items[] (up to 50, oldest first): employeeId, fromDate, toDate | EIMS service token only |

Read only; idempotent and safe; reads may be retried; never routed by the gateway.

###### 3.2.8.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | Active Submitted and Approved requests of one employee with from date before the date |
| LEAVE_REQUEST | R | API-LMS-13: count and first 50 Submitted requests of the given employees |

###### 3.2.8.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| `date` missing or not a date | API | LMS-VAL-001 | 400 | Generic validation message |
| `employeeIds` missing, over 50 or not unique ids | API | LMS-VAL-011 | 400 | Generic validation message |
| Not the EIMS service client | API | LMS-ACC-002 | 403 | Not allowed |
| – | API | LMS-SYS-001 | 500 | Generic message with the flow reference |

###### 3.2.8.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-10 and API-LMS-13: service token of the EIMS client only; user tokens refused; not routed by the gateway |
| Sensitive fields | None (D-87) |
| Masking (UI / API response) | Dates, types and statuses only – no remarks |
| Encryption (in transit / at rest / field-level) | Cluster-internal call per Part01 §9.9; encrypted storage |
| Logging rule | Employee Id, date and count |
| Threat review – TB-3 EIMS → LMS | S: caller not EIMS – client credentials and client check, network policy. E: internal API from the browser – never routed. I: response limited to dates, types and statuses (INT-09) |
| Threat review – TB-5 LMS → database | I: encrypted storage. No writes |

###### 3.2.8.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Check requested | None | `process` API-LMS-10 with the caller's flow reference; steps `validated`, `listed` (count) | None – read only |
| Waiting check requested | None | `process` API-LMS-13 with the caller's flow reference; steps `validated`, `listed` (count) | None – read only |

###### 3.2.8.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0080-S01 | Approved leave before the date | Positive | D-71 | Approved leave 05- to 06-Oct; proposed date 15-Oct | totalItems 1 with the request | API |
| LMS0080-S02 | Rejected does not count | Edge | BR-LMS-11, D-225 | Only a Rejected request on 05-Oct | totalItems 0 | API |
| LMS0080-S03 | Cancelled does not count | Edge | D-71 | Only a Cancelled request on 05-Oct | totalItems 0 | API |
| LMS0080-S04 | Request across the date | Edge | D-162 | Submitted leave 14- to 16-Oct; proposed date 15-Oct | Counted (from date before the date) | API |
| LMS0080-S05 | More than 50 | Edge | D-154 pattern | 60 requests before the date | totalItems 60, 50 items, oldest first | API |
| LMS0080-S06 | Wrong caller | Negative | Anchor §6.1 | AMS client | 403 LMS-ACC-002 | API |
| LMS0080-S07 | No waiting requests | Positive | FR-EIMS-018, D-213 | Inactive reports with only Approved requests | API-LMS-13 → totalItems 0 | API |
| LMS0080-S08 | Submitted request of an inactive report | Edge | D-213 | One Submitted request 05- to 06-Oct | totalItems 1 with the dates; EIMS refuses (EIMS-BUS-008) | API, E2E |
| LMS0080-S09 | 51 ids, or the AMS client | Negative | Anchor §6.1 | 51 ids; AMS client | 400 LMS-VAL-011; 403 LMS-ACC-002 | API |

##### 3.2.8.6 Notes, issues & assumptions

1. Note: EIMS0040 shows the refusal (EIMS-BUS-001) from the AMS and LMS answers; the wording is in PMS-HLD-Part02-M1-EIMS.

#### 3.2.9 LMS0090 – Supply LMS dashboard tiles, to-do items and inbox items (Module: LMS, Approved)

##### 3.2.9.1 Purpose, trigger and conditions

LMS supplies the shell with the Leave card of the dashboard – the "Leave this month" tile, the leave to-do items and the manager's waiting count – and with the leave items of the approvals inbox and their count (BRD §5.3, §12, INT-07, XF-05).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | User opens Home (SCR-SH-03) or Approvals (SCR-SH-04); the menu's pending count on every page (SCR-SH-00); the Team tab count of SCR-LMS-01 (LMS0010) |
| Pre-conditions | Signed in |
| Post-conditions | None – read only |

##### 3.2.9.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read – Leave card | Own requests only (owner from the token) |
| Manager | Read – Leave card with waiting count; approval items | Own requests; Submitted requests of the current approvees (API-EIMS-25) |
| Admin | Read – waiting count only (no personal tiles, D-24); approval items | Submitted requests of the top-level employee (D-58) |

##### 3.2.9.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-CMN-001 to 003, 006, 010, 011; FR-LMS-009; RPT-LMS-01 to 03; NOT-LMS-01, 02, 04, 05 |
| BRD business / validation rules | BR-LMS-01, BR-LMS-08; BR-CMN-01, BR-CMN-08 |
| BRD NFRs | NFR-01, NFR-02 |
| UX | UJ-SH-03, UJ-SH-04; SCR-SH-03, SCR-SH-04, SCR-SH-00, SCR-LMS-01 |
| Decisions | D-24, D-58, D-104, D-124, D-130, D-138, D-147, D-155, D-163, D-168 |
| Related functions – depends on | EIMS0180 (API-EIMS-24 own approver, API-EIMS-25 my approvees), UM0060, ADM0030, ADM0040 |
| Related functions – used by | SH0020 (dashboard), SH0030 (menu count), SH0040 (inbox Leave tab; decisions through API-LMS-07 / 08), LMS0010 (Team tab count) |

##### 3.2.9.4 Navigation & prototype reference

**Navigation:** Home (Leave card, "View" on a leave to-do item → SCR-LMS-01 / SCR-LMS-02); Approvals > Leave tab; menu Approvals count

**Prototype:** `docs/01-ux/mockups/html/scr-sh-03-dashboard.html`, `docs/01-ux/mockups/html/scr-sh-04-approvals.html` · UX summaries `scr-sh-03-dashboard.md`, `scr-sh-04-approvals.md`

##### 3.2.9.5 Solution approach

###### 3.2.9.5.1 Design description

The [Supply LMS dashboard tiles, to-do items and inbox items] function lets the shell work with the following sections:

1. The Leave card of the dashboard
2. The leave items of the approvals inbox and their count

**The Leave card of the dashboard**

1. Data fetched via [API-LMS-11 : GET /api/lms/v1/dashboard-card (Purpose : the caller's role-shaped Leave card – tile, to-do items and waiting count)].
2. DB entity: [LEAVE_REQUEST]
3. Employee and Manager (RPT-LMS-01, 02): "Leave this month" – approved days falling in the current IST month, a request counted only for its days inside the month (BR-LMS-08), and the pending count; to-do items (D-168): one item per active Rejected request, "Leave <range> returned – please correct" (NOT-LMS-02), opening the fix form, newest decision first; one summary item when requests are Submitted, "<n> leave request(s) waiting for <approver>" (NOT-LMS-05), with the current approver from API-EIMS-24.
4. Manager also (RPT-LMS-03): the waiting count – Submitted requests of the approvees (API-EIMS-25), shown in "Waiting for your approval". Admin: only the waiting count of the top-level employee's requests – no personal tile or to-do items (D-24, D-58).

**The leave items of the approvals inbox and their count**

1. Data fetched via [API-LMS-12 : GET /api/lms/v1/approval-items (Purpose : one page of the Submitted requests of the caller's approvees for the inbox; totalItems for the tab, menu and Team tab counts)].
2. DB entity: [LEAVE_REQUEST]
3. Manager and Admin: Submitted requests of the approvees with employee, type, date range, days, submitted time and version (SCR-SH-04 fields, NOT-LMS-01), oldest submission first, then request id (D-168), as the AMS inbox items (D-155). `totalItems` feeds the inbox Leave tab, the menu count (`size=1`) and the Team tab count of LMS0010 (D-163). A request cancelled by the employee leaves the list at the next load (NOT-LMS-04). Decisions use API-LMS-07 and API-LMS-08 (LMS0050, LMS0060).

###### 3.2.9.5.2 Design notes

1. **Two reads (D-138, D-155 pattern).** The card is read once per dashboard load; the items are paged and also serve every count, so the shell never counts on its own.
2. **Scope at read time (D-147).** Approver and approvees are read from EIMS on every call; after a manager change the waiting items appear at once for the new manager (XF-08, D-104).
3. **Failures (D-168).** EIMS unavailable fails only this card or the Leave tab with 503 LMS-SYS-002; the shell shows "Couldn't load. Retry" on that card and leaves leave out of the menu count until LMS answers (FR-CMN-008, XF-05).
4. **Leave days for the missing-attendance reminder.** BRD §3.3 lists them as an LMS hand-over to the shell; they reach the dashboard through AMS0130, which calls LMS0070 (D-155), so this card carries no leave dates.

###### 3.2.9.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as User
  participant SH as Shell
  participant GW as API gateway
  participant L as LMS service
  participant E as EIMS
  participant DB as lms database
  U->>SH: Open Home or Approvals
  SH->>GW: GET /api/lms/v1/dashboard-card, or approval-items?page&size
  GW->>L: Same request (access token, X-Flow-Ref)
  par Approver or approvees by role
    L->>E: API-EIMS-24 own approver and, for Manager or Admin, API-EIMS-25 my approvees (user token relayed)
    E-->>L: Approver name, approvees
  and Own requests
    L->>DB: Month tile, pending count, Rejected requests of the caller (card, Employee or Manager)
    DB-->>L: Tile and items
  end
  alt EIMS not available
    L-->>SH: 503 LMS-SYS-002
    SH-->>U: Leave card or tab shows Couldn't load and Retry
  else Read
    L->>DB: Submitted requests of the approvees (waiting count or one page of items)
    DB-->>L: Count or page
    L-->>SH: 200 card or page
    SH-->>U: Leave card, inbox Leave tab and counts
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | API-EIMS-24, API-EIMS-25 (INT-04) | Read only; failure fails only this card or tab (FR-CMN-008) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → shell → gateway → LMS | Leave card, or one page of approval items | Employee asking for approval items: 403 LMS-ACC-002 |
| 2 | LMS → EIMS, in parallel with step 3 | Own approver; approvees for Manager and Admin | Failure: 503 LMS-SYS-002, card or tab shows Retry |
| 3 | LMS → database | Month tile, pending count and Rejected requests of the caller (card) | Tile and to-do items |
| 4 | LMS → database | Submitted requests of the approvees | Waiting count (card) or one page (items) |
| 5 | LMS → shell → user | 200 card or page | Leave card, inbox Leave tab, counts |

###### 3.2.9.5.4 Frontend

Only what is not already in the UX summaries and the anchor §6.5:

1. The LMS package registers its dashboard card and its inbox Leave tab with the shell (ADR-001); the shell calls the two reads, one call per card, and renders each on its own.
2. "View" on a rejected item opens SCR-LMS-02 for that request; the pending summary opens SCR-LMS-01.

###### 3.2.9.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-11 | Get LMS dashboard card | GET /api/lms/v1/dashboard-card | Role-shaped Leave card | – | role; leaveThisMonth (approvedDays, pendingCount) and toDo[] (type REJECTED: id, leaveType, fromDate, toDate, decidedAt; type PENDING: count, approverName) for Employee and Manager; waitingCount for Manager and Admin | Employee, Manager, Admin |
| API-LMS-12 | Get leave approval items | GET /api/lms/v1/approval-items | One page of the approvees' Submitted requests for the inbox | Query: `page`, `size` | items[]: id, employeeId, employeeName, leaveType, fromDate, toDate, days, submittedAt, version; page, size, totalItems | Manager, Admin |

Read only; idempotent and safe; reads may be retried. LMS-VAL-001 for paging parameters.

###### 3.2.9.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | Caller's Approved requests overlapping the current month, Submitted count and active Rejected requests (card); Submitted requests of the approvees (waiting count, approval items) |

###### 3.2.9.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – paging parameters | API | LMS-VAL-001 | 400 | Generic validation message |
| BRD §4.2 – Employee asking for approval items | Gateway / API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| FR-CMN-008 – EIMS unavailable | API | LMS-SYS-002 | 503 | Card or tab: "Couldn't load. Retry" with the reference |
| – | API | LMS-SYS-001 | 500 | As above |

###### 3.2.9.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-11: any signed-in role, owner from the token, waiting count from API-EIMS-25; API-LMS-12: Manager and Admin, rows limited to the approvees; the caller's own requests never among them (BR-CMN-08) |
| Sensitive fields | None (D-87) |
| Masking (UI / API response) | No remarks on the card or in the items; remarks only on the fix form (LMS0020) |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage |
| Logging rule | Caller, role and counts |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie, idle timeout. D: menu count on every page – one `size=1` read, gateway rate limit |
| Threat review – TB-2 gateway → LMS | E / I: items outside the team – scope from API-EIMS-25 in the query; Employee refused on approval items (LMS-ACC-002) |
| Threat review – TB-3 LMS → EIMS | S: relayed user token, network policy; EIMS derives approver and approvees from the token (D-138) |
| Threat review – TB-5 LMS → database | I: encrypted storage. No writes |

###### 3.2.9.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Card requested | None (C-05); NOT-LMS-02 and 05 are the to-do items | `process` API-LMS-11; steps `approver-read`, `approvees-read` (Manager, Admin), `composed` | None – read only |
| Approval items requested | None; NOT-LMS-01 and 04 are items appearing and leaving the inbox | `process` API-LMS-12; steps `validated`, `approvees-read`, `listed` (count) | None – read only |

###### 3.2.9.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0090-S01 | Leave this month | Positive | RPT-LMS-01, BR-LMS-08 | Approved leave 28-Nov to 03-Dec; today in November | approvedDays 3; pendingCount as Submitted | API |
| LMS0090-S02 | To-do items | Positive | NOT-LMS-02, 05 | 2 Rejected, 3 Submitted requests | Two REJECTED items and one PENDING item with count 3 and the approver name | API, E2E |
| LMS0090-S03 | Manager waiting count | Positive | RPT-LMS-03 | 4 Submitted requests of reports | waitingCount 4 | API |
| LMS0090-S04 | Admin card | Positive | D-24, D-58 | Top-level employee has 1 Submitted request | Only waitingCount 1; no tile, no to-do items | API |
| LMS0090-S05 | Inbox items order | Positive | SCR-SH-04, D-168 | 3 Submitted requests submitted at different times | Oldest submission first; totalItems 3 | API |
| LMS0090-S06 | Menu count | Positive | FR-CMN-010 | – | `size=1` gives totalItems | API |
| LMS0090-S07 | Manager change | Edge | XF-08, D-104 | Report moved to a new manager | Waiting item appears for the new manager at once | API |
| LMS0090-S08 | EIMS unavailable | Failure | FR-CMN-008 | EIMS down | 503 LMS-SYS-002; only the Leave card or tab shows Retry | API, E2E |
| LMS0090-S09 | Employee asks for items | Negative | BRD §4.2 | Employee session | 403 LMS-ACC-002 | API |
| LMS0090-S10 | Response time | Performance | NFR-01, NFR-02 | Dashboard load | Service p95 ≤ 500 ms at 25 users; page p95 ≤ 2 s with all cards | Performance |

##### 3.2.9.6 Notes, issues & assumptions

1. Note: the Part02 anchor §7.1 INT-07 row for LMS is split into API-LMS-11 and API-LMS-12 at the close-out, as for EIMS (D-138) and AMS (D-155).

## 4. NFR summary & inventories

### 4.1 NFR summary

NFR detail is kept out of each function's design description; functions reference an NFR id, and the authoritative value lives in the BRD (anchor §8; PMS-BRD-M3-LMS §13 adds no module NFR) and PMS-HLD-Part01 §14 and §16.3.

| Seq | NFR id | Category | Requirement | Design approach | Applicable function(s) |
| --- | --- | --- | --- | --- | --- |
| 1 | NFR-01 | Performance | Page p95 ≤ 2 s, service p95 ≤ 500 ms at 25 users | One read per screen or card (D-163, D-165, D-168); remote reads in parallel and batched per request or page – EIMS details and approver once, approvees once, attendance once per window (submit) or per owner span (approval), decider names once per page (D-164 to D-166); "Also away" in one query per page (D-165); load tests (Part01 §14) | LMS0010, LMS0020, LMS0040, LMS0050, LMS0090 |
| 2 | NFR-02 | Availability | 99 % in business hours; one module down does not stop the others | AMS down refuses only submit and the affected approval items (D-164, D-166); EIMS down fails only LMS reads and decisions that need scope or details, and the Leave card on its own (FR-CMN-008, D-168); decider names degrade without failing (D-164, D-165); cancel needs no other service (D-164) | All |
| 3 | NFR-03 | Security | Role and data scope on every request | Owner from the token for own requests (D-163, D-164); approvees from EIMS for every team read and decision, checked under the row lock (D-165, D-166); neutral 404 for every miss; internal APIs only for the named service client (D-167); CSRF token; STRIDE threat review at the boundaries crossed (§2) | All |
| 4 | NFR-04 | Usability and accessibility | Consistent layout, WCAG 2.1 AA, desktop 1366 px | Shared design system and shell conventions (anchor §6.5); BRD and UX messages; field errors at the date fields; per-item bulk results; "Also away" as text and count | LMS0010 to LMS0060, LMS0090 |
| 5 | NFR-05 | Auditability | Who created, changed and approved every record | Audit entry per changed field and status in the same transaction; approver and decision time stored with every decision and recorded as the request's changed_by and changed_at (D-160 pattern) | LMS0020, LMS0030, LMS0050, LMS0060 |
| 6 | NFR-06 | Data integrity | No overlapping leave, no date with both attendance and leave, no lost updates | Version on every command; overlap check with a database backstop (D-164); attendance check at submit and re-check with the date of joining at approval (D-147, D-162, D-166) | LMS0020, LMS0030, LMS0050, LMS0060 |
| 7 | NFR-07 | Scalability | Each module scales on its own | Stateless LMS service; no jobs, no events, no in-memory copies (D-147, D-162) | All |
| 8 | NFR-08 | Maintainability | Technology-neutral, contract per module | OpenAPI contract `lms-v1` with API-LMS-01 to 12; gateway and identity provider named by role | All |
| 9 | NFR-09 | Logging and observability | One flow reference per action across modules | Named activity-log steps per function; flow reference passed to EIMS and AMS and carried from AMS and EIMS on the internal reads | All |

### 4.2 API inventory

Roll-up of the per-function API tables (§3.2.n.5.5); the API id is the key. Base path `/api/lms/v1`.

| API id | API name | Purpose | Method & endpoint | Request (key fields) | Roles | Idempotent | Function |
| --- | --- | --- | --- | --- | --- | --- | --- |
| API-LMS-01 | Get my leave | Own tiles for the current year and one page of own requests | GET /my-leave | status, leaveType, page, size | Employee, Manager | Yes (read) | LMS0010 |
| API-LMS-02 | Get my leave request | Open one own request (fix form) | GET /leave-requests/{id} | – | Employee, Manager | Yes (read) | LMS0020 |
| API-LMS-03 | Submit leave request | Create a new own request in status Submitted | POST /leave-requests | leaveType, fromDate, toDate | Employee, Manager | No (overlap rule) | LMS0020 |
| API-LMS-04 | Resubmit leave request | Resubmit an own Rejected request with the corrected form | POST /leave-requests/{id}/submit | leaveType, fromDate, toDate, version | Employee, Manager | No (version check) | LMS0020 |
| API-LMS-05 | Cancel leave request | Cancel an own Submitted request | POST /leave-requests/{id}/cancel | version | Employee, Manager | No (version check) | LMS0030 |
| API-LMS-06 | Get team leave | Pending (with "Also away") or History of the approvees | GET /team-leave | view, employeeId, leaveType, from, to, page, size, sort | Manager, Admin | Yes (read) | LMS0040 |
| API-LMS-07 | Approve leave requests | Approve up to 100 Submitted requests, one result per item | POST /leave-requests/approve | items[] id, version | Manager, Admin | No (version check per item) | LMS0050 |
| API-LMS-08 | Reject leave request | Reject one Submitted request with remarks | POST /leave-requests/{id}/reject | remarks, version | Manager, Admin | No (version check) | LMS0060 |
| API-LMS-09 | Leave dates in a range (INT-06) | Dates covered by Submitted or Approved leave, one item per date | GET /internal/employees/{employeeId}/leave-dates | from, to (at most 31 days) | AMS service token | Yes (read) | LMS0070 |
| API-LMS-10 | Leave before a date of joining (INT-09) | Count and up to 50 Submitted or Approved requests before the date | GET /internal/employees/{employeeId}/leave-before | date | EIMS service token | Yes (read) | LMS0080 |
| API-LMS-11 | LMS dashboard card (INT-07) | The Leave card of the caller's dashboard | GET /dashboard-card | – | Employee, Manager, Admin | Yes (read) | LMS0090 |
| API-LMS-12 | LMS approval items (INT-07) | Leave items waiting for the caller's decision | GET /approval-items | page, size | Manager, Admin | Yes (read) | LMS0090 |
| API-LMS-13 | Leave waiting for a decision (INT-11) | Count and up to 50 Submitted requests of the given employees | GET /internal/waiting-decisions | employeeIds | EIMS service token | Yes (read) | LMS0080 |

Calls LMS makes: API-EIMS-22, 23, 24, 25 (INT-03, INT-04; relayed user token, and the LMS service token for decider names through API-EIMS-22 and 23, D-164, D-165); API-AMS-12 (INT-06, service token; windows of at most 366 days, D-162). Resilience defaults (timeouts, retries, circuit breaker, idempotency): Part01 §8.5.

### 4.3 Event inventory

None. LMS publishes and consumes no events (PMS-BRD-M3-LMS §11, D-162): approved leave earns no wage, so nothing is handed to SMS (BR-CMN-17).

### 4.4 Scheduled job inventory

None. LMS has no scheduled job (PMS-BRD-M3-LMS §11, D-162).

### 4.5 Error code catalogue

Problem details per anchor §6.3; every VAL and BUS code names the BRD rule it enforces. Within bulk approval (API-LMS-07) the codes appear per item inside a 200 response.

| Error code | HTTP status | Meaning | Message |
| --- | --- | --- | --- |
| LMS-VAL-001 | 400 | Invalid list or query parameters (anchor §6.1; FR-LMS-020 from ≤ to; internal ranges and dates, D-148, D-167) | Generic validation message |
| LMS-VAL-002 | 400 | Required field missing – type, from or to date (VR-LMS-07) | Required-field message |
| LMS-VAL-003 | 400 | Leave type not Casual, Sick or Earned (VR-LMS-05) | Generic validation message |
| LMS-VAL-004 | 400 | To date before from date (VR-LMS-01) | "To date must be on or after From date" |
| LMS-VAL-005 | 400 | From date before the date of joining (VR-LMS-02) | "The from date can't be before your date of joining (<date>)." (D-213) |
| LMS-VAL-006 | 400 | Overlap with own Submitted or Approved leave, also from the database backstop (VR-LMS-03, D-164) | "Overlaps your submitted <type> leave (<range>)" |
| LMS-VAL-007 | 400 | Submitted or Approved attendance on a date; all dates in `errors[]` (VR-LMS-04, BR-CMN-10) | "You already have attendance on <date>" |
| LMS-VAL-008 | 400 | Profile not approved (VR-LMS-06, BR-CMN-09) | "Your profile must be approved before you can apply for leave." (D-213) |
| LMS-VAL-009 | 400 | Invalid bulk request – 1 to 100 unique items with version (anchor §6.1) | Generic validation message |
| LMS-VAL-010 | 400 | Remarks missing or over 500 characters (BR-CMN-03) | "Remarks are required to reject." |
| LMS-VAL-011 | 400 | `employeeIds` missing, over 50 or not unique ids (API-LMS-13, anchor §6.1) | Generic validation message |
| LMS-BUS-001 | 422 | Status no longer allows the action (BR-LMS-04 to 06, BR-CMN-04, BR-CMN-05) | Action not possible in the current status; refresh |
| LMS-BUS-002 | 422 / item | Attendance on a date found at approval (BR-CMN-10, D-147) | "Attendance on <date> – reject this request instead." |
| LMS-BUS-003 | 422 / item | From date before the current date of joining found at approval (VR-LMS-02, D-162) | "From date is before the employee's date of joining – reject this request instead." |
| LMS-BUS-004 | 422 (/ item) | Request cancelled by the employee meanwhile (FR-LMS-025, D-166) | "This request was cancelled by the employee." |
| LMS-CON-001 | 409 (/ item) | Changed by someone else (FR-CMN-014, FR-LMS-005) | "This item was changed by someone else. Refresh to see the latest." |
| LMS-ACC-001 | 404 (/ item) | Record not found or outside the data scope (FR-UM-015, neutral) | "You don't have access to this page." |
| LMS-ACC-002 | 403 | Route not allowed for the role, or internal API called by another client | "You don't have access to this page." / not allowed |
| LMS-SYS-001 | 500 | Unexpected error | Generic message with "Reference: <flow reference>" |
| LMS-SYS-002 | 503 | EIMS unavailable | Retry message with the reference ("Leave request could not be submitted. Please try again." on submit) |
| LMS-SYS-003 | 503 (/ item) | AMS unavailable – attendance check not possible, never skipped | "Attendance data unavailable – your request was not submitted. Try again later." (submit, FR-LMS-031) / "Couldn't check attendance – please try again." with the reference |

## 5. Appendix

### 5.1 Future scope (not designed in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Leave types | PMS-BRD-M3-LMS §17.1, anchor §13.1 | Half-day leave |
| Entitlement | PMS-BRD-M3-LMS §17.1 | Leave balances, accruals and entitlement checks |
| Changes | PMS-BRD-M3-LMS §3.2, D-84 | Cancelling approved leave |
| Calendar | PMS-BRD-M3-LMS §17.1 | Holiday calendar and weekend rules |
| Caching | OI-P03-03, D-147 | In-memory copies of EIMS data only if load tests miss NFR-01 (new decision) |
| Notifications | C-05, D-57 | Email notifications (NM, Phase 2); in-app items only in the POC |

### 5.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-P02M3-01 | Message wording missing in the BRD and UX for VR-LMS-02 "from date before the date of joining" (LMS-VAL-005) and VR-LMS-06 "profile not approved" at submit (LMS-VAL-008) | HR Manager / product owner – PMS-HLD-Open-Items-Note §1, option A, decided 9 Dec 2026 | Closed (D-213): texts approved as written, in §4.5 |

### 5.3 Items brought forward

Not in the template; records how this document settled the items handed over by the prompt of this document (as in the EIMS and AMS documents).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) LMS0070 – INT-06 as one internal leave-dates read | PMS-HLD-Part02-M2-AMS §5.3; D-148 | Settled (D-167): [API-LMS-09 : GET /api/lms/v1/internal/employees/{employeeId}/leave-dates], AMS service token, one Employee Id, at most 31 days, one item per date with leave type and status of Submitted or Approved leave. Part02 anchor §7.1 row updated at the close-out |
| (b) LMS0020 submit check and LMS0050 approval re-check of attendance through AMS0110 | PMS-HLD-Part02-M2-AMS §5.3; D-147, D-151, D-154 | Settled (D-164, D-166): submit reads API-AMS-12 before the transaction; approval reads it once per owner span, all owners in parallel (as AMS0060); never skipped – AMS down refuses the submit (LMS-SYS-003) or fails that owner's items |
| (c) API-AMS-12 limit of 366 days against requests of any length | Prompt; FR-LMS-011, VR-LMS-02, D-154 | Settled (D-162): LMS splits a longer range into consecutive windows of at most 366 days, called in parallel; no change to AMS or the BRD |
| (d) LMS0080 – INT-09 for EIMS0040, Rejected requests | Prompt; D-71, D-154 | Settled (D-162, D-167), amended by D-225: only Submitted and Approved requests count (Cancelled and Rejected do not, BR-LMS-11); [API-LMS-10 : GET /api/lms/v1/internal/employees/{employeeId}/leave-before], count and up to 50 requests, shaped like API-AMS-13 |
| XF-07 LMS side – backdated leave during a date-of-joining change | Part02 anchor §5.7 | Settled (D-162, D-166): LMS0050 re-checks the from date against the current date of joining at approval (LMS-BUS-003) |
| Events and scheduled jobs | Prompt; BRD §11 | Confirmed none (D-162) |
| Requirements handed to other documents | This document | PMS-HLD-Part03-M3-LMS-Datamodel: database backstop – no two active Submitted or Approved requests of one employee with overlapping date ranges (D-164); Request Date (IST date of the first submission) and Submitted Date on every submission (BR-LMS-07); decision fields cleared on resubmit and allowed only on Approved and Rejected requests; is_active always true in the POC (D-85); audit list as §3.1.4 with approver and decision time as changed_by and changed_at (D-160 pattern); indexes for the per-employee and date-range reads (LMS0010, LMS0040, LMS0070, LMS0080, LMS0090). PMS-HLD-Part02-M2-AMS: none – its references to LMS0070 stay valid; the API id API-LMS-09 is recorded in the Part02 anchor §7.1 (the AMS text was aligned at the set consistency check, D-195) |

