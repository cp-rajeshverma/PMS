---
smd:
  code: PMS-UXS-LMS
  type: Other
  stage: 1
  step: null
  module: LMS
  author: Rajesh Verma
  reviewers: [Product owner, Business stakeholder]
  version: 1.0
  status: Draft
  planned: null
  completed: null
  depends_on: []
  origin: sia
  run: RUN-001
---

# PMS – UX summaries (LMS)

One summary per screen. Version 0.3, draft, 2026-12-18.

# UX Summary – SCR-LMS-01 My Leave

| Field | Value |
| --- | --- |
| Screen Id | SCR-LMS-01 |
| Module | LMS |
| Roles | Employee |
| User journeys | UJ-LMS-01, UJ-LMS-02, UJ-LMS-03, UJ-LMS-04 |
| Mockup | (not yet produced) |
| Version / status | 0.3 / Draft |
| Last updated | 2026-12-18 |

## 1. Purpose

Shows the employee's yearly approved leave summary, waiting request count with approver name, balance disclaimer note, and filterable history of all leave requests with actions to apply, cancel waiting requests, or edit rejected requests.

## 2. Description

To be completed in review.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Menu or link | (end of journey) | Step in UJ-LMS-01 |
| Menu or link | SCR-LMS-02 | Step in UJ-LMS-02 |
| Menu or link | (end of journey) | Step in UJ-LMS-03 |
| Menu or link | SCR-LMS-02 | Step in UJ-LMS-04 |

## 4. Fields

| Field | Type / control | Required | Validation | Data source (entity.attribute) | Editable by |
| --- | --- | --- | --- | --- | --- |
| Status filter | Dropdown | N | — | LeaveRequest.status | — |
| Leave type filter | Dropdown | N | — | LeaveRequest.type | — |
| Approved days this year by type | Read-only summary | N | — | LeaveRequest.days | — |
| Waiting requests count | Read-only summary | N | — | LeaveRequest.status | — |
| Approver name | Read-only text | N | — | LeaveRequest.approverName | — |
| Dates | Read-only date range | N | — | LeaveRequest.dateRange | — |
| Leave type | Read-only text | N | — | LeaveRequest.type | — |
| Number of days | Read-only number | N | — | LeaveRequest.days | — |
| Request date | Read-only date | N | — | LeaveRequest.requestDate | — |
| Status | Read-only badge | N | — | LeaveRequest.status | — |
| Manager remarks | Read-only text | N | — | LeaveRequest.managerRemarks | — |
| Rejected by | Read-only text | N | — | LeaveRequest.decidedBy | — |
| Rejected date | Read-only date | N | — | LeaveRequest.decidedAt | — |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Apply for leave | Employee | Opens SCR-LMS-02 to submit a new leave request | n/a | n/a |
| Cancel | Employee | Cancels a waiting leave request after confirming it cannot be undone and sends an in-app notification to the manager | Waiting → Cancelled | Your leave request has been cancelled. This action cannot be undone. |
| Edit & resubmit | Employee | Opens SCR-LMS-02 pre-filled with the rejected request | Rejected → Editing | n/a |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| R1 | Requests are sorted newest first and cancelled requests are displayed in a dimmed visual style. |
| R2 | Display a note stating that leave balances are not tracked and days are calendar days. |
| R3 | Approved days count in the calendar year in which each day falls. |
| R4 | An employee cannot cancel a rejected or approved request; if a manager decided a waiting request moments before cancellation, ask the employee to refresh. |
| R5 | Rejected and cancelled requests are retained permanently and never deleted. |
| R6 | Status must not rely on colour alone. |
| R7 | Leave pages must respond quickly for about 25 concurrent users and be available from 8 am to 8 pm every day. |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | To be completed in review |
| Loading | To be completed in review |
| Validation error | To be completed in review |
| System error | To be completed in review |
| Read-only (e.g. approved) | To be completed in review |

## 8. Accessibility

To be completed in review.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| Q1 | Should the Cancel confirmation on SCR-LMS-01 be a pop-up dialog with 'Confirm Cancel' and 'Keep Request' buttons? (suggested: Yes, use a confirmation dialog that clearly explains cancellation cannot be undone before changing the status to Cancelled.) | Product owner | Open |

Requirements covered: NT-0014, NT-0015, NT-0016, NT-0017, NT-0018, NT-0019, NT-0020, NT-0021, NT-0022, NT-0024, NT-0025, NT-0026, NT-0038, NT-0050, NT-0051, NT-0052

---

# UX Summary – SCR-LMS-02 Apply / Resubmit Leave

| Field | Value |
| --- | --- |
| Screen Id | SCR-LMS-02 |
| Module | LMS |
| Roles | Employee |
| User journeys | UJ-LMS-02, UJ-LMS-04 |
| Mockup | (not yet produced) |
| Version / status | 0.3 / Draft |
| Last updated | 2026-12-18 |

## 1. Purpose

Lets an employee submit a new leave request or edit and resubmit a rejected request directly to their approver with live calendar-day calculation.

## 2. Description

To be completed in review.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| SCR-LMS-01 | (end of journey) | Step in UJ-LMS-02 |
| SCR-LMS-01 | (end of journey) | Step in UJ-LMS-04 |

## 4. Fields

| Field | Type / control | Required | Validation | Data source (entity.attribute) | Editable by |
| --- | --- | --- | --- | --- | --- |
| Leave type | Dropdown | Y | — | LeaveRequest.type | — |
| First day | Date picker | Y | — | LeaveRequest.startDate | — |
| Last day | Date picker | Y | — | LeaveRequest.endDate | — |
| Total days | Read-only calculated number | N | — | LeaveRequest.days | — |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Submit | Employee | Submits the request directly to the manager (no draft |  | Your leave request has been submitted to [Approver Name]. |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| R1 | Leave types are Casual, Sick, and Earned. |
| R2 | Leave is counted in full calendar days only, including weekends and both the first and last day. |
| R3 | Past dates and any future date are allowed with no limit on duration, but the start date cannot be before the employee's date of joining. |
| R4 | Dates cannot overlap existing waiting or approved leave, or submitted or approved attendance; clash messages must list the specific conflicting dates. |
| R5 | Employees cannot request leave until their employee profile is approved, and must be told why. |
| R6 | If the attendance overlap check cannot be completed, block submission, show a try-again-later message, keep entered dates, and leave any rejected request rejected. |
| R7 | When resubmitting a rejected request, preserve the original request date and record the new submission date. |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | To be completed in review |
| Loading | To be completed in review |
| Validation error | To be completed in review |
| System error | To be completed in review |
| Read-only (e.g. approved) | To be completed in review |

## 8. Accessibility

To be completed in review.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| | | | |

Requirements covered: NT-0003, NT-0004, NT-0005, NT-0006, NT-0007, NT-0008, NT-0009, NT-0010, NT-0011, NT-0012, NT-0013, NT-0023, NT-0038, NT-0048, NT-0050, NT-0051, NT-0052

---

# UX Summary – SCR-LMS-03 Team Leave Approvals

| Field | Value |
| --- | --- |
| Screen Id | SCR-LMS-03 |
| Module | LMS |
| Roles | Manager, HR Admin |
| User journeys | UJ-LMS-05, UJ-LMS-07 |
| Mockup | (not yet produced) |
| Version / status | 0.3 / Draft |
| Last updated | 2026-12-18 |

## 1. Purpose

Lets a manager (or HR Admin for the top-level employee) review waiting leave requests, see who else in the team is away on overlapping dates, approve one or multiple selected requests, or reject one request with remarks.

## 2. Description

To be completed in review.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Menu or link | (end of journey) | Step in UJ-LMS-05 |
| Menu or link | (end of journey) | Step in UJ-LMS-07 |

## 4. Fields

| Field | Type / control | Required | Validation | Data source (entity.attribute) | Editable by |
| --- | --- | --- | --- | --- | --- |
| Select request | Checkbox | N | — | LeaveRequest.id | — |
| Employee | Read-only text | N | — | LeaveRequest.employeeName | — |
| Leave type | Read-only text | N | — | LeaveRequest.type | — |
| Dates | Read-only date range | N | — | LeaveRequest.dateRange | — |
| Number of days | Read-only number | N | — | LeaveRequest.days | — |
| Submission date | Read-only date | N | — | LeaveRequest.submittedAt | — |
| Overlapping team members away | Read-only list | N | — | LeaveRequest.overlappingTeam | — |
| Rejection remarks | Textarea (max 500 chars) | N | — | LeaveRequest.managerRemarks | — |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Approve selected | Manager | Approves one or several selected requests together |  | Selected leave request(s) approved. |
| Reject | Manager | Rejects one request with required remarks up to 500 characters and sends an in-app notification to the employee with the remarks | Waiting → Rejected | Leave request rejected. |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| R1 | Managers can view and decide only their direct reports' leave and never their own; HR Admin decides for the top-level employee who has no manager. |
| R2 | Overlapping team members away exclude inactive employees. |
| R3 | Waiting leave of a deactivated employee stays with the approver and can still be approved or rejected. |
| R4 | If a request is cancelled while the page is open, remove it and show a clear message when acted on. |
| R5 | During group approval, valid requests succeed while failed requests stay selected with their individual error messages. |
| R6 | When no waiting requests exist, display a message stating all requests have been decided. |
| R7 | Status must not rely on colour alone. |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | To be completed in review |
| Loading | To be completed in review |
| Validation error | To be completed in review |
| System error | To be completed in review |
| Read-only (e.g. approved) | To be completed in review |

## 8. Accessibility

To be completed in review.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| Q2 | When a manager clicks Reject on a single request, should the remarks box appear inside a pop-up dialog or inline on the row? (suggested: Use a pop-up dialog with a required 500-character remarks box so managers cannot accidentally reject without entering a reason.) | Product owner | Open |

Requirements covered: NT-0027, NT-0028, NT-0029, NT-0030, NT-0031, NT-0032, NT-0035, NT-0036, NT-0037, NT-0039, NT-0043, NT-0046, NT-0050, NT-0051, NT-0052

---

# UX Summary – SCR-LMS-04 Leave Decision History

| Field | Value |
| --- | --- |
| Screen Id | SCR-LMS-04 |
| Module | LMS |
| Roles | Manager |
| User journeys | UJ-LMS-06 |
| Mockup | (not yet produced) |
| Version / status | 0.3 / Draft |
| Last updated | 2026-12-18 |

## 1. Purpose

Lets a manager view and filter the history of decided leave requests for their team, including inactive team members marked as inactive.

## 2. Description

To be completed in review.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Menu or link | (end of journey) | Step in UJ-LMS-06 |

## 4. Fields

| Field | Type / control | Required | Validation | Data source (entity.attribute) | Editable by |
| --- | --- | --- | --- | --- | --- |
| Team member filter | Dropdown | N | — | LeaveRequest.employeeName | — |
| Leave type filter | Dropdown | N | — | LeaveRequest.type | — |
| Date range filter | Date range picker | N | — | LeaveRequest.dateRange | — |
| Decision | Read-only badge | N | — | LeaveRequest.status | — |
| Decider | Read-only text | N | — | LeaveRequest.decidedBy | — |
| Decision date | Read-only date | N | — | LeaveRequest.decidedAt | — |
| Remarks | Read-only text | N | — | LeaveRequest.managerRemarks | — |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Apply filters | Manager | Updates the decision history list | n/a | n/a |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| R1 | Managers see only their direct reports' decided requests. |
| R2 | Inactive team members still appear in the history, marked as inactive. |
| R3 | Status must not rely on colour alone. |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | To be completed in review |
| Loading | To be completed in review |
| Validation error | To be completed in review |
| System error | To be completed in review |
| Read-only (e.g. approved) | To be completed in review |

## 8. Accessibility

To be completed in review.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| Q3 | Should HR Admin also have access to Leave Decision History (SCR-LMS-04) to view decisions made for the top-level employee? (suggested: Yes, grant HR Admin access to SCR-LMS-04 for the top-level employee's leave decisions.) | Product owner | Open |

Requirements covered: NT-0031, NT-0033, NT-0034, NT-0050, NT-0051, NT-0052

---

# UX Summary – SCR-LMS-05 Leave Dashboard Widgets

| Field | Value |
| --- | --- |
| Screen Id | SCR-LMS-05 |
| Module | LMS |
| Roles | Employee, Manager, HR Admin |
| User journeys | UJ-LMS-08 |
| Mockup | (not yet produced) |
| Version / status | 0.3 / Draft |
| Last updated | 2026-12-18 |

## 1. Purpose

Displays leave summary widgets on the dashboard including approved leave days this month, waiting requests with approver name, to-do list items, and pending approval counts for approvers.

## 2. Description

To be completed in review.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Menu or link | (end of journey) | Step in UJ-LMS-08 |

## 4. Fields

| Field | Type / control | Required | Validation | Data source (entity.attribute) | Editable by |
| --- | --- | --- | --- | --- | --- |
| Leave days approved this month | Read-only metric | N | — | LeaveRequest.days | — |
| Waiting requests with approver name | Read-only list | N | — | LeaveRequest.approverName | — |
| To-do list | Read-only list | N | — | LeaveRequest.status | — |
| Waiting approvals count | Read-only metric | N | — | LeaveRequest.status | — |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Open item | Employee | Navigates to the relevant leave screen (SCR-LMS-01 or SCR-LMS-03) | n/a | n/a |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| R1 | Employees and managers see approved leave days this month and their to-do list (such as rejected requests to fix and waiting requests). |
| R2 | Managers and HR Admin see the count of leave requests waiting for their approval. |
| R3 | Status must not rely on colour alone. |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | To be completed in review |
| Loading | To be completed in review |
| Validation error | To be completed in review |
| System error | To be completed in review |
| Read-only (e.g. approved) | To be completed in review |

## 8. Accessibility

To be completed in review.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| | | | |

Requirements covered: NT-0040, NT-0041, NT-0042, NT-0050, NT-0051, NT-0052
