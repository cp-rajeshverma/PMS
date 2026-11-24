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

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 24-Nov-2026 | §1–§2 approved (D-140) |
| Product owner | Rajesh Verma | 24-Nov-2026 | §1–§2 approved (D-140) |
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
| 1 | EMPLOYEE | Master | The employee and their profile: always the last approved profile (or the first profile before approval), Admin-owned fields, role copy, Active / Inactive (BRD §9.1, D-70, D-131) | Draft |
| 2 | PROFILE_CHANGE_REQUEST | Transaction | A change of the employee-editable fields of an approved profile: the full set of requested values and, once approved, the full set of previous values (BRD §9.2, D-136, D-137) | Draft |
| 3 | EMPLOYEE_ID_COUNTER | Control | One row with the last Employee Id number issued; raised inside the onboarding transaction (anchor §2.3, D-126, D-132) | Draft |
| – | AUDIT_ENTRY | History | Defined in the anchor §2.5; EIMS records and fields audited in §3.3 | Defined in the anchor |

Not EIMS entities: user account, role assignment, credentials and sessions (identity provider, ADR-003); the temporary password (never stored, D-132); the approver of a waiting item (resolved at read time, D-123 (5)).

## 3. Database design

(§3.1 EMPLOYEE, §3.2 PROFILE_CHANGE_REQUEST and §3.3 EMPLOYEE_ID_COUNTER with the audit list follow, one review each.)

## 4. ER diagram

(To be drafted.)

## 5. Module volumetrics & retention

(To be drafted.)

## 6. Appendix

### 6.1 Sample data

(To be drafted.)

### 6.2 Open items

(To be drafted.)
