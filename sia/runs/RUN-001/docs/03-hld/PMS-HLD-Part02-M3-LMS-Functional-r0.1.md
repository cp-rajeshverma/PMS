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
