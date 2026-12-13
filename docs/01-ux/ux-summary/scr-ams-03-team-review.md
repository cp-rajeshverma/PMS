# UX Summary – SCR-AMS-03 Team attendance review

| Field | Value |
| --- | --- |
| Screen Id | SCR-AMS-03 |
| Document ID | PMS-UX-SCR-AMS-03 |
| Module | AMS |
| Roles | Manager (direct reports); Admin (top-level employee only, read limited to those records, D-58) |
| User journeys | UJ-AMS-03, UJ-AMS-04, UJ-SMS-03 |
| Mockup | `docs/01-ux/mockups/html/scr-ams-03-team-review.html` |
| Version / status | 1.5 / Draft – approval pending (D-221); previous 1.4 / Approved (D-220; v1.3 D-219) |
| Revision | 0.1 |
| Last updated | 2026-12-13 |

## 1. Purpose

Lets a manager approve or reject direct reports' attendance, review history, and reopen an approved day when its salary is disputed.

## 2. Description

Under Attendance, a "Team" tab with two sub-tabs: **Pending** (count) and **History**. Filters: team member, date range (History opens on the current month and includes reports who became inactive, marked "Inactive", D-77). Pending rows above 12 hours carry an **"Over 12 h"** flag (information only). The Admin sees the same screen limited to the top-level employee, without the team-member filter or the "My attendance" tab. Pending rows have checkboxes for multi-select approve (UXQ-01), plus Approve / Reject per row. History shows the decision, remarks and status; an approved day whose salary is disputed shows a "Salary disputed" badge and a **Reopen** button (the same reopen is also offered as "Reopen attendance" on SCR-SMS-02 and SCR-SH-04, UJ-AMS-04).

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Attendance → Team tab, SCR-SH-04 "Open" | This screen | Manager |
| SCR-SH-04 "Open" | This screen (top-level employee only) | Admin |
| "My attendance" tab | SCR-AMS-01 | – |
| "Back to approvals" | SCR-SH-04 | Opened from the inbox |

## 4. Fields

| Field | Type / control | Required | Validation | Data source | Editable by |
| --- | --- | --- | --- | --- | --- |
| Employee, Date, From, To, Hours (+ "Over 12 h", "Inactive") | Text, badges | – | – | Attendance + Employee | None |
| Submitted / Decision | Text | – | – | updatedDate; approverId, approvedDate, remarks | None |
| Status + Salary disputed badge | Badges | – | – | Attendance.status; Salary.status (SMS) | None |
| Filters | Dropdown, dates | N | From ≤ To (FR-AMS-020) | – | Manager |
| Remarks (dialogs) | Text area | Y | Not blank, max 500 (BR-CMN-03) | Attendance.remarks | Manager |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Approve (row or selected) | Manager | Locked; `AttendanceApproved` event published | Submitted → Approved | "Approved. Salary record … will be generated." |
| Reject | Manager | Dialog → back to employee | Submitted → Rejected | "Rejected and returned to <name>." |
| Reopen (disputed only) | Manager | Dialog explains effect → back to employee; `AttendanceReopened` event | Approved → Rejected; Salary → Voided | "Attendance reopened. Salary record voided." |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| BR-CMN-03, BR-CMN-08 | Remarks required; no self-approval |
| BR-CMN-15, BR-SMS-08 (D-07, D-25) | Reopen only for a disputed salary; voids the salary record |
| D-16 | Approve / reopen publish events consumed by SMS |
| BR-CMN-12 (D-24) | Multi-select approve; reject one at a time |
| BR-AMS-03 (D-31, D-77) | "Over 12 h" flag for approvers; History default current month incl. inactive reports |
| BR-CMN-01 (D-58, D-63) | Admin decides only the top-level employee's attendance |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | "Nothing pending — All attendance in this range has been decided." |
| Loading | Table skeleton |
| Validation error | "Remarks are required to reject." / "Remarks are required to reopen attendance." |
| System error | Alert; failed bulk items stay selected with per-row error |
| Item changed meanwhile | "This item was changed by someone else. Refresh to see the latest." with Refresh; an open dialog closes (e.g. the item moved to a new manager after a manager change, D-104) |
| Rejected rows in History | Action column shows "With employee" |

## 8. Accessibility

Sub-tabs are links with clear selected state; checkboxes and buttons name the employee and date; dialogs trap focus.

## 9. Open questions

None.
