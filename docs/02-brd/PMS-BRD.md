# PMS – Business Requirements Document (BRD) – Anchor

Document ID: PMS-BRD-v1.6
Scope: business context, roles, end-to-end process, cross-module rules and system-wide NFRs; module requirements are in the module BRDs
Project: Payroll Management System (PMS) – proof of concept (POC), Step 3 BRD
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026
Status: Approved baseline v1.6 (D-231)

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 18-Nov-2026 | Rajesh Verma | First draft from UX v1.0 (D-34), BRD v1.0 baseline (D-09) and decisions D-01 to D-54 |
| 1.0 | 0.2 | 18-Nov-2026 | Rajesh Verma | All sections drafted and reviewed section by section (decisions D-55 to D-69); ready for stakeholder review |
| 1.0 | 0.3 | 18-Nov-2026 | Rajesh Verma | Profile change request introduced (D-70): BR-CMN-05, BR-CMN-11, glossary, scope, OBJ-07, C-01, NFR-05, FR-CMN-010 updated; OI-07; future scope for reactivation and pre-boarding; INT-09 (D-73) |
| 1.0 | 0.4 | 18-Nov-2026 | Rajesh Verma | RPT prefix in §2.5; EIMS status in §2.3 and §11 (D-76) |
| 1.0 | 0.5 | 19-Nov-2026 | Rajesh Verma | BR-CMN-10 clarified for draft and rejected attendance; INT-10; OI-08 (D-77) |
| 1.0 | 0.6 | 19-Nov-2026 | Rajesh Verma | AMS status in §2.3 and §11 (D-81) |
| 1.0 | 0.7 | 19-Nov-2026 | Rajesh Verma | Cancelling approved leave added to out of scope (§3.3) and future scope (§13.1) (D-84) |
| 1.0 | 0.8 | 19-Nov-2026 | Rajesh Verma | OI-09 (LMS UX updates); LMS status in §2.3 and §11 (D-88) |
| 1.0 | 0.9 | 19-Nov-2026 | Rajesh Verma | OI-10 (SMS UX updates) (D-90) |
| 1.0 | 0.10 | 19-Nov-2026 | Rajesh Verma | SMS status in §2.3 and §11 (D-94) |
| 1.0 | 0.11 | 20-Nov-2026 | Rajesh Verma | SUP rules (D-97): OI-05 closed; §3.3 SUP row worded technology-neutral; future scope for password history and expiry and a warning before idle timeout (§13.1); OI-11 (SUP UX updates) |
| 1.0 | 0.12 | 20-Nov-2026 | Rajesh Verma | BR-CMN-19 (audit log) and NFR-09 (activity log and observability); OI-11 extended with the error reference (D-101) |
| 1.0 | 0.13 | 20-Nov-2026 | Rajesh Verma | SUP status in §2.3 and §11 (D-102) |
| 1.0 | 0.14 | 20-Nov-2026 | Rajesh Verma | BRD set consistency check (D-103): §2.2 decision range; §2.3 module revisions, SUP approval no longer pending OI-11, OI-12 added for EIMS and LMS; §2.4 Employee Id, Top-level employee, Voided, Reconciliation; §2.5 US and OI prefixes; §4.2 SYS-REC; §5.1 step 4; FR-CMN-004, FR-CMN-015; BR-CMN-05 source; INT-08, JOB-CMN-01; NFR-03; §12 OI-01 to OI-04 and OI-06 updated, OI-12 added |
| 1.0 | 0.15 | 20-Nov-2026 | Rajesh Verma | Business open items decided (D-104): BR-CMN-01 (one top-level employee), BR-CMN-06 (pending items on deactivation), FR-CMN-004 (missing days up to yesterday), R-02, glossary, §3.3 and §13.1 (bulk import Phase 2); OI-02, OI-03, OI-04, OI-12 closed; module status in §2.3 |
| 1.0 | 0.16 | 21-Nov-2026 | Rajesh Verma | UX set v1.1 approved (D-105): §2.2 UX input versions; §4.3 note; FR-CMN-015 source; OI-01, OI-06 to OI-11 closed; module BRD revisions in §2.3 |
| 1.0 | 0.17 | 21-Nov-2026 | Rajesh Verma | Stakeholder review held (D-106): reviewers recorded in §1.2, verdict approved with no comments; HR Manager confirmed the business decisions of D-104; R-07 updated; module BRD revisions in §2.3 |
| 1.0 | 1.0 | 21-Nov-2026 | Rajesh Verma | Approved baseline v1.0 (D-107); later changes only through change requests |
| 1.1 | 0.1 | 09-Dec-2026 | Rajesh Verma | Business decisions of 9 Dec 2026 (D-213, PMS-HLD-Open-Items-Note): BR-CMN-14 and BR-CMN-15 widened; INT-11 added |
| 1.1 | 0.2 | 13-Dec-2026 | Rajesh Verma | Change for baseline v1.1 (D-217): Administrator exception for salary records left without an active approver (D-214) in §4.2 ROLE-ADM, §4.3 note and BR-CMN-14; §2.2 and §2.3 references; §11 rule counts (BR-SMS-14, VR-SMS-05) |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-217); later changes only through change requests |
| 1.1 | 1.1 | 13-Dec-2026 | Rajesh Verma | Reference update only (D-219): §2.2 UX Journey Index and summaries v1.3; no requirement change |
| 1.1 | 1.2 | 13-Dec-2026 | Rajesh Verma | Reference update only, approved (D-220): §5.2 journey UJ-SH-06 Change my password and journey count (UX v1.3); §2.2 UX Journey Index v1.4; no requirement change |
| 1.2 | 0.1 | 13-Dec-2026 | Rajesh Verma | Quality findings applied (D-222): FR-CMN-007, 010, 011 and §4.3 for the Administrator exception (BR-SMS-14); §11 and KPI-01 journey count 31; §2.2, §5.2, C-07 UX references; §2.5 FR numbering; NFR-08 measure; NFR-10 retention; BR-CMN-06 deactivation; INT-04 manager change; INT-10 / INT-11 order |
| 1.2 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-222); later changes only through change requests |
| 1.3 | 0.1 | 13-Dec-2026 | Rajesh Verma | Quality findings applied (D-223): header status; §1.2 business stakeholder confirmation and §4.1; §2.2 UX and decision-log references; BR-CMN-14; BR-CMN-20 with the deactivation and role-change table (§6.1); worked examples for FR-CMN-004 and BR-CMN-10 (§6.2); INT-08, INT-09, INT-11; NFR-02, NFR-10; §8.1 audit and activity log volumes; OI-13; §11 and §12 introductions and §11 status |
| 1.3 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-223); later changes only through change requests |
| 1.4 | 0.1 | 13-Dec-2026 | Rajesh Verma | Quality findings applied (D-224): header status; §1.2 business analyst and business stakeholder re-review pending; §2.2 decision-log reference; §2.3 and §11 module status; §2.4 Voided and Reconciliation and §4.2 SYS-REC (Accepted records never voided); JOB-CMN-01 failure handling and new JOB-SUP-01 row; INT-11 adds FR-SMS-047; §8.1 activity log volume and month-end peak planning assumptions; §11 counts (FR-AMS-035, FR-LMS-030, FR-SMS-047, BR-AUTH-05); §12 OI-14 |
| 1.4 | 0.2 | 13-Dec-2026 | Rajesh Verma | Stakeholder re-review of the v1.1 to v1.4 changes held, all approved (D-224, PMS-BRD-SR §7); §1.2 updated |
| 1.4 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-224); later changes only through change requests |
| 1.5 | 0.1 | 15-Dec-2026 | Rajesh Verma | Quality findings applied (D-225): header status; §1.2 business decisions of v1.5 confirmed; §2.2 decision-log reference (the move to UX v1.5 was recorded in revision 1.4 / 0.1 with D-221); §2.3 and §11 module status and counts; §2.4 Earnings and Approved Date; §2.5 anchor id prefixes; §4.1 Security / IT owner; §5.1 alternative paths and step 13 earnings; BR-CMN-06 Admin procedure; BR-CMN-16 earnings; §7 INT-04, INT-06, INT-09 references; NFR-01 month-end target; NFR-04 test criterion; DEP-05; R-02 reference |
| 1.5 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.5 (D-225); later changes only through change requests |
| 1.6 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change request (D-229), draft: §8 NFR-08 measure names the one accepted exception – for the POC a module screen change also redeploys the shared shell; header Document ID |
| 1.6 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.6 (D-231); later changes only through change requests |

### 1.2 Review and approval

Reviewer names are sample names for the POC; each review decision was confirmed by Rajesh Verma (product owner) on behalf of the role (D-106). Each re-baseline records the business stakeholders' confirmation; for the POC the product owner confirms on behalf of the HR Manager and Finance Manager (D-106). Review record: docs/02-brd/reviews/PMS-BRD-Stakeholder-Review.md.

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Product owner | Rajesh Verma | 21-Nov-2026 | Approved – signed off (D-107) |
| Business analyst | Ananya Desai (sample reviewer, POC – confirmed by Rajesh Verma) | 21-Nov-2026 | Reviewed – approved, no comments |
| Business stakeholder | Sunil Bhatt (sample reviewer, POC – confirmed by Rajesh Verma) | 21-Nov-2026 | Reviewed – approved, no comments |
| Business stakeholder | Meenakshi Pillai (sample reviewer, POC – confirmed by Rajesh Verma) | 21-Nov-2026 | Reviewed – approved, no comments |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-217) |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.2 re-baseline signed off (D-222) |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.3 re-baseline signed off (D-223) |
| Business stakeholders (HR Manager, Finance Manager) | Rajesh Verma, on behalf of the roles (D-106) | 13-Dec-2026 | Business decisions (a) to (c) of v1.2 and the volume estimates confirmed by the product owner on behalf of the HR Manager and Finance Manager (D-222) |
| Business stakeholders (HR Manager, Finance Manager) | Rajesh Verma, on behalf of the roles (D-106) | 13-Dec-2026 | Business decisions of v1.3 confirmed (D-223) |
| Business analyst | Ananya Desai (sample reviewer, POC – confirmed by Rajesh Verma) | 13-Dec-2026 | Reviewed – approved, no comments: re-review of the v1.1 to v1.4 changes (PMS-BRD-SR §7, D-106, D-224) |
| HR Manager / Finance Manager | Sunil Bhatt and Meenakshi Pillai (sample reviewers, POC – confirmed by Rajesh Verma) | 13-Dec-2026 | Reviewed – approved, no comments: re-review of the v1.1 to v1.4 changes (PMS-BRD-SR §7, D-106, D-224) |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.4 re-baseline signed off (D-224) |
| Business stakeholders (HR Manager, Finance Manager) | Rajesh Verma, on behalf of the roles (D-106) | 15-Dec-2026 | Business decisions (a) to (i) of v1.5 confirmed (D-225) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.5 re-baseline signed off (D-225) |

## 2. Introduction

### 2.1 Purpose

The PMS BRD set defines what the Payroll Management System POC must do, for whom and under which business rules. It turns the approved UX (Step 2) and the approved decisions into traceable, numbered requirements.

This anchor holds everything that spans modules: business context, roles, the end-to-end process, cross-module rules (BR-CMN), integrations, system-wide NFRs, risks and the traceability roll-up. Module requirements are only in the module BRDs (§2.3); the anchor does not repeat them.

Users of the BRD set:

- Business stakeholders (HR Manager, Finance Manager) – confirm and approve the requirements.
- Design team – input to the HLD set (Part01, Part01a, Part02, Part03).
- Development team – basis for epics, stories, code and documentation (D-14).
- QA – basis for test scenarios and UAT.

### 2.2 Reference documents

**Input documents**

| # | Document | Version | Use |
| --- | --- | --- | --- |
| 1 | UX Journey Index (`docs/01-ux/ux-journey-index.md`) | v1.5, approved (D-221; v1.4 D-220; v1.3 D-219; v1.1 D-105; v1.0 D-34) | Journeys, screens, navigation, status lists |
| 2 | UX Summaries (`docs/01-ux/ux-summary/*.md`, 17 screens) | v1.5, approved (D-221) | Fields, actions, rules per screen |
| 3 | UX mockups (`docs/01-ux/mockups/html/*.html`, 17 screens) | v1.5, approved (D-221) | Screen behaviour and layout |
| 4 | PMS – Business Requirements Document (baseline) | v1.0 (D-09) | Input only; content redistributed into this BRD set (D-53) |
| 5 | Decision log (`docs/decisions/decision-log.md`) | Entries up to D-225 (15 Dec 2026) | Approved decisions |
| 6 | ADR-001 Frontend composition (`docs/decisions/adr/`) | Accepted (D-23) | Shell and module frontend constraint |

**Downstream documents (consume the BRD set)**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design | Overall architecture and design |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions | Principles, patterns, ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor) and module / SUP documents | Functional design |
| 4 | PMS-HLD-Part03-Datamodel (anchor) and module / SUP documents | Data model |

### 2.3 Module BRD documents

| Module | Document | Business owner / SME | Version | Status |
| --- | --- | --- | --- | --- |
| EIMS – Employee Information | PMS-BRD-M1-EIMS | HR Manager, Finance Manager | v1.5 (approved baseline) | Approved (D-225) |
| AMS – Attendance | PMS-BRD-M2-AMS | HR Manager, Finance Manager | v1.5 (approved baseline) | Approved (D-225) |
| LMS – Leave | PMS-BRD-M3-LMS | HR Manager, Finance Manager | v1.5 (approved baseline) | Approved (D-225) |
| SMS – Salary | PMS-BRD-M4-SMS | HR Manager, Finance Manager | v1.5 (approved baseline) | Approved (D-225) |
| SUP – Supporting functions | PMS-BRD-M5-SUP | HR Manager, Finance Manager | v1.5 (approved baseline) | Approved (D-225) |

### 2.4 Glossary and abbreviations

| Term | Meaning |
| --- | --- |
| PMS | Payroll Management System |
| POC | Proof of concept |
| EIMS / AMS / LMS / SMS | Employee Information / Attendance / Leave / Salary Management System |
| SUP | Supporting functions: ADM (administration), UM (user management), AUTH (authentication), NM (notifications), DM (document management) |
| Shell | The single web app that hosts every module screen: login, dashboard, approvals inbox, menu (ADR-001) |
| Employee Id | System-generated unique id (EMP0001, EMP0002, …); also the sign-in user name (the PMS Administrator account uses a fixed user name instead, D-97) |
| Manager Id | Employee Id of an employee's manager, set by Admin; the manager approves the employee's records |
| Top-level employee | Employee with no manager ("None – top-level"); Admin approves their records. There is exactly one (D-104) |
| Direct report | Employee whose Manager Id is the given manager |
| Admin | System role that onboards and maintains employees; has no personal records (D-24) |
| Temporary password | Password issued by the system at onboarding or Admin reset; must be replaced at next sign-in |
| Profile change request | Request by an employee to change employee-editable fields of an approved profile; holds old and new values; the profile stays Approved until the request is approved (D-70) |
| Hourly Wage Rate | Wage per hour in INR, set by Admin on the employee |
| Day Hour | Hours worked on a day (To Time – From Time) |
| Day Wage Amount | Day Hour × Hourly Wage Rate, rounded to 2 decimals, INR |
| Salary record | One record per approved attendance day, holding hours, rate and wage |
| Earnings | Total wage of the Manager Approved and Accepted salary records in a period; Generated, Disputed and Voided records are left out (FR-CMN-002, D-225) |
| Generated / Manager Approved / Accepted / Disputed / Voided | Salary statuses; Voided is set only by the system: when the linked attendance is reopened (D-25), or by the nightly reconciliation when the attendance is no longer Approved (D-90), unless the record is Accepted (an Accepted record is final and is never voided; the mismatch is only logged, D-223) |
| Keep as is | Manager closes a salary dispute without change, with an explanation; record returns to Manager Approved (D-33) |
| Reopen attendance | Manager returns approved attendance to the employee after a salary dispute; the salary record is voided (D-07, D-25) |
| Cancelled | Leave status for a request the employee withdrew while Submitted (D-32) |
| Approved Date | Date and time of the approver's decision on a profile item, attendance or leave – an approval or a rejection (D-224, D-225) |
| Reconciliation | Nightly job (01:00 IST) that creates missed salary records, voids salary records whose attendance is no longer Approved unless the record is Accepted (an Accepted record is final and is never voided; the mismatch is only logged, D-223), and logs other mismatches (D-24, D-90) |
| Soft delete | Record marked inactive (Is Active = false); never physically deleted |
| IST / INR | Indian Standard Time / Indian Rupee |

### 2.5 Requirement ID conventions

| Prefix | Meaning | Example |
| --- | --- | --- |
| FR-<MOD>-<NNN> | Functional requirement of a module (supporting: ADM, UM, AUTH, NM, DM; CMN for the shared dashboard and approvals inbox in this anchor §5.3; FR-ADM-1xx for the POC audit and activity log in PMS-BRD-M5-SUP §8) | FR-AMS-004 |
| BR-<MOD>-<NN> | Business rule (BR-CMN for cross-module, defined in this anchor) | BR-CMN-03 |
| VR-<MOD>-<NN> | Validation rule | VR-EIMS-02 |
| NFR-<NN> | System-wide non-functional requirement (this anchor) | NFR-05 |
| NFR-<MOD>-<NN> | Module-specific non-functional requirement | NFR-EIMS-01 |
| NOT-<MOD>-<NN> | Notification requirement | NOT-LMS-03 |
| JOB-<MOD>-<NN> | Scheduled / backend job (JOB-CMN for cross-module) | JOB-CMN-01 |
| RPT-<MOD>-<NN> | Report or dashboard widget supplied by a module | RPT-EIMS-01 |
| INT-<NN> | Cross-module integration (event, API or external system), defined in this anchor §7 | INT-01 |
| US-<MOD>-<NN> | User story (module BRD §7; SUP: US-UM, US-AUTH, US-ADM) | US-AMS-02 |
| OI-<NN> / OI-<MOD>-<NN> | Open item: cross-module in this anchor §12, module-only in the module BRD | OI-03, OI-EIMS-01 |
| OBJ-, KPI-, ROLE-, SYS-, A-, C-, DEP-, R-<NN or code> | Business objective, KPI, role, system actor, assumption, constraint, dependency and risk ids of this anchor (§3, §4, §5, §9, §10) | OBJ-01, KPI-01, ROLE-ADM, SYS-REC, A-05, C-07, DEP-05, R-02 |
| UJ-…, SCR-… | User journey / screen ids from UX | UJ-AMS-01, SCR-AMS-02 |

FR ids are numbered in blocks of ten per section of a BRD (for example FR-SMS-001 to 014 for §7.1, FR-SMS-020 to 029 for §7.2). Unused numbers in a block stay free for later requirements of the same section. Approved ids are never renumbered or reused; FR-CMN-009 is unassigned.

Priority uses **MoSCoW (Must / Should / Could / Won't)** . Delivery phase: POC / Phase 2 / Future.

**Mapping from the BRD v1.0 baseline ids**

Baseline ids are renumbered to this convention. The old id is kept in the "Source" column of each requirement so the history stays traceable.

| Baseline id | New id | Where |
| --- | --- | --- |
| BR-C1 to BR-C8 | BR-CMN-01 to BR-CMN-08 (same order) | This anchor §6 |
| EIMS-V1 to EIMS-V6 | VR-EIMS-01 to VR-EIMS-06 | PMS-BRD-M1-EIMS |
| AMS-V1 to AMS-V5 | VR-AMS-01 to VR-AMS-05 | PMS-BRD-M2-AMS |
| LMS-V1 to LMS-V6 | VR-LMS-01 to VR-LMS-06 | PMS-BRD-M3-LMS |
| SMS-R1 to SMS-R4 | BR-SMS-01 to BR-SMS-04 | PMS-BRD-M4-SMS |
| EIMS-US*, AMS-US*, LMS-US*, SMS-US* | FR-<MOD>-<NNN> (mapping table in each module BRD) | Module BRDs |
| C1–C5, E1–E3, A1–A3, L1–L4, S1–S6, O1–O6 | Not renumbered; cited through their decisions D-01 to D-07 | Decision log |

## 3. Business overview

### 3.1 Business background

PMS is a lightweight payroll application built as a proof of concept (D-06). Its main purpose is to prove a modern, governed end-to-end delivery approach, from requirements through go-live, with a formal approval gate at each step (D-13, D-14).

The business scope is the core of hourly payroll for a single company in India (D-08): keep verified employee master data, record daily attendance and leave, and calculate daily wages automatically from approved attendance. Every record is entered by the employee and approved by the manager, and the employee confirms the resulting wage, so no wage is ever entered by hand.

The application is deliberately small – four functional modules, each a separate service with its own database (D-10) – but every architecture, design and SDLC standard applies in full, so the result can serve as a reusable reference.

### 3.2 Business objectives

| # | Objective | Measure of success |
| --- | --- | --- |
| OBJ-01 | Keep employee master data, submitted by the employee and approved by the manager | All EIMS journeys pass UAT (KPI-01); no profile reaches Approved without an approver (KPI-03) |
| OBJ-02 | Record daily attendance, submitted by the employee and approved by the manager | All AMS journeys pass UAT (KPI-01); no attendance reaches Approved without an approver (KPI-03) |
| OBJ-03 | Manage leave requests, raised by the employee and approved by the manager | All LMS journeys pass UAT (KPI-01); no leave reaches Approved without an approver (KPI-03) |
| OBJ-04 | Calculate daily wages automatically from approved attendance, approved by the manager and reviewed by the employee | Wage accuracy (KPI-02); salary completeness after reconciliation (KPI-04) |
| OBJ-05 | Run every delivery step with a formal review and approval gate at the end of each step | Gate and traceability measure (KPI-05) |
| OBJ-06 | Produce a reusable set of standards and guardrails covering: (1) architecture and design; (2) frontend and UX, including accessibility; (3) API and integration (contract-first, events); (4) coding and code review; (5) database and data management, including data privacy; (6) security (identity, secrets, secure coding); (7) logging and observability; (8) performance and scalability; (9) resilience and availability; (10) testing and quality; (11) DevOps, CI/CD and deployment (environments, branching, release); (12) documentation, traceability and delivery governance | All 12 standards approved at their gate (KPI-05) |
| OBJ-07 | Keep the application small: four functional modules, one business entity per module (D-06, D-10); the only exception is the EIMS profile change request (D-70) | Four module services delivered within the agreed scope (§3.3) |

**Measures of success (KPIs)**

| KPI | Measure | Target |
| --- | --- | --- |
| KPI-01 | User journeys (UJ-*) passing UAT end to end with the seeded sample data | 100 % of the 31 journeys; 100 % of Must requirements |
| KPI-02 | Salary records whose Day Wage Amount = Day Hour × Hourly Wage Rate (2 decimals) | 100 %; zero manual wage entries |
| KPI-03 | Records approved without an approver, or with missing audit fields | 0 |
| KPI-04 | Approved attendance days without exactly one non-voided salary record after the nightly reconciliation | 0 mismatches |
| KPI-05 | Delivery steps closed with a recorded approval in the decision log, with BRD → HLD → code → test traceability | 100 % of steps |

### 3.3 Scope

| Module | In scope (POC) | Phase 2 / Future |
| --- | --- | --- |
| Shell (common) | Login, set / change password, dashboard per role, approvals inbox, role-based menu | Future: runtime micro-frontends instead of build-time packages (ADR-001) |
| EIMS – Employee Information | Admin onboarding (Employee Id and temporary password), profile complete / submit / withdraw / approve, profile change requests for approved profiles, Admin-owned fields (role, manager, rate, date of joining), deactivation, password reset, employee directory; employees onboarded one by one | Phase 2: bulk import of employees (D-104) |
| AMS – Attendance | Daily attendance entry (15-minute steps), submit, approve / reject, reopen after a salary dispute, month calendar and list | Future: shifts, breaks, overnight work, biometric or clock-in integration |
| LMS – Leave | Full-day Casual / Sick / Earned leave, submit, cancel while Submitted, approve / reject, past and future dates | Future: leave balances, accruals and entitlement checks; half-day leave; cancelling approved leave |
| SMS – Salary | Automatic daily wage from approved attendance, manager approval, employee accept (single or several) or dispute, keep as is or reopen, earnings for a period | Future: paid leave in salary; statutory deductions (PF, ESI, PT, TDS); allowances; payslips; monthly payroll runs |
| SUP – Supporting functions | UM (user accounts and roles in the identity provider) and AUTH (sign-in, temporary and own passwords, password policy, lockout, idle timeout) | Phase 2: ADM (configuration and master data), NM (email / SMS notifications), DM (documents) |

**Out of scope**

- Leave balances, accruals, entitlement checks and half-day leave – deferred; leave is recorded only (D-04).
- Cancelling approved leave – approved leave stays locked (BR-CMN-05, D-84).
- Paid leave in salary – approved leave earns no wage in the POC (D-05).
- Statutory deductions (PF, ESI, PT, TDS), allowances, payslips, monthly payroll runs – payroll is limited to daily wages.
- Shifts, breaks, overnight work, biometric or clock-in integration – one same-day entry per day (D-03).
- Holiday calendar and weekend rules – any date may carry attendance or leave (D-08).
- Single sign-on, multi-company, multi-currency – single company, INR only (D-08).
- Email or SMS notifications – the POC uses dashboard reminders only; NM is Phase 2.
- Self-service password reset – Admin resets passwords (D-07).
- Personal records for Admin – Admin is a system role only (D-24).
- Withdrawal of submitted attendance, leave reason and leave drafts, auto-accept of salary records – kept out to keep the POC simple (D-31, D-32, D-33).

All out-of-scope items are deferred, not rejected.

## 4. Stakeholders and roles

### 4.1 Stakeholders

| Stakeholder | Interest / responsibility |
| --- | --- |
| Product owner – Rajesh Verma | Owns scope and priorities; approves each delivery step and every decision in the decision log |
| Enterprise Architect – Rajesh Verma | Author of the BRD set; ensures requirements are complete, consistent and traceable into the HLD |
| HR Manager | Business owner / SME for all modules; confirms employee, attendance and leave rules; reviews and approves the BRD set (for the POC, the product owner confirms on the role's behalf, D-106) |
| Finance Manager | Business owner / SME for all modules; confirms wage calculation and salary rules; reviews and approves the BRD set (for the POC, the product owner confirms on the role's behalf, D-106) |
| Business analyst | Captures and clarifies requirements; reviews the BRD set |
| Security / IT owner | Owns the identity provider and the IT procedures around it, for example the reset of a forgotten PMS Administrator password; reviews the SUP requirements (for the POC, the product owner confirms on the role's behalf, D-106) |
| Employees | Maintain their own profile, attendance and leave; review and accept their salary records |
| Managers | Approve their direct reports' records; also act as employees for their own records |
| PMS Administrator | Runs the system: onboards and maintains employees, resets passwords, approves the top-level employee's records |
| Design, development and QA teams | Build and test PMS from the BRD set; raise gaps as open items |

### 4.2 Role catalogue

| Role id | Role name | Type (internal / system) | Description | Data scope (own / reportees / all) |
| --- | --- | --- | --- | --- |
| ROLE-EMP | Employee | Internal | Completes and maintains own profile; enters and submits own attendance; requests and cancels own leave; accepts or disputes own salary records; changes own password | Own |
| ROLE-MGR | Manager | Internal | Everything an Employee can do for own records, plus: approves or rejects direct reports' profiles, attendance and leave; approves direct reports' salary records; resolves their salary disputes (keep as is, or reopen attendance). Own records are approved by own manager (BR-CMN-08) | Own + direct reports (no skip-level) |
| ROLE-ADM | PMS Administrator (Admin) | Internal | Onboards employees; maintains role, manager, hourly wage rate and date of joining; deactivates employees; resets passwords; approves all records of the top-level employee (profile, attendance, leave, salary, disputes) (D-58); as an exception, decides a salary record left without an active approver, with a justification (D-214, BR-SMS-14). Has no personal records (D-24) | All employee master data (EIMS); top-level employee's records for approval only; salary records left without an active approver (exception, BR-SMS-14) |
| SYS-EIMS | Employee service | System | Generates the Employee Id and temporary password at onboarding (UJ-SYS-04) | Employee records it creates |
| SYS-SMS | Salary service | System | Generates salary records on attendance approval and voids them when attendance is reopened (UJ-SYS-01, UJ-SYS-03) | All salary records |
| SYS-REC | Reconciliation job | System | Nightly at 01:00 IST: creates missed salary records, voids salary records whose attendance is no longer Approved unless the record is Accepted (an Accepted record is final and is never voided; the mismatch is only logged, D-223), and logs other mismatches (UJ-SYS-02, D-90) | All approved attendance and salary records |

Roles Employee, Manager and Admin are held in the identity provider and chosen by the Admin at onboarding (D-29). The role sets what a user can do; the Manager Id on the employee record sets whose records a manager approves.

### 4.3 Role × module access

Screen-level access is in each module BRD §4.2. R = read, R/W = read and write, A = approve, — = no access.

| Module | Employee | Manager | Admin | System |
| --- | --- | --- | --- | --- |
| Shell – dashboard | R (own) | R (own + approval counts) | R (system tiles) | — |
| Shell – approvals inbox | — | A (direct reports) | A (top-level employee; salary records left without an active approver, BR-SMS-14) | — |
| EIMS – Employee | R/W (own profile) | R/W (own profile); R, A (direct reports) | R/W (all employee master data, Admin-owned fields); A (top-level employee) | R/W (Employee Id, temporary password) |
| AMS – Attendance | R/W (own) | R/W (own); R, A (direct reports, incl. reopen after dispute) | A (top-level employee; read limited to those records) | R (approved attendance, for salary) |
| LMS – Leave | R/W (own) | R/W (own); R, A (direct reports) | A (top-level employee; read limited to those records) | — |
| SMS – Salary | R, accept / dispute (own) | R, accept / dispute (own); R, A (direct reports, incl. keep as is) | A (top-level employee; read limited to those records; salary records left without an active approver, BR-SMS-14) | R/W (generate, void, reconcile) |
| SUP – UM / AUTH | Sign in, change own password | Sign in, change own password | Sign in, change own password; create users, assign role, reset password, deactivate | — |

Notes:

- Admin has no access to other employees' attendance, leave or salary (D-58). For the top-level employee only, Admin opens the module review screen to see the detail and decide (UX v1.1, D-105). As an exception, the Admin may also decide a salary record left without an active approver after its manager was deactivated, with a justification in the remarks, to close the process (D-214, BR-SMS-14).
- A manager never sees or approves their own records in approval views (BR-CMN-08).
- Inactive employees cannot sign in; their history is kept (BR-CMN-06).

## 5. End-to-end business process and journeys

### 5.1 End-to-end business process

The main flow runs from onboarding a new employee to the employee accepting a salary record. Each step is owned by one module; the hand-over column shows what moves the flow to the next step.

```mermaid
flowchart TD
    S1["1 Onboard employee<br/>EIMS – Admin"] --> S2["2 First sign-in, set own password<br/>SUP – Employee"]
    S2 --> S3["3 Complete and submit profile<br/>EIMS – Employee"]
    S3 --> S4{"4 Review profile<br/>EIMS – Manager / Admin"}
    S4 -- Rejected --> S3
    S4 -- Approved --> S5["5 Request leave<br/>LMS – Employee"]
    S4 -- Approved --> S7["7 Enter daily attendance<br/>AMS – Employee"]
    S5 --> S6{"6 Review leave<br/>LMS – Manager"}
    S6 -- Rejected --> S5
    S7 --> S8{"8 Review attendance<br/>AMS – Manager"}
    S8 -- Rejected --> S7
    S8 -- Approved --> S9["9 Generate salary record<br/>SMS – System"]
    S9 --> S10["10 Approve salary record<br/>SMS – Manager"]
    S10 --> S11{"11 Review salary record<br/>SMS – Employee"}
    S11 -- Accepted --> S13["13 Earnings available<br/>SMS – Employee"]
    S11 -- Disputed --> S12{"12 Resolve dispute<br/>SMS / AMS – Manager"}
    S12 -- Keep as is --> S11
    S12 -- Reopen attendance --> S7
```

| Step | Business activity | Module | Actor | Outcome / hand-over | Module BRD ref |
| --- | --- | --- | --- | --- | --- |
| 1 | Onboard a new employee with basic details, role, manager and hourly wage rate | EIMS | Admin | Employee created as Draft; system issues Employee Id and temporary password (UJ-EIMS-01, UJ-SYS-04) | M1-EIMS |
| 2 | Sign in with the temporary password and set an own password | SUP (AUTH) | Employee | Own password set; dashboard shows "complete your profile" (UJ-SH-01, UJ-SH-02) | M5-SUP |
| 3 | Complete and submit the profile | EIMS | Employee | Profile Submitted (UJ-EIMS-02) | M1-EIMS |
| 4 | Review the profile | EIMS | Manager (Admin for the top-level employee) | Approved: employee can enter attendance and leave (BR-CMN-09). Rejected with remarks: back to step 3 (UJ-EIMS-03, UJ-EIMS-04) | M1-EIMS |
| 5 | Request full-day leave (past or future dates); cancel while Submitted | LMS | Employee | Leave Submitted or Cancelled (UJ-LMS-01, UJ-LMS-02) | M3-LMS |
| 6 | Review the leave request | LMS | Manager (Admin for the top-level employee) | Approved: the dates cannot carry attendance and earn no wage. Rejected with remarks: back to step 5 (UJ-LMS-04, UJ-LMS-03) | M3-LMS |
| 7 | Enter and submit daily attendance (from / to time) | AMS | Employee | Attendance Submitted (UJ-AMS-01, UJ-AMS-02) | M2-AMS |
| 8 | Review the attendance | AMS | Manager (Admin for the top-level employee) | Approved: attendance locked and handed to SMS. Rejected with remarks: back to step 7 (UJ-AMS-03) | M2-AMS |
| 9 | Generate the salary record (hours × hourly wage rate) | SMS | System | Salary record Generated; nightly reconciliation creates any record that was missed (UJ-SYS-01, UJ-SYS-02) | M4-SMS |
| 10 | Approve the generated salary record | SMS | Manager (Admin for the top-level employee) | Manager Approved (UJ-SMS-01); no reject (D-07) | M4-SMS |
| 11 | Accept or dispute the salary record (one or several at once) | SMS | Employee | Accepted: flow ends. Disputed with remark: step 12 (UJ-SMS-02) | M4-SMS |
| 12 | Resolve the dispute | SMS, AMS | Manager (Admin for the top-level employee) | Keep as is with explanation: back to Manager Approved, step 11 (D-33). Reopen attendance: attendance Rejected, salary record Voided, back to step 7 (UJ-SMS-03, UJ-AMS-04, UJ-SYS-03) | M4-SMS, M2-AMS |
| 13 | See earnings for a period | SMS | Employee | Earnings shown: Manager Approved and Accepted records only, so Generated, Disputed and Voided records are left out (FR-CMN-002, UJ-SMS-04, D-225) | M4-SMS |

Alongside the main flow: the dashboard and approvals inbox guide every user to the next action (UJ-SH-03, UJ-SH-04, §5.3); the employee may change an approved profile through a profile change request; the profile stays Approved and in use until the request is approved (UJ-EIMS-05, D-70); the Admin maintains manager, rate and role, deactivates leavers and resets passwords (UJ-EIMS-06 to UJ-EIMS-08).

**Alternative paths** (D-225):

- **Withdraw before a decision:** the employee withdraws a submitted profile or profile change request and it goes back to Draft (UJ-EIMS-02, UJ-EIMS-05); a pending leave request is cancelled instead (Cancelled, UJ-LMS-02, D-32).
- **Manager change:** when the Admin changes an employee's manager, items already waiting – profile items, attendance, leave, and Generated or Disputed salary records – move to the new manager (INT-04, FR-EIMS-017, FR-AMS-035, FR-LMS-030, FR-SMS-048, D-104).
- **Salary record without an active approver:** a Generated or Disputed salary record whose owner's manager is inactive or no longer a Manager is decided by the Admin (BR-SMS-14, D-224).
- **Owner deactivated:** waiting items stay with the approver; a Manager Approved salary record of an inactive owner is final and shown with the note "Owner inactive" (BR-CMN-06, BR-SMS-15, D-225).

### 5.2 Journey index

PMS has 31 journeys (27 user-facing, 4 system) across 17 screens, as approved in the UX Journey Index (version in §2.2).

| Journey id | Journey | Actor | Module(s) | Module BRD ref |
| --- | --- | --- | --- | --- |
| UJ-SH-01 | Log in | All roles | Shell, SUP | M5-SUP (AUTH) |
| UJ-SH-02 | Set password on first login | All roles | Shell, SUP | M5-SUP (AUTH) |
| UJ-SH-03 | See my tasks and status at a glance | All roles | Shell (all modules) | This anchor §5.3 |
| UJ-SH-04 | Work through pending approvals | Manager, Admin | Shell (all modules) | This anchor §5.3 |
| UJ-SH-05 | Log out | All roles | Shell, SUP | M5-SUP (AUTH) |
| UJ-SH-06 | Change my password | All roles | Shell, SUP | M5-SUP (AUTH) |
| UJ-EIMS-01 | Onboard a new employee | Admin | EIMS | M1-EIMS |
| UJ-EIMS-02 | Complete and submit my profile | Employee | EIMS | M1-EIMS |
| UJ-EIMS-03 | Review a team member's profile | Manager (Admin for top-level) | EIMS | M1-EIMS |
| UJ-EIMS-04 | Fix and resubmit a rejected profile | Employee | EIMS | M1-EIMS |
| UJ-EIMS-05 | Update my approved profile | Employee | EIMS | M1-EIMS |
| UJ-EIMS-06 | Change manager or hourly wage rate | Admin | EIMS (affects SMS) | M1-EIMS |
| UJ-EIMS-07 | Deactivate an employee | Admin | EIMS, SUP (UM) | M1-EIMS |
| UJ-EIMS-08 | Reset an employee's password | Admin | EIMS, SUP (UM) | M1-EIMS |
| UJ-EIMS-09 | View my team / all employees | Manager, Admin | EIMS | M1-EIMS |
| UJ-AMS-01 | Enter and submit daily attendance | Employee | AMS | M2-AMS |
| UJ-AMS-02 | Fix and resubmit rejected attendance | Employee | AMS | M2-AMS |
| UJ-AMS-03 | Approve or reject team attendance | Manager (Admin for top-level) | AMS (hands over to SMS) | M2-AMS |
| UJ-AMS-04 | Reopen attendance after a salary dispute | Manager (Admin for top-level) | AMS, SMS | M2-AMS |
| UJ-LMS-01 | Request leave | Employee | LMS | M3-LMS |
| UJ-LMS-02 | Cancel a pending request | Employee | LMS | M3-LMS |
| UJ-LMS-03 | Fix and resubmit a rejected request | Employee | LMS | M3-LMS |
| UJ-LMS-04 | Approve or reject team leave | Manager (Admin for top-level) | LMS | M3-LMS |
| UJ-SMS-01 | Approve generated salary records | Manager (Admin for top-level) | SMS | M4-SMS |
| UJ-SMS-02 | Accept or dispute my salary | Employee | SMS | M4-SMS |
| UJ-SMS-03 | Resolve a dispute | Manager (Admin for top-level) | SMS, AMS | M4-SMS |
| UJ-SMS-04 | See my earnings for a period | Employee | SMS | M4-SMS |
| UJ-SYS-01 | Generate salary record | System (salary service) | AMS → SMS | M4-SMS |
| UJ-SYS-02 | Nightly salary reconciliation (01:00 IST) | System (reconciliation job) | AMS, SMS | M4-SMS; JOB-CMN-01 in §7 |
| UJ-SYS-03 | Void salary on reopened attendance | System (salary service) | AMS → SMS | M4-SMS |
| UJ-SYS-04 | Generate Employee Id and temporary password | System (employee service) | EIMS | M1-EIMS |

### 5.3 Shared screens: dashboard and approvals inbox

The dashboard (SCR-SH-03), approvals inbox (SCR-SH-04) and shell layout (SCR-SH-00) show items from all modules. Their common behaviour is defined here once; each module BRD lists only the tiles, to-do items and inbox items it supplies. Sign-in, password and log-out requirements are in PMS-BRD-M5-SUP (AUTH).

| Req id | Requirement | Priority | Phase | Source |
| --- | --- | --- | --- | --- |
| FR-CMN-001 | After sign-in, every user lands on a dashboard whose content depends on the role (Employee, Manager, Admin). | Must | POC | UJ-SH-01, UJ-SH-03, SCR-SH-03 |
| FR-CMN-002 | Employees and managers see tiles for: hours this month (approved attendance), earnings this month (Manager Approved and Accepted salary records, excluding Voided and Disputed), leave this month (approved days and pending count) and profile status. | Must | POC | SCR-SH-03, D-25 |
| FR-CMN-003 | Employees and managers see a "Things to do" list: rejected items to fix, missing attendance days, salary records to review and pending requests. Each item opens the screen where the user can act. With nothing to do, the list shows "You're all caught up." | Must | POC | SCR-SH-03 |
| FR-CMN-004 | A missing attendance day is a Monday to Friday date, from the date of joining up to yesterday, with no attendance and no leave; today is never shown as missing. It is a reminder only; weekend entries stay allowed. | Must | POC | D-28, D-08, D-104 |
| FR-CMN-005 | Until the profile is approved, the dashboard shows a banner asking the employee to complete the profile before entering attendance and leave, with a link to My Profile. | Must | POC | SCR-SH-03 |
| FR-CMN-006 | Managers also see "Waiting for your approval" with counts per module and a link to the approvals inbox; the card is hidden when nothing is waiting. | Must | POC | SCR-SH-03 |
| FR-CMN-007 | The Admin sees tiles for active employees, profiles not yet approved, items waiting for the Admin (the top-level employee's items and salary records left without an active approver, BR-SMS-14) and the last reconciliation run, a list of recently onboarded employees and an "Onboard employee" action. The Admin has no personal tiles. | Must | POC | SCR-SH-03, D-24 |
| FR-CMN-008 | Each dashboard card loads on its own: if one module is unavailable, only its card shows "Couldn't load" with Retry, and the rest of the page works. | Must | POC | SCR-SH-03 |
| FR-CMN-010 | The approvals inbox lists every item waiting for the user's decision across modules – submitted profiles and profile change requests, attendance and leave, generated and disputed salary records – with tabs per module and counts. A manager sees direct reports' items only; the Admin sees the top-level employee's items and, as an exception, salary records left without an active approver (BR-SMS-14), flagged in the list. | Must | POC | UJ-SH-04, SCR-SH-04, D-58, D-214 |
| FR-CMN-011 | The approver can approve one item or several selected items at once; reject is one item at a time and needs remarks. Generated salary records can be approved but not rejected. An exception record (BR-SMS-14) is decided one at a time, with a justification (VR-SMS-05). | Must | POC | D-24, D-07, D-214 |
| FR-CMN-012 | For a disputed salary record the approver can choose Keep as is (explanation required; record returns to Manager Approved) or Reopen attendance (after confirming the effect: attendance back to Rejected, salary record Voided). | Must | POC | D-33, D-07, D-25 |
| FR-CMN-013 | Each inbox item can be opened in its module review screen for full detail. | Must | POC | SCR-SH-04 |
| FR-CMN-014 | If an item was changed by someone else meanwhile, the user is told to refresh. In a bulk approval, items that fail stay selected with their own error; the others are approved. | Must | POC | SCR-SH-04 |
| FR-CMN-015 | Every screen opens inside one layout: header with the user's name, role and Employee Id (for the PMS Administrator no Employee Id – FR-AUTH-024); a menu filtered by role (navigation map in the UX Journey Index); an Approvals menu item with the pending count; a user menu with Change password and Log out. | Must | POC | SCR-SH-00 |
| FR-CMN-016 | When the session has expired, the user returns to the sign-in page with the message "Your session has expired. Please sign in again." | Must | POC | SCR-SH-00, D-26 |

## 6. Cross-module business rules

Rules that affect two or more modules are defined here once and referenced by id from the module BRDs. Rules that affect one module only are in that module BRD. BR-CMN-01 to BR-CMN-08 are the baseline rules BR-C1 to BR-C8, in the same order.

| Rule id | Rule | Modules affected | Source (decision / UX) |
| --- | --- | --- | --- |
| BR-CMN-01 | Every employee has a Manager Id, set by the Admin. A manager approves the records of their direct reports only. There is exactly one top-level employee (no manager); the Admin approves all their records. | EIMS, AMS, LMS, SMS | D-01 (C1), D-07 (O3), D-58, D-104; baseline BR-C1 |
| BR-CMN-02 | Every business record carries Status, Approver Id, Approved Date and Remarks. | EIMS, AMS, LMS, SMS | D-01 (C2); baseline BR-C2 |
| BR-CMN-03 | Remarks are required to reject a record, to reopen attendance and to close a dispute with Keep as is; maximum 500 characters. | EIMS, AMS, LMS, SMS | D-01, D-33, SCR-SH-04; baseline BR-C3 |
| BR-CMN-04 | A rejected record goes back to its owner, who can correct and resubmit it. | EIMS, AMS, LMS | D-01 (C4); baseline BR-C4 |
| BR-CMN-05 | Approved attendance and leave records are locked. An approved profile is changed only through a profile change request, which is approved like any other record; the profile stays Approved meanwhile (D-70). The only way to change approved attendance is a reopen after a salary dispute (BR-CMN-15). | EIMS, AMS, LMS | D-70 (replaces D-02 E2); baseline BR-C5 |
| BR-CMN-06 | Records are never physically deleted; an Is Active flag marks soft-deleted records. An inactive employee cannot sign in, and their history is kept. When an employee is deactivated, items waiting for a decision (submitted attendance, leave and profile items, salary disputes) stay with the approver, who can still decide them; drafts, rejected items and salary records waiting for acceptance stay as they are and are kept for history. Deactivation takes effect at once; PMS keeps no separate last working day. The Admin deactivates an employee after their attendance up to the last working day has been submitted; days not entered by then earn no wage. Leave dated after the deactivation stays as it stands and has no effect on wages (BR-CMN-17). Deactivating only after the attendance is submitted is an Admin procedure; PMS does not check it (D-222(a), D-225). | EIMS, AMS, LMS, SMS, SUP | D-01 (C5), EIMS-US6, D-104; baseline BR-C6 |
| BR-CMN-07 | Every record carries Created By, Created Date, Updated By and Updated Date, set by the system. | EIMS, AMS, LMS, SMS | D-01; baseline BR-C7 |
| BR-CMN-08 | No one approves their own records. A manager's own records are approved by their own manager (or by the Admin if the manager is the top-level employee). | EIMS, AMS, LMS, SMS | D-01; baseline BR-C8 |
| BR-CMN-09 | Only an employee with an approved profile can enter attendance or request leave. | EIMS, AMS, LMS | Baseline AMS-V5, LMS-V6; SCR-SH-03 |
| BR-CMN-10 | A date cannot carry both attendance and leave: attendance is not allowed on a date covered by the employee's submitted or approved leave, and leave is not allowed on a date that has submitted or approved attendance. Draft or Rejected attendance does not block leave, but cannot be submitted while submitted or approved leave covers the date (D-77). | AMS, LMS | D-03 (A3), D-04 (L4); baseline AMS-V4, LMS-V4 |
| BR-CMN-11 | While a profile change request is open, the profile stays Approved; the other modules keep using it and the employee keeps working normally. Approved changes apply from the moment of approval. | EIMS, AMS, LMS, SMS | D-29 (UXQ-14), D-70 |
| BR-CMN-12 | An approver can approve several records at once; rejection is one record at a time. | EIMS, AMS, LMS, SMS | D-24 (UXQ-01) |
| BR-CMN-13 | Admin-owned details (role, manager, hourly wage rate, date of joining) change without employee approval or a change request. A new hourly wage rate applies only to salary records generated after the change; existing salary records keep the rate copied when they were generated. | EIMS, SMS | D-05 (S1), SCR-EIMS-02; baseline SMS-R2 |
| BR-CMN-14 | A manager who still has active direct reports cannot be deactivated until the Admin reassigns those reports. A manager is also not deactivated while decisions of former (inactive) direct reports still wait for them – Submitted attendance, Submitted leave, generated or disputed salary records and pending profile changes; the Admin decides those first. A salary record generated after this check, and so left without an active approver, is decided by the Admin as an exception, with a justification (BR-SMS-14); deactivation does not wait for it (D-214). The same checks apply when a manager's role is changed to Employee (BR-EIMS-06). | EIMS, AMS, LMS, SMS | D-29 (UXQ-13), D-213, D-214, D-223 |
| BR-CMN-15 | Approved attendance can be reopened only to resolve a disputed salary record, and only while its owner is active; for an inactive owner the dispute is closed with Keep as is. Reopening sets the attendance back to Rejected and the system sets the linked salary record to Voided; the employee corrects and resubmits, and a new salary record is generated when the attendance is approved again. | AMS, SMS | D-07 (O1, O2), D-25 |
| BR-CMN-16 | Voided salary records are excluded from every total and earnings figure (dashboard and salary screens); they stay visible on request. Earnings count only Manager Approved and Accepted records (FR-CMN-002, D-225). | SMS, Shell | D-25 |
| BR-CMN-17 | Wages come only from approved attendance; approved leave earns no wage. | LMS, SMS | D-05 (S6); baseline SMS-R3 |
| BR-CMN-18 | All dates and times are Indian Standard Time; all amounts are in INR with 2 decimals. | All | D-08 |
| BR-CMN-19 | Every create, update and status change of a business record and of a user account is written to an audit log, one entry per changed field with old and new value, process, user (or System), date and time and flow reference. Audit entries cannot be changed or deleted and are kept as long as the record; passwords are never recorded. Detailed in PMS-BRD-M5-SUP §8.1. | EIMS, AMS, LMS, SMS, SUP | D-98, D-101 |
| BR-CMN-20 | What happens to waiting items when an employee is deactivated or a manager is deactivated or changed to Employee is set out in the deactivation and role-change table below (§6.1); module rules give the detail. | EIMS, AMS, LMS, SMS, SUP | BR-CMN-06, BR-CMN-14, BR-CMN-15, D-104, D-213, D-214, D-222, D-223 |

### 6.1 Deactivation and role-change table

The table applies BR-CMN-06, BR-CMN-14 and BR-CMN-15 and the module rules BR-EIMS-06, BR-SMS-14 and BR-SMS-15 (BR-CMN-20). A manager who has active direct reports cannot be deactivated or changed to Employee until the Admin reassigns those reports (BR-CMN-14, BR-EIMS-06); items of reassigned reports then go to the new manager (INT-04). The two manager columns therefore describe items of inactive direct reports.

| Item | Status | Owner deactivated | Owner's manager deactivated | Owner's manager changed to Employee |
| --- | --- | --- | --- | --- |
| Attendance | Draft or Rejected | Stays as it is and is kept for history; earns no wage (BR-CMN-06, BR-CMN-17) | No effect: nothing waits for the manager | No effect: nothing waits for the manager |
| Attendance | Submitted | Stays with the approver, who can still approve or reject it (BR-CMN-06) | Deactivation refused while it waits; it is decided first (BR-CMN-14, INT-11) | Role change refused while it waits; it is decided first (BR-EIMS-06, INT-11) |
| Attendance | Approved, with a disputed salary record | Attendance cannot be reopened for an inactive owner; the dispute stays with the approver and is closed with Keep as is (BR-CMN-06, BR-CMN-15) | Deactivation refused while the dispute waits (BR-CMN-14, INT-11) | Role change refused while the dispute waits (BR-EIMS-06, INT-11) |
| Leave | Rejected (leave has no Draft status) | Stays as it is and is kept for history (BR-CMN-06) | No effect: nothing waits for the manager | No effect: nothing waits for the manager |
| Leave | Submitted | Stays with the approver, who can still approve or reject it (BR-CMN-06) | Deactivation refused while it waits; it is decided first (BR-CMN-14, INT-11) | Role change refused while it waits; it is decided first (BR-EIMS-06, INT-11) |
| Leave | Approved, dated after the deactivation | Stays as it stands and has no effect on wages (BR-CMN-06, BR-CMN-17) | No effect: approved leave is locked and nothing waits for the manager (BR-CMN-05) | No effect: approved leave is locked and nothing waits for the manager (BR-CMN-05) |
| Profile | Submitted profile | Stays with the approver, who can still approve or reject it (BR-CMN-06) | Deactivation refused while it waits; it is decided first (BR-CMN-14, INT-11) | Role change refused while it waits; it is decided first (BR-EIMS-06, INT-11) |
| Profile | Open change request | Submitted: stays with the approver, who can still decide it; Draft or Rejected: stays as it is and is kept for history (BR-CMN-06) | Submitted: deactivation refused while it waits (BR-CMN-14, INT-11); Draft or Rejected: no effect | Submitted: role change refused while it waits (BR-EIMS-06, INT-11); Draft or Rejected: no effect |
| Salary record | Generated | Stays with the approver, who can still approve it (BR-CMN-06) | Deactivation refused while it waits (BR-CMN-14, INT-11); a record that still waits for a decision once the manager is inactive, whatever the order of events, is decided by the Admin as an exception, with a justification (BR-SMS-14) | Role change refused while it waits (BR-EIMS-06, INT-11); a record that waits for a decision once the manager is no longer a Manager is decided by the Admin as an exception (BR-SMS-14) |
| Salary record | Manager Approved (waiting for acceptance) | Stays as it is and is kept for history (BR-CMN-06, BR-SMS-15) | No effect: the record waits for its owner, not for the manager | No effect: the record waits for its owner, not for the manager |
| Salary record | Disputed | Stays with the approver; attendance cannot be reopened for an inactive owner, so the dispute is closed with Keep as is (BR-CMN-06, BR-CMN-15) | Deactivation refused while it waits (BR-CMN-14, INT-11); a dispute raised once the manager is inactive is decided by the Admin (BR-SMS-14) | Role change refused while it waits (BR-EIMS-06, INT-11); a dispute raised once the manager is no longer a Manager is decided by the Admin (BR-SMS-14) |
| Salary record | Accepted | No effect: an accepted record is final | No effect: an accepted record is final | No effect: an accepted record is final |

### 6.2 Worked examples for date rules

Examples of the date-boundary and clash rules FR-CMN-004 (missing attendance days) and BR-CMN-10 (attendance and leave on the same date).

| Rule | Given | When | Then |
| --- | --- | --- | --- |
| Example – BR-CMN-10 | An employee's approved leave ends on Tuesday | The employee submits attendance for Wednesday | The attendance is accepted: the dates do not overlap |
| Example – BR-CMN-10 | An employee has Draft attendance on Thursday | The employee submits leave covering Thursday | The leave is accepted: Draft attendance does not block leave |
| Example – BR-CMN-10 | Draft attendance on Thursday and submitted leave covering Thursday | The employee submits the Draft attendance | Submission is refused while the leave is Submitted or Approved |
| Example – BR-CMN-10 | Submitted attendance on Thursday | The employee submits leave covering Thursday | The leave is refused: the date already has submitted attendance |
| Example – BR-CMN-10 | Leave covering Thursday was rejected | The employee enters and submits attendance for Thursday | The attendance is accepted: rejected leave does not block the date |
| Example – FR-CMN-004 | Approved leave from Monday to Wednesday, no attendance on Thursday, and today is Friday | The employee opens the dashboard | Thursday is shown as a missing day; Monday to Wednesday are not |
| Example – FR-CMN-004 | No attendance today, a Monday, and none on the Saturday and Sunday before | The employee opens the dashboard | Neither today nor the weekend is shown as missing; the Friday before is missing if it has no attendance and no leave |
| Example – FR-CMN-004 | The date of joining is a Wednesday | The employee opens the dashboard the following week | The Monday and Tuesday before the date of joining are not shown as missing |

## 7. Integrations and cross-module jobs

Business view of how modules hand over to each other. Message formats, API contracts and delivery guarantees are designed in PMS-HLD-Part02-Functional.

| Id | Name | Type (event / API / scheduled / external system) | Trigger / schedule | Source → target | Business outcome |
| --- | --- | --- | --- | --- | --- |
| INT-01 | Attendance approved | Event | Approver approves attendance | AMS → SMS | Salary record generated as Generated, using the hours and the employee's current hourly wage rate (UJ-SYS-01, D-16) |
| INT-02 | Attendance reopened | Event | Approver reopens attendance to resolve a salary dispute | AMS → SMS | Linked salary record set to Voided, reason kept in Remarks (UJ-SYS-03, BR-CMN-15, D-25) |
| JOB-CMN-01 | Nightly salary reconciliation | Scheduled | Daily at 01:00 IST | AMS → SMS | Every approved attendance has exactly one non-voided salary record: missed records are created, salary records whose attendance is no longer Approved are voided unless Accepted (an Accepted record is final; D-223), other mismatches are logged; last run shown on the Admin dashboard. A failed run is logged with its result and shown on the Admin dashboard tile (FR-CMN-007, FR-SMS-045); a missed or failed night needs no manual catch-up, because the next run compares all approved attendance; the Admin restarts the service if two runs in a row fail (UJ-SYS-02, D-16, D-24, D-90, D-224, KPI-04) |
| JOB-SUP-01 | Activity-log purge | Scheduled | Daily at 02:00 IST | SUP (activity log) | Activity-log entries older than 90 days are removed in Production; audit entries are not affected. A failed run is logged with its result; a missed or failed night needs no manual catch-up, because the next run purges what was missed; the Admin restarts the service if two runs in a row fail (PMS-BRD-M5-SUP §8.3, FR-ADM-116, NFR-09, NFR-10, D-224) |
| INT-03 | Employee details for other modules | API | When another module needs employee data | EIMS → AMS, LMS, SMS, Shell | Name, Employee Id, date of joining, Manager Id, profile status and active flag from the last approved profile (BR-CMN-09, BR-CMN-11) |
| INT-04 | Approver resolution | API | On submit, in approval views and when the Admin changes an employee's manager | EIMS → AMS, LMS, SMS, Shell | Each record goes to the owner's manager, or to the Admin for the top-level employee; no self-approval (BR-CMN-01, BR-CMN-08); after a manager change, items already waiting go to the new manager (FR-EIMS-017, D-104); answered by FR-AMS-035, FR-LMS-030 and FR-SMS-048 |
| INT-05 | Hourly wage rate | API | When a salary record is generated | EIMS → SMS | Current rate copied into the salary record; later rate changes do not alter it (BR-CMN-13) |
| INT-06 | Attendance and leave date check | API | When attendance or leave is saved or submitted | AMS ↔ LMS | No date carries both attendance and leave (BR-CMN-10); if the check cannot run, the submission is refused and can be retried (FR-AMS-036, FR-LMS-031, D-225) |
| INT-07 | Dashboard and approvals inbox | API | User opens the dashboard or approvals inbox | EIMS, AMS, LMS, SMS → Shell | Tiles, to-do items, missing attendance days and pending approvals shown per role; each module's card loads on its own (§5.3) |
| INT-08 | Identity provider | External system | Admin onboards, changes role, deactivates or resets a password; user signs in or changes password | EIMS ↔ identity provider | User account created with the Employee Id as user name and a temporary password; role stored; on deactivation sign-in is disabled and all open sessions end; a password reset also clears a lock and ends all sessions (FR-UM-006, FR-UM-007); a role change ends all the user's open sessions and the new role applies at the next sign-in (FR-EIMS-019, FR-AUTH-025, D-223); password policy, lockout and idle timeout enforced (D-16, D-26, D-28, D-29, D-97) |
| INT-09 | Records before a new joining date | API | Admin changes an employee's date of joining | AMS, LMS → EIMS | Change allowed only if no attendance or leave lies before the new date; Cancelled and Rejected leave do not count (D-71, BR-LMS-11, D-225); answered by FR-AMS-033 and FR-LMS-029 |
| INT-10 | Salary status for attendance | API | Approver opens attendance history or the approvals inbox | SMS → AMS, Shell | Approved attendance whose salary record is Disputed is marked "Salary disputed" and can be reopened (BR-CMN-15, D-77) |
| INT-11 | Waiting decisions of inactive direct reports | API | Admin deactivates a manager, or changes a manager's role to Employee, who has inactive direct reports | EIMS → AMS, LMS, SMS | Deactivation or role change refused while Submitted attendance, Submitted leave, pending profile changes or generated or disputed salary records of the inactive reports wait (BR-CMN-14, BR-EIMS-06, D-213, D-223, D-224); answered by FR-AMS-034, FR-LMS-029 and FR-SMS-047 (SMS reports Generated or Disputed salary records of the inactive reports still waiting) |

## 8. System-wide non-functional requirements

Module-specific NFRs are in each module BRD §13. Targets are sized for about 100 employees in year 1 (D-59).

| NFR id | Category | Requirement | Measure / target |
| --- | --- | --- | --- |
| NFR-01 | Performance | Screens and services respond quickly under normal peak load; salary records appear soon after attendance approval; the nightly reconciliation finishes well before the working day. | Page load p95 ≤ 2 s and service response p95 ≤ 500 ms at 25 concurrent users; salary record generated within 1 minute of attendance approval; reconciliation run < 5 minutes (D-59); the same p95 targets hold at the month-end peak (up to 3 × the average daily approvals in the last two working days of the month, §8.1), checked within the NFR-07 load test (D-225) |
| NFR-02 | Availability | PMS is available during business hours; data can be restored after a failure; one module being down does not stop the others (FR-CMN-008). | 99 % in Production, 08:00–20:00 IST, Monday to Sunday (attendance and leave may be entered on any date, A-02); daily backup; RPO 24 h; RTO 8 h (D-59, D-223) |
| NFR-03 | Security | Sign-in with Employee Id and password; temporary passwords must be replaced at first sign-in; password policy: at least 8 characters, upper and lower case, a number, a special character, not containing the Employee Id, different from the current or temporary password (VR-AUTH-01); account locked for 15 minutes after 5 failed sign-ins; session ends after 30 minutes idle; sign-in messages never reveal whether an Employee Id exists; passwords are never stored or shown in readable form; every request is checked against the user's role and data scope (§4.3), so personal data is visible only to the employee, their manager and the Admin. | D-26, D-28, D-58, D-97, D-99, SCR-SH-01, SCR-SH-02; 0 access-control defects in security testing |
| NFR-04 | Usability and accessibility | English-only web interface for desktop browsers; consistent layout on every screen (FR-CMN-015); every action and status understandable without colour alone; keyboard operable. | Latest Chrome and Edge; designed for 1366 px wide screens; WCAG 2.1 AA, text contrast at least 4.5:1 (D-08, D-24, D-59, UX summaries §8); tested by a keyboard-only walk through every screen and an automated accessibility check with no serious issues (D-225) |
| NFR-05 | Auditability | Every record shows who created and last changed it and when (BR-CMN-07), and who approved it, when and with which remarks (BR-CMN-02); void reasons, dispute remarks and Keep as is explanations are kept; profile change requests keep old and new values (D-70); every reconciliation run is logged. | 100 % of records with complete audit fields (KPI-03) |
| NFR-06 | Data integrity | Records are never physically deleted (BR-CMN-06); one attendance entry per employee per day; exactly one non-voided salary record per approved attendance; the hourly wage rate is copied at generation (BR-CMN-13); a change by another user is detected rather than overwritten (FR-CMN-014); amounts kept to 2 decimals in INR. | 0 mismatches after nightly reconciliation (KPI-04); 100 % wage accuracy (KPI-02) |
| NFR-07 | Scalability | Each module can scale on its own as the number of employees grows, without redesign. | 100 employees in year 1; scale out per module to 10×; load-tested to 2× (200 employees, 50 concurrent users) (D-59) |
| NFR-08 | Maintainability / configurability | Each module can be changed, tested and deployed on its own; the design stays technology-neutral so the backend can later move to another platform; separate Development, QA and Production environments. | Each module service has its own build, test and deployment pipeline. A release of one module needs no change to, or redeploy of, any other module's service: 0 exceptions, checked at every release from the deployment records. For the POC, module screens are built into the shared shell, so a module screen change also redeploys the shell – the one accepted exception, removed when screens load at run time after the POC (D-23, D-229). Development, QA and Production environments are in place before system testing (D-10, D-11, D-12, D-18). |
| NFR-09 | Logging and observability | Every service operation, scheduled job and hand-over event writes an activity log of its entry, each completed step and its exit (result, duration), with process, user, date and time; one flow reference per user action or job run links the entries across modules and is shown in system error messages, so a complete execution flow can be followed when investigating an issue. Passwords are never logged; personally identifiable and confidential information is masked. Detailed in PMS-BRD-M5-SUP §8.2. | 100 % of service operations, jobs and events logged with a flow reference; 0 unmasked sensitive values in log review; kept 90 days in Production (D-98, D-101) |
| NFR-10 | Data retention | Business records (employee, profile change request, attendance, leave, salary) and their audit entries are kept for the life of the system in the POC; none is purged. The statutory retention period for payroll records is confirmed by the Finance Manager before live use (Phase 2) (OI-13). The activity log is kept 90 days (NFR-09); identity-provider security events are kept 90 days, as the activity log. | 100 % of business records and audit entries retrievable for the life of the system (D-222, D-223) |

### 8.1 Business volumetrics (input to HLD)

Year-1 figures are planning estimates derived from about 100 employees (D-59). Growth is 0 % for the POC; the HLD plans 20 % headroom. Test and demo data use about 20 sample employees (D-08).

| Volume type | Year 1 | Growth % per year |
| --- | --- | --- |
| Users – Employees (including managers) | About 100 | 0 % (20 % headroom) |
| Users – Managers | About 10 (1 manager per 10 employees) | 0 % |
| Users – PMS Administrator | 1 | 0 % |
| Peak concurrent users | 25 | 0 % |
| Attendance records per year (AMS) | About 26,400 (100 × 22 working days × 12) | 0 % |
| Salary records per year (SMS) | About 26,400 (one per approved attendance), plus voided records after reopens | 0 % |
| Leave requests per year (LMS) | About 1,200 (about 1 per employee per month) | 0 % |
| Profile approvals per year (EIMS) | About 150 (100 onboarding + about 50 profile changes) | 0 % |
| Audit log entries per year (all modules) | About 350,000 – estimate (about 6 to 7 field and status entries per attendance and salary record, plus leave and profiles; PMS-BRD-M5-SUP §12) | 0 % |
| Activity log entries per year (all modules) | About 1.4 million – planning assumption (D-224); final sizing in the HLD: about 125 sign-ins per day (PMS-BRD-M5-SUP §12) × about 30 logged activities per signed-in session = about 3,750 entries per day; kept 90 days (NFR-09), so about 340,000 entries held at any time | 0 % |
| Peak periods | Daily: 09:00–10:00 and 17:00–19:00 IST (attendance entry and approvals); month-end approval catch-up – planning assumption: up to 3 × the average daily approvals in the last two working days of the month (D-224) | – |

## 9. Assumptions, constraints and dependencies

| Type | Id | Statement |
| --- | --- | --- |
| Assumption | A-01 | Single company, single time zone (IST) and single currency (INR) (D-08). |
| Assumption | A-02 | Weekends and holidays are not treated differently; any date may carry attendance or leave (D-08). |
| Assumption | A-03 | Users work in English on desktop browsers (D-08). |
| Assumption | A-04 | About 20 sample employees are enough for testing and demonstration; live use is up to about 100 employees in year 1 (D-08, D-59). |
| Assumption | A-05 | The HR Manager and Finance Manager are available to answer questions and review each BRD document (D-55). |
| Constraint | C-01 | PMS is a lightweight POC: four functional modules, one business entity per module (D-06, D-10); exception: the EIMS profile change request (D-70). |
| Constraint | C-02 | Each module is a separate service with its own data store; modules share data only through agreed interfaces (§7) (D-10, D-18). |
| Constraint | C-03 | The approved technology stack and hosting apply (D-11, D-12, D-16, D-21); details are in PMS-HLD-Part01-Architecture-and-Design. |
| Constraint | C-04 | All screens run inside one shell application; module screens are built into it for the POC (D-23, ADR-001). |
| Constraint | C-05 | No email or SMS notifications in the POC; users are guided by dashboard reminders and the approvals inbox (D-57, §5.3). |
| Constraint | C-06 | No self-service password reset; the PMS Administrator resets passwords (D-07). |
| Constraint | C-07 | The approved UX set (version in §2.2) is the baseline for screens and journeys; any change needs product owner approval and a decision-log entry (D-34). |
| Dependency | DEP-01 | An identity provider for sign-in, roles, password policy, lockout and idle timeout (D-16, INT-08). |
| Dependency | DEP-02 | A message broker for the AMS → SMS hand-over events (D-16, D-21, INT-01, INT-02). |
| Dependency | DEP-03 | Build order: EIMS first, then AMS and LMS, then SMS, because every module needs an approved employee profile and SMS needs approved attendance and the hourly wage rate (baseline §10). |
| Dependency | DEP-04 | Development, QA and Production environments are available on the approved hosting platform (D-11). |
| Dependency | DEP-05 | The BRD set is reviewed and approved by the business stakeholders before the HLD starts (D-14, D-55). For the POC this is met by the review confirmed by the product owner on behalf of the roles (D-106); sign-off by the named stakeholders before live use is OI-14 (D-225). |
| Dependency | DEP-06 | Open items in §12 are closed before the module BRD that depends on them is approved. |

## 10. Risks

Likelihood and impact: High / Medium / Low.

| Risk id | Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- | --- |
| R-01 | An attendance-approved hand-over to SMS is lost, so no salary record is created. | Low | High | Reliable hand-over designed in HLD; nightly reconciliation creates any missed record (JOB-CMN-01, KPI-04). | Enterprise Architect |
| R-02 | Approvals stall when a manager is absent, since the POC has no delegation. | Medium | Medium | Dashboard and inbox show pending counts; Admin can reassign the manager, and waiting items move to the new manager (INT-04, FR-EIMS-017, D-104); delegation recorded as Future scope. | HR Manager |
| R-03 | The dispute and reopen cycle creates a second valid salary record for the same day. | Low | High | Exactly one non-voided salary record per attendance (NFR-06); generation repeated safely; reconciliation checks it (KPI-04). | Enterprise Architect |
| R-04 | Personal data (date of birth, parents' names, address, wages) is seen by someone outside the allowed scope. | Low | High | Role and data-scope check on every request (NFR-03, §4.3); Admin has no access to others' attendance, leave or salary (D-58); synthetic test data only. | Enterprise Architect |
| R-05 | Stakeholders expect full payroll features (deductions, payslips, payroll runs) during the POC. | Medium | Medium | Approved scope and out-of-scope list (§3.3); new needs go through the decision log as Phase 2 or Future. | Product owner |
| R-06 | Design, code or tests drift from the approved requirements and decisions. | Medium | High | Approval gate at each delivery step; decision log; BRD → HLD → code → test traceability (KPI-05, §11). | Product owner |
| R-07 | Business stakeholders are not yet named, which may delay reviews and sign-off. | Low | Medium | Mitigated for the POC (D-106): sample reviewer names recorded in §1.2, each review decision confirmed by the product owner on behalf of the role; real names replace them if the customer shares them. | Product owner |
| R-08 | Open items (§12) stay unresolved and hold up the module BRDs. | Medium | Medium | Each open item has an owner and a due point; reviewed at each section review. | Product owner |

## 11. Traceability roll-up

Functional requirement and rule counts are taken from the approved module BRDs and are updated with each re-baseline. Every journey and screen in the approved UX is assigned to exactly one BRD document.

| Module | Journeys | Screens | Functional requirements | Rules | Coverage status |
| --- | --- | --- | --- | --- | --- |
| Shared (this anchor) | 2: UJ-SH-03, UJ-SH-04 | 3: SCR-SH-00, SCR-SH-03, SCR-SH-04 | 15: FR-CMN-001 to FR-CMN-016 | 20: BR-CMN-01 to BR-CMN-20 | Approved v1.5 (D-225) |
| M1 – EIMS | 10: UJ-EIMS-01 to UJ-EIMS-09, UJ-SYS-04 | 4: SCR-EIMS-01 to SCR-EIMS-04 | 33: FR-EIMS-001 to FR-EIMS-041 | 20: VR-EIMS-01 to 10, BR-EIMS-01 to 10 | Approved v1.5 (D-225) |
| M2 – AMS | 4: UJ-AMS-01 to UJ-AMS-04 | 3: SCR-AMS-01 to SCR-AMS-03 | 31: FR-AMS-001 to FR-AMS-036 | 13: VR-AMS-01 to 07, BR-AMS-01 to 06 | Approved v1.5 (D-225) |
| M3 – LMS | 4: UJ-LMS-01 to UJ-LMS-04 | 3: SCR-LMS-01 to SCR-LMS-03 | 28: FR-LMS-001 to FR-LMS-031 | 18: VR-LMS-01 to 07, BR-LMS-01 to 11 | Approved v1.5 (D-225) |
| M4 – SMS | 7: UJ-SMS-01 to UJ-SMS-04, UJ-SYS-01 to UJ-SYS-03 | 2: SCR-SMS-01, SCR-SMS-02 | 33: FR-SMS-001 to FR-SMS-048 | 20: VR-SMS-01 to 05, BR-SMS-01 to 15 | Approved v1.5 (D-225) |
| M5 – SUP | 4: UJ-SH-01, UJ-SH-02, UJ-SH-05, UJ-SH-06 | 2: SCR-SH-01, SCR-SH-02 | 46: FR-UM-001 to 015, FR-AUTH-001 to 030, FR-ADM-101 to 117 | 15: VR-AUTH-01 to 03, BR-AUTH-01 to 06, BR-UM-01 to 04, BR-ADM-01, 02 | Approved v1.5 (D-225) |
| **Total** | **31** | **17** | | | |

## 12. Open items

Cross-module open items of the BRD set, with owner, due point and status; closed items are kept for history.

| Id | Question | Owner | Due | Status / decision |
| --- | --- | --- | --- | --- |
| OI-01 | Update the UX summaries so Admin can open the review screen for the top-level employee's records (SCR-SH-04 roles text, SCR-AMS-03, SCR-LMS-03, SCR-SMS-02), read limited to those records (D-58); also the UX Journey Index actor column (UJ-AMS-03, UJ-AMS-04, UJ-LMS-04, UJ-SMS-01, UJ-SMS-03) and screen catalogue roles (SCR-AMS-03, SCR-LMS-03, SCR-SMS-02), to show "Admin for top-level" | Product owner | Before HLD Part02 | Closed (D-105): UX v1.1 |
| OI-02 | What happens to a deactivated employee's pending items (own submissions, own salary records still waiting for acceptance or a dispute decision, and items waiting for their approval as manager)? | HR Manager | Before BRD sign-off (Stage 2 gate) | Closed (D-104): items waiting for a decision stay with the approver and can be decided; drafts, rejected items and salary records waiting for acceptance stay as they are (BR-CMN-06) |
| OI-03 | Missing attendance reminder (FR-CMN-004): does it include today, or only days up to yesterday? | HR Manager | Before BRD sign-off (Stage 2 gate) | Closed (D-104): only days up to yesterday; today is never missing (FR-CMN-004) |
| OI-04 | When the Admin changes an employee's manager (BR-CMN-13), who decides the items already waiting for approval – the old or the new manager? | HR Manager | Before BRD sign-off (Stage 2 gate) | Closed (D-104): waiting items move to the new manager (FR-EIMS-017, FR-UM-014) |
| OI-05 | Which business values must the PMS Administrator be able to change without a release (for example idle timeout, lockout limits, reconciliation time, remarks length)? Today all are fixed by decisions. | Product owner | Before PMS-BRD-M5-SUP (ADM is Phase 2) | Closed (D-97): none in the POC; all values stay fixed by decisions and change only by release or deployment setting; an Admin configuration screen is ADM, Phase 2 |
| OI-06 | UX Journey Index still shows the reconciliation time for UJ-SYS-02 as "TBD"; it was set to 01:00 IST (D-24). Correct the UX document; also the 17 UX summaries still show version / status "0.1 / Draft – in review" although approved with the UX set (D-34). | Product owner | Before HLD Part02 | Closed (D-105): UX v1.1 |
| OI-07 | Update the UX for the profile change request and the withdrawal of a submitted new profile (D-70): SCR-EIMS-03, SCR-EIMS-04, SCR-SH-03, SCR-SH-04, UX Journey Index (UJ-EIMS-05, status list) | Product owner | Before HLD Part02 | Closed (D-105): UX v1.1 |
| OI-08 | Update the AMS UX (D-77): discard action for Draft and Rejected attendance (SCR-AMS-01, SCR-AMS-02); "Leave on this day" flag on draft or rejected attendance; "Over 12 h" flag for approvers (SCR-AMS-03, SCR-SH-04); History default current month incl. inactive reports | Product owner | Before HLD Part02 | Closed (D-105): UX v1.1 |
| OI-09 | Update the LMS UX (D-84, D-88): Team leave History date range filter, defaulting to the current month and including inactive reports (SCR-LMS-03); submitted time in Pending rows; "Also away" empty for the top-level employee; "Requested" shows the first submission date (SCR-LMS-01, SCR-LMS-03) | Product owner | Before HLD Part02 | Closed (D-105): UX v1.1 |
| OI-10 | Update the SMS UX (D-90): Team salary must not list the manager's own records (BR-CMN-08, SCR-SMS-02 mockup); separate notes for the dispute remark and the manager's Keep as is explanation, and repeated disputes after Keep as is (SCR-SMS-01, SCR-SMS-02, SCR-SH-04); Accepted Date; Team salary All records default current month to today incl. inactive reports, Needs action not filtered by date (SCR-SMS-02); Admin dashboard reconciliation tile shows result, records created / voided and mismatches (SCR-SH-03); UX Journey Index UJ-SYS-02 adds voiding of stale records | Product owner | Before HLD Part02 | Closed (D-105): UX v1.1 |
| OI-11 | Update the shell UX for the SUP rules (D-97): SCR-SH-01 shows the inactive-account message only after the correct password; SCR-SH-00 header for the PMS Administrator (no Employee Id); UX summaries SCR-SH-01, SCR-SH-02, SCR-SH-00, SCR-EIMS-01, SCR-EIMS-02 refer to the identity provider instead of the product name; system error messages show "Reference: <flow reference>" (D-101, NFR-09) | Product owner | Before HLD Part02 | Closed (D-105): UX v1.1 |
| OI-12 | May more than one employee have no manager ("None – top-level")? If yes, the Admin approves all their records and "Also away" stays empty for each of them; if no, onboarding and manager changes must refuse a second top-level employee (BR-CMN-01, FR-EIMS-014, VR-EIMS-05, BR-LMS-09) | HR Manager | Before BRD sign-off (Stage 2 gate) | Closed (D-104): exactly one top-level employee (BR-CMN-01, FR-EIMS-014, VR-EIMS-05) |
| OI-13 | Statutory retention period for payroll records and their audit entries (NFR-10) | Finance Manager | Before live use (Phase 2) | Open (D-222, D-223) |
| OI-14 | Sign-off of the BRD set by the named business stakeholders (HR Manager, Finance Manager, business analyst, Security / IT owner) in place of the POC review confirmed by the product owner on behalf of the roles (D-106; review record PMS-BRD-SR §7) | Product owner | Before live use (Phase 2) | Open (D-224) |

Approved decisions are kept in `docs/decisions/decision-log.md`.

## 13. Appendix

### 13.1 Future scope (not in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Supporting functions | §3.3, D-57 | Phase 2: ADM (configuration and master data), NM (email / SMS notifications), DM (documents) |
| Shell | ADR-001, D-23 | Future: module screens loaded at run time instead of being built into the shell |
| EIMS – manager view | §4.2, D-63 | Future: skip-level (indirect reports) view for managers |
| EIMS – employees | D-71, D-104 | Future: reactivating an inactive employee; onboarding before the joining date (pre-boarding). Phase 2: bulk import of employees |
| Approvals | R-02 | Future: delegation of approvals when a manager is absent |
| AMS | §3.3, D-03 | Future: shifts, breaks, overnight work, biometric or clock-in integration |
| LMS | §3.3, D-04, D-84 | Future: leave balances, accruals and entitlement checks; half-day leave; cancelling approved leave |
| SMS | §3.3, D-05 | Future: paid leave in salary; statutory deductions (PF, ESI, PT, TDS); allowances; payslips; monthly payroll runs |
| Common | §3.3, D-08 | Future: holiday calendar and weekend rules; single sign-on; multi-company and multi-currency |
| SUP – AUTH | §3.3, D-07, D-97 | Future: self-service password reset; password history and expiry; warning before the idle timeout |
| Platform | NFR-08, D-12 | Future: backend moved to another platform (Node.js, Python FastAPI) on the technology-neutral design |
