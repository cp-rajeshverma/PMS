# PMS – BRD-M2: Attendance Management System (AMS)

Document ID: PMS-BRD-M2-AMS-v1.6
Module: Attendance Management System (AMS)
Project: Payroll Management System (PMS) – proof of concept (POC), Step 3 BRD
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026
Status: Approved baseline v1.6 (D-231)

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 19-Nov-2026 | Rajesh Verma | First draft from UX v1.0 (D-34), PMS-BRD v1.0 rev 0.5 and decisions D-01 to D-77 |
| 1.0 | 0.2 | 20-Nov-2026 | Rajesh Verma | BRD set consistency check (D-103): references to PMS-BRD rev 0.14 and D-01 to D-103; BR-CMN-11, 14, 19 in §8; OI-01 in §4.2 and §16 |
| 1.0 | 0.3 | 20-Nov-2026 | Rajesh Verma | Business open items decided (D-104): FR-AMS-003 today never missing; OI-02, OI-03, OI-04 closed in §14 and §16 |
| 1.0 | 0.4 | 21-Nov-2026 | Rajesh Verma | UX set v1.1 approved (D-105): §4.2 note, FR-AMS-007, FR-AMS-017 references; OI-01, OI-08 closed in §16 |
| 1.0 | 0.5 | 21-Nov-2026 | Rajesh Verma | Stakeholder review held (D-106): reviewers recorded in §1.2, verdict approved with no comments |
| 1.0 | 1.0 | 21-Nov-2026 | Rajesh Verma | Approved baseline v1.0 (D-107); later changes only through change requests |
| 1.1 | 0.1 | 09-Dec-2026 | Rajesh Verma | Business decisions of 9 Dec 2026 (D-213, PMS-HLD-Open-Items-Note): reopen only for an active owner (BR-CMN-15) |
| 1.1 | 0.2 | 13-Dec-2026 | Rajesh Verma | Re-baselined with the BRD set for v1.1 (D-217): §2.2 references updated to the v1.1 set, UX v1.1 (D-105) and decisions D-01 to D-217; no requirement change |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-217); later changes only through change requests |
| 1.1 | 1.1 | 13-Dec-2026 | Rajesh Verma | Reference update only, approved (D-220): §5 UJ-AMS-04 screens – the reopen is done in the Reopen attendance dialog of SCR-SMS-02 or SCR-SH-04, also from SCR-AMS-03 History (UX v1.3); reference only, no requirement change |
| 1.2 | 0.1 | 13-Dec-2026 | Rajesh Verma | Quality findings applied (D-222): INT-11 in §3.3 and §11; reopen volume in §13; §2.2 UX reference |
| 1.2 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-222); later changes only through change requests |
| 1.3 | 0.1 | 13-Dec-2026 | Rajesh Verma | Quality findings applied (D-223): FR-AMS-024 and FR-AMS-025 no reopen for an inactive owner; FR-AMS-033 (joining-date check) and FR-AMS-034 (waiting attendance of inactive reports on manager deactivation or role change) with §3.3 and §11 INT-09, INT-11; §4.2 Reopen attendance dialog; §8.1 edge cases; §9 retention; §13 applicable system NFRs; §15 rule-to-journey mapping and UJ-SYS-01 to 03; INT-07 NOT-AMS-01 to 06; §2.2 references |
| 1.3 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-223); later changes only through change requests |
| 1.4 | 0.1 | 13-Dec-2026 | Rajesh Verma | Quality findings applied (D-224): FR-AMS-035 (waiting attendance moves to the new manager on a manager change) with §3.3, §8.1 and §15; §3.1 and §5 system journeys UJ-SYS-01 to 03; FR-AMS-014 and §8.1 joining-date message; FR-AMS-024 and FR-AMS-025 UX refs; §13 month-end peak; §16 OI-13; §1.2 re-review pending; §2.2 references |
| 1.4 | 0.2 | 13-Dec-2026 | Rajesh Verma | Stakeholder re-review of the v1.1 to v1.4 changes held, all approved (D-224, PMS-BRD-SR §7); §1.2 updated |
| 1.4 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-224); later changes only through change requests |
| 1.5 | 0.1 | 15-Dec-2026 | Rajesh Verma | Quality findings applied (D-225): header status; §2.2 references; §3.3 manager-change hand-over references (INT-04, FR-EIMS-017); §4.2 home dashboard row (SCR-SH-03); FR-AMS-035 reopen authority after a manager change; new FR-AMS-036 (submission refused when the attendance–leave check cannot run) with §8.1; §15 FR-AMS-036, notification and dashboard ids |
| 1.5 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.5 (D-225); later changes only through change requests |
| 1.6 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the BRD set for v1.6 (D-229): no content change |
| 1.6 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.6 (D-231); later changes only through change requests |

### 1.2 Review and approval

Reviewer names are sample names for the POC; each review decision was confirmed by Rajesh Verma (product owner) on behalf of the role (D-106). Review record: docs/02-brd/reviews/PMS-BRD-Stakeholder-Review.md.

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Product owner | Rajesh Verma | 21-Nov-2026 | Approved – signed off (D-107) |
| Business analyst | Ananya Desai (sample reviewer, POC – confirmed by Rajesh Verma) | 21-Nov-2026 | Reviewed – approved, no comments |
| Module business owner / SME | Sunil Bhatt (sample reviewer, POC – confirmed by Rajesh Verma) | 21-Nov-2026 | Reviewed – approved, no comments |
| Module business owner / SME | Meenakshi Pillai (sample reviewer, POC – confirmed by Rajesh Verma) | 21-Nov-2026 | Reviewed – approved, no comments |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-217) |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.2 re-baseline signed off (D-222) |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.3 re-baseline signed off (D-223) |
| Business analyst | Ananya Desai (sample reviewer, POC – confirmed by Rajesh Verma) | 13-Dec-2026 | Reviewed – approved, no comments: re-review of the v1.1 to v1.4 changes (PMS-BRD-SR §7, D-106, D-224) |
| Module business owner / SME | Sunil Bhatt and Meenakshi Pillai (sample reviewers, POC – confirmed by Rajesh Verma) | 13-Dec-2026 | Reviewed – approved, no comments: re-review of the v1.1 to v1.4 changes (PMS-BRD-SR §7, D-106, D-224) |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.4 re-baseline signed off (D-224) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.5 re-baseline signed off (D-225) |

## 2. Introduction

### 2.1 Purpose

This document defines the business requirements of the Attendance Management System (AMS): recording daily working times, submitting them for approval, approving or rejecting them, and reopening approved attendance to resolve a salary dispute. Approved attendance is the only source of wages (BR-CMN-17).

Glossary, roles, the end-to-end process, cross-module rules (BR-CMN) and system-wide NFRs are in the anchor PMS-BRD and are referenced, not repeated. The shared dashboard and approvals inbox are in anchor §5.3.

### 2.2 Reference documents

| # | Document | Version | Use |
| --- | --- | --- | --- |
| 1 | PMS-BRD (anchor) | v1.5 | Glossary, roles, end-to-end process, cross-module rules, integrations, system-wide NFRs |
| 2 | UX Journey Index and UX Summaries SCR-AMS-01 to SCR-AMS-03 | v1.5 (D-221) | Journeys, screens, fields, actions |
| 3 | PMS – Business Requirements Document (baseline) §7 | v1.0 (D-09) | Attendance entity, validations AMS-V1 to V5, user stories AMS-US1 to US4 |
| 4 | Decision log | Entries up to D-225 (15 Dec 2026) | Approved decisions |

## 3. Module overview and scope

### 3.1 Overview

AMS records one attendance entry per employee per day: the date and the from and to times, in 15-minute steps. The employee enters and submits it; the manager (or the Admin for the top-level employee) approves or rejects it. Approval locks the entry and hands it to SMS, which generates the salary record for that day (INT-01).

If the employee disputes a salary record and the approver finds the attendance was wrong, the approver reopens the attendance: it goes back to the employee as Rejected and the salary record is voided (BR-CMN-15, INT-02). The employee corrects and resubmits it, or discards it if they did not work that day.

AMS covers steps 7, 8 and 12 of the end-to-end process (anchor §5.1) and journeys UJ-AMS-01 to UJ-AMS-04, with the system journeys UJ-SYS-01 to UJ-SYS-03 (generate salary record, nightly salary reconciliation, void salary on reopened attendance) for the hand-over to SMS (§7.4).

### 3.2 Scope

| In scope (POC) | Phase 2 / Future | Out of scope (reason) |
| --- | --- | --- |
| Daily attendance entry: date, from and to time (15-minute steps, same day), hours calculated | Future: shifts, breaks, overnight work (anchor §13.1) | Clock-in or biometric capture – times are entered by the employee (D-03) |
| Save as draft, submit, correct and resubmit after rejection | – | Withdrawal of submitted attendance – the approver rejects instead (D-31) |
| Discard a Draft or Rejected entry (D-77) | – | Physical deletion (BR-CMN-06) |
| My attendance: month calendar and list, monthly tiles, missing-weekday reminder | – | – |
| Team review: approve (one or several) or reject; history; reopen after a salary dispute | – | – |
| "Over 12 h" warning for the employee and flag for the approver (D-31, D-77) | – | – |
| – | Future: entering several days at once | Not in the approved UX |

### 3.3 Hand-overs with other modules

| Direction (in / out) | Other module | What is handed over | When | Anchor rule / process ref |
| --- | --- | --- | --- | --- |
| In | EIMS | Approved profile, date of joining, active flag, Manager Id / approver | Entry, submit, approval views | BR-CMN-09, BR-CMN-01, INT-03, INT-04 |
| In / out | LMS | Dates with submitted or approved leave (and attendance for LMS's own check) | Entry, submit; leave request | BR-CMN-10, INT-06 |
| Out | SMS | Attendance approved (date, times, hours) | On approval | INT-01 |
| Out | SMS | Attendance reopened | On reopen | BR-CMN-15, INT-02 |
| In | SMS | Salary status of approved attendance ("Salary disputed") | History and inbox views | INT-10 |
| Out | SMS (reconciliation) | All approved attendance | Nightly, 01:00 IST | JOB-CMN-01 |
| Out | EIMS | Whether attendance (other than discarded entries) exists before a proposed new joining date | Admin changes date of joining | INT-09, FR-AMS-033 |
| Out | EIMS | Submitted attendance of a manager's inactive direct reports still waiting | Admin deactivates a manager or changes a manager's role to Employee | BR-CMN-14, BR-EIMS-06, INT-11, FR-AMS-034 |
| In | EIMS | New manager of an employee; Submitted attendance waiting for a decision moves to the new manager | When the Admin changes an employee's manager | INT-04, FR-EIMS-017, D-104, FR-AMS-035 |
| Out | Shell | Tiles, to-do items, missing days, pending approvals | Dashboard or inbox opened | §5.3, INT-07 |

## 4. Users and access

### 4.1 Users of this module

| Role id (anchor §4.2) | What they do in this module |
| --- | --- |
| ROLE-EMP | Enters, saves, submits, corrects, resubmits and discards own attendance; views own calendar, list and tiles |
| ROLE-MGR | Everything an Employee does for own attendance; approves or rejects direct reports' attendance; views their history; reopens approved attendance whose salary is disputed |
| ROLE-ADM | For the top-level employee only: approves or rejects attendance and reopens it after a salary dispute (D-58, D-63) |
| SYS-SMS, SYS-REC | Read approved and reopened attendance to generate, void and reconcile salary records |

### 4.2 Role × screen access matrix

R = read, R/W = read and write, A = approve, — = no access.

| Screen id | Screen | Employee | Manager | Admin | Data scope |
| --- | --- | --- | --- | --- | --- |
| SCR-AMS-01 | My attendance (calendar / list) | R (own) | R (own) | — | Own |
| SCR-AMS-02 | Attendance entry | R/W (own) | R/W (own) | — | Own |
| SCR-AMS-03 | Team attendance review (Pending / History, reopen) | — | R, A (direct reports) | R, A (top-level employee only) | Manager: direct reports; Admin: top-level employee |
| SCR-SH-03 | Home dashboard – attendance tiles and items (RPT-AMS-01 to 05) | R (own hours and things to do) | R (own; attendance of direct reports waiting for a decision) | R (attendance of the top-level employee waiting for a decision) | Own; Manager: direct reports; Admin: top-level employee |
| SCR-SH-04 | Approvals inbox – attendance items | — | A (direct reports) | A (top-level employee) | As SCR-AMS-03 |
| SCR-SMS-02, SCR-SH-04 | Reopen attendance dialog (UJ-AMS-04) | — | A – reopen (disputed records of direct reports whose owner is active) | A – reopen (disputed records of the top-level employee, owner active) | Approver of the disputed record; never own record (BR-CMN-08, BR-CMN-15) |

The Admin's access to SCR-AMS-03 for the top-level employee is in the UX summary v1.1 (D-105).

## 5. User journeys and screens

Requirement ids are assigned in §7 and listed in the traceability matrix (§15).

| Journey id | Journey | Actor | Screens | Requirement ids |
| --- | --- | --- | --- | --- |
| UJ-AMS-01 | Enter and submit daily attendance (or discard a draft) | Employee | SCR-AMS-01 → SCR-AMS-02 | §7.1, §7.2 |
| UJ-AMS-02 | Fix and resubmit (or discard) rejected attendance | Employee | SCR-AMS-01 → SCR-AMS-02 | §7.2 |
| UJ-AMS-03 | Approve or reject team attendance | Manager (Admin for top-level) | SCR-SH-04 → SCR-AMS-03 | §7.3 |
| UJ-AMS-04 | Reopen attendance after a salary dispute | Manager (Admin for top-level) | SCR-SMS-02 or SCR-SH-04 (Reopen attendance dialog); also SCR-AMS-03 History | §7.3 |
| UJ-SYS-01 | Generate salary record | System (salary service) | – | §7.4 |
| UJ-SYS-02 | Nightly salary reconciliation (01:00 IST) | System (reconciliation job) | – | §7.4 |
| UJ-SYS-03 | Void salary on reopened attendance | System (salary service) | – | §7.4 |

## 6. Status lifecycle

### 6.1 Attendance lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft : Employee saves draft
    [*] --> Submitted : Employee submits directly
    Draft --> Submitted : Employee submits
    Submitted --> Approved : Approver approves (salary record generated)
    Submitted --> Rejected : Approver rejects (remarks)
    Rejected --> Submitted : Employee corrects and resubmits
    Approved --> Rejected : Approver reopens (salary disputed; salary record voided)
    Draft --> [*] : Employee discards (soft delete)
    Rejected --> [*] : Employee discards (soft delete)
```

| Status code | Status | Business meaning | Set by |
| --- | --- | --- | --- |
| DRAFT | Draft | Saved by the employee, not yet sent for approval; editable; does not block leave | Employee |
| SUBMITTED | Submitted | Waiting for the approver; read only; cannot be withdrawn (D-31) | Employee |
| APPROVED | Approved | Verified and locked; a salary record exists for it | Manager / Admin |
| REJECTED | Rejected | Returned with remarks (on rejection or reopen); editable; does not block leave | Manager / Admin |

A discarded entry keeps its last status and is marked inactive (Is Active = false); it no longer appears in calendars, lists or totals, and its date is free for a new entry (D-77).

| From | To | Action | Actor | Condition / rule |
| --- | --- | --- | --- | --- |
| – | Draft | Save draft | Employee | Profile approved (BR-CMN-09); date valid; no other active entry on the date |
| – or Draft | Submitted | Submit for approval | Employee | All validations pass, incl. no submitted or approved leave on the date (BR-CMN-10) |
| Submitted | Approved | Approve (one or several) | Manager of the employee; Admin for the top-level employee | Not own record (BR-CMN-08); hands over to SMS (INT-01) |
| Submitted | Rejected | Reject | As above | Remarks required (BR-CMN-03) |
| Rejected | Submitted | Resubmit | Employee | As for submit (BR-CMN-04) |
| Approved | Rejected | Reopen | As above | Only when the linked salary record is Disputed and the owner is active; remarks required; salary record voided (BR-CMN-15, INT-02) |
| Draft, Rejected | (inactive) | Discard | Employee | Confirmation required (D-77) |

## 7. Functional requirements

All requirements are priority Must and phase POC. Approve-several-at-once from the approvals inbox follows FR-CMN-011 (anchor §5.3).

### 7.1 SCR-AMS-01 – My attendance

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-AMS-001 | The employee sees a month calendar (Monday to Sunday) with each day's status badge, from and to time and hours; days with leave show a Leave badge; today is highlighted and future days are greyed. The month can be moved back to the joining month and forward to the current month. | Must | POC | SCR-AMS-01 | Given today is 19-Nov, when the employee clicks Next month, then December is not offered. |
| FR-AMS-002 | Tiles for the shown month: approved hours (and days), waiting for approval, needs your action (Draft or Rejected) and missing weekdays. | Must | POC | SCR-AMS-01 | Given 3 approved days of 8 h, then the tile shows 24 h (3 days). |
| FR-AMS-003 | Missing weekdays (FR-CMN-004) are outlined "Missing" in the calendar; this is a reminder only; today is never shown as missing. | Must | POC | SCR-AMS-01, D-28, D-104 | Given a past Wednesday with no attendance and no leave, then it shows "Missing"; a Saturday never does, and today never does. |
| FR-AMS-004 | A Calendar / List toggle shows the same month as a table: date, from, to, hours, status, approver remarks. | Must | POC | SCR-AMS-01, D-24 | Given List view, then each active entry of the month is one row. |
| FR-AMS-005 | Clicking an empty or missing day up to today opens a new entry with the date filled in; clicking a day with an entry opens it; a leave day and future days offer no entry. | Must | POC | SCR-AMS-01 | Given a day with approved leave, when the employee clicks it, then no entry form opens. |
| FR-AMS-006 | Until the profile is approved, a banner says "Your profile must be approved before you can enter attendance." and "+ Enter attendance" is disabled. | Must | POC | SCR-AMS-01, BR-CMN-09 | Given a Submitted profile, then the button is disabled. |
| FR-AMS-007 | A Draft or Rejected entry on a date now covered by submitted or approved leave is marked "Leave on this day – discard". | Must | POC | D-77, D-105 | Given a Draft on 12-Nov and approved leave on 12-Nov, then the entry shows the flag. |
| FR-AMS-008 | If leave data cannot be loaded, attendance is still shown with the note "Leave days unavailable". | Must | POC | SCR-AMS-01 | Given LMS is unavailable, then the calendar shows attendance and the note. |

**User stories**

| Id | As a | I want to | So that | Baseline |
| --- | --- | --- | --- | --- |
| US-AMS-01 | Employee | view my attendance history and status by month | I can track approvals and missing days | AMS-US4 |

### 7.2 SCR-AMS-02 – Attendance entry

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-AMS-010 | The employee enters the date and the from and to times in 15-minute steps between 00:00 and 23:45; hours worked are calculated as the employee types (2 decimals). From time defaults to 09:00. | Must | POC | SCR-AMS-02, D-31, D-77 | Given 09:00 to 17:30, then hours show 8.50. |
| FR-AMS-011 | Save draft keeps the entry as Draft ("Draft saved."); only the date rules are checked. | Must | POC | SCR-AMS-02 | Given no to time, when the employee saves a draft, then it is saved as Draft. |
| FR-AMS-012 | Submit checks all rules (§8); on success the entry becomes Submitted and "Attendance for <date> submitted to <approver>." is shown. | Must | POC | SCR-AMS-02 | Given valid times, when the employee submits, then the entry appears in the approver's inbox. |
| FR-AMS-013 | Above 12 hours the employee sees "Over 12 hours – please confirm the times." and must confirm before submitting; it is not blocked. | Must | POC | SCR-AMS-02, D-31 | Given 07:00 to 20:00, when the employee submits, then the confirmation appears; after confirming, the entry is Submitted. |
| FR-AMS-014 | Errors are shown at the field: "Date cannot be in the future", "The date can't be before your date of joining (<date>)", "Attendance for this date already exists – Open it", "You have leave on <date>", "To time must be after From time". | Must | POC | SCR-AMS-02, VR-AMS-03, D-213, D-224 | Given an existing entry for 12-Nov, when the employee picks 12-Nov, then the "already exists – Open it" message links to it. |
| FR-AMS-015 | Once an entry exists its date cannot be changed. | Must | POC | SCR-AMS-02 | Given a Draft for 12-Nov, then the date field is read only. |
| FR-AMS-016 | The banner and actions follow the status: Draft – editable; Submitted – read only, "Waiting for approval"; Approved – read only, "Locked – salary record generated"; Rejected – editable, red banner with the approver's remarks. | Must | POC | SCR-AMS-02, BR-CMN-04, BR-CMN-05 | Given a Rejected entry, then the remarks are shown and Submit is available. |
| FR-AMS-017 | The employee can discard a Draft or Rejected entry after confirmation; it disappears from calendar, list and totals and the date can be entered again. | Must | POC | D-77, D-105 | Given a reopened (Rejected) entry for a day not worked, when the employee discards it, then the day shows as Missing (if a weekday) and no salary is generated for it. |

**User stories**

| Id | As a | I want to | So that | Baseline |
| --- | --- | --- | --- | --- |
| US-AMS-02 | Employee | enter and submit my daily attendance | my hours are recorded and paid | AMS-US1 |
| US-AMS-03 | Employee | edit and resubmit rejected attendance | I can correct mistakes | AMS-US2 |
| US-AMS-04 | Employee | discard an entry I created by mistake or a day I did not work | my records stay correct | – (D-77) |

### 7.3 SCR-AMS-03 – Team attendance review

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-AMS-020 | The Team tab has Pending (with count) and History, with filters for team member and date range (from ≤ to). History opens on the current month and includes reports who became inactive, marked Inactive. | Must | POC | SCR-AMS-03, D-77 | Given a report deactivated last week, then their October entries appear in History when October is selected. |
| FR-AMS-021 | Pending rows show employee, date, from, to, hours and submitted time; rows above 12 hours carry an "Over 12 h" flag. | Must | POC | SCR-AMS-03, D-77 | Given a 13-hour entry, then the row shows the flag. |
| FR-AMS-022 | The approver approves one row or several selected rows; each becomes Approved and locked, and its salary record is generated ("Approved. Salary record will be generated."). | Must | POC | SCR-AMS-03, BR-CMN-12, INT-01 | Given 5 rows selected, when the approver approves, then all 5 are Approved and 5 salary records appear in SMS. |
| FR-AMS-023 | The approver rejects one row at a time with remarks (required, up to 500 characters): "Rejected and returned to <name>." | Must | POC | SCR-AMS-03, BR-CMN-03 | Given empty remarks, then "Remarks are required to reject." is shown. |
| FR-AMS-024 | History shows the decision, approver remarks and status; Rejected rows show "With employee"; Approved rows whose salary record is Disputed show "Salary disputed" and a Reopen action. The Reopen action is not offered when the attendance owner is inactive; the dispute is then closed with Keep as is (BR-CMN-15). | Must | POC | SCR-AMS-03, SCR-SMS-02, SCR-SH-04, INT-10, BR-CMN-15, D-223 | Given an approved day with an Accepted salary record, then no Reopen action is offered. Given a disputed day of a report who is now inactive, when the approver opens History, then "Salary disputed" is shown without a Reopen action, and the dispute is closed with Keep as is. |
| FR-AMS-025 | Reopen explains the effect (attendance back to the employee as Rejected, salary record voided), requires remarks, and then reopens: "Attendance reopened. Salary record voided." | Must | POC | SCR-AMS-03, SCR-SMS-02, SCR-SH-04, BR-CMN-15, INT-02 | Given a disputed day, when the approver confirms Reopen with remarks, then the attendance is Rejected and the salary record is Voided. Given the owner of a disputed day is inactive, when the approver tries to reopen it, then the reopen is refused and the attendance stays Approved. |
| FR-AMS-026 | A manager sees and decides only direct reports' attendance, never their own; the Admin sees and decides only the top-level employee's attendance. | Must | POC | BR-CMN-01, BR-CMN-08, D-58 | Given a manager opens Team, then their own entries are not listed. |
| FR-AMS-027 | With nothing pending: "Nothing pending – All attendance in this range has been decided." | Must | POC | SCR-AMS-03 | Given no submitted entries in range, then the message is shown. |

**User stories**

| Id | As a | I want to | So that | Baseline |
| --- | --- | --- | --- | --- |
| US-AMS-05 | Manager | see pending attendance for my team and approve or reject it | wages are calculated only on verified hours | AMS-US3 |
| US-AMS-06 | Manager | reopen an attendance day when a salary dispute shows it was wrong | the employee can correct it and be paid correctly | – (D-07) |

### 7.4 Hand-over to salary (system)

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-AMS-030 | Each approval hands the approved attendance (employee, date, from and to time, hours) to SMS once. | Must | POC | UJ-SYS-01, INT-01 | Given an attendance is approved, then exactly one non-voided salary record exists for it after reconciliation (KPI-04). |
| FR-AMS-031 | Each reopen hands the reopened attendance to SMS so the linked salary record is voided. | Must | POC | UJ-SYS-03, INT-02 | Given a reopen, then the linked salary record shows Voided with the reason. |
| FR-AMS-032 | AMS provides all approved attendance to the nightly reconciliation. | Must | POC | UJ-SYS-02, JOB-CMN-01 | Given a hand-over was missed, when reconciliation runs at 01:00 IST, then the missing salary record is created. |
| FR-AMS-033 | When the Admin proposes a new date of joining, AMS reports whether the employee has attendance (other than discarded entries) dated before the new date; the change is refused while any exists (INT-09, BR-EIMS-05, D-71). | Must | POC | UJ-EIMS-06, INT-09, BR-EIMS-05, D-71, D-223 | Given an employee with Draft attendance on 05-Nov, when the Admin proposes 10-Nov as the date of joining, then AMS reports the 05-Nov entry and the change is refused. Given the only entry before 10-Nov was discarded, then nothing is reported and the change is not blocked by AMS. |
| FR-AMS-034 | When the Admin deactivates a manager or changes a manager's role to Employee, AMS reports Submitted attendance of that manager's inactive direct reports still waiting for the manager; the deactivation or role change is refused while any waits (INT-11, BR-CMN-14, BR-EIMS-06). | Must | POC | UJ-EIMS-06, UJ-EIMS-07, INT-11, BR-CMN-14, BR-EIMS-06, D-223 | Given an inactive report's attendance for 12-Nov is Submitted and waits for the manager, when the Admin deactivates the manager or changes the manager's role to Employee, then AMS reports the 12-Nov entry and the action is refused; after the manager decides it, AMS reports nothing. |
| FR-AMS-035 | When the Admin changes an employee's manager, the employee's Submitted attendance that waits for a decision moves to the new manager's approvals inbox and team views; the former manager can no longer decide it (INT-04, FR-EIMS-017, D-104). Attendance behind a disputed salary record is reopened by whoever now holds the dispute – the new manager after a manager change (FR-SMS-048, D-225). | Must | POC | UJ-EIMS-06, INT-04, FR-EIMS-017, D-104, D-224 | Given EMP0007's attendance for 12-Nov is Submitted and waits for manager M1, when the Admin changes EMP0007's manager from M1 to M2 on 14-Nov, then the 12-Nov entry is listed in M2's approvals inbox and SCR-AMS-03 Pending list and M2 can approve or reject it, and it no longer appears in M1's inbox or Pending list, so M1 cannot decide it. Given EMP0007's 5-Nov attendance was approved by M1 and its salary record is Disputed, when the manager changes to M2, then M2 resolves the dispute and may reopen the 5-Nov attendance (FR-SMS-048). |
| FR-AMS-036 | If the attendance–leave check (VR-AMS-04, INT-06) cannot run when the employee submits an entry, the submission is refused with "Leave data unavailable – your entry was not submitted. Try again later."; the entry stays as it was (Draft or Rejected) and can be submitted again. | Must | POC | SCR-AMS-02, VR-AMS-04, INT-06, D-225 | Given LMS is unavailable, when EMP0007 submits the Draft entry for 12-Nov, then the message is shown and the entry stays Draft; given LMS is available again, when EMP0007 submits, then the entry is Submitted. |

## 8. Business and validation rules

| Rule id | Rule | Type (business / validation) | Applies to (screen / function) | Source (decision / UX) |
| --- | --- | --- | --- | --- |
| VR-AMS-01 | One active attendance entry per employee per date; discarded entries do not count. | Validation | SCR-AMS-02 | D-03 (A1), D-77; baseline AMS-V1 |
| VR-AMS-02 | From time is earlier than to time, on the same day; no overnight entries. | Validation | SCR-AMS-02 | D-03 (A2); baseline AMS-V2 |
| VR-AMS-03 | The date is not in the future and not before the employee's date of joining; there is no other limit on past dates. | Validation | SCR-AMS-02 | D-77; baseline AMS-V3 |
| VR-AMS-04 | An entry cannot be submitted for a date covered by the employee's submitted or approved leave. | Validation | SCR-AMS-02 | D-03 (A3), D-77, BR-CMN-10; baseline AMS-V4 |
| VR-AMS-05 | Only an employee with an approved profile can create or submit attendance. | Validation | SCR-AMS-01, SCR-AMS-02 | BR-CMN-09; baseline AMS-V5 |
| VR-AMS-06 | From and to times are on 15-minute steps between 00:00 and 23:45; the minimum is 15 minutes (0.25 h). | Validation | SCR-AMS-02 | D-31, D-77 |
| VR-AMS-07 | To submit, date, from time and to time are required; to save a draft, only the date is required. | Validation | SCR-AMS-02 | UX SCR-AMS-02, D-79 |
| BR-AMS-01 | Hours worked = to time – from time, in hours with 2 decimals (for example 09:00 to 17:30 = 8.50). | Business | SCR-AMS-02, SCR-AMS-03, INT-01 | D-05 (S2); UX SCR-AMS-02 |
| BR-AMS-02 | A submitted entry cannot be withdrawn by the employee; the approver rejects it instead. | Business | SCR-AMS-02 | D-31 |
| BR-AMS-03 | Above 12 hours the employee must confirm before submitting, and approvers see an "Over 12 h" flag; nothing is blocked. | Business | SCR-AMS-02, SCR-AMS-03, SCR-SH-04 | D-31, D-77 |
| BR-AMS-04 | Only Draft and Rejected entries can be discarded, by their owner, after confirmation; the entry is kept inactive and the date becomes free. | Business | SCR-AMS-02 | D-77 |
| BR-AMS-05 | The date of an entry cannot be changed once the entry exists. | Business | SCR-AMS-02 | UX SCR-AMS-02 |
| BR-AMS-06 | Weekends may carry attendance and are never shown as missing. | Business | SCR-AMS-01 | D-08, D-28 |

Cross-module rules that also apply: BR-CMN-01 to BR-CMN-12, BR-CMN-14, BR-CMN-15, BR-CMN-17 to BR-CMN-19 (anchor §6); missing weekdays per FR-CMN-004.

### 8.1 Edge cases

| Edge case | Rule(s) | Example |
| --- | --- | --- |
| Date boundaries: date of joining, today, future | VR-AMS-03, FR-AMS-001, FR-AMS-003 | Given the date of joining is 10-Nov, when the employee enters attendance for 10-Nov, then it is accepted; for 09-Nov it is refused with "The date can't be before your date of joining (10-Nov)". Given today is 19-Nov, then an entry for 19-Nov is accepted, 20-Nov shows "Date cannot be in the future", and today is never shown as Missing. |
| Time boundaries within the day | VR-AMS-02, VR-AMS-06, BR-AMS-01 | Given from 09:00 and to 09:15, then the entry is accepted with 0.25 h. Given from 22:00 and to 01:00, then it is refused with "To time must be after From time" (no overnight entries). |
| Team history date range | FR-AMS-020 | Given the approver sets a from date later than the to date, then the range is not accepted (from ≤ to). |
| Overlapping entries on the same date | VR-AMS-01, BR-AMS-04, FR-AMS-014 | Given an active entry for 12-Nov, when the employee picks 12-Nov again, then "Attendance for this date already exists – Open it" is shown. Given that entry was discarded, then a new entry for 12-Nov is accepted. |
| Attendance and leave on the same date | VR-AMS-04, BR-CMN-10, FR-AMS-007 | Given submitted leave covers 12-Nov, when the employee submits attendance for 12-Nov, then "You have leave on 12-Nov" is shown and nothing is submitted. Given a Draft entry for 12-Nov and leave approved later for that day, then the entry shows "Leave on this day – discard". |
| Deactivated employee with Submitted attendance | BR-CMN-06, FR-AMS-020 | Given EMP0007's attendance for 12-Nov is Submitted, when the Admin deactivates EMP0007, then the entry stays in the approver's Pending list and can still be approved or rejected; History shows it with an Inactive mark. |
| Disputed salary record of a deactivated employee | BR-CMN-15, FR-AMS-024, FR-AMS-025 | Given the salary record of an inactive employee is Disputed, when the approver opens it, then no Reopen action is offered and the dispute is closed with Keep as is. |
| Manager deactivation or role change while inactive reports' attendance waits | BR-CMN-14, BR-EIMS-06, FR-AMS-034, INT-11 | Given an inactive report's attendance for 12-Nov is Submitted and waits for the manager, when the Admin deactivates the manager or changes the role to Employee, then the action is refused and the entry is reported. |
| Manager change while attendance waits | FR-AMS-035, FR-EIMS-017, INT-04, BR-CMN-01 | Given EMP0007's attendance for 12-Nov is Submitted and waits for M1, when the Admin changes EMP0007's manager to M2, then the entry moves to M2's Pending list and M1 can no longer approve or reject it. |
| Joining date moved after attendance exists | BR-EIMS-05, FR-AMS-033, INT-09 | Given attendance on 05-Nov, when the Admin proposes 10-Nov as the date of joining, then the change is refused and the 05-Nov entry is named. |
| Correction after rejection or reopen | BR-CMN-04, BR-AMS-04, BR-AMS-05, FR-AMS-016, FR-AMS-017 | Given a Rejected entry for 12-Nov with wrong times, when the employee corrects them and resubmits, then it is Submitted again. Given the entry was made for the wrong date, then the date cannot be changed; the employee discards it and enters the correct date. Given a reopened entry for a day not worked, when the employee discards it, then no salary is generated for it. |
| Salary record generation | FR-AMS-022, FR-AMS-030, FR-AMS-031, FR-AMS-032, BR-CMN-15 | Given an entry is approved, then exactly one salary record is generated for it. Given it is reopened, then that record is voided; when the corrected entry is approved again, then a new record is generated at the hourly wage rate in force at that time (FR-EIMS-013). Given a hand-over was missed, then the nightly reconciliation creates the record. |
| Attendance–leave check cannot run on submit | FR-AMS-036, VR-AMS-04, INT-06 | Given LMS cannot be reached, when EMP0007 submits a Draft entry, then the submission is refused with a retry message and the entry stays Draft; nothing is sent for approval. |

## 9. Data requirements

"Mandatory" means required to submit (VR-AMS-07). Attendance data is not classed as sensitive (D-71 lists the sensitive employee attributes); it is still shown only within the role's data scope (anchor §4.3).

### 9.1 Attendance

| Attribute | Description | Type / format | Mandatory | Validation (VR id) | Set by | Sensitive (Y / N) |
| --- | --- | --- | --- | --- | --- | --- |
| Attendance Id | Unique identifier | System key | Y | – | System | N |
| Employee Id | Owner of the entry | Employee Id | Y | VR-AMS-05 | System (signed-in employee) | N |
| Date | Work date | Date, IST | Y | VR-AMS-01, 03, 04 | Employee | N |
| From Time | Start of work | Time HH:MM, 15-minute steps | Y | VR-AMS-02, 06 | Employee | N |
| To Time | End of work | Time HH:MM, 15-minute steps | Y | VR-AMS-02, 06 | Employee | N |
| Hours worked | To time – from time; shown on screens and handed to SMS | Decimal, 2 places | – (derived) | BR-AMS-01 | System | N |
| Status | Attendance status (§6.1) | Draft, Submitted, Approved, Rejected | Y | – | System on action | N |
| Submitted Date | When the entry was last submitted (shown in team review) | Date and time, IST | – | – | System | N |
| Approver Id, Approved Date, Remarks | Workflow fields; remarks hold the rejection or reopen reason | Employee Id; date and time; text ≤ 500 | – | BR-CMN-03 | System / approver (BR-CMN-02) | N |
| Is Active | Soft-delete flag; false when discarded | Yes / No | Y | BR-AMS-04 | System; employee on discard | N |
| Created By, Created Date, Updated By, Updated Date | Audit fields | User id; date and time, IST | Y | – | System (BR-CMN-07) | N |

Retention: kept for the life of the system; never physically deleted (BR-CMN-06, NFR-10); statutory period for payroll records to be confirmed (OI-13).

## 10. Notifications and alerts

All notifications are in-app (anchor C-05): dashboard, approvals inbox and screen banners.

| Id | Event / trigger | Recipient(s) | Channel (in-app / email) | Timing | Message summary |
| --- | --- | --- | --- | --- | --- |
| NOT-AMS-01 | Weekday without attendance or leave (FR-CMN-004) | Employee | In-app: dashboard "Things to do", "Missing" in the calendar | Each time the dashboard or calendar opens | "Attendance missing for <n> day(s)" with Enter |
| NOT-AMS-02 | Attendance submitted | Approver (manager; Admin for the top-level employee) | In-app: approvals inbox, Approvals count, dashboard approval card | Immediately | New "Attendance" item with employee, date, times, hours and "Over 12 h" flag where relevant |
| NOT-AMS-03 | Attendance rejected | Employee | In-app: dashboard "Things to do"; red banner on the entry | Immediately | "Attendance for <date> returned – please correct" with the approver's remarks |
| NOT-AMS-04 | Attendance reopened after a salary dispute | Employee | In-app: dashboard "Things to do"; red banner on the entry | Immediately | "Attendance for <date> reopened – salary record voided" with the approver's remarks |
| NOT-AMS-05 | Attendance approved | Employee | In-app: calendar status and approved-hours tile | Immediately | Status Approved; salary record to review follows from SMS |
| NOT-AMS-06 | Draft or Rejected entry on a date now covered by leave | Employee | In-app: flag in calendar and list (FR-AMS-007) | When the calendar opens | "Leave on this day – discard" |

## 11. Scheduled jobs and integrations

AMS has no scheduled jobs of its own. It takes part in these anchor integrations (anchor §7):

| Id | Name | Type (event / API / scheduled) | Trigger / schedule | Source → target | Business outcome |
| --- | --- | --- | --- | --- | --- |
| INT-01 | Attendance approved | Event | Approval | AMS → SMS | Salary record generated (FR-AMS-030) |
| INT-02 | Attendance reopened | Event | Reopen | AMS → SMS | Salary record voided (FR-AMS-031) |
| JOB-CMN-01 | Nightly salary reconciliation | Scheduled | Daily 01:00 IST | AMS → SMS | Missed salary records created (FR-AMS-032) |
| INT-03, INT-04 | Employee details and approver | API | Entry, submit, approval views | EIMS → AMS | Approved profile, joining date, approver (VR-AMS-03, VR-AMS-05) |
| INT-06 | Attendance and leave date check | API | Entry, submit; leave request | AMS ↔ LMS | No date with both (VR-AMS-04, BR-CMN-10) |
| INT-07 | Dashboard and approvals inbox | API | Dashboard or inbox opened | AMS → Shell | Items in §12 and NOT-AMS-01 to 06 |
| INT-09 | Records before a new joining date | API | Admin changes date of joining | AMS → EIMS | Active attendance (other than discarded entries) before the new date is reported; the change is refused while any exists (FR-AMS-033) |
| INT-10 | Salary status for attendance | API | History and inbox views | SMS → AMS | "Salary disputed" and Reopen offered (FR-AMS-024) |
| INT-11 | Waiting decisions of inactive direct reports | API | Admin deactivates a manager who has inactive direct reports, or changes such a manager's role to Employee | EIMS → AMS | Waiting Submitted attendance of the inactive reports is reported; the deactivation or role change is refused while any waits (FR-AMS-034) |

## 12. Reporting and dashboard

| Id | Report / widget | Audience | Content | Filters |
| --- | --- | --- | --- | --- |
| RPT-AMS-01 | Hours this month tile (dashboard) | Employee, Manager | Approved hours in the current month (FR-CMN-002) | – |
| RPT-AMS-02 | "Things to do" items (dashboard) | Employee, Manager | Rejected or reopened entries to fix; missing weekdays | – |
| RPT-AMS-03 | Waiting for your approval – Attendance | Manager, Admin | Count of submitted entries to decide | – |
| RPT-AMS-04 | My attendance tiles | Employee, Manager | Approved hours and days, waiting for approval, needs your action, missing weekdays (FR-AMS-002) | Month |
| RPT-AMS-05 | Team attendance history | Manager, Admin | Decisions, remarks, status, "Salary disputed" (FR-AMS-020, 024) | Team member, date range |

## 13. Module non-functional requirements and volumetrics

System-wide NFRs (anchor §8) apply; AMS has no module-specific additions. The hand-over to SMS is covered by NFR-01 (salary record within 1 minute) and NFR-06 (exactly one non-voided salary record per approved attendance).

**Applicable system NFRs**

| Module behaviour | Anchor NFR | Measure |
| --- | --- | --- |
| My attendance calendar and list, attendance entry and team review load (SCR-AMS-01 to 03) | NFR-01 | Page load p95 ≤ 2 s and service response p95 ≤ 500 ms at 25 concurrent users |
| Save, submit, approve, reject and reopen (FR-AMS-011, 012, 022, 023, 025) | NFR-01 | Page load p95 ≤ 2 s and service response p95 ≤ 500 ms at 25 concurrent users |
| Hand-over of approved attendance to SMS (FR-AMS-030) | NFR-01, NFR-06 | salary record generated within 1 minute of attendance approval; 0 mismatches after nightly reconciliation (KPI-04) |
| Nightly reconciliation of approved attendance (FR-AMS-032) | NFR-01 | reconciliation run < 5 minutes (D-59) |
| Availability; attendance still shown when leave data is unavailable (FR-AMS-008) | NFR-02 | 99 % in Production, 08:00–20:00 IST, Monday to Sunday; daily backup; RPO 24 h; RTO 8 h (D-59) |
| Access only to own attendance, direct reports' or the top-level employee's (FR-AMS-026) | NFR-03 | 0 access-control defects in security testing |
| Status shown without colour alone; keyboard operable calendar and lists | NFR-04 | Latest Chrome and Edge; designed for 1366 px wide screens; WCAG 2.1 AA, text contrast at least 4.5:1 (D-08, D-24, D-59, UX summaries §8) |
| Audit of entries, decisions, reopen remarks | NFR-05 | 100 % of records with complete audit fields (KPI-03) |
| Activity log of attendance operations and hand-over events | NFR-09 | 100 % of service operations, jobs and events logged with a flow reference; 0 unmasked sensitive values in log review; kept 90 days in Production (D-98, D-101) |
| Retention of attendance records | NFR-10 | 100 % of business records and audit entries retrievable for the life of the system (D-222) |

| Volume type | Year 1 | Growth % per year | Peak |
| --- | --- | --- | --- |
| Attendance entries | About 26,400 (100 employees × 22 working days × 12) | 0 % (20 % headroom) | Daily 17:00–19:00 IST (entry); month-end catch-up – planning assumption: up to 3 × the average daily submissions and approvals in the last two working days of the month (D-224) |
| Approval decisions | About 26,400 | 0 % | Daily 09:00–10:00 IST; month-end – planning assumption: up to 3 × the average daily approvals in the last two working days of the month (D-224) |
| Reopens after salary dispute | About 250 (about 1 % of approved attendance) – planning assumption | – | – |

## 14. Assumptions, constraints and dependencies

| Type | Id | Statement |
| --- | --- | --- |
| Assumption | A-AMS-01 | Employees enter their own times; the approver checks them from their own knowledge of the work, as there is no clock-in data in the POC. |
| Constraint | C-AMS-01 | One continuous period per day, without breaks or shifts, within the same day (D-03). |
| Constraint | C-AMS-02 | Times are IST and in 15-minute steps (D-08, D-31). |
| Dependency | DEP-AMS-01 | EIMS provides the approved profile, joining date and approver (anchor DEP-03, INT-03, INT-04). |
| Dependency | DEP-AMS-02 | LMS provides leave dates (INT-06). AMS may be built before LMS; until LMS exists there is no leave, so the check passes and is completed when LMS is delivered. |
| Dependency | DEP-AMS-03 | SMS provides the salary status for reopen (INT-10) and consumes the hand-over events (INT-01, INT-02). |
| Dependency | DEP-AMS-04 | Open items OI-02, OI-03 and OI-04 (anchor §12) were decided before approval (D-104, anchor DEP-06). |

## 15. Traceability matrix

| Journey id | Screen id | Req id | Rule ids | Test ref (later) |
| --- | --- | --- | --- | --- |
| UJ-AMS-01 | SCR-AMS-01, SCR-AMS-02 | FR-AMS-001, 002, 003, 004, 005, 006, 008, 010, 011, 012, 013, 014, 015, 016, 017, 036 | VR-AMS-01, 02, 03, 04, 05, 06, 07; BR-AMS-01, 02, 03, 04, 05, 06; BR-CMN-09, 10 | |
| UJ-AMS-02 | SCR-AMS-01, SCR-AMS-02 | FR-AMS-007, 012, 016, 017, 036 | VR-AMS-02, 04, 06, 07; BR-AMS-01, 03, 04, 05; BR-CMN-04, 10 | |
| UJ-AMS-03 | SCR-SH-04, SCR-AMS-03 | FR-AMS-020, 021, 022, 023, 026, 027, 030 | BR-AMS-01, 03; BR-CMN-01, 03, 06, 08, 12, 17 | |
| UJ-AMS-04 | SCR-SMS-02, SCR-SH-04, SCR-AMS-03 | FR-AMS-024, 025, 031 | BR-CMN-03, 08, 15 | |
| UJ-SYS-01 | – | FR-AMS-030 | BR-AMS-01; BR-CMN-17; NFR-01, NFR-06 | |
| UJ-SYS-02 | – | FR-AMS-032 | NFR-01, NFR-06 | |
| UJ-SYS-03 | – | FR-AMS-031 | BR-CMN-15 | |
| UJ-EIMS-06 | SCR-EIMS-02 | FR-AMS-033, 034, 035 | BR-EIMS-05, 06; BR-CMN-01, 14 | |
| UJ-EIMS-07 | SCR-EIMS-02 | FR-AMS-034 | BR-CMN-06, 14 | |
| UJ-SH-03, UJ-SH-04 | SCR-SH-03, SCR-SH-04 | NOT-AMS-01 to 06 (§10); RPT-AMS-01 to 05 (§12) | – | |

## 16. Open items

Cross-module open items that affect AMS are in the anchor §12: OI-01 (Admin opens SCR-AMS-03 for the top-level employee; closed, D-105), OI-02 (pending items of a deactivated employee), OI-03 (whether today counts as a missing day) and OI-04 (pending items on a manager change) – all three closed (D-104) – and OI-08 (AMS UX updates; closed, D-105). Open item OI-13 (statutory retention period for payroll records and their audit entries, NFR-10) also affects AMS: it is open, owned by the Finance Manager and due before live use (Phase 2) (D-222, D-223); the retention statements in §9 depend on it. AMS has no module-only open items.

| Id | Question | Owner | Due | Status / decision |
| --- | --- | --- | --- | --- |
| – | None | – | – | – |

## 17. Appendix

### 17.1 Future scope (not in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Working time | Anchor §13.1 | Shifts, breaks, overnight work |
| Capture | Anchor §13.1 | Clock-in or biometric integration |
| Entry | §3.2 | Entering several days at once |
