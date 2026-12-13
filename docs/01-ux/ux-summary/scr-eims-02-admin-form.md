# UX Summary – SCR-EIMS-02 Employee admin form

| Field | Value |
| --- | --- |
| Screen Id | SCR-EIMS-02 |
| Document ID | PMS-UX-SCR-EIMS-02 |
| Module | EIMS |
| Roles | Admin |
| User journeys | UJ-EIMS-01, UJ-EIMS-06, UJ-EIMS-07, UJ-SYS-04 |
| Mockup | `docs/01-ux/mockups/html/scr-eims-02-admin-form.html` |
| Version / status | 1.5 / Draft – approval pending (D-221); previous 1.3 / Approved (D-219; v1.1 D-105) |
| Revision | 0.1 |
| Last updated | 2026-12-13 |

## 1. Purpose

Lets Admin onboard a new employee with the minimum details needed to sign in, and later maintain the Admin-owned details (manager, role, wage rate, active status).

## 2. Description

- **Create mode:** name, email, date of joining, role, manager, hourly wage rate. On save, a success panel shows the generated Employee Id and a one-time temporary password with Copy.
- **Edit mode:** name and email are read-only (the employee maintains them in My Profile); Admin edits date of joining, role, manager and rate. Changing the role ends the employee's open sessions; the new role applies at their next sign-in (FR-UM-011, D-221). An "Account" section offers **Deactivate employee** with a confirmation dialog; deactivation is refused, with the list of what blocks it, while the employee has active direct reports or decisions of inactive direct reports still wait for them (BR-CMN-14, D-29, D-213). Status badges show profile status and Active/Inactive.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| SCR-EIMS-01, Admin dashboard | This screen (create) | "+ Onboard employee" |
| SCR-EIMS-01 "Edit" | This screen (edit) | – |
| This screen | SCR-EIMS-01 | Cancel, or "Back to employees" after create |

## 4. Fields

| Field | Type / control | Required | Validation | Data source | Editable by |
| --- | --- | --- | --- | --- | --- |
| Employee Id | Read-only | – | System-generated, unique (EMP0001…) (BR-EIMS-01) | Employee.employeeId | System |
| First / Middle / Last name | Text | First, Last | Max 50 characters (VR-EIMS-07) | Employee name fields | Admin on create; employee after |
| Email | Email | Y | Valid format, at most 254 characters; unique (VR-EIMS-02) | Employee.email | Admin on create; employee after |
| Date of joining | Date | Y | Not after today (VR-EIMS-04) | Employee.dateOfJoining | Admin |
| Role | Dropdown: Employee, Manager | Y | Manager → Employee not while the manager has active direct reports; the message lists them (BR-EIMS-06, FR-EIMS-016) | role held in the identity provider (not an Employee column) – see UXQ-12 | Admin |
| Manager | Dropdown of active managers, or "None – top-level" | Y | Active Manager; not self; no reporting loop (VR-EIMS-05); "None – top-level" only if no other active employee is top-level (D-104) | Employee.managerId | Admin |
| Hourly wage rate (₹) | Decimal | Y | > 0, max 2 decimals (VR-EIMS-06) | Employee.hourlyWageRate | Admin |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Create employee | Admin | Employee + user account in the identity provider created; Id and temporary password shown once | Profile = Draft; Active | "Employee created…" panel |
| Save changes | Admin | Admin-owned fields updated; a role change also ends all the user's open sessions (FR-UM-011, D-221) | Profile status unchanged (Admin fields are not part of employee approval) | "Changes saved." / after a role change: "Changes saved. Role is now <role>: <name>'s open sessions have ended; the new role applies at the next sign-in." |
| Deactivate | Admin | Checked first: refused while the employee has active direct reports or waiting decisions of inactive reports (see §7). Otherwise confirm dialog ("Items already waiting for a decision stay with their approver and can still be decided; other open items stay as they are.") → sign-in disabled and all sessions ended (D-97); items waiting for a decision stay with the approver (D-104) | Is Active = false | "<name> deactivated." |
| Cancel | Admin | Back to directory | – | – |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| BR-EIMS-01, BR-UM-01 (D-02) | Admin creates with basic details; system generates Employee Id and temporary password |
| BR-CMN-01, BR-CMN-13 (D-01, D-05) | Manager Id and hourly rate set by Admin |
| BR-SMS-02, BR-CMN-13 | Rate change applies only to salary records generated afterwards |
| BR-CMN-06 | Deactivate is a soft delete; history kept |
| BR-CMN-01 (D-07, D-104) | "None – top-level" means Admin approves this employee's records; there is exactly one top-level employee |
| D-104 | After a manager change, items already waiting move to the new manager |
| BR-CMN-14, FR-EIMS-018 (D-29, D-213) | Deactivation refused while the employee has active direct reports, or decisions of inactive direct reports still wait for them; the message lists the reports or the items |
| BR-EIMS-06, FR-EIMS-016 (D-71) | Manager → Employee refused while the manager has active direct reports |
| FR-UM-011 (D-97, D-221) | A role change ends all the user's open sessions; the new role applies at the next sign-in |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | Create mode: blank fields; Employee Id shows "Generated on save" |
| Loading | Save button disabled while saving |
| Validation error | Field-level messages (duplicate email, future joining date, missing manager, invalid rate) |
| System error | Alert: "Employee could not be saved. Please try again." |
| Created | Success panel replaces the form |
| Deactivation blocked by active reports | Error alert above the form: "<name> cannot be deactivated. They have <n> active direct reports: <list>. Assign them a new manager first." Each name links to that employee's edit form; nothing changes |
| Deactivation blocked by waiting decisions | Error alert: "<name> cannot be deactivated yet. Decisions of inactive direct reports still wait for this manager:" followed by the items by module and employee, then "The manager decides these items first." (D-213) |
| Role change blocked | Error at the Role field: "<name> cannot become an Employee while they have active direct reports: <list>. Assign them a new manager first." |

## 8. Accessibility

Required fields marked with * and `required`; errors linked to fields; the temporary password panel is announced (`role="status"`).

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| UXQ-12 | Role (Employee / Manager) is chosen by Admin on this form and stored in the identity provider, not in the Employee table. OK? | Product owner | Accepted (D-29) |
| UXQ-13 | If a manager is deactivated while they still have direct reports, block it until Admin reassigns the reports? | Product owner | Accepted (D-29) – block with message listing the reports |
