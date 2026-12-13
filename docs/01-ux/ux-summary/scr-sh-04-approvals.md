# UX Summary – SCR-SH-04 Approvals inbox

| Field | Value |
| --- | --- |
| Screen Id | SCR-SH-04 |
| Document ID | PMS-UX-SCR-SH-04 |
| Module | Shell (aggregates pending items from EIMS, AMS, LMS, SMS) |
| Roles | Manager (direct reports), Admin (all items of the top-level employee: profile and change requests, attendance, leave, salary, D-58); as an exception, a salary record left without an active approver, decided with a justification (BR-SMS-14, D-214) |
| User journeys | UJ-SH-04, UJ-EIMS-03, UJ-AMS-03, UJ-AMS-04, UJ-LMS-04, UJ-SMS-01, UJ-SMS-03 |
| Mockup | `docs/01-ux/mockups/html/scr-sh-04-approvals.html` |
| Version / status | 1.5 / Draft – approval pending (D-221); previous 1.4 / Approved (D-220; v1.3 D-219) |
| Revision | 0.1 |
| Last updated | 2026-12-13 |

## 1. Purpose

One place for a manager's daily approval routine, so they can clear all pending items across modules quickly (D-24 / UXQ-03).

## 2. Description

Tabs filter by module (All, Profiles, Attendance, Leave, Salary) with counts. A table lists each item: type, employee, details, submitted time (or, for a dispute, the employee's latest remark and – after an earlier Keep as is – the approver's explanation as a separate note, D-90), status and actions. Profile items include new profiles and profile change requests (D-70); attendance items above 12 hours carry an "Over 12 h" flag (D-77). For the Admin, a salary record left without an active approver (BR-SMS-14) carries a "No active approver" flag: Approve opens a dialog that requires a justification, and a dispute on such a record offers Keep as is only (the explanation is the justification). Selecting rows shows a bulk bar to approve several at once (UXQ-01). Reject opens a dialog that requires remarks. A disputed salary row offers **Reopen attendance**, which explains the effect (attendance back to Rejected, salary Voided) before confirming.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Menu "Approvals", Dashboard | This screen | Manager, Admin |
| "Open" on a row | Module review screen (SCR-EIMS-04, SCR-AMS-03, SCR-LMS-03, SCR-SMS-02), which offers "Back to approvals" | Needs full detail |

## 4. Fields

| Field | Type / control | Required | Validation | Data source | Editable by |
| --- | --- | --- | --- | --- | --- |
| Type | Chip | – | – | Source module | None |
| Employee | Name + Id | – | – | Employee | None |
| Details | Text (+ "Over 12 h" flag) | – | – | Record summary (new profile or change request, date, times, hours, leave type and range, wage) | None |
| Submitted / note | Text | – | – | Submitted date; for a dispute the Dispute Remark and, if any, the Resolution Explanation | None |
| Status | Badge | – | – | Record status | None |
| Remarks / justification (dialog) | Text area | Y for reject, reopen and an exception approval | Not blank, max 500 characters (BR-CMN-03; VR-SMS-05 for the exception) | Record.remarks | Approver |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Approve (row) | Manager, Admin | Item removed from inbox (salary rows have Approve only, no Reject) | Submitted → Approved; Salary Generated → Manager Approved | "<Type> for <name> approved." (+ "Salary record will be generated." for attendance) |
| Approve selected | Manager, Admin | Items removed (exception records are approved one at a time) | As above | "<n> item(s) approved." |
| Approve (exception record) | Admin | Dialog → justification required; item removed | Salary Generated → Manager Approved | "Salary for <name> approved as an exception. Justification recorded." |
| Reject | Manager, Admin | Dialog → item returned to employee | Submitted → Rejected | "… rejected and returned to the employee." |
| Keep as is (dispute) | Manager, Admin | Dialog → explanation required | Salary Disputed → Manager Approved | "Dispute closed. <name> can accept the record." |
| Reopen attendance (dispute) | Manager, Admin | Dialog → attendance returned to employee | Attendance Approved → Rejected; Salary → Voided | "Attendance reopened. Salary record voided." |
| Open | Manager, Admin | Opens module review screen | – | – |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| BR-CMN-03 | Remarks required to reject or reopen |
| BR-CMN-08 | A manager never sees their own records here |
| BR-CMN-15, BR-SMS-06 (D-07) | Disputes resolved by reopening attendance; manager cannot reject a generated salary record |
| BR-CMN-12 (D-24) | Multi-select approve; reject one at a time |
| BR-SMS-08, BR-SMS-10 (D-25) | Reopen voids the salary record |
| BR-CMN-01, D-58 | Admin approves all records of the top-level employee (there is exactly one, D-104) |
| BR-SMS-14, D-214 | Exception: the Admin decides a salary record left without an active approver (its manager inactive), with a justification in the remarks (VR-SMS-05); flagged in the list |
| BR-EIMS-03 (D-70) | Profile change requests are approved like profiles |
| D-104 | After a manager change, waiting items move to the new manager's inbox |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | "All caught up — Nothing is waiting for your approval." |
| Loading | Table skeleton |
| Validation error | "Remarks are required to reject." / "Remarks are required to reopen attendance." / "An explanation is required." / "A justification is required." |
| System error | Alert above table; failed bulk items stay selected with a per-row error |
| Item changed meanwhile | "This item was changed by someone else. Refresh to see the latest." |

## 8. Accessibility

Checkboxes and action buttons have descriptive labels including the employee name; dialogs trap focus and return it on close; toasts are announced (`aria-live`).

## 9. Open questions

None.
