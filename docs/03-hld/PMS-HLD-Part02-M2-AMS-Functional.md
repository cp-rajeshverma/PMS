# PMS – HLD Part02-M2: Attendance Management System (AMS) Functional Design

Document ID: PMS-HLD-Part02-M2-AMS-Functional-v1.4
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
| 1.0 | 0.3 | 03-Dec-2026 | Rajesh Verma | §3.2.2 to §3.2.4 AMS0020 to AMS0040 drafted: API-AMS-02 to 06 (open, create with submit flag, save draft, submit with the form, discard), Rejected entry stays Rejected on save, leave check on create, save and submit, server-enforced 12-hour confirmation, discard without remote calls; OI-P02M2-01 (D-149) |
| 1.0 | 0.4 | 03-Dec-2026 | Rajesh Verma | §3.2.5 AMS0050 team attendance drafted: API-AMS-07 one list with Pending and History views, scope from API-EIMS-25 my approvees, INT-10 salary status in one batched call per page, sort defaults (D-150) |
| 1.0 | 0.5 | 03-Dec-2026 | Rajesh Verma | §3.2.6 AMS0060 approve and §3.2.7 AMS0070 reject drafted: API-AMS-08 bulk approve with one transaction and outbox row per item, approval re-check of leave and date of joining with remote reads batched per owner, API-AMS-09 reject with remarks (D-151) |
| 1.0 | 0.6 | 03-Dec-2026 | Rajesh Verma | §3.2.8 AMS0080 reopen drafted: API-AMS-10 with remarks and attendance version (from AMS0050 or the SMS0070 dialog), server-side INT-10 check, reopener as decision fields, outbox row in the same transaction; OI-P02M2-02 inactive owner (D-152) |
| 1.0 | 0.7 | 03-Dec-2026 | Rajesh Verma | §3.2.9 AMS0090 outbox relay and JOB-AMS-01 drafted: one active relay under a lease, polling every 2 s up to 50 rows, stop at the head with backoff and a 5-minute alert, event schemas v1, clean-up in batches under the job lock (D-153) |
| 1.0 | 0.8 | 03-Dec-2026 | Rajesh Verma | §3.2.10 to §3.2.12 AMS0100 to AMS0120 drafted: internal APIs API-AMS-11 (approved attendance, full read with keyset paging), API-AMS-12 (INT-06 attendance dates, up to 366 days), API-AMS-13 (INT-09 any active entry before a date) (D-154) |
| 1.0 | 0.9 | 03-Dec-2026 | Rajesh Verma | §3.2.13 AMS0130 drafted: API-AMS-14 dashboard card and API-AMS-15 approval items, missing-day window of the current and previous month, reopened flag set by AMS0080 and cleared on resubmit (AMS0010, AMS0020, AMS0030, AMS0070 and AMS0080 aligned); OI-P02M2-03 (D-155); all 13 functions drafted |
| 1.0 | 0.10 | 03-Dec-2026 | Rajesh Verma | §4 (NFR summary, API inventory API-AMS-01 to 15, events, JOB-AMS-01, error catalogue of 24 codes) and §5 (future scope, open items OI-P02M2-01 to 03, items brought forward (a) to (d) and requirements handed to other documents) drafted; all sections drafted (D-156) |
| 1.0 | 0.11 | 03-Dec-2026 | Rajesh Verma | Correction found while modelling the data: audit columns of §3.1.4 and AMS0030, AMS0060, AMS0070, AMS0080 aligned with the AMS audit list of PMS-HLD-Part03-M2-AMS §3.3.2 – approver and decision time recorded by the entry's changed_by and changed_at, not as separate entries (D-160) |
| 1.0 | 0.12 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): forward references to the written documents and current revisions; INT-06 and INT-10 calls name API-LMS-09 and API-SMS-07 (D-167) |
| 1.0 | 0.13 | 09-Dec-2026 | Rajesh Verma | Open items OI-P02M2-01 to 03 prepared for the business in PMS-HLD-Open-Items-Note §1, §4, §5 (recommendation A, decision by 10 Dec 2026); still open (D-196) |
| 1.0 | 0.14 | 09-Dec-2026 | Rajesh Verma | Alignment with the 12 standards (D-198 to D-209): dead-letter inspection and replay set in PMS-STD-03 (STD-API-25, 26, D-200) |
| 1.0 | 0.15 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): AMS0120 extended with API-AMS-16 (INT-11, AMS-VAL-014); reopen refused for an inactive owner (AMS-BUS-005); dashboard counts current and previous month; approved texts; OI-P02M2-01 to 03 closed |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.1 (D-218): BRD reference updated to the approved baseline v1.1 (D-217); no design change |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change for v1.2 (D-227): AMS0030 submit refused with the BRD message when LMS is unavailable (FR-AMS-036, D-225), scenario AMS0030-S13; §2.1 BRD reference updated to v1.5 (D-225) |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.3 (D-229): BRD reference updated to v1.6; no design change |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Change request (D-234), draft – the pre-build fixes of QR-015 (D-232, D-233): AMS0020 saves a draft on date rules only, no INT-06 call: diagram, text version, rules, errors, audit steps, threat review, scenarios S06, S07, S13 and traceability (QF-015); AMS0120 trigger and note for the role change Manager → Employee (QF-001) |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 03-Dec-2026 | §1–§3.1 approved (D-147); §3.2.1 AMS0010 approved (D-148); §3.2.2–§3.2.4 AMS0020–AMS0040 approved (D-149); §3.2.5 AMS0050 approved (D-150); §3.2.6–§3.2.7 AMS0060–AMS0070 approved (D-151); §3.2.8 AMS0080 approved (D-152); §3.2.9 AMS0090 approved (D-153); §3.2.10–§3.2.12 AMS0100–AMS0120 approved (D-154); §3.2.13 AMS0130 approved (D-155); §4–§5 approved, all sections reviewed (D-156) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 03-Dec-2026 | §1–§3.1 approved (D-147); §3.2.1 AMS0010 approved (D-148); §3.2.2–§3.2.4 AMS0020–AMS0040 approved (D-149); §3.2.5 AMS0050 approved (D-150); §3.2.6–§3.2.7 AMS0060–AMS0070 approved (D-151); §3.2.8 AMS0080 approved (D-152); §3.2.9 AMS0090 approved (D-153); §3.2.10–§3.2.12 AMS0100–AMS0120 approved (D-154); §3.2.13 AMS0130 approved (D-155); §4–§5 approved, all sections reviewed (D-156) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Business analyst | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction: Function design

This document describes the high-level solution approach for each system function of the Attendance Management System (AMS) module: APIs, events, database, orchestration and scenarios. Architecture-wide decisions (stack, resilience defaults, logging, security) are in PMS-HLD-Part01; cross-module flows and common design conventions (API, events, errors, audit and activity log, frontend) are in the Part02 anchor. Neither is repeated here. It follows the structure and depth of PMS-HLD-Part02-M1-EIMS-Functional.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids `AMS0010` to `AMS0130` in steps of 10 (anchor §4); API references `[API-AMS-nn : METHOD /api/ams/v1/<resource> (Purpose : …)]`, rolled up in §4.2; business statuses stay in PMS-BRD-M2-AMS §6.1; the design is technology-neutral and names the broker, gateway and identity provider by role.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-AMS, VR-AMS, BR-AMS, BR-CMN, FR-CMN, SCR-AMS, SCR-SH, UJ-AMS) and not restated. Column definitions belong to PMS-HLD-Part03-M2-AMS-Datamodel; this document names the entities ATTENDANCE, OUTBOX_EVENT, JOB_LOCK and AUDIT_ENTRY and the rules of the Part03 anchor, not columns.
- Cross-module flows XF-02 to XF-08 stay in the Part02 anchor §5; the function chapters here design only the AMS steps of each flow. The SMS side of the hand-over (SMS0080, SMS0090, SMS0100, SMS0110) is designed in PMS-HLD-Part02-M4-SMS; LMS0070 and LMS0080 in PMS-HLD-Part02-M3-LMS.
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Notifications: none in the POC (C-05, NM is Phase 2). Each function's §3.2.n.5.9 shows "None (C-05)" with its audit and activity-log entries; the in-app items of BRD §10 (NOT-AMS-01 to 06) are calendar flags, dashboard to-do items and inbox items supplied by AMS0010 and AMS0130.
- Every diagram keeps a text-version table.

**Settled in this document (D-147).**

- **Attendance / leave and date-of-joining checks across databases (OI-P02-02).** The submit check stays as the anchor designs it (XF-06, INT-06; never skipped); a draft save makes no leave check (FR-AMS-011, D-234). In addition, the approval (AMS0060) re-checks each item before its transaction: leave on the work date through INT-06 (LMS0070) and the date of joining from the employee details that the approval reads from EIMS anyway (INT-03). LMS re-checks attendance through AMS0110 when leave is approved (LMS0050, PMS-HLD-Part02-M3-LMS). Only approved records count for salary (BR-CMN-17), so two submissions that passed each other's check at the same moment, or a backdated entry saved while the Admin moves the date of joining (XF-07), are refused at decision time and the approver rejects one. The window left – two conflicting records approved at the same instant – is accepted for the POC. No new entity, job or ADR.
- **In-memory copies of employee and approver details (OI-P03-03).** AMS keeps no copy: every request that needs employee details, the approver or the approvees reads them from EIMS at that moment, with one batched call per request (API-EIMS-22 to 25, D-138). A manager change (XF-08) or a deactivation is therefore seen at once. LMS and SMS follow the same rule; a copy is reconsidered only if the load tests PT-02, PT-03 or PT-06 (Part01 §14) miss NFR-01, as a new decision.
- **Event payloads.** `ams.attendance.approved` carries the from and to time with the hours (anchor §6.2), so OI-P03-02 can be decided in PMS-HLD-Part03-M4-SMS without a change to the AMS contract. Schemas in AMS0090.
- **Dead-letter replay (OI-P01a-07).** Reference only: AMS0090 designs the publish side and the hand-off to the dead-letter queue of anchor §6.2; inspection and replay are set in docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-25, 26, D-200).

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
| 1 | PMS-BRD (anchor) – §4.3 roles and data scope, §5.3 dashboard and inbox, §6 BR-CMN, §7 INT-01 to INT-04, INT-06, INT-07, INT-09, INT-10, JOB-CMN-01; PMS-BRD-M2-AMS; PMS-BRD-M5-SUP (FR-UM-015, FR-ADM-101 to 117) | v1.6, approved baseline (D-231) |
| 2 | UX Journey Index and UX Summaries SCR-AMS-01 to 03, SCR-SH-03, SCR-SH-04; mockups `docs/01-ux/mockups/html/scr-ams-0*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-147; ADR-001 to ADR-006 (ADR-001, ADR-004 and ADR-006 above all) |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Overall architecture and design: integration catalogue §8.2 (rows 1 to 5, 7, 8, 10, 11), outbox and job lock §8.3, resilience defaults §8.5, authorization §9.7 to §9.9, log record §10.3, flow reference §10.5, masking §10.8, load tests PT-02, PT-03, PT-06 (§14), NFR realization §16.3 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.10 | Principles and patterns (AP-EIP-61, AP-DATA-11 outbox; AP-CP-11, AP-EIP-51 competing consumers in SMS); ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.14 | Function index §4, cross-module flows XF-02 to XF-08 (§5), API, event, error, audit and frontend conventions (§6), roll-up inventories (§7) |
| 4 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.16 | Pattern of this document; EIMS APIs that AMS calls: API-EIMS-22 to 25 (INT-03, INT-04); EIMS0040 calls AMS0120 (INT-09) |
| 5 | PMS-HLD-Part02-M3-LMS-Functional v1.0 rev 0.11, M4-SMS-Functional rev 0.11 | LMS0070 and LMS0050 (INT-06 and the re-check at leave approval); SMS0070 (reopen dialog), SMS0080, SMS0090 (event consumers), SMS0100 (JOB-CMN-01), SMS0110 (INT-10) |
| 6 | PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.10 | UM0060 role and data-scope checks, UM0070 no-access page, ADM0010 to ADM0060 audit, activity log and flow reference |
| 7 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 and PMS-HLD-Part03-M2-AMS-Datamodel | Data model: ams ownership, conventions, common columns, common audit entry, cross-service rows, JOB-AMS-01 clean-up rule; AMS entity definitions |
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
  F10 --> F20["AMS0020 Save draft<br/>(date rules only)"]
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
| 2 | AMS0020 | Owner | – or Draft | Save a draft (date rules only; the leave check is made at submit, VR-AMS-04) | Draft |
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

Entity level only; full definitions in PMS-HLD-Part03-M2-AMS-Datamodel.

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
| Submitted → Approved | AMS0060 | `ams.attendance.approved` (INT-01) through the outbox | `status`; approver and decision time recorded as the entry's changed_by and changed_at |
| Submitted → Rejected | AMS0070 | None | `status` with the remarks; approver and decision time recorded as the entry's changed_by and changed_at |
| Approved → Rejected (reopen) | AMS0080 | `ams.attendance.reopened` (INT-02) through the outbox | `status` with the reopen remarks; approver and decision time recorded as the entry's changed_by and changed_at |

#### 3.1.5 System function index

| Function id | System function | Type (screen / API / backend job) | UX screen | Delivery phase | Design status |
| --- | --- | --- | --- | --- | --- |
| AMS0010 | View my attendance – month calendar or list, tiles, missing weekdays, leave days (FR-AMS-001 to 008) | Screen | SCR-AMS-01 | POC | Approved |
| AMS0020 | Save an attendance draft (FR-AMS-010, 011, 014, 015; date rules only, no leave check) | Screen | SCR-AMS-02 | POC | Approved |
| AMS0030 | Submit or resubmit attendance (FR-AMS-012 to 014, 016; INT-04, INT-06) | Screen | SCR-AMS-02 | POC | Approved |
| AMS0040 | Discard a Draft or Rejected entry (FR-AMS-017) | Screen | SCR-AMS-01, SCR-AMS-02 | POC | Approved |
| AMS0050 | View team attendance – pending and history, "Salary disputed" marker (FR-AMS-020, 021, 024, 026, 027; INT-10) | Screen | SCR-AMS-03 | POC | Approved |
| AMS0060 | Approve attendance, one or several, and record the hand-over event (FR-AMS-022, 030; INT-01) | Screen | SCR-AMS-03, SCR-SH-04 | POC | Approved |
| AMS0070 | Reject attendance with remarks (FR-AMS-023) | Screen | SCR-AMS-03, SCR-SH-04 | POC | Approved |
| AMS0080 | Reopen approved attendance after a salary dispute (FR-AMS-025, 031; INT-10, INT-02) | Screen | SCR-AMS-03, SCR-SMS-02, SCR-SH-04 | POC | Approved |
| AMS0090 | Publish attendance events from the outbox (INT-01, INT-02); outbox clean-up JOB-AMS-01 | Backend process | – | POC | Approved |
| AMS0100 | Provide approved attendance for the nightly reconciliation (FR-AMS-032; JOB-CMN-01) | API | – | POC | Approved |
| AMS0110 | Check attendance on leave dates for LMS (INT-06) | API | – | POC | Approved |
| AMS0120 | Check attendance before a new date of joining (INT-09) | API | – | POC | Approved |
| AMS0130 | Supply AMS dashboard tiles, to-do items, missing days and inbox items (INT-07) | API | SCR-SH-03, SCR-SH-04 | POC | Approved |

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
2. Leave days come from LMS through the INT-06 leave-dates read (LMS0070; [API-LMS-09 : GET /api/lms/v1/internal/employees/{employeeId}/leave-dates] in PMS-HLD-Part02-M3-LMS §3.2.7), called by AMS with its service token for the caller's Employee Id and the month (at most 31 days); each leave day carries date, leave type and status (Submitted or Approved), shown as the Leave badge, e.g. "Casual (pending)" (FR-AMS-001, D-148).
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
4. **Leave read (D-148).** One INT-06 API in LMS (LMS0070) serves every AMS need: a range of at most 31 days for one Employee Id, returning the dates with submitted or approved leave and their type and status; the submit check and the approval re-check call it with one date. It is an internal API with the AMS service token (anchor §6.1); AMS passes only the Employee Id from the caller's token, so a user can never read another employee's leave through AMS.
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
| API-AMS-01 | Get my attendance month | GET /api/ams/v1/my-attendance | One month of the caller's attendance with tiles, leave days, missing weekdays and flags | Query: `month` (yyyy-mm, default current month) | month, today, firstMonth, lastMonth, dateOfJoining, profileApproved, leaveAvailable; tiles: approvedHours, approvedDays, waitingCount, needsActionCount, missingCount (left out when leave is unavailable); entries[]: id, workDate, fromTime, toTime, hours, status, remarks, reopened, leaveOnDay, version; leaveDays[]: date, leaveType, status; missingDates[] | Employee, Manager (own) |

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

1. Note: the INT-06 leave-dates read (range of at most 31 days, date, type and status) is designed by LMS in PMS-HLD-Part02-M3-LMS as LMS0070 with [API-LMS-09 : GET /api/lms/v1/internal/employees/{employeeId}/leave-dates] (D-167); it is in the Part02 anchor §7.1.
2. Note: hours are shown as calculated by BR-AMS-01; whether they are stored on ATTENDANCE is decided in PMS-HLD-Part03-M2-AMS-Datamodel.
3. Assumption: no public-holiday calendar in the POC, so a holiday on a weekday shows as Missing (reminder only, FR-CMN-004).

#### 3.2.2 AMS0020 – Save an attendance draft (Module: AMS, Approved)

##### 3.2.2.1 Purpose, trigger and conditions

The employee opens an entry for a day, or starts a new one, and saves it as a draft without submitting it (FR-AMS-010, 011, 014, 015).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | SCR-AMS-02 opened from a day, "+ Enter attendance" or a dashboard "Fix" / "Enter" item; "Save draft" |
| Pre-conditions | Own profile Approved (VR-AMS-05); for a new entry no other active entry on the date (VR-AMS-01); for an existing entry status Draft or Rejected and the loaded version |
| Post-conditions | New entry: Draft, version 1, `created` audit. Existing entry: times saved, status kept – a Draft stays Draft, a Rejected entry stays Rejected with its remarks (D-149); version + 1. No event; no inbox item |

##### 3.2.2.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own entries; Employee Id from the token, never from the request |
| Manager | Read-write (own) | As Employee |
| Admin | None – route refused (AMS-ACC-002) | – |

##### 3.2.2.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-005, 010, 011, 014, 015, 016 |
| BRD business / validation rules | VR-AMS-01, 03, 04, 05, 06, 07; BR-AMS-05; BR-CMN-04, 05, 07, 09, 10, 18, 19 |
| BRD NFRs | NFR-01, NFR-03, NFR-05, NFR-06 |
| UX | UJ-AMS-01, UJ-AMS-02; SCR-AMS-02 |
| Decisions | D-03, D-31, D-77, D-123, D-124, D-138, D-147, D-148, D-149, D-234 |
| Related functions – depends on | AMS0010 (entry point, leave banner through LMS0070 at open only); EIMS0170 (API-EIMS-22, own details); UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | AMS0030 (submit), AMS0040 (discard); AMS0010 and AMS0130 (needs-action items) |

##### 3.2.2.4 Navigation & prototype reference

**Navigation:** Menu > Attendance > My attendance > a day or "+ Enter attendance" > Attendance entry > Save draft

**Prototype:** `docs/01-ux/mockups/html/scr-ams-02-entry.html` · UX summary `docs/01-ux/ux-summary/scr-ams-02-entry.md`

##### 3.2.2.5 Solution approach

###### 3.2.2.5.1 Design description

The [Save an attendance draft] function lets users work with the following sections / activities:

1. Open an entry
2. Save a new draft
3. Save changes to a Draft or Rejected entry

**Open an entry**

1. An existing entry is loaded with its status banner and actions (FR-AMS-016); a new entry starts with the date from the calendar (or blank) and From 09:00 (FR-AMS-010).
2. Data fetched via [API-AMS-02 : GET /api/ams/v1/attendance-entries/{id} (Purpose : open one own entry with its status, remarks, version and the leave-on-date flag)].
3. DB entity: [ATTENDANCE]
4. For a Draft or Rejected entry the service asks LMS whether leave now covers the date (INT-06, one date) and returns `leaveOnDay`; when true the banner says the entry can only be discarded (D-77). If LMS cannot answer, `leaveAvailable` = false and the entry still opens (as AMS0010).

**Save a new draft**

1. Date (required) and, optionally, from and to time; hours shown live (BR-AMS-01).
2. Saved via [API-AMS-03 : POST /api/ams/v1/attendance-entries (Purpose : create an own entry as Draft, or as Submitted when `submit` is true – AMS0030)] with `submit` = false.
3. DB entities: [ATTENDANCE], [AUDIT_ENTRY]
4. Rules (date rules only, FR-AMS-011): VR-AMS-07 date required; VR-AMS-05 profile Approved; VR-AMS-03 not in the future (IST) and not before the date of joining; VR-AMS-01 no other active entry on the date. There is no leave check at draft save: VR-AMS-04 / BR-CMN-10 are checked when the entry is submitted (AMS0030, FR-AMS-011, D-149 as amended by D-234). Times, when given, must be valid times of day in 15-minute steps from 00:00 to 23:45 (VR-AMS-06 format); their order, the minimum and the 12-hour confirmation are checked only on submit.

**Save changes to a Draft or Rejected entry**

1. From and to time can be changed; the date is read only once the entry exists (FR-AMS-015, BR-AMS-05) and is not part of the request.
2. Saved via [API-AMS-04 : PUT /api/ams/v1/attendance-entries/{id} (Purpose : save the times of an own Draft or Rejected entry, status kept)].
3. DB entities: [ATTENDANCE], [AUDIT_ENTRY]
4. Rules: status Draft or Rejected (BR-AMS-02, BR-CMN-05); version; time format as above; no leave check (VR-AMS-04 / BR-CMN-10 are checked at submit, AMS0030). An entry whose date has since got leave opens with the leave banner and Discard (AMS0010, D-77) and cannot be submitted. A Rejected entry stays Rejected with its remarks until it is resubmitted (D-149).

###### 3.2.2.5.2 Design notes

1. **Owner from the token.** The create request has no Employee Id; the entry belongs to the token's Employee Id. Get, save, submit and discard find the entry by id and owner together; any other id answers 404 AMS-ACC-001 (anchor §6.3, neutral).
2. **Remote check before the transaction.** For a new entry the service reads the own employee details (API-EIMS-22: profile status, date of joining) before it opens the local transaction, so no database lock is held during a remote call. If EIMS cannot answer, the save is refused with AMS-SYS-002 and a retry message. LMS is not called at draft save (FR-AMS-011, D-234): a draft saves while LMS is down; the leave rule is checked at submit (AMS0030, XF-06, Part01 §8.2 row 7) and again at approval (OI-P02-02, D-147).
3. **One active entry per date.** Checked in the service and backed by a database rule on the active entries of an employee and date (PMS-HLD-Part03-M2-AMS); two creates for the same date at the same moment give one entry and one AMS-VAL-005 carrying the existing entry's id for the "Open it" link (FR-AMS-014).
4. **Rejected stays Rejected (D-149).** The BRD lifecycle has no Rejected → Draft transition (BRD §6.1); saving a Rejected entry keeps its status, remarks and decision fields until it is resubmitted, as EIMS (D-135).
5. **Concurrency.** Save, submit and discard lock the entry row, then check status and version (AMS-BUS-001, AMS-CON-001); the update raises the version by 1 (anchor §6.1).
6. **Hours.** Calculated by the service from the saved times (BR-AMS-01); when the times are incomplete the hours are empty.

###### 3.2.2.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / AMS package
  participant GW as API gateway
  participant A as AMS service
  participant E as EIMS
  participant DB as ams database
  U->>FE: Save draft (new entry or changes)
  FE->>GW: POST attendance-entries or PUT attendance-entries/id (CSRF token)
  GW->>A: Same request (access token, X-Flow-Ref)
  A->>A: Validate input (date, time format)
  alt Field errors
    A-->>FE: 400 with one AMS-VAL code per field
  else Valid
    opt New entry only
      A->>E: API-EIMS-22 own details (user token relayed)
      E-->>A: Profile status, date of joining
    end
    alt EIMS not available
      A-->>FE: 503 AMS-SYS-002
    else Profile not approved or date rule fails
      A-->>FE: 400 AMS-VAL code
    else Checks pass
      A->>DB: Begin, insert Draft or lock row and check status and version
      alt Entry exists on the date, status or version changed
        A->>DB: Rollback
        A-->>FE: 400 AMS-VAL-005, 422 AMS-BUS-001 or 409 AMS-CON-001
      else OK
        A->>DB: Save times, version, audit, commit
        A-->>FE: 201 or 200 entry with new version
        FE-->>U: Draft saved.
      end
    end
  end
```

Cross-service steps (read only):

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed (new entry) | AMS → EIMS | API-EIMS-22 (INT-03) | Read only; required |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → AMS | Save draft: POST for a new entry, PUT with the version for an existing one | – |
| 2 | AMS | Validate date and time format | Errors: 400 per field, nothing saved |
| 3 | AMS → EIMS (new entry) | Own details (API-EIMS-22) | Profile status, date of joining |
| 4 | AMS | Dependency, profile and date checks (no leave check at draft save, D-234) | 503 AMS-SYS-002, or 400 AMS-VAL code |
| 5 | AMS → database | Insert the Draft, or lock the row and check status and version | Entry on the date: 400 AMS-VAL-005; changed: 422 AMS-BUS-001 or 409 AMS-CON-001 |
| 6 | AMS → database | Save times, version, audit; commit | – |
| 7 | AMS → frontend → user | 201 / 200 with the new version | "Draft saved." |

###### 3.2.2.5.4 Frontend

Only what is not already in the UX summary:

1. One entry component serves new and existing entries; banner and buttons follow `status`, `leaveOnDay` and `isActive` from the response (FR-AMS-016, D-77); the date input is read only once the entry has an id.
2. Time inputs offer only 15-minute steps from 00:00 to 23:45; hours are calculated live in the browser for display, the service's value is authoritative.
3. Required, date and time-order checks also run in the browser for quick feedback; the "already exists – Open it" message links to the entry id returned in the error (FR-AMS-014).
4. Buttons are disabled while a request runs; after a save the entry reloads with its new version; Cancel returns to SCR-AMS-01 without a call.

###### 3.2.2.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-02 | Get my attendance entry | GET /api/ams/v1/attendance-entries/{id} | Open one own entry | – | id, workDate, fromTime, toTime, hours, status, remarks, reopened, approvedAt, submittedAt, isActive, leaveOnDay, leaveAvailable, version | Employee, Manager (own) |
| API-AMS-03 | Create attendance entry | POST /api/ams/v1/attendance-entries | Create an own entry as Draft, or as Submitted when `submit` is true (AMS0030) | workDate, fromTime, toTime, submit, confirmOverTwelveHours | 201 with the entry as API-AMS-02; approverName when submitted | Employee, Manager (own) |
| API-AMS-04 | Save attendance draft | PUT /api/ams/v1/attendance-entries/{id} | Save the times of an own Draft or Rejected entry; status kept | fromTime, toTime, version | 200 with the entry and the new version | Employee, Manager (own) |

1. One local transaction per command; no events; not retried automatically (anchor §6.1).
2. The time-format checks of VR-AMS-06 run on every save; required times, order, minimum and the 12-hour confirmation only on submit (FR-AMS-011).

###### 3.2.2.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | C, R, U | Create the Draft (version 1); read the own entry; save times, version + 1; active entry on the date (VR-AMS-01) |
| AUDIT_ENTRY | C | `created` with the initial values; one entry per changed time |

###### 3.2.2.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-AMS-07 (date for a draft) | UI, API | AMS-VAL-002 | 400 | Required-field message |
| VR-AMS-03 (future) | UI, API | AMS-VAL-003 | 400 | "Date cannot be in the future" |
| VR-AMS-03 (before date of joining) | UI, API | AMS-VAL-004 | 400 | "The date can't be before your date of joining (<date>)." (D-213) |
| VR-AMS-01 | API, DB | AMS-VAL-005 | 400 | "Attendance for this date already exists – Open it" (existing entry id in `errors[]`) |
| VR-AMS-06 (format) | UI, API | AMS-VAL-008 | 400 | "Use times in 15-minute steps, e.g. 09:00 or 09:15; the minimum is 15 minutes." (D-213) |
| VR-AMS-05, BR-CMN-09 | UI, API | AMS-VAL-010 | 400 | "Your profile must be approved before you can enter attendance." |
| BR-AMS-02, BR-AMS-05, BR-CMN-05 – status no longer Draft or Rejected | API | AMS-BUS-001 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 | API | AMS-CON-001 | 409 | Refresh message |
| Not own or not found | API | AMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 – Admin | Gateway, API | AMS-ACC-002 | 403 | "You don't have access to this page." |
| – EIMS unavailable (new entry) | API | AMS-SYS-002 | 503 | "Attendance could not be saved. Please try again." with the reference |
| – | API | AMS-SYS-001 | 500 | As above |

###### 3.2.2.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-02 to 04: Employee and Manager route; owner from the token; entry found by id and owner together |
| Sensitive fields | None (Internal, D-80) |
| Masking (UI / API response) | Not needed – own data |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Ids, dates, statuses and field names of validation results; never remarks |
| Threat review – TB-1 browser → gateway | T: forged save – CSRF token (ADR-004). S: session theft – HttpOnly cookie, idle timeout |
| Threat review – TB-2 gateway → AMS | E: saving another employee's entry – owner from the token, neutral 404 for any other id. T: lost update – version check under the row lock |
| Threat review – TB-3 AMS → EIMS | S: AMS impersonated – relayed user token to EIMS, network policies (Part01 §9.9). I: only the token's Employee Id is sent; draft save makes no call to LMS |
| Threat review – TB-5 AMS → database | R: audit entries in the same transaction (Part03 anchor §2.5). T: a duplicate active entry – database rule on employee and date |

###### 3.2.2.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Entry opened | None | `process` API-AMS-02; steps `loaded`, `leave-read` or `leave-unavailable` | None – read only |
| Draft created or saved | None (C-05) | `process` API-AMS-03 or API-AMS-04; steps `validated`, `employee-read` (new entry), `version-checked` (existing entry), `saved` | ATTENDANCE `created` with initial values, or one entry per changed time; changed_by Employee Id |

###### 3.2.2.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0020-S01 | New draft without a to time | Positive | FR-AMS-011 | Profile Approved, no entry on 12-Nov | 201 Draft, hours empty; "Draft saved." | API, E2E |
| AMS0020-S02 | Future date | Negative | VR-AMS-03 | – | 400 AMS-VAL-003 | API |
| AMS0020-S03 | Before the date of joining | Negative | VR-AMS-03 | Joined 15-Oct | 12-Oct → 400 AMS-VAL-004 | API |
| AMS0020-S04 | Second entry on a date | Negative | VR-AMS-01, FR-AMS-014 | Active entry on 12-Nov | 400 AMS-VAL-005 with the existing id; link opens it | API, E2E |
| AMS0020-S05 | Date after a discarded entry | Positive | D-77 | Discarded entry on 12-Nov | New draft on 12-Nov accepted | API |
| AMS0020-S06 | Leave on the date | Positive | FR-AMS-011; VR-AMS-04 at submit | Approved leave on 12-Nov | 201 Draft saved (date rules only); AMS0030 refuses the submit with AMS-VAL-006 "You have leave on 12-Nov-2026" (AMS0030-S07) | API |
| AMS0020-S07 | Save a Draft whose date now has leave | Positive | FR-AMS-011, D-77, D-234 | Draft on 12-Nov, leave approved afterwards | 200 saved; open shows `leaveOnDay` and Discard; the submit is refused (AMS0030) | API, E2E |
| AMS0020-S08 | Save a Rejected entry | Positive | D-149 | Rejected with remarks | 200; status stays Rejected, remarks kept; version + 1 | API |
| AMS0020-S09 | Save a Submitted entry | Negative | BR-AMS-02 | Submitted | 422 AMS-BUS-001 | API |
| AMS0020-S10 | Stale version | Concurrency | FR-CMN-014 | Saved in another tab | 409 AMS-CON-001 | API |
| AMS0020-S11 | Two creates for one date at once | Concurrency | VR-AMS-01 | Two tabs | One 201, one 400 AMS-VAL-005 (database rule) | API |
| AMS0020-S12 | Another employee's entry id | Negative | FR-UM-015 | Entry of EMP0002 | 404 AMS-ACC-001; refused entry in the activity log | API |
| AMS0020-S13 | LMS unavailable | Positive | FR-AMS-011, D-234 | LMS down | 200 or 201 Draft saved; LMS not called | API |
| AMS0020-S14 | Profile not approved | Negative | VR-AMS-05 | Profile Submitted | 400 AMS-VAL-010 | API |

##### 3.2.2.6 Notes, issues & assumptions

1. Note: the database rule for one active entry per employee and date and the soft-delete column are defined in PMS-HLD-Part03-M2-AMS-Datamodel.
2. Decided (D-213; OI-P02M2-01 closed): the texts of VR-AMS-03, VR-AMS-06 and AMS-BUS-004 are approved as in §4.5.

#### 3.2.3 AMS0030 – Submit or resubmit attendance (Module: AMS, Approved)

##### 3.2.3.1 Purpose, trigger and conditions

The employee submits a new or Draft entry, or resubmits a Rejected one, for approval (FR-AMS-012, 013, 016).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Submit for approval" on SCR-AMS-02 |
| Pre-conditions | Own profile Approved; new entry, or own entry in Draft or Rejected with the loaded version; all rules pass (VR-AMS-01 to 07); above 12 hours the times are confirmed (BR-AMS-03) |
| Post-conditions | Times saved and status Submitted in one transaction; submission time set; decision fields of an earlier rejection or reopen and the reopened flag cleared on the record (kept in the audit, D-123 (5), D-155); version + 1; item for the approver (AMS0130); "Attendance for <date> submitted to <approver>." No event |

##### 3.2.3.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own entries from the token |
| Manager | Read-write (own) | As Employee; never approves own attendance (BR-CMN-08) |
| Admin | None – route refused (AMS-ACC-002) | – |

##### 3.2.3.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-012, 013, 014, 016; NOT-AMS-02 |
| BRD business / validation rules | VR-AMS-01 to 07; BR-AMS-01, 02, 03; BR-CMN-01, 02, 04, 08, 09, 10 |
| BRD NFRs | NFR-01, NFR-03, NFR-05, NFR-06 |
| UX | UJ-AMS-01, UJ-AMS-02; SCR-AMS-02; PT-02 (Part01 §14) |
| Decisions | D-03, D-31, D-77, D-123, D-138, D-147, D-149 |
| Related functions – depends on | AMS0020 (open, shared checks); EIMS0170 (API-EIMS-22), EIMS0180 (API-EIMS-24 approver name); LMS0070 (INT-06); UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | AMS0050 (pending list), AMS0060, AMS0070 (decision); AMS0130 (inbox item and count) |

##### 3.2.3.4 Navigation & prototype reference

**Navigation:** Menu > Attendance > My attendance > a day > Attendance entry > Submit for approval

**Prototype:** `docs/01-ux/mockups/html/scr-ams-02-entry.html` · UX summary `docs/01-ux/ux-summary/scr-ams-02-entry.md`

##### 3.2.3.5 Solution approach

###### 3.2.3.5.1 Design description

The [Submit or resubmit attendance] function covers one activity:

1. Submit with all rules

**Submit with all rules**

1. Validates the whole entry, saves it and sets the status Submitted in one step; on errors the fields are highlighted and nothing changes (FR-AMS-012, 014). Above 12 hours the screen asks "Over 12 hours – please confirm the times." and sends the confirmation with the submit (FR-AMS-013).
2. Saved via [API-AMS-03 : POST /api/ams/v1/attendance-entries (Purpose : create and submit a new entry when `submit` is true)] for a new entry, or [API-AMS-05 : POST /api/ams/v1/attendance-entries/{id}/submit (Purpose : save and submit an own Draft or Rejected entry)] for an existing one.
3. DB entities: [ATTENDANCE], [AUDIT_ENTRY]
4. Rules: VR-AMS-07 date, from and to required; VR-AMS-02 to after from on the same day; VR-AMS-06 15-minute steps, minimum 0.25 h; VR-AMS-03 and VR-AMS-05 re-checked against the current employee details (the date of joining may have moved, XF-07); VR-AMS-01; VR-AMS-04 / BR-CMN-10 through INT-06; BR-AMS-03 – hours above 12 need `confirmOverTwelveHours` = true (D-149); status Draft or Rejected (BR-AMS-02, BR-CMN-04).

###### 3.2.3.5.2 Design notes

1. **Save and submit in one command.** The submit carries the times, so what is validated is exactly what is submitted, as EIMS (D-135); a new entry is created and submitted in one transaction (`submit` = true), so a failure never leaves an unwanted Draft (D-149).
2. **Remote reads before the transaction, in parallel.** Own employee details (API-EIMS-22: profile status, date of joining), the approver name for the message (API-EIMS-24 for the own Employee Id, user token relayed) and leave on the date (INT-06, service token). Any of them failing refuses the submit with AMS-SYS-002 or AMS-SYS-003; nothing is skipped.
3. **Waiting item without approver (D-123 (5)).** The approver is only shown, never stored: on submit the decision fields of an earlier rejection or reopen are cleared on the record and remain in the audit history; the approver is resolved from the current Manager Id whenever the item is listed or decided (XF-08).
4. **Over 12 hours (D-149).** Enforced by the service, so the rule holds for any client; drafts are never blocked.
5. **Check-then-act.** A leave request submitted in the same moment can pass the LMS-side check; the conflict is refused when either record is approved (OI-P02-02, D-147).
6. **No withdrawal.** A Submitted entry is read only for the owner (BR-AMS-02, D-31); only the approver's reject returns it.

###### 3.2.3.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / AMS package
  participant GW as API gateway
  participant A as AMS service
  participant E as EIMS
  participant L as LMS
  participant DB as ams database
  U->>FE: Submit for approval (confirm if over 12 hours)
  FE->>GW: POST attendance-entries with submit, or POST attendance-entries/id/submit (CSRF token)
  GW->>A: Same request (access token, X-Flow-Ref)
  A->>A: Validate all fields (VR-AMS-02, 06, 07, BR-AMS-03)
  alt Field errors
    A-->>FE: 400 with one AMS-VAL code per field
  else Valid
    par Own details and approver
      A->>E: API-EIMS-22 and API-EIMS-24 for the own Employee Id (user token relayed)
      E-->>A: Profile status, date of joining, approver name
    and Leave on the date
      A->>L: INT-06 leave on the date (service token)
      L-->>A: Leave found or none
    end
    alt EIMS or LMS not available
      A-->>FE: 503 AMS-SYS-002 or AMS-SYS-003
    else Profile, date or leave rule fails
      A-->>FE: 400 AMS-VAL code
    else Checks pass
      A->>DB: Begin, insert or lock row, check entry on the date, status and version
      alt Changed or duplicate
        A->>DB: Rollback
        A-->>FE: 400 AMS-VAL-005, 422 AMS-BUS-001 or 409 AMS-CON-001
      else OK
        A->>DB: Times, status Submitted, submitted time, clear decision fields, version, audit, commit
        A-->>FE: 200 or 201 entry, approverName, new version
        FE-->>U: Attendance for date submitted to approver
      end
    end
  end
```

Cross-service steps (read only):

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | AMS → EIMS | API-EIMS-22 (INT-03), API-EIMS-24 (INT-04) | Read only; required |
| 2 | Sync call, service token | AMS → LMS | INT-06 leave on the date (LMS0070) | Read only; required; conflicts from simultaneous submissions refused at approval (D-147) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → AMS | Submit: POST with `submit` for a new entry, or POST …/submit with the times, confirmation and version | – |
| 2 | AMS | Validate all fields and the 12-hour confirmation | Errors: 400 per field, nothing changed |
| 3 | AMS → EIMS, in parallel with step 4 | Own details and approver (API-EIMS-22, 24) | Profile status, date of joining, approver name |
| 4 | AMS → LMS | Leave on the date (INT-06) | Found or none |
| 5 | AMS | Dependency, profile, date and leave checks | 503 AMS-SYS-002 / 003, or 400 AMS-VAL code |
| 6 | AMS → database | Insert, or lock the row; check entry on the date, status and version | 400 AMS-VAL-005, 422 AMS-BUS-001 or 409 AMS-CON-001 |
| 7 | AMS → database | Times, status Submitted, submitted time, decision fields cleared, version, audit; commit | – |
| 8 | AMS → frontend → user | 200 / 201 with approverName and the new version | "Attendance for <date> submitted to <approver>." |

###### 3.2.3.5.4 Frontend

Only what is not already in the UX summary:

1. The "Confirm over 12 hours" checkbox appears when the calculated hours exceed 12 and its value is sent as `confirmOverTwelveHours`; Submit stays disabled until it is ticked (FR-AMS-013).
2. After success the app returns to SCR-AMS-01, which reloads the month and shows the message as a toast.

###### 3.2.3.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-03 | Create attendance entry (with `submit` = true) | POST /api/ams/v1/attendance-entries | Create and submit a new own entry in one transaction | workDate, fromTime, toTime, submit, confirmOverTwelveHours | 201 entry with status SUBMITTED, approverName, version 1 | Employee, Manager (own) |
| API-AMS-05 | Submit attendance entry | POST /api/ams/v1/attendance-entries/{id}/submit | Save and submit an own Draft or Rejected entry | fromTime, toTime, confirmOverTwelveHours, version | 200 entry with status SUBMITTED, approverName, new version | Employee, Manager (own) |

One local transaction; no events (the hand-over starts only at approval); not retried automatically.

###### 3.2.3.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | C, R, U | Create and submit, or update times, status SUBMITTED, submission time, decision fields cleared, version + 1 |
| AUDIT_ENTRY | C | `created` with initial values, or changed times; `status` old → SUBMITTED |

###### 3.2.3.5.7 Validation & error handling

As AMS0020 (AMS-VAL-002 to 006, 010; AMS-BUS-001; AMS-CON-001; AMS-ACC-001, 002; AMS-SYS-001 to 003), plus:

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-AMS-07 (date, from and to to submit) | UI, API | AMS-VAL-002 | 400 | Required-field message |
| VR-AMS-02 | UI, API | AMS-VAL-007 | 400 | "To time must be after From time" |
| VR-AMS-06 (steps, minimum 0.25 h) | UI, API | AMS-VAL-008 | 400 | "Use times in 15-minute steps, e.g. 09:00 or 09:15; the minimum is 15 minutes." (D-213) |
| BR-AMS-03 | UI, API | AMS-VAL-009 | 400 | "Over 12 hours – please confirm the times." |
| – EIMS unavailable | API | AMS-SYS-002 | 503 | "Attendance could not be saved. Please try again." with the reference |
| FR-AMS-036, VR-AMS-04 – LMS unavailable, leave check not possible, never skipped | API | AMS-SYS-003 | 503 | "Leave data unavailable – your entry was not submitted. Try again later." with the reference; the entry stays Draft or Rejected (D-225) |

###### 3.2.3.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-03, 05: Employee and Manager route; owner from the token |
| Sensitive fields | None (Internal, D-80) |
| Masking (UI / API response) | Not needed – own data; the approver name only |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Ids, dates, statuses, field names of validation results; never remarks |
| Threat review – TB-1 browser → gateway | T: forged submit – CSRF token |
| Threat review – TB-2 gateway → AMS | E: submitting for someone else or choosing the approver – owner from the token, approver never taken from the request or stored on submit (BR-CMN-01, 08). T: lost update – version check |
| Threat review – TB-3 AMS → EIMS, LMS | S: as AMS0020. I: EIMS returns only the own details and approver; LMS receives only the Employee Id and date |
| Threat review – TB-5 AMS → database | R: audit of times and status in the same transaction |

###### 3.2.3.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Entry submitted or resubmitted | None (C-05); NOT-AMS-02 is the approver's inbox item (AMS0130) | `process` API-AMS-03 or API-AMS-05; steps `validated`, `employee-read`, `approver-resolved`, `leave-checked`, `version-checked`, `submitted` | `created` or changed times; `status` old → SUBMITTED; changed_by Employee Id (cleared decision fields are not audited, PMS-HLD-Part03-M2-AMS §3.3.2) |

###### 3.2.3.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0030-S01 | New entry submitted directly | Positive | FR-AMS-012 | No entry on 12-Nov; 09:00–17:30 | 201 Submitted, hours 8.50; message names the manager; item in the manager's inbox | API, E2E |
| AMS0030-S02 | Draft submitted | Positive | FR-AMS-012 | Draft | 200 Submitted; version + 1 | API |
| AMS0030-S03 | Rejected entry resubmitted | Positive | BR-CMN-04, FR-AMS-016 | Rejected with remarks | 200 Submitted; decision fields cleared, kept in the audit | API |
| AMS0030-S04 | To before from | Negative | VR-AMS-02 | 17:00 to 09:00 | 400 AMS-VAL-007 | API |
| AMS0030-S05 | Missing to time | Negative | VR-AMS-07 | Draft without to time | 400 AMS-VAL-002 at To | API |
| AMS0030-S06 | Over 12 hours without confirmation | Negative | BR-AMS-03, FR-AMS-013 | 07:00 to 20:00 | 400 AMS-VAL-009; with confirmation 200 Submitted | API, E2E |
| AMS0030-S07 | Leave on the date | Negative | VR-AMS-04 | Submitted leave on 12-Nov | 400 AMS-VAL-006 | API |
| AMS0030-S08 | Date of joining moved after the draft | Negative | VR-AMS-03, XF-07 | Draft on 12-Oct; joining date changed to 15-Oct | 400 AMS-VAL-004 | API |
| AMS0030-S09 | Submit a Submitted entry | Negative | BR-AMS-02 | Submitted | 422 AMS-BUS-001 | API |
| AMS0030-S10 | Top-level employee submits | Edge | BR-CMN-01 | No manager | Message names the administrator; item in the Admin's inbox | API |
| AMS0030-S11 | EIMS unavailable | Failure | Part01 §8.5 | EIMS down | 503 AMS-SYS-002; nothing changed | API |
| AMS0030-S12 | Evening peak | Performance | NFR-01, PT-02 | 30 users, 450 submits at 2× | Service p95 ≤ 500 ms | Performance |
| AMS0030-S13 | LMS unavailable | Failure | FR-AMS-036, D-225 | LMS down | 503 AMS-SYS-003 with the BRD message; entry stays Draft; a later submit succeeds | API |

##### 3.2.3.6 Notes, issues & assumptions

1. Note: the approver name is shown only; the approver is resolved again when the item is listed (AMS0050, AMS0130) and decided (AMS0060, AMS0070).

#### 3.2.4 AMS0040 – Discard a Draft or Rejected entry (Module: AMS, Approved)

##### 3.2.4.1 Purpose, trigger and conditions

The owner removes a Draft or Rejected entry they created by mistake, for a day they did not work, or that now clashes with leave; the entry is kept inactive and the date becomes free (FR-AMS-017, D-77).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Discard" on SCR-AMS-02 (also offered for a "Leave on this day – discard" entry), confirmed in the dialog |
| Pre-conditions | Own active entry in Draft or Rejected; the loaded version |
| Post-conditions | `is_active` = false, status kept; version + 1; the entry leaves calendar, list, tiles and to-do items; the date can be entered again; for a weekday up to yesterday it shows as Missing; "Attendance for <date> discarded." No event – a Rejected entry has no non-voided salary record (a reopen already voided it, BR-CMN-15) |

##### 3.2.4.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own entries from the token |
| Manager | Read-write (own) | As Employee |
| Admin | None – route refused (AMS-ACC-002) | – |

##### 3.2.4.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-007, 017 |
| BRD business / validation rules | BR-AMS-04; BR-CMN-06, 15, 19 |
| BRD NFRs | NFR-05, NFR-06 |
| UX | UJ-AMS-01, UJ-AMS-02; SCR-AMS-02 (dialog), SCR-AMS-01 |
| Decisions | D-77, D-105, D-124, D-149 |
| Related functions – depends on | AMS0020 (open entry); UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | AMS0010, AMS0130 (date missing again) |

##### 3.2.4.4 Navigation & prototype reference

**Navigation:** Menu > Attendance > My attendance > a Draft or Rejected day > Attendance entry > Discard

**Prototype:** `docs/01-ux/mockups/html/scr-ams-02-entry.html` · UX summary `docs/01-ux/ux-summary/scr-ams-02-entry.md`

##### 3.2.4.5 Solution approach

###### 3.2.4.5.1 Design description

The [Discard a Draft or Rejected entry] function covers one activity:

1. Discard after confirmation

**Discard after confirmation**

1. The confirmation dialog (anchor §6.5) names the date; on confirm the entry is marked inactive with its status kept (BRD §6.1).
2. Saved via [API-AMS-06 : POST /api/ams/v1/attendance-entries/{id}/discard (Purpose : soft-delete an own Draft or Rejected entry)].
3. DB entities: [ATTENDANCE], [AUDIT_ENTRY]
4. Rules: BR-AMS-04 – only Draft or Rejected, only by the owner; Submitted and Approved cannot be discarded (BR-AMS-02, BR-CMN-05); version.

###### 3.2.4.5.2 Design notes

1. **No remote call (D-149).** Discard needs neither EIMS nor LMS: the owner, status and version are all in ams, so it works while LMS is down – the way out of a "Leave on this day – discard" entry.
2. **Soft delete.** No DELETE method and no physical delete (anchor §6.1, BR-CMN-06); the database rule for one active entry per date ignores inactive rows, so the date is free at once (PMS-HLD-Part03-M2-AMS).
3. **Concurrency.** Row lock, status and version checks as AMS0020; a discard racing a submit in another tab leaves exactly one of the two (AMS-BUS-001 or AMS-CON-001 for the other).

###### 3.2.4.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / AMS package
  participant GW as API gateway
  participant A as AMS service
  participant DB as ams database
  U->>FE: Discard, then confirm
  FE->>GW: POST attendance-entries/id/discard (version, CSRF token)
  GW->>A: Same request (access token, X-Flow-Ref)
  A->>DB: Begin, lock own entry, check status and version
  alt Not own or not found
    A-->>FE: 404 AMS-ACC-001
  else Status not Draft or Rejected, or version changed
    A->>DB: Rollback
    A-->>FE: 422 AMS-BUS-001 or 409 AMS-CON-001
  else OK
    A->>DB: Inactive, version, audit, commit
    A-->>FE: 200 entry, new version
    FE-->>U: Attendance for date discarded
  end
```

Single-service synchronous command: no cross-service or asynchronous steps.

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → AMS | Discard with the version, after confirmation | – |
| 2 | AMS → database | Begin, lock the own entry, check status and version | Not own: 404 AMS-ACC-001; changed: 422 AMS-BUS-001 or 409 AMS-CON-001 |
| 3 | AMS → database | Set inactive, version + 1, audit; commit | – |
| 4 | AMS → frontend → user | 200 | "Attendance for <date> discarded." |

###### 3.2.4.5.4 Frontend

Only what is not already in the UX summary:

1. Discard is shown only for an own active Draft or Rejected entry; after success the app returns to SCR-AMS-01, which reloads the month.

###### 3.2.4.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-06 | Discard attendance entry | POST /api/ams/v1/attendance-entries/{id}/discard | Soft-delete an own Draft or Rejected entry | version | 200 entry with isActive false and the new version | Employee, Manager (own) |

One local transaction; no events; not retried automatically.

###### 3.2.4.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R, soft-D | Lock the own entry; `is_active` = false, status kept, version + 1 |
| AUDIT_ENTRY | C | `is_active` true → false |

###### 3.2.4.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-AMS-04, BR-AMS-02, BR-CMN-05 | UI, API | AMS-BUS-001 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 | API | AMS-CON-001 | 409 | Refresh message |
| Not own or not found | API | AMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 – Admin | Gateway, API | AMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | AMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.4.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-06: Employee and Manager route; owner from the token |
| Sensitive fields | None (Internal, D-80) |
| Masking (UI / API response) | Not needed |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Id, date and status only |
| Threat review – TB-1 browser → gateway | T: forged discard – CSRF token |
| Threat review – TB-2 gateway → AMS | E: discarding another employee's entry or a Submitted / Approved one – owner from the token, status check under the row lock |
| Threat review – TB-5 AMS → database | R: `is_active` audited in the same transaction; nothing physically deleted (BR-CMN-06) |

###### 3.2.4.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Entry discarded | None (C-05) | `process` API-AMS-06; steps `version-checked`, `discarded` | `is_active` true → false; changed_by Employee Id |

###### 3.2.4.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0040-S01 | Discard a Draft | Positive | FR-AMS-017 | Draft on 12-Nov | 200 inactive, status Draft kept; day shows Missing; a new entry on 12-Nov is accepted | API, E2E |
| AMS0040-S02 | Discard a reopened entry for a day not worked | Positive | FR-AMS-017, BR-CMN-15 | Rejected after reopen; salary record Voided | 200 inactive; no event; no salary record generated | API |
| AMS0040-S03 | Discard an entry flagged "Leave on this day" while LMS is down | Edge | FR-AMS-007, D-149 | Draft on a leave date; LMS down | 200 inactive | API |
| AMS0040-S04 | Discard a Submitted entry | Negative | BR-AMS-04 | Submitted | 422 AMS-BUS-001 | API |
| AMS0040-S05 | Discard an Approved entry | Negative | BR-CMN-05 | Approved | 422 AMS-BUS-001 | API |
| AMS0040-S06 | Discard after the entry was submitted in another tab | Concurrency | FR-CMN-014 | Version 2 loaded, now 3 | 409 AMS-CON-001 | API |
| AMS0040-S07 | Another employee's entry | Negative | FR-UM-015 | Entry of EMP0002 | 404 AMS-ACC-001 | API |

##### 3.2.4.6 Notes, issues & assumptions

1. Note: a discarded entry cannot be restored; the owner enters the date again (D-77).

#### 3.2.5 AMS0050 – View team attendance (Module: AMS, Approved)

##### 3.2.5.1 Purpose, trigger and conditions

The approver sees the attendance waiting for a decision and the decided history of the people whose records they decide, with the "Over 12 h", "Inactive" and "Salary disputed" markers, and starts approve, reject and reopen from the rows.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Manager opens Attendance > "Team" (Pending or History); Admin or Manager opens the screen from the approvals inbox ("Open") or from SCR-SMS-02 ("Resolve"); any change of view, filter, sort or page |
| Pre-conditions | Signed in as Manager or Admin |
| Post-conditions | None – read only |

##### 3.2.5.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (AMS-ACC-002) | – |
| Manager | Read; starts AMS0060, AMS0070, AMS0080 | Current direct reports, active and inactive (API-EIMS-25 my approvees); never own entries (BR-CMN-08, FR-AMS-026) |
| Admin | Read; starts AMS0060, AMS0070, AMS0080 | The top-level employee only (API-EIMS-25 for the Admin); no team-member filter, no "My attendance" tab (D-58, D-63) |

##### 3.2.5.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-020, 021, 024, 026, 027; FR-CMN-013; RPT-AMS-05 |
| BRD business / validation rules | BR-AMS-03; BR-CMN-01, 06, 08, 15, 18 |
| BRD NFRs | NFR-01, NFR-02, NFR-03 |
| UX | UJ-AMS-03, UJ-AMS-04, UJ-SMS-03; SCR-AMS-03; PT-06 (Part01 §14) |
| Decisions | D-24, D-31, D-58, D-63, D-77, D-104, D-122, D-123, D-138, D-147, D-150 |
| Related functions – depends on | EIMS0180 (API-EIMS-25 my approvees); SMS0110 (INT-10 salary status); UM0060, UM0070, ADM0030, ADM0040 |
| Related functions – used by | AMS0060, AMS0070 (row and bulk actions on Pending), AMS0080 (Reopen on History); SH0030 and SMS0070 open this screen |

##### 3.2.5.4 Navigation & prototype reference

**Navigation:** Manager: Menu > Attendance > Team > Pending / History · Admin and Manager: Approvals > an attendance item > Open · Manager: Salary > Team > a disputed record > Resolve

**Prototype:** `docs/01-ux/mockups/html/scr-ams-03-team-review.html` · UX summary `docs/01-ux/ux-summary/scr-ams-03-team-review.md`

##### 3.2.5.5 Solution approach

###### 3.2.5.5.1 Design description

The [View team attendance] function lets users work with the following sections / activities:

1. Pending sub-tab with count
2. History sub-tab with the "Salary disputed" marker
3. Filters, sort and paging

**Pending sub-tab with count**

1. Submitted entries of the approvees: employee (with "Inactive"), date, from, to, hours with the "Over 12 h" flag (BR-AMS-03), submitted time; checkboxes and row actions Approve and Reject (FR-AMS-021, D-24). The tab count is the view's `totalItems`. With nothing waiting: "Nothing pending – All attendance in this range has been decided." (FR-AMS-027).
2. Data fetched via [API-AMS-07 : GET /api/ams/v1/team-attendance (Purpose : pending or decided attendance of the caller's approvees, filtered, sorted and paged)] with `view` = PENDING.
3. DB entity: [ATTENDANCE]
4. The date range is optional for Pending and empty by default, so no waiting entry is hidden (D-150).

**History sub-tab with the "Salary disputed" marker**

1. Decided entries – Approved and Rejected – with the decision (approver id, decision time), remarks and status; Rejected rows show "With employee"; Approved rows whose salary record is Disputed show "Salary disputed" and Reopen (FR-AMS-024, D-122).
2. Data fetched via [API-AMS-07 : GET /api/ams/v1/team-attendance (Purpose : as above)] with `view` = HISTORY; salary status via INT-10 (SMS0110; [API-SMS-07 : GET /api/sms/v1/salary-status] in PMS-HLD-Part02-M4-SMS §3.2.11) for the Approved rows of the page.
3. DB entity: [ATTENDANCE]
4. Date range `from` ≤ `to`, default the first day of the current month to today (IST); includes reports who became inactive, marked "Inactive" (FR-AMS-020, D-77). Discarded entries are never listed (D-77).

**Filters, sort and paging**

1. Team member (`employeeId`, Manager only) and date range; sort and paging per anchor §6.1 (`page` from 1, `size` default 25, maximum 100).
2. Default sort (D-150): Pending by work date ascending, then employee name; History by work date descending, then employee name. Sortable: `workDate`, `employeeName`, `submittedAt` (Pending), `approvedAt` (History); the attendance id is always the final key, so pages are stable.

###### 3.2.5.5.2 Design notes

1. **Scope from the current reporting line (D-150).** Every call first reads the caller's approvees from EIMS (API-EIMS-25, relayed user token: a manager's direct reports, active and inactive, or the Admin's top-level employee) and lists only their entries; the caller never appears in the list (BR-CMN-08). After a manager change the old manager no longer sees the moved employee, and the new manager sees the full history at once (XF-08); no stored approver is used for scope (D-123 (5)). An `employeeId` filter outside the approvees gives an empty list, so nothing is revealed about other employees.
2. **One API, two views (D-150).** `view` = PENDING or HISTORY share the scope, filters, row shape and paging; the Pending count is the Pending view's `totalItems`.
3. **Names and markers without extra calls.** Names and the "Inactive" marker come from the approvees response; "Over 12 h" is computed from the hours (more than 12.00).
4. **Salary status in one batched call per page (D-150).** For the Approved rows of a History page (at most 100), AMS calls SMS0110 once with their attendance ids and the relayed user token, so SMS applies the same scope. A row is marked "Salary disputed" with `canReopen` when its salary status is DISPUTED and the owner is active (D-213). If SMS cannot answer, the page still loads with `salaryStatusAvailable` = false, no marker, "Salary status unavailable – Retry" and no Reopen offered (anchor XF-03 step 2, Part01 §8.2 row 11). The reopen itself checks the status again on the server (AMS0080, D-122).
5. **No copy.** Approvees and salary status are read on every call (OI-P03-03, D-147); the list carries each entry's version for the decision commands.
6. **EIMS needed.** Without the approvees there is no scope: if EIMS cannot answer, the view fails with 503 AMS-SYS-002 and Retry, never falling back to an old reporting line (XF-08).

###### 3.2.5.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor M as Manager / Admin
  participant FE as Shell / AMS package
  participant GW as API gateway
  participant A as AMS service
  participant E as EIMS
  participant S as SMS
  participant DB as ams database
  M->>FE: Open Team Pending or History, filter, sort, page
  FE->>GW: GET /api/ams/v1/team-attendance?view&employeeId&from&to&page&size&sort
  GW->>GW: Session valid, route allowed for Manager or Admin
  alt Employee role
    GW-->>FE: 403 AMS-ACC-002
  else Manager or Admin
    GW->>A: Same request (access token, X-Flow-Ref)
    A->>A: Validate parameters
    A->>E: API-EIMS-25 my approvees (user token relayed)
    alt EIMS not available
      A-->>FE: 503 AMS-SYS-002
    else Approvees read
      E-->>A: Employee Ids, names, active flags
      A->>DB: Select page and count for the approvees, view, filters
      DB-->>A: Rows, totalItems
      opt History with Approved rows
        A->>S: INT-10 salary status for the attendance ids (user token relayed)
        S-->>A: Status per attendance id, or no answer
      end
      A-->>FE: 200 items with markers, page, size, totalItems, salaryStatusAvailable
      FE-->>M: Table, count, or Nothing pending
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | AMS → EIMS | API-EIMS-25 (INT-04) | Read only; required (scope) |
| 2 | Sync call, user token relayed (History only) | AMS → SMS | INT-10 salary status (SMS0110) | Read only; optional – failure gives `salaryStatusAvailable` = false, no Reopen |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway | GET team-attendance with view, filters, sort and page | Employee role: 403 AMS-ACC-002 |
| 2 | Gateway → AMS | Same request with access token and flow reference | Invalid parameters: 400 AMS-VAL-011 |
| 3 | AMS → EIMS | My approvees (API-EIMS-25) | Employee Ids, names, active flags; failure: 503 AMS-SYS-002 |
| 4 | AMS → database | Select one page and the count for the approvees and the view | Rows and totalItems |
| 5 | AMS → SMS (History, Approved rows only) | Salary status for the attendance ids of the page (INT-10) | Status per id, or `salaryStatusAvailable` = false |
| 6 | AMS → frontend → user | 200 with rows, markers and paging | Table, count or the empty message |

###### 3.2.5.5.4 Frontend

Only what is not already in the UX summary:

1. View, team member, date range, sort and page are kept in the page URL query; switching sub-tab resets to page 1. "Open" from the inbox and "Resolve" from SCR-SMS-02 open the screen with the employee and date (and, for Resolve, the History view) in the URL.
2. The Pending count in the sub-tab comes from the Pending view's `totalItems`; after a decision the current view and the count reload (anchor §6.5).
3. The Admin variant hides the team-member filter and the "My attendance" tab (UX summary §2); the role claim chooses the variant, never as the only check.
4. "Salary status unavailable – Retry" reloads the History page; Reopen is shown only on rows with `canReopen`.

###### 3.2.5.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-07 | List team attendance | GET /api/ams/v1/team-attendance | Pending or decided attendance of the caller's approvees, filtered, sorted and paged | Query: `view` (PENDING, HISTORY), `employeeId`, `from`, `to`, `page`, `size`, `sort` | `items[]`: id, employeeId, employeeName, employeeActive, workDate, fromTime, toTime, hours, overTwelveHours, status, submittedAt, approverId, approvedAt, remarks, salaryStatus (History, Approved rows), canReopen, version; `page`, `size`, `totalItems`, `salaryStatusAvailable` | Manager (direct reports), Admin (top-level employee) |

1. Server-side validation: `view` required; dates ISO, `from` ≤ `to`; `page` ≥ 1, `size` 1 to 100; `sort` from the listed fields; anything else is refused with AMS-VAL-011.
2. Read only: one read transaction for the page and the count; no audit entry, no events.
3. Idempotent and safe; reads may be retried (anchor §6.1). Calls to EIMS and SMS follow the resilience defaults (Part01 §8.5).

###### 3.2.5.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R | Active entries of the approvees by status (Submitted, or Approved and Rejected), work-date range, page and count; index plan in PMS-HLD-Part03-M2-AMS (PT-06) |

No in-memory copy of other services' data (OI-P03-03, D-147).

###### 3.2.5.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-AMS-020 (from ≤ to); anchor §6.1 paging and sort | UI, API | AMS-VAL-011 | 400 | Generic validation message (not reachable from the screen controls) |
| BRD §4.2 – Employee has no access | Gateway, API | AMS-ACC-002 | 403 | "You don't have access to this page." (FR-UM-015) |
| FR-AMS-027 – nothing pending | UI | – | 200 (empty list) | "Nothing pending – All attendance in this range has been decided." |
| XF-03 – salary status unavailable | API, UI | – | 200 with `salaryStatusAvailable` = false | "Salary status unavailable – Retry"; Reopen not offered |
| – EIMS unavailable | API | AMS-SYS-002 | 503 | Generic message with "Reference: <flow reference>" and Retry |
| – | API | AMS-SYS-001 | 500 | As above |

###### 3.2.5.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-07: gateway route for Manager and Admin; service checks the role claim and limits the query to the approvees read from EIMS for the token |
| Sensitive fields | None in AMS (Internal, D-80); the salary status is a status code only, never an amount |
| Masking (UI / API response) | Not needed within the scope |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Caller, view, whether filters were used, page, count, salary-status availability; never remarks or names |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie, idle timeout (ADR-004). D: repeated list calls – gateway rate limit per user (Part01 §9.8) |
| Threat review – TB-2 gateway → AMS | E: Employee calling the route – role check (AMS-ACC-002). E / I: reading another team through `employeeId` – scope from the approvees, empty list outside it. T: injected parameters – contract validation, parameterised queries (Part01 §16.2 A03) |
| Threat review – TB-3 AMS → EIMS, SMS | S: AMS impersonated – relayed user token, network policies (Part01 §9.9). E: wider scope than the user's – EIMS and SMS apply the relayed user's own scope. I: SMS returns status codes only, no amounts |
| Threat review – TB-5 AMS → database | I: data at rest – encrypted storage. No writes |

###### 3.2.5.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| View requested | None (C-05); NOT-AMS-02 is shown as the Pending row and count | `process` API-AMS-07; steps `validated`, `approvees-read`, `listed` (count), `salary-status-read` or `salary-status-unavailable` (History); exit with result and duration | None – read only |
| Refused (Employee role) | None | Event type `refused` with the reason and user (FR-ADM-117) | None |

###### 3.2.5.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0050-S01 | Manager's pending list | Positive | FR-AMS-020, 021 | M1 with reports A, B; 3 Submitted entries; M1's own entry Submitted | 3 rows oldest first; M1's own entry not listed; count 3 | API, E2E |
| AMS0050-S02 | Over 12 h flag | Positive | FR-AMS-021, BR-AMS-03 | 13-hour entry | overTwelveHours true; flag shown | API |
| AMS0050-S03 | Old waiting entry outside the month | Edge | D-150 | Submitted entry from last month | Listed in Pending with no date range | API |
| AMS0050-S04 | Nothing pending | Edge | FR-AMS-027 | No Submitted entries | Empty list; message shown | API, E2E |
| AMS0050-S05 | History of an inactive report | Positive | FR-AMS-020, BR-CMN-06 | Report deactivated last week | October entries listed with employeeActive false, "Inactive" shown | API, E2E |
| AMS0050-S06 | Salary disputed marker | Positive | FR-AMS-024, INT-10 | Approved day with a Disputed salary record | salaryStatus DISPUTED, canReopen true | API, E2E |
| AMS0050-S07 | Accepted salary – no Reopen | Negative | FR-AMS-024 | Approved day with an Accepted record | canReopen false | API |
| AMS0050-S08 | SMS unavailable | Failure | XF-03, NFR-02 | SMS down | 200, salaryStatusAvailable false; no marker, no Reopen; Retry note | API, E2E |
| AMS0050-S09 | Admin sees only the top-level employee | Positive | D-58, FR-AMS-026 | Admin session | Only the top-level employee's entries | API |
| AMS0050-S10 | Manager change | Edge | XF-08, D-150 | B moved from M1 to M2 | B's pending and history listed for M2 at once; none for M1 | API |
| AMS0050-S11 | Filter by an employee outside the team | Negative | FR-UM-015 | employeeId of another team | 200 with an empty list | API |
| AMS0050-S12 | Employee calls the API | Negative | BRD §4.2 | Employee session | 403 AMS-ACC-002; refused entry in the activity log | API |
| AMS0050-S13 | From after To | Negative | FR-AMS-020 | from 2026-11-30, to 2026-11-01 | 400 AMS-VAL-011 | API |
| AMS0050-S14 | Heaviest read | Performance | NFR-01, PT-06 | 10 users, 150 at 2×, one month of a team | Service p95 ≤ 500 ms including the EIMS and SMS calls | Performance |
| AMS0050-S15 | Disputed day of an inactive owner – no Reopen | Negative | BR-CMN-06, D-213 | Approved day, Disputed salary record, owner inactive | canReopen false; "Inactive" and "Salary disputed" shown | API |

##### 3.2.5.6 Notes, issues & assumptions

1. Note: the INT-10 salary-status read (a list of up to 100 attendance ids, relayed user token, status per id) is designed by SMS in PMS-HLD-Part02-M4-SMS as SMS0110; AMS0080 and AMS0130 use the same read.
2. Note: the decision column shows the approver id stored with the decision (UX summary §4); a name for it is not part of the POC screens.

#### 3.2.6 AMS0060 – Approve attendance (Module: AMS, Approved)

##### 3.2.6.1 Purpose, trigger and conditions

The approver approves one or several submitted entries; each approved entry is locked and handed to SMS, which generates its salary record (FR-AMS-022, 030; XF-02).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Approve" on a Pending row or "Approve selected" on SCR-AMS-03; "Approve" or "Approve selected" on attendance items of the approvals inbox (SH0040) |
| Pre-conditions | Each item Submitted, owned by one of the caller's approvees (never the caller, BR-CMN-08), at the version the approver loaded; no submitted or approved leave on its date and the date not before the employee's date of joining (re-check at approval, D-147) |
| Post-conditions | Per item, in its own transaction: status Approved, approver and decision time stored, version + 1, audit entries and one outbox row `ams.attendance.approved`; failed items unchanged with their own error. Outbox rows are published by AMS0090; SMS generates the salary record (SMS0080, normally within 1 minute, NFR-01) |

##### 3.2.6.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (AMS-ACC-002) | – |
| Manager | Approve | Entries of current direct reports, active or inactive (BR-CMN-06), from API-EIMS-25 at decision time; never own entries |
| Admin | Approve | Entries of the top-level employee only (D-58) |

##### 3.2.6.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-022, 030; FR-CMN-011, 014; NOT-AMS-05 |
| BRD business / validation rules | VR-AMS-03, VR-AMS-04; BR-CMN-01, 02, 05, 06, 08, 10, 12, 17, 19 |
| BRD NFRs | NFR-01, NFR-05, NFR-06 |
| UX | UJ-AMS-03, UJ-SH-04, UJ-SYS-01; SCR-AMS-03, SCR-SH-04; PT-03 (Part01 §14) |
| Decisions | D-24, D-58, D-122, D-123, D-124, D-126, D-137, D-147, D-150, D-151; ADR-006 |
| Related functions – depends on | AMS0050 (pending list); EIMS0180 (API-EIMS-25), EIMS0170 (API-EIMS-23); LMS0070 (INT-06); AMS0090 (publishes the outbox row); UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SH0040 (inbox decisions); SMS0080 (consumes `ams.attendance.approved`); AMS0100 (approved attendance for JOB-CMN-01) |

##### 3.2.6.4 Navigation & prototype reference

**Navigation:** Menu > Attendance > Team > Pending > Approve / Approve selected · Approvals > Attendance tab > Approve / Approve selected

**Prototype:** `docs/01-ux/mockups/html/scr-ams-03-team-review.html`, `docs/01-ux/mockups/html/scr-sh-04-approvals.html` · UX summaries `scr-ams-03-team-review.md`, `scr-sh-04-approvals.md`

##### 3.2.6.5 Solution approach

###### 3.2.6.5.1 Design description

The [Approve attendance] function covers one activity:

1. Approve one or several entries

**Approve one or several entries**

1. The selected rows (one or more) are sent with the versions the approver loaded; the answer has one result per item – approved items leave the Pending list, failed items stay selected with their own error (FR-AMS-022, FR-CMN-014). Messages: "Approved. Salary record will be generated." on SCR-AMS-03; "<n> item(s) approved." in the inbox.
2. Saved via [API-AMS-08 : POST /api/ams/v1/attendance-entries/approve (Purpose : approve up to 100 submitted entries of the caller's approvees, one result per item)].
3. DB entities: [ATTENDANCE], [AUDIT_ENTRY], [OUTBOX_EVENT]
4. Rules: BR-CMN-01 and BR-CMN-08 (approver of the owner, never the owner); status Submitted; version per item; re-check of VR-AMS-04 / BR-CMN-10 (leave on the date) and VR-AMS-03 (date of joining) per item (D-147); BR-CMN-12 (several at once).

###### 3.2.6.5.2 Design notes

1. **One local transaction per item (D-137 pattern).** Items are processed in request order; each item's status change, decision fields, version, audit entries and outbox row are written in one local transaction, so an approved entry always has its event and a failed item changes nothing (ADR-006, anchor §6.2). The request answers 200 with a result per item whenever the request itself is valid (anchor §6.1).
2. **Remote reads per request, not per item (D-151).** Before any transaction: one API-EIMS-25 call (the caller's approvees, relayed user token – the approver check, XF-08); one API-EIMS-23 call for the distinct owners of the items (date of joining); one INT-06 leave read per owner and 31-day window covering that owner's items, run in parallel. About 10 items of 3 employees need about 5 remote calls (PT-03).
3. **Re-check at approval (OI-P02-02, D-147, D-151).** An item whose date now has submitted or approved leave fails with AMS-BUS-002; an item dated before the employee's current date of joining fails with AMS-BUS-003. Both stay Submitted and selected; the approver rejects them with remarks (AMS0070). No automatic decision. If LMS cannot answer for an owner, that owner's items fail with AMS-SYS-003 – the check is never skipped; if EIMS cannot answer, the whole request is refused with 503 AMS-SYS-002.
4. **Approver check under the row lock.** In each item's transaction the row is locked, then the owner is checked against the approvees read for this request, the status against Submitted and the version against the item's version (AMS-ACC-001, AMS-BUS-001, AMS-CON-001). An entry of a report deactivated while waiting is still decided (BR-CMN-06).
5. **Decision fields.** `approver_id` = the caller (Employee Id, or the Admin user name), `approved_at` = the transaction time (UTC); the approver is stored only now (D-123 (5)).
6. **Outbox row.** One OUTBOX_EVENT row with the anchor §6.2 envelope: new `eventId`, `eventType` `ams.attendance.approved`, `eventVersion` 1, `occurredAt` = the decision time, `source` ams, `flowRef` and `traceparent` of the request, `actor` (EMPLOYEE with the Employee Id, or ADMIN with the user name), `subject` (attendance, id, the new version); payload attendanceId, employeeId, workDate, fromTime, toTime, hours, approverId, approvedAt (D-147). Schema and publishing in AMS0090.
7. **Over 12 h.** Information only (BR-AMS-03); never refuses an approval.

###### 3.2.6.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor M as Manager / Admin
  participant FE as AMS package or shell inbox
  participant GW as API gateway
  participant A as AMS service
  participant E as EIMS
  participant L as LMS
  participant DB as ams database
  M->>FE: Approve one or selected rows
  FE->>GW: POST attendance-entries/approve (items id and version, CSRF token)
  GW->>A: Same request (access token, X-Flow-Ref)
  A->>A: Validate request (1 to 100 items)
  A->>E: API-EIMS-25 my approvees (user token relayed)
  A->>DB: Read the items
  A->>E: API-EIMS-23 details of the owners (date of joining)
  alt EIMS not available
    A-->>FE: 503 AMS-SYS-002
  else Approvees and details read
    par One leave read per owner and 31-day window
      A->>L: INT-06 leave dates (service token)
      L-->>A: Leave dates, or no answer
    end
    loop Each item in request order
      alt Not in scope, leave or joining-date clash, or LMS not answering
        A->>A: Item failed (AMS-ACC-001, AMS-BUS-002, AMS-BUS-003 or AMS-SYS-003)
      else Checks pass
        A->>DB: Begin, lock row, check owner, status and version
        A->>DB: Approved, approver, decision time, version, audit, outbox row, commit
      end
    end
    A-->>FE: 200 results per item
    FE-->>M: Approved items removed, failed items stay selected with their error
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | AMS → EIMS | API-EIMS-25 (INT-04), API-EIMS-23 (INT-03) | Read only; required |
| 2 | Sync call, service token | AMS → LMS | INT-06 leave dates (LMS0070) | Read only; required per owner – failure fails that owner's items (AMS-SYS-003) |
| 3 | Local transaction per item | AMS | – | Status, version, audit and outbox row in one transaction |
| 4 | Event (asynchronous) | AMS (AMS0090) → SMS (SMS0080) | `ams.attendance.approved` (INT-01) | Transactional outbox, at-least-once, idempotent consumer by event id and version (XF-02, anchor §6.2); JOB-CMN-01 repairs (XF-04) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → AMS | Approve with the items (id, version) | – |
| 2 | AMS | Validate the request | Invalid: 400 AMS-VAL-012 |
| 3 | AMS → EIMS, database | Approvees (API-EIMS-25), the items, owners' details (API-EIMS-23) | EIMS failure: 503 AMS-SYS-002 |
| 4 | AMS → LMS | One leave read per owner and 31-day window, in parallel | Leave dates, or no answer for that owner |
| 5 | AMS, per item | Scope, leave, joining-date and LMS-answer checks | Failed item: AMS-ACC-001, AMS-BUS-002, AMS-BUS-003 or AMS-SYS-003 |
| 6 | AMS → database, per item | Begin, lock, check owner, status and version; Approved, decision fields, version, audit, outbox row; commit | Failed item: AMS-BUS-001 or AMS-CON-001 |
| 7 | AMS → frontend → user | 200 with one result per item | Approved items leave the list; failed items stay selected with their error |
| 8 | AMS0090 → broker → SMS | Outbox row published; salary record generated | XF-02 |

###### 3.2.6.5.4 Frontend

Only what is not already in the UX summary:

1. A single-row Approve sends a one-item list; the bulk bar sends the selected rows (at most 100 – the page size).
2. Results are matched by id: done items are removed and the Pending count reloads; failed items stay selected with the error message of their code (anchor §6.5).

###### 3.2.6.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-08 | Approve attendance | POST /api/ams/v1/attendance-entries/approve | Approve up to 100 submitted entries of the caller's approvees | items[]: id, version (1 to 100, ids unique) | results[]: id, outcome (done, failed), version, error (code, message) | Manager, Admin |

1. One local transaction per item, outbox row included; no automatic retry of the command (anchor §6.1).
2. Always 200 for a valid request, even when every item failed (FR-CMN-014); 400 AMS-VAL-012 for an invalid request; 503 AMS-SYS-002 when EIMS cannot be read.

###### 3.2.6.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R, U | Read and lock each item; status APPROVED, approver_id, approved_at, version + 1 |
| AUDIT_ENTRY | C | `status` SUBMITTED → APPROVED; process API-AMS-08 |
| OUTBOX_EVENT | C | One `ams.attendance.approved` row per approved item, unsent |

###### 3.2.6.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 bulk request (1 to 100 unique items) | API | AMS-VAL-012 | 400 | Generic validation message |
| BR-CMN-01, 08 – not the caller's approvee, or not found | API (per item) | AMS-ACC-001 | Item failed | "You don't have access to this page." |
| BR-CMN-05 – status no longer Submitted | API (per item) | AMS-BUS-001 | Item failed | Action not possible in the current status; refresh |
| BR-CMN-10, VR-AMS-04 – leave on the date (D-147) | API (per item) | AMS-BUS-002 | Item failed | "Leave on <date> – reject this entry instead." |
| VR-AMS-03 – before the date of joining (D-147, XF-07) | API (per item) | AMS-BUS-003 | Item failed | "Date is before the employee's date of joining – reject this entry instead." |
| FR-CMN-014 | API (per item) | AMS-CON-001 | Item failed | "This item was changed by someone else. Refresh to see the latest." |
| BRD §4.2 – Employee | Gateway, API | AMS-ACC-002 | 403 | "You don't have access to this page." |
| – LMS not answering for the owner | API (per item) | AMS-SYS-003 | Item failed | "Couldn't check leave – please try again." with the reference |
| – EIMS unavailable | API | AMS-SYS-002 | 503 | Generic message with the reference |
| – | API | AMS-SYS-001 | 500 | As above |

###### 3.2.6.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-08: Manager and Admin route; each item's owner must be in the approvees read from EIMS for the token, checked under the row lock |
| Sensitive fields | None in AMS (Internal, D-80); the event carries no wage data |
| Masking (UI / API response) | Not needed within the scope |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage; broker connection per Part01 §8.3 |
| Logging rule | Caller, item count, outcome counts and per-item codes with ids; never remarks |
| Threat review – TB-1 browser → gateway | T: forged approval – CSRF token. S: session theft – HttpOnly cookie, idle timeout |
| Threat review – TB-2 gateway → AMS | E: approving own or another team's entries – approvees from EIMS for the token, never from the request; self never in the approvees (BR-CMN-08). T: lost update – version per item under the row lock. R: decision without a trace – approver and time stored, audit and flow reference |
| Threat review – TB-3 AMS → EIMS, LMS, broker | S: AMS impersonated – relayed user token to EIMS, service token to LMS, broker credentials per service (Part01 §9.9, §8.3). T / R: event changed or unattributed – written in the same transaction as the decision, envelope with event id, actor, subject version and flow reference (anchor §6.2) |
| Threat review – TB-5 AMS → database | R: audit entries and outbox row in the same transaction. T: change outside the application – service credentials, insert-only audit grant |

###### 3.2.6.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Items approved | None (C-05); NOT-AMS-05 is the Approved status in the owner's calendar | `process` API-AMS-08; steps `validated`, `approvees-read`, `employees-read`, `leave-rechecked`, then per item `approved` with `outbox-written`, or `item-failed` with its code; exit with done and failed counts | Per item: `status` SUBMITTED → APPROVED; changed_by the approver |

###### 3.2.6.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0060-S01 | Approve 5 selected rows | Positive | FR-AMS-022 | 5 Submitted entries of 2 reports | 200, 5 done; 5 outbox rows; 5 salary records in SMS within 1 minute | API, E2E |
| AMS0060-S02 | One item changed meanwhile | Concurrency | FR-CMN-014 | 3 items, one approved in another tab | 2 done, 1 failed AMS-BUS-001 and stays selected | API, E2E |
| AMS0060-S03 | Stale version | Concurrency | FR-CMN-014 | Item resubmitted after loading | Item failed AMS-CON-001 | API |
| AMS0060-S04 | Leave approved after the attendance was submitted | Edge | BR-CMN-10, D-147 | Submitted entry and approved leave on 12-Nov (simultaneous submissions) | Item failed AMS-BUS-002; entry stays Submitted; no outbox row | API |
| AMS0060-S05 | Date of joining moved after submit | Edge | VR-AMS-03, XF-07, D-147 | Entry on 12-Oct; joining date now 15-Oct | Item failed AMS-BUS-003 | API |
| AMS0060-S06 | LMS unavailable | Failure | D-151 | LMS down | Every item failed AMS-SYS-003; nothing approved | API |
| AMS0060-S07 | EIMS unavailable | Failure | XF-08 | EIMS down | 503 AMS-SYS-002; nothing approved | API |
| AMS0060-S08 | Item of another team | Negative | BR-CMN-01, FR-UM-015 | Item of a non-report | Item failed AMS-ACC-001; refused entry in the activity log | API |
| AMS0060-S09 | Manager's own entry | Negative | BR-CMN-08 | Own Submitted entry id | Item failed AMS-ACC-001 | API |
| AMS0060-S10 | Admin approves the top-level employee | Positive | D-58 | Top-level employee's Submitted entry | Done; approver_id = Admin user name; event actor ADMIN | API |
| AMS0060-S11 | Report deactivated while waiting | Edge | BR-CMN-06 | Owner inactive | Done; salary record generated | API |
| AMS0060-S12 | Broker down at approval | Failure | ADR-006 | Broker unavailable | Approval succeeds; outbox rows stay unsent and are published when the broker is back | API |
| AMS0060-S13 | 101 items | Negative | Anchor §6.1 | – | 400 AMS-VAL-012 | API |
| AMS0060-S14 | Morning bulk approval | Performance | NFR-01, PT-03 | 15 users, 225 approvals of about 10 items at 2× | Service p95 ≤ 500 ms; salary records within 1 minute | Performance |

##### 3.2.6.6 Notes, issues & assumptions

1. Note: the approvals inbox (SH0040) calls API-AMS-08 for attendance items, one request per module (XF-05 step 6); its counts come from AMS0130.

#### 3.2.7 AMS0070 – Reject attendance with remarks (Module: AMS, Approved)

##### 3.2.7.1 Purpose, trigger and conditions

The approver returns one submitted entry to its owner with remarks; the owner corrects and resubmits it, or discards it (FR-AMS-023).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Reject" on a Pending row of SCR-AMS-03 or on an attendance item of the approvals inbox (SH0040), confirmed in the remarks dialog |
| Pre-conditions | Entry Submitted, owned by one of the caller's approvees; the loaded version; remarks given (BR-CMN-03) |
| Post-conditions | Status Rejected with the remarks, approver and decision time stored, version + 1, audit; the entry is back with the owner (to-do item and red banner, NOT-AMS-03); "Rejected and returned to <name>." No event |

##### 3.2.7.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (AMS-ACC-002) | – |
| Manager | Approve (reject) | As AMS0060 |
| Admin | Approve (reject) | As AMS0060 – the top-level employee only |

##### 3.2.7.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-023; FR-CMN-011; NOT-AMS-03 |
| BRD business / validation rules | BR-CMN-01, 02, 03, 04, 06, 08, 12, 19 |
| BRD NFRs | NFR-03, NFR-05 |
| UX | UJ-AMS-03, UJ-SH-04; SCR-AMS-03, SCR-SH-04 (dialog) |
| Decisions | D-24, D-58, D-123, D-137, D-150, D-151 |
| Related functions – depends on | AMS0050 (pending list); EIMS0180 (API-EIMS-25); UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SH0040; AMS0020, AMS0030, AMS0040 (owner corrects, resubmits or discards); AMS0130 (owner's to-do item) |

##### 3.2.7.4 Navigation & prototype reference

**Navigation:** Menu > Attendance > Team > Pending > Reject · Approvals > Attendance tab > Reject

**Prototype:** `docs/01-ux/mockups/html/scr-ams-03-team-review.html`, `docs/01-ux/mockups/html/scr-sh-04-approvals.html` · UX summaries `scr-ams-03-team-review.md`, `scr-sh-04-approvals.md`

##### 3.2.7.5 Solution approach

###### 3.2.7.5.1 Design description

The [Reject attendance with remarks] function covers one activity:

1. Reject one entry with remarks

**Reject one entry with remarks**

1. The dialog requires remarks (not blank, at most 500 characters); one entry at a time (BR-CMN-12, D-24). Message: "Rejected and returned to <name>." (FR-AMS-023).
2. Saved via [API-AMS-09 : POST /api/ams/v1/attendance-entries/{id}/reject (Purpose : reject one submitted entry of the caller's approvees with remarks)].
3. DB entities: [ATTENDANCE], [AUDIT_ENTRY]
4. Rules: BR-CMN-03 (remarks), BR-CMN-01 and 08 (approver of the owner), status Submitted, version.

###### 3.2.7.5.2 Design notes

1. **Scope as AMS0060.** One API-EIMS-25 call before the transaction; under the row lock the owner is checked against the approvees, the status against Submitted and the version (AMS-ACC-001 neutral 404, AMS-BUS-001, AMS-CON-001). The owner's name for the message comes from the approvees response.
2. **No leave or joining-date check, no event (D-151).** A reject is always possible for a waiting entry – it is the way out of a re-check clash (AMS-BUS-002, 003); a Submitted entry has no salary record, so nothing is handed to SMS.
3. **Decision fields.** `approver_id` = the caller, `approved_at` = the decision time, `remarks` = the reason (BR-CMN-02); they stay on the record until the owner resubmits (AMS0030 clears them, kept in the audit); the reopened flag stays clear, so the owner sees "returned – please correct" (NOT-AMS-03, D-155).

###### 3.2.7.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor M as Manager / Admin
  participant FE as AMS package or shell inbox
  participant GW as API gateway
  participant A as AMS service
  participant E as EIMS
  participant DB as ams database
  M->>FE: Reject, enter remarks, confirm
  FE->>GW: POST attendance-entries/id/reject (remarks, version, CSRF token)
  GW->>A: Same request (access token, X-Flow-Ref)
  A->>A: Validate remarks (required, at most 500)
  alt Remarks missing or too long
    A-->>FE: 400 AMS-VAL-013
  else Valid
    A->>E: API-EIMS-25 my approvees (user token relayed)
    alt EIMS not available
      A-->>FE: 503 AMS-SYS-002
    else Approvees read
      A->>DB: Begin, lock row, check owner, status and version
      alt Not in scope, status or version changed
        A->>DB: Rollback
        A-->>FE: 404 AMS-ACC-001, 422 AMS-BUS-001 or 409 AMS-CON-001
      else OK
        A->>DB: Rejected, remarks, approver, decision time, version, audit, commit
        A-->>FE: 200 entry, new version
        FE-->>M: Rejected and returned to name
      end
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | AMS → EIMS | API-EIMS-25 (INT-04) | Read only; required |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → AMS | Reject with remarks and version | – |
| 2 | AMS | Validate remarks | Missing or too long: 400 AMS-VAL-013 |
| 3 | AMS → EIMS | My approvees (API-EIMS-25) | Failure: 503 AMS-SYS-002 |
| 4 | AMS → database | Begin, lock, check owner, status and version | 404 AMS-ACC-001, 422 AMS-BUS-001 or 409 AMS-CON-001 |
| 5 | AMS → database | Rejected with remarks, approver, decision time, version, audit; commit | – |
| 6 | AMS → frontend → user | 200 | "Rejected and returned to <name>." |

###### 3.2.7.5.4 Frontend

Only what is not already in the UX summary:

1. The remarks dialog (anchor §6.5) checks "Remarks are required to reject." and the 500-character limit before sending; the Pending list and count reload after success.

###### 3.2.7.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-09 | Reject attendance | POST /api/ams/v1/attendance-entries/{id}/reject | Reject one submitted entry of the caller's approvees with remarks | remarks, version | 200 entry with status REJECTED, employeeName, new version | Manager, Admin |

One local transaction; no events; not retried automatically.

###### 3.2.7.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R, U | Lock; status REJECTED, remarks, approver_id, approved_at, version + 1 |
| AUDIT_ENTRY | C | `status` SUBMITTED → REJECTED with the remarks; process API-AMS-09 |

###### 3.2.7.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-CMN-03 | UI, API | AMS-VAL-013 | 400 | "Remarks are required to reject." / at most 500 characters |
| BR-CMN-01, 08 – not the caller's approvee, or not found | API | AMS-ACC-001 | 404 | "You don't have access to this page." |
| BR-CMN-05 – status no longer Submitted | API | AMS-BUS-001 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 | API | AMS-CON-001 | 409 | "This item was changed by someone else. Refresh to see the latest." |
| BRD §4.2 – Employee | Gateway, API | AMS-ACC-002 | 403 | "You don't have access to this page." |
| – EIMS unavailable | API | AMS-SYS-002 | 503 | Generic message with the reference |
| – | API | AMS-SYS-001 | 500 | As above |

###### 3.2.7.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-09: Manager and Admin route; owner in the approvees read for the token, checked under the row lock |
| Sensitive fields | None (Internal, D-80); remarks are free text |
| Masking (UI / API response) | Not needed within the scope |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Ids, statuses and result; remarks never logged (Part01 §10.8) – kept only in the record and the audit |
| Threat review – TB-1 browser → gateway | T: forged reject – CSRF token |
| Threat review – TB-2 gateway → AMS | E: rejecting another team's or own entry – approvees from EIMS for the token, neutral 404. T: lost update – version check. R: approver, time and remarks stored and audited |
| Threat review – TB-3 AMS → EIMS | S: relayed user token, network policies (Part01 §9.9) |
| Threat review – TB-5 AMS → database | R: audit in the same transaction |

###### 3.2.7.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Entry rejected | None (C-05); NOT-AMS-03 is the owner's to-do item and red banner | `process` API-AMS-09; steps `validated`, `approvees-read`, `version-checked`, `rejected` | `status` SUBMITTED → REJECTED with the remarks; changed_by the approver |

###### 3.2.7.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0070-S01 | Reject with remarks | Positive | FR-AMS-023 | Submitted entry of a report | 200 Rejected; "Rejected and returned to <name>."; owner sees the red banner and a to-do item | API, E2E |
| AMS0070-S02 | Empty remarks | Negative | BR-CMN-03 | – | 400 AMS-VAL-013 "Remarks are required to reject." | API, E2E |
| AMS0070-S03 | 501 characters | Negative | BR-CMN-03 | – | 400 AMS-VAL-013 | API |
| AMS0070-S04 | Reject after a re-check clash | Positive | D-147, D-151 | Approval failed AMS-BUS-002 | Reject succeeds; entry Rejected; owner discards it | API |
| AMS0070-S05 | Already approved by someone else | Concurrency | FR-CMN-014 | Approved in another session | 422 AMS-BUS-001 | API |
| AMS0070-S06 | Entry of another team | Negative | BR-CMN-01 | Non-report's entry | 404 AMS-ACC-001; refused entry in the activity log | API |
| AMS0070-S07 | Inbox reject | Positive | FR-CMN-011 | Attendance item in SCR-SH-04 | Same result as S01; item leaves the inbox | E2E |

##### 3.2.7.6 Notes, issues & assumptions

1. Note: reject is one entry at a time (BR-CMN-12); there is no bulk reject API.

#### 3.2.8 AMS0080 – Reopen approved attendance after a salary dispute (Module: AMS, Approved)

##### 3.2.8.1 Purpose, trigger and conditions

The approver sends an approved day back to the employee because the disputed salary shows the attendance was wrong; the attendance becomes Rejected and SMS voids its salary record (FR-AMS-025, 031; BR-CMN-15; XF-03).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Reopen" on a "Salary disputed" row of SCR-AMS-03 History (AMS0050), or "Reopen attendance" on a disputed salary record in SCR-SMS-02 or the approvals inbox (SMS0070 dialog), confirmed with remarks after the effect is explained |
| Pre-conditions | Entry Approved, owned by one of the caller's approvees, at the version sent; its salary record Disputed, checked on the server through INT-10 (D-122); remarks given (BR-CMN-03) |
| Post-conditions | One transaction: status Rejected with the reopen remarks, reopener and reopen time as decision fields, version + 1, audit, one outbox row `ams.attendance.reopened`; AMS0090 publishes it and SMS voids the salary record (SMS0090); the entry is back with the owner (NOT-AMS-04); "Attendance reopened. Salary record voided." |

##### 3.2.8.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (AMS-ACC-002) | – |
| Manager | Approve (reopen) | As AMS0060: current direct reports; reopen only while the owner is active (AMS-BUS-005, D-213); never own entries |
| Admin | Approve (reopen) | The top-level employee only (D-58) |

##### 3.2.8.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-024, 025, 031; FR-CMN-012; FR-SMS-026, 042, 046; NOT-AMS-04 |
| BRD business / validation rules | BR-CMN-01, 02, 03, 05, 06, 08, 15, 19 |
| BRD NFRs | NFR-01, NFR-05, NFR-06 |
| UX | UJ-AMS-04, UJ-SMS-03, UJ-SYS-03; SCR-AMS-03, SCR-SMS-02, SCR-SH-04 |
| Decisions | D-07, D-25, D-33, D-78, D-122, D-123, D-124, D-150, D-151, D-152; ADR-006 |
| Related functions – depends on | AMS0050 (History marker); EIMS0180 (API-EIMS-25); SMS0110 (INT-10 server-side check); AMS0090 (publishes the outbox row); UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SMS0070 (reopen dialog, documented cross-module action, anchor §6.5); SH0040; SMS0090 (consumes `ams.attendance.reopened`); AMS0020 to AMS0040 (owner corrects, resubmits or discards) |

##### 3.2.8.4 Navigation & prototype reference

**Navigation:** Menu > Attendance > Team > History > Reopen · Salary > Team > disputed record > Reopen attendance · Approvals > Salary tab > Reopen attendance

**Prototype:** `docs/01-ux/mockups/html/scr-ams-03-team-review.html`, `scr-sms-02-team-review.html`, `scr-sh-04-approvals.html` · UX summaries `scr-ams-03-team-review.md`, `scr-sms-02-team-review.md`, `scr-sh-04-approvals.md`

##### 3.2.8.5 Solution approach

###### 3.2.8.5.1 Design description

The [Reopen approved attendance after a salary dispute] function covers one activity:

1. Reopen with remarks after confirming the effect

**Reopen with remarks after confirming the effect**

1. The dialog explains the effect – attendance back to the employee as Rejected, salary record Voided – and requires remarks (FR-AMS-025, FR-CMN-012); Reopen is not offered for an inactive owner (D-213).
2. Saved via [API-AMS-10 : POST /api/ams/v1/attendance-entries/{id}/reopen (Purpose : reopen one approved entry of the caller's approvees whose salary record is disputed)].
3. DB entities: [ATTENDANCE], [AUDIT_ENTRY], [OUTBOX_EVENT]
4. Rules: BR-CMN-15 (only to resolve a disputed salary record, server-side INT-10 check, D-122), BR-CMN-03 (remarks), BR-CMN-01 and 08 (approver of the owner), status Approved, version.

###### 3.2.8.5.2 Design notes

1. **Version from either caller (D-152).** The body always carries remarks and the attendance version (anchor §6.1). AMS0050 has the version in its rows; the SMS0070 dialog gets `attendanceId` and `attendanceVersion` from the SMS salary-record responses – the version SMS last applied, which equals the current version of an Approved entry because only a reopen changes it (requirement for PMS-HLD-Part02-M4-SMS).
2. **Server-side salary check (D-122).** Before the transaction AMS reads API-EIMS-25 (approvees) and the salary status of this attendance through INT-10 (SMS0110, one id, relayed user token). Not DISPUTED refuses the reopen (AMS-BUS-004); SMS not answering refuses it with a retry message and the reference (AMS-SYS-004, anchor XF-03) – a reopen is never done without the check.
3. **One transaction with the outbox row.** Under the row lock: owner in the approvees, status Approved, version; then status Rejected, `remarks` = the reopen remarks, the reopened flag set (D-155), `approver_id` = the reopener, `approved_at` = the reopen time (the latest decision, D-152), version + 1, audit, and one OUTBOX_EVENT row – envelope per anchor §6.2 (`eventType` `ams.attendance.reopened`, actor, subject with the new version); payload attendanceId, employeeId, workDate, remarks, reopenedBy, reopenedAt (anchor §6.2, FR-SMS-042). The earlier approval stays in the audit trail and the approved event.
4. **Race with Keep as is.** If another approver closes the dispute with Keep as is between the check and the reopen, the reopen still applies and SMS voids the record, because the attendance is no longer Approved (BR-CMN-15, anchor XF-03); the window is the time of one request.
5. **Inactive owner (D-213, amends D-152).** An inactive owner cannot sign in to correct and resubmit, so a reopen would leave the approved day unpaid. AMS reads the owner's active flag from the approvees response (API-EIMS-25, `employeeActive`) and refuses the reopen with AMS-BUS-005 before the salary check; the dispute is closed with Keep as is (SMS0060). A deactivation between this read and the commit is not rechecked – the reopen then applies and the day stays unpaid (same window as note 4).
6. **Order of events.** The reopened event carries a higher version than the approved event, so SMS ignores a late approved event (anchor §6.2, D-122); a later re-approval publishes a new approved event with a still higher version (XF-03 step 8).

###### 3.2.8.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor M as Manager / Admin
  participant FE as AMS package or SMS dialog
  participant GW as API gateway
  participant A as AMS service
  participant E as EIMS
  participant S as SMS
  participant DB as ams database
  M->>FE: Reopen, read the effect, enter remarks, confirm
  FE->>GW: POST attendance-entries/id/reopen (remarks, version, CSRF token)
  GW->>A: Same request (access token, X-Flow-Ref)
  A->>A: Validate remarks
  alt Remarks missing or too long
    A-->>FE: 400 AMS-VAL-013
  else Valid
    A->>E: API-EIMS-25 my approvees (user token relayed)
    Note over A: Owner inactive in the approvees response: 422 AMS-BUS-005, no INT-10 call
    A->>S: INT-10 salary status of this attendance (user token relayed)
    alt EIMS or SMS not available
      A-->>FE: 503 AMS-SYS-002 or AMS-SYS-004 with retry message
    else Salary record not Disputed
      A-->>FE: 422 AMS-BUS-004
    else Disputed
      A->>DB: Begin, lock row, check owner, status Approved and version
      alt Not in scope, status or version changed
        A->>DB: Rollback
        A-->>FE: 404 AMS-ACC-001, 422 AMS-BUS-001 or 409 AMS-CON-001
      else OK
        A->>DB: Rejected, remarks, reopener, reopen time, version, audit, outbox row, commit
        A-->>FE: 200 entry, new version
        FE-->>M: Attendance reopened. Salary record voided.
      end
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | AMS → EIMS | API-EIMS-25 (INT-04) | Read only; required |
| 2 | Sync call, user token relayed | AMS → SMS | INT-10 salary status (SMS0110) | Read only; required – reopen refused unless Disputed (D-122) |
| 3 | Local transaction | AMS | – | Status, decision fields, version, audit and outbox row in one transaction |
| 4 | Event (asynchronous) | AMS (AMS0090) → SMS (SMS0090) | `ams.attendance.reopened` (INT-02) | Transactional outbox, idempotent consumer by event id and version; void is idempotent; JOB-CMN-01 voids a record whose attendance is no longer Approved (XF-03, XF-04) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → AMS | Reopen with remarks and the attendance version | – |
| 2 | AMS | Validate remarks | Missing or too long: 400 AMS-VAL-013 |
| 3 | AMS → EIMS, SMS | Approvees (API-EIMS-25); salary status of the attendance (INT-10) | Failure: 503 AMS-SYS-002 or AMS-SYS-004; owner inactive: 422 AMS-BUS-005 (before the salary check); not Disputed: 422 AMS-BUS-004 |
| 4 | AMS → database | Begin, lock, check owner, status Approved and version | 404 AMS-ACC-001, 422 AMS-BUS-001 or 409 AMS-CON-001 |
| 5 | AMS → database | Rejected, remarks, reopener, reopen time, version, audit, outbox row; commit | – |
| 6 | AMS → frontend → user | 200 | "Attendance reopened. Salary record voided." |
| 7 | AMS0090 → broker → SMS | Reopened event published; salary record voided | XF-03 |

###### 3.2.8.5.4 Frontend

Only what is not already in the UX summaries:

1. The AMS package shows Reopen only on rows with `canReopen` (AMS0050); the SMS dialog (SMS0070) calls the same API with the attendance id and version from the salary record – the one documented cross-module call of a module package (anchor §6.5).
2. After success the calling screen reloads its list; the salary record shows Voided once SMS has processed the event (normally within 1 minute).

###### 3.2.8.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-10 | Reopen attendance | POST /api/ams/v1/attendance-entries/{id}/reopen | Reopen one approved entry of the caller's approvees whose salary record is disputed | remarks, version | 200 entry with status REJECTED, remarks, new version | Manager, Admin (top-level employee) |

One local transaction with the outbox row; not retried automatically.

###### 3.2.8.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R, U | Lock; status REJECTED, remarks, approver_id, approved_at, version + 1 |
| AUDIT_ENTRY | C | `status` APPROVED → REJECTED with the reopen remarks; process API-AMS-10 |
| OUTBOX_EVENT | C | One `ams.attendance.reopened` row, unsent |

###### 3.2.8.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-CMN-03 | UI, API | AMS-VAL-013 | 400 | Remarks required, at most 500 characters |
| BR-CMN-15, D-122 – salary record not Disputed | API | AMS-BUS-004 | 422 | "This attendance can be reopened only while its salary record is disputed. Refresh to see the latest." (D-213) |
| BR-CMN-06, D-213 – owner is inactive | API | AMS-BUS-005 | 422 | "The employee is no longer active, so the attendance can't be reopened. Close the dispute with Keep as is." |
| BR-CMN-05 – status no longer Approved | API | AMS-BUS-001 | 422 | Action not possible in the current status; refresh |
| BR-CMN-01, 08 – not the caller's approvee, or not found | API | AMS-ACC-001 | 404 | "You don't have access to this page." |
| FR-CMN-014 | API | AMS-CON-001 | 409 | "This item was changed by someone else. Refresh to see the latest." |
| BRD §4.2 – Employee | Gateway, API | AMS-ACC-002 | 403 | "You don't have access to this page." |
| – SMS unavailable (XF-03) | API | AMS-SYS-004 | 503 | Retry message with "Reference: <flow reference>" |
| – EIMS unavailable | API | AMS-SYS-002 | 503 | As above |
| – | API | AMS-SYS-001 | 500 | As above |

###### 3.2.8.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-10: Manager and Admin route; owner in the approvees for the token under the row lock; salary status checked with the relayed user token, so SMS applies the same scope |
| Sensitive fields | None in AMS (Internal, D-80); the salary status is a code only, no amount |
| Masking (UI / API response) | Not needed within the scope |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage; broker connection per Part01 §8.3 |
| Logging rule | Ids, statuses and result; reopen remarks never logged (in the record, audit and event payload only; payload never logged, Part03 anchor §6) |
| Threat review – TB-1 browser → gateway | T: forged reopen – CSRF token |
| Threat review – TB-2 gateway → AMS | E: reopening outside the scope or without a dispute – approvees from EIMS and server-side INT-10 check, never trusting the screen. T: lost update – version. R: reopener, time and remarks stored and audited |
| Threat review – TB-3 AMS → EIMS, SMS, broker | S: relayed user token, broker credentials, network policies (Part01 §9.9, §8.3). T / R: event written in the decision transaction with event id, actor, subject version and flow reference (anchor §6.2) |
| Threat review – TB-5 AMS → database | R: audit and outbox row in the same transaction |

###### 3.2.8.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Entry reopened | None (C-05); NOT-AMS-04 is the owner's to-do item and red banner | `process` API-AMS-10; steps `validated`, `approvees-read`, `salary-status-checked`, `version-checked`, `reopened`, `outbox-written` | `status` APPROVED → REJECTED with the remarks; changed_by the reopener |

###### 3.2.8.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0080-S01 | Reopen from team history | Positive | FR-AMS-025, BR-CMN-15 | Approved day, salary record Disputed | 200 Rejected with remarks; outbox row; salary record Voided within 1 minute | API, E2E |
| AMS0080-S02 | Reopen from SCR-SMS-02 | Positive | FR-SMS-026, D-152 | Dialog with attendanceId and attendanceVersion from SMS | As S01 | E2E |
| AMS0080-S03 | Salary record Accepted | Negative | BR-CMN-15 | Approved day, record Accepted | 422 AMS-BUS-004; nothing changed | API |
| AMS0080-S04 | SMS unavailable | Failure | XF-03, D-122 | SMS down | 503 AMS-SYS-004 with reference; nothing changed | API |
| AMS0080-S05 | Reopened twice | Concurrency | FR-CMN-014 | Reopened in another session | 422 AMS-BUS-001 or 409 AMS-CON-001 | API |
| AMS0080-S06 | Keep as is at the same moment | Concurrency | BR-CMN-15, XF-03 | Another approver keeps as is after the check | Reopen applies; SMS voids the record | API |
| AMS0080-S07 | Correct and re-approve | Positive | XF-03 step 8 | Reopened entry | Owner resubmits; approval publishes a new approved event with a higher version; new salary record | API, E2E |
| AMS0080-S08 | Late approved event | Edge | D-122 | Approved event redelivered after the reopened event | SMS ignores it (lower version) | API (with SMS) |
| AMS0080-S09 | Inactive owner | Negative | BR-CMN-06, D-213 | Owner deactivated, dispute waiting | 422 AMS-BUS-005, nothing changed, no event; Keep as is still possible (SMS0060) | API, E2E |
| AMS0080-S10 | Empty remarks | Negative | BR-CMN-03 | – | 400 AMS-VAL-013 | API |
| AMS0080-S11 | Another team's entry | Negative | BR-CMN-01 | Non-report's entry | 404 AMS-ACC-001 | API |

##### 3.2.8.6 Notes, issues & assumptions

1. Note: SMS salary-record responses must carry `attendanceId` and `attendanceVersion` for the SMS0070 dialog (D-152) – a requirement for PMS-HLD-Part02-M4-SMS.
2. Decided (D-213, amends D-152; OI-P02M2-02 closed): reopen is refused for an inactive owner with AMS-BUS-005; the dispute is closed with Keep as is.

#### 3.2.9 AMS0090 – Publish attendance events from the outbox (Module: AMS, Approved)

##### 3.2.9.1 Purpose, trigger and conditions

A backend process in the AMS service publishes the attendance events written by AMS0060 and AMS0080 to the broker topic in the order they were written, so SMS generates and voids salary records within a minute (INT-01, INT-02; ADR-006). Its daily clean-up step JOB-AMS-01 deletes outbox rows sent more than 90 days ago (Part03 anchor §7, D-128).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Relay: continuously while the AMS service runs, polling every 2 seconds (D-153). Clean-up: schedule, daily 02:00 IST (JOB-AMS-01) |
| Pre-conditions | Relay: the instance holds the outbox-relay lease in JOB_LOCK. Clean-up: the instance takes the JOB-AMS-01 lock in JOB_LOCK |
| Post-conditions | Relay: each unsent row published once confirmed by the broker and marked sent with the time; delivery to SMS at least once (anchor §6.2). Clean-up: rows sent more than 90 days ago deleted, unsent rows never; count in the activity log |

##### 3.2.9.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (AMS service) | Read-write on OUTBOX_EVENT and JOB_LOCK; publish to the attendance events topic with the AMS broker credentials | All outbox rows |
| Employee, Manager, Admin | None – no user interface, no API | – |

##### 3.2.9.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-030, 031; FR-SMS-040, 042 (consumer side); FR-ADM-111, 112 |
| BRD business / validation rules | BR-CMN-15, 17 |
| BRD NFRs | NFR-01 (salary record within 1 minute), NFR-02, NFR-06, NFR-09 |
| UX | UJ-SYS-01, UJ-SYS-03 |
| Decisions | D-16, D-110, D-111, D-122, D-124, D-126, D-128, D-147, D-151, D-152, D-153; ADR-006 |
| Related functions – depends on | AMS0060, AMS0080 (write the outbox rows); ADM0030, ADM0040 (activity log, flow reference) |
| Related functions – used by | SMS0080, SMS0090 (consumers); SMS0100 (JOB-CMN-01 repairs what delivery missed) |

##### 3.2.9.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 3.2.9.5 Solution approach

###### 3.2.9.5.1 Design description

The [Publish attendance events from the outbox] function covers these activities:

1. Relay lease
2. Publish in write order
3. Event schemas
4. Outbox clean-up JOB-AMS-01

**Relay lease**

1. Every AMS instance runs the relay, but only the instance holding the outbox-relay lease publishes (D-153); the lease is a row in [JOB_LOCK] with the holder and an expiry, taken by a conditional update when it is free or expired and renewed every 10 seconds; an instance takes over when the lease is more than 30 seconds stale.
2. One active publisher keeps the write order without competing publishers; the volume is small (about 100 events a day, peaks of a few per minute, BRD §13).

**Publish in write order**

1. Every 2 seconds the relay reads up to 50 unsent rows of [OUTBOX_EVENT] in write order (again at once when the batch was full) (D-153).
2. For each row it publishes the stored envelope to the attendance events topic as a persistent message with the message id = `eventId` and the attendance id as the message key, waits for the broker's confirmation, then marks the row sent with the time in its own short transaction.
3. If the broker refuses or does not confirm, the relay stops at that row – later rows wait, so the order holds – and retries it with backoff from 1 second, doubling up to 60 seconds, without end; nothing is dropped or skipped (D-153).
4. A row published but not yet marked sent (instance stops between the two steps) is published again by the next lease holder: delivery is at least once, and SMS ignores the duplicate by event id (anchor §6.2).

**Event schemas**

1. The relay publishes the envelope exactly as AMS0060 and AMS0080 wrote it; schemas in `contracts/events/ams.attendance.approved-v1.json` and `contracts/events/ams.attendance.reopened-v1.json` (JSON Schema), `eventVersion` 1 (anchor §6.2, D-147).

| Part | Field | Type / format | Approved | Reopened |
| --- | --- | --- | --- | --- |
| Envelope | eventId | uuid | Required | Required |
| Envelope | eventType | `ams.attendance.approved` / `ams.attendance.reopened` | Required | Required |
| Envelope | eventVersion | integer, 1 | Required | Required |
| Envelope | occurredAt | UTC timestamp (decision time) | Required | Required |
| Envelope | source | `ams` | Required | Required |
| Envelope | flowRef, traceparent | Flow reference of the user action (Part01 §10.5); W3C Trace Context | Required | Required |
| Envelope | actor | type (EMPLOYEE, ADMIN), id (Employee Id or Admin user name) | Required | Required |
| Envelope | subject | type `attendance`, id (attendance id, uuid), version (record version after the change) | Required | Required |
| Data | attendanceId, employeeId, workDate | uuid; Employee Id; ISO date (IST) | Required | Required |
| Data | fromTime, toTime | `HH:mm`, 15-minute steps | Required (D-147) | – |
| Data | hours | decimal, 2 places (BR-AMS-01) | Required | – |
| Data | approverId, approvedAt | Employee Id or Admin user name; UTC timestamp | Required | – |
| Data | remarks | text, at most 500 characters (reopen reason) | – | Required |
| Data | reopenedBy, reopenedAt | Employee Id or Admin user name; UTC timestamp | – | Required |

**Outbox clean-up JOB-AMS-01**

1. Daily at 02:00 IST the AMS scheduler in each instance tries the JOB-AMS-01 lock in [JOB_LOCK]; the instance that gets it runs, the others skip (Part03 anchor §7).
2. It deletes [OUTBOX_EVENT] rows sent more than 90 days ago in batches of 500, one transaction per batch; unsent rows are never deleted; it logs the count with its own flow reference and releases the lock.

###### 3.2.9.5.2 Design notes

1. **Ordering.** Write order is kept by one active publisher that stops at an unconfirmed row; arrival order at SMS is still not guaranteed (redelivery, two SMS instances), so SMS applies the version rule per attendance (D-122, anchor §6.2) – the relay need not do more.
2. **Latency.** Polling every 2 seconds publishes normally within 2 to 3 seconds of the decision, inside NFR-01's 1 minute together with SMS processing; no signal between the decision transaction and the relay is needed (D-153).
3. **Broker outage.** Approvals and reopens continue – their rows wait unsent. A metric for the age of the oldest unsent row raises an operational alert to IT operations when it passes 5 minutes (Part01 §10.7, D-111 (4), D-153); when the broker is back the relay catches up in write order.
4. **Dead letter (OI-P01a-07).** AMS's part ends with the broker's confirmation; redelivery, the dead-letter queue after 5 attempts and its alert belong to the SMS subscription (anchor §6.2); inspection and replay are set in docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-25, 26, D-200). A replayed event passes SMS's id and version checks; the outbox row stays as the record of what was sent for 90 days.
5. **Restore.** After an ams restore, rows unsent at the backup are published again and SMS ignores those already applied; JOB-CMN-01 repairs the rest (Part03 anchor §8).
6. **Tracing.** Each publish is logged with the event's flow reference and a span linked to the stored `traceparent`, so a decision can be followed from the API call to SMS (Part01 §10.5, US-ADM-02). Payloads are never logged (Part03 anchor §6).
7. **Scheduler.** JOB-AMS-01 runs inside the AMS service like JOB-CMN-01 in SMS (D-110 (7)), not as a separate deployment; JOB_LOCK holds one row for the relay lease and one for JOB-AMS-01, created by the migrations (Part03 anchor §8; columns in PMS-HLD-Part03-M2-AMS).

###### 3.2.9.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant R as Outbox relay (AMS instance)
  participant DB as ams database
  participant B as Broker topic
  participant S as SMS subscription
  loop Every 10 s
    R->>DB: Take or renew the outbox-relay lease
  end
  loop Every 2 s while holding the lease
    R->>DB: Read up to 50 unsent rows in write order
    DB-->>R: Rows
    loop Each row in order
      R->>B: Publish envelope (message id = eventId, key = attendance id)
      alt Broker confirms
        B-->>R: Confirmed
        R->>DB: Mark row sent with the time
        B->>S: Deliver (durable subscription, at least once)
      else Refused or no confirmation
        R->>R: Stop at this row, back off 1 s doubling up to 60 s, retry
      end
    end
  end
  Note over R,DB: Daily 02:00 IST JOB-AMS-01 under its lock deletes rows sent more than 90 days ago
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Event publish | AMS (AMS0090) → broker topic | `ams.attendance.approved` (INT-01), `ams.attendance.reopened` (INT-02) | Transactional outbox; marked sent after broker confirmation; at least once |
| 2 | Event delivery | Broker → SMS (SMS0080, SMS0090) | As step 1 | Idempotent consumer by event id and version; dead-letter after 5 attempts (anchor §6.2) |
| 3 | Job | AMS (JOB-AMS-01) | – | One run at a time under the JOB-AMS-01 lock; one transaction per batch of 500 |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Relay → database | Take or renew the outbox-relay lease every 10 s | Only the holder publishes; takeover after 30 s without renewal |
| 2 | Relay → database | Read up to 50 unsent rows in write order every 2 s | Rows |
| 3 | Relay → broker | Publish each envelope (message id = eventId, key = attendance id) | Confirmed, or refused / no confirmation |
| 4 | Relay → database | Mark the confirmed row sent with the time | Next row |
| 5 | Relay | On failure: stop at the row, back off 1 s doubling up to 60 s, retry | Order kept; alert when the oldest unsent row is older than 5 minutes |
| 6 | Broker → SMS | Deliver through the durable subscription | At least once; SMS0080 / SMS0090 |
| 7 | JOB-AMS-01 → database | Daily 02:00 IST under its lock: delete rows sent more than 90 days ago in batches | Count logged; unsent rows never deleted |

###### 3.2.9.5.4 Frontend

None – backend process.

###### 3.2.9.5.5 Backend

No API. Components inside the AMS service:

| Component | Runs | Reads / writes | Output |
| --- | --- | --- | --- |
| Outbox relay | Continuously, every instance; publishes only with the lease | JOB_LOCK (lease), OUTBOX_EVENT (unsent rows, sent time) | Events on the attendance events topic |
| JOB-AMS-01 outbox clean-up | Daily 02:00 IST, one instance under the lock | JOB_LOCK (lock), OUTBOX_EVENT (delete sent rows older than 90 days) | Count in the activity log |
| Oldest-unsent metric | Continuously | OUTBOX_EVENT | Metric and the 5-minute alert (Part01 §10.7) |

Timeouts and retries: broker publish confirmation within the Part01 §8.5 async defaults; relay retries without end with backoff (D-153); the clean-up job is repeated by the next day's run if it fails.

###### 3.2.9.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| OUTBOX_EVENT | R, U, D (clean-up only) | Unsent rows in write order; sent time set after confirmation; rows sent more than 90 days ago deleted by JOB-AMS-01 (the only physical delete in ams, Part03 anchor §2.3, §7) |
| JOB_LOCK | R, U | Outbox-relay lease (holder, expiry); JOB-AMS-01 lock |

The outbox needs a write-order sequence, the subject id and version, the event id and type, the envelope as jsonb and the sent time; columns and indexes in PMS-HLD-Part03-M2-AMS-Datamodel.

###### 3.2.9.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Broker refuses or does not confirm | Relay | – (activity log `publish-failed`) | – | None to users; retry with backoff; alert after 5 minutes of an unsent row |
| Lease lost while publishing | Relay | – | – | The current row is not marked sent; the new holder publishes it again (duplicate ignored by SMS) |
| Clean-up batch fails | JOB-AMS-01 | – (activity log, operational alert) | – | Batch rolled back; next run repeats |
| Event schema | Contract test | – | – | A row whose envelope does not match the schema fails the contract tests in CI (Part01 §11), never at run time |

###### 3.2.9.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API; the relay publishes with the AMS broker credentials, allowed to publish to the attendance events topic only (Part01 §8.2 row 1, §9.10) |
| Sensitive fields | None – attendance data and reopen remarks are Internal (D-80, Part03 anchor §6); no wage data |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | Broker connection per Part01 §8.3 and §16; encrypted storage of the ams database and the broker volume |
| Logging rule | Event id, type, subject id and version, attempt and result; never the payload or remarks (Part03 anchor §6) |
| Threat review – TB-3 AMS → broker | S: another component publishing as AMS – broker credentials per service, publish right on the topic only (Part01 §9.10). T: event altered after the decision – the envelope is written in the decision transaction and published as stored; event id and subject version let SMS reject duplicates and stale versions. R: publication without a trace – activity log per publish with the event id and flow reference. D: broker outage – rows wait, alert after 5 minutes. I: payload limited to the INT-01 / INT-02 fields |
| Threat review – TB-5 AMS → database | T: outbox row changed outside the application – service credentials; R: sent time recorded; clean-up deletes only sent rows older than 90 days |

###### 3.2.9.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Event published | None (C-05) | `process` = event type, flow reference of the event; steps `lease-held`, `published`, `marked-sent`; or `publish-failed` with the attempt | None – the decision was audited by AMS0060 / AMS0080 |
| Lease taken over | None | `process` AMS0090; step `lease-taken` with the instance | None |
| Oldest unsent row older than 5 minutes | Operational alert to IT operations (not a business notification) | Metric breach | None |
| JOB-AMS-01 run | None | `process` JOB-AMS-01, own flow reference; steps `lock-taken`, `deleted` (count), `lock-released`; exit with result and duration | None – system table, not audited (Part03 anchor §2.5) |

###### 3.2.9.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0090-S01 | Approval published | Positive | FR-AMS-030, NFR-01 | One approval committed | Event on the topic within about 3 s; row marked sent; salary record within 1 minute | Integration |
| AMS0090-S02 | Write order kept | Positive | ADR-006 | Approve then reopen the same attendance | Approved event published before the reopened event | Integration |
| AMS0090-S03 | Broker down for 10 minutes | Failure | NFR-02 | Broker stopped | Approvals succeed; rows wait; alert after 5 minutes; all published in order when it is back | Integration |
| AMS0090-S04 | Instance stops after publish, before marking sent | Failure | Anchor §6.2 | Instance killed | New lease holder publishes again; SMS ignores the duplicate by event id | Integration |
| AMS0090-S05 | Two instances | Concurrency | D-110, D-153 | 2 AMS instances | Only the lease holder publishes; takeover within about 30 s when it stops | Integration |
| AMS0090-S06 | Clean-up | Positive | D-128 | Rows sent 91 and 89 days ago; an unsent row from 100 days ago | Only the 91-day row deleted | Integration |
| AMS0090-S07 | Clean-up on two instances | Concurrency | Part03 anchor §7 | 2 instances at 02:00 IST | One run; the other skips | Integration |
| AMS0090-S08 | Envelope matches the schema | Positive | Anchor §6.2 | Approved and reopened rows | Both validate against the v1 schemas; approved carries fromTime and toTime | Contract |
| AMS0090-S09 | Payload not logged | Negative | Part03 anchor §6 | Reopen with remarks | Activity log shows ids and type only | Log review |
| AMS0090-S10 | Restore of ams | Failure | Part03 anchor §8 | Restore to yesterday's backup | Unsent rows republished; SMS ignores applied events; JOB-CMN-01 repairs | Integration |

##### 3.2.9.6 Notes, issues & assumptions

1. Note: the broker product and its confirmation and message-key features are chosen in Part01 §11; the design needs only persistent messages, publish confirmation, a message id and a durable subscription with dead-lettering (Part01 §8.3).
2. Note: the outbox-relay lease row is a second JOB_LOCK row next to JOB-AMS-01's lock; the Part03 anchor §3.2 entity description (one run at a time of the clean-up job) is widened at the close-out of this document.

#### 3.2.10 AMS0100 – Provide approved attendance for the nightly reconciliation (Module: AMS, Approved)

##### 3.2.10.1 Purpose, trigger and conditions

An internal API gives the SMS reconciliation job every approved attendance entry, so that SMS can create missing salary records and void stale ones (FR-AMS-032; JOB-CMN-01; XF-04).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | JOB-CMN-01 in SMS, daily 01:00 IST, page by page (SMS0100) |
| Pre-conditions | Called with the SMS service token (client credentials, Part01 §9.9) |
| Post-conditions | None – read only |

##### 3.2.10.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System – SMS service token (SYS-REC) | Read | All active Approved entries of all employees |
| User tokens (Employee, Manager, Admin) | None – refused (AMS-ACC-002); `/internal/` is never routed by the gateway (anchor §6.1) | – |

##### 3.2.10.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AMS-032; FR-SMS-043 to 045 (consumer) |
| BRD business / validation rules | BR-CMN-15, 17 |
| BRD NFRs | NFR-01 (run under 5 minutes), NFR-06 |
| UX | UJ-SYS-02 |
| Decisions | D-90, D-110 (7), D-122, D-123 (6), D-124, D-154; ADR-006 |
| Related functions – depends on | AMS0060, AMS0080 (set the statuses read); ADM0030, ADM0040 |
| Related functions – used by | SMS0100 (JOB-CMN-01) |

##### 3.2.10.4 Navigation & prototype reference

**Navigation:** None – internal API

**Prototype:** None

##### 3.2.10.5 Solution approach

###### 3.2.10.5.1 Design description

The [Provide approved attendance for the nightly reconciliation] function covers one activity:

1. Read all approved attendance page by page

**Read all approved attendance page by page**

1. SMS reads pages of at most 100 entries ordered by attendance id until no page follows (D-154).
2. Data fetched via [API-AMS-11 : GET /api/ams/v1/internal/approved-attendance (Purpose : every active Approved entry with the event fields and version, in attendance-id order, keyset paged)].
3. DB entity: [ATTENDANCE]
4. Each item carries the fields of the approved event (AMS0090) and the record version, so SMS creates a missing record exactly as SMS0080 would and stores the version for the ordering rule (anchor §6.2, D-123 (6)); SMS voids any non-voided record whose attendance is not in the set (XF-04).

###### 3.2.10.5.2 Design notes

1. **Full read with keyset paging (D-154).** "All approved attendance" (FR-AMS-032) is read in full every night: about 79,200 entries in year 3, about 800 calls of 100, well inside the 5-minute run (NFR-01). Pages continue after the last attendance id (`after`), not by page number, so an approval or reopen during the run never shifts later pages; this one internal read departs from the page-number paging of anchor §6.1 (anchor note at the close-out of this document).
2. **Snapshot per page.** Each page is its own read. An entry approved after its page was read is handled by its event or the next run; one reopened after its page was read is voided by its reopened event, whose higher version wins (anchor §6.2).
3. **Caller restriction.** Only the SMS service client may call (token audience and client checked, Part01 §9.9); the network policy allows SMS → AMS (Part01 §8.3).

###### 3.2.10.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant J as SMS JOB-CMN-01
  participant A as AMS service
  participant DB as ams database
  loop Until no next page
    J->>A: GET internal/approved-attendance?after&size (SMS service token, X-Flow-Ref of the run)
    A->>A: Check the service client and parameters
    A->>DB: Active Approved entries with id after the key, ordered by id, limit size
    DB-->>A: Entries
    A-->>J: 200 items, nextAfter (empty at the end)
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync paged call, service token | SMS (JOB-CMN-01) → AMS | API-AMS-11 | Read only; SMS stores the version read like an event (XF-04) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | SMS job → AMS | Read the next page after the last attendance id, with the run's flow reference | Wrong client: 403 AMS-ACC-002; bad parameters: 400 AMS-VAL-011 |
| 2 | AMS → database | Active Approved entries after the key, ordered by id | Up to 100 entries |
| 3 | AMS → SMS job | 200 with items and `nextAfter` | Loop ends when `nextAfter` is empty |

###### 3.2.10.5.4 Frontend

None – internal API.

###### 3.2.10.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-11 | Approved attendance for reconciliation | GET /api/ams/v1/internal/approved-attendance | Every active Approved entry, keyset paged by attendance id | Query: `after` (attendance id, empty for the first page), `size` (1 to 100, default 100) | items[]: attendanceId, employeeId, workDate, fromTime, toTime, hours, approverId, approvedAt, version; `nextAfter` | SMS service token only |

Read only; idempotent and safe; SMS retries a failed page per Part01 §8.5 and the run as XF-04.

###### 3.2.10.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R | Active Approved entries in attendance-id order after the key (index in PMS-HLD-Part03-M2-AMS) |

###### 3.2.10.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – parameters | API | AMS-VAL-011 | 400 | Generic validation message |
| Anchor §6.1 – not the SMS service client | API | AMS-ACC-002 | 403 | Not allowed |
| – | API | AMS-SYS-001 | 500 | Generic message with the run's flow reference |

###### 3.2.10.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-11: service token of the SMS client only; user tokens refused; not routed by the gateway |
| Sensitive fields | None (Internal, D-80) |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | Cluster-internal call per Part01 §9.9; encrypted storage |
| Logging rule | Page key, size and count only |
| Threat review – TB-3 SMS → AMS | S: another component reading as SMS – client credentials per service, client checked, network policy (Part01 §9.9). E: internal API from the browser – never routed by the gateway. I: only the fields a salary record needs. D: heavy reads – one job run at a time under the SMS job lock, size at most 100 |
| Threat review – TB-5 AMS → database | I: data at rest – encrypted storage. No writes |

###### 3.2.10.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Page read | None | `process` API-AMS-11 with the run's flow reference (JOB-CMN-01); steps `validated`, `listed` (count) | None – read only |

###### 3.2.10.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0100-S01 | Missed hand-over repaired | Positive | FR-AMS-032 | Approved entry whose event went to the dead-letter queue | Entry returned with its version; SMS creates the missing record | Integration |
| AMS0100-S02 | Reopened entry not returned | Positive | XF-04 | Reopened (Rejected) entry with a non-voided record | Not in the set; SMS voids the record | Integration |
| AMS0100-S03 | Paging while approvals continue | Concurrency | D-154 | Approval during the run | No entry skipped or repeated across pages | API |
| AMS0100-S04 | Discarded entry | Edge | D-77 | Inactive entry | Never returned | API |
| AMS0100-S05 | User token | Negative | Anchor §6.1 | Manager token | 403 AMS-ACC-002 | API |
| AMS0100-S06 | Year-3 volume | Performance | NFR-01 | About 79,200 approved entries | All pages read well within the 5-minute run | Performance |

##### 3.2.10.6 Notes, issues & assumptions

1. Note: the keyset paging of API-AMS-11 is noted in the Part02 anchor §6.1 at the close-out of this document (D-154).

#### 3.2.11 AMS0110 – Check attendance on leave dates for LMS (Module: AMS, Approved)

##### 3.2.11.1 Purpose, trigger and conditions

An internal API tells LMS which dates of a leave range already carry submitted or approved attendance for one employee, so a date never carries both (BR-CMN-10, INT-06, XF-06).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | LMS submits a leave request (LMS0020) or approves leave (LMS0050, re-check at approval, D-147) |
| Pre-conditions | Called with the LMS service token |
| Post-conditions | None – read only |

##### 3.2.11.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System – LMS service token | Read | The Employee Id in the path, the date range asked; dates and statuses only |
| User tokens | None – refused (AMS-ACC-002) | – |

##### 3.2.11.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-LMS-012 to 014 (consumer) |
| BRD business / validation rules | BR-CMN-10; VR-AMS-04 |
| BRD NFRs | NFR-01, NFR-02 |
| UX | SCR-LMS-02 |
| Decisions | D-03, D-77, D-124, D-147, D-154 |
| Related functions – depends on | AMS0030, AMS0060 (set the statuses read); ADM0030, ADM0040 |
| Related functions – used by | LMS0020 (submit), LMS0050 (approval re-check) |

##### 3.2.11.4 Navigation & prototype reference

**Navigation:** None – internal API

**Prototype:** None

##### 3.2.11.5 Solution approach

###### 3.2.11.5.1 Design description

The [Check attendance on leave dates for LMS] function covers one activity:

1. Return the attendance dates in a range

**Return the attendance dates in a range**

1. LMS sends one Employee Id and a date range of at most 366 days, `from` ≤ `to` (D-154).
2. Data fetched via [API-AMS-12 : GET /api/ams/v1/internal/employees/{employeeId}/attendance-dates (Purpose : dates in a range that carry active Submitted or Approved attendance, with the status)].
3. DB entity: [ATTENDANCE]
4. Only active Submitted and Approved entries are returned; Draft and Rejected entries do not block leave (BR-CMN-10, D-77). An unknown Employee Id simply returns no dates.

###### 3.2.11.5.2 Design notes

1. **One call per leave request (D-154).** The 366-day limit covers any realistic request, so LMS needs one call for a submit and one per owner for an approval (as AMS0060 does towards LMS).
2. **Check-then-act.** The answer is true at the time of the read; a conflict created at the same moment is refused at approval in either module (OI-P02-02, D-147).

###### 3.2.11.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant L as LMS (LMS0020 or LMS0050)
  participant A as AMS service
  participant DB as ams database
  L->>A: GET internal/employees/id/attendance-dates?from&to (LMS service token, X-Flow-Ref)
  A->>A: Check the service client, range at most 366 days
  A->>DB: Active Submitted or Approved entries of the employee in the range
  DB-->>A: Dates and statuses
  A-->>L: 200 dates with status (empty if none)
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | LMS → AMS | API-AMS-12 (INT-06) | Read only; LMS refuses its action when the call fails (never skipped) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | LMS → AMS | Attendance dates for one employee and range, with the flow reference | Wrong client: 403 AMS-ACC-002; bad range: 400 AMS-VAL-011 |
| 2 | AMS → database | Active Submitted or Approved entries in the range | Dates and statuses |
| 3 | AMS → LMS | 200 with the dates (empty when none) | – |

###### 3.2.11.5.4 Frontend

None – internal API.

###### 3.2.11.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-12 | Attendance on dates (INT-06) | GET /api/ams/v1/internal/employees/{employeeId}/attendance-dates | Dates in a range with active Submitted or Approved attendance | Path: employeeId; query: `from`, `to` (at most 366 days) | items[]: workDate, status | LMS service token only |

Read only; idempotent and safe; reads may be retried (Part01 §8.5).

###### 3.2.11.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R | Active Submitted or Approved entries of one employee in the range |

###### 3.2.11.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| D-154 – dates, `from` ≤ `to`, at most 366 days | API | AMS-VAL-011 | 400 | Generic validation message |
| Not the LMS service client | API | AMS-ACC-002 | 403 | Not allowed |
| – | API | AMS-SYS-001 | 500 | Generic message with the flow reference |

###### 3.2.11.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-12: service token of the LMS client only; user tokens refused; not routed by the gateway |
| Sensitive fields | None (Internal, D-80) |
| Masking (UI / API response) | Dates and statuses only – no times, hours or remarks |
| Encryption (in transit / at rest / field-level) | Cluster-internal call per Part01 §9.9; encrypted storage |
| Logging rule | Employee Id, range and count |
| Threat review – TB-3 LMS → AMS | S: caller not LMS – client credentials and client check, network policy. E: internal API from the browser – never routed. I: response limited to dates and statuses (INT-06) |
| Threat review – TB-5 AMS → database | I: encrypted storage. No writes |

###### 3.2.11.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Check requested | None | `process` API-AMS-12 with the caller's flow reference; steps `validated`, `listed` (count) | None – read only |

###### 3.2.11.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0110-S01 | Submitted attendance in the range | Positive | BR-CMN-10 | Submitted entry on 12-Nov | Range 10- to 14-Nov returns 12-Nov SUBMITTED | API |
| AMS0110-S02 | Only a Draft | Edge | D-77 | Draft on 12-Nov | Empty – Draft does not block leave | API |
| AMS0110-S03 | Discarded entry | Edge | D-77 | Inactive entry | Not returned | API |
| AMS0110-S04 | Range over 366 days | Negative | D-154 | – | 400 AMS-VAL-011 | API |
| AMS0110-S05 | User token | Negative | Anchor §6.1 | Employee token | 403 AMS-ACC-002 | API |

##### 3.2.11.6 Notes, issues & assumptions

1. Note: LMS0050 calls this API at leave approval (re-check, D-147); designed in PMS-HLD-Part02-M3-LMS.

#### 3.2.12 AMS0120 – Check attendance before a new date of joining (Module: AMS, Approved)

##### 3.2.12.1 Purpose, trigger and conditions

An internal API tells EIMS whether an employee has attendance before a proposed new date of joining, so the Admin's change is refused while such entries exist (FR-EIMS-015, INT-09, XF-07). A second internal API tells EIMS which entries of a list of employees are waiting for a decision, so that a manager is not deactivated, or changed to the Employee role, while an inactive report's attendance has no approver (FR-EIMS-018, FR-AMS-034, INT-11, D-213, D-223).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | EIMS0040 when the Admin changes the date of joining, in parallel with LMS0080; EIMS0050 when the Admin deactivates a manager who has inactive reports, and EIMS0040 when the Admin changes a manager's role to Employee and the manager has inactive reports, in parallel with LMS0080 and SMS0110 (INT-11) |
| Pre-conditions | Called with the EIMS service token |
| Post-conditions | None – read only |

##### 3.2.12.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System – EIMS service token | Read | The Employee Id in the path; dates and statuses of entries before the date; for INT-11 the Employee Ids in the query and the dates of their Submitted entries |
| User tokens | None – refused (AMS-ACC-002) | – |

##### 3.2.12.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-015, FR-EIMS-018 (consumer) |
| BRD business / validation rules | VR-AMS-03; BR-CMN-13, BR-CMN-14 |
| BRD NFRs | NFR-01, NFR-02 |
| UX | SCR-EIMS-02 |
| Decisions | D-71, D-124, D-133, D-147, D-154, D-213 |
| Related functions – depends on | AMS0020, AMS0030 (create the entries read); ADM0030, ADM0040 |
| Related functions – used by | EIMS0040 (EIMS-BUS-001 lists the blocking records); EIMS0050 (EIMS-BUS-008 lists the waiting entries) |

##### 3.2.12.4 Navigation & prototype reference

**Navigation:** None – internal API

**Prototype:** None

##### 3.2.12.5 Solution approach

###### 3.2.12.5.1 Design description

The [Check attendance before a new date of joining] function covers two activities:

1. Return the entries before a date
2. Return the entries waiting for a decision

**Return the entries before a date**

1. EIMS sends one Employee Id and the proposed date; AMS returns the number of active entries dated before it and up to 50 of them, oldest first (D-154).
2. Data fetched via [API-AMS-13 : GET /api/ams/v1/internal/employees/{employeeId}/attendance-before (Purpose : active entries in any status dated before a given date)].
3. DB entity: [ATTENDANCE]
4. Every active entry blocks, in any status – Draft, Submitted, Approved, Rejected; discarded entries do not (D-154). The Admin can ask the employee to discard drafts first.

**Return the entries waiting for a decision**

1. EIMS sends the Employee Ids of a manager's inactive reports (1 to 50); AMS returns the number of their Submitted entries and up to 50 of them, oldest first (INT-11, D-213).
2. Data fetched via [API-AMS-16 : GET /api/ams/v1/internal/waiting-decisions (Purpose : Submitted entries of the given employees, which wait for their approver's decision)].
3. DB entity: [ATTENDANCE]
4. Only status Submitted waits for a decision; Draft and Rejected wait for the owner and Approved is decided (AMS0060).

###### 3.2.12.5.2 Design notes

1. **Any active entry (D-154).** INT-09 allows the change only when no attendance lies before the new date; keeping Drafts and Rejected entries in scope means no entry is left before the joining date.
2. **Check-then-act.** An entry saved before the new date at the same moment as the change is refused at approval (AMS0060 re-check, D-147) and at submit (VR-AMS-03 against the current details, D-149).

3. **Waiting entries (D-213).** EIMS0050 refuses to deactivate a manager, and EIMS0040 refuses to change the role to Employee (D-223), while an inactive report has a Submitted entry, because after the deactivation nobody could decide it (OI-P02M1-03 closed). An inactive employee cannot submit, so the set can only shrink between the check and the commit.

###### 3.2.12.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant E as EIMS (EIMS0040)
  participant A as AMS service
  participant DB as ams database
  E->>A: GET internal/employees/id/attendance-before?date (EIMS service token, X-Flow-Ref)
  A->>A: Check the service client and the date
  A->>DB: Count and first 50 active entries before the date, oldest first
  DB-->>A: Count, dates and statuses
  A-->>E: 200 totalItems and items (empty if none)
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | EIMS → AMS | API-AMS-13 (INT-09) | Read only; EIMS refuses the change when the call fails (EIMS-SYS-003) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | EIMS → AMS | Entries before the proposed date for one employee, with the flow reference | Wrong client: 403 AMS-ACC-002; bad date: 400 AMS-VAL-011 |
| 2 | AMS → database | Count and the first 50 active entries before the date | Count, dates, statuses |
| 3 | AMS → EIMS | 200 with totalItems and items | Empty when none |

###### 3.2.12.5.3a Sequence – waiting decisions (INT-11)

```mermaid
sequenceDiagram
  participant E as EIMS (EIMS0050, EIMS0040)
  participant A as AMS service
  participant DB as ams database
  E->>A: GET internal/waiting-decisions?employeeIds (EIMS service token, X-Flow-Ref)
  A->>A: Check the service client and 1 to 50 ids
  A->>DB: Submitted entries of the given employees, oldest first
  DB-->>A: Count and the oldest 50
  A-->>E: 200 totalItems and items (empty if none)
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | EIMS → AMS | API-AMS-16 (INT-11) | Read only; EIMS refuses the deactivation or role change when the call fails (EIMS-SYS-003) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | EIMS → AMS | Waiting decisions of up to 50 employees, with the flow reference | Wrong client: 403 AMS-ACC-002; bad ids: 400 AMS-VAL-014 |
| 2 | AMS → database | Submitted entries of the given employees, oldest first | Count and the oldest 50 |
| 3 | AMS → EIMS | 200 with totalItems and items (0 when none) | – |

###### 3.2.12.5.4 Frontend

None – internal API; EIMS shows the list in SCR-EIMS-02 (EIMS-BUS-001).

###### 3.2.12.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-13 | Attendance before a date (INT-09) | GET /api/ams/v1/internal/employees/{employeeId}/attendance-before | Active entries in any status dated before a given date | Path: employeeId; query: `date` | totalItems; items[] (up to 50, oldest first): workDate, status | EIMS service token only |
| API-AMS-16 | Entries waiting for a decision (INT-11) | GET /api/ams/v1/internal/waiting-decisions | Count and up to 50 Submitted entries of the given employees | Query: `employeeIds` (1 to 50, comma-separated) | totalItems; items[] (up to 50, oldest first): employeeId, workDate | EIMS service token only |

Read only; idempotent and safe; reads may be retried (Part01 §8.5).

###### 3.2.12.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R | Count and first 50 active entries of one employee before the date |
| ATTENDANCE | R | API-AMS-16: count and first 50 Submitted entries of the given employees |

###### 3.2.12.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – `date` required, ISO date | API | AMS-VAL-011 | 400 | Generic validation message |
| Anchor §6.1 – `employeeIds` required, 1 to 50 unique ids | API | AMS-VAL-014 | 400 | Generic validation message |
| Not the EIMS service client | API | AMS-ACC-002 | 403 | Not allowed |
| – | API | AMS-SYS-001 | 500 | Generic message with the flow reference |

###### 3.2.12.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-13 and API-AMS-16: service token of the EIMS client only; user tokens refused; not routed by the gateway |
| Sensitive fields | None (Internal, D-80) |
| Masking (UI / API response) | Dates and statuses only |
| Encryption (in transit / at rest / field-level) | Cluster-internal call per Part01 §9.9; encrypted storage |
| Logging rule | Employee Id, date and count |
| Threat review – TB-3 EIMS → AMS | S: caller not EIMS – client credentials and client check, network policy. E: internal API from the browser – never routed. I: response limited to dates and statuses (INT-09) |
| Threat review – TB-5 AMS → database | I: encrypted storage. No writes |

###### 3.2.12.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Check requested | None | `process` API-AMS-13 with the caller's flow reference; steps `validated`, `listed` (count) | None – read only |
| Waiting check requested | None | `process` API-AMS-16 with the caller's flow reference; steps `validated`, `listed` (count) | None – read only |

###### 3.2.12.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0120-S01 | No entries before the date | Positive | FR-EIMS-015 | Entries from 15-Oct | `date=2026-10-15` → totalItems 0 | API |
| AMS0120-S02 | Draft before the date | Edge | D-154 | Draft on 12-Oct | `date=2026-10-15` → totalItems 1, 12-Oct DRAFT; EIMS refuses (EIMS-BUS-001) | API, E2E |
| AMS0120-S03 | Discarded entry before the date | Edge | D-77 | Inactive entry on 12-Oct | totalItems 0 | API |
| AMS0120-S04 | More than 50 entries | Edge | D-154 | 60 entries before the date | totalItems 60, 50 items oldest first | API |
| AMS0120-S05 | User token | Negative | Anchor §6.1 | Admin token | 403 AMS-ACC-002 | API |
| AMS0120-S06 | No waiting entries | Positive | FR-EIMS-018, D-213 | Inactive reports with only Approved entries | API-AMS-16 → totalItems 0 | API |
| AMS0120-S07 | Submitted entry of an inactive report | Edge | D-213 | One Submitted entry on 12-Oct | totalItems 1, 12-Oct; EIMS refuses (EIMS-BUS-008) | API, E2E |
| AMS0120-S08 | 51 ids, or a user token | Negative | Anchor §6.1 | 51 ids; Admin token | 400 AMS-VAL-014; 403 AMS-ACC-002 | API |

##### 3.2.12.6 Notes, issues & assumptions

1. Note: EIMS0040 calls AMS0120 and LMS0080 in parallel before its transaction (D-133).

#### 3.2.13 AMS0130 – Supply AMS dashboard tiles, to-do items, missing days and inbox items (Module: AMS, Approved)

##### 3.2.13.1 Purpose, trigger and conditions

AMS supplies its dashboard card and its approvals-inbox items to the shell, one call per card (INT-07, XF-05).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | User opens Home (SCR-SH-03) or Approvals (SCR-SH-04); the shell's menu count on every page |
| Pre-conditions | Signed in |
| Post-conditions | None – read only |

##### 3.2.13.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read | Own attendance |
| Manager | Read | Own attendance; waiting entries of current direct reports (API-EIMS-25) |
| Admin | Read | Waiting entries of the top-level employee only; no personal tiles (D-24, D-58) |

##### 3.2.13.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-CMN-002, 003, 004, 006, 007, 008, 010, 013; FR-AMS-003; RPT-AMS-01, 02, 03; NOT-AMS-01 to 04 |
| BRD business / validation rules | BR-AMS-03, 06; BR-CMN-01, 08 |
| BRD NFRs | NFR-01, NFR-02 |
| UX | UJ-SH-03, UJ-SH-04; SCR-SH-03, SCR-SH-04 |
| Decisions | D-24, D-28, D-58, D-104, D-122, D-123, D-138, D-147, D-148, D-150, D-155 |
| Related functions – depends on | EIMS0170 (API-EIMS-22), EIMS0180 (API-EIMS-25); LMS0070 (INT-06); the missing-day rule of AMS0010 (D-148); UM0060, ADM0030, ADM0040 |
| Related functions – used by | SH0020, SH0030, SH0040 (anchor §5.5, §6.5); AMS0050 to AMS0070 (Open, Approve, Reject from the inbox) |

##### 3.2.13.4 Navigation & prototype reference

**Navigation:** Home (AMS card: Hours this month, Things to do, Waiting for your approval) · Approvals > Attendance tab · menu Approvals count

**Prototype:** `docs/01-ux/mockups/html/scr-sh-03-dashboard.html`, `scr-sh-04-approvals.html` · UX summaries `scr-sh-03-dashboard.md`, `scr-sh-04-approvals.md`

##### 3.2.13.5 Solution approach

###### 3.2.13.5.1 Design description

The [Supply AMS dashboard tiles, to-do items, missing days and inbox items] function offers two reads, as EIMS0200 (D-138):

1. AMS dashboard card
2. AMS approval items

**AMS dashboard card**

1. Role-shaped content:
   - Employee and Manager: "Hours this month" – approved hours and days of the current month (FR-CMN-002, RPT-AMS-01); to-do items (FR-CMN-003, RPT-AMS-02): each active Rejected entry – "Attendance for <date> returned – please correct" (NOT-AMS-03) or, when the reopened flag is set, "Attendance for <date> reopened – salary record voided" (NOT-AMS-04), with "Fix" to SCR-AMS-02 – and "Attendance missing for <n> day(s)" with "Enter" (NOT-AMS-01); a Manager also gets the count of attendance entries waiting for them (FR-CMN-006, RPT-AMS-03).
   - Admin: the count of the top-level employee's attendance entries waiting for the Admin (FR-CMN-007); no personal tiles.
2. [API-AMS-14 : GET /api/ams/v1/dashboard-card (Purpose : the AMS card of the caller's dashboard)]
3. DB entity: [ATTENDANCE]
4. Missing days (D-155): the AMS0010 rule (D-148) over the window from the later of the date of joining and the first day of the previous month up to yesterday; `oldestMissingDate` lets "Enter" open My attendance at that month. If LMS cannot answer, the missing item is left out and `missingAvailable` = false; the rest of the card shows.

**AMS approval items**

1. Submitted entries the caller decides now, oldest submission first: id, Employee Id, name, work date, from, to, hours, "Over 12 h" flag, submitted time and version (FR-CMN-010, SCR-SH-04 §4); `totalItems` gives the Attendance tab count and the AMS part of the menu count.
2. [API-AMS-15 : GET /api/ams/v1/approval-items (Purpose : AMS items waiting for the caller's decision, paged)]
3. DB entity: [ATTENDANCE]
4. Approvees from API-EIMS-25; never the caller's own entries (BR-CMN-08). Decisions go to AMS0060 / AMS0070 (API-AMS-08, 09); "Open" leads to SCR-AMS-03 (AMS0050). Disputed salary items are SMS items (SMS0120); their "Reopen attendance" calls AMS0080 through the SMS0070 dialog (D-152).

###### 3.2.13.5.2 Design notes

1. **Two calls (as D-138).** The dashboard calls only API-AMS-14; the inbox and the menu count call API-AMS-15 (the menu with `size=1`, reading `totalItems`). The card never carries the inbox list.
2. **Missing-day window (D-155).** FR-CMN-004 counts from the date of joining; the dashboard counts the current and the previous month – at most two INT-06 reads of up to 31 days (D-148), in parallel – so the card stays inside NFR-01 and month-end catch-up stays visible. Older gaps still show as Missing in the calendar (AMS0010). The window is confirmed (D-213, OI-P02M2-03 closed).
3. **Reopened flag (D-155).** A Rejected entry cannot tell a rejection from a reopen by its status, so AMS0080 sets a reopened flag on ATTENDANCE in its transaction and AMS0030 clears it on resubmit; AMS0010, AMS0020 and this card return it to choose the NOT-AMS-03 or NOT-AMS-04 text. Column in PMS-HLD-Part03-M2-AMS.
4. **Fresh, scoped reads.** Own details (API-EIMS-22: date of joining) and approvees (API-EIMS-25) are read on every call (OI-P03-03, D-147); the waiting items move at once after a manager change (XF-08). If EIMS is unavailable only the AMS card or tab fails with Retry (FR-CMN-008); a failed LMS read only hides the missing item.
5. **No INT-10.** The card and the inbox items carry no salary status; "Salary disputed" belongs to the SMS card and items (SMS0120) and to AMS0050 History.

###### 3.2.13.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as User
  participant SH as Shell
  participant GW as API gateway
  participant A as AMS service
  participant E as EIMS
  participant L as LMS
  participant DB as ams database
  U->>SH: Open Home
  SH->>GW: GET /api/ams/v1/dashboard-card
  GW->>A: Same request (access token, X-Flow-Ref)
  par Own details
    A->>E: API-EIMS-22 own details (Employee, Manager)
  and Approvees
    A->>E: API-EIMS-25 my approvees (Manager, Admin)
  and Leave for the missing-day window
    A->>L: INT-06 leave dates, previous and current month (service token)
  end
  A->>DB: Approved hours this month, Rejected entries, entries in the window, waiting count
  A-->>SH: 200 card (missingAvailable false if LMS did not answer)
  U->>SH: Open Approvals or any page (menu count)
  SH->>GW: GET /api/ams/v1/approval-items?page&size
  GW->>A: Same request
  A->>E: API-EIMS-25 my approvees
  A->>DB: Submitted entries of the approvees, oldest first, page and count
  A-->>SH: 200 items, totalItems
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | AMS → EIMS | API-EIMS-22 (INT-03), API-EIMS-25 (INT-04) | Read only; required – failure fails the AMS card or tab only (FR-CMN-008) |
| 2 | Sync call, service token | AMS → LMS | INT-06 leave dates (LMS0070), up to two reads | Read only; optional – failure hides the missing item |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → shell → gateway → AMS | Open Home: AMS card | – |
| 2 | AMS → EIMS, LMS, in parallel | Own details, approvees (Manager, Admin), leave for the previous and current month | Failure of EIMS: 503 AMS-SYS-002, card shows "Couldn't load" with Retry; failure of LMS: `missingAvailable` = false |
| 3 | AMS → database | Approved hours this month, Rejected entries with the reopened flag, entries in the missing-day window, waiting count | – |
| 4 | AMS → shell | 200 card | Tiles and to-do items render |
| 5 | Shell → gateway → AMS | Approval items (inbox tab, or `size=1` for the menu count) | – |
| 6 | AMS → EIMS, database | Approvees; Submitted entries of the approvees, oldest first, page and count | 200 items and totalItems |

###### 3.2.13.5.4 Frontend

Only what is not already in the UX summaries:

1. The AMS package registers its dashboard card and its "Attendance" inbox tab with the shell (anchor §6.5); the shell calls API-AMS-14 and API-AMS-15 and renders each on its own.
2. The to-do text follows the reopened flag; "Enter" opens SCR-AMS-01 at `oldestMissingDate`'s month; "Fix" opens SCR-AMS-02 for the entry.
3. Inbox rows show the "Over 12 h" flag; Approve and Reject call API-AMS-08 and 09 with the row's version (XF-05 step 6).

###### 3.2.13.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-AMS-14 | AMS dashboard card (INT-07) | GET /api/ams/v1/dashboard-card | The AMS card of the caller's dashboard | – | Employee, Manager: hoursThisMonth, approvedDaysThisMonth, toDo[]: entryId, workDate, reopened; missingCount, oldestMissingDate, missingAvailable; Manager also waitingCount. Admin: waitingCount | Employee, Manager, Admin |
| API-AMS-15 | AMS approval items (INT-07) | GET /api/ams/v1/approval-items | AMS items waiting for the caller's decision, paged | Query: `page`, `size` | items[]: id, employeeId, employeeName, workDate, fromTime, toTime, hours, overTwelveHours, submittedAt, version; `page`, `size`, `totalItems` | Manager, Admin |

1. Read only; idempotent and safe; reads may be retried (anchor §6.1).
2. API-AMS-15 validates paging as anchor §6.1 (AMS-VAL-011); an Employee calling it is refused (AMS-ACC-002).

###### 3.2.13.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| ATTENDANCE | R | Own approved hours of the current month; own active Rejected entries with the reopened flag; own entries in the missing-day window; Submitted entries of the approvees (count, page) |

No in-memory copy of other services' data (OI-P03-03, D-147).

###### 3.2.13.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – paging (API-AMS-15) | API | AMS-VAL-011 | 400 | Generic validation message |
| BRD §4.2 – Employee calls API-AMS-15 | API | AMS-ACC-002 | 403 | Not allowed |
| FR-CMN-008 – EIMS unavailable | API, shell | AMS-SYS-002 | 503 | "Couldn't load. Retry" on the AMS card or tab only |
| FR-AMS-008 by analogy – LMS unavailable | API | – | 200 with `missingAvailable` = false | Missing item left out |
| – | API | AMS-SYS-001 | 500 | As above, with the reference |

###### 3.2.13.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-14: any signed-in role, content shaped by the role claim and the caller's own Employee Id. API-AMS-15: Manager and Admin; approvees from EIMS for the token |
| Sensitive fields | None (Internal, D-80) |
| Masking (UI / API response) | Not needed within the scope |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Counts only; never remarks or names |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie. D: the menu count on every page – `size=1`, gateway rate limit (Part01 §9.8) |
| Threat review – TB-2 gateway → AMS | E / I: another person's items or counts – own Employee Id and approvees from the token only; no parameters select a person |
| Threat review – TB-3 AMS → EIMS, LMS | S: relayed user token and service token, network policies (Part01 §9.9). I: LMS receives only the caller's Employee Id and the window |
| Threat review – TB-5 AMS → database | I: encrypted storage. No writes |

###### 3.2.13.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Card requested | None (C-05); NOT-AMS-01, 03, 04 are its to-do items | `process` API-AMS-14; steps `employee-read`, `approvees-read` (Manager, Admin), `leave-read` or `leave-unavailable`, `composed` | None – read only |
| Approval items requested | None; NOT-AMS-02 is the inbox item | `process` API-AMS-15; steps `validated`, `approvees-read`, `listed` (count) | None – read only |

###### 3.2.13.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AMS0130-S01 | Employee card | Positive | FR-CMN-002, 003 | 3 approved days of 8 h this month; 1 Rejected entry; 2 missing weekdays | hoursThisMonth 24.00; to-do "returned – please correct"; "Attendance missing for 2 day(s)" | API, E2E |
| AMS0130-S02 | Reopened entry to-do | Positive | NOT-AMS-04, D-155 | Entry reopened | to-do "reopened – salary record voided"; after resubmit the flag is clear | API, E2E |
| AMS0130-S03 | Missing day last month | Edge | D-155 | Missing weekday on the 28th of last month | Counted; "Enter" opens last month | API |
| AMS0130-S04 | Missing day two months ago | Edge | D-155, OI-P02M2-03 | Missing weekday 2 months back | Not counted on the card; shown in the calendar | API |
| AMS0130-S05 | LMS unavailable | Failure | FR-CMN-008 | LMS down | Card shows hours and returned entries; no missing item | API, E2E |
| AMS0130-S06 | EIMS unavailable | Failure | FR-CMN-008 | EIMS down | 503; only the AMS card shows "Couldn't load. Retry" | E2E |
| AMS0130-S07 | Manager waiting count and inbox | Positive | FR-CMN-006, 010 | 4 Submitted entries of reports, 1 own | waitingCount 4; inbox lists 4 oldest first with "Over 12 h" where due | API, E2E |
| AMS0130-S08 | Admin | Positive | FR-CMN-007, D-58 | Top-level employee has 2 Submitted entries | Card waitingCount 2, no personal tiles; inbox lists those 2 | API |
| AMS0130-S09 | Menu count | Positive | FR-CMN-015 | – | `size=1` returns totalItems only | API |
| AMS0130-S10 | Manager change | Edge | XF-08 | Report moved to M2 | Waiting items in M2's inbox at once, not M1's | API |

##### 3.2.13.6 Notes, issues & assumptions

1. Decided (D-213; OI-P02M2-03 closed): the dashboard counts missing weekdays of the current and the previous month only; FR-CMN-004 counts from the date of joining and the calendar shows older gaps.
2. Note: the reopened flag (D-155) is a column of ATTENDANCE in PMS-HLD-Part03-M2-AMS; it is not a status (BRD §6.1 unchanged).

## 4. NFR summary & inventories

### 4.1 NFR summary

NFR detail is kept out of each function's design description; functions reference an NFR id, and the authoritative value lives in the BRD (anchor §8; PMS-BRD-M2-AMS §13 adds no module NFR) and PMS-HLD-Part01 §14 and §16.3.

| Seq | NFR id | Category | Requirement | Design approach | Applicable function(s) |
| --- | --- | --- | --- | --- | --- |
| 1 | NFR-01 | Performance | Page p95 ≤ 2 s, service p95 ≤ 500 ms at 25 users; salary record within 1 minute; reconciliation < 5 minutes | One read per screen (D-148, D-150); remote reads in parallel and batched per request or page – approvees once, INT-06 per owner and 31-day window, INT-10 once per page (D-150, D-151); relay polling every 2 s (D-153); keyset-paged reconciliation read (D-154); load tests PT-02, PT-03, PT-06 | AMS0010, AMS0030, AMS0050, AMS0060, AMS0090, AMS0100, AMS0130 |
| 2 | NFR-02 | Availability | 99 % in business hours; one module down does not stop the others | LMS down hides leave-dependent parts of reads (D-148, D-155) and refuses only the actions that need its check (D-149, D-151); SMS down hides the salary marker and refuses only reopen (D-150, D-152); broker down leaves outbox rows waiting with an alert after 5 minutes (D-153); AMS card fails on its own (FR-CMN-008) | All |
| 3 | NFR-03 | Security | Role and data scope on every request | Owner from the token for own entries (D-148, D-149); approvees from EIMS for every team read and decision, checked under the row lock (D-150 to D-152); neutral 404 for every miss; internal APIs only for the named service client (D-154); CSRF token; STRIDE threat review at the boundaries crossed (§2) | All |
| 4 | NFR-04 | Usability and accessibility | Consistent layout, WCAG 2.1 AA, desktop 1366 px | Shared design system and shell conventions (anchor §6.5); BRD and UX messages; per-item bulk results; month calendar component | AMS0010 to AMS0080, AMS0130 |
| 5 | NFR-05 | Auditability | Who created, changed and approved every record | Audit entry per changed field and status in the same transaction; approver and decision time stored with every decision; event actor in the envelope (anchor §6.2) | AMS0020 to AMS0080 |
| 6 | NFR-06 | Data integrity | One non-voided salary record per approved attendance; no lost updates | Version on every command and as the event subject version; outbox row in the decision transaction (ADR-006); write-order relay with at-least-once delivery (D-153); approval re-check of leave and date of joining (D-147, D-151); one active entry per date with a database backstop (PMS-HLD-Part03-M2-AMS); full nightly reconciliation read (D-154) | AMS0020 to AMS0100 |
| 7 | NFR-07 | Scalability | Each module scales on its own | Stateless AMS service with 2 instances in Prod; one active relay under a lease and one clean-up run under a lock (D-153); competing consumers stay in SMS (anchor §6.2) | All |
| 8 | NFR-08 | Maintainability | Technology-neutral, contract per module | OpenAPI contract `ams-v1` with API-AMS-01 to 15; event schemas v1 in `contracts/events` (D-153); broker, gateway and identity provider named by role | All |
| 9 | NFR-09 | Logging and observability | One flow reference per action across modules | Named activity-log steps per function; flow reference passed to EIMS, LMS and SMS calls and carried in every event (anchor §6.2); relay and JOB-AMS-01 logged with event or run flow references; oldest-unsent metric | All |

### 4.2 API inventory

Roll-up of the per-function API tables (§3.2.n.5.5); the API id is the key. Base path `/api/ams/v1`.

| API id | API name | Purpose | Method & endpoint | Request (key fields) | Roles | Idempotent | Function |
| --- | --- | --- | --- | --- | --- | --- | --- |
| API-AMS-01 | Get my attendance month | One month of own attendance with tiles, leave days, missing weekdays and flags | GET /my-attendance | month | Employee, Manager | Yes (read) | AMS0010 |
| API-AMS-02 | Get my attendance entry | Open one own entry | GET /attendance-entries/{id} | – | Employee, Manager | Yes (read) | AMS0020 |
| API-AMS-03 | Create attendance entry | Create as Draft, or create and submit | POST /attendance-entries | workDate, fromTime, toTime, submit, confirmOverTwelveHours | Employee, Manager | No (one active entry per date) | AMS0020, AMS0030 |
| API-AMS-04 | Save attendance draft | Save the times of a Draft or Rejected entry | PUT /attendance-entries/{id} | fromTime, toTime, version | Employee, Manager | No (version check) | AMS0020 |
| API-AMS-05 | Submit attendance entry | Save and submit a Draft or Rejected entry | POST /attendance-entries/{id}/submit | fromTime, toTime, confirmOverTwelveHours, version | Employee, Manager | No (version check) | AMS0030 |
| API-AMS-06 | Discard attendance entry | Soft-delete a Draft or Rejected entry | POST /attendance-entries/{id}/discard | version | Employee, Manager | No (version check) | AMS0040 |
| API-AMS-07 | List team attendance | Pending or decided attendance of the approvees | GET /team-attendance | view, employeeId, from, to, page, size, sort | Manager, Admin | Yes (read) | AMS0050 |
| API-AMS-08 | Approve attendance | Approve up to 100 submitted entries, one result per item | POST /attendance-entries/approve | items[] id, version | Manager, Admin | No (version check per item) | AMS0060 |
| API-AMS-09 | Reject attendance | Reject one submitted entry with remarks | POST /attendance-entries/{id}/reject | remarks, version | Manager, Admin | No (version check) | AMS0070 |
| API-AMS-10 | Reopen attendance | Reopen one approved entry whose salary record is disputed | POST /attendance-entries/{id}/reopen | remarks, version | Manager, Admin | No (version check) | AMS0080 |
| API-AMS-11 | Approved attendance for reconciliation | Every active Approved entry, keyset paged | GET /internal/approved-attendance | after, size | SMS service token | Yes (read) | AMS0100 |
| API-AMS-12 | Attendance on dates (INT-06) | Dates with Submitted or Approved attendance in a range | GET /internal/employees/{employeeId}/attendance-dates | from, to (at most 366 days) | LMS service token | Yes (read) | AMS0110 |
| API-AMS-13 | Attendance before a date (INT-09) | Active entries before a proposed date of joining | GET /internal/employees/{employeeId}/attendance-before | date | EIMS service token | Yes (read) | AMS0120 |
| API-AMS-14 | AMS dashboard card (INT-07) | The AMS card of the caller's dashboard | GET /dashboard-card | – | Employee, Manager, Admin | Yes (read) | AMS0130 |
| API-AMS-15 | AMS approval items (INT-07) | AMS items waiting for the caller's decision | GET /approval-items | page, size | Manager, Admin | Yes (read) | AMS0130 |
| API-AMS-16 | Entries waiting for a decision (INT-11) | Count and up to 50 Submitted entries of the given employees | GET /internal/waiting-decisions | employeeIds | EIMS service token | Yes (read) | AMS0120 |

Calls AMS makes: API-EIMS-22, 23, 24, 25 (INT-03, INT-04, relayed user token); LMS0070 leave-dates read (INT-06, service token; API-LMS-09); SMS0110 salary status (INT-10, relayed user token; API-SMS-07); the attendance events topic (AMS0090). Resilience defaults (timeouts, retries, circuit breaker, idempotency): Part01 §8.5.

### 4.3 Event inventory

| Seq | Event | Producer | Consumer(s) | Queue / topic | Key payload fields | Function |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `ams.attendance.approved` v1 (INT-01) | AMS – AMS0060 writes the outbox row, AMS0090 publishes | SMS (SMS0080) | Attendance events topic; SMS durable subscription; dead-letter queue | Envelope (anchor §6.2) with subject attendance id and version; attendanceId, employeeId, workDate, fromTime, toTime, hours, approverId, approvedAt | AMS0060, AMS0090 |
| 2 | `ams.attendance.reopened` v1 (INT-02) | AMS – AMS0080 writes the outbox row, AMS0090 publishes | SMS (SMS0090) | As above | Envelope; attendanceId, employeeId, workDate, remarks, reopenedBy, reopenedAt | AMS0080, AMS0090 |

AMS consumes no events. Schemas: `contracts/events/ams.attendance.approved-v1.json`, `contracts/events/ams.attendance.reopened-v1.json` (D-153).

### 4.4 Scheduled job inventory

| Seq | Job | Schedule | Purpose | Function |
| --- | --- | --- | --- | --- |
| 1 | JOB-AMS-01 Outbox clean-up | Daily 02:00 IST, one AMS instance under the JOB-AMS-01 lock | Delete outbox rows sent more than 90 days ago, in batches of 500; never an unsent row (Part03 anchor §7, D-128, D-153) | AMS0090 |

The outbox relay (AMS0090) runs continuously under its lease, not on a schedule. JOB-CMN-01 runs in SMS and reads AMS0100.

### 4.5 Error code catalogue

Problem details per anchor §6.3; every VAL and BUS code names the BRD rule it enforces. Within bulk approval (API-AMS-08) the codes appear per item inside a 200 response.

| Error code | HTTP status | Meaning | Message |
| --- | --- | --- | --- |
| AMS-VAL-001 | 400 | Month outside the joining month to the current month, or malformed (FR-AMS-001) | Generic validation message |
| AMS-VAL-002 | 400 | Required field missing – date for a draft; date, from and to to submit (VR-AMS-07) | Required-field message |
| AMS-VAL-003 | 400 | Date in the future (VR-AMS-03) | "Date cannot be in the future" |
| AMS-VAL-004 | 400 | Date before the date of joining (VR-AMS-03) | "The date can't be before your date of joining (<date>)." (D-213) |
| AMS-VAL-005 | 400 | Active entry already exists on the date; its id returned (VR-AMS-01) | "Attendance for this date already exists – Open it" |
| AMS-VAL-006 | 400 | Submitted or approved leave on the date (VR-AMS-04, BR-CMN-10) | "You have leave on <date>" |
| AMS-VAL-007 | 400 | To time not after from time (VR-AMS-02) | "To time must be after From time" |
| AMS-VAL-008 | 400 | Time not in 15-minute steps from 00:00 to 23:45, or under 0.25 h (VR-AMS-06) | "Use times in 15-minute steps, e.g. 09:00 or 09:15; the minimum is 15 minutes." (D-213) |
| AMS-VAL-009 | 400 | Over 12 hours not confirmed (BR-AMS-03) | "Over 12 hours – please confirm the times." |
| AMS-VAL-010 | 400 | Profile not approved (VR-AMS-05, BR-CMN-09) | "Your profile must be approved before you can enter attendance." |
| AMS-VAL-011 | 400 | Invalid list or query parameters (anchor §6.1; FR-AMS-020 from ≤ to; internal ranges, D-154) | Generic validation message |
| AMS-VAL-012 | 400 | Invalid bulk request – 1 to 100 unique items (anchor §6.1) | Generic validation message |
| AMS-VAL-013 | 400 | Remarks missing or over 500 characters (BR-CMN-03) | "Remarks are required to reject." / reopen equivalent |
| AMS-VAL-014 | 400 | `employeeIds` missing, over 50 or not unique ids (API-AMS-16, anchor §6.1) | Generic validation message |
| AMS-BUS-001 | 422 | Status no longer allows the action (BR-AMS-02, BR-AMS-04, BR-CMN-05) | Action not possible in the current status; refresh |
| AMS-BUS-002 | 422 / item | Leave on the date found at approval (BR-CMN-10, D-147) | "Leave on <date> – reject this entry instead." |
| AMS-BUS-003 | 422 / item | Date before the current date of joining found at approval (VR-AMS-03, D-147) | "Date is before the employee's date of joining – reject this entry instead." |
| AMS-BUS-004 | 422 | Salary record not Disputed – reopen refused (BR-CMN-15, D-122) | "This attendance can be reopened only while its salary record is disputed. Refresh to see the latest." (D-213) |
| AMS-BUS-005 | 422 | Owner is inactive – reopen refused (BR-CMN-06, D-213) | "The employee is no longer active, so the attendance can't be reopened. Close the dispute with Keep as is." |
| AMS-CON-001 | 409 | Changed by someone else (FR-CMN-014) | "This item was changed by someone else. Refresh to see the latest." |
| AMS-ACC-001 | 404 | Record not found or outside the data scope (FR-UM-015, neutral) | "You don't have access to this page." |
| AMS-ACC-002 | 403 | Route not allowed for the role, or internal API called by another client | "You don't have access to this page." / not allowed |
| AMS-SYS-001 | 500 | Unexpected error | Generic message with "Reference: <flow reference>" |
| AMS-SYS-002 | 503 | EIMS unavailable | As above, with Retry |
| AMS-SYS-003 | 503 / item | LMS unavailable – leave check not possible at submit or approval, never skipped (a draft save makes no leave check) | "Leave data unavailable – your entry was not submitted. Try again later." (submit, FR-AMS-036, D-225) / "Couldn't check leave – please try again." with the reference |
| AMS-SYS-004 | 503 | SMS unavailable – salary status not checked, reopen refused (XF-03) | Retry message with the reference |

## 5. Appendix

### 5.1 Future scope (not designed in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Working time | PMS-BRD-M2-AMS §17.1, anchor §13.1 | Shifts, breaks, overnight work (one continuous same-day period in the POC, C-AMS-01) |
| Capture | PMS-BRD-M2-AMS §17.1 | Clock-in or biometric integration |
| Entry | PMS-BRD-M2-AMS §3.2, §17.1 | Entering several days at once |
| Calendar | FR-CMN-004, D-148 | Public-holiday calendar for the missing-day reminder |
| Caching | OI-P03-03, D-147 | In-memory copies of EIMS data only if load tests miss NFR-01 (new decision) |
| Notifications | C-05, D-57 | Email notifications (NM, Phase 2); in-app items only in the POC |

### 5.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-P02M2-01 | Message wording missing in the BRD and UX for VR-AMS-03 "before the date of joining" (AMS-VAL-004), VR-AMS-06 "15-minute steps" (AMS-VAL-008) and the reopen refusal "salary record not disputed" (AMS-BUS-004) | HR Manager / product owner – PMS-HLD-Open-Items-Note §1, option A, decided 9 Dec 2026 | Closed (D-213): texts approved as written, in §4.5 |
| OI-P02M2-02 | Reopen for an inactive owner (allowed by BR-CMN-06, D-152) leaves the day unpaid because the owner cannot resubmit | HR Manager / product owner – PMS-HLD-Open-Items-Note §4, option A, decided 9 Dec 2026 (BRD anchor BR-CMN-06, BR-CMN-15) | Closed (D-213): reopen refused for an inactive owner (AMS-BUS-005); amends D-152 |
| OI-P02M2-03 | The dashboard counts missing weekdays of the current and the previous month (D-155), while FR-CMN-004 counts from the date of joining; the calendar still shows older gaps | HR Manager / product owner – PMS-HLD-Open-Items-Note §5, option A, decided 9 Dec 2026 (FR-CMN-004) | Closed (D-213): window confirmed – current and previous month |

### 5.3 Items brought forward

Not in the template; records how this document settled the items handed over by the prompt of this document (as in the EIMS document and the anchors).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) OI-P02-02 Check-then-act across ams and lms and the date-of-joining check | Part02 anchor §10.1; Part03 anchor §9.1 | Settled (D-147): save and submit checks unchanged; approval re-checks leave and the date of joining per item (AMS0060, D-151) and LMS0050 re-checks attendance through AMS0110 (D-154); the same-instant double approval is accepted for the POC; no new entity, job or ADR. Anchors updated at the close-out (Part02 §10.1 rev 0.7, Part03 §9.1 rev 0.6) |
| (b) OI-P03-03 Lifetime of in-memory copies | Part03 anchor §9.1 | Settled (D-147): AMS keeps no copy and reads EIMS on every request, one batched call per request; the rule for LMS and SMS; a copy only after a load-test miss as a new decision. Part03 anchor §2.2, §5 and §9.1 updated at the close-out (rev 0.6) |
| (c) OI-P01a-07 Dead-letter inspection and replay | Part01a §7; Part02 anchor §6.2 | Reference only (D-147, D-153): AMS0090 designs the publish side; redelivery, dead-letter and replay stay with the SMS subscription and docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-25, 26, D-200) |
| (d) Event payloads, from and to time (OI-P03-02) | Part02 anchor §6.2; Part03 anchor §5 | Settled (D-147, D-153): the approved event carries fromTime and toTime with the hours; schemas v1 in `contracts/events`; OI-P03-02 stays free for PMS-HLD-Part03-M4-SMS without an AMS change |
| Requirements handed to other module documents | This document | PMS-HLD-Part02-M3-LMS: LMS0070 as one INT-06 leave-dates read of up to 31 days (D-148); LMS0050 re-check through AMS0110 (D-147). PMS-HLD-Part02-M4-SMS: SMS0110 batch status read of up to 100 attendance ids (D-150); salary-record responses with attendanceId and attendanceVersion for the SMS0070 dialog (D-152). PMS-HLD-Part03-M2-AMS: one active entry per employee and date (database rule), reopened flag (D-155), outbox write-order sequence and sent time, two JOB_LOCK rows (D-153) |
