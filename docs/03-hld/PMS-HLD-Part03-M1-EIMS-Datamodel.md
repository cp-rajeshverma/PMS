# PMS – HLD Part03-M1: Employee Information Management System (EIMS) Data Model

Document ID: PMS-HLD-Part03-M1-EIMS-Datamodel-v1.0
Module: Employee Information Management System (EIMS) – EIMS service, database `eims`
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: November 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 24-Nov-2026 | Rajesh Verma | First draft of §1–§2, based on PMS-BRD-M1-EIMS v1.0 (D-107), PMS-HLD-Part03-Datamodel v1.0 rev 0.4 and PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.10; EIMS data-model design answers of 24 Nov 2026 (D-140) |
| 1.0 | 0.2 | 24-Nov-2026 | Rajesh Verma | §3.1 EMPLOYEE drafted: 33 columns, unique keys on Employee Id, email (ignoring case) and the one active top-level employee, manager self-reference, checks, index on manager_id, classification (D-141) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 24-Nov-2026 | §1–§2 approved (D-140); §3.1 EMPLOYEE approved (D-141) |
| Product owner | Rajesh Verma | 24-Nov-2026 | §1–§2 approved (D-140); §3.1 EMPLOYEE approved (D-141) |
| Data / DB lead | | | |
| Dev lead | | | |

## 2. Introduction

This document defines the entities owned by the Employee Information Management System (EIMS) service in the `eims` database: columns, keys, constraints, relationships, classification, volumetrics and retention. Conventions, common columns (§2.4), the common audit entry (§2.5), data ownership and cross-service consistency are in the Part03 anchor and are not repeated here. This is the first module data-model document; AMS, LMS, SMS and SUP follow its structure and depth.

Reading rules:

- Business statuses and transitions stay in PMS-BRD-M1-EIMS §6; this document defines only how they are stored. The functions that read and write each entity are in PMS-HLD-Part02-M1-EIMS-Functional (§3.2.n.5.6 of each function) and are referenced by function id.
- Column types are those of the chosen database, PostgreSQL 18 (anchor §2, D-115); constraint and index names follow anchor §2.3. Common columns are listed in each entity table as "common columns (anchor §2.4)" and only described where this module adds a rule.
- Columns are defined only here (D-43); no foreign key leaves the `eims` database. A reference inside `eims` may be a foreign key (anchor §2.3).
- AUDIT_ENTRY is defined once in the anchor §2.5; §3.3 lists only which EIMS records and fields are audited.
- User accounts, roles, passwords and sessions live in the identity provider and are not EIMS entities (anchor §2.2, ADR-003). EMPLOYEE holds a copy of the role only (D-131).
- Sample data in §6.1 is synthetic; it contains no real personal data (R-04).
- Every diagram keeps a text-version table.

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD-M1-EIMS v1.0 (§6 status lifecycles, §8 rules VR-EIMS-01 to 10 and BR-EIMS-01 to 10, §9.1 Employee, §9.2 Profile change request, §13 volumetrics); PMS-BRD anchor v1.0 (BR-CMN rules, §8.1 volumetrics); PMS-BRD-M5-SUP v1.0 (FR-ADM-101 to 105 audit) | Status lifecycles, data requirements, rules, volumetrics (approved baseline, D-107) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.4 | Ownership (§2.2), conventions (§2.3), common columns (§2.4), common audit entry (§2.5), entity index (§3.2), cross-service data (§5), classification (§6), volumetrics (§7), schema management (§8) |
| 3 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.10 | Functions EIMS0010 to EIMS0200 that use these entities; high-level ER (§3.1.3), status handling (§3.1.4), API inventory (§4.2), error catalogue (§4.5) |
| 4 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 | Data architecture (§12), backups (§12), volumetrics (§17) |
| 5 | Decision log and ADRs | D-01 to D-139; ADR-001 to ADR-006 (ADR-003 identity provider holds passwords) |
| 6 | API contract `contracts/openapi/eims-v1.yaml` (planned) | EIMS API schemas; EIMS publishes no events |

### 2.2 Entity list

| # | Entity | Type | Purpose | Status |
| --- | --- | --- | --- | --- |
| 1 | EMPLOYEE | Master | The employee and their profile: always the last approved profile (or the first profile before approval), Admin-owned fields, role copy, Active / Inactive (BRD §9.1, D-70, D-131) | Approved |
| 2 | PROFILE_CHANGE_REQUEST | Transaction | A change of the employee-editable fields of an approved profile: the full set of requested values and, once approved, the full set of previous values (BRD §9.2, D-136, D-137) | Draft |
| 3 | EMPLOYEE_ID_COUNTER | Control | One row with the last Employee Id number issued; raised inside the onboarding transaction (anchor §2.3, D-126, D-132) | Draft |
| – | AUDIT_ENTRY | History | Defined in the anchor §2.5; EIMS records and fields audited in §3.3 | Defined in the anchor |

Not EIMS entities: user account, role assignment, credentials and sessions (identity provider, ADR-003); the temporary password (never stored, D-132); the approver of a waiting item (resolved at read time, D-123 (5)).

## 3. Database design

### 3.1 EMPLOYEE (Approved)

**Purpose:** One row per employee: the Employee Id, the profile (always the last approved profile, or the first profile before its approval – D-70, BR-CMN-11), the Admin-owned fields, the role copy (D-131) and Active / Inactive. Created by EIMS0020 (Employee Id from EIMS0030); updated by EIMS0040 (Admin-owned fields), EIMS0050 (deactivate), EIMS0080 to EIMS0100 (profile draft, submit, withdraw), EIMS0150 and EIMS0160 (profile decision; change request applied); read by EIMS0010, EIMS0060, EIMS0070, EIMS0110 to EIMS0140 and EIMS0170 to EIMS0200.

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| id | uuid | N | PK | generated by the service | Surrogate key (anchor §2.3); APIs and other services address an employee by employee_id |
| employee_id | varchar(7) | N | UK | from EMPLOYEE_ID_COUNTER | `EMP` + 4 digits (BR-EIMS-01); never changed, deleted or reused (FR-EIMS-040, D-71); sign-in user name and the key other services hold (anchor §2.2) |
| first_name | varchar(50) | Y | | | VR-EIMS-07; set by the Admin at creation, then by the employee; required on create and submit (VR-EIMS-10) |
| middle_name | varchar(50) | Y | | | VR-EIMS-07 |
| last_name | varchar(50) | Y | | | As first_name |
| father_name | varchar(100) | Y | | | VR-EIMS-07; sensitive – personal (D-71) |
| mother_name | varchar(100) | Y | | | VR-EIMS-07; sensitive – personal |
| date_of_birth | date | Y | | | VR-EIMS-01 (18 on the date of joining, checked by the service); sensitive – personal |
| place_of_birth | varchar(100) | Y | | | VR-EIMS-07; sensitive – personal |
| country_of_birth | char(2) | Y | | | ISO 3166-1 alpha-2 code (D-135); the allowed list is the enumeration of the EIMS contract, the database checks the format only; sensitive – personal |
| date_of_joining | date | N | | | Admin-owned; VR-EIMS-04, BR-EIMS-05 (INT-09 check by EIMS0040) |
| last_employer | varchar(100) | Y | | | VR-EIMS-07 |
| address_line1 | varchar(100) | Y | | | VR-EIMS-07; sensitive – personal |
| address_line2 | varchar(100) | Y | | | VR-EIMS-07; sensitive – personal |
| city | varchar(100) | Y | | | VR-EIMS-07; sensitive – personal |
| state | varchar(100) | Y | | | VR-EIMS-07; sensitive – personal |
| country | char(2) | Y | | | Address country, ISO 3166-1 alpha-2 (D-135); `IN` selects the 6-digit PIN rule of VR-EIMS-08; sensitive – personal |
| zip_code | varchar(10) | Y | | | VR-EIMS-08 (format checked by the service on submit); sensitive – personal |
| email | varchar(254) | Y | UK (lower) | | VR-EIMS-02; stored as entered, unique ignoring case across active and inactive employees (D-132, D-140); set by the Admin at creation, then by the employee; sensitive – personal |
| mobile_number | varchar(10) | Y | | | VR-EIMS-03 (10 digits, checked on submit; not unique); sensitive – personal |
| manager_id | varchar(7) | Y | FK, IDX | | Employee Id of the manager; empty only for the top-level employee (BR-CMN-01, VR-EIMS-05); Admin-owned; kept when the employee is deactivated |
| role | varchar(20) | N | | | Copy of the identity-provider role: `EMPLOYEE`, `MANAGER` (D-131); written only by EIMS0020 (with UM0010) and EIMS0040 (with UM0050); not part of profile approval (BR-EIMS-09) |
| hourly_wage_rate | numeric(12,2) | N | | | INR, greater than 0, 2 decimals (VR-EIMS-06); Admin-owned; sensitive – pay; read by SMS through INT-05 (EIMS0190) |
| status | varchar(20) | N | | `DRAFT` | Profile status (common column): `DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED` (BRD §6.1) |
| submitted_at | timestamptz | Y | | | When the profile was last submitted (BRD §9.1 "Submitted Date"); set on every submit and resubmit, kept on withdraw (D-140) |
| approver_id, approved_at, remarks | common columns (anchor §2.4) | Y | | | Profile decision (EIMS0150, EIMS0160); cleared by a submit or resubmit (D-135), the audit keeps the earlier values |
| is_active | boolean | N | | true | Common column: true = Active, false = Inactive (BRD §6.2); set false only by EIMS0050; never back to true in the POC (BR-EIMS-07) |
| created_by, created_at, updated_by, updated_at, row_version | common columns (anchor §2.4) | | | | created_by is the Admin user name; row_version 1 on creation, + 1 per change |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_employee | PK | id | Surrogate key |
| uk_employee_employee_id | UK | employee_id | One row per Employee Id; target of the references inside eims (D-140) |
| uk_employee_email | UK (unique index on an expression) | lower(email) | Email unique ignoring case across all employees, active and inactive – backstop of VR-EIMS-02 (D-132); empty emails do not clash |
| uk_employee_top_level | UK (partial unique index) | (manager_id is null), where manager_id is null and is_active | At most one active top-level employee – backstop of VR-EIMS-05 (D-104, D-133); inactive former top-level employees are not counted |
| fk_employee_employee | FK | manager_id → employee (employee_id) | Manager is an existing employee; no delete, so never dangling |
| ck_employee_employee_id | CHECK | employee_id | Matches `EMP` followed by 4 digits |
| ck_employee_manager_id | CHECK | manager_id, employee_id | manager_id differs from employee_id (no self-reporting); longer loops are checked by the service under the chain locks (EIMS0040) |
| ck_employee_role | CHECK | role | `EMPLOYEE`, `MANAGER` |
| ck_employee_status | CHECK | status | `DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED` |
| ck_employee_hourly_wage_rate | CHECK | hourly_wage_rate | Greater than 0 |
| ck_employee_country_of_birth, ck_employee_country | CHECK | country_of_birth, country | Two upper-case letters when filled |
| ix_employee_manager_id | IDX | manager_id | Direct reports: manager data scope (EIMS0010), approvees and approver scope (EIMS0140 to EIMS0180, EIMS0200), active-report checks (EIMS0040, EIMS0050), reporting-line walk |

Rules left to the service, because they need today's date, another field's content or another database: VR-EIMS-01 and 04 (dates), VR-EIMS-03 and 08 (formats, checked on submit only), VR-EIMS-05 eligibility and loops, VR-EIMS-10 completeness, BR-EIMS-05 (INT-09). No index serves search, sort or the most recently created employees: a few hundred rows are scanned (D-140, EIMS0010 note 3).

**Relationships**

| Related entity | Cardinality | Via column | Same service / cross-service |
| --- | --- | --- | --- |
| EMPLOYEE (manager) | 0..n : 0..1 | manager_id → employee_id | Same (eims), foreign key |
| PROFILE_CHANGE_REQUEST | 1 : 0..n (at most one open) | profile_change_request.employee_id | Same (eims), foreign key (§3.2) |
| EMPLOYEE_ID_COUNTER | issues employee_id | – (value, no key) | Same (eims) |
| AUDIT_ENTRY | 1 : 0..n | record_type `EMPLOYEE` / `USER_ACCOUNT`, record_id = employee_id | Same (eims), no foreign key (anchor §2.5) |
| ATTENDANCE, LEAVE_REQUEST, SALARY_RECORD | 1 : 0..n | employee_id held in ams, lms, sms | Cross-service, no foreign key; resolved through INT-03, INT-04, INT-05 (anchor §2.2, §5) |
| User account (identity provider) | 1 : 1 | user name = employee_id | Cross-system (INT-08); role and enabled state set by EIMS (D-131 to D-134) |

**Data classification** (classes of anchor §6)

| Column(s) | Classification | Protection |
| --- | --- | --- |
| father_name, mother_name, date_of_birth, place_of_birth, country_of_birth, address_line1, address_line2, city, state, country, zip_code, email, mobile_number | Sensitive – personal (D-71) | Returned only within the data scope: the employee (own), the manager for direct reports, the Admin for all employees; never logged; storage encryption, no field-level encryption |
| hourly_wage_rate | Sensitive – pay (D-71) | Admin read and write; the employee reads their own rate; never returned to a manager (BR-EIMS-10, EIMS0010, EIMS0140); SMS reads it with its service token only (INT-05); never logged |
| employee_id, names, last_employer, date_of_joining, manager_id, role, status, submitted_at, workflow and common columns | Internal | Within the data scope; Employee Id may appear in logs; remarks never logged (Part01 §10.8) |

**Volumetrics & retention:** about 100 rows at go-live, onboarded one by one (D-104); growth about 0 (replacements only); about 100 plus inactive leavers after 3 years; under 1 MB. Never deleted (BR-CMN-06); no archival.

**Notes:**

1. **Last approved profile (D-70, D-130 (4)).** While a profile change request is open, EMPLOYEE keeps the approved values; EIMS0150 writes the requested values here when it approves the request (§3.2). The profile status stays `APPROVED`.
2. **Status handling.** The status and `is_active` transitions of BRD §6.1 and §6.2 are made by the functions of PMS-HLD-Part02-M1-EIMS §3.1.4, each with the version check on row_version; the database checks only the allowed codes.
3. **Concurrency (D-132, D-133, D-136).** Row locks: the counter row for onboarding; the employee's own row for profile actions, change-request start and decisions; the rows of the employee and the new manager's chain in Employee Id order for a manager change. The unique indexes above are the backstops if a lock is ever missed.
4. **Inactive employees.** Read only for every function (D-133, OI-P02M1-02); no database rule, because the Admin can still decide items waiting for an inactive employee's approver (D-104, D-137).
5. **Not stored.** The temporary password (D-132), the approver of a waiting profile (resolved at read time, D-123 (5)) and the manager's name (read through the manager_id reference).

### 3.2 PROFILE_CHANGE_REQUEST

(To be drafted.)

### 3.3 EMPLOYEE_ID_COUNTER and audit list

(To be drafted.)

## 4. ER diagram

(To be drafted.)

## 5. Module volumetrics & retention

(To be drafted.)

## 6. Appendix

### 6.1 Sample data

(To be drafted.)

### 6.2 Open items

(To be drafted.)
