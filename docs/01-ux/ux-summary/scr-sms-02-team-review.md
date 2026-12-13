# UX Summary – SCR-SMS-02 Team salary review

| Field | Value |
| --- | --- |
| Screen Id | SCR-SMS-02 |
| Document ID | PMS-UX-SCR-SMS-02 |
| Module | SMS (reopen action calls AMS) |
| Roles | Manager (direct reports; never their own records, BR-CMN-08); Admin (top-level employee only, read limited to those records, D-58); as an exception, a salary record left without an active approver, decided with a justification (BR-SMS-14, D-214) |
| User journeys | UJ-SMS-01, UJ-SMS-03, UJ-AMS-04 |
| Mockup | `docs/01-ux/mockups/html/scr-sms-02-team-review.html` |
| Version / status | 1.5 / Draft – approval pending (D-221); previous 1.3 / Approved (D-219; v1.2 D-218) |
| Revision | 0.1 |
| Last updated | 2026-12-13 |

## 1. Purpose

Lets a manager approve the team's generated wages and resolve disputes, with team totals for the period.

## 2. Description

Under Salary, a "Team" tab with **Needs action** (every Generated and Disputed record regardless of the date range, disputes first) and **All records** sub-tabs; filters for team member, date range and "Show voided". All records and team totals default to the current month to today and include reports who became inactive, marked "Inactive" (D-90). The manager's own salary records are never listed (BR-CMN-08). Generated rows: Approve (row or selected). Disputed rows: the employee's latest dispute remark and, after an earlier Keep as is, the approver's explanation as a separate note (a record may be disputed again after Keep as is, D-90); **Keep as is** (wage was correct; explanation required) and **Reopen attendance** (wage was wrong), each with a dialog explaining the effect. There is no Reject for salary (D-07 / O2). For the Admin, a record left without an active approver (BR-SMS-14) carries a "No active approver" flag: Approve opens a dialog that requires a justification, and a dispute offers Keep as is only (the explanation is the justification). A "Team totals in period" table shows approved hours, earned amount and open items per employee.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Salary → Team tab, SCR-SH-04 "Open" | This screen | Manager |
| SCR-SH-04 "Open" | This screen (top-level employee only) | Admin |
| "My salary" tab | SCR-SMS-01 | – |
| "Back to approvals" | SCR-SH-04 | Opened from the inbox |

## 4. Fields

| Field | Type / control | Required | Validation | Data source | Editable by |
| --- | --- | --- | --- | --- | --- |
| Employee, Date, Hours, Rate, Amount, Status | Text, badges | – | – | Salary + Employee | None |
| Notes | Text | – | – | Dispute Remark (employee, latest), Resolution Explanation (Keep as is, latest) and void reason (Remarks), each as its own note | None |
| Keep as is explanation (dialog) | Text area | Y | Not blank, max 500 (VR-SMS-02) | Salary.resolutionExplanation | Manager, Admin |
| Justification (exception approval dialog) | Text area | Y | Not blank, max 500 (VR-SMS-05) | Salary.remarks | Admin |
| Team totals | Table | – | Accepted + Manager Approved only (BR-SMS-09) | Salary aggregates | None |
| Remarks (reopen dialog) | Text area | Y | Not blank, max 500 (BR-CMN-03) | Attendance.remarks | Manager |
| Team member filter | Dropdown | N | – (Manager only) | Direct reports, incl. inactive | Manager |
| Date range | Dates | N | From ≤ To (VR-SMS-03); default current month to today; Needs action ignores it (BR-SMS-13) | – | Manager, Admin |
| Show voided | Checkbox | N | – | – | Manager, Admin |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Approve (row or selected) | Manager | Employee can review | Generated → Manager Approved | "Approved. <name> can now review it." |
| Approve (exception record) | Admin | Dialog → justification required | Generated → Manager Approved | "Salary for <name> approved as an exception. Justification recorded." |
| Keep as is (disputed) | Manager | Dialog → explanation required; employee asked to accept again | Disputed → Manager Approved | "Dispute closed. <name> can accept the record." |
| Reopen attendance (disputed) | Manager | `AttendanceReopened` → attendance back to employee | Attendance Approved → Rejected; Salary Disputed → Voided | "Attendance reopened. Salary record voided." |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| BR-SMS-01, BR-SMS-07 (D-05) | Generated on attendance approval; manager approves |
| BR-SMS-06, BR-SMS-08, BR-CMN-15 (D-07) | Disputes resolved by reopening attendance; no salary reject |
| BR-SMS-10, BR-CMN-16 (D-25) | Voided records hidden by default, excluded from totals |
| BR-CMN-08 | Manager's own salary is approved by their manager and never listed here |
| BR-SMS-12, BR-SMS-13 (D-90) | Separate dispute remark and explanation; dispute again after Keep as is; All records default current month incl. inactive reports; Needs action not filtered by date |
| BR-CMN-01 (D-58, D-63) | Admin decides the top-level employee's records (and the BR-SMS-14 exception below) |
| BR-SMS-14, D-214 | Exception: the Admin decides a salary record left without an active approver (its manager inactive), with a justification in the remarks (VR-SMS-05); flagged in the list |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | "Nothing needs action — All generated records are approved and there are no open disputes." |
| Loading | Table skeleton |
| Validation error | "Remarks are required to reopen attendance." / "An explanation is required." / "A justification is required." |
| System error | Alert; failed bulk items stay selected |
| Item changed meanwhile | "This item was changed by someone else. Refresh to see the latest." with Refresh; an open dialog closes (e.g. the employee accepted the record, or the nightly check voided it) |
| Dispute where attendance was right | Keep as is (D-33) |

## 8. Accessibility

Disputes are sorted first and labelled with text; amounts right-aligned; dialog explains consequences before confirming.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| UXQ-25 | If the manager believes the attendance (and so the wage) was correct, how is a dispute closed without reopening? | Product owner | Accepted (D-33) – add **Keep as is** with a remark; record goes back to Manager Approved for the employee to accept |
