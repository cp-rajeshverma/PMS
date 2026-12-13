# UX Summary – SCR-EIMS-01 Employee directory

| Field | Value |
| --- | --- |
| Screen Id | SCR-EIMS-01 |
| Document ID | PMS-UX-SCR-EIMS-01 |
| Module | EIMS |
| Roles | Admin (all employees, full actions), Manager ("My Team": direct reports, read-only) |
| User journeys | UJ-EIMS-01, 06, 07, 08, 09 |
| Mockup | `docs/01-ux/mockups/html/scr-eims-01-directory.html` |
| Version / status | 1.5 / Draft – approval pending (D-221); previous 1.3 / Approved (D-219; v1.1 D-105) |
| Revision | 0.1 |
| Last updated | 2026-12-13 |

## 1. Purpose

Lets Admin find and manage any employee, and lets a manager see who is in their team.

## 2. Description

Search box (name, Employee Id, email), profile-status filter and a "Show inactive" toggle above a table. Admin sees Manager and Hourly rate columns and View / Edit / Reset password actions; managers see their direct reports only, without rates, and a View action. Inactive employees are dimmed with an "Inactive" badge.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Menu "Employees" / "My Team", Admin dashboard | This screen | Admin, Manager |
| "+ Onboard employee" | SCR-EIMS-02 (create) | Admin |
| "Edit" | SCR-EIMS-02 (edit) | Admin |
| "View" | SCR-EIMS-04 (read-only) | Manager, Admin |

## 4. Fields

| Field | Type / control | Required | Validation | Data source | Editable by |
| --- | --- | --- | --- | --- | --- |
| Employee Id | Text | – | – | Employee.employeeId | None |
| Name + role chip | Text | – | – | Employee name; role (identity provider) | None |
| Email | Text | – | – | Employee.email | None |
| Manager | Text | – | Admin only | Employee.managerId → name | None |
| Joined | Date | – | – | Employee.dateOfJoining | None |
| Rate (₹/h) | Number | – | Admin only (BR-EIMS-10) | Employee.hourlyWageRate | None |
| Profile | Badge | – | – | Employee.status | None |
| Search, status filter, show inactive | Inputs | N | – | – | User |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Search / filter | Admin, Manager | List narrows | – | Count updates |
| Reset password | Admin | Confirm dialog → temporary password shown once with Copy | Identity provider: temporary password, must change at next sign-in; earlier passwords stop working, any lock is cleared and all the user's sessions end (D-97) | "Temporary password issued…" |
| Edit | Admin | Opens SCR-EIMS-02 | – | – |
| View | Manager, Admin | Opens read-only profile (SCR-EIMS-04) | – | – |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| BR-UM-04 (BRD §4.2 access matrix) | Admin views all; Manager views own team |
| BR-AUTH-03, BR-AUTH-04 (D-07, D-97) | Admin resets passwords; no self-service reset |
| BR-CMN-06 | Inactive employees hidden by default, never deleted |
| BR-EIMS-08 (D-24) | Admin is a system account, not listed as an employee |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | "No employees found — Try a different search or filter." |
| Loading | Table skeleton |
| Validation error | n/a |
| System error | Alert above table with Retry |

## 8. Accessibility

Search has an accessible label; table has header cells; action buttons include the employee name in their accessible name; dialog traps focus.

## 9. Open questions

None.
