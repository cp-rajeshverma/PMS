---
smd:
  code: PMS-HLD-Part02-M3-LMS-Functional
  type: HLD
  stage: 3
  step: null
  module: LMS
  author: Rajesh Verma
  reviewers: [Enterprise architect, Architect, Dev lead]
  version: 1.0
  status: Draft
  planned: null
  completed: null
  depends_on: []
  origin: sia
  run: RUN-001
---

<!-- sia-chunk F-A rev 0.1 -->
# Payroll Management System – HLD Part02-M3: Leave Management System (LMS) Functional Design

Document ID: PMS-HLD-Part02-M3-LMS-Functional-v1.0
Module: Leave Management System (LMS)
Project: Payroll Management System (PMS) – Pilot / Phase 1
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 18-Dec-2026 | Rajesh Verma | Design based on the module BRD draft revision 0.8; review chunk F-A: §1–§2 and §3.1 |
| 1.0 | 0.2 | 18-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2 and §3.2.1 (LMS0010) added; F-A text unchanged; design open items OI-D10 to OI-D15 raised and closed after review (decisions in §3.2.1.6) |
| 1.0 | 0.3 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.5 (LMS0050) added |
| 1.0 | 0.4 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.2 (LMS0020) added |
| 1.0 | 0.5 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.3 (LMS0030) added |
| 1.0 | 0.6 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.4 (LMS0040) added |
| 1.0 | 0.7 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.6 (LMS0060) added |
| 1.0 | 0.8 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.7 (LMS0070) added |
| 1.0 | 0.9 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.8 (LMS0080) added |
| 1.0 | 0.10 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.9 (LMS0090) added |
| 1.0 | 0.11 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.10 (LMS0100) added |
| 1.0 | 0.12 | 19-Dec-2026 | Rajesh Verma | Review chunk F-B: §3.2.11 (LMS0110) added |
| 1.0 | 0.13 | 19-Dec-2026 | Rajesh Verma | Review chunk F-C: §4–§5 |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | | | |
| Business analyst | | | |
| Dev lead | | | |

## 2. Introduction: Function design

This document describes the high-level solution approach for each system function of the Leave Management System (LMS) module: APIs, database, orchestration and scenarios. Architecture-wide decisions (stack, resilience defaults, logging, security) are in Part01; cross-module flows and common design conventions (API, events, errors) are in the Part02 anchor. Neither is repeated here.

### 2.1 Reference documents

**Requirement documents**

| # | Document | Version |
| --- | --- | --- |
| 1 | PMS-BRD (anchor) | v1.6 (reference only) |
| 1a | PMS-BRD-M3-LMS (module BRD draft) | v1.0, revision 0.8 (draft) |
| 1b | PMS-BRD-M5-SUP | Not used for this draft |
| 2 | UX Journey Index and UX Summaries (LMS) | v0.3 (draft) |
| 3 | Decision log / ADRs | ADR-001 to ADR-006 (Part01a §5); the decision log is not used for this draft |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design (v1.4) | Overall architecture and design |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions (v1.4) | Principles and patterns catalogue; ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor, v1.4) | Module index, cross-module flows, common design conventions, roll-up inventories |
| 4 | PMS-HLD-Part02-M1-EIMS-Functional, PMS-HLD-Part02-M2-AMS-Functional, PMS-HLD-Part02-M4-SMS-Functional | Solution approach of the other functional modules; the EIMS and AMS services are the ones LMS calls |
| 5 | PMS-HLD-Part02-M5-SUP-Functional | Solution approach for supporting modules |
| 6 | PMS-HLD-Part03-Datamodel (anchor, v1.4) and PMS-HLD-Part03-M3-LMS-Datamodel | Data model |
| 7 | API / event contracts (`contracts/`) | OpenAPI and event schemas |

## 3. Module: Leave Management System (LMS)

### 3.1 Preread

#### 3.1.1 Overview

The LMS module lets an employee request Casual, Sick or Earned leave in full calendar days, follow the request and the leave history, cancel a waiting request, and edit and resubmit a rejected one. The approver – the employee's manager, or the HR Admin for the top-level employee who has no manager – reviews waiting requests next to the overlapping absences of the team, approves one or several requests together, rejects one request at a time with remarks, and (Manager) reviews the decision history. The dashboard shows the leave widgets. Leave balances are not tracked, there is no draft state, and approved leave has no effect on wages (BRD §3.2, CON-LMS-01).

| Item | Detail |
| --- | --- |
| Users | Employee (PER-01): SCR-LMS-01, SCR-LMS-02, SCR-LMS-05. Manager (PER-02): SCR-LMS-03, SCR-LMS-04, SCR-LMS-05. HR Admin (PER-03): SCR-LMS-03, SCR-LMS-05 (BRD §4.2) |
| Owns – data | The leave request (LEAVE_REQUEST, BRD §9.1) and the audit table AUDIT_ENTRY in the LMS database (Part03 anchor §2.5) |
| Owns – APIs | Under `/api/lms/v1` (Part02 anchor §6.1); API ids API-LMS-nn are assigned function by function from chunk F-B |
| Owns – events | Five leave-request events, one per status transition that notifies a person (§3.1.4) |
| Owns – triggered processes | JOB-LMS-01 attendance overlap check (LMS → AMS, on submit and resubmit); JOB-LMS-02 manager reassignment sync (EIMS → LMS) (BRD §11). Neither is scheduled |
| Depends on | EIMS: profile approval status, date of joining, active / inactive status and manager assignment (DEP-LMS-01), read through EIMS APIs when needed and not copied (Part03 anchor §2.2). AMS: submitted and approved attendance dates for the overlap check (DEP-LMS-02) |
| Used by | The shell, which composes the LMS dashboard card, to-do items and approvals-inbox items (Part02 anchor §5.5, §6.5). The notification capability for the five in-app leave notices NOT-LMS-01 to NOT-LMS-05 (open item OI-D01) |
| Not in this design | Leave balances and entitlement checks, drafts, an employee reason field, passing leave to salary (BRD §3.2, §17.1) |

Volumes (copied from BRD §13):

| Volume type | Year 1 | Growth % per year | Peak |
| --- | --- | --- | --- |
| Registered users (VOL-01) | 100 | 15% | |
| Concurrent users (VOL-02) | 50 | 15% | |
| Customer base served (VOL-03) | | 15% | |
| Products / services count (VOL-04) | | 15% | |
| Transactions per day (VOL-05) | 1000 | 15% | |
| Transactions per week (VOL-06) | 10000 | 15% | |
| Transactions per month (VOL-07) | 30000 | 15% | |

The volumes are used as given. The BRD draft also states about 25 concurrent users for NFR-LMS-01; the two figures are brought to the owner as open item OI-D04.

#### 3.1.2 Module process flow

```mermaid
flowchart TD
  EMP["Employee"] -->|"opens My Leave"| L10["LMS0010 View leave summary and history"]
  EMP -->|"Submit"| L30["LMS0030 Submit leave request"]
  L30 --> L100["LMS0100 Check attendance overlap (AMS)"]
  L100 -->|"passed"| WAIT(["WAITING"])
  L100 -->|"clash or check failed: refused"| EMP
  WAIT -->|"Cancel"| L20["LMS0020 Cancel waiting request"]
  L20 --> CANC(["CANCELLED"])
  WAIT --> L50["LMS0050 View waiting requests with team overlap"]
  L50 -->|"Approve one or several"| L60["LMS0060 Approve leave requests"]
  L50 -->|"Reject one with remarks"| L70["LMS0070 Reject leave request"]
  L60 --> APPR(["APPROVED, locked"])
  L70 --> REJ(["REJECTED"])
  REJ -->|"Edit and resubmit"| L40["LMS0040 Edit and resubmit"]
  L40 --> L100
  EIMS["EIMS: manager changed"] -->|"JOB-LMS-02"| L110["LMS0110 Move waiting leave to the new approver"]
  L110 --> WAIT
  MGR["Manager"] -->|"history"| L80["LMS0080 View decision history"]
  ALL["Employee, Manager, HR Admin"] -->|"dashboard"| L90["LMS0090 Provide dashboard data"]
```

**Text version of the diagram**

| Step | From | To | Function | Note |
| --- | --- | --- | --- | --- |
| 1 | Employee | WAITING | LMS0030 (calls LMS0100) | Submit; refused when a rule fails or the attendance check cannot be completed (BR-LMS-004, BR-LMS-006) |
| 2 | WAITING | CANCELLED | LMS0020 | Employee cancels before a decision (BR-LMS-011) |
| 3 | WAITING | APPROVED | LMS0060 | One or several requests; locked (BR-LMS-017) |
| 4 | WAITING | REJECTED | LMS0070 | One request, remarks required (BR-LMS-018) |
| 5 | REJECTED | WAITING | LMS0040 (calls LMS0100) | Edit and resubmit, same checks (BR-LMS-007) |
| 6 | WAITING | WAITING (new approver) | LMS0110 | Manager changed in EIMS (BR-LMS-020) |
| 7 | – | – | LMS0010, LMS0050, LMS0080, LMS0090 | Read-only views: own list, approver list, decision history, dashboard |

Flows that span modules (the attendance and leave date check, the manager change) are designed once in the Part02 anchor §5 and only referenced here.

#### 3.1.3 High-level ER diagram

```mermaid
erDiagram
  LEAVE_REQUEST ||..o{ AUDIT_ENTRY : "history by record id"
  EMPLOYEE ||..o{ LEAVE_REQUEST : "owner and approver by Employee Id, read by API"
  ATTENDANCE }o..o{ LEAVE_REQUEST : "date overlap check by API, no stored link"
```

LEAVE_REQUEST and AUDIT_ENTRY are in the LMS database. EMPLOYEE (EIMS) and ATTENDANCE (AMS) are owned by other services and are shown only to mark what LMS reads; there are no foreign keys across services (Part03 anchor §2.3). The full definition is in PMS-HLD-Part03-M3-LMS-Datamodel.

#### 3.1.4 Status lifecycle

Business statuses and transitions are defined in the module BRD (PMS-BRD-M3-LMS) §6.1. This section records only the technical handling: where status is stored, how transitions are enforced, events emitted per transition.

Technical handling common to all transitions:

1. Status is stored in the `status` column of LEAVE_REQUEST as the upper-case code of the BRD: `WAITING`, `APPROVED`, `REJECTED`, `CANCELLED`, with a check constraint (Part03 anchor §2.3). "New" is not stored: a request exists only from submission, so there is no draft (BRD §6.1).
2. The UX action "Edit & resubmit" shows Rejected → Editing (UX summary SCR-LMS-01); the BRD has no such status. The design stores none: the request stays `REJECTED` until the resubmit succeeds (BR-LMS-006). See open item OI-D05.
3. A transition is applied only if the stored status is the expected one and the record version sent with the command is the current one; otherwise the service refuses it (status rule: `LMS-BUS-…`; version mismatch: `LMS-CON-001` with the refresh message, Part02 anchor §6.1, §6.3). Codes are catalogued in chunk F-C.
4. In a group approval each request is handled on its own, so valid requests succeed and failed ones return their own error (BR-LMS-017).
5. The approver is resolved from the employee's current manager when a request is listed or decided, with the HR Admin for the top-level employee; no one decides their own request (BR-LMS-013).

| Transition | Enforced in | Event emitted | Audit / activity entry |
| --- | --- | --- | --- |
| New → WAITING (Submit) | LMS0030: profile approved, start date not before the date of joining, no overlap with waiting or approved leave, attendance check passed (LMS0100) | `lms.leave-request.submitted` (NOT-LMS-01) | Audit: creation with initial values, status `WAITING`; activity log entry of the function |
| WAITING → APPROVED (Approve, single or group) | LMS0060: request still `WAITING`, approver allowed, record locked after approval | `lms.leave-request.approved` (NOT-LMS-04) | Audit: status `WAITING` → `APPROVED`, decided by, decided at; activity log entry per request |
| WAITING → REJECTED (Reject, single) | LMS0070: request still `WAITING`, approver allowed, remarks present and within 500 characters | `lms.leave-request.rejected` (NOT-LMS-05) | Audit: status `WAITING` → `REJECTED` with the remarks; activity log entry |
| WAITING → CANCELLED (Cancel) | LMS0020: request still `WAITING` (a decision taken just before blocks the cancel and asks for a refresh) | `lms.leave-request.cancelled` (NOT-LMS-03) | Audit: status `WAITING` → `CANCELLED`; activity log entry |
| REJECTED → WAITING (Edit and resubmit) | LMS0040: same checks as submit including LMS0100; request date kept, new submission date recorded | `lms.leave-request.resubmitted` (NOT-LMS-02) | Audit: changed fields and status `REJECTED` → `WAITING`; activity log entry |

Event names follow the Part02 anchor §6.2 pattern `<module>.<entity>.<past-tense-verb>`. The events carry the notification trigger only; who consumes them is open item OI-D01. Audit entries are written in the same local transaction as the change and carry the API id as the process (Part02 anchor §6.4); API ids are given with each function from chunk F-B. The reassignment by LMS0110 changes who decides a waiting request but not its status, so it has no transition row.

#### 3.1.5 System function index

| Function id | System function | Type (screen / API / backend job) | UX screen | Delivery phase | Design status |
| --- | --- | --- | --- | --- | --- |
| LMS0010 | View leave summary and request history | Screen | SCR-LMS-01 | POC | Draft |
| LMS0020 | Cancel a waiting leave request | Screen | SCR-LMS-01 | POC | Draft |
| LMS0030 | Submit a leave request | Screen | SCR-LMS-02 | POC | Draft |
| LMS0040 | Edit and resubmit a rejected leave request | Screen | SCR-LMS-02 (opened from SCR-LMS-01) | POC | Draft |
| LMS0050 | View waiting leave requests with team overlap | Screen | SCR-LMS-03 | POC | Draft |
| LMS0060 | Approve leave requests (single or group) | Screen | SCR-LMS-03 | POC | Draft |
| LMS0070 | Reject a leave request | Screen | SCR-LMS-03 | POC | Draft |
| LMS0080 | View leave decision history | Screen | SCR-LMS-04 | POC | Draft |
| LMS0090 | Provide leave dashboard data | Screen (dashboard card) | SCR-LMS-05 | POC | Draft |
| LMS0100 | Check attendance overlap (JOB-LMS-01) | Backend job (outbound call to AMS) | – | POC | Draft |
| LMS0110 | Move waiting leave to the new approver on manager change (JOB-LMS-02) | Backend job (triggered by EIMS) | – | POC | Draft |

One function is one user action on a screen or one system process. The in-app notices NOT-LMS-01 to NOT-LMS-05 are raised inside LMS0020, LMS0030, LMS0040, LMS0060 and LMS0070 and are not functions of their own. Every BRD functional requirement FR-LMS-001 to FR-LMS-034, rule BR-LMS-001 to BR-LMS-022 and the module NFRs are given a function in §3.2 (traceability per function) and §4.1.
<!-- /sia-chunk F-A -->

<!-- sia-chunk F-B rev 0.12 -->
### 3.2 Leave Management System (LMS) system functions

Function chapters follow the system function index (§3.1.5). This chunk (review chunk F-B, revision 0.2) holds the first function, LMS0010. The other functions are added in later revisions in the order of the index. API ids API-LMS-nn are assigned in the order the functions are designed, so API-LMS-01 and API-LMS-02 belong to LMS0010. Business statuses, rules and messages are in the module BRD and the UX summaries and are referenced here by id, not repeated.

#### 3.2.1 LMS0010 – View leave summary and request history (Module: LMS, Draft)

##### 3.2.1.1 Purpose, trigger and conditions

LMS0010 lets an employee see, on one page, the approved leave days of the current year per leave type, the number of waiting requests with the approver's name, the note that balances are not tracked, and the list of all their own leave requests with status and decision details, filtered by status and leave type.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The Employee opens My Leave (UJ-LMS-01); the page is loaded again after LMS0020, LMS0030 or LMS0040 completes, or when the Employee changes a filter or the page |
| Pre-conditions | The user is signed in with the Employee role. No profile approval is needed to view the page (the BRD asks for it only to request leave, BR-LMS-005) |
| Post-conditions | None. The function only reads: no status changes, no event, no audit entry |

##### 3.2.1.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-01):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | Read-write on SCR-LMS-01; this function only reads, the changes are LMS0020, LMS0030 and LMS0040 | Own leave requests only |
| Manager (PER-02) | None | Not applicable (OI-D15 closed, §3.2.1.6) |
| HR Admin (PER-03) | None | Not applicable (OI-D15 closed, §3.2.1.6) |

##### 3.2.1.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-001, FR-LMS-002, FR-LMS-003, FR-LMS-004, FR-LMS-005, FR-LMS-006, FR-LMS-009, FR-LMS-012 |
| BRD business / validation rules | BR-LMS-008, BR-LMS-009, BR-LMS-010, BR-LMS-012, BR-LMS-022 (BR-LMS-001 for the leave type values; BRD §6.1 for the status values) |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD widgets, dependencies | WDG-LMS-01, WDG-LMS-02, DEP-LMS-01 |
| UX | UJ-LMS-01, SCR-LMS-01 |
| Requirement pack | T-0001 (Chrome and Edge, 1366 px) |
| Decisions | D-147 (no copy of employee data, Part03 anchor §2.2), ADR-001 (shell and module packages), ADR-004 (gateway session); the decision log itself is not used for this draft |
| Related functions – depends on | EIMS employee details and approver (INT-03, INT-04; EIMS0170 and EIMS0180 in Part02 anchor §5.8) |
| Related functions – used by | LMS0020 and LMS0040 start from the rows of this list and reload it after the change; LMS0030 is opened from this page (Apply for leave) |

The row actions Cancel and Edit & resubmit belong to LMS0020 (FR-LMS-007, FR-LMS-008, FR-LMS-010, FR-LMS-011, BR-LMS-011) and LMS0040 (FR-LMS-019, BR-LMS-007). LMS0010 only supplies the status and the record version they depend on.

##### 3.2.1.4 Navigation & prototype reference

**Navigation:** Menu item for My Leave (SCR-LMS-01), registered by the LMS package under `/lms` (Part02 anchor §6.5). The UX index gives "Menu or link" and no menu label. Exits: Apply for leave and Edit & resubmit open SCR-LMS-02; Cancel stays on the page (UX summary SCR-LMS-01 §3, §5).

**Prototype:** not yet produced (UX Journey Index, screen catalogue; open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-01. Its description (§2), screen states (§7) and accessibility (§8) are still "to be completed in review" (OI-D14 closed, folded into OI-D06).

##### 3.2.1.5 Solution approach

###### 3.2.1.5.1 Design description

The View leave summary and request history function lets the Employee work with the following sections of My Leave:

1. Leave summary – approved days of the current year per leave type, waiting count and approver
2. Balance note
3. Filters
4. Request list

**Leave summary**

1. Shows the approved days of the current calendar year for Casual, Sick and Earned leave, counting each approved day in the year in which it falls (FR-LMS-004, BR-LMS-010, WDG-LMS-01), and the number of waiting requests with the approver's name (FR-LMS-005, WDG-LMS-02).
2. Data is fetched via API: [API-LMS-02 : GET /api/lms/v1/leave-summary (Purpose : Approved days of the year per leave type, waiting count and approver name of the signed-in employee)]
3. DB entity: [LEAVE_REQUEST]; the approver is read from EIMS (INT-04) and the name from EIMS (INT-03), never stored in LMS.
4. The summary does not depend on the filters or the page of the list.

**Balance note**

1. A fixed text on the page stating that leave balances are not tracked and that days are calendar days (FR-LMS-006, BR-LMS-009). No API call. The exact wording is not given in the BRD or the UX summary (OI-D14 closed, folded into OI-D06).

**Filters**

1. Two selections: status (Waiting, Approved, Rejected, Cancelled) and leave type (Casual, Sick, Earned) (FR-LMS-002). Without a selection every request is listed. Changing a filter loads the list again from page 1.
2. Applied by the list API as query parameters (below). Both can be combined.

**Request list**

1. Lists the employee's own requests, newest first, with dates, leave type, number of days, request date, status and the manager's remarks (FR-LMS-001). For a decided request the decider's name and the decision date are returned too; the page shows them for rejected requests, as "Rejected by" and "Rejected date" (FR-LMS-009, UX summary §4).
2. Cancelled rows are shown dimmed; every status is shown as text in a badge, so status never depends on colour or dimming alone (FR-LMS-003, BR-LMS-008, BR-LMS-022, NFR-LMS-03).
3. Rejected and cancelled requests stay in the list permanently; there is no delete (FR-LMS-012, BR-LMS-012).
4. Data is fetched via API: [API-LMS-01 : GET /api/lms/v1/leave-requests (Purpose : One page of the signed-in employee's leave requests, newest first, optionally filtered by status and leave type)]
5. DB entity: [LEAVE_REQUEST]; decider names are read from EIMS (INT-03).

###### 3.2.1.5.2 Design notes

1. **Two read APIs, called together.** The summary ignores filters and paging, the list follows them, so they are separate calls that the page starts at the same time. If one fails, the other part of the page still shows and the failed part shows the error panel with Retry and the flow reference (Part02 anchor §6.5).
2. **Scope from the session.** The employee is taken from the signed-in user's token (Employee Id), never from a request parameter, so no call can ask for another employee's requests. There is no record id in these two calls, so the neutral 404 of the anchor does not arise; a role that may not use the route gets 403.
3. **Summary is computed when read.** For every approved request of the employee, the days that fall inside the current calendar year (IST date at the time of the call) are counted, per leave type; a request across New Year counts each day in its own year (BR-LMS-010, BR-LMS-002). The count is inclusive of the first and last day. Nothing is stored for the summary. All approved days that fall in the year are counted, including days later in the year (OI-D11 closed).
4. **Names are read, not copied (D-147).** LMS stores only the identifier of the decider (with the decision, Part03 anchor §2.4); the approver of waiting requests is not stored at all and is resolved from the current manager (Part02 anchor §5.8, BR-LMS-013). The summary resolves the approver once for the employee (INT-04) and only when the waiting count is above 0. The list resolves the name of each distinct decider on the page (INT-03). After a manager change in EIMS the summary shows the new approver at once (BR-LMS-020). Whether EIMS can return several names in one call is not given in the inputs; the design uses one call per distinct decider (OI-D10 closed).
5. **No fallback when EIMS cannot be reached.** The call fails with 503 and the flow reference rather than showing a missing or an old name (Part02 anchor §5.8, Part01 §8.5). Reads of EIMS are retried up to 2 times (Part02 anchor §6.1). When the summary has no waiting request, or the page of the list has no decided request, EIMS is not called, so those pages work while EIMS is down.
6. **Paging and order.** Lists are paged on the server (Part02 anchor §6.1: `page` from 1, `size` default 25, maximum 100); the response is `{ items, page, size, totalItems }`. Order is creation time, newest first, with the record id as final tie-break so pages never overlap. This is the request date (BR-LMS-008) with the time of day added to separate requests of the same day. The BRD speaks of "all" requests; paging is a design addition, confirmed (OI-D12 closed).
7. **Record version.** Every returned request carries its `version` (Part02 anchor §6.1), which LMS0020 and LMS0040 send back with their commands.
8. **Stored or derived attributes.** The API returns the BRD attributes type, startDate, endDate, days, requestDate, status, managerRemarks, decidedBy and decidedAt. Which of `days` and `requestDate` are columns and which are derived is decided in the data model (open item OI-D08, not decided here); LMS0010 works with either. The formatted date range and the employee and approver names are not stored attributes of the request (D-147).
9. **Non-functional approach.** One summary query and one page query per load, plus EIMS lookups only when needed, keep the work of a call bounded (NFR-LMS-01). The BRD gives no response-time target for the leave pages and this design writes none (BRD open item OI-04 and design open item OI-D03, both still open; OI-D13 closed: the target decided under OI-D03 applies to this page, EIMS lookups included). The sizing figures are those of §3.1.1 (open item OI-D04). The page is available when LMS is; for the names it also needs EIMS during the hours of NFR-LMS-02 (8 am to 8 pm daily). The browser baseline is T-0001.

###### 3.2.1.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee
  participant F as LMS frontend
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  participant E as EIMS
  U->>F: Open My Leave
  par Summary
    F->>G: GET leave-summary
    G->>L: Request with user token relayed
    L->>D: Approved days of the year per type, waiting count
    opt Waiting count above 0
      L->>E: Approver (INT-04), approver name (INT-03)
    end
    L-->>F: Summary
  and List
    F->>G: GET leave-requests (status, type, page, size)
    G->>L: Request with user token relayed
    L->>D: Own requests, newest first, one page
    opt Page has decided requests
      L->>E: Name of each decider (INT-03)
    end
    L-->>F: Page of requests
  end
  F-->>U: Summary, note, filters and list
  alt EIMS cannot be reached
    L-->>F: 503 LMS-SYS-001 with flow reference
    F-->>U: Error panel with Retry for that part
  end
```

Cross-service steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Approver of the employee (INT-04), only when waiting count is above 0 | Read only |
| 2 | Sync call, user token relayed | LMS → EIMS | Employee details for the name of the approver and of each decider (INT-03) | Read only |

No transaction spans the two services; nothing is written.

###### 3.2.1.5.4 Frontend

1. Components from the shared design system (Part02 anchor §6.5): cards for the summary, a table with a toolbar for the filters, a status badge with text, an alert or text block for the balance note, the empty state, loading indicator and error panel with Retry and "Reference: <flow reference>".
2. State: the page keeps no copy across pages. It loads both APIs on opening and after every command of LMS0020, LMS0030 and LMS0040, and when a filter or the page changes. The filter values are the codes the API accepts; the labels are those of the UX summary.
3. Row actions follow the status only: Cancel for `WAITING`, Edit & resubmit for `REJECTED`, none for `APPROVED` and `CANCELLED` (FR-LMS-010, FR-LMS-011; behaviour in LMS0020 and LMS0040). The Apply for leave action is always available.
4. The page is designed for 1366 px wide screens in current Chrome and Edge (T-0001, NFR-04 of the anchor).
5. Screen texts for the empty list, the loading and error states and the balance note are not in the UX summary yet; the design uses the general states of the anchor §6.5 until they are (OI-D14 closed, folded into OI-D06).

###### 3.2.1.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-01 | List own leave requests | GET /api/lms/v1/leave-requests | One page of the caller's leave requests, newest first | `status` (WAITING, APPROVED, REJECTED, CANCELLED), `type` (CASUAL, SICK, EARNED), `page`, `size` – all optional | `items[]`: `id`, `type`, `startDate`, `endDate`, `days`, `requestDate`, `status`, `managerRemarks`, `decidedBy` (name), `decidedAt`, `version`; `page`, `size`, `totalItems` | Employee |
| API-LMS-02 | Get own leave summary | GET /api/lms/v1/leave-summary | Approved days of the current year per leave type, waiting count, approver name | None | `year`, `approvedDays` (`CASUAL`, `SICK`, `EARNED`), `waitingCount`, `approverName` (empty when `waitingCount` is 0) | Employee |

Server-side steps and rules:

1. Both calls are synchronous reads through the gateway; a single database read per call plus the EIMS lookups described above; no transaction beyond the read, no idempotency key (reads may be retried, Part02 anchor §6.1).
2. Validation of the query values, then the role check, then the scope (the caller's Employee Id) is applied inside the database query, not after it.
3. No event is published and no job runs. The only outgoing calls are INT-03 and INT-04 to EIMS.
4. Steps named in the activity log: `validated`, `scope-applied`, `queried`, `approver-resolved` (summary), `names-resolved` (list), `returned`; a refused request is logged as `refused` with the reason (Part02 anchor §6.4).

###### 3.2.1.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | Own requests by employee, optional status and type; counts and day totals for the summary; the decision columns (decider id, decision time, remarks) for decided requests. Column names are defined only in PMS-HLD-Part03-M3-LMS-Datamodel |
| AUDIT_ENTRY | – | Not touched: reads are not audited (Part02 anchor §6.4) |

The employee's requests are found by the employee reference of the request, which the data model indexes (Part03 anchor §2.3, referencing columns are indexed).

###### 3.2.1.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-LMS-001 (leave type values), BRD §6.1 (status values) | UI (dropdown values), API | LMS-VAL-001 | 400 | No BRD or UX message exists. The dropdowns cannot produce a wrong value, so only a changed request reaches it; the problem details title carries a neutral text (OI-D14 closed, folded into OI-D06) |
| None in the BRD; paging convention of Part02 anchor §6.1 | API | LMS-VAL-002 | 400 | As above, for `page` or `size` outside the allowed range |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| BR-LMS-013 (own scope) | API, DB | LMS-ACC-001 | 404 | Not reachable by these two calls (no record id); reserved for the calls with an id in later functions |
| DEP-LMS-01 | API | LMS-SYS-001 | 503 | Generic message plus "Reference: <flow reference>"; EIMS could not be reached for the approver or a name |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: <flow reference>"; unexpected error |

The error codes follow the scheme of Part02 anchor §6.3 and are allocated in the order of first use; the full catalogue is given in chunk F-C. The ranges named in the anchor come from the earlier design and are brought to the owner as open item OI-D02.

###### 3.2.1.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-01 and API-LMS-02: Employee role; data scope is the signed-in user's own Employee Id, taken from the token and applied in the query (Part01 §9.7); no reporting-line claim is used |
| Sensitive fields | None in the leave request (BRD §9.1: all attributes not sensitive). The remarks are free text and shown only to the employee they belong to |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1; no field-level encryption, since there are no sensitive fields |
| Logging rule | The activity log holds ids, status, counts and the result; remarks and names are not written to it (Part02 anchor §6.3 `detail` rule; masking as Part01 §10.8) |

###### 3.2.1.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Open or reload My Leave (API-LMS-01, API-LMS-02) | None | One record per call with the steps of §3.2.1.5.5 and the duration | None (read only) |

###### 3.2.1.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0010-S01 | Open My Leave with several requests | positive | FR-LMS-001, BR-LMS-008 | Employee has requests created on different days and the same day | Own requests listed newest first with dates, type, days, request date, status and remarks; same-day requests in creation order, newest first | API, E2E |
| LMS0010-S02 | Filter by status | positive | FR-LMS-002 | Requests in all four statuses | Only the requests of the chosen status are listed, from page 1 | API, E2E |
| LMS0010-S03 | Filter by leave type and status together | positive | FR-LMS-002 | Requests of several types and statuses | Only requests matching both are listed | API |
| LMS0010-S04 | Cancelled request shown | positive | FR-LMS-003, BR-LMS-022, NFR-LMS-03 | A cancelled request exists | Row is dimmed and the badge text says Cancelled | E2E |
| LMS0010-S05 | Yearly summary per type | positive | FR-LMS-004, BR-LMS-010 | Approved requests of all three types in this year | Days per type for the current year; waiting and rejected requests not counted | API |
| LMS0010-S06 | Approved request across New Year | edge | BR-LMS-010, BR-LMS-002 | Approved request from 30 Dec to 3 Jan, viewed in the first year | Only the days falling in the current year are counted, both endpoints included | unit, API |
| LMS0010-S07 | Waiting count and approver | positive | FR-LMS-005 | Two waiting requests; manager known in EIMS | Count 2 and the manager's name | API, E2E |
| LMS0010-S08 | Manager changed in EIMS | edge | BR-LMS-020, D-147 | Waiting request; Admin has assigned a new manager | Next load shows the name of the new manager, no change needed in LMS | API |
| LMS0010-S09 | Top-level employee | edge | BR-LMS-013 | Employee has no manager | Approver name returned is the one EIMS gives for the HR Admin (for an Admin, the name as EIMS returns it; OI-D10 closed) | API |
| LMS0010-S10 | Rejected request details | positive | FR-LMS-009 | A rejected request | Decider name, decision date and remarks shown on the row | API, E2E |
| LMS0010-S11 | Rejected and cancelled stay | positive | FR-LMS-012, BR-LMS-012 | Rejected and cancelled requests exist | They remain in the list on every load; no delete is offered | API, E2E |
| LMS0010-S12 | Balance note shown | positive | FR-LMS-006, BR-LMS-009 | Any load | The note about balances and calendar days is visible | E2E |
| LMS0010-S13 | No requests | edge | FR-LMS-001 | Employee has never requested leave | Empty list and zero summary; no EIMS call; text per the UX summary once completed (OI-D14 closed, folded into OI-D06) | API, E2E |
| LMS0010-S14 | Invalid filter or paging value | negative | BR-LMS-001 | Request with status `DRAFT`, or `size` above the maximum | 400 with LMS-VAL-001 or LMS-VAL-002 | API |
| LMS0010-S15 | Role not allowed | negative | BRD §4.2 | A Manager-role user calls the API | 403 with LMS-ACC-002 | API |
| LMS0010-S16 | Another employee's data | negative | BR-LMS-013 | Caller tries any parameter to see another employee | No such parameter exists; only own requests are returned | API |
| LMS0010-S17 | EIMS unavailable | failure | DEP-LMS-01 | Waiting requests or decided requests exist and EIMS does not answer | 503 with LMS-SYS-001 and the flow reference; the other part of the page still shows | API, E2E |
| LMS0010-S18 | State changed by a decision during viewing | concurrency | FR-LMS-008 | Manager approves a request after the page loaded | The page shows the old status until reloaded; the next command with the old version is refused by LMS0020 (409, LMS-CON-001) and the page reloads | E2E |

##### 3.2.1.6 Notes, issues & assumptions

Design open items OI-D10 to OI-D15 raised by this function were reviewed and closed on 18-Dec-2026 with the decisions below. Each was closed by Rajesh Verma, for the Product owner, by adopting the answer the design already assumed. The design text above follows them. OI-D01 to OI-D09 stay open.

1. OI-D10 (relates to OI-D08) – Closed. Approver and decider names are read from EIMS on every call and only ids are stored. The names are looked up with one call per distinct decider (no batch read assumed). A decider who is the HR Admin is shown by the name EIMS returns. When EIMS cannot be reached the call fails with LMS-SYS-001; rows are never shown without a name. The stored or derived choice for the other attributes stays with OI-D08.
2. OI-D11 – Closed. The summary counts all approved days that fall in the current IST calendar year, including approved days later in the year.
3. OI-D12 – Closed. The list is paged on the server (default 25, maximum 100) and "newest first" is the request date, with the creation time as tie-break.
4. OI-D13 (relates to OI-D03) – Closed. No separate target for LMS0010: the response-time target decided under OI-D03 applies to My Leave including the EIMS lookups. OI-D03 itself stays open and no number is written.
5. OI-D14 (relates to OI-D06) – Closed, folded into OI-D06. The design keeps the structure and general states of the anchor; mockup, screen states, accessibility notes and all wording (balance note, empty list, wrong-filter title) come with the completed UX summary and are tracked under OI-D06.
6. OI-D15 – Closed. LMS0010 and LMS0030 are for the Employee role only, as BRD §4.2 states. Own leave of a Manager or HR Admin is not designed; if the owner wants it, it needs a BRD change first.
7. Assumption: BRD open items OI-01 (cancel dialog) and OI-04 (response time) are carried forward as they stand; they affect LMS0020 and the NFR approach, not the data of this function (see OI-D09, OI-D03).
8. Assumption: the leave-type and status codes in the API are the upper-case codes of the BRD (Part02 anchor §6.1); the labels are those of the UX summary.

#### 3.2.2 LMS0020 – Cancel a waiting leave request (Module: LMS, Draft)

##### 3.2.2.1 Purpose, trigger and conditions

LMS0020 lets an employee cancel one of their own leave requests while it is still waiting for a decision, after confirming that cancellation cannot be undone.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The Employee selects Cancel on a `WAITING` row in My Leave (SCR-LMS-01) and confirms the prompt (UJ-LMS-03) |
| Pre-conditions | The user is signed in with the Employee role; the request belongs to the signed-in employee; its stored status is `WAITING` and its record version matches the version loaded by SCR-LMS-01 |
| Post-conditions | The request status is `CANCELLED` with record version incremented by 1; it remains permanently in the employee's list (dimmed); an audit entry is written; the event `lms.leave-request.cancelled` is emitted for in-app notification NOT-LMS-03 to the manager (OI-D01) |

##### 3.2.2.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-01):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | Read-write on SCR-LMS-01 | Own leave requests only |
| Manager (PER-02) | None | Not applicable (OI-D15 closed, §3.2.1.6) |
| HR Admin (PER-03) | None | Not applicable (OI-D15 closed, §3.2.1.6) |

##### 3.2.2.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-007, FR-LMS-008, FR-LMS-010, FR-LMS-011, FR-LMS-012 |
| BRD business / validation rules | BR-LMS-011, BR-LMS-012 (BR-LMS-022 for status indicator) |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD notifications | NOT-LMS-03 (NT-0038) |
| UX | UJ-LMS-03, SCR-LMS-01 |
| Requirement pack | NT-0020, NT-0021, NT-0024, NT-0025, NT-0026, NT-0038 |
| Decisions | ADR-001, ADR-004, ADR-006 (outbox pattern for events); Part02 anchor §6.1, §6.2, §6.3, §6.4 |
| Related functions – depends on | LMS0010 (supplies the row, status and record version); EIMS (INT-04) only if the manager recipient is resolved at event publish time (OI-D01) |
| Related functions – used by | LMS0010 reloads after cancellation; LMS0050 and LMS0060/LMS0070 handle requests cancelled while the approver's page is open (BR-LMS-016) |

##### 3.2.2.4 Navigation & prototype reference

**Navigation:** Menu item for My Leave (SCR-LMS-01) > row action Cancel > confirmation prompt > stays on SCR-LMS-01.

**Prototype:** not yet produced (UX Journey Index, open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-01. Whether the confirmation prompt is a pop-up dialog with 'Confirm Cancel' and 'Keep Request' buttons is BRD open item OI-01 (design open item OI-D09).

##### 3.2.2.5 Solution approach

###### 3.2.2.5.1 Design description

The Cancel a waiting leave request function handles a single user activity on SCR-LMS-01:

1. Cancel a waiting request

**Cancel a waiting request**

1. When the Employee clicks Cancel on a `WAITING` row, the UI shows a confirmation prompt explaining that cancellation cannot be undone (FR-LMS-007, BRD open item OI-01).
2. On confirmation, the UI calls: [API-LMS-03 : POST /api/lms/v1/leave-requests/{id}/cancel (Purpose : Transition a waiting leave request owned by the signed-in employee to CANCELLED)]
3. DB entity: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. The service checks ownership, status (`WAITING`), and optimistic-lock version in one local transaction. If the request is already `APPROVED` or `REJECTED`, cancellation is refused (FR-LMS-008, FR-LMS-010, FR-LMS-011, BR-LMS-011). If the record version does not match, 409 `LMS-CON-001` asks the employee to refresh.
5. On success, status becomes `CANCELLED`, the record stays permanently in the table (FR-LMS-012, BR-LMS-012), an audit entry is written, and `lms.leave-request.cancelled` is emitted for NOT-LMS-03.

###### 3.2.2.5.2 Design notes

1. **POST action sub-resource, no DELETE.** Following Part02 anchor §6.1, cancellation is a `POST /{id}/cancel` action and never a `DELETE`, because records are never physically deleted (BR-LMS-012, BR-CMN-06).
2. **Optimistic locking for concurrent decisions.** The request body carries `version` from LMS0010. If a manager approved or rejected the request moments earlier, either the version check fails (`409 LMS-CON-001`) or the status is no longer `WAITING` (`422 LMS-BUS-001`), preventing cancellation and asking the employee to refresh (FR-LMS-008).
3. **Neutral 404 for ownership.** A missing request id or one belonging to another employee returns the same `404 LMS-ACC-001` with no record data (Part02 anchor §6.3).
4. **In-app notification event.** The event `lms.leave-request.cancelled` is written inside the same local transaction (ADR-006 / outbox) when the notification consumer is confirmed (OI-D01).

###### 3.2.2.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee
  participant F as LMS frontend
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  U->>F: Click Cancel on WAITING row
  F-->>U: Show confirmation (cannot be undone)
  U->>F: Confirm cancel
  F->>G: POST /api/lms/v1/leave-requests/{id}/cancel (version)
  G->>L: Request with user token relayed
  L->>D: Check id, owner, status == WAITING, version match
  alt Valid
    L->>D: Update status = CANCELLED, row_version + 1, insert AUDIT_ENTRY (local tx)
    L-->>F: 200 OK (updated request)
    F-->>U: Toast message & reload My Leave (LMS0010)
  else Missing or another employee
    L-->>F: 404 LMS-ACC-001
  else Already decided / not WAITING
    L-->>F: 422 LMS-BUS-001 (or 409 LMS-CON-001 on version mismatch)
    F-->>U: Ask employee to refresh
  end

```

Cross-service and asynchronous steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Event | LMS → Notification consumer (OI-D01) | `lms.leave-request.cancelled` (NOT-LMS-03) | Outbox in the same local transaction as the status update |

###### 3.2.2.5.4 Frontend

1. Uses the shared design system confirmation dialog (Part02 anchor §6.5) with text explaining that cancellation cannot be undone (FR-LMS-007, OI-D09).
2. The Cancel button is rendered only for `WAITING` rows (FR-LMS-010, FR-LMS-011).
3. Sends `version` from the row loaded by LMS0010. On `200`, shows the UX success message and reloads LMS0010 (summary and list). On `409` or `422`, shows the refresh prompt and reloads LMS0010.

###### 3.2.2.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-03 | Cancel leave request | POST /api/lms/v1/leave-requests/{id}/cancel | Cancel a waiting leave request owned by the caller | Path: `id` (uuid); Body: `version` (integer) | `id`, `status` (`CANCELLED`), `version` | Employee |

Server-side steps and rules:

1. Validates `id` format and `version` presence, verifies Employee role, and executes a single local transaction: load row scoped to caller's Employee Id, verify `status == WAITING` and `row_version == version`, update `status = 'CANCELLED'`, increment `row_version`, set `updated_by` and `updated_at`, insert `AUDIT_ENTRY`, and write outbox event `lms.leave-request.cancelled`.
2. Not retried automatically (Part02 anchor §6.1). Activity log steps: `validated`, `scope-applied`, `status-checked`, `saved`, `audit-written`, `outbox-written`, `returned`.

###### 3.2.2.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R, U | Read row for ownership/status/version check; update `status` to `CANCELLED`, increment `row_version`, update audit columns |
| AUDIT_ENTRY | C | Insert status-change audit row (`WAITING` → `CANCELLED`, process `API-LMS-03`) |

###### 3.2.2.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Part02 anchor §6.1 (`version` required, valid uuid) | API | LMS-VAL-003 | 400 | Invalid request format |
| BR-LMS-011 (cannot cancel Approved or Rejected) | UI (button hidden), API | LMS-BUS-001 | 422 | Only a waiting leave request can be cancelled. Please refresh. |
| Part02 anchor §6.1, FR-LMS-008 (concurrent decision) | API | LMS-CON-001 | 409 | This leave request has already been updated. Please refresh. |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| BR-LMS-013 (own scope / missing record) | API, DB | LMS-ACC-001 | 404 | "You don't have access to this page." |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: " |

###### 3.2.2.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-03: Employee role; row-level scope enforced by matching the record's employee id to the caller's Employee Id from the token |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1 |
| Logging rule | Log request id, status transition, version and result; do not log names or remarks |

###### 3.2.2.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Cancel succeeds (API-LMS-03) | NOT-LMS-03 via `lms.leave-request.cancelled` (OI-D01) | Entry, completed steps and exit with duration and flow reference | `record_type`: `LEAVE_REQUEST`, `record_id`: `id`, `field`: `status`, `old_value`: `WAITING`, `new_value`: `CANCELLED`, `process`: `API-LMS-03`, `changed_by`: Employee Id, `changed_at`: UTC |

###### 3.2.2.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0020-S01 | Cancel a waiting request | positive | FR-LMS-007, FR-LMS-012 | Employee has a `WAITING` request | Confirmation shown; on confirm, status becomes `CANCELLED`, toast shown, row stays dimmed in LMS0010, audit and outbox event written | API, E2E |
| LMS0020-S02 | Dismiss cancel confirmation | positive | FR-LMS-007 | Confirmation prompt is open | No API call; request stays `WAITING` | E2E |
| LMS0020-S03 | Attempt to cancel Approved request | negative | FR-LMS-011, BR-LMS-011 | Request is `APPROVED` | No Cancel button in UI; direct API call returns `422 LMS-BUS-001` | API, E2E |
| LMS0020-S04 | Attempt to cancel Rejected request | negative | FR-LMS-010, BR-LMS-011 | Request is `REJECTED` | No Cancel button in UI; direct API call returns `422 LMS-BUS-001` | API, E2E |
| LMS0020-S05 | Manager decides just before cancel | concurrency | FR-LMS-008 | Manager approves/rejects after SCR-LMS-01 loaded | API returns `409 LMS-CON-001` (or `422 LMS-BUS-001`); user is asked to refresh | API, E2E |
| LMS0020-S06 | Cancel another employee's request | negative | BR-LMS-013 | Request belongs to another Employee Id | API returns neutral `404 LMS-ACC-001` | API |
| LMS0020-S07 | Manager or Admin calls cancel API | negative | BRD §4.2 | Caller has Manager or HR Admin role | API returns `403 LMS-ACC-002` | API |

##### 3.2.2.6 Notes, issues & assumptions

1. Open item OI-D01 (notification consumer for NOT-LMS-03 / `lms.leave-request.cancelled`) remains open.
2. Open item OI-D09 (BRD OI-01: confirmation dialog buttons 'Confirm Cancel' and 'Keep Request') remains open.
3. No separate database lock is required beyond the atomic conditional update on `id`, employee scope, `status = 'WAITING'` and `row_version`.

#### 3.2.3 LMS0030 – Submit a leave request (Module: LMS, Draft)

##### 3.2.3.1 Purpose, trigger and conditions

LMS0030 lets an employee submit a new Casual, Sick or Earned leave request directly to their approver (no draft state, no reason field), checking profile approval, joining date, overlapping leave, and overlapping attendance through AMS before saving the request as `WAITING`.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The Employee selects Apply for leave on My Leave (SCR-LMS-01), enters leave type, first day and last day on SCR-LMS-02, and selects Submit (UJ-LMS-02) |
| Pre-conditions | The user is signed in with the Employee role (OI-D15 closed); the employee's profile is approved in EIMS (BR-LMS-005); EIMS and AMS are reachable for the validation checks |
| Post-conditions | A new `LEAVE_REQUEST` row is created with status `WAITING` and `row_version` = 1; an audit entry is written; the event `lms.leave-request.submitted` is emitted for in-app notification NOT-LMS-01 to the approver (OI-D01); the confirmation naming the approver is shown |

##### 3.2.3.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-02):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | Read-write on SCR-LMS-02 | Own leave requests only |
| Manager (PER-02) | None | Not applicable (OI-D15 closed, §3.2.1.6) |
| HR Admin (PER-03) | None | Not applicable (OI-D15 closed, §3.2.1.6) |

##### 3.2.3.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-013, FR-LMS-014, FR-LMS-015, FR-LMS-016, FR-LMS-017, FR-LMS-018, FR-LMS-020 |
| BRD business / validation rules | BR-LMS-001, BR-LMS-002, BR-LMS-003, BR-LMS-004, BR-LMS-005, BR-LMS-006 (BR-LMS-022 for status indicator) |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD notifications, jobs | NOT-LMS-01 (NT-0038); JOB-LMS-01 (attendance overlap check, LMS0100) |
| BRD dependencies | DEP-LMS-01 (EIMS), DEP-LMS-02 (AMS) |
| UX | UJ-LMS-02, SCR-LMS-02 |
| Requirement pack | NT-0003, NT-0004, NT-0005, NT-0006, NT-0007, NT-0008, NT-0009, NT-0010, NT-0011, NT-0012, NT-0013, NT-0038, NT-0048, T-0001 |
| Decisions | D-147 (no copy of employee data), ADR-001, ADR-004, ADR-006 (outbox pattern); Part02 anchor §5.6 (XF-06), §6.1, §6.2, §6.3, §6.4 |
| Related functions – depends on | LMS0100 (attendance overlap check to AMS, INT-06); EIMS employee details and approver (INT-03, INT-04) |
| Related functions – used by | LMS0010 reloads after submit; LMS0050 lists the new `WAITING` request for the approver |

##### 3.2.3.4 Navigation & prototype reference

**Navigation:** Menu item for My Leave (SCR-LMS-01) > Apply for leave > Apply / Resubmit Leave (SCR-LMS-02) > Submit.

**Prototype:** not yet produced (UX Journey Index, open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-02. Its description (§2), screen states (§7) and accessibility (§8) are still "to be completed in review" (OI-D14 closed, folded into OI-D06).

##### 3.2.3.5 Solution approach

###### 3.2.3.5.1 Design description

The Submit a leave request function lets the Employee work with the following section on SCR-LMS-02:

1. Leave request form and submission

**Leave request form and submission**

1. The Employee selects a leave type (`CASUAL`, `SICK`, or `EARNED`), first day, and last day (FR-LMS-013, BR-LMS-001). While entering dates, the UI calculates and displays the total full calendar days, including weekends and both endpoints (FR-LMS-014, BR-LMS-002).
2. Past dates and any future date are allowed with no duration limit, provided `startDate` is not before the employee's date of joining (FR-LMS-015, BR-LMS-003). There is no draft state and no reason field (FR-LMS-017).
3. On Submit, the UI calls: [API-LMS-04 : POST /api/lms/v1/leave-requests (Purpose : Validate and submit a new leave request directly as WAITING, returning the created record and approver name)]
4. DB entity: [LEAVE_REQUEST], [AUDIT_ENTRY]
5. Server-side validation checks: profile approved in EIMS (BR-LMS-005), `startDate >= dateOfJoining` (BR-LMS-003), no overlap with the employee's own `WAITING` or `APPROVED` leave in LMS (BR-LMS-004), and no overlap with submitted or approved attendance in AMS via LMS0100 (BR-LMS-004, BR-LMS-006). On success, status is set to `WAITING` with `row_version` = 1, the audit entry and outbox event are written, and the confirmation names the approver (FR-LMS-017).

###### 3.2.3.5.2 Design notes

1. **No draft state, direct POST.** Following Part02 anchor §6.1 and BRD §6.1, creation uses `POST /api/lms/v1/leave-requests` returning `201 Created` with the created record (`status = WAITING`, `version = 1`) and the resolved `approverName` for the confirmation message.
2. **Fail-closed attendance check (BR-LMS-006).** If the AMS overlap check (LMS0100 / INT-06) cannot be completed, submission is refused with `503 LMS-SYS-003` and the flow reference; the check is never skipped (Part01 §8.2 row 7, Part02 anchor §5.6). The UI keeps the entered dates on screen so the employee can retry.
3. **Specific clashing dates in error details (FR-LMS-016).** When dates overlap existing `WAITING`/`APPROVED` leave or submitted/approved attendance, the `422 LMS-BUS-002` / `LMS-BUS-003` problem details response lists the specific conflicting dates in `errors[]` and the user message.
4. **Approver resolved at read/submit, not stored.** The current manager (or HR Admin for the top-level employee) is read from EIMS (INT-04) and the name from EIMS (INT-03) solely to return `approverName` in the confirmation and target `NOT-LMS-01`; `approver_id` is not stored on a `WAITING` request (Part03 anchor §2.4, D-147).
5. **Concurrent leave submissions.** Database-level exclusion or transactional overlap check in `LEAVE_REQUEST` prevents two simultaneous requests for the same employee from creating overlapping `WAITING`/`APPROVED` rows (Part03 anchor §2.3 `ex_<table>_<purpose>`).

###### 3.2.3.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee
  participant F as LMS frontend
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  participant E as EIMS
  participant A as AMS (via LMS0100)
  U->>F: Select type, startDate, endDate & click Submit
  F->>G: POST /api/lms/v1/leave-requests
  G->>L: Request with user token relayed
  L->>E: Get employee details (INT-03: profile status, dateOfJoining)
  L->>D: Check overlapping WAITING / APPROVED leave
  L->>A: Check overlapping submitted / approved attendance (INT-06, LMS0100)
  alt All checks pass
    L->>E: Resolve approver (INT-04) & approver name (INT-03)
    L->>D: Insert LEAVE_REQUEST (WAITING, v1), AUDIT_ENTRY, outbox event (local tx)
    L-->>F: 201 Created (record + approverName)
    F-->>U: Show confirmation naming approver
  else Profile not approved / joining date / overlap
    L-->>F: 422 LMS-BUS-00x with conflicting dates
    F-->>U: Keep entered dates, show error message
  else EIMS or AMS unavailable
    L-->>F: 503 LMS-SYS-001 / LMS-SYS-003 with flow reference
    F-->>U: Keep entered dates, ask to try again later
  end

```

Cross-service and asynchronous steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Employee details (INT-03) and approver (INT-04) | Read only |
| 2 | Sync call, service token | LMS → AMS (LMS0100) | Attendance on dates (INT-06, `API-AMS-12`) | Read only; fail-closed |
| 3 | Event | LMS → Notification consumer (OI-D01) | `lms.leave-request.submitted` (NOT-LMS-01) | Outbox in the same local transaction as the insert |

###### 3.2.3.5.4 Frontend

1. Uses shared design system form fields, date pickers, inline error banner and toast (Part02 anchor §6.5).
2. Live calendar-day count updates whenever `startDate` or `endDate` changes: `(endDate - startDate) + 1` full calendar days including weekends (FR-LMS-014, BR-LMS-002).
3. On any `400`, `422`, or `503` response, the UI retains all entered dates and displays the error message (with conflicting dates where applicable, or try-again-later with `Reference: <flow reference>`).
4. On `201 Created`, shows `"Your leave request has been submitted to [Approver Name]."` and navigates back to or reloads SCR-LMS-01.

###### 3.2.3.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-04 | Submit leave request | POST /api/lms/v1/leave-requests | Validate and create a new leave request in WAITING status | `type` (`CASUAL`, `SICK`, `EARNED`), `startDate` (`yyyy-mm-dd`), `endDate` (`yyyy-mm-dd`) | `id`, `type`, `startDate`, `endDate`, `days`, `requestDate`, `submittedAt`, `status` (`WAITING`), `approverName`, `version` | Employee |

Server-side steps and rules:

1. Validates `type`, `startDate`, `endDate` (`endDate >= startDate`), verifies Employee role, reads caller's Employee Id from the token.
2. Calls EIMS (INT-03) to confirm profile is approved and `startDate >= dateOfJoining`; checks LMS DB for overlapping `WAITING`/`APPROVED` leave; calls LMS0100 (AMS INT-06) to check overlapping submitted/approved attendance.
3. Resolves approver (INT-04) and name (INT-03), then in one local transaction inserts `LEAVE_REQUEST` (`status = WAITING`, `row_version = 1`), inserts `AUDIT_ENTRY` (creation), and writes outbox event `lms.leave-request.submitted`.
4. Activity log steps: `validated`, `profile-checked`, `leave-overlap-checked`, `attendance-overlap-checked`, `approver-resolved`, `saved`, `audit-written`, `outbox-written`, `returned`.

###### 3.2.3.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R, C | Check overlapping `WAITING`/`APPROVED` leave for the employee; insert new row with `status = WAITING`, `row_version = 1` |
| AUDIT_ENTRY | C | Insert creation audit row (`field = created`, process `API-LMS-04`) |

###### 3.2.3.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-LMS-001 (leave type, required fields, `endDate >= startDate`) | UI, API | LMS-VAL-004 | 400 | Invalid leave type or date range |
| BR-LMS-005 (profile not approved) | API | LMS-BUS-002 | 422 | You cannot request leave until your employee profile is approved. |
| BR-LMS-003 (start date before joining date) | API | LMS-BUS-003 | 422 | Leave request cannot start before your date of joining. |
| BR-LMS-004 (overlap with waiting/approved leave or submitted/approved attendance) | API, DB | LMS-BUS-004 | 422 | Selected dates overlap existing leave or attendance: . |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| DEP-LMS-01 (EIMS unavailable) | API | LMS-SYS-001 | 503 | Generic message plus "Reference: " |
| BR-LMS-006, DEP-LMS-02 (AMS attendance check unavailable) | API | LMS-SYS-003 | 503 | Could not verify attendance overlap. Please try again later. Reference:  |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: " |

###### 3.2.3.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-04: Employee role; owner is always the caller's Employee Id from the token |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1 |
| Logging rule | Log request id, leave type, day count, check results and outcome; do not log names |

###### 3.2.3.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Submit succeeds (API-LMS-04) | NOT-LMS-01 via `lms.leave-request.submitted` (OI-D01) | Entry, completed steps and exit with duration and flow reference | `record_type`: `LEAVE_REQUEST`, `record_id`: `id`, `field`: `created`, `new_value`: initial values (`status = WAITING`), `process`: `API-LMS-04`, `changed_by`: Employee Id, `changed_at`: UTC |

###### 3.2.3.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0030-S01 | Submit valid Casual/Sick/Earned leave | positive | FR-LMS-013, FR-LMS-014, FR-LMS-017 | Profile approved; no overlapping leave or attendance | `201 Created`, status `WAITING`, live days shown including weekends, confirmation names approver, audit and outbox event written | API, E2E |
| LMS0030-S02 | Past date or long future leave | edge | FR-LMS-015, BR-LMS-003 | Start date on or after joining date | Accepted with full calendar days calculated | API |
| LMS0030-S03 | Start date before joining date | negative | FR-LMS-015, BR-LMS-003 | `startDate < dateOfJoining` | `422 LMS-BUS-003`; dates retained on screen | API, E2E |
| LMS0030-S04 | Profile not approved | negative | FR-LMS-018, BR-LMS-005 | Employee profile not approved in EIMS | `422 LMS-BUS-002` explaining why | API, E2E |
| LMS0030-S05 | Overlap with waiting or approved leave | negative | FR-LMS-016, BR-LMS-004 | Existing `WAITING`/`APPROVED` leave overlaps dates | `422 LMS-BUS-004` listing specific conflicting dates | API, E2E |
| LMS0030-S06 | Overlap with submitted or approved attendance | negative | FR-LMS-016, BR-LMS-004 | AMS reports attendance on one or more dates | `422 LMS-BUS-004` listing specific conflicting dates | API, E2E |
| LMS0030-S07 | AMS check unavailable | failure | FR-LMS-020, BR-LMS-006 | AMS times out or returns 5xx | `503 LMS-SYS-003`; nothing saved; entered dates retained | API, E2E |
| LMS0030-S08 | Manager or Admin calls submit API | negative | BRD §4.2 | Caller has Manager or HR Admin role | `403 LMS-ACC-002` | API |

##### 3.2.3.6 Notes, issues & assumptions

1. Open item OI-D01 (notification consumer for NOT-LMS-01 / `lms.leave-request.submitted`) remains open.
2. Open item OI-D06 (UX summary description, screen states and wording) remains open.
3. Simultaneous submit of overlapping leave and attendance is handled by re-checking at approval time (Part02 anchor §5.6 XF-06, D-147).

#### 3.2.4 LMS0040 – Edit and resubmit a rejected leave request (Module: LMS, Draft)

##### 3.2.4.1 Purpose, trigger and conditions

LMS0040 lets an employee edit the leave type or dates of one of their rejected leave requests and resubmit it directly to their approver, preserving the original request date and recording the new submission date after passing the same validation and overlap checks as submission.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The Employee selects Edit & resubmit on a `REJECTED` row in My Leave (SCR-LMS-01), updates the leave type or dates on SCR-LMS-02, and selects Submit (UJ-LMS-04) |
| Pre-conditions | The user is signed in with the Employee role (OI-D15 closed); the request belongs to the signed-in employee; its stored status is `REJECTED` and its record version matches the version loaded by SCR-LMS-01; EIMS and AMS are reachable for validation |
| Post-conditions | The request status is `WAITING` with `row_version` incremented by 1; original `requestDate` is preserved; `submittedAt` is updated to the new submission date; an audit entry is written; the event `lms.leave-request.resubmitted` is emitted for in-app notification NOT-LMS-02 to the approver (OI-D01); confirmation naming the approver is shown |

##### 3.2.4.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-01 / SCR-LMS-02):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | Read-write on SCR-LMS-01 and SCR-LMS-02 | Own leave requests only |
| Manager (PER-02) | None | Not applicable (OI-D15 closed, §3.2.1.6) |
| HR Admin (PER-03) | None | Not applicable (OI-D15 closed, §3.2.1.6) |

##### 3.2.4.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-013, FR-LMS-014, FR-LMS-015, FR-LMS-016, FR-LMS-019, FR-LMS-020 |
| BRD business / validation rules | BR-LMS-001, BR-LMS-002, BR-LMS-003, BR-LMS-004, BR-LMS-006, BR-LMS-007 (BR-LMS-022 for status indicator) |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD notifications, jobs | NOT-LMS-02 (NT-0038); JOB-LMS-01 (attendance overlap check, LMS0100) |
| BRD dependencies | DEP-LMS-01 (EIMS), DEP-LMS-02 (AMS) |
| UX | UJ-LMS-04, SCR-LMS-01, SCR-LMS-02 |
| Requirement pack | NT-0003, NT-0004, NT-0005, NT-0006, NT-0007, NT-0008, NT-0009, NT-0010, NT-0012, NT-0022, NT-0023, NT-0038, NT-0048, T-0001 |
| Decisions | D-147 (no copy of employee data), ADR-001, ADR-004, ADR-006 (outbox pattern); Part02 anchor §5.6 (XF-06), §6.1, §6.2, §6.3, §6.4 |
| Related functions – depends on | LMS0010 (supplies the rejected row, version and pre-filled values); LMS0100 (attendance overlap check to AMS, INT-06); EIMS employee details and approver (INT-03, INT-04) |
| Related functions – used by | LMS0010 reloads after resubmission; LMS0050 lists the resubmitted `WAITING` request for the approver |

##### 3.2.4.4 Navigation & prototype reference

**Navigation:** Menu item for My Leave (SCR-LMS-01) > row action Edit & resubmit > Apply / Resubmit Leave (SCR-LMS-02, pre-filled) > Submit.

**Prototype:** not yet produced (UX Journey Index, open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-01 and SCR-LMS-02. The UX action shows `Rejected → Editing`, but no `Editing` status is stored (open item OI-D05).

##### 3.2.4.5 Solution approach

###### 3.2.4.5.1 Design description

The Edit and resubmit a rejected leave request function lets the Employee work with the following section on SCR-LMS-02:

1. Pre-filled leave request form and resubmission

**Pre-filled leave request form and resubmission**

1. SCR-LMS-02 opens pre-filled with the rejected request's `type`, `startDate`, and `endDate` (from LMS0010). The Employee may change the leave type (`CASUAL`, `SICK`, or `EARNED`), first day, or last day (FR-LMS-013, FR-LMS-019). Live calendar-day calculation updates while dates change (FR-LMS-014, BR-LMS-002).
2. On Submit, the UI calls: [API-LMS-05 : POST /api/lms/v1/leave-requests/{id}/resubmit (Purpose : Validate and resubmit a rejected leave request as WAITING, preserving requestDate and updating submittedAt)]
3. DB entity: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. The server checks ownership, status (`REJECTED`), and optimistic-lock version; validates joining date (BR-LMS-003), leave overlap excluding the request itself (BR-LMS-004), and attendance overlap via LMS0100 (BR-LMS-004, BR-LMS-006). On success, `status` becomes `WAITING`, `requestDate` stays unchanged, `submittedAt` is updated, `row_version` increments by 1, the audit entry and outbox event are written, and the confirmation names the approver.

###### 3.2.4.5.2 Design notes

1. **No stored `Editing` status (OI-D05).** The request stays `REJECTED` in the database while the employee edits the form. If validation fails or the attendance overlap check cannot be completed, the request remains `REJECTED` and the entered dates stay on screen (FR-LMS-020, BR-LMS-006).
2. **Original request date preserved (BR-LMS-007).** Only `type`, `startDate`, `endDate`, `days`, `status`, `submittedAt`, `updated_by`, `updated_at`, and `row_version` change on resubmit; `requestDate` is never overwritten.
3. **Self-exclusion on leave overlap.** The overlap query against `LEAVE_REQUEST` checks `status IN ('WAITING', 'APPROVED')` for the employee and excludes the current request id.
4. **Approver resolved at resubmit.** The current approver is read from EIMS (INT-04) and the name from EIMS (INT-03) to return `approverName` in the confirmation and target `NOT-LMS-02`; `approver_id` is not stored on a `WAITING` request (Part03 anchor §2.4, D-147).

###### 3.2.4.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee
  participant F as LMS frontend
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  participant E as EIMS
  participant A as AMS (via LMS0100)
  U->>F: Edit type/dates & click Submit on pre-filled SCR-LMS-02
  F->>G: POST /api/lms/v1/leave-requests/{id}/resubmit (version, type, startDate, endDate)
  G->>L: Request with user token relayed
  L->>D: Check id, owner, status == REJECTED, version match
  L->>E: Get employee details (INT-03: dateOfJoining)
  L->>D: Check overlapping WAITING / APPROVED leave
  L->>A: Check overlapping submitted / approved attendance (INT-06, LMS0100)
  alt All checks pass
    L->>E: Resolve approver (INT-04) & approver name (INT-03)
    L->>D: Update LEAVE_REQUEST (WAITING, submittedAt=now, row_version+1), insert AUDIT_ENTRY & outbox event (local tx)
    L-->>F: 200 OK (updated record + approverName)
    F-->>U: Show confirmation naming approver
  else Invalid / not REJECTED / overlap
    L-->>F: 422 LMS-BUS-00x (or 409 LMS-CON-001)
    F-->>U: Keep entered dates, request stays REJECTED
  else AMS or EIMS unavailable
    L-->>F: 503 LMS-SYS-003 / LMS-SYS-001 with flow reference
    F-->>U: Keep entered dates, request stays REJECTED
  end

```

Cross-service and asynchronous steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Employee details (INT-03) and approver (INT-04) | Read only |
| 2 | Sync call, service token | LMS → AMS (LMS0100) | Attendance on dates (INT-06, `API-AMS-12`) | Read only; fail-closed |
| 3 | Event | LMS → Notification consumer (OI-D01) | `lms.leave-request.resubmitted` (NOT-LMS-02) | Outbox in the same local transaction as the update |

###### 3.2.4.5.4 Frontend

1. Reuses SCR-LMS-02 form components, live calendar-day calculator, inline error banner and toast (Part02 anchor §6.5).
2. Sends `version` from the rejected row loaded by LMS0010.
3. On `400`, `422`, or `503`, keeps the entered dates on screen and displays the error message (with conflicting dates or `Reference: <flow reference>`).
4. On `200 OK`, shows `"Your leave request has been submitted to [Approver Name]."` and navigates back to SCR-LMS-01.

###### 3.2.4.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-05 | Resubmit rejected leave request | POST /api/lms/v1/leave-requests/{id}/resubmit | Validate and resubmit a rejected leave request as WAITING | Path: `id` (uuid); Body: `version` (integer), `type` (`CASUAL`, `SICK`, `EARNED`), `startDate` (`yyyy-mm-dd`), `endDate` (`yyyy-mm-dd`) | `id`, `type`, `startDate`, `endDate`, `days`, `requestDate` (preserved), `submittedAt` (new), `status` (`WAITING`), `approverName`, `version` | Employee |

Server-side steps and rules:

1. Validates `id`, `version`, `type`, `startDate`, and `endDate` (`endDate >= startDate`), verifies Employee role, scopes to caller's Employee Id.
2. Confirms `status == REJECTED` and `row_version == version`; calls EIMS (INT-03) for `dateOfJoining`; checks LMS DB for overlapping `WAITING`/`APPROVED` leave; calls LMS0100 (AMS INT-06) for overlapping attendance.
3. Resolves approver (INT-04) and name (INT-03), then in one local transaction updates `LEAVE_REQUEST` (`status = WAITING`, `submittedAt = now`, `row_version = row_version + 1`, preserving `requestDate`), inserts `AUDIT_ENTRY`, and writes outbox event `lms.leave-request.resubmitted`.
4. Activity log steps: `validated`, `scope-applied`, `status-checked`, `leave-overlap-checked`, `attendance-overlap-checked`, `approver-resolved`, `saved`, `audit-written`, `outbox-written`, `returned`.

###### 3.2.4.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R, U | Read row for ownership/status/version check and check overlapping leave; update `type`, `startDate`, `endDate`, `days`, `submittedAt`, `status = WAITING`, `row_version + 1` (keeping `requestDate`) |
| AUDIT_ENTRY | C | Insert audit entries for changed fields and status `REJECTED` → `WAITING` (process `API-LMS-05`) |

###### 3.2.4.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-LMS-001 (`type`, required fields, `endDate >= startDate`) | UI, API | LMS-VAL-004 | 400 | Invalid leave type or date range |
| BR-LMS-011 / BR-LMS-007 (request not `REJECTED`) | API | LMS-BUS-001 | 422 | Only a rejected leave request can be resubmitted. Please refresh. |
| BR-LMS-003 (start date before joining date) | API | LMS-BUS-003 | 422 | Leave request cannot start before your date of joining. |
| BR-LMS-004 (overlap with waiting/approved leave or submitted/approved attendance) | API, DB | LMS-BUS-004 | 422 | Selected dates overlap existing leave or attendance: . |
| Part02 anchor §6.1 (version mismatch) | API | LMS-CON-001 | 409 | This leave request has already been updated. Please refresh. |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| BR-LMS-013 (own scope / missing record) | API, DB | LMS-ACC-001 | 404 | "You don't have access to this page." |
| DEP-LMS-01 (EIMS unavailable) | API | LMS-SYS-001 | 503 | Generic message plus "Reference: " |
| BR-LMS-006, DEP-LMS-02 (AMS attendance check unavailable) | API | LMS-SYS-003 | 503 | Could not verify attendance overlap. Please try again later. Reference:  |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: " |

###### 3.2.4.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-05: Employee role; row-level scope enforced by matching the record's employee id to the caller's Employee Id from the token |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1 |
| Logging rule | Log request id, status transition, version and outcome; do not log names or remarks |

###### 3.2.4.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Resubmit succeeds (API-LMS-05) | NOT-LMS-02 via `lms.leave-request.resubmitted` (OI-D01) | Entry, completed steps and exit with duration and flow reference | `record_type`: `LEAVE_REQUEST`, `record_id`: `id`, changed fields (`type`, `startDate`, `endDate`, `days`, `submittedAt`) and `status`: `REJECTED` → `WAITING`, `process`: `API-LMS-05`, `changed_by`: Employee Id, `changed_at`: UTC |

###### 3.2.4.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0040-S01 | Edit type/dates and resubmit rejected request | positive | FR-LMS-019, BR-LMS-007 | Employee has a `REJECTED` request | `200 OK`, status becomes `WAITING`, `requestDate` preserved, `submittedAt` updated, confirmation names approver, audit and outbox event written | API, E2E |
| LMS0040-S02 | AMS overlap check unavailable during resubmit | failure | FR-LMS-020, BR-LMS-006 | AMS times out or returns 5xx | `503 LMS-SYS-003`; entered dates retained; request remains `REJECTED` | API, E2E |
| LMS0040-S03 | Overlap with existing leave or attendance | negative | FR-LMS-016, BR-LMS-004 | Updated dates clash with leave or attendance | `422 LMS-BUS-004` listing clashing dates; request remains `REJECTED` | API, E2E |
| LMS0040-S04 | Attempt to resubmit non-rejected request | negative | BR-LMS-011 | Request is `WAITING`, `APPROVED`, or `CANCELLED` | `422 LMS-BUS-001` | API |
| LMS0040-S05 | Version mismatch | concurrency | Part02 anchor §6.1 | Request updated elsewhere after SCR-LMS-01 loaded | `409 LMS-CON-001`; prompt to refresh | API |
| LMS0040-S06 | Resubmit another employee's request | negative | BR-LMS-013 | Request belongs to another Employee Id | Neutral `404 LMS-ACC-001` | API |

##### 3.2.4.6 Notes, issues & assumptions

1. Open item OI-D01 (notification consumer for NOT-LMS-02 / `lms.leave-request.resubmitted`) remains open.
2. Open item OI-D05 (UX summary shows `Rejected → Editing`; no `Editing` status is stored) remains open.
3. Open item OI-D06 (UX summary description, screen states and wording) remains open.

#### 3.2.5 LMS0050 – View waiting leave requests with team overlap (Module: LMS, Draft)

##### 3.2.5.1 Purpose, trigger and conditions

LMS0050 lets a Manager (for direct reports, never self) or the HR Admin (for the top-level employee who has no manager) view waiting leave requests along with which other active team members are away on overlapping dates, so they can plan cover before approving or rejecting.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | A Manager or HR Admin opens Team Leave Approvals (SCR-LMS-03), or reloads the page after approving (LMS0060) or rejecting (LMS0070) requests (UJ-LMS-05, UJ-LMS-07) |
| Pre-conditions | The user is signed in with the Manager or HR Admin role; EIMS is reachable to resolve direct reports (or the top-level employee) and active/inactive status |
| Post-conditions | None. The function only reads: no status changes, no event, no audit entry |

##### 3.2.5.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-03):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | None | Not applicable |
| Manager (PER-02) | Approve on SCR-LMS-03 (this function only reads) | Direct reports only (never self); includes waiting requests of deactivated direct reports (BR-LMS-013, BR-LMS-015) |
| HR Admin (PER-03) | Approve on SCR-LMS-03 (this function only reads) | Top-level employee with no manager only (BR-LMS-013) |

##### 3.2.5.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-021, FR-LMS-022, FR-LMS-027, FR-LMS-028, FR-LMS-029 |
| BRD business / validation rules | BR-LMS-013, BR-LMS-014, BR-LMS-015, BR-LMS-019, BR-LMS-020, BR-LMS-022 |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD dependencies | DEP-LMS-01 (EIMS) |
| UX | UJ-LMS-05, UJ-LMS-07, SCR-LMS-03 |
| Requirement pack | NT-0027, NT-0028, NT-0031, NT-0032, NT-0037, NT-0043, NT-0046, NT-0050, NT-0051, NT-0052, T-0001 |
| Decisions | D-147 (no copy of employee data), ADR-001, ADR-004; Part02 anchor §5.8 (XF-08), §6.1, §6.3, §6.4 |
| Related functions – depends on | EIMS employee details and direct reports (INT-03, INT-04; EIMS0170 and EIMS0180 in Part02 anchor §5.8) |
| Related functions – used by | LMS0060 (Approve leave requests) and LMS0070 (Reject a leave request) act on the rows returned by this function and reload it afterwards |

##### 3.2.5.4 Navigation & prototype reference

**Navigation:** Menu item for Team Leave Approvals (SCR-LMS-03), registered by the LMS package under `/lms` (Part02 anchor §6.5).

**Prototype:** not yet produced (UX Journey Index, open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-03.

##### 3.2.5.5 Solution approach

###### 3.2.5.5.1 Design description

The View waiting leave requests with team overlap function lets the approver work with the following section on SCR-LMS-03:

1. Pending approvals list with team overlap

**Pending approvals list with team overlap**

1. Lists `WAITING` leave requests for the approver's scope (direct reports of the Manager, excluding self; or the top-level employee for HR Admin), showing employee name, leave type, dates, number of days, submission date, and the list of other active team members away on overlapping dates (FR-LMS-021, FR-LMS-022, BR-LMS-013).
2. Data is fetched via API: [API-LMS-06 : GET /api/lms/v1/leave-approvals (Purpose : One page of waiting leave requests in the caller's approval scope, including overlapping active team members away)]
3. DB entity: [LEAVE_REQUEST]; employee names, active/inactive status, and direct reports are read from EIMS (INT-03, INT-04), never copied into LMS.
4. Inactive team members are excluded from the overlapping team members away list (BR-LMS-014), but a deactivated employee's own `WAITING` request stays in the list so the approver can still decide it (FR-LMS-028, BR-LMS-015). When no waiting requests exist, the UI displays the message stating all requests have been decided (FR-LMS-027, BR-LMS-019).

###### 3.2.5.5.2 Design notes

1. **Approver scope resolved fresh from EIMS (D-147, BR-LMS-020).** On every call, LMS calls EIMS (INT-04) to get the caller's current direct reportees (for Manager) or the top-level employee (for HR Admin). When an employee's manager is changed in EIMS, their `WAITING` requests immediately move to the new manager's list and disappear from the former manager's list (FR-LMS-029).
2. **Overlapping active team members.** For each `WAITING` request returned, LMS queries `LEAVE_REQUEST` for `APPROVED` (and `WAITING`) leave of other employees in the same team overlapping `[startDate, endDate]`, and filters out employees marked inactive in EIMS (BR-LMS-014).
3. **No fallback when EIMS cannot be reached.** The call fails with `503 LMS-SYS-001` and the flow reference rather than showing an outdated reporting line (Part02 anchor §5.8).
4. **Paging and version.** Server-side paging applies (`page` from 1, `size` default 25, max 100; Part02 anchor §6.1). Every row returns `version` for LMS0060 and LMS0070 to send back.

###### 3.2.5.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Manager / HR Admin
  participant F as LMS frontend
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  participant E as EIMS
  U->>F: Open Team Leave Approvals
  F->>G: GET /api/lms/v1/leave-approvals (page, size)
  G->>L: Request with user token relayed
  L->>E: Get direct reports / top-level employee & active status (INT-03, INT-04)
  alt EIMS unavailable
    L-->>F: 503 LMS-SYS-001 with flow reference
    F-->>U: Error panel with Retry
  else Scope resolved
    L->>D: Query WAITING requests in scope (paged) & overlapping team leave
    L-->>F: 200 OK (items with overlappingTeam, version)
    F-->>U: Render list (or "All requests have been decided" if empty)
  end

```

Cross-service steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Direct reports / top-level employee (INT-04) and employee details/active status (INT-03) | Read only |

###### 3.2.5.5.4 Frontend

1. Uses shared design system table, checkboxes for bulk selection, status badge with text (never colour alone, BR-LMS-022, NFR-LMS-03), empty state, loading indicator, and error panel with Retry and `Reference: <flow reference>` (Part02 anchor §6.5).
2. When `totalItems == 0`, shows the message stating all requests have been decided (FR-LMS-027, BR-LMS-019).
3. Designed for 1366 px wide screens in current Chrome and Edge (T-0001).

###### 3.2.5.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-06 | List waiting leave approvals | GET /api/lms/v1/leave-approvals | One page of waiting leave requests in caller's scope with overlapping active team members | `page`, `size` (optional) | `items[]`: `id`, `employeeName`, `type`, `startDate`, `endDate`, `days`, `submittedAt`, `status` (`WAITING`), `overlappingTeam[]`, `version`; `page`, `size`, `totalItems` | Manager, HR Admin |

Server-side steps and rules:

1. Verifies Manager or HR Admin role, resolves current scope from EIMS (INT-04, excluding self per BR-LMS-013), queries `WAITING` rows in `LEAVE_REQUEST` with paging, computes `overlappingTeam` excluding inactive employees (INT-03, BR-LMS-014).
2. Activity log steps: `validated`, `scope-resolved`, `queried`, `overlaps-computed`, `returned`.

###### 3.2.5.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | Fetch `WAITING` requests for the resolved employee IDs (paged) and overlapping team leave dates |
| AUDIT_ENTRY | – | Not touched (read only) |

###### 3.2.5.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Part02 anchor §6.1 (`page` / `size` bounds) | API | LMS-VAL-002 | 400 | Invalid paging parameters |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| DEP-LMS-01 (EIMS unavailable) | API | LMS-SYS-001 | 503 | Generic message plus "Reference: " |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: " |

###### 3.2.5.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-06: Manager or HR Admin role; Manager sees direct reports only (never self); HR Admin sees top-level employee only |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1 |
| Logging rule | Log caller role, scope count, page size and duration; do not log employee names |

###### 3.2.5.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Open or reload Team Leave Approvals (API-LMS-06) | None | One record per call with completed steps and duration | None (read only) |

###### 3.2.5.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0050-S01 | Manager views waiting requests with overlap | positive | FR-LMS-021, FR-LMS-022 | Direct reports have `WAITING` requests and overlapping active team absences | Returns waiting requests with active overlapping team members listed | API, E2E |
| LMS0050-S02 | Inactive team member excluded from overlap list | edge | BR-LMS-014 | An inactive team member has overlapping approved leave | Inactive member is omitted from `overlappingTeam` | API |
| LMS0050-S03 | Deactivated employee's waiting request stays | edge | FR-LMS-028, BR-LMS-015 | A deactivated direct report has a `WAITING` request | Request still appears in manager's list for decision | API, E2E |
| LMS0050-S04 | Manager changed in EIMS | edge | FR-LMS-029, BR-LMS-020 | Employee moved to a new manager | Former manager no longer sees the request; new manager sees it | API |
| LMS0050-S05 | No waiting requests | edge | FR-LMS-027, BR-LMS-019 | Zero `WAITING` requests in scope | Message stating all requests have been decided is shown | API, E2E |
| LMS0050-S06 | Employee calls approvals API | negative | BRD §4.2 | Caller has Employee role | `403 LMS-ACC-002` | API |
| LMS0050-S07 | EIMS unavailable | failure | DEP-LMS-01 | EIMS does not respond | `503 LMS-SYS-001` with flow reference | API, E2E |

##### 3.2.5.6 Notes, issues & assumptions

1. Open item OI-D06 (UX summary description, screen states and wording) remains open.
2. Open item OI-D08 (whether overlappingTeam is derived on read) is addressed here as derived on read; confirmation stays under OI-D08.

#### 3.2.6 LMS0060 – Approve leave requests (single or group) (Module: LMS, Draft)

##### 3.2.6.1 Purpose, trigger and conditions

LMS0060 lets a Manager (for direct reports, never self) or the HR Admin (for the top-level employee who has no manager) approve one selected leave request or several selected requests together. Each valid request becomes `APPROVED` and locked, while any request that fails validation or was already cancelled or changed stays selected with its own error message.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | A Manager or HR Admin selects one or more `WAITING` rows on Team Leave Approvals (SCR-LMS-03) and clicks Approve selected (UJ-LMS-05, UJ-LMS-07) |
| Pre-conditions | The user is signed in with the Manager or HR Admin role; at least one `WAITING` row is selected with its record version from LMS0050; EIMS and AMS are reachable for the approval-time checks |
| Post-conditions | Each valid selected request has status `APPROVED`, `approver_id` set to the caller, `approved_at` set to UTC now, and `row_version` incremented by 1; an audit entry is written per approved request; `lms.leave-request.approved` is emitted per approved request for in-app notification NOT-LMS-04 to the employee (OI-D01); failed items remain `WAITING` (or their current state) and stay selected on screen with their own error message |

##### 3.2.6.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-03):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | None | Not applicable |
| Manager (PER-02) | Approve on SCR-LMS-03 | Direct reports only (never self); includes waiting requests of deactivated direct reports (BR-LMS-013, BR-LMS-015) |
| HR Admin (PER-03) | Approve on SCR-LMS-03 | Top-level employee with no manager only (BR-LMS-013) |

##### 3.2.6.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-023, FR-LMS-025, FR-LMS-026, FR-LMS-028, FR-LMS-029 |
| BRD business / validation rules | BR-LMS-013, BR-LMS-015, BR-LMS-016, BR-LMS-017, BR-LMS-020, BR-LMS-022 (BR-LMS-003 and BR-LMS-004 re-checked at approval per XF-06 / XF-07) |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD notifications | NOT-LMS-04 (NT-0039) |
| BRD dependencies | DEP-LMS-01 (EIMS), DEP-LMS-02 (AMS) |
| UX | UJ-LMS-05, UJ-LMS-07, SCR-LMS-03 |
| Requirement pack | NT-0029, NT-0031, NT-0032, NT-0035, NT-0036, NT-0039, NT-0043, NT-0044, NT-0046, NT-0050, NT-0051, NT-0052, T-0001 |
| Decisions | D-147 (re-check attendance/joining date at approval; no copy of employee data), ADR-001, ADR-004, ADR-006 (outbox pattern); Part02 anchor §5.6 (XF-06), §5.7 (XF-07), §5.8 (XF-08), §6.1, §6.2, §6.3, §6.4 |
| Related functions – depends on | LMS0050 (supplies the selected rows and versions); LMS0100 (attendance overlap check to AMS, INT-06); EIMS employee details and approver (INT-03, INT-04) |
| Related functions – used by | LMS0050 reloads after approval; LMS0080 displays the approved requests in decision history; LMS0010 shows the approved and locked request to the employee |

##### 3.2.6.4 Navigation & prototype reference

**Navigation:** Menu item for Team Leave Approvals (SCR-LMS-03) > select checkbox(es) > Approve selected.

**Prototype:** not yet produced (UX Journey Index, open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-03.

##### 3.2.6.5 Solution approach

###### 3.2.6.5.1 Design description

The Approve leave requests (single or group) function handles one activity on SCR-LMS-03:

1. Single or bulk approval of selected waiting requests

**Single or bulk approval of selected waiting requests**

1. The approver selects one or more `WAITING` leave requests using row checkboxes and clicks Approve selected (FR-LMS-023).
2. The UI calls: [API-LMS-07 : POST /api/lms/v1/leave-requests/approve (Purpose : Approve one or more selected waiting leave requests independently, returning per-item results)]
3. DB entity: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. For each item independently, the service checks caller scope (direct report or top-level employee; never self, BR-LMS-013, BR-LMS-020), current status (`WAITING`), and optimistic-lock version (FR-LMS-025, BR-LMS-016). It also re-checks date of joining (INT-03, XF-07) and attendance overlap via LMS0100 (INT-06, XF-06, D-147).
5. Valid items transition to `APPROVED` (locked), write an audit entry, and emit `lms.leave-request.approved` for NOT-LMS-04. Failed items return their own error so they stay selected on screen with their message while valid items succeed (FR-LMS-026, BR-LMS-017).

###### 3.2.6.5.2 Design notes

1. **Bulk response envelope (Part02 anchor §6.1).** Always returns `200 OK` when the request payload itself is valid, with `{ results: [ { id, outcome: "done" | "failed", version, error } ] }`. This lets valid items succeed while failed items keep their individual error messages and stay selected (FR-LMS-026, BR-LMS-017).
2. **Per-item local transaction.** Each item runs in its own local transaction so a failure (e.g. cancelled by the employee, version mismatch, or overlap found) rolls back only that item.
3. **Cancelled while page was open (FR-LMS-025, BR-LMS-016).** If the employee cancelled a request after SCR-LMS-03 loaded, its status is `CANCELLED` (and version incremented). That item fails with `LMS-BUS-001` or `LMS-CON-001` and a clear message; the UI removes it from the pending list on reload.
4. **Approval-time re-check (D-147, XF-06, XF-07).** Two simultaneous submissions (leave + attendance) or a concurrent joining-date change are caught here by re-checking EIMS `dateOfJoining` and AMS attendance overlap (LMS0100) before approving.

###### 3.2.6.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Manager / HR Admin
  participant F as LMS frontend
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  participant E as EIMS
  participant A as AMS (via LMS0100)
  U->>F: Select request(s) & click Approve selected
  F->>G: POST /api/lms/v1/leave-requests/approve (items[{id, version}])
  G->>L: Request with user token relayed
  L->>E: Resolve caller scope (INT-04)
  loop For each item independently
    L->>D: Check id, scope, status == WAITING, version match
    L->>E: Re-check dateOfJoining (INT-03)
    L->>A: Re-check attendance overlap (INT-06, LMS0100)
    alt Valid
      L->>D: Update status = APPROVED, approver_id, approved_at, row_version+1; insert AUDIT_ENTRY & outbox event (local tx)
    else Failed (cancelled / version / scope / overlap)
      L-->>L: Record outcome = "failed" with item error
    end
  end
  L-->>F: 200 OK ({ results[] })
  F-->>U: Toast success for done items; keep failed items selected with errors

```

Cross-service and asynchronous steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Approver scope (INT-04) and `dateOfJoining` (INT-03) | Read only |
| 2 | Sync call, service token | LMS → AMS (LMS0100) | Attendance on dates (INT-06, `API-AMS-12`) | Read only; fail-closed per item |
| 3 | Event | LMS → Notification consumer (OI-D01) | `lms.leave-request.approved` (NOT-LMS-04) | Outbox in the same local transaction per approved item |

###### 3.2.6.5.4 Frontend

1. Reuses shared design system bulk-selection bar, toast and error panel (Part02 anchor §6.5).
2. Sends `{ items: [ { id, version } ] }` for all checked rows.
3. On `200 OK`, shows `"Selected leave request(s) approved."` when items succeed, removes `done` and `CANCELLED` rows on reload of LMS0050, and keeps any `failed` rows selected with their individual error messages displayed (FR-LMS-025, FR-LMS-026).

###### 3.2.6.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-07 | Approve leave requests | POST /api/lms/v1/leave-requests/approve | Approve one or multiple selected waiting leave requests | `items[]`: `{ id (uuid), version (integer) }` | `results[]`: `{ id, outcome ("done" | "failed"), version, error }` | Manager, HR Admin |

Server-side steps and rules:

1. Validates non-empty `items[]`, verifies Manager or HR Admin role, resolves current approval scope from EIMS (INT-04).
2. Processes each item in its own local transaction: verifies scope (BR-LMS-013, BR-LMS-020), `status == WAITING`, `row_version == version`, re-checks `dateOfJoining` (INT-03) and attendance overlap (LMS0100 / INT-06), updates `status = 'APPROVED'`, sets `approver_id`, `approved_at`, `updated_by`, `updated_at`, increments `row_version`, inserts `AUDIT_ENTRY`, and writes outbox event `lms.leave-request.approved`.
3. Activity log steps: `validated`, `scope-resolved`, `item-checked`, `saved` (or `item-failed`), `audit-written`, `outbox-written`, `returned`.

###### 3.2.6.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R, U | Read row for status/version/scope check; update `status = APPROVED`, `approver_id`, `approved_at`, `row_version + 1` |
| AUDIT_ENTRY | C | Insert status-change audit row (`WAITING` → `APPROVED`, process `API-LMS-07`) per approved item |

###### 3.2.6.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Part02 anchor §6.1 (empty list / invalid uuid / missing version) | API | LMS-VAL-005 | 400 | Invalid approval request payload |
| BR-LMS-016 / BR-LMS-011 (request no longer `WAITING`, e.g. cancelled) | API (per-item) | LMS-BUS-001 | 200 (item failed) | This leave request is no longer waiting for approval (it may have been cancelled). |
| BR-LMS-003 (re-check: start date before joining date) | API (per-item) | LMS-BUS-003 | 200 (item failed) | Leave request cannot start before the employee's date of joining. |
| BR-LMS-004 (re-check: overlapping attendance) | API (per-item) | LMS-BUS-004 | 200 (item failed) | Selected dates overlap existing attendance. |
| Part02 anchor §6.1 (version mismatch) | API (per-item) | LMS-CON-001 | 200 (item failed) | This leave request has already been updated. Please refresh. |
| BR-LMS-013, BR-LMS-020 (outside scope / missing) | API (per-item) | LMS-ACC-001 | 200 (item failed) | "You don't have access to this page." |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| DEP-LMS-01 (EIMS unavailable) | API | LMS-SYS-001 | 503 | Generic message plus "Reference: " |
| DEP-LMS-02 (AMS unavailable during re-check) | API (per-item) | LMS-SYS-003 | 200 (item failed) | Could not verify attendance overlap. Please try again later. |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: " |

###### 3.2.6.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-07: Manager or HR Admin role; Manager may approve only direct reports (never self); HR Admin may approve only the top-level employee |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1 |
| Logging rule | Log caller role, item count, per-item outcomes and duration; do not log employee names |

###### 3.2.6.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Each item approved (API-LMS-07) | NOT-LMS-04 via `lms.leave-request.approved` (OI-D01) | Entry, per-item result, completed steps and exit with duration and flow reference | `record_type`: `LEAVE_REQUEST`, `record_id`: `id`, `field`: `status`, `old_value`: `WAITING`, `new_value`: `APPROVED`, `process`: `API-LMS-07`, `changed_by`: approver Employee Id / Admin user name, `changed_at`: UTC |

###### 3.2.6.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0060-S01 | Approve single waiting request | positive | FR-LMS-023 | One `WAITING` direct-report request selected | Status becomes `APPROVED` and locked; audit and outbox event written | API, E2E |
| LMS0060-S02 | Bulk approve multiple requests with one cancelled | concurrency | FR-LMS-025, FR-LMS-026 | Two requests selected; one was cancelled after page load | Valid request succeeds (`done`); cancelled request fails (`failed`), is removed on refresh, and displays a clear message | API, E2E |
| LMS0060-S03 | Bulk approve with one failing AMS check | failure | FR-LMS-026, DEP-LMS-02 | AMS check fails for one item | Valid items succeed; failed item stays selected with `LMS-SYS-003` | API |
| LMS0060-S04 | Former manager tries to approve reassigned request | negative | FR-LMS-029, BR-LMS-020 | Employee moved to a new manager in EIMS | Item fails with `LMS-ACC-001` | API |
| LMS0060-S05 | Manager tries to approve own request | negative | BR-LMS-013 | Request belongs to the caller | Item fails with `LMS-ACC-001` | API |
| LMS0060-S06 | Employee calls approve API | negative | BRD §4.2 | Caller has Employee role | `403 LMS-ACC-002` | API |

##### 3.2.6.6 Notes, issues & assumptions

1. Open item OI-D01 (notification consumer for NOT-LMS-04 / `lms.leave-request.approved`) remains open.
2. Approved leave of a deactivated employee remains unchanged with no effect on wages (BR-LMS-015, NT-0044).

#### 3.2.7 LMS0070 – Reject a leave request (Module: LMS, Draft)

##### 3.2.7.1 Purpose, trigger and conditions

LMS0070 lets a Manager (for direct reports, never self) or the HR Admin (for the top-level employee who has no manager) reject one waiting leave request at a time, requiring remarks of up to 500 characters so the employee knows what to fix before resubmitting.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | A Manager or HR Admin selects Reject on a single `WAITING` row in Team Leave Approvals (SCR-LMS-03), enters remarks (up to 500 characters), and confirms (UJ-LMS-05, UJ-LMS-07) |
| Pre-conditions | The user is signed in with the Manager or HR Admin role; the request is in the caller's approval scope (direct report, never self; or top-level employee for HR Admin); its stored status is `WAITING` and its record version matches the version loaded by LMS0050 |
| Post-conditions | The request status is `REJECTED`, `approver_id` is set to the caller, `approved_at` (decision time) is set to UTC now, `remarks` stores the rejection reason, and `row_version` is incremented by 1; an audit entry is written with the remarks; `lms.leave-request.rejected` is emitted for in-app notification NOT-LMS-05 to the employee (OI-D01) |

##### 3.2.7.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-03):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | None | Not applicable |
| Manager (PER-02) | Approve on SCR-LMS-03 | Direct reports only (never self); includes waiting requests of deactivated direct reports (BR-LMS-013, BR-LMS-015) |
| HR Admin (PER-03) | Approve on SCR-LMS-03 | Top-level employee with no manager only (BR-LMS-013) |

##### 3.2.7.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-024, FR-LMS-025, FR-LMS-028, FR-LMS-029 |
| BRD business / validation rules | BR-LMS-013, BR-LMS-015, BR-LMS-016, BR-LMS-018, BR-LMS-020, BR-LMS-022 |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD notifications | NOT-LMS-05 (NT-0039) |
| BRD dependencies | DEP-LMS-01 (EIMS) |
| UX | UJ-LMS-05, UJ-LMS-07, SCR-LMS-03 |
| Requirement pack | NT-0030, NT-0031, NT-0032, NT-0035, NT-0039, NT-0043, NT-0046, NT-0050, NT-0051, NT-0052, T-0001 |
| Decisions | D-147 (no copy of employee data), ADR-001, ADR-004, ADR-006 (outbox pattern); Part02 anchor §5.8 (XF-08), §6.1, §6.2, §6.3, §6.4 |
| Related functions – depends on | LMS0050 (supplies the row and version); EIMS approver scope (INT-04) |
| Related functions – used by | LMS0050 reloads after rejection; LMS0080 displays the rejected request and remarks in decision history; LMS0010 shows the rejection details to the employee; LMS0040 lets the employee edit and resubmit |

##### 3.2.7.4 Navigation & prototype reference

**Navigation:** Menu item for Team Leave Approvals (SCR-LMS-03) > row action Reject > enter remarks (up to 500 characters) > confirm > stays on SCR-LMS-03.

**Prototype:** not yet produced (UX Journey Index, open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-03. Whether the remarks box appears in a pop-up dialog or inline on the row is BRD open item OI-02 (design open item OI-D09).

##### 3.2.7.5 Solution approach

###### 3.2.7.5.1 Design description

The Reject a leave request function handles one activity on SCR-LMS-03:

1. Single request rejection with required remarks

**Single request rejection with required remarks**

1. The approver selects Reject on a single `WAITING` request and enters required remarks of up to 500 characters (FR-LMS-024, BR-LMS-018, BRD open item OI-02). There is no bulk rejection.
2. On confirmation, the UI calls: [API-LMS-08 : POST /api/lms/v1/leave-requests/{id}/reject (Purpose : Reject one waiting leave request with required remarks up to 500 characters)]
3. DB entity: [LEAVE_REQUEST], [AUDIT_ENTRY]
4. The service resolves the caller's current approval scope from EIMS (INT-04; BR-LMS-013, BR-LMS-020), validates non-empty remarks (max 500 characters), checks status (`WAITING`) and optimistic-lock version (FR-LMS-025, BR-LMS-016), transitions status to `REJECTED` with `approver_id`, `approved_at` and `remarks`, writes the audit entry, and emits `lms.leave-request.rejected` for NOT-LMS-05.

###### 3.2.7.5.2 Design notes

1. **Single action sub-resource.** Rejection is always one request at a time (`POST /{id}/reject`), per BR-LMS-018 and Part02 anchor §6.1 / BR-CMN-12.
2. **Remarks validation.** Trimmed remarks must be between 1 and 500 characters (`400 LMS-VAL-006`).
3. **Cancelled while page was open (FR-LMS-025, BR-LMS-016).** If the employee cancelled the request after SCR-LMS-03 loaded, the call returns `422 LMS-BUS-001` (or `409 LMS-CON-001` on version mismatch); the UI shows a clear message and reloads LMS0050 so the cancelled row disappears.
4. **Approver scope checked fresh (D-147, BR-LMS-020).** If the employee's manager changed in EIMS, the former manager receives a neutral `404 LMS-ACC-001`.

###### 3.2.7.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Manager / HR Admin
  participant F as LMS frontend
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  participant E as EIMS
  U->>F: Click Reject, enter remarks (<=500 chars) & confirm
  F->>G: POST /api/lms/v1/leave-requests/{id}/reject (version, remarks)
  G->>L: Request with user token relayed
  L->>E: Resolve caller scope (INT-04)
  alt Valid & in scope
    L->>D: Check id, scope, status == WAITING, version match
    L->>D: Update status = REJECTED, approver_id, approved_at, remarks, row_version+1; insert AUDIT_ENTRY & outbox event (local tx)
    L-->>F: 200 OK (updated request)
    F-->>U: Toast "Leave request rejected." & reload LMS0050
  else Remarks missing or >500 chars
    L-->>F: 400 LMS-VAL-006
  else Cancelled / not WAITING / version mismatch
    L-->>F: 422 LMS-BUS-001 (or 409 LMS-CON-001)
    F-->>U: Show message & reload LMS0050
  else Outside scope / missing
    L-->>F: 404 LMS-ACC-001
  else EIMS unavailable
    L-->>F: 503 LMS-SYS-001 with flow reference
  end

```

Cross-service and asynchronous steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Approver scope (INT-04) | Read only |
| 2 | Event | LMS → Notification consumer (OI-D01) | `lms.leave-request.rejected` (NOT-LMS-05) | Outbox in the same local transaction as the update |

###### 3.2.7.5.4 Frontend

1. Uses shared design system dialog/remarks control (max 500 characters with counter, Part02 anchor §6.5; placement per OI-D09 / BRD OI-02), toast and error panel.
2. Sends `{ version, remarks }` for the single selected row.
3. On `200 OK`, shows `"Leave request rejected."` and reloads LMS0050. On `409` or `422`, shows the message and reloads LMS0050 so any cancelled request is removed.

###### 3.2.7.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-08 | Reject leave request | POST /api/lms/v1/leave-requests/{id}/reject | Reject one waiting leave request with required remarks | Path: `id` (uuid); Body: `version` (integer), `remarks` (string, 1–500 chars) | `id`, `status` (`REJECTED`), `managerRemarks`, `decidedBy`, `decidedAt`, `version` | Manager, HR Admin |

Server-side steps and rules:

1. Validates `id`, `version`, and trimmed `remarks` (1–500 chars); verifies Manager or HR Admin role; resolves current approval scope from EIMS (INT-04).
2. In one local transaction: verifies record is in scope (BR-LMS-013, BR-LMS-020), `status == WAITING`, `row_version == version`; updates `status = 'REJECTED'`, `approver_id`, `approved_at`, `remarks`, `updated_by`, `updated_at`, increments `row_version`; inserts `AUDIT_ENTRY` (including remarks); writes outbox event `lms.leave-request.rejected`.
3. Activity log steps: `validated`, `scope-resolved`, `status-checked`, `saved`, `audit-written`, `outbox-written`, `returned`.

###### 3.2.7.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R, U | Read row for status/version/scope check; update `status = REJECTED`, `approver_id`, `approved_at`, `remarks`, `row_version + 1` |
| AUDIT_ENTRY | C | Insert status-change audit row (`WAITING` → `REJECTED` with remarks, process `API-LMS-08`) |

###### 3.2.7.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-LMS-018 (remarks required, max 500 chars) | UI, API | LMS-VAL-006 | 400 | Please provide rejection remarks (maximum 500 characters). |
| BR-LMS-016 / BR-LMS-011 (request no longer `WAITING`, e.g. cancelled) | API | LMS-BUS-001 | 422 | This leave request is no longer waiting for approval (it may have been cancelled). |
| Part02 anchor §6.1 (version mismatch) | API | LMS-CON-001 | 409 | This leave request has already been updated. Please refresh. |
| BR-LMS-013, BR-LMS-020 (outside scope / missing) | API, DB | LMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| DEP-LMS-01 (EIMS unavailable) | API | LMS-SYS-001 | 503 | Generic message plus "Reference: " |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: " |

###### 3.2.7.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-08: Manager or HR Admin role; Manager may reject only direct reports (never self); HR Admin may reject only the top-level employee |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1 |
| Logging rule | Log request id, status transition, version and outcome; do not log employee names or rejection remarks |

###### 3.2.7.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Reject succeeds (API-LMS-08) | NOT-LMS-05 via `lms.leave-request.rejected` (includes remarks, OI-D01) | Entry, completed steps and exit with duration and flow reference | `record_type`: `LEAVE_REQUEST`, `record_id`: `id`, `field`: `status`, `old_value`: `WAITING`, `new_value`: `REJECTED`, `remarks` (new value), `process`: `API-LMS-08`, `changed_by`: approver Employee Id / Admin user name, `changed_at`: UTC |

###### 3.2.7.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0070-S01 | Reject single waiting request with remarks | positive | FR-LMS-024 | Direct-report `WAITING` request; valid remarks entered | `200 OK`, status `REJECTED`, remarks saved, audit and outbox event written | API, E2E |
| LMS0070-S02 | Reject without remarks or >500 characters | negative | BR-LMS-018 | Empty or 501-character remarks | `400 LMS-VAL-006` | API, E2E |
| LMS0070-S03 | Employee cancels while page open | concurrency | FR-LMS-025, BR-LMS-016 | Request cancelled after SCR-LMS-03 loaded | `422 LMS-BUS-001` or `409 LMS-CON-001`; row removed on reload | API, E2E |
| LMS0070-S04 | Former manager tries to reject reassigned request | negative | FR-LMS-029, BR-LMS-020 | Employee moved to a new manager | Neutral `404 LMS-ACC-001` | API |
| LMS0070-S05 | Manager tries to reject own request | negative | BR-LMS-013 | Request belongs to caller | Neutral `404 LMS-ACC-001` | API |
| LMS0070-S06 | Employee calls reject API | negative | BRD §4.2 | Caller has Employee role | `403 LMS-ACC-002` | API |

##### 3.2.7.6 Notes, issues & assumptions

1. Open item OI-D01 (notification consumer for NOT-LMS-05 / `lms.leave-request.rejected`) remains open.
2. Open item OI-D09 (BRD OI-02: pop-up dialog vs inline remarks box) remains open.

#### 3.2.8 LMS0080 – View leave decision history (Module: LMS, Draft)

##### 3.2.8.1 Purpose, trigger and conditions

LMS0080 lets a Manager review the history of decided leave requests (`APPROVED` and `REJECTED`) for their direct reports, showing the decision, decider, decision date, and remarks, with inactive team members still appearing and marked as inactive, filtered by team member, leave type, and date range.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | A Manager opens Leave Decision History (SCR-LMS-04) or changes a filter or page (UJ-LMS-06) |
| Pre-conditions | The user is signed in with the Manager role; EIMS is reachable to resolve direct reports (including inactive ones) and employee names |
| Post-conditions | None. The function only reads: no status changes, no event, no audit entry |

##### 3.2.8.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-04):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | None | Not applicable |
| Manager (PER-02) | Read on SCR-LMS-04 | Direct reports only (never self), including inactive team members marked as inactive (BR-LMS-013, BR-LMS-021) |
| HR Admin (PER-03) | None | Not applicable (BRD open item OI-03 / design open item OI-D09 regarding HR Admin read access for the top-level employee) |

##### 3.2.8.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-030, FR-LMS-031 |
| BRD business / validation rules | BR-LMS-013, BR-LMS-021, BR-LMS-022 |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD report | RPT-LMS-01 (Leave Decision History) |
| BRD dependencies | DEP-LMS-01 (EIMS) |
| UX | UJ-LMS-06, SCR-LMS-04 |
| Requirement pack | NT-0031, NT-0033, NT-0034, NT-0050, NT-0051, NT-0052, T-0001 |
| Decisions | D-147 (no copy of employee data), ADR-001, ADR-004; Part02 anchor §6.1, §6.3, §6.4 |
| Related functions – depends on | EIMS employee details and direct reports (INT-03, INT-04) |
| Related functions – used by | None |

##### 3.2.8.4 Navigation & prototype reference

**Navigation:** Menu item for Leave Decision History (SCR-LMS-04), registered by the LMS package under `/lms` (Part02 anchor §6.5).

**Prototype:** not yet produced (UX Journey Index, open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-04.

##### 3.2.8.5 Solution approach

###### 3.2.8.5.1 Design description

The View leave decision history function lets the Manager work with the following sections on SCR-LMS-04:

1. Filters
2. Decision history table

**Filters**

1. Three optional filters: team member, leave type (`CASUAL`, `SICK`, `EARNED`), and date range (`from` and `to`, inclusive) (FR-LMS-031). Changing any filter reloads the list from page 1.

**Decision history table**

1. Lists decided leave requests (`APPROVED`, `REJECTED`) for the Manager's direct reports (including inactive team members, marked as inactive; FR-LMS-030, BR-LMS-021), showing employee name (with inactive indicator), leave type, date range, decision badge (text + colour, never colour alone; BR-LMS-022, NFR-LMS-03), decider name, decision date, and manager remarks.
2. Data is fetched via API: [API-LMS-09 : GET /api/lms/v1/leave-history (Purpose : One page of decided leave requests for the caller's direct reports, filtered by team member, leave type and date range)]
3. DB entity: [LEAVE_REQUEST]; employee names, active/inactive status, and decider names are read from EIMS (INT-03), never copied into LMS.

###### 3.2.8.5.2 Design notes

1. **Direct-report scope including inactive members (BR-LMS-021).** LMS calls EIMS (INT-04) to obtain the Manager's direct reportees including inactive ones (excluding self per BR-LMS-013), and fetches active/inactive flags and names via INT-03.
2. **Date range filter semantics.** Following Part02 anchor §6.1, `from` and `to` are inclusive ISO dates (`yyyy-mm-dd`) with `from <= to`.
3. **Paging.** Server-side paging applies (`page` from 1, `size` default 25, max 100; Part02 anchor §6.1). Default order is decision date (`approved_at`), newest first, with record `id` as tie-break.
4. **No fallback when EIMS cannot be reached.** Returns `503 LMS-SYS-001` with the flow reference (Part02 anchor §5.8).

###### 3.2.8.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Manager
  participant F as LMS frontend
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  participant E as EIMS
  U->>F: Open Leave Decision History / apply filters
  F->>G: GET /api/lms/v1/leave-history (employeeId, type, from, to, page, size)
  G->>L: Request with user token relayed
  L->>E: Get direct reports (incl. inactive) & names (INT-03, INT-04)
  alt EIMS unavailable
    L-->>F: 503 LMS-SYS-001 with flow reference
    F-->>U: Error panel with Retry
  else Scope resolved
    L->>D: Query APPROVED / REJECTED requests in scope (filtered, paged)
    L->>E: Resolve distinct decider names (INT-03)
    L-->>F: 200 OK (items with isEmployeeActive, deciderName)
    F-->>U: Render history table (marking inactive members)
  end

```

Cross-service steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Direct reports including inactive (INT-04) and employee/decider details (INT-03) | Read only |

###### 3.2.8.5.4 Frontend

1. Uses shared design system filter toolbar, table, status badge with text (never colour alone, BR-LMS-022, NFR-LMS-03), empty state, loading indicator, and error panel with Retry and `Reference: <flow reference>` (Part02 anchor §6.5).
2. Inactive team members are displayed with an explicit `"Inactive"` text marker next to their name (BR-LMS-021).
3. Designed for 1366 px wide screens in current Chrome and Edge (T-0001).

###### 3.2.8.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-09 | List leave decision history | GET /api/lms/v1/leave-history | One page of decided leave requests for direct reports, filtered by team member, leave type and date range | `employeeId`, `type` (`CASUAL`, `SICK`, `EARNED`), `from`, `to` (`yyyy-mm-dd`), `page`, `size` – all optional | `items[]`: `id`, `employeeId`, `employeeName`, `isEmployeeActive`, `type`, `startDate`, `endDate`, `days`, `status` (`APPROVED`, `REJECTED`), `decidedBy` (name), `decidedAt`, `managerRemarks`; `page`, `size`, `totalItems` | Manager |

Server-side steps and rules:

1. Validates query parameters (`type`, `from <= to`, `page`, `size`), verifies Manager role, resolves direct reports including inactive from EIMS (INT-04, excluding self). If `employeeId` is supplied and not in the Manager's direct reports, returns an empty page (or neutral `404 LMS-ACC-001` depending on policy).
2. Queries `LEAVE_REQUEST` for `status IN ('APPROVED', 'REJECTED')`, resolves decider names via INT-03, returns paged response ordered by `approved_at` descending.
3. Activity log steps: `validated`, `scope-resolved`, `queried`, `names-resolved`, `returned`.

###### 3.2.8.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | Fetch decided (`APPROVED`, `REJECTED`) requests for resolved direct reports with optional filters and paging |
| AUDIT_ENTRY | – | Not touched (read only) |

###### 3.2.8.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-LMS-001 (`type` values) | UI, API | LMS-VAL-001 | 400 | Invalid leave type filter |
| Part02 anchor §6.1 (`from <= to`, paging bounds) | API | LMS-VAL-007 | 400 | Invalid date range or paging parameters |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| DEP-LMS-01 (EIMS unavailable) | API | LMS-SYS-001 | 503 | Generic message plus "Reference: " |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: " |

###### 3.2.8.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-09: Manager role only (per BRD §4.2; OI-D09 / BRD OI-03 tracks HR Admin access); scope restricted to direct reports (including inactive), never self |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1 |
| Logging rule | Log caller role, filters applied (type/dates), result count and duration; do not log employee names or remarks |

###### 3.2.8.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Open or filter Leave Decision History (API-LMS-09) | None | One record per call with completed steps and duration | None (read only) |

###### 3.2.8.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0080-S01 | Manager views decision history | positive | FR-LMS-030 | Direct reports have `APPROVED` and `REJECTED` requests | Returns decision, decider name, decision date and remarks ordered newest first | API, E2E |
| LMS0080-S02 | Inactive team member appears marked inactive | edge | BR-LMS-021 | An inactive direct report has past decided leave | Row appears with `"Inactive"` marker | API, E2E |
| LMS0080-S03 | Filter by team member, leave type and date range | positive | FR-LMS-031 | Multiple team members, types and dates exist | Returns only matching decided requests | API, E2E |
| LMS0080-S04 | Invalid date range (`from > to`) | negative | Part02 anchor §6.1 | `from` is after `to` | `400 LMS-VAL-007` | API |
| LMS0080-S05 | Employee or HR Admin calls history API | negative | BRD §4.2 | Caller has Employee or HR Admin role | `403 LMS-ACC-002` | API |
| LMS0080-S06 | EIMS unavailable | failure | DEP-LMS-01 | EIMS does not respond | `503 LMS-SYS-001` with flow reference | API, E2E |

##### 3.2.8.6 Notes, issues & assumptions

1. Open item OI-D09 (BRD OI-03: whether HR Admin should also have access to Leave Decision History for the top-level employee) remains open.
2. Open item OI-D06 (UX summary description, screen states and wording) remains open.

#### 3.2.9 LMS0090 – Provide leave dashboard data (Module: LMS, Draft)

##### 3.2.9.1 Purpose, trigger and conditions

LMS0090 provides the LMS dashboard card data composed by the shell on Home (SCR-SH-03) and the pending approval count used in the approvals inbox / menu (SCR-SH-04, SCR-SH-00). Depending on the signed-in role, it returns the Employee's or Manager's approved leave days for the current month, waiting leave requests with the approver's name, actionable to-do items (such as rejected requests to fix and waiting requests), and (for Manager and HR Admin) the count of leave requests waiting for their approval.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The Shell opens Home (SCR-SH-03) or Approvals (SCR-SH-04) and requests the LMS card data (UJ-LMS-08; Part02 anchor §5.5 XF-05) |
| Pre-conditions | The user is signed in with the Employee, Manager, or HR Admin role; EIMS is reachable when approver names or approval scopes must be resolved |
| Post-conditions | None. The function only reads: no status changes, no event, no audit entry |

##### 3.2.9.2 Actor & data scope

Per role × screen access matrix (module BRD §4.2, SCR-LMS-05):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (PER-01) | Read on SCR-LMS-05 | Own waiting requests (with approver name), own approved leave days this month, and own to-do items (rejected requests to fix, waiting requests) |
| Manager (PER-02) | Read on SCR-LMS-05 | Own approved leave days this month and to-do items; count of `WAITING` leave requests for direct reports only (never self) |
| HR Admin (PER-03) | Read on SCR-LMS-05 | Count of `WAITING` leave requests for the top-level employee with no manager only (BR-LMS-013) |

##### 3.2.9.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-032, FR-LMS-033, FR-LMS-034 |
| BRD business / validation rules | BR-LMS-013, BR-LMS-022 (BR-LMS-002 for full calendar days; BR-LMS-010 for day-in-period counting; BR-LMS-020 for current manager scope) |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02, NFR-LMS-03 |
| BRD widgets, dependencies | WDG-LMS-02, WDG-LMS-03, WDG-LMS-04, WDG-LMS-05, DEP-LMS-01 (EIMS) |
| UX | UJ-LMS-08, SCR-LMS-05 (composed into shell SCR-SH-03 / SCR-SH-04 / SCR-SH-00 per Part02 anchor §5.5, §6.5) |
| Requirement pack | NT-0040, NT-0041, NT-0042, NT-0050, NT-0051, NT-0052, T-0001 |
| Decisions | D-147 (no copy of employee data), ADR-001 (shell composition), ADR-004 (gateway session); Part02 anchor §5.5 (XF-05), §6.1, §6.3, §6.4, §6.5 |
| Related functions – depends on | EIMS employee details and approver/direct-reports scope (INT-03, INT-04; EIMS0170 and EIMS0180 in Part02 anchor §5.5) |
| Related functions – used by | Shell SH0020 (Home dashboard), SH0030 (pending count in menu), SH0040 (Approvals inbox) |

##### 3.2.9.4 Navigation & prototype reference

**Navigation:** Home (SCR-SH-03) > LMS Dashboard Widgets card (SCR-LMS-05). Selecting an item navigates to My Leave (SCR-LMS-01) for own requests or Team Leave Approvals (SCR-LMS-03) for pending approvals.

**Prototype:** not yet produced (UX Journey Index, open item OI-D06). UX summary: `sia/runs/RUN-001/docs/01-ux/PMS-UXS-LMS-r0.3.md`, SCR-LMS-05.

##### 3.2.9.5 Solution approach

###### 3.2.9.5.1 Design description

The Provide leave dashboard data function supplies the following widgets composed into the shell dashboard (SCR-LMS-05):

1. Leave days approved this month (Employee, Manager)
2. Waiting requests with approver name and to-do list (Employee, Manager)
3. Pending leave approvals count (Manager, HR Admin)

**Leave dashboard card and approval count**

1. Returns the caller's approved leave days falling in the current calendar month (IST), the list of own `WAITING` requests with the resolved approver name (FR-LMS-032, WDG-LMS-02), and actionable to-do items such as `REJECTED` requests to fix and `WAITING` requests (FR-LMS-033, WDG-LMS-03, WDG-LMS-04).
2. For Manager and HR Admin roles, returns the count of `WAITING` leave requests awaiting their decision (FR-LMS-034, WDG-LMS-05).
3. Data is fetched via API: [API-LMS-10 : GET /api/lms/v1/dashboard (Purpose : Provide the LMS dashboard card metrics, waiting requests with approver name, to-do items, and pending approvals count for the signed-in user)]
4. DB entity: [LEAVE_REQUEST]; approver names and reporting-line scope are read from EIMS (INT-03, INT-04), never stored or cached in LMS (D-147; Part02 anchor §5.5).

###### 3.2.9.5.2 Design notes

1. **Independent card failure (Part02 anchor §5.5, §6.5).** The shell calls LMS0090 in parallel with EIMS, AMS and SMS dashboard APIs. If LMS or EIMS is unavailable, only the LMS card shows `"Couldn't load"` with Retry and `Reference: <flow reference>`; the other dashboard cards continue to render.
2. **Fresh reads, no cache.** Per Part02 anchor §5.5 and D-147, metrics and counts are computed fresh from `LEAVE_REQUEST` on every call; no summary table or cache server is used in the POC.
3. **Current-month approved days.** Counted in IST calendar days (inclusive of endpoints), counting only the days that fall within the current calendar month (consistent with BR-LMS-002 and BR-LMS-010).
4. **Approver and scope resolution.** When the Employee or Manager has `WAITING` own requests, LMS resolves the current approver (INT-04) and name (INT-03). For Manager and HR Admin pending approval counts, LMS resolves direct reports (excluding self) or the top-level employee from EIMS (INT-04).

###### 3.2.9.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager / HR Admin
  participant SH as Shell (SCR-SH-03)
  participant G as API gateway
  participant L as LMS service
  participant D as LMS database
  participant E as EIMS
  U->>SH: Open Home / Dashboard
  SH->>G: GET /api/lms/v1/dashboard
  G->>L: Request with user token relayed
  L->>D: Query own approved days this month, WAITING & REJECTED own requests
  opt Own WAITING requests > 0
    L->>E: Resolve approver (INT-04) & name (INT-03)
  end
  opt Caller is Manager or HR Admin
    L->>E: Resolve approval scope (INT-04)
    L->>D: Count WAITING requests in approval scope
  end
  alt EIMS unavailable when needed
    L-->>SH: 503 LMS-SYS-001 with flow reference
    SH-->>U: Show "Couldn't load" with Retry on LMS card only
  else Success
    L-->>SH: 200 OK (dashboard card payload)
    SH-->>U: Render LMS widgets & to-do items
  end

```

Cross-service steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Approver and approval scope (INT-04) and approver name (INT-03) | Read only |

###### 3.2.9.5.4 Frontend

1. Uses shared design system card, metric tile, list, status badge with text (never colour alone, BR-LMS-022, NFR-LMS-03), loading indicator, empty state and error panel with Retry and `Reference: <flow reference>` (Part02 anchor §6.5).
2. Clicking a to-do item or waiting request navigates to SCR-LMS-01; clicking the pending approvals count navigates to SCR-LMS-03 (or SCR-SH-04 Approvals inbox).
3. Designed for 1366 px wide screens in current Chrome and Edge (T-0001).

###### 3.2.9.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-LMS-10 | Get leave dashboard card | GET /api/lms/v1/dashboard | Return LMS dashboard metrics, waiting requests with approver name, to-do items, and pending approvals count | None | `approvedDaysThisMonth`, `waitingRequests[]` (`id`, `type`, `startDate`, `endDate`, `days`, `approverName`), `todos[]` (`kind`, `id`, `label`, `targetScreen`), `pendingApprovalsCount` (Manager / HR Admin) | Employee, Manager, HR Admin |

Server-side steps and rules:

1. Reads caller's role and Employee Id from the relayed token.
2. For Employee and Manager: queries `LEAVE_REQUEST` for approved days in the current IST month, own `WAITING` requests, and own `REJECTED` requests (for the to-do list). Calls EIMS (INT-04, INT-03) only when own `WAITING` count > 0.
3. For Manager and HR Admin: resolves approval scope from EIMS (INT-04, excluding self per BR-LMS-013) and counts `WAITING` requests in scope.
4. Activity log steps: `validated`, `own-metrics-queried`, `approver-resolved` (when needed), `approval-scope-resolved` (Manager/Admin), `approval-count-queried` (Manager/Admin), `returned`.

###### 3.2.9.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | R | Read own approved days this month, own `WAITING` and `REJECTED` requests, and count `WAITING` requests in approval scope |
| AUDIT_ENTRY | – | Not touched (read only) |

###### 3.2.9.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BRD §4.2 (role × screen matrix) | API | LMS-ACC-002 | 403 | "You don't have access to this page." |
| DEP-LMS-01 (EIMS unavailable) | API | LMS-SYS-001 | 503 | Generic message plus "Reference: " |
| – | API | LMS-SYS-002 | 500 | Generic message plus "Reference: " |

###### 3.2.9.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-LMS-10: Employee, Manager, or HR Admin role; own metrics scoped to token Employee Id; approval count scoped to direct reports (Manager, never self) or top-level employee (HR Admin) |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8; at rest as Part01 §16.1 |
| Logging rule | Log caller role, counts returned and duration; do not log employee or approver names |

###### 3.2.9.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Open Home / Dashboard (API-LMS-10) | None | One record per call with completed steps and duration | None (read only) |

###### 3.2.9.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0090-S01 | Employee views dashboard with waiting and rejected requests | positive | FR-LMS-032, FR-LMS-033 | Employee has approved leave this month, 1 `WAITING` and 1 `REJECTED` request | Returns monthly approved days, waiting request with approver name, and to-do items for both | API, E2E |
| LMS0090-S02 | Manager views dashboard with pending approvals | positive | FR-LMS-033, FR-LMS-034 | Manager has own leave plus 2 `WAITING` direct-report requests | Returns own metrics, to-dos, and `pendingApprovalsCount = 2` | API, E2E |
| LMS0090-S03 | HR Admin views dashboard pending count | positive | FR-LMS-034, BR-LMS-013 | Top-level employee has 1 `WAITING` request | Returns `pendingApprovalsCount = 1` for HR Admin | API, E2E |
| LMS0090-S04 | No waiting own requests and EIMS down (Employee) | edge | DEP-LMS-01 | Employee has 0 `WAITING` requests; EIMS unavailable | Succeeds without calling EIMS | API |
| LMS0090-S05 | EIMS unavailable for Manager approval count | failure | DEP-LMS-01 | Manager calls dashboard; EIMS unavailable | `503 LMS-SYS-001` with flow reference; shell isolates error to LMS card | API, E2E |

##### 3.2.9.6 Notes, issues & assumptions

1. Open item OI-D02 (reconciling API id `API-LMS-10` here vs `API-LMS-11/12` in Part02 anchor §5.5) remains open.
2. Open item OI-D06 (UX summary description, screen states and wording) remains open.

#### 3.2.10 LMS0100 – Check attendance overlap (JOB-LMS-01) (Module: LMS, Draft)

##### 3.2.10.1 Purpose, trigger and conditions

LMS0100 is the backend outbound integration function that checks with AMS whether an employee has submitted or approved attendance on any date within a proposed leave request range. It is called synchronously during leave submission (LMS0030), resubmission (LMS0040), and approval-time re-checking (LMS0060).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Invoked synchronously by LMS0030 (submit), LMS0040 (resubmit), or LMS0060 (approve re-check) |
| Pre-conditions | Valid employee identifier (`employeeId`) and date range (`startDate`, `endDate`, inclusive, `startDate <= endDate`); service-to-service access token available |
| Post-conditions | Returns either no conflicting dates (check passed) or the list of specific conflicting attendance dates; if AMS cannot be reached or fails, fails closed and blocks the calling operation |

##### 3.2.10.2 Actor & data scope

Backend system-to-system function (no direct user screen):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (LMS service) | Internal outbound call (service token, Part01 §9.9) | The single `employeeId` and date range being submitted, resubmitted, or approved |
| Employee (PER-01) | None (indirect via LMS0030 / LMS0040) | Not applicable |
| Manager (PER-02) | None (indirect via LMS0060) | Not applicable |
| HR Admin (PER-03) | None (indirect via LMS0060) | Not applicable |

##### 3.2.10.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-016, FR-LMS-020 (and approval-time re-check supporting FR-LMS-023) |
| BRD business / validation rules | BR-LMS-004, BR-LMS-006 (cross-module BR-CMN-10) |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02 |
| BRD jobs, dependencies | JOB-LMS-01 (Attendance overlap check), DEP-LMS-02 (AMS) |
| UX | UJ-LMS-02, UJ-LMS-04, UJ-LMS-05 (indirect via SCR-LMS-02 and SCR-LMS-03) |
| Requirement pack | NT-0009, NT-0010, NT-0048 |
| Decisions | D-147 (re-check at approval closes concurrent submit race), Part02 anchor §5.6 (XF-06), §6.1 (internal service APIs), §6.3 (error format) |
| Related functions – depends on | AMS internal attendance-on-dates API (AMS0110 / `API-AMS-12`, INT-06 in Part02 anchor §5.6) |
| Related functions – used by | LMS0030 (submit), LMS0040 (resubmit), LMS0060 (approve re-check) |

##### 3.2.10.4 Navigation & prototype reference

**Navigation:** Not applicable – backend integration function invoked by LMS0030, LMS0040, and LMS0060.

**Prototype:** Not applicable (no screen).

##### 3.2.10.5 Solution approach

###### 3.2.10.5.1 Design description

The Check attendance overlap function performs one internal integration step:

1. Outbound attendance overlap query to AMS

**Outbound attendance overlap query to AMS**

1. Given an `employeeId`, `startDate`, and `endDate`, LMS calls the AMS internal API with a service token and the relayed `X-Flow-Ref` and `traceparent` headers: [API-AMS-12 : GET /api/ams/v1/internal/attendance-dates (Purpose : Return any submitted or approved attendance dates for the employee within the given inclusive range)]
2. No LMS database entity is read or written.
3. Draft or Rejected attendance is ignored by AMS (BR-CMN-10). If one or more dates are returned, the calling function blocks the operation with `422 LMS-BUS-004` listing the specific conflicting dates (FR-LMS-016, BR-LMS-004). If AMS cannot be reached or returns an error, the check fails closed with `503 LMS-SYS-003` (FR-LMS-020, BR-LMS-006).

###### 3.2.10.5.2 Design notes

1. **Fail-closed contract (BR-LMS-006, Part01 §8.2 row 7).** The attendance overlap check is never skipped. Any timeout, network failure, or 5xx from AMS blocks submission/resubmission (keeping entered dates on screen and leaving any rejected request `REJECTED`) and fails the individual item during group approval.
2. **Read retry policy (Part02 anchor §6.1).** Because this is a safe read, the HTTP client retries up to 2 times within the Part01 §8.5 timeout budget before failing closed with `503 LMS-SYS-003`.
3. **Internal path protection.** The target AMS endpoint is under `/api/ams/v1/internal/…`, authenticated with a service token and never exposed through the gateway to browsers (Part02 anchor §6.1).
4. **No LMS API created.** LMS0100 is an outbound client adapter called internally by LMS0030, LMS0040, and LMS0060; it does not expose a new `/api/lms/v1` endpoint.

###### 3.2.10.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant C as LMS0030 / LMS0040 / LMS0060
  participant L as LMS0100 (overlap client)
  participant A as AMS (AMS0110 / API-AMS-12)
  C->>L: checkAttendanceOverlap(employeeId, startDate, endDate)
  L->>A: GET /api/ams/v1/internal/attendance-dates (service token, X-Flow-Ref)
  alt 200 OK – no dates
    A-->>L: conflictingDates: []
    L-->>C: PASS
  else 200 OK – dates found
    A-->>L: conflictingDates: [yyyy-mm-dd, ...]
    L-->>C: CLASH (list of specific dates)
  else Timeout / 5xx after retries
    A-->>L: Error / timeout
    L-->>C: UNAVAILABLE (fail closed → LMS-SYS-003)
  end

```

Cross-service steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | LMS (LMS0100) → AMS (AMS0110) | INT-06 (`API-AMS-12`) | Read only; fail-closed |

###### 3.2.10.5.4 Frontend

Not applicable – backend function. Calling screens (SCR-LMS-02 and SCR-LMS-03) display the returned conflicting dates or try-again-later error message with `Reference: <flow reference>`.

###### 3.2.10.5.5 Backend

No inbound LMS API is exposed by LMS0100. It invokes the AMS internal API defined in PMS-HLD-Part02-M2-AMS §3.2.11 (`API-AMS-12`, INT-06).

Server-side steps and rules:

1. Attaches service token, `X-Flow-Ref`, and `traceparent` headers.
2. Retries transient read failures up to 2 times per Part02 anchor §6.1.
3. Activity log steps: `attendance-check-started`, `attendance-check-passed` / `attendance-check-clash` / `attendance-check-unavailable`.

###### 3.2.10.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | – | Not touched |
| AUDIT_ENTRY | – | Not touched |

###### 3.2.10.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-LMS-004 (overlapping attendance) | API (caller) | LMS-BUS-004 | 422 | Selected dates overlap existing attendance: . |
| BR-LMS-006, DEP-LMS-02 (AMS unavailable) | API (caller) | LMS-SYS-003 | 503 | Could not verify attendance overlap. Please try again later. Reference:  |

###### 3.2.10.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | Outbound call uses a service token scoped to INT-06; `X-Flow-Ref` and `traceparent` are propagated |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8 |
| Logging rule | Log date range, clash count and latency/outcome; do not log employee names |

###### 3.2.10.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Every overlap check (JOB-LMS-01) | None | Entry, result (`passed` / `clash` / `unavailable`), duration and flow reference | None (read only) |

###### 3.2.10.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0100-S01 | No overlapping attendance | positive | FR-LMS-016 | AMS returns empty date list | Check passes; caller proceeds | unit, API |
| LMS0100-S02 | Submitted or approved attendance overlaps | negative | FR-LMS-016, BR-LMS-004 | AMS returns one or more conflicting dates | Caller refuses with `422 LMS-BUS-004` listing those exact dates | API, E2E |
| LMS0100-S03 | Draft or rejected attendance on same date | edge | BR-CMN-10 | AMS holds only Draft/Rejected attendance | AMS returns empty list; check passes | API |
| LMS0100-S04 | AMS unavailable or times out | failure | FR-LMS-020, BR-LMS-006 | AMS fails after retries | Fail-closed `503 LMS-SYS-003` with flow reference; no leave saved or resubmitted | API, E2E |

##### 3.2.10.6 Notes, issues & assumptions

1. Open item OI-D07 (whether LMS also exposes the reverse leave-date lookup `API-LMS-09` for AMS per Part02 anchor §5.6 XF-06) remains open and is tracked separately from this outbound check.

#### 3.2.11 LMS0110 – Move waiting leave to the new approver on manager change (JOB-LMS-02) (Module: LMS, Draft)

##### 3.2.11.1 Purpose, trigger and conditions

LMS0110 handles the effect of a manager change made by the HR Admin in EIMS: any `WAITING` leave requests of that employee are moved to the new manager, and the former manager can no longer view or decide them. Per Part02 anchor §5.8 (XF-08) and Part03 anchor §2.4, waiting leave requests store no `approver_id`; the approver is resolved fresh from EIMS on every list, dashboard, and decision call.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | HR Admin changes an employee's manager in EIMS (`EIMS0040`, Part02 anchor §5.8 XF-08; BRD JOB-LMS-02) |
| Pre-conditions | New manager is an active employee with the Manager role and creates no reporting loop (validated by EIMS before saving) |
| Post-conditions | No LMS row is updated and no status changes: `WAITING` requests remain `WAITING` with the same `row_version`. On the next read or decision call (LMS0010, LMS0050, LMS0060, LMS0070, LMS0090), EIMS INT-04 returns the new manager as approver and denies the former manager |

##### 3.2.11.2 Actor & data scope

Backend cross-module flow (no direct user screen):

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (EIMS / LMS) | Logical sync via fresh EIMS lookup (INT-04) | The reassigned employee's `WAITING` leave requests |
| HR Admin (PER-03) | None directly in LMS (initiates manager change in EIMS) | Not applicable |
| Manager (PER-02) | Indirect: former manager loses access; new manager gains access on next call | Direct reports only (BR-LMS-013, BR-LMS-020) |
| Employee (PER-01) | Indirect: sees new approver name on My Leave (LMS0010) and dashboard (LMS0090) | Own leave requests only |

##### 3.2.11.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-029 |
| BRD business / validation rules | BR-LMS-020 (and BR-LMS-013; cross-module BR-CMN-01, BR-CMN-02) |
| BRD NFRs | NFR-LMS-01, NFR-LMS-02 |
| BRD jobs, dependencies | JOB-LMS-02 (Employee manager reassignment sync), DEP-LMS-01 (EIMS) |
| UX | UJ-LMS-05 (indirect via SCR-LMS-03, SCR-LMS-01, SCR-LMS-05) |
| Requirement pack | NT-0046 |
| Decisions | D-147 (no copy of employee data or reporting line), Part02 anchor §5.8 (XF-08), Part03 anchor §2.4 (`approver_id` stored only with the decision) |
| Related functions – depends on | EIMS0040 (Admin updates manager), EIMS0180 (INT-04 approver lookup) |
| Related functions – used by | LMS0010, LMS0050, LMS0060, LMS0070, LMS0090 (all resolve the current approver via EIMS INT-04) |

##### 3.2.11.4 Navigation & prototype reference

**Navigation:** Not applicable – backend cross-module behaviour triggered by a manager change in EIMS (SCR-EIMS-02).

**Prototype:** Not applicable (no LMS screen).

##### 3.2.11.5 Solution approach

###### 3.2.11.5.1 Design description

The Move waiting leave to the new approver on manager change function realises JOB-LMS-02 without copying or syncing data:

1. Immediate reassignment via live EIMS approver lookup (XF-08)

**Immediate reassignment via live EIMS approver lookup (XF-08)**

1. Following Part02 anchor §5.8 (XF-08) and Part03 anchor §2.4, `LEAVE_REQUEST` stores no `approver_id` while status is `WAITING`.
2. When HR Admin changes an employee's manager in EIMS (`EIMS0040`), EIMS updates `manager_id` and commits its own audit entry in one local transaction.
3. On every subsequent LMS operation that displays or decides a `WAITING` request (LMS0010, LMS0050, LMS0060, LMS0070, LMS0090), LMS calls EIMS (INT-04) to resolve the current approver. The reassigned employee's `WAITING` requests immediately appear only to the new manager, and any attempt by the former manager to approve or reject is refused with neutral `404 LMS-ACC-001`.
4. No LMS API, event consumer, or scheduled job is required for reassignment in the POC.

###### 3.2.11.5.2 Design notes

1. **Zero-copy consistency (D-147, XF-08).** Because LMS never stores a copy of the reporting line or a waiting request's approver, reassignment is immediate and requires no compensating transaction or batch sync.
2. **Alignment with BRD JOB-LMS-02 (OI-D07).** BRD §11 lists JOB-LMS-02 as an `EIMS → LMS` event. Under Part02 anchor §5.8 (XF-08), no event is needed because the approver is resolved at read/decision time. Reconciling the BRD description with the anchor design is tracked under OI-D07.
3. **Audit trail.** The manager change itself is audited by EIMS (`EIMS0040`). In LMS, `approver_id` is recorded only when a decision (`APPROVED` or `REJECTED`) is taken (LMS0060, LMS0070).
4. **Fail-closed when EIMS is unavailable.** If EIMS cannot be reached during a list or decision call, LMS fails with `503 LMS-SYS-001` rather than falling back to a stale reporting line (Part02 anchor §5.8).

###### 3.2.11.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor AD as HR Admin
  participant E as EIMS (EIMS0040)
  actor NM as New manager
  actor FM as Former manager
  participant L as LMS (LMS0050 / LMS0060 / LMS0070)
  AD->>E: Change employee's manager
  E->>E: Update manager_id & audit (local tx)
  NM->>L: Open Team Leave Approvals (API-LMS-06)
  L->>E: Resolve direct reports (INT-04)
  E-->>L: Includes reassigned employee
  L-->>NM: WAITING leave request shown
  FM->>L: Attempt to approve/reject old row (API-LMS-07 / API-LMS-08)
  L->>E: Resolve direct reports (INT-04)
  E-->>L: Excludes reassigned employee
  L-->>FM: Neutral 404 LMS-ACC-001

```

Cross-service steps only:

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | LMS → EIMS | Approver and direct reports lookup (INT-04) | Read only; zero-copy (XF-08) |

###### 3.2.11.5.4 Frontend

Not applicable – backend behaviour. The effect is visible automatically on SCR-LMS-01 (new approver name), SCR-LMS-03 (request moves to new manager's queue), and SCR-LMS-05 (updated pending counts).

###### 3.2.11.5.5 Backend

No inbound LMS API or event consumer is defined for LMS0110 in the POC. All enforcement happens through EIMS INT-04 lookups in LMS0010, LMS0050, LMS0060, LMS0070, and LMS0090.

###### 3.2.11.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| LEAVE_REQUEST | – | Not updated on manager change; `approver_id` stays empty while `WAITING` |
| AUDIT_ENTRY | – | Not touched (manager change is audited in EIMS) |

###### 3.2.11.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-LMS-020 (former manager acts on reassigned request) | API (LMS0060 / LMS0070) | LMS-ACC-001 | 404 (or per-item failed on bulk approve) | "You don't have access to this page." |
| DEP-LMS-01 (EIMS unavailable) | API (callers) | LMS-SYS-001 | 503 | Generic message plus "Reference: " |

###### 3.2.11.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | Enforced on every read/decision call via live EIMS INT-04 scope check |
| Sensitive fields | None |
| Masking (UI / API response) | None needed |
| Encryption (in transit / at rest / field-level) | In transit as Part01 §9.8 |
| Logging rule | Log refused former-manager attempts as `refused` with flow reference (Part02 anchor §6.3) |

###### 3.2.11.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Manager change in EIMS | None specified in BRD §10 | Logged by EIMS (`EIMS0040`); refused former-manager actions logged by LMS | Audited in EIMS |

###### 3.2.11.5.10 Scenarios

| Scenario id | Scenario | Type (positive / negative / edge / concurrency / failure) | Requirement ref | Pre-condition | Expected result | Test level (unit / API / E2E) |
| --- | --- | --- | --- | --- | --- | --- |
| LMS0110-S01 | Waiting request moves to new manager | positive | FR-LMS-029, BR-LMS-020 | Employee has a `WAITING` request; Admin reassigns employee to new manager in EIMS | New manager sees the request on SCR-LMS-03; former manager no longer sees it | API, E2E |
| LMS0110-S02 | Former manager attempts to decide after reassignment | negative | FR-LMS-029, BR-LMS-020 | Former manager still had SCR-LMS-03 open and clicks Approve or Reject | Refused with `LMS-ACC-001` (no state change) | API, E2E |
| LMS0110-S03 | Employee sees updated approver name | positive | BR-LMS-020, FR-LMS-005 | Employee reloads SCR-LMS-01 or SCR-LMS-05 after manager change | Displays new manager's name | API, E2E |
| LMS0110-S04 | EIMS unavailable during approval check | failure | DEP-LMS-01 | EIMS does not respond | Fails closed with `503 LMS-SYS-001`; never uses stale reporting line | API |

##### 3.2.11.6 Notes, issues & assumptions

1. Open item OI-D07 (reconciling BRD JOB-LMS-02 described as an `EIMS → LMS` event with the zero-copy live-lookup design of Part02 anchor §5.8 XF-08) remains open.
<!-- /sia-chunk F-B -->

<!-- sia-chunk F-C rev 0.13 -->
## 4. NFR summary & inventories

### 4.1 NFR summary

NFR detail is kept out of each function's design description; functions reference an NFR id, and the authoritative value lives here.

| Seq | NFR id | Category | Requirement | Design approach | Applicable function(s) |
| --- | --- | --- | --- | --- | --- |
| 1 | NFR-LMS-01 | Performance | Leave pages respond quickly for about 25 concurrent users (NT-0050). No specific response-time target is given in the module BRD (BRD open item OI-04; design open item OI-D03). Sizing discrepancy between ~25 concurrent users (NFR-LMS-01) and VOL-02 (50 concurrent users) / VOL-05 (1000 tx/day) is tracked in OI-D04. | Server-side paging (default 25, max 100); indexed lookups on employee reference; EIMS lookups called only when needed (e.g., when waiting count > 0 or decided rows exist); parallel dashboard and summary/list calls. Target decided under OI-D03 applies across all leave pages including EIMS lookups (OI-D13 closed). | LMS0010, LMS0020, LMS0030, LMS0040, LMS0050, LMS0060, LMS0070, LMS0080, LMS0090, LMS0100, LMS0110 |
| 2 | NFR-LMS-02 | Availability | Leave pages must be available from 8 am to 8 pm every day (NT-0051). | Stateless LMS service; read retries up to 2 times for EIMS and AMS calls (Part02 anchor §6.1); independent dashboard card failure (Part02 anchor §5.5); fail-closed on missing EIMS/AMS dependency checks. Aligns with system-wide availability baseline (BRD anchor NFR-02). | LMS0010, LMS0020, LMS0030, LMS0040, LMS0050, LMS0060, LMS0070, LMS0080, LMS0090, LMS0100, LMS0110 |
| 3 | NFR-LMS-03 | Accessibility | Leave pages must not rely on colour alone to indicate status (NT-0052, BR-LMS-022). | Shared design-system status badges include explicit status text in addition to colour; cancelled rows are dimmed and still display the text badge `Cancelled`; inactive team members in decision history include an explicit `"Inactive"` text marker. Browser baseline: current Chrome and Edge at 1366 px width (T-0001). | LMS0010, LMS0020, LMS0030, LMS0040, LMS0050, LMS0060, LMS0070, LMS0080, LMS0090 |

### 4.2 API inventory

Roll-up of the per-function API tables (§3.2.n.5.5); the API id is the key.

| API id | API name | Purpose | Method & endpoint | Request (key fields) | Roles | Idempotent | Function |
| --- | --- | --- | --- | --- | --- | --- | --- |
| API-LMS-01 | List own leave requests | One page of the caller's leave requests, newest first | GET /api/lms/v1/leave-requests | `status`, `type`, `page`, `size` (all optional) | Employee | Yes (safe read) | LMS0010 |
| API-LMS-02 | Get own leave summary | Approved days of the current year per leave type, waiting count, approver name | GET /api/lms/v1/leave-summary | None | Employee | Yes (safe read) | LMS0010 |
| API-LMS-03 | Cancel leave request | Cancel a waiting leave request owned by the caller | POST /api/lms/v1/leave-requests/{id}/cancel | Path: `id` (uuid); Body: `version` (integer) | Employee | No (guarded by status & version) | LMS0020 |
| API-LMS-04 | Submit leave request | Validate and create a new leave request in `WAITING` status | POST /api/lms/v1/leave-requests | `type`, `startDate`, `endDate` | Employee | No (guarded by overlap check) | LMS0030 |
| API-LMS-05 | Resubmit rejected leave request | Validate and resubmit a rejected leave request as `WAITING` | POST /api/lms/v1/leave-requests/{id}/resubmit | Path: `id` (uuid); Body: `version`, `type`, `startDate`, `endDate` | Employee | No (guarded by status & version) | LMS0040 |
| API-LMS-06 | List waiting leave approvals | One page of waiting leave requests in caller's scope with overlapping active team members | GET /api/lms/v1/leave-approvals | `page`, `size` (optional) | Manager, HR Admin | Yes (safe read) | LMS0050 |
| API-LMS-07 | Approve leave requests | Approve one or multiple selected waiting leave requests | POST /api/lms/v1/leave-requests/approve | `items[]`: `{ id, version }` | Manager, HR Admin | No (per-item status & version guard) | LMS0060 |
| API-LMS-08 | Reject leave request | Reject one waiting leave request with required remarks | POST /api/lms/v1/leave-requests/{id}/reject | Path: `id` (uuid); Body: `version`, `remarks` (1–500 chars) | Manager, HR Admin | No (guarded by status & version) | LMS0070 |
| API-LMS-09 | List leave decision history | One page of decided leave requests for direct reports | GET /api/lms/v1/leave-history | `employeeId`, `type`, `from`, `to`, `page`, `size` (all optional) | Manager | Yes (safe read) | LMS0080 |
| API-LMS-10 | Get leave dashboard card | Return LMS dashboard metrics, waiting requests with approver name, to-do items, and pending approvals count | GET /api/lms/v1/dashboard | None | Employee, Manager, HR Admin | Yes (safe read) | LMS0090 |

Resilience defaults (timeouts, retries, circuit breaker, idempotency): Part01 §8.5.

### 4.3 Event inventory

| Seq | Event | Producer | Consumer(s) | Queue / topic | Key payload fields | Function |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `lms.leave-request.submitted` | LMS (outbox, ADR-006) | Notification consumer (OI-D01) | To be confirmed under OI-D01 | `eventId`, `flowRef`, `actor`, `subject` (`id`, `version`), `employeeId`, `type`, `startDate`, `endDate`, `days`, `approverId` (NOT-LMS-01) | LMS0030 |
| 2 | `lms.leave-request.resubmitted` | LMS (outbox, ADR-006) | Notification consumer (OI-D01) | To be confirmed under OI-D01 | `eventId`, `flowRef`, `actor`, `subject` (`id`, `version`), `employeeId`, `type`, `startDate`, `endDate`, `days`, `submittedAt`, `approverId` (NOT-LMS-02) | LMS0040 |
| 3 | `lms.leave-request.cancelled` | LMS (outbox, ADR-006) | Notification consumer (OI-D01) | To be confirmed under OI-D01 | `eventId`, `flowRef`, `actor`, `subject` (`id`, `version`), `employeeId`, `status` (`CANCELLED`) (NOT-LMS-03) | LMS0020 |
| 4 | `lms.leave-request.approved` | LMS (outbox, ADR-006) | Notification consumer (OI-D01) | To be confirmed under OI-D01 | `eventId`, `flowRef`, `actor`, `subject` (`id`, `version`), `employeeId`, `status` (`APPROVED`), `decidedBy`, `decidedAt` (NOT-LMS-04) | LMS0060 |
| 5 | `lms.leave-request.rejected` | LMS (outbox, ADR-006) | Notification consumer (OI-D01) | To be confirmed under OI-D01 | `eventId`, `flowRef`, `actor`, `subject` (`id`, `version`), `employeeId`, `status` (`REJECTED`), `decidedBy`, `decidedAt`, `remarks` (NOT-LMS-05) | LMS0070 |

### 4.4 Scheduled job inventory

LMS has no scheduled jobs in the POC. Both BRD §11 entries are triggered processes rather than scheduled jobs:

| Seq | Job | Schedule | Purpose | Function |
| --- | --- | --- | --- | --- |
| 1 | JOB-LMS-01 – Attendance overlap check | Triggered synchronously on leave submit, resubmit, and approve re-check (not scheduled) | Outbound call to AMS (`API-AMS-12`, INT-06) to block overlapping submitted or approved attendance | LMS0100 |
| 2 | JOB-LMS-02 – Employee manager reassignment sync | Triggered logically on manager change in EIMS (not scheduled; zero-copy lookup under XF-08, OI-D07) | Ensures waiting leave requests move immediately to the new manager via live EIMS INT-04 lookups | LMS0110 |

### 4.5 Error code catalogue

Error responses use RFC 9457 problem details with `code`, `flowRef`, and optional `errors[]` (Part02 anchor §6.3).

| Error code | HTTP status | Meaning | Message |
| --- | --- | --- | --- |
| LMS-VAL-001 | 400 | Invalid status or leave type filter value (BR-LMS-001, BRD §6.1) | Neutral validation message (final wording pending OI-D06) |
| LMS-VAL-002 | 400 | Invalid `page` or `size` paging parameters (Part02 anchor §6.1) | Invalid paging parameters |
| LMS-VAL-003 | 400 | Invalid request id or missing `version` on cancel (Part02 anchor §6.1) | Invalid request format |
| LMS-VAL-004 | 400 | Invalid leave type, required fields, or `endDate < startDate` (BR-LMS-001) | Invalid leave type or date range |
| LMS-VAL-005 | 400 | Empty approval item list, invalid id, or missing `version` (Part02 anchor §6.1) | Invalid approval request payload |
| LMS-VAL-006 | 400 | Rejection remarks missing, blank, or exceeding 500 characters (BR-LMS-018) | Please provide rejection remarks (maximum 500 characters). |
| LMS-VAL-007 | 400 | Invalid date range (`from > to`) or paging parameters on history (Part02 anchor §6.1) | Invalid date range or paging parameters |
| LMS-BUS-001 | 422 (or 200 per-item failed in bulk) | Action not allowed for current status (e.g. cancelling non-`WAITING`, resubmitting non-`REJECTED`, deciding cancelled request; BR-LMS-011, BR-LMS-016) | Request is no longer in the required status. Please refresh. |
| LMS-BUS-002 | 422 | Employee profile not approved in EIMS (BR-LMS-005) | You cannot request leave until your employee profile is approved. |
| LMS-BUS-003 | 422 (or 200 per-item failed in bulk) | Leave start date is before employee's date of joining (BR-LMS-003) | Leave request cannot start before your date of joining. |
| LMS-BUS-004 | 422 (or 200 per-item failed in bulk) | Dates overlap existing `WAITING`/`APPROVED` leave or submitted/approved attendance (BR-LMS-004) | Selected dates overlap existing leave or attendance: <clashing dates>. |
| LMS-CON-001 | 409 (or 200 per-item failed in bulk) | Optimistic-lock version mismatch (concurrent update/decision; Part02 anchor §6.1) | This leave request has already been updated. Please refresh. |
| LMS-ACC-001 | 404 (or 200 per-item failed in bulk) | Record not found or outside caller's data scope (neutral response; BR-LMS-013, BR-LMS-020) | "You don't have access to this page." |
| LMS-ACC-002 | 403 | Role not permitted for the requested route (BRD §4.2) | "You don't have access to this page." |
| LMS-SYS-001 | 503 | EIMS dependency unavailable (DEP-LMS-01) | Generic message plus "Reference: <flow reference>" |
| LMS-SYS-002 | 500 | Unexpected internal error | Generic message plus "Reference: <flow reference>" |
| LMS-SYS-003 | 503 (or 200 per-item failed in bulk) | AMS attendance overlap check unavailable (fail-closed; BR-LMS-006, DEP-LMS-02) | Could not verify attendance overlap. Please try again later. Reference: <flow reference> |

## 5. Appendix

### 5.1 Future scope (not designed in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Leave balance tracking / entitlement checks | NT-0019 (BRD §3.2, §17.1) | Explicitly excluded; note displayed on SCR-LMS-01 |
| Leave-to-payroll integration | NT-0044 (BRD §3.2, §17.1, CON-LMS-01) | Approved leave earns no wage and nothing about leave is passed to salary |
| Draft leave requests and employee reason field | NT-0011 (BRD §3.2) | Explicitly excluded; requests submit directly to `WAITING` |
| Email notifications for leave events | CON-LMS-02 | Leave notifications stay in-app only |

### 5.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-D01 | The BRD draft defines five in-app leave notices (NOT-LMS-01 to 05, in-app only), but the Part02 anchor says there are no business notifications in the POC and designs no notification capability. Which component stores and shows these notices? | Enterprise architect | Open |
| OI-D02 | The Part02 anchor already holds LMS function ids, API ids (e.g., API-LMS-11/12 in §5.5 vs API-LMS-10 here) and error-code ranges. How are they reconciled at consolidation? | Enterprise architect | Open |
| OI-D03 | BRD open item OI-04: NFR-LMS-01 has no response-time target. Is the system-wide target of the BRD anchor NFR-01 enough for the leave pages, or does LMS need its own? | Product owner | Open |
| OI-D04 | The BRD draft names about 25 concurrent users in NFR-LMS-01 but 50 concurrent users (VOL-02) and 1000 transactions per day (VOL-05) in its volume table; the BRD anchor volumetrics are about 25 peak concurrent users and about 1,200 leave requests per year. Which figures size the LMS design? | Product owner | Open |
| OI-D05 | The UX summary shows Rejected to Editing for Edit and resubmit; the BRD lifecycle has no Editing status. Confirm that no status is stored and the request stays REJECTED until the resubmit succeeds. | Business analyst | Open |
| OI-D06 | The LMS mockups are not yet produced (UX index), and UX summary descriptions, screen states, accessibility notes and wording remain to be completed in review. | Product owner | Open |
| OI-D07 | The BRD draft has only the LMS to AMS attendance check (JOB-LMS-01) and lists JOB-LMS-02 as an EIMS→LMS event. Confirm whether LMS also exposes the reverse leave-date lookup API (INT-06) for AMS (Part02 anchor §5.6 XF-06) and whether JOB-LMS-02 is satisfied by zero-copy live EIMS lookups (XF-08). | Enterprise architect | Open |
| OI-D08 | Which BRD attributes of the leave request are stored and which are derived when read (employee name, approver name, date range, overlapping team)? Part03 anchor conventions store the approver only with the decision. | DBA | Open |
| OI-D09 | BRD open items OI-01 (cancel dialog buttons), OI-02 (reject remarks dialog vs inline) and OI-03 (HR Admin access to decision history SCR-LMS-04) remain open and affect LMS0020, LMS0070 and LMS0080. | Product owner | Open |
| OI-D10 | Names of approver and decider are read from EIMS on every call, ids only stored; one lookup per distinct decider; an HR Admin decider is shown by the name EIMS returns; fails with LMS-SYS-001 when EIMS is unavailable. | Rajesh Verma (for PO) | Closed (18-Dec-2026) |
| OI-D11 | The yearly summary counts all approved days falling in the current IST calendar year, including days later in the year. | Rajesh Verma (for PO) | Closed (18-Dec-2026) |
| OI-D12 | Server-side paging (default 25, maximum 100); newest first is request date with creation time as tie-break. | Rajesh Verma (for PO) | Closed (18-Dec-2026) |
| OI-D13 | No separate target for LMS0010; the target decided under OI-D03 applies to My Leave including EIMS lookups. | Rajesh Verma (for PO) | Closed (18-Dec-2026) |
| OI-D14 | Folded into OI-D06; mockup, screen states and wording come with the completed UX summary. | Rajesh Verma (for PO) | Closed (18-Dec-2026) |
| OI-D15 | LMS0010 and LMS0030 are for the Employee role only (BRD §4.2); own leave of Manager or HR Admin requires a BRD change first. | Rajesh Verma (for PO) | Closed (18-Dec-2026) |
<!-- /sia-chunk F-C -->
