# UX Summary – SCR-LMS-01 My leave

| Field | Value |
| --- | --- |
| Screen Id | SCR-LMS-01 |
| Document ID | PMS-UX-SCR-LMS-01 |
| Module | LMS |
| Roles | Employee, Manager (own leave; Manager also sees a "Team" tab) |
| User journeys | UJ-LMS-01, UJ-LMS-02, UJ-LMS-03 |
| Mockup | `docs/01-ux/mockups/html/scr-lms-01-my-leave.html` |
| Version / status | 1.5 / Draft – approval pending (D-221); previous 1.3 / Approved (D-219; v1.1 D-105) |
| Revision | 0.1 |
| Last updated | 2026-12-13 |

## 1. Purpose

Shows employees all their leave requests and their status, and lets them cancel a pending request or fix a rejected one.

## 2. Description

Tiles: approved days this year by type (Casual, Sick, Earned) and pending requests. An info note states that balances are not tracked and days are calendar days. Filters by status and type. A table lists requests (dates, type, days, requested date, status, manager remarks) newest first; cancelled requests are dimmed.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Menu "Leave", dashboard to-do | This screen | Employee, Manager |
| "+ Request leave" | SCR-LMS-02 (new) | – |
| "Edit" on a rejected row | SCR-LMS-02 (fix) | Rejected |
| "Team" tab | SCR-LMS-03 | Manager |

## 4. Fields

| Field | Type / control | Required | Validation | Data source | Editable by |
| --- | --- | --- | --- | --- | --- |
| Tiles | Numbers | – | Approved only, current calendar year (BR-LMS-08) | Leave aggregates | None |
| Dates, Type, Days | Text | – | Days = To − From + 1 (BR-LMS-01) | Leave.fromDate, toDate, leaveType | None |
| Requested | Date | – | – | Leave.requestDate (Request Date): date of the first submission, unchanged on resubmission (BR-LMS-07) | None |
| Status, Manager remarks | Badge, text | – | – | Leave.status, remarks | None |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Cancel (Submitted only) | Owner | Confirm dialog → withdrawn | Submitted → Cancelled | "Leave request cancelled." |
| Edit (Rejected only) | Owner | Opens request form pre-filled | – | – |
| Filter | Owner | List narrows | – | – |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| BR-LMS-02, BR-LMS-03 (D-04) | Three full-day types; no balances |
| BR-LMS-04 (D-07, D-32) | Cancel only while Submitted |
| BR-LMS-01 (D-08, D-32) | Calendar days, weekends counted (see UXQ-19) |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | "No leave requests — Use + Request leave to apply." |
| Loading | Table skeleton |
| Validation error | n/a |
| System error | Alert with Retry |
| Profile not approved | Banner; "+ Request leave" disabled (VR-LMS-06) |

## 8. Accessibility

Status shown as text badges; cancel dialog states the consequence; table headers for all columns.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| UXQ-19 | Leave days count every calendar day, including weekends (follows D-08: no weekend rules). OK for the POC? | Product owner | Accepted (D-32) – yes |
| UXQ-20 | New status **Cancelled** for withdrawn requests (O4 allowed cancelling but named no status). OK? | Product owner | Accepted (D-32) – yes |
