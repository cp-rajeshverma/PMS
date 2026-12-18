---
smd:
  code: PMS-BRD-M3-LMS
  type: BRD
  stage: 2
  step: null
  module: LMS
  author: Rajesh Verma
  reviewers: [Product owner, Business analyst, Module SME]
  version: 1.0
  status: Draft
  planned: null
  completed: null
  depends_on: []
  origin: sia
  run: RUN-001
---

<!-- sia-chunk A rev 0.8 -->
# Payroll Management System – BRD-M3: Leave Management System (LMS)

Document ID: PMS-BRD-M3-LMS-v1.0
Module: Leave Management System (LMS)
Project: Payroll Management System (PMS) – Pilot / Phase 1
Author: Rajesh Verma
Date: December 2026

> Template guidance
> - One document per functional module. Glossary, role catalogue, cross-module rules (BR-CMN), end-to-end process and system-wide NFRs are in the anchor PMS-BRD; reference them, do not repeat.
> - Supporting functions (users, login, notifications engine, audit, master data, documents) are in PMS-BRD-M-SUP.
> - HLD documents refer to this document's §4.2 (access), §6 (status lifecycle), §7–§8 (requirements and rules), §9 (data), §10 (notifications) and §13 (NFRs).

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.8 | 18-Dec-2026 | Rajesh Verma | Draft from UX v0.3 |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Product owner | Rajesh Verma | | |
| Business analyst | | | |
| Module business owner / SME | | | |

## 2. Introduction

### 2.1 Purpose

This module BRD defines the business requirements, access rules, user journeys, and status lifecycle for the Leave Management System (LMS) module of the Payroll Management System (PMS). It covers employee leave requests, cancellations, and resubmissions; manager and HR Admin approvals, rejections, and decision history; and dashboard leave widgets.

### 2.2 Reference documents

| # | Document | Version | Use |
| --- | --- | --- | --- |
| 1 | PMS-BRD (anchor) | (not available) | Glossary, roles, end-to-end process, cross-module rules, system-wide NFRs |
| 2 | UX Journey Index and UX Summaries for LMS | v0.3 | Journeys, screens, fields, actions |
| 3 | Decision log | D-01 to D-nn | Approved decisions |

## 3. Module overview and scope

### 3.1 Overview

The Leave Management System (LMS) module allows employees to submit Casual, Sick, or Earned leave requests (full calendar days), view their leave summary and history, cancel waiting requests, and edit and resubmit rejected requests. Managers (and HR Admin for the top-level employee with no manager) review waiting requests alongside overlapping team absences, approve one or multiple requests together, reject single requests with remarks, and review decision history. Dashboard widgets surface monthly approved days, waiting requests, to-do lists, and pending approval counts.

### 3.2 Scope

| In scope (POC) | Phase 2 / Future | Out of scope (reason) |
| --- | --- | --- |
| Employee leave summary, history, and filtering (NT-0014–NT-0019, NT-0022, NT-0026) | | Leave balance tracking / entitlement checks (explicitly excluded by NT-0019) |
| Apply for Casual, Sick, or Earned leave with overlap checks (NT-0003–NT-0013, NT-0048) | | Draft leave requests and employee reason field (excluded by NT-0011) |
| Cancel waiting leave requests (NT-0020, NT-0021, NT-0024–NT-0026) | | Passing leave data to salary / wages (approved leave has no effect on wages; NT-0044) |
| Edit and resubmit rejected leave requests (NT-0023) | | |
| Manager / HR Admin review, group approval, single rejection with remarks, and team overlap view (NT-0027–NT-0032, NT-0035–NT-0037, NT-0043, NT-0046) | | |
| Manager leave decision history and filtering (NT-0033, NT-0034) | | |
| In-app notifications for leave events (NT-0038, NT-0039) | | |
| Dashboard leave widgets (NT-0040–NT-0042) | | |

### 3.3 Hand-overs with other modules

| Direction (in / out) | Other module | What is handed over | When | Anchor rule / process ref |
| --- | --- | --- | --- | --- |
| In | EIMS | Employee profile approval status, date of joining, active/inactive status, and manager assignment | On leave submission, deactivation, or manager change | NT-0007, NT-0013, NT-0028, NT-0043, NT-0046 |
| In | AMS | Submitted or approved attendance dates for overlap validation | When an employee submits or resubmits leave | NT-0009, NT-0010, NT-0048 |
| Out | SUP (Notifications) | In-app notification triggers for leave submit, resubmit, cancel, approve, and reject | On leave status change | NT-0038, NT-0039 |

## 4. Users and access

### 4.1 Users of this module

| Role id (anchor §4.2) | What they do in this module |
| --- | --- |
| PER-01 (Employee) | Views own leave summary and history, applies for leave, cancels waiting requests, edits and resubmits rejected requests, and views dashboard leave widgets |
| PER-02 (Manager) | Reviews waiting leave requests for direct reports (never own), approves one or multiple requests, rejects single requests with remarks, views decision history, and views dashboard widgets |
| PER-03 (HR Admin) | Decides leave requests for the top-level employee who has no manager, manages employee deactivation/manager reassignment impacts on waiting leave, and views pending approval count on dashboard |

### 4.2 Role × screen access matrix

R = read, R/W = read and write, A = approve, — = no access.

| Screen id | Screen | PER-01 (Employee) | PER-02 (Manager) | PER-03 (HR Admin) | Data scope |
| --- | --- | --- | --- | --- | --- |
| SCR-LMS-01 | My Leave | R/W | — | — | Own leave requests only |
| SCR-LMS-02 | Apply / Resubmit Leave | R/W | — | — | Own leave requests only |
| SCR-LMS-03 | Team Leave Approvals | — | A | A | Manager: direct reports only (never self); HR Admin: top-level employee with no manager |
| SCR-LMS-04 | Leave Decision History | — | R | — | Manager: direct reports only (including inactive marked as inactive) |
| SCR-LMS-05 | Leave Dashboard Widgets | R | R | R | Employee/Manager: own metrics & to-dos; Manager/HR Admin: waiting approval count |

## 5. User journeys and screens

| Journey id | Journey | Actor | Screens | Requirement ids |
| --- | --- | --- | --- | --- |
| UJ-LMS-01 | View leave summary and request history | Employee (PER-01) | SCR-LMS-01 | NT-0014, NT-0015, NT-0016, NT-0017, NT-0018, NT-0019, NT-0022, NT-0026, NT-0050, NT-0051, NT-0052 |
| UJ-LMS-02 | Apply for leave | Employee (PER-01) | SCR-LMS-01 → SCR-LMS-02 | NT-0003, NT-0004, NT-0005, NT-0006, NT-0007, NT-0008, NT-0009, NT-0010, NT-0011, NT-0012, NT-0013, NT-0038, NT-0048, NT-0050, NT-0051, NT-0052 |
| UJ-LMS-03 | Cancel a waiting leave request | Employee (PER-01) | SCR-LMS-01 | NT-0020, NT-0021, NT-0024, NT-0025, NT-0026, NT-0038 |
| UJ-LMS-04 | Edit and resubmit a rejected leave request | Employee (PER-01) | SCR-LMS-01 → SCR-LMS-02 | NT-0003, NT-0004, NT-0005, NT-0006, NT-0007, NT-0008, NT-0009, NT-0010, NT-0012, NT-0022, NT-0023, NT-0038, NT-0048 |
| UJ-LMS-05 | Review and decide team leave requests | Manager (PER-02) | SCR-LMS-03 | NT-0027, NT-0028, NT-0029, NT-0030, NT-0031, NT-0035, NT-0036, NT-0037, NT-0039, NT-0043, NT-0046, NT-0050, NT-0051, NT-0052 |
| UJ-LMS-06 | View leave decision history | Manager (PER-02) | SCR-LMS-04 | NT-0031, NT-0033, NT-0034, NT-0050, NT-0051, NT-0052 |
| UJ-LMS-07 | Decide top-level employee leave requests | HR Admin (PER-03) | SCR-LMS-03 | NT-0032, NT-0039, NT-0042, NT-0044 |
| UJ-LMS-08 | View leave summary and to-dos on dashboard | Employee (PER-01) | SCR-LMS-05 | NT-0040, NT-0041, NT-0042, NT-0050, NT-0051, NT-0052 |

## 6. Status lifecycle

### 6.1 Leave request lifecycle

New → Waiting
Waiting → Approved (locked / final)
Waiting → Rejected → Waiting (resubmitted)
Waiting → Cancelled (final / dimmed)

| Status code | Status | Business meaning | Set by |
| --- | --- | --- | --- |
| WAITING | Waiting | Leave request has been submitted directly to the approver and awaits a decision (no draft state) | Employee (PER-01) on Submit / Resubmit |
| APPROVED | Approved | Leave request has been approved and is locked; cannot be changed or cancelled | Manager (PER-02) or HR Admin (PER-03) |
| REJECTED | Rejected | Leave request has been rejected with remarks; can be edited and resubmitted, cannot be cancelled | Manager (PER-02) or HR Admin (PER-03) |
| CANCELLED | Cancelled | Waiting leave request was cancelled by the employee; permanent and displayed dimmed | Employee (PER-01) |

| From | To | Action | Actor | Condition / rule |
| --- | --- | --- | --- | --- |
| New | Waiting | Submit | Employee (PER-01) | Profile approved, start date on/after joining date, no overlap with waiting/approved leave or submitted/approved attendance, attendance check succeeds (NT-0007–NT-0011, NT-0013, NT-0048) |
| Waiting | Approved | Approve (single or group) | Manager (PER-02) / HR Admin (PER-03) | Request still Waiting; approver is direct manager or Admin for top-level employee; becomes locked (NT-0025, NT-0029, NT-0031, NT-0032, NT-0035, NT-0036) |
| Waiting | Rejected | Reject (single) | Manager (PER-02) / HR Admin (PER-03) | Remarks required (up to 500 characters); approver is direct manager or Admin for top-level employee (NT-0030–NT-0032, NT-0035) |
| Waiting | Cancelled | Cancel | Employee (PER-01) | Confirmation required stating action cannot be undone; blocked if manager already decided (NT-0020, NT-0021) |
| Rejected | Waiting | Edit & resubmit | Employee (PER-01) | Preserves original request date, records new submission date; passes same validation and attendance overlap checks (NT-0023, NT-0048) |
<!-- /sia-chunk A -->

<!-- sia-chunk B rev 0.5 -->
## 7. Functional requirements

### 7.1 SCR-LMS-01 – My Leave

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-LMS-001 | An Employee (PER-01) can view a list of all their leave requests sorted newest first, showing dates, leave type, number of days, request date, status, and manager's remarks (NT-0014). | Must | POC | SCR-LMS-01 | Given an Employee opens SCR-LMS-01, When the page loads, Then all of their leave requests are listed newest first with dates, type, number of days, request date, status, and manager's remarks. |
| FR-LMS-002 | An Employee (PER-01) can filter their leave request list by status and by leave type (NT-0015). | Must | POC | SCR-LMS-01 | Given an Employee is on SCR-LMS-01, When they select a status or leave type filter, Then only matching leave requests are displayed. |
| FR-LMS-003 | Cancelled leave requests must be displayed in a dimmed visual style in the employee's list (NT-0016). | Must | POC | SCR-LMS-01 | Given an Employee has a cancelled leave request, When they view SCR-LMS-01, Then the cancelled request row is shown dimmed. |
| FR-LMS-004 | An Employee (PER-01) can view a summary at the top of SCR-LMS-01 showing approved days per leave type for the current year, with each day counted in the year in which it falls (NT-0017). | Could | POC | SCR-LMS-01 | Given an Employee has approved leave, When they open SCR-LMS-01, Then the top summary displays approved days per leave type for the current year, counting each day in the year it falls. |
| FR-LMS-005 | An Employee (PER-01) can view the count of their waiting leave requests and the name of the approver at the top of SCR-LMS-01 (NT-0018). | Must | POC | SCR-LMS-01 | Given an Employee has waiting leave requests, When they open SCR-LMS-01, Then the count of waiting requests and the approver's name are shown at the top. |
| FR-LMS-006 | The system must display a note on SCR-LMS-01 stating that leave balances are not tracked and days are calendar days (NT-0019). | Must | POC | SCR-LMS-01 | Given an Employee opens SCR-LMS-01, When the page loads, Then a note is visible stating leave balances are not tracked and days are calendar days. |
| FR-LMS-007 | An Employee (PER-01) can cancel a waiting leave request after confirming a prompt explaining the action cannot be undone, and the manager receives an in-app notification (NT-0020, NT-0038). | Must | POC | SCR-LMS-01 | Given an Employee has a waiting leave request, When they select Cancel and confirm the prompt, Then the status changes from Waiting to Cancelled, the message "Your leave request has been cancelled. This action cannot be undone." is shown, and the manager is notified in-app. |
| FR-LMS-008 | The system must prevent an Employee from cancelling a leave request once a manager has decided it, and ask the Employee to refresh if the decision happened just before cancellation (NT-0021). | Must | POC | SCR-LMS-01 | Given a Manager decides a leave request moments before the Employee cancels it, When the Employee confirms cancellation, Then cancellation is blocked and the Employee is asked to refresh. |
| FR-LMS-009 | An Employee (PER-01) can view who rejected a leave request, when it was rejected, and the rejection remarks on SCR-LMS-01 (NT-0022). | Must | POC | SCR-LMS-01 | Given an Employee has a rejected leave request, When they view it on SCR-LMS-01, Then the decider's name, rejection date, and remarks are displayed. |
| FR-LMS-010 | The system must prevent an Employee from cancelling a rejected leave request (NT-0024). | Must | POC | SCR-LMS-01 | Given a leave request has status Rejected, When the Employee views SCR-LMS-01, Then no Cancel action is available for that request. |
| FR-LMS-011 | The system must lock approved leave requests so they cannot be changed or cancelled (NT-0025). | Must | POC | SCR-LMS-01 | Given a leave request has status Approved, When the Employee views SCR-LMS-01, Then no Edit or Cancel action is available for that request. |
| FR-LMS-012 | The system must retain rejected and cancelled leave requests permanently in the employee's list without deleting them (NT-0026). | Must | POC | SCR-LMS-01 | Given a leave request is Rejected or Cancelled, When the Employee views SCR-LMS-01, Then the request remains in the list permanently. |

**User stories**

| Id | As a | I want to | So that |
| --- | --- | --- | --- |
| US-LMS-001 | Employee (PER-01) | view my leave summary, waiting request count, approver name, and filterable request history | I can track my leave without manual registers (NT-0014–NT-0019, NT-0022, NT-0026). |
| US-LMS-002 | Employee (PER-01) | cancel a waiting leave request after confirming it cannot be undone | I can withdraw leave I no longer need (NT-0020, NT-0021, NT-0024, NT-0025). |

### 7.2 SCR-LMS-02 – Apply / Resubmit Leave

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-LMS-013 | An Employee (PER-01) can request Casual, Sick, or Earned leave by selecting the leave type, first day, and last day (NT-0003). | Must | POC | SCR-LMS-02 | Given an Employee opens SCR-LMS-02, When they choose Casual, Sick, or Earned leave and enter first and last days, Then the form accepts the selection. |
| FR-LMS-014 | The system must count leave in full calendar days only, including weekends and both first and last day, and display the live total while the Employee enters dates (NT-0004, NT-0005). | Must | POC | SCR-LMS-02 | Given an Employee enters a first day and last day, When dates change, Then the calculated total in full calendar days (including weekends and both endpoints) updates live. |
| FR-LMS-015 | An Employee can request leave for past dates or any future date with no duration limit, provided the start date is not before their date of joining (NT-0006, NT-0007). | Must | POC | SCR-LMS-02 | Given an Employee enters a start date before their date of joining, When they submit, Then the system rejects the request; past or future dates on or after joining date are accepted. |
| FR-LMS-016 | The system must prevent submitting leave dates that overlap existing waiting/approved leave or submitted/approved attendance, and display the specific conflicting dates (NT-0008, NT-0009, NT-0010). | Must | POC | SCR-LMS-02 | Given entered dates clash with existing waiting/approved leave or submitted/approved attendance, When the Employee submits, Then submission is blocked and the message lists the specific clashing dates. |
| FR-LMS-017 | An Employee can submit a leave request directly to their manager with no draft state and no reason field, and receives a confirmation naming the approver (NT-0011, NT-0012, NT-0038). | Must | POC | SCR-LMS-02 | Given a valid leave request is entered, When the Employee clicks Submit, Then the request moves directly to Waiting, the confirmation "Your leave request has been submitted to [Approver Name]." is shown, and an in-app notification is sent to the manager. |
| FR-LMS-018 | The system must prevent an Employee from requesting leave until their employee profile is approved, and display a message explaining why (NT-0013). | Must | POC | SCR-LMS-02 | Given an Employee's profile is not yet approved, When they attempt to request leave, Then submission is blocked with a message explaining why. |
| FR-LMS-019 | An Employee can edit the leave type or dates of a rejected request and resubmit it at any time, preserving the original request date and recording the new submission date (NT-0023, NT-0038). | Must | POC | SCR-LMS-02 | Given an Employee opens a rejected request from SCR-LMS-01, When they update the type or dates and resubmit, Then the request returns to Waiting, the original request date is preserved, the new submission date is recorded, and the manager is notified in-app. |
| FR-LMS-020 | If the attendance overlap check cannot be completed, the system must block submission, display a try-again-later message, retain entered dates, and leave any rejected request rejected (NT-0048). | Must | POC | SCR-LMS-02 | Given the attendance overlap check fails during submit or resubmit, When the Employee clicks Submit, Then the request is not submitted, a try-again-later message is shown, entered dates remain, and any rejected request stays Rejected. |

**User stories**

| Id | As a | I want to | So that |
| --- | --- | --- | --- |
| US-LMS-003 | Employee (PER-01) | submit a Casual, Sick, or Earned leave request directly to my manager | I can request time off quickly with clear overlap checks (NT-0003–NT-0013, NT-0048). |
| US-LMS-004 | Employee (PER-01) | edit and resubmit a rejected leave request at any time | I can fix the dates or type without losing the original request record (NT-0023). |

### 7.3 SCR-LMS-03 – Team Leave Approvals

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-LMS-021 | A Manager (PER-02) can view waiting leave requests from their direct reports (never their own) showing employee, leave type, dates, number of days, and submission date (NT-0027, NT-0031). | Must | POC | SCR-LMS-03 | Given a Manager opens SCR-LMS-03, When waiting requests exist for direct reports, Then each row displays employee, leave type, dates, number of days, and submission date. |
| FR-LMS-022 | For each waiting leave request, a Manager can see which other active team members are away on overlapping dates, excluding inactive employees (NT-0028). | Must | POC | SCR-LMS-03 | Given a Manager views a waiting leave request on SCR-LMS-03, When active team members have overlapping leave, Then their names are listed and inactive employees are excluded. |
| FR-LMS-023 | A Manager (or HR Admin for the top-level employee) can approve one or multiple selected leave requests together, locking each approved request and sending in-app notifications to the employees (NT-0029, NT-0032, NT-0039). | Must | POC | SCR-LMS-03 | Given one or more waiting requests are selected, When the approver clicks Approve selected, Then each valid request becomes Approved and locked, "Selected leave request(s) approved." is shown, and employees are notified in-app. |
| FR-LMS-024 | A Manager (or HR Admin for the top-level employee) can reject a leave request one at a time and must provide remarks of up to 500 characters, sending an in-app notification with remarks to the employee (NT-0030, NT-0032, NT-0039). | Must | POC | SCR-LMS-03 | Given an approver selects Reject on a single waiting request and enters remarks (up to 500 chars), When submitted, Then the request moves to Rejected, "Leave request rejected." is shown, and the employee receives an in-app notification with the remarks. |
| FR-LMS-025 | If an employee cancels a request while the approval page is open, the system must remove it and show a clear message when the manager acts on it (NT-0035). | Must | POC | SCR-LMS-03 | Given a request is cancelled while SCR-LMS-03 is open, When the manager attempts to approve or reject it, Then the request is removed from the list and a clear message is displayed. |
| FR-LMS-026 | During a group approval, valid requests must succeed while failed requests stay selected with their individual error messages (NT-0036). | Must | POC | SCR-LMS-03 | Given multiple requests are selected for approval and one fails, When Approve selected is clicked, Then valid requests become Approved and the failed request stays selected with its error message. |
| FR-LMS-027 | When no waiting leave requests exist for the approver, the system must display a message stating all requests have been decided (NT-0037). | Must | POC | SCR-LMS-03 | Given there are no waiting requests for the approver, When SCR-LMS-03 loads, Then a message states all requests have been decided. |
| FR-LMS-028 | Waiting leave requests of a deactivated employee must remain with the approver so they can still be approved or rejected (NT-0043). | Must | POC | SCR-LMS-03 | Given an employee is deactivated with waiting leave, When the approver opens SCR-LMS-03, Then those waiting requests remain available to approve or reject. |
| FR-LMS-029 | When the Admin changes an employee's manager, waiting leave requests must move to the new manager and the former manager can no longer decide them (NT-0046). | Must | POC | SCR-LMS-03 | Given an employee's manager is changed in EIMS, When the former and new managers open SCR-LMS-03, Then the waiting request appears only to the new manager. |

**User stories**

| Id | As a | I want to | So that |
| --- | --- | --- | --- |
| US-LMS-005 | Manager (PER-02) | review waiting requests with overlapping team absences, approve one or several together, or reject one with remarks | I can manage team cover and decide requests quickly (NT-0027–NT-0031, NT-0035–NT-0037, NT-0043). |
| US-LMS-006 | HR Admin (PER-03) | decide leave requests for the top-level employee who has no manager | every employee has a valid approver (NT-0032). |

### 7.4 SCR-LMS-04 – Leave Decision History

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-LMS-030 | A Manager (PER-02) can view a history of decided leave requests for their direct reports showing the decision, decider, decision date, and remarks, including inactive team members marked as inactive (NT-0031, NT-0033). | Must | POC | SCR-LMS-04 | Given a Manager opens SCR-LMS-04, When decided requests exist for direct reports, Then decision, decider, decision date, and remarks are shown, and inactive team members are marked as inactive. |
| FR-LMS-031 | A Manager (PER-02) can filter the leave decision history by team member, leave type, and date range (NT-0034). | Must | POC | SCR-LMS-04 | Given a Manager is on SCR-LMS-04, When they apply team member, leave type, or date range filters, Then the history list updates accordingly. |

**User stories**

| Id | As a | I want to | So that |
| --- | --- | --- | --- |
| US-LMS-007 | Manager (PER-02) | view and filter my team's past leave decisions, including inactive employees | I have a complete record of team leave decisions (NT-0033, NT-0034). |

### 7.5 SCR-LMS-05 – Leave Dashboard Widgets

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-LMS-032 | An Employee (PER-01) can view their waiting leave requests with the approver's name on the dashboard (NT-0040). | Must | POC | SCR-LMS-05 | Given an Employee has waiting leave requests, When they open the dashboard, Then the waiting requests and approver's name are displayed. |
| FR-LMS-033 | Employees (PER-01) and Managers (PER-02) can view the count of leave days approved this month and a to-do list (such as rejected requests to fix and waiting requests) on the dashboard (NT-0041). | Must | POC | SCR-LMS-05 | Given an Employee or Manager opens the dashboard, When SCR-LMS-05 loads, Then approved leave days this month and relevant to-do items are displayed. |
| FR-LMS-034 | Managers (PER-02) and the HR Admin (PER-03) can view the count of leave requests waiting for their approval on the dashboard (NT-0042). | Must | POC | SCR-LMS-05 | Given a Manager or HR Admin opens the dashboard, When SCR-LMS-05 loads, Then the count of pending leave requests awaiting their approval is shown. |

**User stories**

| Id | As a | I want to | So that |
| --- | --- | --- | --- |
| US-LMS-008 | Employee / Manager / HR Admin | see monthly approved leave days, waiting requests, to-dos, and pending approval counts on the dashboard | I can act on urgent leave items immediately (NT-0040–NT-0042). |
<!-- /sia-chunk B -->

<!-- sia-chunk C rev 0.6 -->
## 8. Business and validation rules

| Rule id | Rule | Type (business / validation) | Applies to (screen / function) | Source (decision / UX) |
| --- | --- | --- | --- | --- |
| BR-LMS-001 | Leave types are Casual, Sick, and Earned (NT-0003). | validation | SCR-LMS-02 | UX summary SCR-LMS-02 R1 |
| BR-LMS-002 | Leave is counted in full calendar days only, including weekends and both the first and last day (NT-0004). | business | SCR-LMS-02 | UX summary SCR-LMS-02 R2 |
| BR-LMS-003 | Past dates and any future date are allowed with no limit on request duration, but the start date cannot be before the employee's date of joining (NT-0006, NT-0007). | validation | SCR-LMS-02 | UX summary SCR-LMS-02 R3 |
| BR-LMS-004 | Leave dates cannot overlap existing waiting or approved leave, or submitted or approved attendance; clash messages must list the specific conflicting dates (NT-0008, NT-0009, NT-0010). | validation | SCR-LMS-02 | UX summary SCR-LMS-02 R4 |
| BR-LMS-005 | Employees cannot request leave until their employee profile is approved, and must be told why (NT-0013). | business | SCR-LMS-02 | UX summary SCR-LMS-02 R5 |
| BR-LMS-006 | If the attendance overlap check cannot be completed, block submission, show a try-again-later message, keep entered dates, and leave any rejected request rejected (NT-0048). | validation | SCR-LMS-02 | UX summary SCR-LMS-02 R6 |
| BR-LMS-007 | When resubmitting a rejected request, preserve the original request date and record the new submission date (NT-0023). | business | SCR-LMS-02 | UX summary SCR-LMS-02 R7 |
| BR-LMS-008 | Leave requests are sorted newest first and cancelled requests are displayed in a dimmed visual style (NT-0014, NT-0016). | business | SCR-LMS-01 | UX summary SCR-LMS-01 R1 |
| BR-LMS-009 | Display a note on the employee's leave page stating that leave balances are not tracked and days are calendar days (NT-0019). | business | SCR-LMS-01 | UX summary SCR-LMS-01 R2 |
| BR-LMS-010 | Approved days count in the calendar year in which each day falls (NT-0017). | business | SCR-LMS-01 | UX summary SCR-LMS-01 R3 |
| BR-LMS-011 | An employee cannot cancel a rejected or approved request; if a manager decided a waiting request moments before cancellation, ask the employee to refresh (NT-0021, NT-0024, NT-0025). | business | SCR-LMS-01 | UX summary SCR-LMS-01 R4 |
| BR-LMS-012 | Rejected and cancelled requests are retained permanently in the employee's list without deleting them (NT-0026). | business | SCR-LMS-01 | UX summary SCR-LMS-01 R5 |
| BR-LMS-013 | Managers can view and decide only their direct reports' leave and never their own; HR Admin decides for the top-level employee who has no manager (NT-0031, NT-0032). | business | SCR-LMS-03, SCR-LMS-04 | UX summary SCR-LMS-03 R1, SCR-LMS-04 R1 |
| BR-LMS-014 | Overlapping team members away exclude inactive employees (NT-0028). | business | SCR-LMS-03 | UX summary SCR-LMS-03 R2 |
| BR-LMS-015 | Waiting leave of a deactivated employee stays with the approver and can still be approved or rejected; approved leave of a deactivated employee remains unchanged with no effect on wages (NT-0043, NT-0044). | business | SCR-LMS-03 | UX summary SCR-LMS-03 R3 |
| BR-LMS-016 | If an employee cancels a request while the approval page is open, remove it and show a clear message when the manager acts on it (NT-0035). | business | SCR-LMS-03 | UX summary SCR-LMS-03 R4 |
| BR-LMS-017 | During group approval, valid requests succeed while failed requests stay selected with their individual error messages (NT-0036). | business | SCR-LMS-03 | UX summary SCR-LMS-03 R5 |
| BR-LMS-018 | A manager rejecting a single leave request must provide remarks of up to 500 characters (NT-0030). | validation | SCR-LMS-03 | UX summary SCR-LMS-03 |
| BR-LMS-019 | When no waiting requests exist for the approver, display a message stating all requests have been decided (NT-0037). | business | SCR-LMS-03 | UX summary SCR-LMS-03 R6 |
| BR-LMS-020 | When the Admin changes an employee's manager, waiting leave requests must move to the new manager and the former manager can no longer decide them (NT-0046). | business | SCR-LMS-03 | NT-0046 |
| BR-LMS-021 | Inactive team members still appear in leave decision history, marked as inactive (NT-0033). | business | SCR-LMS-04 | UX summary SCR-LMS-04 R2 |
| BR-LMS-022 | Status indicators on leave pages must not rely on colour alone (NT-0052). | business | SCR-LMS-01, SCR-LMS-02, SCR-LMS-03, SCR-LMS-04, SCR-LMS-05 | UX summaries R6 / R7 / R3 |

Cross-module rules that also apply: (anchor BRD not available – to be referenced once available)

## 9. Data requirements

### 9.1 LeaveRequest

| Attribute | Description | Type / format | Mandatory | Validation (VR id) | Set by | Sensitive (Y / N) |
| --- | --- | --- | --- | --- | --- | --- |
| id | Unique identifier for the leave request (NT-0029, NT-0036) | Identifier | Y | — | System | N |
| employeeName | Name of the employee requesting leave (NT-0027, NT-0033) | Text | Y | — | System (from EIMS) | N |
| approverName | Name of the assigned approver (manager or HR Admin) (NT-0012, NT-0018, NT-0040, NT-0046) | Text | Y | — | System (from EIMS) | N |
| type | Leave category: Casual, Sick, or Earned (NT-0003, NT-0014, NT-0015, NT-0027, NT-0034) | Enum (Casual, Sick, Earned) | Y | BR-LMS-001 | Employee (PER-01) | N |
| startDate | First day of leave (NT-0003, NT-0007) | Date | Y | BR-LMS-003, BR-LMS-004 | Employee (PER-01) | N |
| endDate | Last day of leave (NT-0003, NT-0004) | Date | Y | BR-LMS-003, BR-LMS-004 | Employee (PER-01) | N |
| dateRange | Formatted display range of startDate and endDate (NT-0014, NT-0027, NT-0034) | Date range | Y | BR-LMS-004 | System | N |
| days | Total full calendar days including weekends and endpoints (NT-0004, NT-0005, NT-0014, NT-0017, NT-0027, NT-0041) | Integer | Y | BR-LMS-002 | System (calculated) | N |
| requestDate | Original date the leave request was created (NT-0014, NT-0023) | Date | Y | BR-LMS-007 | System | N |
| submittedAt | Date of the latest submission or resubmission (NT-0023, NT-0027) | Date | Y | BR-LMS-007 | System | N |
| status | Current state: Waiting, Approved, Rejected, or Cancelled (NT-0014, NT-0015, NT-0020, NT-0025, NT-0026) | Enum (Waiting, Approved, Rejected, Cancelled) | Y | BR-LMS-011, BR-LMS-012 | System / Approver / Employee | N |
| managerRemarks | Remarks entered by the approver when rejecting a request (NT-0014, NT-0022, NT-0030, NT-0033) | Text (max 500 chars) | Conditional (on Reject) | BR-LMS-018 | Manager (PER-02) / HR Admin (PER-03) | N |
| decidedBy | Name of the manager or HR Admin who decided the request (NT-0022, NT-0033) | Text | Conditional (on decision) | BR-LMS-013 | System | N |
| decidedAt | Date and time when the request was approved or rejected (NT-0022, NT-0033) | Date / timestamp | Conditional (on decision) | — | System | N |
| overlappingTeam | List of other active team members away on overlapping dates (NT-0028) | List of Text | N | BR-LMS-014 | System | N |
<!-- /sia-chunk C -->

<!-- sia-chunk D rev 0.7 -->
## 10. Notifications and alerts

| Id | Event / trigger | Recipient(s) | Channel (in-app / email) | Timing | Message summary |
| --- | --- | --- | --- | --- | --- |
| NOT-LMS-01 | Employee submits a new leave request (NT-0038) | Manager (PER-02) / Approver | In-app only | Immediate on submission | A new leave request has been submitted and is waiting for your decision |
| NOT-LMS-02 | Employee edits and resubmits a rejected leave request (NT-0038) | Manager (PER-02) / Approver | In-app only | Immediate on resubmission | A rejected leave request has been updated and resubmitted for your decision |
| NOT-LMS-03 | Employee cancels a waiting leave request (NT-0038) | Manager (PER-02) / Approver | In-app only | Immediate on cancellation | A waiting leave request has been cancelled by the employee |
| NOT-LMS-04 | Manager or HR Admin approves a leave request (NT-0039) | Employee (PER-01) | In-app only | Immediate on approval | Your leave request has been approved |
| NOT-LMS-05 | Manager or HR Admin rejects a leave request (NT-0039) | Employee (PER-01) | In-app only | Immediate on rejection | Your leave request has been rejected, including the manager's remarks |

## 11. Scheduled jobs and integrations

| Id | Name | Type (event / API / scheduled) | Trigger / schedule | Source → target | Business outcome |
| --- | --- | --- | --- | --- | --- |
| JOB-LMS-01 | Attendance overlap check | API / event | On leave submit or resubmit (NT-0009, NT-0010, NT-0048) | LMS → AMS | Blocks leave submission if dates overlap submitted or approved attendance, or if the check cannot be completed |
| JOB-LMS-02 | Employee manager reassignment sync | Event | When Admin changes an employee's manager (NT-0046) | EIMS → LMS | Moves waiting leave requests to the new manager and revokes the former manager's ability to decide them |

## 12. Reporting and dashboard

| Id | Report / widget | Audience | Content | Filters |
| --- | --- | --- | --- | --- |
| WDG-LMS-01 | Yearly approved leave summary | Employee (PER-01) | Approved days per leave type for the current year, counted in the year in which each day falls (NT-0017) | — |
| WDG-LMS-02 | Waiting requests & approver summary | Employee (PER-01) | Count of waiting leave requests and the name of the approver (NT-0018, NT-0040) | — |
| WDG-LMS-03 | Leave days approved this month | Employee (PER-01), Manager (PER-02) | Count of leave days approved in the current month (NT-0041) | — |
| WDG-LMS-04 | Leave to-do list | Employee (PER-01), Manager (PER-02) | Actionable items such as rejected requests to fix and waiting requests (NT-0041) | — |
| WDG-LMS-05 | Pending leave approvals count | Manager (PER-02), HR Admin (PER-03) | Count of leave requests waiting for their approval (NT-0042) | — |
| RPT-LMS-01 | Leave Decision History | Manager (PER-02) | History of decided leave requests showing decision, decider, decision date, remarks, and inactive team members marked as inactive (NT-0033, NT-0034) | Team member, leave type, date range |

## 13. Module non-functional requirements and volumetrics

System-wide NFRs (anchor §8) apply; list only module-specific additions.

| NFR id | Category | Requirement | Measure / target |
| --- | --- | --- | --- |
| NFR-LMS-01 | Performance | The leave pages must respond quickly for about 25 concurrent users (NT-0050). | ~25 concurrent users (response time target to be confirmed – see OI-04) |
| NFR-LMS-02 | Availability | The leave pages must be available from 8 am to 8 pm every day (NT-0051). | 8 am to 8 pm daily |
| NFR-LMS-03 | Accessibility | The leave pages must not rely on colour alone to indicate status (NT-0052). | All status indicators include text or icon in addition to colour |

| Volume type | Year 1 | Growth % per year | Peak |
| --- | --- | --- | --- |
| Registered users (VOL-01) | 100 | 15% | |
| Concurrent users (VOL-02) | 50 | 15% | |
| Customer base served (VOL-03) | | 15% | |
| Products / services count (VOL-04) | | 15% | |
| Transactions per day (VOL-05) | 1000 | 15% | |
| Transactions per week (VOL-06) | 10000 | 15% | |
| Transactions per month (VOL-07) | 30000 | 15% | |

## 14. Assumptions, constraints and dependencies

| Type | Id | Statement |
| --- | --- | --- |
| Dependency | DEP-LMS-01 | Employee profile approval status, date of joining, active/inactive status, and manager assignment must be provided by EIMS (NT-0007, NT-0013, NT-0028, NT-0043, NT-0046). |
| Dependency | DEP-LMS-02 | Submitted and approved attendance records must be available from AMS for leave overlap checks (NT-0009, NT-0010, NT-0048). |
| Constraint | CON-LMS-01 | Approved leave earns no wage and nothing about leave is passed to salary (NT-0044). |
| Constraint | CON-LMS-02 | Leave notifications stay in-app only; no email notifications are sent for leave events (NT-0038, NT-0039). |

## 15. Traceability matrix

| Journey id | Screen id | Req id | Rule ids | Test ref (later) |
| --- | --- | --- | --- | --- |
| UJ-LMS-01 | SCR-LMS-01 | FR-LMS-001, FR-LMS-002, FR-LMS-003, FR-LMS-004, FR-LMS-005, FR-LMS-006, FR-LMS-009, FR-LMS-012 | BR-LMS-008, BR-LMS-009, BR-LMS-010, BR-LMS-012, BR-LMS-022 | |
| UJ-LMS-02 | SCR-LMS-02 | FR-LMS-013, FR-LMS-014, FR-LMS-015, FR-LMS-016, FR-LMS-017, FR-LMS-018, FR-LMS-020 | BR-LMS-001, BR-LMS-002, BR-LMS-003, BR-LMS-004, BR-LMS-005, BR-LMS-006, BR-LMS-022 | |
| UJ-LMS-03 | SCR-LMS-01 | FR-LMS-007, FR-LMS-008, FR-LMS-010, FR-LMS-011, FR-LMS-012 | BR-LMS-011, BR-LMS-012 | |
| UJ-LMS-04 | SCR-LMS-02 | FR-LMS-013, FR-LMS-014, FR-LMS-015, FR-LMS-016, FR-LMS-019, FR-LMS-020 | BR-LMS-001, BR-LMS-002, BR-LMS-003, BR-LMS-004, BR-LMS-006, BR-LMS-007 | |
| UJ-LMS-05 | SCR-LMS-03 | FR-LMS-021, FR-LMS-022, FR-LMS-023, FR-LMS-024, FR-LMS-025, FR-LMS-026, FR-LMS-027, FR-LMS-028, FR-LMS-029 | BR-LMS-013, BR-LMS-014, BR-LMS-015, BR-LMS-016, BR-LMS-017, BR-LMS-018, BR-LMS-019, BR-LMS-020, BR-LMS-022 | |
| UJ-LMS-06 | SCR-LMS-04 | FR-LMS-030, FR-LMS-031 | BR-LMS-013, BR-LMS-021, BR-LMS-022 | |
| UJ-LMS-07 | SCR-LMS-03 | FR-LMS-023, FR-LMS-024 | BR-LMS-013, BR-LMS-015, BR-LMS-018 | |
| UJ-LMS-08 | SCR-LMS-05 | FR-LMS-032, FR-LMS-033, FR-LMS-034 | BR-LMS-022 | |

## 16. Open items

| Id | Question | Owner | Due | Status / decision |
| --- | --- | --- | --- | --- |
| OI-01 | Should the Cancel confirmation on SCR-LMS-01 be a pop-up dialog with 'Confirm Cancel' and 'Keep Request' buttons? | Product owner | | Open |
| OI-02 | When a manager clicks Reject on a single request on SCR-LMS-03, should the remarks box appear inside a pop-up dialog or inline on the row? | Product owner | | Open |
| OI-03 | Should HR Admin also have access to Leave Decision History (SCR-LMS-04) to view decisions made for the top-level employee? | Product owner | | Open |
| OI-04 | What specific response time target (for example, within 2 seconds) applies for NFR-LMS-01 under 25 concurrent users? | Product owner | | Open |

## 17. Appendix

### 17.1 Future scope (not in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Leave balance tracking / entitlement checks | NT-0019 | Explicitly excluded; note displayed on SCR-LMS-01 |
| Leave-to-payroll integration | NT-0044 | Approved leave has no effect on wages |
<!-- /sia-chunk D -->
