# UX Summary – SCR-EIMS-04 Profile review

| Field | Value |
| --- | --- |
| Screen Id | SCR-EIMS-04 |
| Document ID | PMS-UX-SCR-EIMS-04 |
| Module | EIMS |
| Roles | Manager (direct reports), Admin (top-level employee; read-only view of any employee from Employees) |
| User journeys | UJ-EIMS-03, UJ-EIMS-09 (read-only) |
| Mockup | `docs/01-ux/mockups/html/scr-eims-04-profile-review.html` |
| Version / status | 1.5 / Draft – approval pending (D-221); previous 1.4 / Approved (D-220; v1.3 D-219) |
| Revision | 0.1 |
| Last updated | 2026-12-13 |

## 1. Purpose

Lets the approver check a submitted profile or profile change request and approve or reject it, seeing exactly what changed in a change request.

## 2. Description

Header with name, Employee Id, joining and submission dates, and status. Five cases:

| Case | Behaviour |
| --- | --- |
| New profile | Single "Submitted" column; Approve / Reject |
| Profile change request (D-70) | "Approved profile" and "Requested change" columns; changed rows highlighted with a "Changed" badge and the old value struck through; approving applies the new values and the profile stays Approved |
| Request withdrawn | Banner "Withdrawn by the employee on <date>"; no actions (e.g. opened from an old link) |
| Already decided | Banner "Already approved/rejected by <name> on <date>. No action is possible."; no actions; "Back to approvals" (e.g. opened from an old link) |
| Read-only view (from My Team or Employees) | Single "Value" column; no actions; "Back to My Team" (Manager) or "Back to employees" (Admin) |

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| SCR-SH-04 "Open" | This screen | Pending profile or change request |
| SCR-EIMS-01 "View" | This screen (read-only) | Manager, Admin |
| "Back" / "Back to approvals" | SCR-SH-04 | Opened from the inbox (also for a withdrawn or decided item) |
| "Back to My Team" / "Back to employees" | SCR-EIMS-01 | Read-only view |

## 4. Fields

| Field | Type / control | Required | Validation | Data source | Editable by |
| --- | --- | --- | --- | --- | --- |
| Name (first, middle, last) | Read-only row | – | – | Employee name fields; for a change request also the requested values (PROFILE_CHANGE_REQUEST) | None |
| Father's name, Mother's name | Read-only rows | – | – | Employee.fatherName / motherName (approved and requested) | None |
| Date of birth | Read-only row | – | – | Employee.dateOfBirth (approved and requested) | None |
| Place / country of birth | Read-only row | – | – | Employee.placeOfBirth, countryOfBirth (approved and requested) | None |
| Last employer | Read-only row | – | – | Employee.lastEmployer (approved and requested) | None |
| Address | Read-only row | – | – | Employee address fields, country, zip (approved and requested) | None |
| Email, Mobile number | Read-only rows | – | – | Employee.email, mobile (approved and requested) | None |
| Changed badge | Badge | – | – | Requested value differs from the approved value | None |
| Remarks (reject dialog) | Text area | Y | Not blank, max 500 (BR-CMN-03) | Employee.remarks (new profile) or PROFILE_CHANGE_REQUEST.remarks (change request) | Approver |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Approve | Manager, Admin | New profile becomes current, or requested values applied | Profile or request: Submitted → Approved | "Profile approved." |
| Reject | Manager, Admin | Dialog → returned to employee | Profile or request: Submitted → Rejected | "Profile rejected and returned to <name>." |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| BR-CMN-03 | Remarks required to reject |
| BR-CMN-08 | A manager cannot approve their own profile |
| BR-CMN-01 (D-07) | Admin approves top-level employees |
| BR-EIMS-03 (D-70, D-72) | Change requests show what changed against the approved profile; the profile stays Approved |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | n/a |
| Loading | Table skeleton |
| Validation error | "Remarks are required to reject." |
| System error | Alert with Retry |
| Already decided or withdrawn | Actions hidden; banner "Already approved/rejected by <name> on <date>" or "Withdrawn by the employee" |

## 8. Accessibility

Changed rows are marked by a text badge, not only colour; struck-through old values are also in their own column ("Approved profile").

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| UXQ-15 | Showing the comparison needs the last approved version kept alongside the submitted one (e.g. an approved-snapshot of the Employee record). Accept this storage need for HLD? | Product owner | Accepted (D-29) – yes; replaced by the profile change request, which holds old and new values (D-70) |
