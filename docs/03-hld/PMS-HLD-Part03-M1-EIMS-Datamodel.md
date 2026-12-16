# PMS – HLD Part03-M1: Employee Information Management System (EIMS) Data Model

Document ID: PMS-HLD-Part03-M1-EIMS-Datamodel-v1.4
Module: Employee Information Management System (EIMS) – EIMS service, database `eims`
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 24-Nov-2026 | Rajesh Verma | First draft of §1–§2, based on PMS-BRD-M1-EIMS v1.0 (D-107), PMS-HLD-Part03-Datamodel v1.0 rev 0.4 and PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.10; EIMS data-model design answers of 24 Nov 2026 (D-140) |
| 1.0 | 0.2 | 24-Nov-2026 | Rajesh Verma | §3.1 EMPLOYEE drafted: 33 columns, unique keys on Employee Id, email (ignoring case) and the one active top-level employee, manager self-reference, checks, index on manager_id, classification (D-141) |
| 1.0 | 0.3 | 24-Nov-2026 | Rajesh Verma | §3.2 PROFILE_CHANGE_REQUEST drafted: requested and previous value sets as typed columns, owner foreign key, one open request per employee as a partial unique key, index on owner and status, classification (D-142) |
| 1.0 | 0.4 | 24-Nov-2026 | Rajesh Verma | §3.3 EMPLOYEE_ID_COUNTER (one row, 0 to 9999, created at 0 by the migrations) and the EIMS audit list against the anchor AUDIT_ENTRY drafted (D-143) |
| 1.0 | 0.5 | 24-Nov-2026 | Rajesh Verma | §4 ER diagram, §5 volumetrics, §6 sample data, open item OI-P03M1-01 and items brought forward drafted; all sections drafted (D-144) |
| 1.0 | 0.6 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): current revisions in the reference documents |
| 1.0 | 0.7 | 09-Dec-2026 | Rajesh Verma | Open item OI-P03M1-01 prepared for the business in PMS-HLD-Open-Items-Note §6 (recommendation A – 254 characters, decision by 10 Dec 2026); still open (D-196) |
| 1.0 | 0.8 | 09-Dec-2026 | Rajesh Verma | Alignment with the 12 standards (D-198 to D-209) and no foreign keys (D-201): the manager and change-request owner references are checked by the service and indexed, the two foreign-key constraints and the FK marks in the column tables and ER diagram removed; Ref values name the written standards |
| 1.0 | 0.9 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): OI-P03M1-01 closed (email up to 254 characters); OI-P02M1-02 and 03 shown as closed |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.1 (D-218): BRD reference updated to the approved baseline v1.1 (D-217); no design change |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.2 (D-227): BRD reference updated to v1.5 (D-225); no design change |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.3 (D-229): BRD reference updated to v1.6; no design change |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.4 (D-234): no design change |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 24-Nov-2026 | §1–§2 approved (D-140); §3.1 EMPLOYEE approved (D-141); §3.2 PROFILE_CHANGE_REQUEST approved (D-142); §3.3 EMPLOYEE_ID_COUNTER and audit list approved (D-143); §4–§6 approved, all sections reviewed (D-144) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 24-Nov-2026 | §1–§2 approved (D-140); §3.1 EMPLOYEE approved (D-141); §3.2 PROFILE_CHANGE_REQUEST approved (D-142); §3.3 EMPLOYEE_ID_COUNTER and audit list approved (D-143); §4–§6 approved, all sections reviewed (D-144) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Data / DB lead | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction

This document defines the entities owned by the Employee Information Management System (EIMS) service in the `eims` database: columns, keys, constraints, relationships, classification, volumetrics and retention. Conventions, common columns (§2.4), the common audit entry (§2.5), data ownership and cross-service consistency are in the Part03 anchor and are not repeated here. This is the first module data-model document; AMS, LMS, SMS and SUP follow its structure and depth.

Reading rules:

- Business statuses and transitions stay in PMS-BRD-M1-EIMS §6; this document defines only how they are stored. The functions that read and write each entity are in PMS-HLD-Part02-M1-EIMS-Functional (§3.2.n.5.6 of each function) and are referenced by function id.
- Column types are those of the chosen database, PostgreSQL 18 (anchor §2, D-115); constraint and index names follow anchor §2.3. Common columns are listed in each entity table as "common columns (anchor §2.4)" and only described where this module adds a rule.
- Columns are defined only here (D-43); no foreign key is used (D-201): a reference inside `eims` is checked by the service in the same local transaction and indexed (anchor §2.3).
- AUDIT_ENTRY is defined once in the anchor §2.5; §3.3 lists only which EIMS records and fields are audited.
- User accounts, roles, passwords and sessions live in the identity provider and are not EIMS entities (anchor §2.2, ADR-003). EMPLOYEE holds a copy of the role only (D-131).
- Sample data in §6.1 is synthetic; it contains no real personal data (R-04).
- Every diagram keeps a text-version table.

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD-M1-EIMS v1.6 (§6 status lifecycles, §8 rules VR-EIMS-01 to 10 and BR-EIMS-01 to 10, §9.1 Employee, §9.2 Profile change request, §13 volumetrics); PMS-BRD anchor v1.6 (BR-CMN rules, §8.1 volumetrics); PMS-BRD-M5-SUP v1.6 (FR-ADM-101 to 105 audit) | Status lifecycles, data requirements, rules, volumetrics (approved baseline, D-217) |
| 2 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 | Ownership (§2.2), conventions (§2.3), common columns (§2.4), common audit entry (§2.5), entity index (§3.2), cross-service data (§5), classification (§6), volumetrics (§7), schema management (§8) |
| 3 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.16 | Functions EIMS0010 to EIMS0200 that use these entities; high-level ER (§3.1.3), status handling (§3.1.4), API inventory (§4.2), error catalogue (§4.5) |
| 4 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Data architecture (§12), backups (§12), volumetrics (§17) |
| 5 | Decision log and ADRs | D-01 to D-144; ADR-001 to ADR-006 (ADR-003 identity provider holds passwords) |
| 6 | API contract `contracts/openapi/eims-v1.yaml` (planned) | EIMS API schemas; EIMS publishes no events |

### 2.2 Entity list

| # | Entity | Type | Purpose | Status |
| --- | --- | --- | --- | --- |
| 1 | EMPLOYEE | Master | The employee and their profile: always the last approved profile (or the first profile before approval), Admin-owned fields, role copy, Active / Inactive (BRD §9.1, D-70, D-131) | Approved |
| 2 | PROFILE_CHANGE_REQUEST | Transaction | A change of the employee-editable fields of an approved profile: the full set of requested values and, once approved, the full set of previous values (BRD §9.2, D-136, D-137) | Approved |
| 3 | EMPLOYEE_ID_COUNTER | Control | One row with the last Employee Id number issued; raised inside the onboarding transaction (anchor §2.3, D-126, D-132) | Approved |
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
| manager_id | varchar(7) | Y | IDX | | Employee Id of the manager; empty only for the top-level employee (BR-CMN-01, VR-EIMS-05); Admin-owned; kept when the employee is deactivated |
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
| uk_employee_employee_id | UK | employee_id | One row per Employee Id; target of the references inside eims, checked by the service (D-140, D-201) |
| uk_employee_email | UK (unique index on an expression) | lower(email) | Email unique ignoring case across all employees, active and inactive – backstop of VR-EIMS-02 (D-132); empty emails do not clash |
| uk_employee_top_level | UK (partial unique index) | (manager_id is null), where manager_id is null and is_active | At most one active top-level employee – backstop of VR-EIMS-05 (D-104, D-133); inactive former top-level employees are not counted |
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
| EMPLOYEE (manager) | 0..n : 0..1 | manager_id → employee_id | Same (eims), application check (D-201) |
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

### 3.2 PROFILE_CHANGE_REQUEST (Approved)

**Purpose:** One row per change of an approved profile's employee-editable fields: the full set of requested values (D-136) and, once approved, the full set of previous values (D-137). Created and saved by EIMS0110; submitted by EIMS0120; withdrawn by EIMS0130; approved (values applied to EMPLOYEE) by EIMS0150 and rejected by EIMS0160; read by EIMS0070, EIMS0140 and EIMS0200.

| Column | Type | Null | Key | Default | Notes (allowed values, rule ref, source) |
| --- | --- | --- | --- | --- | --- |
| id | uuid | N | PK | generated by the service | Surrogate key; the request id in the approver's APIs (API-EIMS-17, 19, 21) |
| employee_id | varchar(7) | N | IDX | | Owner (BRD §9.2); Employee Id referencing EMPLOYEE, checked by the service (D-140, D-201); set from the token at start, never changed |
| first_name, middle_name, last_name | varchar(50) | Y | | | Requested values – same type, length and rules as on EMPLOYEE (§3.1; VR-EIMS-07); pre-filled from the approved profile at start (EIMS0110) |
| father_name, mother_name, place_of_birth, last_employer, address_line1, address_line2, city, state | varchar(100) | Y | | | Requested values (VR-EIMS-07) |
| date_of_birth | date | Y | | | Requested value (VR-EIMS-01) |
| country_of_birth, country | char(2) | Y | | | Requested values, ISO 3166-1 alpha-2 (D-135) |
| zip_code | varchar(10) | Y | | | Requested value (VR-EIMS-08 on submit) |
| email | varchar(254) | Y | | | Requested value (VR-EIMS-02): uniqueness checked by the service at submit and again at approval; the EMPLOYEE key `uk_employee_email` is the backstop when the value is applied (D-136, D-137) |
| mobile_number | varchar(10) | Y | | | Requested value (VR-EIMS-03 on submit) |
| prev_first_name … prev_mobile_number | as the requested column | Y | | | Previous values: the 17 columns above with the `prev_` prefix (prev_first_name, prev_middle_name, prev_last_name, prev_father_name, prev_mother_name, prev_date_of_birth, prev_place_of_birth, prev_country_of_birth, prev_last_employer, prev_address_line1, prev_address_line2, prev_city, prev_state, prev_country, prev_zip_code, prev_email, prev_mobile_number); the full set of approved values the request replaced, copied by EIMS0150 in the approval transaction; empty until then and for requests never approved (BRD §9.2, D-137, D-140) |
| status | varchar(20) | N | IDX | `DRAFT` | Common column: `DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED`, `WITHDRAWN` (BRD §6.3); `APPROVED` and `WITHDRAWN` are closed |
| submitted_at | timestamptz | Y | | | When the request was last submitted (BRD §9.2); set on every submit and resubmit, kept on withdraw (D-140) |
| approver_id, approved_at, remarks | common columns (anchor §2.4) | Y | | | Decision (EIMS0150, EIMS0160); cleared by a resubmit (D-135, D-136), the audit keeps the earlier values |
| is_active | boolean | N | | true | Common column; stays true – a withdrawn request is a status, not a soft delete (BRD §6.3) |
| created_by, created_at, updated_by, updated_at, row_version | common columns (anchor §2.4) | | | | created_by is the owner's Employee Id; updated_by the owner or the deciding approver |

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_profile_change_request | PK | id | Surrogate key |
| uk_profile_change_request_open | UK (partial unique index) | employee_id, where status in (`DRAFT`, `SUBMITTED`, `REJECTED`) | At most one open request per employee – backstop of BR-EIMS-03 behind the lock on the own EMPLOYEE row (D-136) |
| ck_profile_change_request_status | CHECK | status | `DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED`, `WITHDRAWN` |
| ck_profile_change_request_country_of_birth, _country, _prev_country_of_birth, _prev_country | CHECK | the four country columns | Two upper-case letters when filled |
| ix_profile_change_request_employee_id_status | IDX | employee_id, status | Open request of the caller (EIMS0070, EIMS0110 to EIMS0130); submitted requests of the approvees (EIMS0140, EIMS0200 approval items) |

As on EMPLOYEE, format, date and completeness rules stay in the service (D-141); "at least one changed value" (D-72) is computed by the service against EMPLOYEE and not stored (D-136).

**Relationships**

| Related entity | Cardinality | Via column | Same service / cross-service |
| --- | --- | --- | --- |
| EMPLOYEE (owner) | 0..n : 1 (at most one open) | employee_id → employee.employee_id | Same (eims), application check (D-201) |
| EMPLOYEE (approver) | 0..n : 0..1 | approver_id (Employee Id or Admin user name, stored with the decision only) | Same (eims), no foreign key – the Admin is not an employee (anchor §2.3, D-123 (5)) |
| AUDIT_ENTRY | 1 : 0..n | record_type `PROFILE_CHANGE_REQUEST`, record_id = id | Same (eims), no foreign key (anchor §2.5) |

**Data classification**

| Column(s) | Classification | Protection |
| --- | --- | --- |
| Requested and previous values | As the EMPLOYEE field each value belongs to (§3.1, anchor §6): names and last employer Internal, the other 13 values Sensitive – personal | Owner; the owner's current manager, or the Admin for the top-level employee's requests (BRD §4.2, D-137); never logged |
| employee_id, status, submitted_at, workflow and common columns | Internal | As above; remarks never logged |

No pay field: the hourly wage rate and the other Admin-owned fields are never part of a request (BR-EIMS-04).

**Volumetrics & retention:** none at go-live; about 50 a year (BRD §13), about 150 after 3 years; under 1 MB. Never deleted (BR-CMN-06); approved and withdrawn requests are kept for history; no archival.

**Notes:**

1. **Life of a row.** Start copies the 17 approved values from EMPLOYEE into the requested columns (version 1); saves change requested values; approval, under the lock of the owner's EMPLOYEE row and then the request, copies the 17 current approved values into the `prev_` columns, writes the requested values to EMPLOYEE and sets the request `APPROVED` with approver and decision time (D-137). Approved requests show the previous values, so the history reads without the audit (EIMS0140).
2. **No stored approver while waiting.** A manager change moves a submitted request to the new manager at once (FR-EIMS-017, XF-08); approver_id is written only with the decision (D-123 (5)).
3. **Comparison base.** `changedFields` is computed at every read and on submit against EMPLOYEE; while a request is open the employee-editable fields of EMPLOYEE change only through it (D-136), so no copy of the base is stored.
4. **Two column sets, not jsonb (D-140).** The same types, lengths and checks as EMPLOYEE apply to both sets; jsonb stays limited to the outbox event (anchor §2.3).

### 3.3 EMPLOYEE_ID_COUNTER (Approved) and audit list

#### 3.3.1 EMPLOYEE_ID_COUNTER

**Purpose:** One control row holding the last Employee Id number issued (anchor §2.3, D-126). Read and raised under a row lock by EIMS0030 inside the onboarding transaction of EIMS0020, so a rolled-back onboarding leaves no gap and onboardings wait on each other (D-132).

| Column | Type | Null | Key | Default | Notes |
| --- | --- | --- | --- | --- | --- |
| id | smallint | N | PK | 1 | Always 1: one row only |
| last_number | integer | N | | 0 | Last number issued; the next Employee Id is `EMP` + (last_number + 1) padded to 4 digits (BR-EIMS-01) |

System table: none of the common columns, no row_version (anchor §2.3, §2.4).

**Constraints & indexes**

| Name | Type | Columns | Purpose |
| --- | --- | --- | --- |
| pk_employee_id_counter | PK | id | One row |
| ck_employee_id_counter_id | CHECK | id | id = 1 |
| ck_employee_id_counter_last_number | CHECK | last_number | 0 to 9999 – the range of `EMP` + 4 digits |

**Relationships:** issues the employee_id of EMPLOYEE (value only, no key). **Classification:** Internal. **Volumetrics & retention:** 1 row, created at 0 by the eims migrations (anchor §8), never deleted; not audited (D-140).

**Notes:**

1. **Raise.** In the onboarding transaction: lock the row, add 1, build the Employee Id, insert EMPLOYEE; the commit follows the identity-provider call (D-132). A rollback restores the previous number.
2. **Ceiling.** EMP9999 is the last Id; one more raise breaks `ck_employee_id_counter_last_number`, the onboarding rolls back with EIMS-SYS-001 and nothing is lost. With about 100 employees and 0 % growth (BRD §13) this is not reached; widening the Id is a later release (D-140).
3. **Restore.** The counter and EMPLOYEE are in the same database and are restored to the same point, so the counter never falls below the highest restored Employee Id (anchor §8). Identity-provider accounts created after the backup point are OI-P02M1-01 (procedure in docs/04-standards/PMS-STD-04-Database-and-Data.md, STD-DB-24, closed by D-201, with PMS-HLD-Part02-M5-SUP); no column is needed for it (D-140).

#### 3.3.2 Audit list (AUDIT_ENTRY, anchor §2.5)

AUDIT_ENTRY is defined in the anchor §2.5 and not repeated. EIMS writes the entries below in the same local transaction as the change, one per changed field; `process` is the API id of the function, `changed_by` the acting Employee Id or Admin user name (D-140).

| Record type | record_id | Field (`field`) | Written when (process) | Values |
| --- | --- | --- | --- | --- |
| EMPLOYEE | employee_id | `created`, then one entry per initial value | Onboarding (API-EIMS-02) | Old value empty; initial values incl. role, manager_id and hourly_wage_rate |
| EMPLOYEE | employee_id | The 17 employee-editable columns | Profile draft and submit (API-EIMS-08, 09); change request applied at approval (API-EIMS-19) | Old and new value; sensitive values in full (FR-ADM-104) |
| EMPLOYEE | employee_id | date_of_joining, manager_id, role, hourly_wage_rate | Admin-owned fields (API-EIMS-04) | Old and new value |
| EMPLOYEE | employee_id | `status`, with `remarks` when set | Submit, withdraw, approve, reject (API-EIMS-09, 10, 18, 20) | Old and new status; rejection remarks |
| EMPLOYEE | employee_id | is_active | Deactivation (API-EIMS-05) | true → false |
| PROFILE_CHANGE_REQUEST | id | `created`, then one entry per initial requested value | Start (API-EIMS-12) | Old value empty |
| PROFILE_CHANGE_REQUEST | id | The 17 requested-value columns | Draft and submit (API-EIMS-13, 14) | Old and new value |
| PROFILE_CHANGE_REQUEST | id | `status`, with `remarks` when set | Submit, withdraw, approve, reject (API-EIMS-14, 15, 19, 21) | Old and new status; rejection remarks |
| USER_ACCOUNT | employee_id | `created` with the role | Onboarding with UM0010 (API-EIMS-02) | Role; never a password |
| USER_ACCOUNT | employee_id | role | Role change with UM0050 (API-EIMS-04) | Old and new role |
| USER_ACCOUNT | employee_id | enabled | Deactivation with UM0040 (API-EIMS-05) | true → false |
| USER_ACCOUNT | employee_id | `password-reset` | Reset with UM0030 (API-EIMS-06) | No old or new value (FR-ADM-104, D-134) |

Not audited (D-140): id; employee_id after creation (never changes); submitted_at, approver_id, approved_at, created_by, created_at, updated_by, updated_at and row_version – the entry's `changed_by` and `changed_at` already record who decided or changed and when; the `prev_` columns of PROFILE_CHANGE_REQUEST – copies of values already audited on EMPLOYEE at approval; EMPLOYEE_ID_COUNTER. The temporary password is never stored, audited or logged (D-132). History extract per record by `ix_audit_entry_record` (anchor §2.5).

## 4. ER diagram

EIMS entities with their keys and main columns (full column lists in §3); entities of other services are stubs with the Employee Id they hold. Dotted lines are cross-service references without a foreign key (anchor §2.2).

```mermaid
erDiagram
  EMPLOYEE |o--o{ EMPLOYEE : "manages (manager_id)"
  EMPLOYEE ||--o{ PROFILE_CHANGE_REQUEST : "has (employee_id)"
  EMPLOYEE_ID_COUNTER ||..o{ EMPLOYEE : "issues employee_id"
  EMPLOYEE ||..o{ AUDIT_ENTRY : "is recorded by"
  PROFILE_CHANGE_REQUEST ||..o{ AUDIT_ENTRY : "is recorded by"
  EMPLOYEE ||..o{ ATTENDANCE : "is referenced by (ams)"
  EMPLOYEE ||..o{ LEAVE_REQUEST : "is referenced by (lms)"
  EMPLOYEE ||..o{ SALARY_RECORD : "is referenced by (sms)"
  EMPLOYEE {
    uuid id PK
    varchar employee_id UK "EMP + 4 digits"
    varchar email UK "unique ignoring case"
    varchar manager_id "empty for the top-level employee"
    date date_of_joining
    varchar role "EMPLOYEE or MANAGER"
    numeric hourly_wage_rate "sensitive pay"
    varchar status "DRAFT SUBMITTED APPROVED REJECTED"
    timestamptz submitted_at
    boolean is_active
    integer row_version
  }
  PROFILE_CHANGE_REQUEST {
    uuid id PK
    varchar employee_id "one open request per employee"
    varchar requested_values "17 columns named as on EMPLOYEE"
    varchar prev_values "17 prev_ columns, filled at approval"
    varchar status "DRAFT SUBMITTED APPROVED REJECTED WITHDRAWN"
    timestamptz submitted_at
    integer row_version
  }
  EMPLOYEE_ID_COUNTER {
    smallint id PK "always 1"
    integer last_number "0 to 9999"
  }
  AUDIT_ENTRY {
    uuid id PK
    varchar record_type "EMPLOYEE PROFILE_CHANGE_REQUEST USER_ACCOUNT"
    varchar record_id "employee_id or request id"
  }
  ATTENDANCE {
    varchar employee_id "stub, ams"
  }
  LEAVE_REQUEST {
    varchar employee_id "stub, lms"
  }
  SALARY_RECORD {
    varchar employee_id "stub, sms"
  }
```

**Text version of the diagram**

| Entity | Related entity | Relationship (verb) | Cardinality | Same / cross-service |
| --- | --- | --- | --- | --- |
| EMPLOYEE | EMPLOYEE | reports to (manager_id → employee_id); empty only for the one active top-level employee | 0..n : 0..1 | Same (eims), application check and index `ix_employee_manager_id` (D-201) |
| PROFILE_CHANGE_REQUEST | EMPLOYEE | is raised for (employee_id); at most one open request | 0..n : 1 | Same (eims), application check and index `ix_profile_change_request_employee_id_status` (D-201) |
| EMPLOYEE_ID_COUNTER | EMPLOYEE | issues the employee_id (value only) | 1 : 0..n | Same (eims), no key |
| AUDIT_ENTRY | EMPLOYEE, PROFILE_CHANGE_REQUEST, user account | records each change (record_type, record_id) | 0..n : 1 | Same (eims), no foreign key (anchor §2.5) |
| ATTENDANCE, LEAVE_REQUEST, SALARY_RECORD | EMPLOYEE | belong to (employee_id held in ams, lms, sms) | 0..n : 1 | Cross-service, no foreign key; read through INT-03 to INT-05 (anchor §5) |
| User account (identity provider) | EMPLOYEE | has the user name employee_id | 1 : 1 | Cross-system (INT-08); not stored in eims |

## 5. Module volumetrics & retention

Figures from PMS-BRD-M1-EIMS §13 and the anchor §7 (about 100 employees, 0 % growth, 20 % headroom).

| Entity | Initial volume | Growth (per month) | 3-year volume | Retention | Archival / purge approach |
| --- | --- | --- | --- | --- | --- |
| EMPLOYEE | About 100, onboarded one by one at go-live (D-104) | About 0 (replacements only) | About 100 plus inactive leavers | Never deleted (BR-CMN-06) | None |
| PROFILE_CHANGE_REQUEST | 0 | About 4 | About 150 | Never deleted | None |
| EMPLOYEE_ID_COUNTER | 1 row (created at 0) | 0 | 1 row | Kept | None |
| AUDIT_ENTRY (eims part) | 0 | Go-live: about 30 entries per onboarded and approved employee (estimate: initial values, completed profile, status changes); then mainly change requests and Admin changes | Small share of the anchor's 1.5 million (mostly attendance and salary) | As long as the record (FR-ADM-103) | None |

The eims database stays well below 10 MB in year 3; no archival is needed (Part01 §17).

## 6. Appendix

### 6.1 Sample data – onboarding to an approved address change

Synthetic data only (R-04). Times in IST; stored in UTC.

| # | When | Action / actor | Entities affected |
| --- | --- | --- | --- |
| 1 | Install | Migrations create the counter row | EMPLOYEE_ID_COUNTER last_number 0 |
| 2 | 02-Jan-2027 10:00 | Admin `pmsadmin` onboards Kiran Sample, Manager, top-level (API-EIMS-02) | Counter 0 → 1; EMPLOYEE EMP0001 DRAFT, role MANAGER, manager_id empty, version 1; AUDIT_ENTRY EMPLOYEE `created` + initial values, USER_ACCOUNT `created` |
| 3 | 02-Jan-2027 10:10 | Admin onboards Ravi Test, Employee, manager EMP0001 (API-EIMS-02) | Counter 1 → 2; EMPLOYEE EMP0002 DRAFT, manager_id EMP0001 |
| 4 | 03-Jan-2027 09:30 | Ravi completes and submits his profile (API-EIMS-09) | EMP0002 SUBMITTED, submitted_at set, version 1 → 2; audit of changed fields and `status` |
| 5 | 03-Jan-2027 15:00 | Kiran approves (API-EIMS-18) | EMP0002 APPROVED, approver_id EMP0001, approved_at set, version 3; audit `status` |
| 6 | 10-Mar-2027 11:00 | Ravi starts a change request and edits city and zip (API-EIMS-12, 13) | PROFILE_CHANGE_REQUEST r-1 DRAFT with the 17 approved values pre-filled, then city and zip_code changed; `uk_profile_change_request_open` now holds EMP0002 |
| 7 | 10-Mar-2027 11:05 | Ravi submits (API-EIMS-14) | r-1 SUBMITTED, submitted_at set |
| 8 | 11-Mar-2027 10:00 | Kiran approves (API-EIMS-19) | r-1 APPROVED, `prev_` columns filled with the approved values (city Pune, zip 411001); EMP0002 city and zip_code updated, still APPROVED, version + 1; audit EMPLOYEE city, zip_code (process API-EIMS-19) and request `status` |

Rows after step 8 (selected columns):

| Table | Row |
| --- | --- |
| EMPLOYEE_ID_COUNTER | id 1, last_number 2 |
| EMPLOYEE | EMP0001 · Kiran Sample · role MANAGER · manager_id – · status DRAFT · is_active true |
| EMPLOYEE | EMP0002 · Ravi Test · role EMPLOYEE · manager_id EMP0001 · city Nashik · zip_code 422001 · country IN · hourly_wage_rate 250.00 · status APPROVED · approver_id EMP0001 · is_active true |
| PROFILE_CHANGE_REQUEST | r-1 · employee_id EMP0002 · city Nashik · zip_code 422001 · prev_city Pune · prev_zip_code 411001 · status APPROVED · approver_id EMP0001 · submitted_at 10-Mar-2027 11:05 |

Kiran's own profile, as the top-level employee's, is reviewed by the Admin (BRD §4.2). A second start by Ravi while r-1 was open would have been refused by the service (EIMS-BUS-007) and, failing that, by `uk_profile_change_request_open`.

### 6.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-P03M1-01 | PMS-BRD-M1-EIMS VR-EIMS-02 gives no maximum length for the email; the design uses 254 characters (D-140). Length added to VR-EIMS-02 in the BRD | HR Manager / product owner – PMS-HLD-Open-Items-Note §6, option A, decided 9 Dec 2026 | Closed (D-213): 254 characters; the BRD (VR-EIMS-02) states the length |

### 6.3 Items brought forward

Not in the template; records how this document settled the items handed over by its prompt (as in the Part02 and Part03 documents).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) Role copy on EMPLOYEE | D-131; Part02-M1 EIMS0010 note 2 | `role` varchar(20) NOT NULL, EMPLOYEE or MANAGER, written only by EIMS0020 and EIMS0040 – §3.1 (D-140, D-141); Part02-M1 §3.1.3 corrected (rev 0.11) |
| (b) Requested and previous values | D-136, D-137 | Two typed column sets on PROFILE_CHANGE_REQUEST, `prev_` prefix for the previous values – §3.2 (D-140, D-142) |
| (c) Database backstops | D-132, D-104, D-136 | `uk_employee_email` on lower(email), `uk_employee_top_level` (partial), `uk_profile_change_request_open` (partial) – §3.1, §3.2 (D-140 to D-142) |
| (d) Submitted time | BRD §9.1, §9.2 | `submitted_at` on both records, set on every submit, kept on withdraw – §3.1, §3.2 (D-140) |
| (e) Manager self-reference | VR-EIMS-05 | manager_id → employee_id checked by the service (no foreign key, D-201), `ix_employee_manager_id`; references inside eims by Employee Id (D-140); anchor §2.3 note (anchor rev 0.5) |
| (f) Indexes | EIMS0010, EIMS0180, EIMS0200 | Minimal plan: `ix_employee_manager_id`, `ix_profile_change_request_employee_id_status` plus the keys; no search or sort index (D-140) |
| (g) Counter layout and start row | Anchor §8 | One row, last_number 0 to 9999, created at 0 by the migrations – §3.3.1 (D-143) |
| (h) Audit list | Anchor §2.5 | §3.3.2 (D-143) |
| OI-P02M1-01 Restore procedure, data side | Part02-M1 §5.2 | No column needed; counter and employees restored together (§3.3.1 note 3); procedure in docs/04-standards/PMS-STD-04-Database-and-Data.md (STD-DB-24, closed by D-201) and PMS-HLD-Part02-M5-SUP |
| OI-P03-03 In-memory copies | Anchor §9.1 | Not an EIMS item; stays with PMS-HLD-Part02-M2-AMS |
| OI-P02M1-02, OI-P02M1-03 | Part02-M1 §5.2 | Closed (D-213); no data-model effect |
