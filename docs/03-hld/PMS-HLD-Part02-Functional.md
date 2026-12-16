# PMS – HLD Part02: Functional Design (Anchor)

Document ID: PMS-HLD-Part02-Functional-v1.4
Scope: functional design anchor – module index, function index, cross-module flows, common design conventions and roll-up inventories; per-function designs are in the module documents
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 23-Nov-2026 | Rajesh Verma | First draft of §1–§3, based on the approved BRD set v1.0 (D-107), UX v1.1 (D-105), PMS-HLD-Part01 v1.0 rev 0.9 and PMS-HLD-Part01a v1.0 rev 0.5; Part02 anchor design answers of 23 Nov 2026 (D-122) |
| 1.0 | 0.2 | 23-Nov-2026 | Rajesh Verma | Draft of §4 (function index, 77 functions) and §5 (cross-module flows XF-01 to XF-09); open items OI-P02-01 and 02 (D-123) |
| 1.0 | 0.3 | 23-Nov-2026 | Rajesh Verma | Draft of §6 (API, event, error, audit and activity log, notification and frontend conventions; event ordering rule; shared design system) |
| 1.0 | 0.4 | 23-Nov-2026 | Rajesh Verma | Draft of §7–§10 (roll-up inventories, cross-module NFR summary, requirement coverage of 175 FR ids, open items OI-P02-01 and 02, items brought forward); all sections drafted |
| 1.0 | 0.5 | 23-Nov-2026 | Rajesh Verma | §7.3: JOB-AMS-01 outbox clean-up added and the processed-event clean-up step of JOB-CMN-01, from the PMS-HLD-Part03 anchor (D-128) |
| 1.0 | 0.6 | 23-Nov-2026 | Rajesh Verma | From PMS-HLD-Part02-M1-EIMS v1.0 rev 0.10 (D-130 to D-139): §2.2 EIMS document status; §4 design status and sections of EIMS0010 to EIMS0200; §6.3 EIMS error-code row; §7.1 EIMS API ids and endpoints – API-EIMS-01 to 28 (INT-07 split into card and approval items); §10.1 OI-P02-01 settled for EIMS, UM side with PMS-HLD-Part02-M5-SUP |
| 1.0 | 0.7 | 03-Dec-2026 | Rajesh Verma | From PMS-HLD-Part02-M2-AMS v1.0 rev 0.10 (D-147 to D-156): §2.2 AMS document status; §4 design status and sections of AMS0010 to AMS0130; §6.1 keyset paging of the reconciliation read API-AMS-11; §6.2 event schemas v1; §6.3 AMS error-code row; §7.1 AMS API ids and endpoints API-AMS-01 to 15, notes on the LMS INT-06 leave-dates read and the SMS INT-10 batch read; §7.2 payload note; §10.1 OI-P02-02 settled by a re-check at approval, with XF-06 and XF-07 failure handling and the §9 rows of BR-CMN-10 and INT-06 aligned |
| 1.0 | 0.8 | 04-Dec-2026 | Rajesh Verma | From PMS-HLD-Part02-M3-LMS v1.0 rev 0.8 (D-162 to D-169): §2.2 LMS document status; §4 design status and sections of LMS0010 to LMS0090 (LMS0050 references INT-03, INT-04, INT-06; LMS0070 renamed "Provide leave dates in a range for AMS"); §5.7 LMS re-check of the date of joining at approval; §6.3 LMS error-code row; §7.1 LMS API ids and endpoints API-LMS-01 to 12 replacing the three planned rows; §10.1 OI-P02-02 LMS side designed |
| 1.0 | 0.9 | 04-Dec-2026 | Rajesh Verma | From PMS-HLD-Part02-M4-SMS v1.0 rev 0.9 (D-173 to D-181): §2.2 SMS document status; §4 design status and sections of SMS0010 to SMS0120; §6.3 SMS error-code row; §7.1 SMS API ids and endpoints API-SMS-01 to 09, INT-10 as API-SMS-07 (SMS0070 has no SMS API, it calls API-AMS-10); §7.2 and §7.3 unchanged (consumers and JOB-CMN-01 as listed) |
| 1.0 | 0.10 | 05-Dec-2026 | Rajesh Verma | From PMS-HLD-Part02-M5-SUP v1.0 rev 0.5 (D-187 to D-191): §2.2 SUP document status; §4 design status and sections of UM0010 to UM0070, AUTH0010 to AUTH0060, ADM0010 to ADM0060; §6.3 API gateway error-code row (GW-ACC-001 to 003, GW-VAL-001, GW-SYS-001, 002) and note that SUP has no UM-, AUTH- or ADM- codes; §7.1 INT-08 as API-UM-01 to 07 and the gateway session endpoints API-AUTH-01 to 06; §10.1 OI-P02-01 closed |
| 1.0 | 0.11 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): §2 intro, §2.1 and §2.2 current revisions; §4 SH0010 to SH0040 Approved; §5 XF-01 and XF-09 failure handling settled (OI-P02-01 closed, D-191) and the step tables with API ids and module sections; text-version labels under the flow diagrams; §7 and §7.1 intros complete (77 APIs); API-EIMS-26 name (D-174); §9 coverage – module sections filled, every row Designed; §10.2 OI-P01a-08 and INT-10 rows |
| 1.0 | 0.12 | 09-Dec-2026 | Rajesh Verma | Alignment with the 12 standards (D-198 to D-209): §2.1, §6.1, §6.2, §6.4, §6.5 and §10.1 references name the written standards; OI-P01a-07 and OI-P01a-11 closed (D-200) |
| 1.0 | 0.13 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): INT-11 and XF-10 (§5.10) added; API-AMS-16, API-LMS-13 and API-SMS-10 (80 APIs); AMS-BUS-005 for reopen with an inactive owner; error ranges EIMS-BUS to 008, AMS-VAL to 014, LMS-VAL to 011, SMS-VAL to 005; approved message texts |
| 1.0 | 0.14 | 09-Dec-2026 | Rajesh Verma | Product owner decision of 9 Dec 2026: OI-P02M1-04 closed – the Administrator may decide a record left without an active approver, with a justification, to close the process |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Change for v1.1 (D-218): §9 FR-SMS-028 coverage includes the D-214 exception (EIMS0180, SMS0050, SMS0060); §2.1 BRD reference updated to v1.1 (D-217) |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change for v1.2 (D-227): XF-10 and INT-11 also for a role change Manager → Employee (D-223); API-SMS-11 (81 APIs); §9 coverage of the 11 new BRD requirements (186 FR ids); §2.1 BRD reference updated to v1.5 (D-225) |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change request (D-229), draft: §3 SMS row Admin scope (BR-SMS-14); XF-03, XF-04, idempotent consumers and JOB-CMN-01: an Accepted salary record is never voided (BR-SMS-11); XF-04 Admin restart after two failed runs; XF-07 counts only Submitted and Approved leave (BR-LMS-11) |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Change request (D-234), draft – the pre-build fixes of QR-015 (D-232, D-233): §6.5 dashboard rules for SH0020 – empty "Things to do" text and hidden approval card, XF-05 post-conditions (QF-007); §4 AMS0020, XF-06 and §9 BR-CMN-10 – draft save checks date rules only, leave check at submit (QF-015); §6.3 SMS-VAL range to 006 (QF-039); XF-03 reopen only while the owner is active (QF-056); XF-05 earnings count only Manager Approved and Accepted (QF-059) |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 23-Nov-2026 | §1–§3 approved (D-122); §4–§5 approved (D-123); §6 approved (D-124); §7–§10 approved (D-125); all sections reviewed – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 23-Nov-2026 | §1–§3 approved (D-122); §4–§5 approved (D-123); §6 approved (D-124); §7–§10 approved (D-125); all sections reviewed – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Business analyst | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction

This document is the anchor of the PMS functional design: it indexes the module design documents, designs the flows that cross modules, and sets the design conventions every module follows. Per-function designs are only in the module documents (PMS-HLD-Part02-M1-EIMS to M4-SMS and M5-SUP); this anchor never repeats them (D-48). All roll-ups are complete: every module document is written and all its sections are reviewed (set consistency check, D-195).

Reading rules:

- Function ids are `<MOD>0010`, `<MOD>0020` … in steps of 10 per module; supporting functions use UM, AUTH and ADM (NM and DM are Phase 2, D-57). One function is one user action on a screen or one system process.
- API references use `[API-<MOD>-nn : METHOD /ctx/resource (Purpose : ...)]`; the API inventory (§7.1) is a roll-up keyed by API id.
- Business statuses and their transitions stay in the module BRDs §6; this document holds only their technical handling.
- The design is technology-neutral (Part01 §2): identity provider, broker, gateway and edge are named by role, not by product.
- Conventions that a standard details refer to the written standards `docs/04-standards/PMS-STD-nn-<area>.md` (D-198 to D-209; area names in Part01a §2).

### 2.1 Reference documents

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-BRD (anchor), PMS-BRD-M1-EIMS, M2-AMS, M3-LMS, M4-SMS, PMS-BRD-M5-SUP – v1.6, approved baseline (D-231) | Requirements: roles and data scope (anchor §4), end-to-end process, 30 journeys and shared screens (§5), cross-module rules BR-CMN (§6), integrations INT-01 to INT-10 and JOB-CMN-01 (§7), NFR-01 to NFR-09 (§8); module functional requirements, statuses and NFRs |
| 2 | UX Journey Index v1.1 and 17 UX Summaries v1.1 (D-105); shared mockup assets `docs/01-ux/mockups/html/assets/` | Experience design, navigation map, screen states, approved visual style (D-27) |
| 3 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Functional, integration, security and observability architecture (§5, §8, §9, §10), NFR realization (§16.3) |
| 4 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.10 | Principles and patterns catalogue; ADR register ADR-001 to ADR-006; open items OI-P01a-01 to 17 |
| 5 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12; PMS-HLD-Part03-M1-EIMS v1.0 rev 0.6, M2-AMS rev 0.5, M3-LMS rev 0.3, M4-SMS rev 0.6, M5-SUP rev 0.3 | Data model; columns defined only in the module data-model documents |
| 6 | API and event contracts (`contracts/openapi`, `contracts/events`) | OpenAPI 3 contracts and versioned event schemas, written before implementation (D-16, D-18) |
| 7 | Decision log `docs/decisions/decision-log.md` | Approved project decisions D-01 onwards |

### 2.2 Module design documents

| Module | Document | Owning service | Version | Status |
| --- | --- | --- | --- | --- |
| EIMS | PMS-HLD-Part02-M1-EIMS-Functional | EIMS service (/eims) | v1.0 rev 0.14 | Approved (D-216) – all sections reviewed (D-130 to D-139); approved at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| AMS | PMS-HLD-Part02-M2-AMS-Functional | AMS service (/ams) | v1.0 rev 0.14 | Approved (D-216) – all sections reviewed (D-147 to D-156); approved at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| LMS | PMS-HLD-Part02-M3-LMS-Functional | LMS service (/lms) | v1.0 rev 0.10 | Approved (D-216) – all sections reviewed (D-162 to D-169); approved at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| SMS | PMS-HLD-Part02-M4-SMS-Functional | SMS service (/sms), incl. JOB-CMN-01 | v1.0 rev 0.13 | Approved (D-216) – all sections reviewed (D-173 to D-181); approved at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| SUP (UM, AUTH, ADM) | PMS-HLD-Part02-M5-SUP-Functional | Identity provider, API gateway, shell; audit and activity log in every service | v1.0 rev 0.9 | Approved (D-216) – all sections reviewed (D-187 to D-191); approved at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

The shell (layout, menu, dashboard, approvals inbox) has no module document of its own: its composition is designed in this anchor (§5 XF-05, §6.5), and each module document designs the tiles, to-do items and inbox items its module supplies (BRD §5.3).

## 3. Functional landscape

### 3.1 Module overview

| Module | Purpose | Primary users (roles) | Key entities owned | Depends on (modules) | Used by (modules) |
| --- | --- | --- | --- | --- | --- |
| Shell (common UI) | One layout and role-based menu for every screen; dashboard per role and approvals inbox across modules (BRD §5.3, FR-CMN-001 to 016) | Employee, Manager, Admin | None (composes module data) | EIMS, AMS, LMS, SMS (INT-07); AUTH (session) | – |
| EIMS – Employee information | Onboarding with Employee Id and temporary password, profile and profile change request with approval, Admin-owned fields, deactivation, password reset, directory | Admin, Employee, Manager; system (SYS-EIMS) | Employee, profile change request | UM / identity provider (INT-08); AMS, LMS (INT-09) | Shell, AMS, LMS, SMS (INT-03, INT-04, INT-05) |
| AMS – Attendance | Daily attendance entry, submit, discard, approve / reject, reopen after a salary dispute; hand-over to SMS | Employee, Manager, Admin (top-level employee only) | Attendance; outbox entries | EIMS (INT-03, INT-04, INT-09 as provider); LMS (INT-06); SMS (INT-10) | Shell (INT-07); SMS (INT-01, INT-02 events; JOB-CMN-01 query); LMS (INT-06); EIMS (INT-09) |
| LMS – Leave | Full-day leave request, cancel while Submitted, approve / reject | Employee, Manager, Admin (top-level employee only) | Leave request | EIMS (INT-03, INT-04); AMS (INT-06) | Shell (INT-07); AMS (INT-06); EIMS (INT-09) |
| SMS – Salary | Salary record generation and voiding from attendance events, manager approval, accept / dispute, keep as is, earnings, nightly reconciliation | Employee, Manager, Admin (top-level employee; BR-SMS-14 exception records); system (SYS-SMS, SYS-REC) | Salary record, reconciliation run; processed-event record | AMS (INT-01, INT-02, JOB-CMN-01); EIMS (INT-03, INT-04, INT-05) | Shell (INT-07); AMS (INT-10) |
| SUP – UM | User accounts and roles held in the identity provider; role and data-scope checks (FR-UM-001 to 015) | Admin (through EIMS screens); every request | User account (in the identity provider) | Identity provider | EIMS (INT-08); every module (role and scope rules) |
| SUP – AUTH | Sign-in, set and change password, lockout, idle timeout, log out, security events (FR-AUTH-001 to 030) | All roles | Session (gateway), credentials (identity provider) | Identity provider, API gateway | Shell; every module (authenticated requests) |
| SUP – ADM (POC part) | Audit log and activity log with one flow reference per user action or job run (FR-ADM-101 to 117) | IT operations (no screen in the POC) | Audit log entry (per module database), activity log entry (log platform) | Log and monitoring platform | Every module, job and event |

### 3.2 Module dependency map

```mermaid
flowchart LR
  SH["Shell"]
  EIMS["EIMS"]
  AMS["AMS"]
  LMS["LMS"]
  SMS["SMS"]
  IDP(["Identity provider<br/>(UM, AUTH)"])
  SH -- "API: INT-07" --> EIMS & AMS & LMS & SMS
  AMS & LMS & SMS -- "API: INT-03, INT-04" --> EIMS
  SMS -- "API: INT-05" --> EIMS
  EIMS -- "API: INT-09, INT-11" --> AMS & LMS
  EIMS -- "API: INT-11" --> SMS
  AMS <-- "API: INT-06" --> LMS
  AMS -- "Event: INT-01, INT-02" --> SMS
  SMS -- "Job: JOB-CMN-01" --> AMS
  AMS -- "API: INT-10" --> SMS
  EIMS -- "API: INT-08" --> IDP
  SH -- "Session" --> IDP
```

**Text version of the diagram**

| From module | To module | Dependency (API / event / job) | Purpose | Flow (§5) |
| --- | --- | --- | --- | --- |
| Shell | EIMS, AMS, LMS, SMS | API (INT-07), one call per module card | Dashboard tiles, to-do items, missing days, approvals inbox items and counts | XF-05 |
| AMS, LMS, SMS, shell | EIMS | API (INT-03) | Employee details: name, Employee Id, date of joining, Manager Id, profile status, active flag | XF-02, XF-05, XF-08 |
| AMS, LMS, SMS, shell | EIMS | API (INT-04) | Approver resolution: owner's manager, or the Admin for the top-level employee; no self-approval | XF-02, XF-05, XF-08 |
| SMS | EIMS | API (INT-05) | Current hourly wage rate, copied into the salary record at generation | XF-02, XF-04 |
| EIMS | AMS, LMS | API (INT-09) | Records before a new date of joining | XF-07 |
| EIMS | AMS, LMS, SMS | API (INT-11) | Decisions still waiting for inactive direct reports, checked before a manager is deactivated or changed to Employee (D-213, D-223) | XF-10 |
| AMS | LMS | API (INT-06) | Leave on the attendance date (save and submit) | XF-06 |
| LMS | AMS | API (INT-06) | Attendance on the leave dates (submit) | XF-06 |
| AMS | SMS | Event (INT-01) | Attendance approved → salary record generated | XF-02 |
| AMS | SMS | Event (INT-02) | Attendance reopened → salary record voided | XF-03 |
| SMS | AMS | Job (JOB-CMN-01), paged API | Approved attendance for the nightly reconciliation | XF-04 |
| AMS | SMS | API (INT-10) | Salary status of approved attendance: "Salary disputed" marker in team history and server-side check before a reopen | XF-03 |
| EIMS | Identity provider (UM) | API (INT-08) | Create account, set role, reset password, disable, end sessions | XF-01, XF-09 |
| Shell (through the gateway) | Identity provider (AUTH) | Sign-in, refresh, log out (Part01 §8.2 row 13) | Session for every request | XF-01, XF-09 |

## 4. System function index (all modules)

One function is one user action on a screen or one system process (D-122); ids `<MOD>0010` in steps of 10; SH for the shell, designed in this anchor because the shell has no module document; UM, AUTH and ADM for SUP (ADM only for the POC part FR-ADM-101 to 117, D-101). The references in brackets show the main requirement source; the full mapping is in §9. Design status "Not started" becomes Draft when the module document is drafted.

| Function id | System function | Module | Type (screen / API / backend job / configuration) | UX screen | Delivery phase | Design status | Document section |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SH0010 | Show shell layout, role-based menu and user menu (FR-CMN-015, FR-UM-012, FR-AUTH-024) | Shell | Screen | SCR-SH-00 | POC | Approved | This anchor §6.5 |
| SH0020 | Show the dashboard per role, one card per module (FR-CMN-001 to 008) | Shell | Screen | SCR-SH-03 | POC | Approved | This anchor §5.5 (XF-05), §6.5 |
| SH0030 | Show the approvals inbox across modules, tabs and counts (FR-CMN-010, 013) | Shell | Screen | SCR-SH-04 | POC | Approved | This anchor §5.5 (XF-05), §6.5 |
| SH0040 | Decide inbox items – approve one or several, reject one, keep as is or reopen – through the owning module functions (FR-CMN-011, 012, 014) | Shell | Screen | SCR-SH-04 | POC | Approved | This anchor §5.5 (XF-05), §6.1 |
| EIMS0010 | View the employee directory – search, filter, show inactive; Admin all, manager direct reports (FR-EIMS-001 to 004, 006) | EIMS | Screen | SCR-EIMS-01 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.1 |
| EIMS0020 | Onboard an employee – create the employee and the user account (FR-EIMS-010, 011, 014; INT-08) | EIMS | Screen | SCR-EIMS-02 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.2 |
| EIMS0030 | Generate Employee Id and temporary password (FR-EIMS-040, 041; UJ-SYS-04) | EIMS | Backend process | – | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.3 |
| EIMS0040 | Edit Admin-owned fields – date of joining, role, manager, hourly wage rate (FR-EIMS-012 to 017; INT-08, INT-09) | EIMS | Screen | SCR-EIMS-02 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.4 |
| EIMS0050 | Deactivate an employee (FR-EIMS-018; INT-08) | EIMS | Screen | SCR-EIMS-02 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.5 |
| EIMS0060 | Reset an employee's password (FR-EIMS-005; INT-08) | EIMS | Screen | SCR-EIMS-01 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.6 |
| EIMS0070 | View my profile and its status (FR-EIMS-020) | EIMS | Screen | SCR-EIMS-03 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.7 |
| EIMS0080 | Save a profile draft (FR-EIMS-021) | EIMS | Screen | SCR-EIMS-03 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.8 |
| EIMS0090 | Submit or resubmit my profile (FR-EIMS-022, 024) | EIMS | Screen | SCR-EIMS-03 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.9 |
| EIMS0100 | Withdraw my submitted profile (FR-EIMS-023) | EIMS | Screen | SCR-EIMS-03 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.10 |
| EIMS0110 | Start and save a profile change request (FR-EIMS-025, 026) | EIMS | Screen | SCR-EIMS-03 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.11 |
| EIMS0120 | Submit or resubmit a profile change request (FR-EIMS-026, 027) | EIMS | Screen | SCR-EIMS-03 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.12 |
| EIMS0130 | Withdraw a profile change request (FR-EIMS-027) | EIMS | Screen | SCR-EIMS-03 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.13 |
| EIMS0140 | Open a profile or change request for review, or read only from the directory (FR-EIMS-030 to 032, 034, 035) | EIMS | Screen | SCR-EIMS-04 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.14 |
| EIMS0150 | Approve profiles or change requests, one or several; apply approved changes (FR-EIMS-033, 028) | EIMS | Screen | SCR-EIMS-04, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.15 |
| EIMS0160 | Reject a profile or change request with remarks (FR-EIMS-033) | EIMS | Screen | SCR-EIMS-04, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.16 |
| EIMS0170 | Provide employee details to other modules (INT-03) | EIMS | API | – | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.17 |
| EIMS0180 | Resolve the approver of a record (INT-04) | EIMS | API | – | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.18 |
| EIMS0190 | Provide the current hourly wage rate (INT-05) | EIMS | API | – | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.19 |
| EIMS0200 | Supply EIMS dashboard tiles, to-do items and inbox items (INT-07) | EIMS | API | SCR-SH-03, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M1-EIMS §3.2.20 |
| AMS0010 | View my attendance – month calendar or list, tiles, missing weekdays, leave days (FR-AMS-001 to 008) | AMS | Screen | SCR-AMS-01 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.1 |
| AMS0020 | Save an attendance draft (FR-AMS-010, 011, 014, 015; date rules only, no leave check) | AMS | Screen | SCR-AMS-02 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.2 |
| AMS0030 | Submit or resubmit attendance (FR-AMS-012 to 014, 016; INT-04, INT-06) | AMS | Screen | SCR-AMS-02 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.3 |
| AMS0040 | Discard a Draft or Rejected entry (FR-AMS-017) | AMS | Screen | SCR-AMS-01, SCR-AMS-02 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.4 |
| AMS0050 | View team attendance – pending and history, "Salary disputed" marker (FR-AMS-020, 021, 024, 026, 027; INT-10) | AMS | Screen | SCR-AMS-03 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.5 |
| AMS0060 | Approve attendance, one or several, and record the hand-over event (FR-AMS-022, 030; INT-01) | AMS | Screen | SCR-AMS-03, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.6 |
| AMS0070 | Reject attendance with remarks (FR-AMS-023) | AMS | Screen | SCR-AMS-03, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.7 |
| AMS0080 | Reopen approved attendance after a salary dispute (FR-AMS-025, 031; INT-10, INT-02) | AMS | Screen | SCR-AMS-03, SCR-SMS-02, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.8 |
| AMS0090 | Publish attendance events from the outbox (INT-01, INT-02) | AMS | Backend process | – | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.9 |
| AMS0100 | Provide approved attendance for the nightly reconciliation (FR-AMS-032; JOB-CMN-01) | AMS | API | – | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.10 |
| AMS0110 | Check attendance on leave dates for LMS (INT-06) | AMS | API | – | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.11 |
| AMS0120 | Check attendance before a new date of joining (INT-09); list waiting entries of inactive reports (INT-11) | AMS | API | – | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.12 |
| AMS0130 | Supply AMS dashboard tiles, to-do items, missing days and inbox items (INT-07) | AMS | API | SCR-SH-03, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M2-AMS §3.2.13 |
| LMS0010 | View my leave – tiles, list, filters, team tab entry (FR-LMS-001 to 003, 006 to 009) | LMS | Screen | SCR-LMS-01 | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.1 |
| LMS0020 | Submit or resubmit a leave request (FR-LMS-010 to 016; INT-04, INT-06) | LMS | Screen | SCR-LMS-02 | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.2 |
| LMS0030 | Cancel a submitted leave request (FR-LMS-004, 005) | LMS | Screen | SCR-LMS-01 | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.3 |
| LMS0040 | View team leave – pending with "Also away", history (FR-LMS-020 to 022, 026 to 028) | LMS | Screen | SCR-LMS-03 | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.4 |
| LMS0050 | Approve leave, one or several (FR-LMS-023, 025; INT-03, INT-04, INT-06) | LMS | Screen | SCR-LMS-03, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.5 |
| LMS0060 | Reject leave with remarks (FR-LMS-024) | LMS | Screen | SCR-LMS-03, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.6 |
| LMS0070 | Provide leave dates in a range for AMS (INT-06) | LMS | API | – | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.7 |
| LMS0080 | Check leave before a new date of joining (INT-09); list waiting requests of inactive reports (INT-11) | LMS | API | – | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.8 |
| LMS0090 | Supply LMS dashboard tiles, to-do items and inbox items (INT-07) | LMS | API | SCR-SH-03, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M3-LMS §3.2.9 |
| SMS0010 | View my salary – period, tiles, records, voided toggle, total (FR-SMS-001 to 006, 012 to 014) | SMS | Screen | SCR-SMS-01 | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.1 |
| SMS0020 | Accept salary records, one or several (FR-SMS-007, 008, 011) | SMS | Screen | SCR-SMS-01 | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.2 |
| SMS0030 | Dispute a salary record with a remark (FR-SMS-009 to 011) | SMS | Screen | SCR-SMS-01 | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.3 |
| SMS0040 | View team salary – needs action, all records, team totals (FR-SMS-020, 021, 023, 027 to 029) | SMS | Screen | SCR-SMS-02 | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.4 |
| SMS0050 | Approve generated salary records, one or several (FR-SMS-022, 024) | SMS | Screen | SCR-SMS-02, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.5 |
| SMS0060 | Close a dispute with Keep as is (FR-SMS-025) | SMS | Screen | SCR-SMS-02, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.6 |
| SMS0070 | Start a reopen from a disputed salary record – dialog calling AMS0080 (FR-SMS-026) | SMS | Screen | SCR-SMS-02, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.7 |
| SMS0080 | Generate a salary record on attendance approved (FR-SMS-040, 041; INT-01, INT-05) | SMS | Backend process (event) | – | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.8 |
| SMS0090 | Void the salary record on attendance reopened (FR-SMS-042; INT-02) | SMS | Backend process (event) | – | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.9 |
| SMS0100 | Nightly salary reconciliation (FR-SMS-043 to 045; JOB-CMN-01) | SMS | Backend job | – | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.10 |
| SMS0110 | Provide salary status for approved attendance (FR-SMS-046; INT-10); list waiting salary records of inactive reports (INT-11) | SMS | API | – | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.11 |
| SMS0120 | Supply SMS dashboard tiles, to-do items, inbox items and last reconciliation run (INT-07) | SMS | API | SCR-SH-03, SCR-SH-04 | POC | Approved | PMS-HLD-Part02-M4-SMS §3.2.12 |
| UM0010 | Create the user account at onboarding (FR-UM-001, 002; INT-08) | SUP (UM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §4.1.1 |
| UM0020 | Set up the PMS Administrator account at installation (FR-UM-004, 005) | SUP (UM) | Configuration | – | POC | Approved | PMS-HLD-Part02-M5-SUP §4.1.2 |
| UM0030 | Replace the password with a temporary one, clear the lock and end sessions (FR-UM-006) | SUP (UM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §4.1.3 |
| UM0040 | Disable the account and end sessions on deactivation (FR-UM-003, 007) | SUP (UM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §4.1.4 |
| UM0050 | Change the role and end sessions (FR-UM-010, 011) | SUP (UM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §4.1.5 |
| UM0060 | Check role and data scope on every request (FR-UM-013, 014) | SUP (UM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §4.1.6 |
| UM0070 | Return the neutral no-access response and page (FR-UM-015) | SUP (UM) | Screen | SCR-SH-00 | POC | Approved | PMS-HLD-Part02-M5-SUP §4.1.7 |
| AUTH0010 | Sign in (FR-AUTH-001 to 008, 014) | SUP (AUTH) | Screen | SCR-SH-01 | POC | Approved | PMS-HLD-Part02-M5-SUP §4.2.4 |
| AUTH0020 | Set password at first sign-in or after a reset (FR-AUTH-006, 010, 012, 013, 015) | SUP (AUTH) | Screen | SCR-SH-02 | POC | Approved | PMS-HLD-Part02-M5-SUP §4.2.5 |
| AUTH0030 | Change my password (FR-AUTH-011, 012, 015, 022) | SUP (AUTH) | Screen | SCR-SH-02 | POC | Approved | PMS-HLD-Part02-M5-SUP §4.2.6 |
| AUTH0040 | End the session after 30 minutes idle or at the absolute limit (FR-AUTH-020, 021; FR-CMN-016) | SUP (AUTH) | Backend process | SCR-SH-01 | POC | Approved | PMS-HLD-Part02-M5-SUP §4.2.7 |
| AUTH0050 | Log out (FR-AUTH-023) | SUP (AUTH) | Screen | SCR-SH-00 | POC | Approved | PMS-HLD-Part02-M5-SUP §4.2.8 |
| AUTH0060 | Record security events (FR-AUTH-030) | SUP (AUTH) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §4.2.9 |
| ADM0010 | Write audit log entries for every data change (FR-ADM-101 to 104) | SUP (ADM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §3.1.1 |
| ADM0020 | Extract a record's audit history on request (FR-ADM-105) | SUP (ADM) | Configuration (operations procedure) | – | POC | Approved | PMS-HLD-Part02-M5-SUP §3.1.2 |
| ADM0030 | Write activity log entries for operations, jobs and events (FR-ADM-111, 112, 115, 116) | SUP (ADM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §3.1.3 |
| ADM0040 | Create and carry the flow reference (FR-ADM-113) | SUP (ADM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §3.1.4 |
| ADM0050 | Show "Reference: <flow reference>" in system error messages (FR-ADM-114) | SUP (ADM) | Screen | SCR-SH-00 and every screen | POC | Approved | PMS-HLD-Part02-M5-SUP §3.1.5 |
| ADM0060 | Log refused requests (FR-ADM-117) | SUP (ADM) | Backend process | – | POC | Approved | PMS-HLD-Part02-M5-SUP §3.1.6 |

Totals: 77 functions – Shell 4, EIMS 20, AMS 13, LMS 9, SMS 12, SUP (UM) 7, SUP (AUTH) 6, SUP (ADM) 6.

## 5. Cross-module flows

One subsection per business flow that spans two or more modules (D-122). The step table under each diagram is its text version. Business statuses are those of the module BRDs §6; this section holds only the technical hand-over. Every user action and job run carries one flow reference through all steps (Part01 §10.5); every command carries the record version (FR-CMN-014, §6.1).

| Flow | Name | Integrations | Modules |
| --- | --- | --- | --- |
| XF-01 | Onboarding and account creation | INT-08 | EIMS, SUP (UM, AUTH), shell |
| XF-02 | Attendance approval → salary generation | INT-01, INT-04, INT-05 | AMS, SMS, EIMS, shell |
| XF-03 | Salary dispute → reopen attendance → void salary record | INT-02, INT-10 | SMS, AMS, shell |
| XF-04 | Nightly salary reconciliation | JOB-CMN-01, INT-05 | SMS, AMS, EIMS |
| XF-05 | Dashboard and approvals inbox composition | INT-07, INT-03, INT-04, INT-06 | Shell, EIMS, AMS, LMS, SMS |
| XF-06 | Attendance and leave date check | INT-06 | AMS, LMS |
| XF-07 | Date-of-joining change check | INT-09 | EIMS, AMS, LMS |
| XF-08 | Manager change moving waiting items | INT-04 | EIMS, AMS, LMS, SMS, shell |
| XF-09 | Account changes ending sessions – deactivation, password reset, role change | INT-08 | EIMS, SUP (UM, AUTH), gateway |
| XF-10 | Waiting decisions check before a manager is deactivated or changed to Employee | INT-11 | EIMS, AMS, LMS, SMS |

### 5.1 XF-01 – Onboarding and account creation

| Item | Detail |
| --- | --- |
| Business purpose | A new employee gets an employee record and a user account in one Admin action, and can sign in and complete the profile |
| Trigger | Admin saves the onboarding form (SCR-EIMS-02) |
| Modules involved | EIMS, SUP (UM through the identity provider, AUTH), shell |
| Requirement refs | FR-EIMS-010, 011, 014, 040, 041; FR-UM-001, 002; FR-AUTH-006, 010, 013; INT-08; BRD §5.1 steps 1–2; UJ-EIMS-01, UJ-SYS-04, UJ-SH-01, UJ-SH-02; D-104 (OI-EIMS-01) |
| Pre-conditions / post-conditions | Pre: Admin signed in; manager chosen or "None – top-level" (only one top-level employee). Post: employee Draft; account enabled with the Employee Id as user name, the chosen role and a temporary password that must be replaced at first sign-in; temporary password shown once to the Admin |

```mermaid
sequenceDiagram
  actor A as Admin
  participant SH as Shell / EIMS screens
  participant GW as API gateway
  participant E as EIMS
  participant IDP as Identity provider
  actor U as Employee
  A->>SH: Save onboarding form
  SH->>GW: Create employee (session cookie)
  GW->>E: Create employee (access token, flow reference)
  E->>E: Validate, generate Employee Id and temporary password
  E->>IDP: Create account (Employee Id, role, temporary password)
  IDP-->>E: Account created
  E->>E: Commit employee as Draft, audit entries
  E-->>A: Employee Id and temporary password (shown once)
  A-->>U: Temporary password by company email (outside PMS)
  U->>GW: Sign in with temporary password
  GW->>IDP: Authorization code flow
  IDP-->>U: Set password, then dashboard with "complete your profile" banner
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | EIMS | EIMS0020 | Sync API through the gateway | Create employee – API-EIMS-02 (PMS-HLD-Part02-M1-EIMS §3.2.2) | Validation only (FR-EIMS-011, 014) |
| 2 | EIMS | EIMS0030 | Internal | – | Employee Id sequence, never reused (FR-EIMS-040) |
| 3 | SUP (UM) | UM0010 | Sync API to the identity provider (INT-08), service account | Identity provider admin API | Keyed by Employee Id (Part01 §8.5) |
| 4 | EIMS | EIMS0020 | Internal | – | Local transaction: employee Draft and audit entries (ADM0010) |
| 5 | – | – | Manual hand-over by company email (D-104) | – | – |
| 6 | SUP (AUTH) | AUTH0010, AUTH0020 | Sign-in through the gateway (Part01 §8.2 row 13) | OIDC | Identity provider |
| 7 | Shell, EIMS | SH0020, EIMS0200 | Sync API (INT-07) | Dashboard card – API-EIMS-27 (PMS-HLD-Part02-M1-EIMS §3.2.20) | Read only |

**Failure handling & compensation:** If the account cannot be created, the onboarding is refused with "Reference: <flow reference>" and no employee is saved. Settled (OI-P02-01 closed, D-191): UM0010 runs inside the EIMS local transaction and the commit follows its success, so a failure rolls back and no Employee Id gap is left (PMS-HLD-Part02-M1-EIMS, D-132); a half-done onboarding is repaired by the next onboarding, which creates or takes over the account keyed by Employee Id (PMS-HLD-Part02-M5-SUP UM0010, D-187, D-189).

**Reconciliation:** None automatic in the POC. A mismatch between employees and accounts is found by IT operations from the activity log (refused or failed onboarding with its flow reference).

### 5.2 XF-02 – Attendance approval → salary generation

| Item | Detail |
| --- | --- |
| Business purpose | Every approved attendance gets exactly one salary record within 1 minute, at the current hourly wage rate |
| Trigger | Approver approves one or several attendance entries (SCR-AMS-03 or approvals inbox) |
| Modules involved | AMS, SMS, EIMS, shell |
| Requirement refs | FR-AMS-022, 030; FR-SMS-040, 041; FR-CMN-011, 014; BR-CMN-08, 12, 13; INT-01, INT-04, INT-05; NFR-01, NFR-06; UJ-AMS-03, UJ-SYS-01; ADR-006 |
| Pre-conditions / post-conditions | Pre: attendance Submitted; approver is the owner's manager (Admin for the top-level employee), never the owner. Post: attendance Approved and locked; salary record Generated with hours, copied rate and amount |

```mermaid
sequenceDiagram
  actor M as Approver
  participant GW as API gateway
  participant A as AMS
  participant E as EIMS
  participant B as Broker topic / SMS subscription
  participant S as SMS
  M->>GW: Approve selected attendance (ids, versions)
  GW->>A: Approve (access token, flow reference)
  A->>E: Resolve approver (INT-04)
  E-->>A: Approver
  A->>A: Per item: Approved, version + 1, audit, outbox row (one transaction)
  A-->>M: Result per item
  A->>B: Outbox relay publishes attendance-approved
  B->>S: Deliver (durable subscription)
  S->>S: Event id new? attendance version above last applied?
  S->>E: Current hourly wage rate (INT-05, service token)
  E-->>S: Rate
  S->>S: Salary record Generated, processed event and version stored (one transaction)
  S-->>B: Acknowledge
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | AMS | AMS0060 | Sync API through the gateway | Approve attendance – API-AMS-08 (PMS-HLD-Part02-M2-AMS §3.2.6) | Version check per item (§6.1) |
| 2 | EIMS | EIMS0180 | Sync API (INT-04), user token relayed | Resolve approver – API-EIMS-24 (PMS-HLD-Part02-M1-EIMS §3.2.18) | Read only |
| 3 | AMS | AMS0060 | Internal | – | Local transaction per item: status, version, audit, outbox row |
| 4 | AMS | AMS0090 | Event publish | attendance-approved (INT-01, §7.2) | Transactional outbox |
| 5 | SMS | SMS0080 | Event consume | attendance-approved | Idempotent consumer: event id and attendance version (§6.2) |
| 6 | EIMS | EIMS0190 | Sync API (INT-05), service token | Hourly wage rate – API-EIMS-26 (PMS-HLD-Part02-M1-EIMS §3.2.19) | Read only; event not acknowledged until read |
| 7 | SMS | SMS0080 | Internal | – | Local transaction: salary record, processed-event record, audit |

**Failure handling & compensation:** In a bulk approval, failed items stay selected with their own error, the others are approved (FR-CMN-014). If the broker is down, outbox rows stay unsent and the relay retries until confirmed. If SMS or EIMS (rate) is unavailable, the event is not acknowledged and is redelivered with backoff; after 5 attempts it goes to the dead-letter queue and IT operations are alerted (§6.2). A duplicate or older event is ignored. No compensation of the approval is needed: the hand-over is eventually consistent.

**Reconciliation:** XF-04 creates any salary record still missing the next night.

### 5.3 XF-03 – Salary dispute → reopen attendance → void salary record

| Item | Detail |
| --- | --- |
| Business purpose | A disputed wage ends either confirmed (Keep as is) or corrected through the attendance, with no voided amount counted anywhere |
| Trigger | Employee disputes a Manager Approved salary record; the approver chooses Keep as is or Reopen attendance (SCR-SMS-02, approvals inbox, or team attendance history); Reopen is possible only while the attendance owner is active – for an inactive owner the dispute is closed with Keep as is (BR-CMN-15, D-213) |
| Modules involved | SMS, AMS, shell |
| Requirement refs | FR-SMS-009, 010, 025, 026, 042, 046; FR-AMS-024, 025, 031; FR-CMN-012; BR-CMN-03, 15, 16; INT-02, INT-10; UJ-SMS-02, UJ-SMS-03, UJ-AMS-04, UJ-SYS-03; D-33 |
| Pre-conditions / post-conditions | Pre: salary record Manager Approved; for Reopen, the attendance owner is active. Post: Keep as is – record Manager Approved again with the explanation; Reopen – attendance Rejected (back to the employee), salary record Voided with the reopen remarks and date; a new salary record follows when the attendance is approved again (XF-02) |

```mermaid
sequenceDiagram
  actor U as Employee
  actor M as Approver
  participant GW as API gateway
  participant S as SMS
  participant A as AMS
  participant B as Broker topic / SMS subscription
  U->>GW: Dispute salary record (remark, version)
  GW->>S: Dispute
  S->>S: Disputed, audit (one transaction)
  M->>GW: Team attendance history
  GW->>A: Team history
  A->>S: Salary status of approved attendance (INT-10)
  S-->>A: Disputed
  A-->>M: Row marked "Salary disputed"
  alt Keep as is
    M->>GW: Keep as is (explanation, version)
    GW->>S: Keep as is
    S->>S: Manager Approved, audit
  else Reopen attendance
    M->>GW: Reopen (remarks, attendance version)
    GW->>A: Reopen
    A->>A: Owner active? Inactive: AMS-BUS-005, nothing changes (BR-CMN-15)
    A->>S: Salary status (INT-10)
    S-->>A: Disputed
    A->>A: Rejected, version + 1, audit, outbox row (one transaction)
    A->>B: Outbox relay publishes attendance-reopened
    B->>S: Deliver
    S->>S: Version above last applied? Void non-voided record unless Accepted, audit
  end
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | SMS | SMS0030 | Sync API through the gateway | Dispute – API-SMS-03 (PMS-HLD-Part02-M4-SMS §3.2.3) | Local transaction, version check |
| 2 | AMS, SMS | AMS0050, SMS0110 | Sync API (INT-10), user token relayed | Salary status – API-SMS-07 (PMS-HLD-Part02-M4-SMS §3.2.11) | Read only; status unknown shown with Retry, Reopen not offered |
| 3a | SMS | SMS0060 | Sync API through the gateway | Keep as is – API-SMS-06 (PMS-HLD-Part02-M4-SMS §3.2.6) | Local transaction, version check |
| 3b | AMS | AMS0080 (from SMS0070 or AMS0050) | Sync API through the gateway | Reopen – API-AMS-10 (PMS-HLD-Part02-M2-AMS §3.2.8) | Version check on the attendance; refused with AMS-BUS-005 when the owner is inactive (BR-CMN-15, D-213) |
| 4 | SMS | SMS0110 | Sync API (INT-10), user token relayed | Salary status | Reopen refused unless the record is Disputed (server-side, D-122) |
| 5 | AMS | AMS0080 | Internal | – | Local transaction: status, version, audit, outbox row |
| 6 | AMS | AMS0090 | Event publish | attendance-reopened (INT-02, §7.2) | Transactional outbox |
| 7 | SMS | SMS0090 | Event consume | attendance-reopened | Idempotent consumer (event id, attendance version); void is idempotent; an Accepted record is never voided, only logged (BR-SMS-11) |
| 8 | AMS → SMS | AMS0030 → AMS0060 → SMS0080 | As XF-02 | attendance-approved | As XF-02; a new record because the earlier one is Voided (FR-SMS-041) |

**Failure handling & compensation:** If SMS cannot answer the salary status (step 4), the reopen is refused with a retry message and "Reference: <flow reference>". Between steps 5 and 7 the salary record stays Disputed (normally under 1 minute, NFR-01). An event that keeps failing goes to the dead-letter queue (§6.2). If Keep as is is taken by another approver between steps 4 and 7, the void still applies, because the attendance is no longer Approved (BR-CMN-15). Late or out-of-order approved and reopened events for one attendance are resolved by the version rule (§6.2): an event whose version is lower than or equal to the last applied one is ignored.

**Reconciliation:** XF-04 voids any non-voided salary record whose attendance is no longer Approved, except an Accepted record, which is final and only logged (BR-SMS-11, D-223).

### 5.4 XF-04 – Nightly salary reconciliation

| Item | Detail |
| --- | --- |
| Business purpose | Every approved attendance has exactly one non-voided salary record each morning (KPI-04) |
| Trigger | Schedule, daily at 01:00 IST (JOB-CMN-01) |
| Modules involved | SMS (job), AMS, EIMS, shell (Admin dashboard) |
| Requirement refs | FR-SMS-043 to 045; FR-AMS-032; FR-CMN-007; FR-ADM-112; JOB-CMN-01, INT-05; NFR-01 (run under 5 minutes), NFR-06; UJ-SYS-02; D-90; ADR-006 |
| Pre-conditions / post-conditions | Pre: no other run holds the job lock. Post: missing records created, stale records voided (never an Accepted record, which is logged), other mismatches logged; run logged with counts and shown as the last run on the Admin dashboard |

```mermaid
sequenceDiagram
  participant J as SMS reconciliation job
  participant DB as sms database
  participant A as AMS
  participant E as EIMS
  J->>DB: Take job lock (one instance)
  J->>J: New flow reference, log job start
  loop Each page
    J->>A: Approved attendance (paged, service token)
    A-->>J: Attendance ids, hours, versions
  end
  J->>DB: Compare with salary records
  J->>E: Hourly wage rate for each missing record (INT-05)
  J->>DB: Create missing (Generated), void stale except Accepted, one transaction per record
  J->>DB: Log mismatches and run result, release lock
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | SMS | SMS0100 | Job, database lock (Part01 §8.3) | – | One run at a time |
| 2 | AMS | AMS0100 | Sync paged API, service token | Approved attendance for reconciliation – API-AMS-11 (PMS-HLD-Part02-M2-AMS §3.2.10) | Read only |
| 3 | EIMS | EIMS0190 | Sync API (INT-05), service token | Hourly wage rate | Read only |
| 4 | SMS | SMS0100 | Internal | – | Local transaction per created or voided record; attendance version stored as for events (§6.2) |
| 5 | SMS | SMS0100, SMS0120 | Internal; Admin dashboard card (INT-07) | Dashboard card | Run record (start, end, result, counts) |

**Failure handling & compensation:** If AMS or EIMS cannot be reached, the job retries the run; a run that still fails is logged as failed with its flow reference, IT operations are alerted, and the Admin dashboard shows the failed last run; the next night repairs, and the Admin restarts the service if two runs in a row fail (BRD §7 JOB-CMN-01, UJ-SYS-02). Each record is created or voided in its own transaction, so a run that stops half-way leaves no partial record and can simply be repeated. Other mismatches (FR-SMS-044) are logged, never changed.

**Reconciliation:** This flow is the reconciliation for XF-02 and XF-03.

### 5.5 XF-05 – Dashboard and approvals inbox composition

| Item | Detail |
| --- | --- |
| Business purpose | Every user sees the next action across modules on one page, and approvers decide items of all modules in one place |
| Trigger | User opens Home (SCR-SH-03) or Approvals (SCR-SH-04); the menu's pending count on every page (SCR-SH-00) |
| Modules involved | Shell, EIMS, AMS, LMS, SMS |
| Requirement refs | FR-CMN-001 to 016; BR-CMN-08, 12, 16; INT-07, INT-03, INT-04, INT-06; BRD §5.3; UJ-SH-03, UJ-SH-04; NFR-02; D-58 |
| Pre-conditions / post-conditions | Pre: signed in. Post: each card shows its module's data or "Couldn't load" with Retry; the empty "Things to do" text and the hidden approval card follow the rules of §6.5 (FR-CMN-003, FR-CMN-006); inbox decisions are applied by the owning module |

```mermaid
sequenceDiagram
  actor U as User
  participant SH as Shell
  participant GW as API gateway
  participant E as EIMS
  participant A as AMS
  participant L as LMS
  participant S as SMS
  U->>SH: Open Home or Approvals
  par One call per module card
    SH->>GW: EIMS card
    GW->>E: Tiles, to-dos, inbox items
  and
    SH->>GW: AMS card
    GW->>A: Tiles, to-dos, missing days, inbox items
    A->>E: Employee details and direct reports (INT-03, INT-04)
    A->>L: Leave days for missing-day check (INT-06)
  and
    SH->>GW: LMS card
    GW->>L: Tiles, to-dos, inbox items
  and
    SH->>GW: SMS card
    GW->>S: Tiles, to-dos, inbox items, last reconciliation
  end
  SH-->>U: Cards render independently
  U->>SH: Approve selected (or reject, keep as is, reopen)
  SH->>GW: One request per module with its items
  GW-->>SH: Result per item
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | Shell | SH0010, SH0020, SH0030 | Client composition, one call per card (Part01 §8.4) | – | – |
| 2 | EIMS | EIMS0200 | Sync API (INT-07), user session | EIMS card – API-EIMS-27, API-EIMS-28 (PMS-HLD-Part02-M1-EIMS §3.2.20) | Read only, role and scope applied in the query |
| 3 | AMS | AMS0130 | Sync API (INT-07); calls EIMS0170, EIMS0180 and LMS0070 | AMS card – API-AMS-14, API-AMS-15 (PMS-HLD-Part02-M2-AMS §3.2.13) | Read only |
| 4 | LMS | LMS0090 | Sync API (INT-07); calls EIMS0170, EIMS0180 | LMS card – API-LMS-11, API-LMS-12 (PMS-HLD-Part02-M3-LMS §3.2.9) | Read only |
| 5 | SMS | SMS0120 | Sync API (INT-07); calls EIMS0170, EIMS0180 | SMS card – API-SMS-08, API-SMS-09 (PMS-HLD-Part02-M4-SMS §3.2.12) | Read only; earnings count only Manager Approved and Accepted records, Voided excluded from every total (BR-CMN-16, D-225) |
| 6 | Shell → module | SH0040 → EIMS0150 / 0160, AMS0060 / 0070, LMS0050 / 0060, SMS0050 / 0060, SMS0070 → AMS0080 | Sync API through the gateway, one request per module | Module approve / reject / keep / reopen APIs | Per item: local transaction and version check in the owning module |

**Failure handling & compensation:** A module that is unavailable fails only its own card with Retry and the flow reference (FR-CMN-008); the menu count leaves that module out until it answers. In a bulk decision each item succeeds or fails on its own; failed items stay selected with their own error (FR-CMN-014). No cross-module transaction is needed.

**Reconciliation:** Not applicable; every card is read fresh from the owning module (no cache server in the POC, D-110 (8)).

### 5.6 XF-06 – Attendance and leave date check

| Item | Detail |
| --- | --- |
| Business purpose | No date carries both attendance and leave (BR-CMN-10) |
| Trigger | Employee submits attendance (SCR-AMS-02) – a draft save checks date rules only, FR-AMS-011, D-234; employee submits a leave request (SCR-LMS-02) |
| Modules involved | AMS, LMS |
| Requirement refs | BR-CMN-10; FR-AMS-007, 011, 012, 014; FR-LMS-012 to 014; INT-06; D-77 |
| Pre-conditions / post-conditions | Pre: profile approved (BR-CMN-09). Post: the record is saved or submitted only if the other module confirms no conflicting record |

```mermaid
sequenceDiagram
  actor U as Employee
  participant A as AMS
  participant L as LMS
  U->>A: Submit attendance for a date
  A->>L: Submitted or approved leave on the date? (INT-06)
  L-->>A: Yes / no
  A-->>U: Submitted, or "You have leave on <date>"
  U->>L: Submit leave for a date range
  L->>A: Submitted or approved attendance on the dates? (INT-06)
  A-->>L: Dates found / none
  L-->>U: Submitted, or "You already have attendance on <date>"
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | AMS | AMS0030 | Sync API through the gateway | Submit attendance – API-AMS-03 with `submit` = true, API-AMS-05 (PMS-HLD-Part02-M2-AMS §3.2.3) | Local transaction after the check |
| 2 | LMS | LMS0070 | Sync API (INT-06), service token (Part01 §9.9) | Leave on date – API-LMS-09 (PMS-HLD-Part02-M3-LMS §3.2.7) | Read only |
| 3 | LMS | LMS0020 | Sync API through the gateway | Submit leave – API-LMS-03, API-LMS-04 (PMS-HLD-Part02-M3-LMS §3.2.2) | Local transaction after the check |
| 4 | AMS | AMS0110 | Sync API (INT-06), service token | Attendance on dates – API-AMS-12 (PMS-HLD-Part02-M2-AMS §3.2.11) | Read only |

**Failure handling & compensation:** If the check cannot be made, the submit is refused with a retry message and the flow reference; the check is never skipped (Part01 §8.2 row 7). A draft save makes no leave check, so it works while LMS is down (FR-AMS-011, D-234). Two submissions for the same employee and date reaching AMS and LMS at the same moment can each pass the other's check; the conflict is refused when either record is approved, because the approval re-checks the other module (AMS0060 through LMS0070, LMS0050 through AMS0110) – OI-P02-02 settled (PMS-HLD-Part02-M2-AMS, D-147).

**Reconciliation:** None in the POC; the re-check at approval closes the gap (D-147).

### 5.7 XF-07 – Date-of-joining change check

| Item | Detail |
| --- | --- |
| Business purpose | No attendance or leave lies before an employee's date of joining |
| Trigger | Admin changes the date of joining (SCR-EIMS-02) |
| Modules involved | EIMS, AMS, LMS |
| Requirement refs | FR-EIMS-015; BR-EIMS-05; BR-LMS-11; INT-09; D-71, D-225 |
| Pre-conditions / post-conditions | Pre: Admin signed in. Post: the new date is saved only if neither AMS nor LMS holds a record before it (leave: only Submitted or Approved counts; Cancelled and Rejected do not, BR-LMS-11) |

```mermaid
sequenceDiagram
  actor AD as Admin
  participant E as EIMS
  participant A as AMS
  participant L as LMS
  AD->>E: Save new date of joining (version)
  par
    E->>A: Attendance before the date? (INT-09)
  and
    E->>L: Submitted or Approved leave before the date? (INT-09)
  end
  A-->>E: Yes / no
  L-->>E: Yes / no
  E-->>AD: Saved, or refused with the reason
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | EIMS | EIMS0040 | Sync API through the gateway | Update Admin-owned fields – API-EIMS-04 (PMS-HLD-Part02-M1-EIMS §3.2.4) | Version check |
| 2 | AMS | AMS0120 | Sync API (INT-09), service token | Records before date – API-AMS-13 (PMS-HLD-Part02-M2-AMS §3.2.12) | Read only |
| 3 | LMS | LMS0080 | Sync API (INT-09), service token | Records before date – API-LMS-10 (PMS-HLD-Part02-M3-LMS §3.2.8) | Read only |
| 4 | EIMS | EIMS0040 | Internal | – | Local transaction and audit |

**Failure handling & compensation:** If either check cannot be made, the change is refused with the flow reference (Part01 §8.2 row 10). A backdated record saved in AMS or LMS during the change is the same check-then-act case as XF-06: AMS0060 re-checks the date of joining at approval (D-147); LMS0050 re-checks the from date of each leave request against the current date of joining at approval (PMS-HLD-Part02-M3-LMS, D-162, D-166).

**Reconciliation:** None.

### 5.8 XF-08 – Manager change moving waiting items

| Item | Detail |
| --- | --- |
| Business purpose | After a manager change, new and already waiting items of the employee are decided by the new manager; the old manager no longer sees the employee |
| Trigger | Admin changes an employee's manager (SCR-EIMS-02) |
| Modules involved | EIMS, AMS, LMS, SMS, shell |
| Requirement refs | FR-EIMS-014, 017; FR-UM-014; BR-CMN-01, 08; INT-04; D-104 (OI-04); Part01 §9.7 |
| Pre-conditions / post-conditions | Pre: new manager is an active employee with the Manager role and creates no reporting loop. Post: every approval view, inbox and data-scope check resolves the approver from the new Manager Id |

```mermaid
sequenceDiagram
  actor AD as Admin
  participant E as EIMS
  actor NM as New manager
  participant SH as Shell
  participant X as AMS / LMS / SMS
  AD->>E: Save new manager (version)
  E->>E: Manager Id updated, audit (one transaction)
  NM->>SH: Open approvals inbox or team view
  SH->>X: Inbox items / team records
  X->>E: Direct reports and approver (INT-03, INT-04)
  E-->>X: Current reporting line
  X-->>NM: Waiting items of the employee now listed
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | EIMS | EIMS0040 | Sync API through the gateway | Update Admin-owned fields | Local transaction and audit; version check |
| 2 | AMS, LMS, SMS, EIMS | AMS0050 / 0130, LMS0040 / 0090, SMS0040 / 0120, EIMS0140 / 0200 | Sync API (INT-07 and module views) | Module card and team views | Read only |
| 3 | EIMS | EIMS0170, EIMS0180 | Sync API (INT-03, INT-04), user token relayed | Employee details, approver | Read only |
| 4 | AMS, LMS, SMS, EIMS | Approve / reject functions | Sync API through the gateway | Module decision APIs | Approver checked again at decision time (INT-04) |

**Failure handling & compensation:** Nothing is copied between modules: a waiting item has no stored approver until it is decided, and the approver is resolved from the current Manager Id each time an item is listed or decided (Part01 §9.7), so the move is immediate and needs no compensation. The Approver Id is stored on the record only with the decision (BR-CMN-02). If EIMS cannot be reached, approval views and decisions fail with the flow reference rather than fall back to an old reporting line.

**Reconciliation:** Not needed.

### 5.9 XF-09 – Account changes ending sessions: deactivation, password reset, role change

| Item | Detail |
| --- | --- |
| Business purpose | An Admin change to an account takes effect on every open session at once |
| Trigger | Admin deactivates an employee, resets a password or changes a role (SCR-EIMS-01, SCR-EIMS-02) |
| Modules involved | EIMS, SUP (UM, AUTH), API gateway, shell |
| Requirement refs | FR-EIMS-005, 012, 016, 018; FR-UM-003, 006, 007, 010, 011; FR-AUTH-004, 022; FR-CMN-016; BR-CMN-06, 14; INT-08; D-97, D-100, D-104 (OI-02), D-111 (6) |
| Pre-conditions / post-conditions | Pre: deactivation – no active direct reports (BR-CMN-14); role change Manager → Employee – no active direct reports (FR-EIMS-016). Post: deactivation – employee Inactive, account disabled; reset – temporary password set, lock and failed-attempt count cleared; role change – new role held; in all three, every open session of the user has ended |

```mermaid
sequenceDiagram
  actor AD as Admin
  participant E as EIMS
  participant IDP as Identity provider
  participant GW as API gateway (all instances)
  actor U as Affected user
  AD->>E: Deactivate / reset password / change role
  E->>E: Check rules (direct reports)
  E->>IDP: Disable account / set temporary password and clear lock / change role (INT-08)
  E->>IDP: End all sessions of the user
  IDP->>GW: Back-channel logout per session
  GW->>GW: Drop the gateway sessions (relayed between instances)
  E->>E: Commit employee change and audit
  E-->>AD: Done (temporary password shown once for a reset)
  U->>GW: Next action in an ended session
  GW-->>U: Sign-in page
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | EIMS | EIMS0050, EIMS0060, EIMS0040 | Sync API through the gateway | Deactivate / reset password / update Admin-owned fields | Rule checks on EIMS data |
| 2 | SUP (UM) | UM0040, UM0030, UM0050 | Sync API to the identity provider (INT-08), service account | Identity provider admin API | Keyed by Employee Id |
| 3 | SUP (AUTH) | AUTH0040 | Back-channel logout to the gateway (Part01 §9.6) | OIDC back-channel logout | Every gateway instance drops the session |
| 4 | EIMS | EIMS0050, EIMS0060, EIMS0040 | Internal | – | Local transaction and audit (password never recorded) |
| 5 | Shell | SH0010 | Next request | – | Sign-in page; a role change shows the new menu after sign-in |

**Failure handling & compensation:** If the identity provider cannot be reached, the Admin action is refused with the flow reference and nothing changes. Settled (OI-P02-01 closed, D-191): every UM call runs inside the EIMS local transaction and the commit follows its success; a failure rolls back and the Admin repeats the action; disable, reset and role change end all of the user's sessions with back-channel logout, the refresh failure as backstop (PMS-HLD-Part02-M1-EIMS D-133, D-134; PMS-HLD-Part02-M5-SUP D-189); a database restore is OI-P02M1-01. Deactivation does not touch AMS, LMS or SMS: waiting items stay with the approver and other open items stay as they are (BR-CMN-06). A user's own password change ends only their other sessions and stays within AUTH (AUTH0030, D-100).

**Reconciliation:** None automatic in the POC; identity-provider security events (AUTH0060) and the activity log show every account change with its flow reference.

### 5.10 XF-10 – Waiting decisions check before a manager is deactivated or changed to Employee

| Item | Detail |
| --- | --- |
| Business purpose | A manager is not deactivated, or changed to Employee, while decisions of former team members still wait for them (BR-CMN-14, BR-EIMS-06, D-213, D-223) |
| Trigger | Admin deactivates an employee, or changes a Manager's role to Employee, who has inactive direct reports (SCR-EIMS-02) |
| Modules involved | EIMS, AMS, LMS, SMS |
| Requirement refs | FR-EIMS-018, FR-EIMS-016; BR-CMN-06, 14; BR-EIMS-06; INT-11; FR-AMS-034, FR-LMS-029, FR-SMS-047; D-213, D-223 |
| Pre-conditions / post-conditions | Pre: Admin signed in; the employee has no active direct reports. Post: the employee is deactivated only if no Submitted attendance, Submitted leave, generated or disputed salary record or pending profile change of an inactive report waits for them |

```mermaid
sequenceDiagram
  actor AD as Admin
  participant E as EIMS
  participant A as AMS
  participant L as LMS
  participant S as SMS
  AD->>E: Deactivate manager
  par
    E->>A: Waiting entries of inactive reports? (INT-11)
  and
    E->>L: Waiting requests of inactive reports? (INT-11)
  and
    E->>S: Waiting salary records of inactive reports? (INT-11)
  end
  A-->>E: Count and items
  L-->>E: Count and items
  S-->>E: Count and items
  E-->>AD: Deactivated (or role changed), or refused with the waiting items (EIMS-BUS-008, EIMS-BUS-009)
```

**Text version of the diagram:** the step table below.

| Step | Module | Function id | Interaction (sync API / event / job) | API / event | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- | --- |
| 1 | EIMS | EIMS0050 | Internal | Read inactive direct reports and count Submitted profile changes (PROFILE_CHANGE_REQUEST); no lock (PMS-HLD-Part02-M1-EIMS §3.2.5) | Read only, before the transaction |
| 2 | AMS | AMS0120 | Sync API (INT-11), service token | Waiting entries – API-AMS-16 (PMS-HLD-Part02-M2-AMS §3.2.12) | Read only |
| 3 | LMS | LMS0080 | Sync API (INT-11), service token | Waiting requests – API-LMS-13 (PMS-HLD-Part02-M3-LMS §3.2.8) | Read only |
| 4 | SMS | SMS0110 | Sync API (INT-11), service token | Waiting salary records – API-SMS-10 (PMS-HLD-Part02-M4-SMS §3.2.11) | Read only |
| 5 | EIMS | EIMS0050 | Internal | Deactivation transaction and UM call as in XF-09 | Local transaction and audit |

**Failure handling & compensation:** Calls run in parallel, in batches of 50 employee ids. Waiting items give 422 EIMS-BUS-008 (deactivation, EIMS0050) or EIMS-BUS-009 (role change Manager → Employee, EIMS0040, D-223) listing the items by module; a failed call gives 503 EIMS-SYS-003 with the flow reference (Part01 §8.2 row 15) and nothing changes. A decision item created after the check (for example a salary record generated by the nightly job) has no active approver: exception case OI-P02M1-04 (closed 9 Dec 2026) – the Administrator may decide it with a justification in the remarks.

**Reconciliation:** None; the Admin repeats the deactivation after the items are decided.

## 6. Common design conventions

Conventions every module document applies. Values that a standard will detail refer to the planned standard; the conventions themselves are fixed here (D-124).

### 6.1 API conventions

| Topic | Convention |
| --- | --- |
| Base path and versioning | `/api/<module>/v1/<resource>`, module context first, then the major version (D-122): `/api/eims/v1`, `/api/ams/v1`, `/api/lms/v1`, `/api/sms/v1`. The edge passes `/api` to the API gateway, which routes by `/api/<module>` (Part01 §8.2 row 12). Each module versions its contract on its own; additive changes stay in v1. Version scheme and compatibility rules: docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-08 to 12, D-200; OI-P01a-11 closed) |
| User and system APIs | APIs a user calls (through the gateway, or relayed by another service on behalf of a user, Part01 §9.9) are normal resources. APIs only systems call with a service token – INT-05, INT-06, INT-09, the reconciliation query and the identity-provider hand-over – are grouped under `/api/<module>/v1/internal/…`, which the gateway never routes from the browser |
| Contracts | One OpenAPI 3 contract per module and major version in `contracts/openapi/` (e.g. `ams-v1.yaml`), written before implementation (D-16, D-18); each operation carries its API id `API-<MOD>-nn` (§7.1) and a function id (§4) |
| Resource naming | Plural nouns in kebab-case, ids in the path (`/attendance-entries/{id}`, `/leave-requests/{id}`, `/salary-records/{id}`, `/employees/{employeeId}`, `/profile-change-requests/{id}`). A status change is an action sub-resource with POST (`/{id}/submit`, `/{id}/approve`, `/{id}/reject`, `/{id}/withdraw`, `/{id}/reopen`, `/{id}/accept`, `/{id}/dispute`, `/{id}/keep-as-is`, `/{id}/discard`, `/{id}/cancel`); a bulk action is POST on the collection action (`/attendance-entries/approve`) with a list of items |
| Methods and status codes | GET reads (safe, may be retried); POST creates (201 with the created record) and runs actions (200 with the updated record, or per-item results for bulk); PUT saves a whole draft or form (200); no DELETE – records are never physically deleted (BR-CMN-06), discard and cancel are actions. Errors: 400 validation (VAL), 401 no or expired session, 403 route not allowed for the role (ACC), 404 record not found or outside the data scope (ACC, neutral, §6.3), 409 changed by someone else (CON), 422 business rule (BUS), 503 a dependency is unavailable (SYS), 500 unexpected (SYS) |
| Request / response envelope | No wrapper for single records. Lists: `{ items, page, size, totalItems }`. Bulk actions: `{ results: [ { id, outcome: "done" \| "failed", version, error } ] }`, always 200 when the request itself was valid, so failed items keep their own error and stay selected (FR-CMN-014) |
| Error format | Problem details (RFC 9457) with PMS fields – §6.3 |
| Pagination, sorting, filtering | Server-side paging on every list (AP-DATA-17): `page` (from 1) and `size` (default 25, maximum 100); `sort=<field>,asc\|desc` on the fields the module document lists; filters as named query parameters; date ranges `from` and `to`, inclusive, from on or before to. The reconciliation read API-AMS-11 (AMS0100) is the one exception: keyset paging after the last attendance id (`after`, `nextAfter`), so approvals during the run never shift pages (PMS-HLD-Part02-M2-AMS, D-154) |
| Idempotency | No idempotency key in the POC: commands are never retried automatically (Part01 §8.5); a repeated command is refused by the status rules or the version check. Reads are retried up to 2 times. Event consumers are idempotent (§6.2) |
| Concurrency | Every business record has an integer version, raised by 1 on each change; the same number is carried in events as the subject version (§6.2). Every command carries the version it was based on in its body – per item in bulk commands. A mismatch returns 409 with code `<MOD>-CON-001` and the message to refresh (FR-CMN-014, NFR-06) |
| Date, time, money, enum formats | JSON with camelCase names. Business dates (work date, leave dates, date of joining) as ISO dates `yyyy-mm-dd`, meaning the IST calendar date; times of day `HH:mm` (attendance in 15-minute steps); timestamps ISO-8601 in UTC with `Z`, shown in IST (BR-CMN-18, AP-DATA-13). Amounts and hourly wage rates as decimal strings with 2 decimals (e.g. `"2150.00"`), always INR, no currency field (D-08); hours as decimal numbers with 2 decimals. Status and type values as upper-case codes (`SUBMITTED`, `MANAGER_APPROVED`, `CASUAL`); screen labels follow the UX summaries |
| Correlation and tracing headers | `X-Flow-Ref` on every request and response: created by the gateway when a user request has none, by SMS for each job run, and passed on by every service call (Part01 §10.5); `traceparent` (W3C Trace Context) on every call. Every error body repeats the flow reference |
| Session and request protection | Browser → gateway: HttpOnly session cookie plus the CSRF token header on every POST and PUT (ADR-004, Part01 §9.6); gateway → service and service → service: bearer access token (user token relayed or service token, Part01 §9.9); payload limit 1 MB (Part01 §9.8) |

### 6.2 Event conventions

| Topic | Convention |
| --- | --- |
| Naming | `<module>.<entity>.<past-tense-verb>`: `ams.attendance.approved` (INT-01), `ams.attendance.reopened` (INT-02). One topic for attendance events with one durable subscription for SMS (Part01 §8.3) |
| Envelope | `eventId` (unique id), `eventType`, `eventVersion` (schema major version), `occurredAt` (UTC), `source` (module), `flowRef`, `traceparent`, `actor` (`type`: EMPLOYEE, ADMIN or SYSTEM; `id`: Employee Id or Admin user name), `subject` (`type`: attendance; `id`; `version` – the attendance's record version after the change), `data` (event payload). The actor is recorded in the consumer's audit entries (FR-ADM-102, Part01 §9.9) |
| Payload | Approved: attendance id, Employee Id, work date, from and to time, hours, approver and approval time (FR-AMS-030). Reopened: attendance id, Employee Id, work date, reopen remarks, reopened by and reopen time (FR-AMS-031, FR-SMS-042). Schemas in `contracts/events/` (e.g. `ams.attendance.approved-v1.json`), designed in PMS-HLD-Part02-M2-AMS §3.2.9 and §4.3 (v1, D-153); the approved event carries the from and to time (D-147) |
| Versioning and compatibility | Within one `eventVersion` only optional fields are added; a breaking change publishes a new version alongside the old until the consumer has moved; scheme in docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-08 to 12, D-200; OI-P01a-11 closed) |
| Delivery and ordering guarantees | At least once. The outbox row is written in the same transaction as the status change; the relay publishes unsent rows in the order they were written and marks them sent after the broker confirms (ADR-006). Arrival order is not guaranteed (redelivery, dead-letter, two SMS instances). **Ordering rule (D-122, closes OI-P01a-06):** for each attendance, SMS applies an event only if its `subject.version` is higher than the last version it applied for that attendance; otherwise it acknowledges the event, changes nothing and logs it as stale |
| Idempotent consumers | In one local transaction SMS checks the event id (already processed → acknowledge, no change), checks the ordering rule, applies the change (approved: create the Generated record unless a non-voided record already exists for the attendance, FR-SMS-041; reopened: void the non-voided record if there is one, never an Accepted record, BR-SMS-11) and stores the event id and the applied version. Without a salary record to void, the reopened version is still stored, so a late approved event with a lower version is ignored. The nightly reconciliation stores the version it read in the same way (XF-04). Storage in PMS-HLD-Part03 anchor §7 and PMS-HLD-Part03-M4-SMS §3.3 |
| Competing consumers | The SMS instances share the one subscription queue; each event goes to one instance (AP-CP-11). Two events for the same attendance handled at the same time by two instances are serialised by the per-attendance version record (one instance waits or fails and is redelivered), so the ordering rule holds |
| Dead-letter and replay | Redelivery up to 5 times with backoff (1 s doubling); processing time limit 30 s; then the dead-letter queue, an alert to IT operations, and the nightly reconciliation repairs the business outcome (Part01 §8.5). A replayed event passes the same id and version checks, so a replay never undoes a newer change. The inspection and replay procedure is set in docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-25, 26, D-200; OI-P01a-07 closed) |

### 6.3 Error code scheme

Every error response uses problem details (RFC 9457) with three PMS fields:

| Field | Content |
| --- | --- |
| `type`, `title`, `status`, `detail` | Standard fields; `title` is the user message from the BRD / UX summary; `detail` never holds personal or confidential values or stack traces |
| `code` | `<MOD>-<CAT>-nnn` |
| `flowRef` | The flow reference; the frontend shows "Reference: <flow reference>" with every system error (FR-ADM-114) |
| `errors[]` | For validation and business-rule errors: `field`, `code`, `message` per field, shown at the field (UX summaries §7) |

| Category | Meaning | HTTP status | Message shown |
| --- | --- | --- | --- |
| VAL | Validation of input (BRD VR rules) | 400 | BRD / UX field message |
| BUS | Business rule refused (BRD BR rules, status rules) | 422 | BRD / UX message |
| CON | Changed by someone else (version mismatch) | 409 | Refresh message (FR-CMN-014) |
| ACC | Refused access – neutral response | 404 for a record (missing or outside the data scope); 403 for a route the role may not use | "You don't have access to this page." (FR-UM-015) |
| SYS | System or dependency error | 503 or 500 | Generic message plus "Reference: <flow reference>" |

| Module | Error code range / prefix | Owner |
| --- | --- | --- |
| EIMS | EIMS-VAL-001 to 015, EIMS-BUS-001 to 008, EIMS-CON-001, EIMS-ACC-001, 002, EIMS-SYS-001 to 003 | PMS-HLD-Part02-M1-EIMS §4.5 |
| AMS | AMS-VAL-001 to 014, AMS-BUS-001 to 005, AMS-CON-001, AMS-ACC-001, 002, AMS-SYS-001 to 004 | PMS-HLD-Part02-M2-AMS §4.5 |
| LMS | LMS-VAL-001 to 011, LMS-BUS-001 to 004, LMS-CON-001, LMS-ACC-001, 002, LMS-SYS-001 to 003 | PMS-HLD-Part02-M3-LMS §4.5 |
| SMS | SMS-VAL-001 to 006, SMS-BUS-001, 002, SMS-CON-001, SMS-ACC-001, 002, SMS-SYS-001, 002 | PMS-HLD-Part02-M4-SMS §4.5 |
| API gateway | GW-ACC-001 (401 no or ended session), GW-ACC-002 (403 CSRF token), GW-ACC-003 (429 rate limit), GW-VAL-001 (413 payload over 1 MB), GW-SYS-001 (503 service or identity provider unavailable), GW-SYS-002 (504 timeout); SUP has no UM-, AUTH- or ADM- codes – UM failures surface as EIMS-SYS-002, AUTH messages are identity-provider page texts (D-191) | PMS-HLD-Part02-M5-SUP §5.6 |
| Shell | SH-… (client-side errors, e.g. a card that cannot load) | This anchor §6.5 |

Rules:

- Every VAL and BUS code names the BRD VR or BR id it enforces; the error catalogue of each module is in its module document and is rolled up for the activity log (Part01 §10.3).
- **Neutral refused response (FR-UM-015, D-99):** a record that does not exist and a record outside the user's data scope return the same 404 body with code `<MOD>-ACC-001` and no record data; a route the role may never use returns 403 with `<MOD>-ACC-002`. The shell shows the same no-access page for both (UM0070). Both are written to the activity log as refused with the real reason, user and flow reference (FR-ADM-117).
- Sign-in, password and lockout messages are those of FR-AUTH-002 to 015, shown by the identity provider's pages; they never reveal whether an Employee Id exists (NFR-03).

### 6.4 Audit, activity log and notification conventions

| Topic | Convention |
| --- | --- |
| Audit log – what | Every create, update and status change of a business record (employee incl. Admin-owned fields, profile change request, attendance, leave, salary record) and every user-account change made through EIMS: one entry per changed field with old and new value; creation with its initial values; a status change with old and new status and the remarks entered (FR-ADM-101, 102, BR-CMN-19) |
| Audit log – where and how | In the owning module's own database, written in the same local transaction as the change (Part01 §5.1, D-110 (12)); append only, never changed or deleted, kept as long as the record (FR-ADM-103); sensitive values kept in full and protected like the record; passwords never recorded (FR-ADM-104). Entry fields: record type, record id, field, old value, new value, process (API id or job / event id, e.g. API-AMS-nn, JOB-CMN-01, INT-01), user (Employee Id, Admin user name or System; for event-driven changes the envelope actor), UTC time, flow reference. Table structure in PMS-HLD-Part03 anchor §2.5 |
| Account changes | Account create, role change, password reset and disable are audited by EIMS as account changes (no password values) and recorded by the identity provider as security events (FR-AUTH-030, AUTH0060) |
| Audit history extract | No viewer in the POC; IT operations extract a record's history at the request of the HR or Finance Manager (FR-ADM-105, ADM0020); procedure in docs/04-standards/PMS-STD-06-Logging-and-Observability.md (STD-OBS-23 to 25) |
| Activity log | Standard log record of Part01 §10.3 for every API operation, job and event: entry, each completed step, exit with result and duration (FR-ADM-111, 112); `process` = API id, job id or event type; refused requests with event type `refused` and the reason (FR-ADM-117); stale or duplicate events with event type `event-consumed` and result `ignored`. Masking of personal and confidential values (FR-ADM-115) and retention 90 days in Production (FR-ADM-116) as Part01 §10.8 |
| Step names | Each module document names the significant steps of its functions (e.g. `validated`, `approver-resolved`, `saved`, `outbox-written`), so a flow can be followed step by step with one flow reference (US-ADM-02) |
| Notifications | None in the POC (C-05; NM is Phase 2, D-57). Reminders are dashboard to-do items and approvals-inbox items (BRD §5.3, XF-05); the temporary password is passed on by the Admin outside PMS (D-104). Operational alerts to IT operations (Part01 §10.7, D-111 (4)) are not business notifications. §7.4 records this |

### 6.5 Frontend conventions

**Composition (ADR-001).** The shell application (`platform/shell-ui`) is built with the four module packages (`services/<module>/frontend`) into one application. The shell owns the layout, menu, session handling, the shared API client, the system-error and no-access pages, and the dashboard and inbox frames (SH0010 to SH0040). Each module package registers with the shell: its routes (under `/eims`, `/ams`, `/lms`, `/sms`), its menu items per role (navigation map, UX Journey Index), its dashboard card and its approvals-inbox tab with count. Packages never call each other's code; they call only their own module's API through the gateway, apart from documented cross-module actions (SMS0070 → AMS0080).

**Shared design system (D-122, closes OI-P01a-03).** A design-system part of the shell provides the style tokens and common components; module packages use only these and define no tokens of their own. It is consumed at build time with the shell (ADR-001); it is frontend code of the shell, not a shared backend library, so D-18 (contracts-only sharing between services) holds. Detail rules (naming, component API, upkeep) in docs/04-standards/PMS-STD-11-Frontend-and-UX.md (STD-FE-05 to 07, D-208).

| Style token group | Values (from the approved mockup style, D-27, `docs/01-ux/mockups/html/assets/pms-mockup.css`) |
| --- | --- |
| Colours – surfaces and text | background `#f5f7fa`, surface `#ffffff`, border `#dde3ea`, strong border `#c3ccd7`; text `#1f2933`, secondary `#52606d`, tertiary `#7b8794` |
| Colours – meaning | primary `#1f5fae` (hover `#184d8e`, tint `#e8f0fa`); success `#1e7b4f` (tint `#e3f4ea`); warning `#a35f00` (tint `#fdf1dc`); danger `#b42318` (tint `#fdeceb`); muted tint `#eef1f4` |
| Shape and type | radius 8 px; light shadow; system sans-serif font stack; base text 14 px, line height 1.5; visible focus outline 2 px in primary |
| Layout | header 56 px; sidebar 232 px; content area designed for 1366 px wide screens (NFR-04) |

| Common component | Used for | Source |
| --- | --- | --- |
| Layout – header with user menu, role-filtered sidebar with Approvals count, breadcrumb, page head | Every screen | SCR-SH-00 |
| Card and tile | Dashboard cards, module summary tiles | SCR-SH-03, SCR-AMS-01, SCR-LMS-01, SCR-SMS-01 |
| Table with toolbar, filters, tabs with counts, bulk-selection bar | Lists, team views, approvals inbox | SCR-SH-04, SCR-AMS-03, SCR-LMS-03, SCR-SMS-02, SCR-EIMS-01 |
| Status badge (Draft, Submitted, Approved, Rejected, Cancelled, Leave, warning) – text plus colour, never colour alone | Status display | All module screens; NFR-04 |
| Alert and banner | Status banners, remarks of a rejection, profile-not-approved banner | SCR-EIMS-03, SCR-AMS-02, SCR-LMS-02 |
| Form field with hint, required mark and field error | Forms | SCR-EIMS-02, SCR-EIMS-03, SCR-AMS-02, SCR-LMS-02, SCR-SH-02 |
| Buttons (primary, secondary, danger) | Actions | All |
| Dialog for confirmation and required remarks (up to 500 characters) | Reject, reopen, keep as is, dispute, discard, cancel, deactivate, reset password | BR-CMN-03; module screens |
| Toast | Success messages | All |
| Empty state, loading indicator, error panel with Retry and "Reference: <flow reference>" | Screen and card states | UX summaries §7; FR-CMN-008; FR-ADM-114 |
| No-access page | Neutral refused response | SCR-SH-00; FR-UM-015 |
| Month calendar grid | My attendance | SCR-AMS-01 |
| Key-value list and side-by-side compare | Profile view and change-request review | SCR-EIMS-03, SCR-EIMS-04 |

| Topic | Convention |
| --- | --- |
| State handling | The module API is the source of truth; each page loads its own data and keeps no copy across pages; after a command the affected records are reloaded; bulk results are shown per item and failed items stay selected (FR-CMN-014) |
| Errors and session | The shared API client sends the CSRF token, reads `X-Flow-Ref`, and maps responses: 401 → sign-in page with "Your session has expired. Please sign in again." (FR-CMN-016); 403 and 404 with an ACC code → no-access page; 400 / 422 → field or form messages; 409 → refresh message; 5xx → error panel with Retry and the reference |
| Screen states | Empty, loading, validation error, system error, no access as in each UX summary §7; a dashboard card fails on its own (FR-CMN-008) |
| Dashboard rules (SH0020, SCR-SH-03) | The shell builds the "Things to do" list from the to-do items that the module cards return (INT-07, one list, each item opening the screen where the user can act, FR-CMN-003). When every module card has answered and none returned a to-do item, the list shows "You're all caught up." (FR-CMN-003); a card that failed shows its own "Couldn't load" with Retry instead, and the empty text is not shown while any card is unanswered, because its items are unknown (FR-CMN-008). For a Manager the "Waiting for your approval" card shows the counts per module and a link to the approvals inbox; the shell hides the card when the sum of the counts that answered is 0 and no card failed (FR-CMN-006); the Employee view never shows it |
| Formats on screen | Dates and times in IST, amounts with ₹ and 2 decimals, hours with 2 decimals, labels and messages exactly as in the BRD and UX summaries; English only |
| Accessibility and browsers | WCAG 2.1 AA, contrast at least 4.5:1, keyboard operable, landmarks as SCR-SH-00 §8; latest Chrome and Edge on desktop (NFR-04) |

## 7. Roll-up inventories

Roll-ups of the module documents, keyed by id; complete for all five module documents (set consistency check, D-195).

### 7.1 API inventory

API ids `API-<MOD>-nn` and endpoints are assigned in the module documents (§6.1); this inventory rolls up all 81 APIs – EIMS 28, AMS 16, LMS 13, SMS 11, UM 7 (identity-provider admin interface, INT-08) and AUTH 6 (gateway session endpoints).

| API id | API name | Module | Method & endpoint | Roles | Idempotent | Function |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-01 | List employees | EIMS | GET /api/eims/v1/employees | Admin, Manager | Yes (read) | EIMS0010 |
| API-EIMS-02 | Onboard employee | EIMS | POST /api/eims/v1/employees | Admin | No (D-132) | EIMS0020 |
| API-EIMS-03 | Manager options | EIMS | GET /api/eims/v1/manager-options | Admin | Yes (read) | EIMS0020, EIMS0040 |
| API-EIMS-04 | Update admin details | EIMS | PUT /api/eims/v1/employees/{employeeId}/admin-details | Admin | No (version check) | EIMS0040 |
| API-EIMS-05 | Deactivate employee | EIMS | POST /api/eims/v1/employees/{employeeId}/deactivate | Admin | No (version check) | EIMS0050 |
| API-EIMS-06 | Reset password | EIMS | POST /api/eims/v1/employees/{employeeId}/reset-password | Admin | No | EIMS0060 |
| API-EIMS-07 | Get my profile | EIMS | GET /api/eims/v1/my-profile | Employee, Manager | Yes (read) | EIMS0070 |
| API-EIMS-08 | Save my profile draft | EIMS | PUT /api/eims/v1/my-profile | Employee, Manager | No (version check) | EIMS0080 |
| API-EIMS-09 | Submit my profile | EIMS | POST /api/eims/v1/my-profile/submit | Employee, Manager | No (version check) | EIMS0090 |
| API-EIMS-10 | Withdraw my profile | EIMS | POST /api/eims/v1/my-profile/withdraw | Employee, Manager | No (version check) | EIMS0100 |
| API-EIMS-11 | Get my change request | EIMS | GET /api/eims/v1/my-profile/change-request | Employee, Manager | Yes (read) | EIMS0110 |
| API-EIMS-12 | Start my change request | EIMS | POST /api/eims/v1/my-profile/change-request | Employee, Manager | No (one open request) | EIMS0110 |
| API-EIMS-13 | Save my change request | EIMS | PUT /api/eims/v1/my-profile/change-request | Employee, Manager | No (version check) | EIMS0110 |
| API-EIMS-14 | Submit my change request | EIMS | POST /api/eims/v1/my-profile/change-request/submit | Employee, Manager | No (version check) | EIMS0120 |
| API-EIMS-15 | Withdraw my change request | EIMS | POST /api/eims/v1/my-profile/change-request/withdraw | Employee, Manager | No (version check) | EIMS0130 |
| API-EIMS-16 | Get profile for review | EIMS | GET /api/eims/v1/employees/{employeeId}/profile-review | Manager, Admin | Yes (read) | EIMS0140 |
| API-EIMS-17 | Get change request for review | EIMS | GET /api/eims/v1/profile-change-requests/{id} | Manager, Admin | Yes (read) | EIMS0140 |
| API-EIMS-18 | Approve profiles | EIMS | POST /api/eims/v1/employees/profiles/approve | Manager, Admin | No (version check per item) | EIMS0150 |
| API-EIMS-19 | Approve change requests | EIMS | POST /api/eims/v1/profile-change-requests/approve | Manager, Admin | No (version check per item) | EIMS0150 |
| API-EIMS-20 | Reject profile | EIMS | POST /api/eims/v1/employees/{employeeId}/profile/reject | Manager, Admin | No (version check) | EIMS0160 |
| API-EIMS-21 | Reject change request | EIMS | POST /api/eims/v1/profile-change-requests/{id}/reject | Manager, Admin | No (version check) | EIMS0160 |
| API-EIMS-22 | Employee details (INT-03) | EIMS | GET /api/eims/v1/employees/{employeeId}/details | User token relayed (scope applied) or service token | Yes (read) | EIMS0170 |
| API-EIMS-23 | Employee details list (INT-03) | EIMS | GET /api/eims/v1/employee-details?employeeIds=… (up to 100) | User token relayed (scope applied) or service token | Yes (read) | EIMS0170 |
| API-EIMS-24 | Approver of an employee (INT-04) | EIMS | GET /api/eims/v1/employees/{employeeId}/approver | User token relayed or service token | Yes (read) | EIMS0180 |
| API-EIMS-25 | My approvees (INT-04) | EIMS | GET /api/eims/v1/my-approvees | User token relayed | Yes (read) | EIMS0180 |
| API-EIMS-26 | Current hourly wage rate (INT-05) – salary generation and the caller's own rate on My salary (D-174) | EIMS | GET /api/eims/v1/internal/employees/{employeeId}/hourly-wage-rate | Service token (SMS) | Yes (read) | EIMS0190 |
| API-EIMS-27 | EIMS dashboard card (INT-07) | EIMS | GET /api/eims/v1/dashboard-card | Employee, Manager, Admin | Yes (read) | EIMS0200 |
| API-EIMS-28 | EIMS approval items (INT-07) | EIMS | GET /api/eims/v1/approval-items (paged) | Manager, Admin | Yes (read) | EIMS0200 |
| API-AMS-01 | Get my attendance month | AMS | GET /api/ams/v1/my-attendance | Employee, Manager | Yes (read) | AMS0010 |
| API-AMS-02 | Get my attendance entry | AMS | GET /api/ams/v1/attendance-entries/{id} | Employee, Manager | Yes (read) | AMS0020 |
| API-AMS-03 | Create attendance entry (Draft, or submit) | AMS | POST /api/ams/v1/attendance-entries | Employee, Manager | No (one active entry per date) | AMS0020, AMS0030 |
| API-AMS-04 | Save attendance draft | AMS | PUT /api/ams/v1/attendance-entries/{id} | Employee, Manager | No (version check) | AMS0020 |
| API-AMS-05 | Submit attendance entry | AMS | POST /api/ams/v1/attendance-entries/{id}/submit | Employee, Manager | No (version check) | AMS0030 |
| API-AMS-06 | Discard attendance entry | AMS | POST /api/ams/v1/attendance-entries/{id}/discard | Employee, Manager | No (version check) | AMS0040 |
| API-AMS-07 | List team attendance | AMS | GET /api/ams/v1/team-attendance | Manager, Admin | Yes (read) | AMS0050 |
| API-AMS-08 | Approve attendance (INT-01 trigger) | AMS | POST /api/ams/v1/attendance-entries/approve | Manager, Admin | No (version check per item) | AMS0060 |
| API-AMS-09 | Reject attendance | AMS | POST /api/ams/v1/attendance-entries/{id}/reject | Manager, Admin | No (version check) | AMS0070 |
| API-AMS-10 | Reopen attendance (INT-02 trigger) | AMS | POST /api/ams/v1/attendance-entries/{id}/reopen | Manager, Admin (top-level employee) | No (version check) | AMS0080 |
| API-AMS-11 | Approved attendance for reconciliation (JOB-CMN-01) | AMS | GET /api/ams/v1/internal/approved-attendance (keyset paged) | Service token (SMS job) | Yes (read) | AMS0100 |
| API-AMS-12 | Attendance on dates (INT-06) | AMS | GET /api/ams/v1/internal/employees/{employeeId}/attendance-dates (at most 366 days) | Service token (LMS) | Yes (read) | AMS0110 |
| API-AMS-13 | Attendance before a date of joining (INT-09) | AMS | GET /api/ams/v1/internal/employees/{employeeId}/attendance-before | Service token (EIMS) | Yes (read) | AMS0120 |
| API-AMS-14 | AMS dashboard card (INT-07) | AMS | GET /api/ams/v1/dashboard-card | Employee, Manager, Admin | Yes (read) | AMS0130 |
| API-AMS-15 | AMS approval items (INT-07) | AMS | GET /api/ams/v1/approval-items (paged) | Manager, Admin | Yes (read) | AMS0130 |
| API-AMS-16 | Entries waiting for a decision (INT-11) | AMS | GET /api/ams/v1/internal/waiting-decisions | Service token (EIMS) | Yes (read) | AMS0120 |
| API-LMS-01 | Get my leave | LMS | GET /api/lms/v1/my-leave | Employee, Manager | Yes (read) | LMS0010 |
| API-LMS-02 | Get my leave request | LMS | GET /api/lms/v1/leave-requests/{id} | Employee, Manager | Yes (read) | LMS0020 |
| API-LMS-03 | Submit leave request | LMS | POST /api/lms/v1/leave-requests | Employee, Manager | No (overlap rule) | LMS0020 |
| API-LMS-04 | Resubmit leave request | LMS | POST /api/lms/v1/leave-requests/{id}/submit | Employee, Manager | No (version check) | LMS0020 |
| API-LMS-05 | Cancel leave request | LMS | POST /api/lms/v1/leave-requests/{id}/cancel | Employee, Manager | No (version check) | LMS0030 |
| API-LMS-06 | Get team leave | LMS | GET /api/lms/v1/team-leave | Manager, Admin | Yes (read) | LMS0040 |
| API-LMS-07 | Approve leave requests | LMS | POST /api/lms/v1/leave-requests/approve | Manager, Admin | No (version check per item) | LMS0050 |
| API-LMS-08 | Reject leave request | LMS | POST /api/lms/v1/leave-requests/{id}/reject | Manager, Admin | No (version check) | LMS0060 |
| API-LMS-09 | Leave dates in a range (INT-06) | LMS | GET /api/lms/v1/internal/employees/{employeeId}/leave-dates (at most 31 days, one item per date) | Service token (AMS) | Yes (read) | LMS0070 |
| API-LMS-10 | Leave before a date of joining (INT-09) | LMS | GET /api/lms/v1/internal/employees/{employeeId}/leave-before | Service token (EIMS) | Yes (read) | LMS0080 |
| API-LMS-11 | LMS dashboard card (INT-07) | LMS | GET /api/lms/v1/dashboard-card | Employee, Manager, Admin | Yes (read) | LMS0090 |
| API-LMS-12 | LMS approval items (INT-07) | LMS | GET /api/lms/v1/approval-items (paged) | Manager, Admin | Yes (read) | LMS0090 |
| API-LMS-13 | Leave waiting for a decision (INT-11) | LMS | GET /api/lms/v1/internal/waiting-decisions | Service token (EIMS) | Yes (read) | LMS0080 |
| API-SMS-01 | Get my salary | SMS | GET /api/sms/v1/my-salary (paged) | Employee, Manager (own) | Yes (read) | SMS0010 |
| API-SMS-02 | Accept salary records (1 to 100, one transaction each) | SMS | POST /api/sms/v1/salary-records/accept | Employee, Manager (own) | No (version check) | SMS0020 |
| API-SMS-03 | Dispute salary record | SMS | POST /api/sms/v1/salary-records/{id}/dispute | Employee, Manager (own) | No (version check) | SMS0030 |
| API-SMS-04 | Get team salary (Needs action, All records, team totals) | SMS | GET /api/sms/v1/team-salary (paged) | Manager, Admin | Yes (read) | SMS0040 |
| API-SMS-05 | Approve salary records (1 to 100, one transaction each) | SMS | POST /api/sms/v1/salary-records/approve | Manager, Admin | No (version check) | SMS0050 |
| API-SMS-06 | Keep salary record as is | SMS | POST /api/sms/v1/salary-records/{id}/keep-as-is | Manager, Admin | No (version check) | SMS0060 |
| API-SMS-07 | Salary status for approved attendance (INT-10): 1 to 100 attendance ids, status per id, NONE or NOT_IN_SCOPE from the SMS scope check (D-150, D-152, D-173) | SMS | GET /api/sms/v1/salary-status?attendanceIds= | Manager, Admin – user token relayed by AMS | Yes (read) | SMS0110 |
| API-SMS-08 | SMS dashboard card with the Admin last reconciliation run (INT-07) | SMS | GET /api/sms/v1/dashboard-card | Employee, Manager, Admin | Yes (read) | SMS0120 |
| API-SMS-09 | SMS approval items (INT-07) | SMS | GET /api/sms/v1/approval-items (paged) | Manager, Admin | Yes (read) | SMS0120 |
| API-SMS-10 | Salary records waiting for a decision (INT-11) | SMS | GET /api/sms/v1/internal/waiting-decisions | Service token (EIMS) | Yes (read) | SMS0110 |
| API-SMS-11 | Mark voided-record notices seen (NOT-SMS-06, D-223) | SMS | POST /api/sms/v1/my-salary/voided-notices/seen | Employee, Manager | Yes (idempotent) | SMS0010 |
| API-UM-01 | Find account by user name (INT-08) | SUP (UM) | GET /idp-admin/users?username={employeeId}&exact=true | EIMS user-management client | Yes (read) | UM0010, UM0030 to UM0050 |
| API-UM-02 | Create account (INT-08) | SUP (UM) | POST /idp-admin/users | EIMS user-management client | Keyed by Employee Id (take-over) | UM0010 |
| API-UM-03 | Set role (INT-08) | SUP (UM) | PUT /idp-admin/users/{accountId}/role | EIMS user-management client | Yes | UM0010, UM0050 |
| API-UM-04 | Set temporary password (INT-08) | SUP (UM) | PUT /idp-admin/users/{accountId}/temporary-password | EIMS user-management client | Repeat replaces (D-134) | UM0010, UM0030 |
| API-UM-05 | Clear lock (INT-08) | SUP (UM) | DELETE /idp-admin/users/{accountId}/lock | EIMS user-management client | Yes | UM0010, UM0030 |
| API-UM-06 | Enable or disable (INT-08) | SUP (UM) | PUT /idp-admin/users/{accountId}/enabled | EIMS user-management client | Yes | UM0010, UM0040 |
| API-UM-07 | End all sessions (INT-08) | SUP (UM) | POST /idp-admin/users/{accountId}/logout | EIMS user-management client | Yes | UM0010, UM0030 to UM0050 |
| API-AUTH-01 | Start sign-in | SUP (AUTH), gateway | GET /api/auth/v1/login | Public | Yes | AUTH0010, AUTH0040 |
| API-AUTH-02 | Sign-in callback | SUP (AUTH), gateway | GET /api/auth/v1/callback | Public (state, PKCE) | No | AUTH0010, AUTH0020 |
| API-AUTH-03 | Current session | SUP (AUTH), gateway | GET /api/auth/v1/session | Any signed-in user | Yes (read) | AUTH0010, SH0010 |
| API-AUTH-04 | Change password | SUP (AUTH), gateway | GET /api/auth/v1/change-password | Any signed-in user | Yes | AUTH0030 |
| API-AUTH-05 | Log out | SUP (AUTH), gateway | POST /api/auth/v1/logout | Any signed-in user | Yes | AUTH0050 |
| API-AUTH-06 | Back-channel logout | SUP (AUTH), gateway | POST /api/auth/v1/internal/backchannel-logout | Identity provider, peer gateway instances | Yes | AUTH0040 |

### 7.2 Event inventory

| Event | Producer module | Consumer module(s) | Queue / topic | Flow (§5) | Function |
| --- | --- | --- | --- | --- | --- |
| ams.attendance.approved (INT-01), v1 | AMS (AMS0060 via outbox, AMS0090) | SMS | Attendance events topic; SMS durable subscription; dead-letter queue | XF-02 | SMS0080 |
| ams.attendance.reopened (INT-02), v1 | AMS (AMS0080 via outbox, AMS0090) | SMS | As above | XF-03 | SMS0090 |

Payload fields and schemas v1 of both events: PMS-HLD-Part02-M2-AMS §3.2.9 and §4.3 (D-153).

### 7.3 Scheduled job inventory

| Job | Module | Schedule | Purpose | Function |
| --- | --- | --- | --- | --- |
| JOB-CMN-01 Nightly salary reconciliation | SMS (one instance under a database lock) | Daily 01:00 IST | Create missing salary records, void stale ones (never an Accepted record), log other mismatches and the run result (XF-04); last step deletes processed event ids older than 90 days (PMS-HLD-Part03 anchor §7) | SMS0100 |
| JOB-AMS-01 Outbox clean-up | AMS (one instance under the AMS job lock) | Daily 02:00 IST | Delete outbox rows sent more than 90 days ago, never an unsent row (ADR-006 follow-up, PMS-HLD-Part03 anchor §7) | AMS0090 (clean-up step) |

The outbox relay (AMS0090) runs continuously, not on a schedule; its clean-up of sent rows is JOB-AMS-01 (PMS-HLD-Part03 anchor §7, D-128). Platform jobs (backups) are in Part01 §12 and §15.

### 7.4 Notification inventory

| NOT id | Notification | Triggering module / function | Recipients | Channel |
| --- | --- | --- | --- | --- |
| – | None in the POC (C-05; NM Phase 2, D-57). Reminders are dashboard to-do items and approvals-inbox items (BRD §5.3, XF-05); the temporary password is passed on by the Admin outside PMS (D-104) | – | – | – |

## 8. NFR summary (cross-module)

Realization of the system-wide NFRs at Part01 level is in Part01 §16.3; this table shows how the functional design carries them. Module NFRs (e.g. NFR-EIMS-01, 02; NFR-SUP-01 to 05) are designed in the module documents.

| NFR id | Category | Requirement | Design approach | Applies to (modules / flows) |
| --- | --- | --- | --- | --- |
| NFR-01 | Performance | Page p95 ≤ 2 s, service p95 ≤ 500 ms at 25 users; salary record within 1 minute; reconciliation < 5 minutes | One call per dashboard card in parallel (XF-05); paged lists (§6.1); asynchronous hand-over with outbox (XF-02); reconciliation paged, one transaction per record (XF-04); timeouts per Part01 §8.5 | All; XF-02, XF-04, XF-05 |
| NFR-02 | Availability | 99 % in business hours; one module down does not stop the others | Per-card failure with Retry (XF-05, FR-CMN-008); events wait in the outbox or subscription while SMS is down (XF-02, XF-03); a failed check refuses only that action (XF-06, XF-07) | All; XF-02 to XF-07 |
| NFR-03 | Security | Role and data scope on every request; generic sign-in messages; no readable passwords | Role and scope in every service query (UM0060); neutral 404 / 403 refused response (§6.3); system-only APIs under `/internal` (§6.1); session changes end all sessions (XF-09); CSRF token (§6.1) | All; XF-01, XF-09 |
| NFR-04 | Usability and accessibility | Consistent layout, desktop 1366 px, WCAG 2.1 AA | Shell layout and shared design system (§6.5); text plus colour badges; messages from BRD / UX | Shell and all module packages |
| NFR-05 | Auditability | Who created, changed and approved every record; reconciliation runs logged | Audit entries per field in the same transaction (§6.4, ADM0010); event actor recorded (§6.2); run record (XF-04) | All; XF-02 to XF-04 |
| NFR-06 | Data integrity | One non-voided salary record per approved attendance; no overwrite; rate copied | Version in every command (§6.1); idempotent consumer with event id and version ordering (§6.2); nightly reconciliation (XF-04); rate read at generation (XF-02) | AMS, SMS; XF-02 to XF-04 |
| NFR-07 | Scalability | Each module scales on its own | Stateless services, competing consumers on the SMS subscription (§6.2), job lock so only one reconciliation runs (XF-04) | All |
| NFR-08 | Maintainability | Independent modules; technology-neutral | Contract per module and version (§6.1, §6.2); module packages registered in the shell (§6.5); no product names in the design | All |
| NFR-09 | Logging and observability | Activity log with one flow reference per action or job across modules | X-Flow-Ref and traceparent on every call, flowRef in every event and error (§6.1 to §6.3); named steps per function (§6.4) | All; every flow |

## 9. Requirement coverage

Every functional requirement of the approved BRD set (186 FR ids in BRD v1.6, D-231) is assigned to at least one function in §4; user stories are covered through their requirements. Cross-module rules, integrations, the job and the system-wide NFRs are covered by flows and conventions. Status "Designed" means the requirement is designed in the sections named, all reviewed and approved (D-122 to D-194); every row reached "Designed" at the set consistency check (D-195), which filled the module sections from §4.

| BRD requirement | Function id(s) / flow | Module document section | Status |
| --- | --- | --- | --- |
| FR-CMN-001 | SH0020 | This anchor §5.5, §6.5 | Designed |
| FR-CMN-002 | SH0020, EIMS0200, AMS0130, LMS0090, SMS0120 | This anchor §5.5, §6.5; PMS-HLD-Part02-M1-EIMS §3.2.20; PMS-HLD-Part02-M2-AMS §3.2.13; PMS-HLD-Part02-M3-LMS §3.2.9; PMS-HLD-Part02-M4-SMS §3.2.12 | Designed |
| FR-CMN-003 | SH0020, EIMS0200, AMS0130, LMS0090, SMS0120 | This anchor §5.5, §6.5; PMS-HLD-Part02-M1-EIMS §3.2.20; PMS-HLD-Part02-M2-AMS §3.2.13; PMS-HLD-Part02-M3-LMS §3.2.9; PMS-HLD-Part02-M4-SMS §3.2.12 | Designed |
| FR-CMN-004 | SH0020, AMS0130 | This anchor §5.5, §6.5; PMS-HLD-Part02-M2-AMS §3.2.13 | Designed |
| FR-CMN-005 | SH0020, EIMS0200 | This anchor §5.5, §6.5; PMS-HLD-Part02-M1-EIMS §3.2.20 | Designed |
| FR-CMN-006 | SH0020, EIMS0200, AMS0130, LMS0090, SMS0120 | This anchor §5.5, §6.5; PMS-HLD-Part02-M1-EIMS §3.2.20; PMS-HLD-Part02-M2-AMS §3.2.13; PMS-HLD-Part02-M3-LMS §3.2.9; PMS-HLD-Part02-M4-SMS §3.2.12 | Designed |
| FR-CMN-007 | SH0020, EIMS0200, SMS0120 | This anchor §5.5, §6.5; PMS-HLD-Part02-M1-EIMS §3.2.20; PMS-HLD-Part02-M4-SMS §3.2.12 | Designed |
| FR-CMN-008 | SH0020 | This anchor §5.5, §6.5 | Designed |
| FR-CMN-010 | SH0030, EIMS0200, AMS0130, LMS0090, SMS0120 | This anchor §5.5, §6.5; PMS-HLD-Part02-M1-EIMS §3.2.20; PMS-HLD-Part02-M2-AMS §3.2.13; PMS-HLD-Part02-M3-LMS §3.2.9; PMS-HLD-Part02-M4-SMS §3.2.12 | Designed |
| FR-CMN-011 | SH0040 | This anchor §5.5, §6.5 | Designed |
| FR-CMN-012 | SH0040 | This anchor §5.5, §6.5 | Designed |
| FR-CMN-013 | SH0030 | This anchor §5.5, §6.5 | Designed |
| FR-CMN-014 | SH0040 | This anchor §5.5, §6.5 | Designed |
| FR-CMN-015 | SH0010 | This anchor §5.5, §6.5 | Designed |
| FR-CMN-016 | AUTH0040 | PMS-HLD-Part02-M5-SUP §4.2.7 | Designed |
| FR-EIMS-001 | EIMS0010 | PMS-HLD-Part02-M1-EIMS §3.2.1 | Designed |
| FR-EIMS-002 | EIMS0010 | PMS-HLD-Part02-M1-EIMS §3.2.1 | Designed |
| FR-EIMS-003 | EIMS0010 | PMS-HLD-Part02-M1-EIMS §3.2.1 | Designed |
| FR-EIMS-004 | EIMS0010 | PMS-HLD-Part02-M1-EIMS §3.2.1 | Designed |
| FR-EIMS-005 | EIMS0060 | PMS-HLD-Part02-M1-EIMS §3.2.6 | Designed |
| FR-EIMS-006 | EIMS0010 | PMS-HLD-Part02-M1-EIMS §3.2.1 | Designed |
| FR-EIMS-010 | EIMS0020 | PMS-HLD-Part02-M1-EIMS §3.2.2 | Designed |
| FR-EIMS-011 | EIMS0020 | PMS-HLD-Part02-M1-EIMS §3.2.2 | Designed |
| FR-EIMS-012 | EIMS0040 | PMS-HLD-Part02-M1-EIMS §3.2.4 | Designed |
| FR-EIMS-013 | EIMS0040 | PMS-HLD-Part02-M1-EIMS §3.2.4 | Designed |
| FR-EIMS-014 | EIMS0020, EIMS0040 | PMS-HLD-Part02-M1-EIMS §3.2.2, §3.2.4 | Designed |
| FR-EIMS-015 | EIMS0040 | PMS-HLD-Part02-M1-EIMS §3.2.4 | Designed |
| FR-EIMS-016 | EIMS0040 | PMS-HLD-Part02-M1-EIMS §3.2.4 | Designed |
| FR-EIMS-017 | EIMS0040 | PMS-HLD-Part02-M1-EIMS §3.2.4 | Designed |
| FR-EIMS-018 | EIMS0050 | PMS-HLD-Part02-M1-EIMS §3.2.5 | Designed |
| FR-EIMS-019 | EIMS0040, UM0050; XF-09 | PMS-HLD-Part02-M1-EIMS §3.2.4; PMS-HLD-Part02-M5-SUP §4.1.5 | Designed (v1.2 trace, D-227) |
| FR-EIMS-020 | EIMS0070 | PMS-HLD-Part02-M1-EIMS §3.2.7 | Designed |
| FR-EIMS-021 | EIMS0080 | PMS-HLD-Part02-M1-EIMS §3.2.8 | Designed |
| FR-EIMS-022 | EIMS0090 | PMS-HLD-Part02-M1-EIMS §3.2.9 | Designed |
| FR-EIMS-023 | EIMS0100 | PMS-HLD-Part02-M1-EIMS §3.2.10 | Designed |
| FR-EIMS-024 | EIMS0090 | PMS-HLD-Part02-M1-EIMS §3.2.9 | Designed |
| FR-EIMS-025 | EIMS0110 | PMS-HLD-Part02-M1-EIMS §3.2.11 | Designed |
| FR-EIMS-026 | EIMS0110, EIMS0120 | PMS-HLD-Part02-M1-EIMS §3.2.11, §3.2.12 | Designed |
| FR-EIMS-027 | EIMS0120, EIMS0130 | PMS-HLD-Part02-M1-EIMS §3.2.12, §3.2.13 | Designed |
| FR-EIMS-028 | EIMS0150 | PMS-HLD-Part02-M1-EIMS §3.2.15 | Designed |
| FR-EIMS-030 | EIMS0140 | PMS-HLD-Part02-M1-EIMS §3.2.14 | Designed |
| FR-EIMS-031 | EIMS0140 | PMS-HLD-Part02-M1-EIMS §3.2.14 | Designed |
| FR-EIMS-032 | EIMS0140 | PMS-HLD-Part02-M1-EIMS §3.2.14 | Designed |
| FR-EIMS-033 | EIMS0150, EIMS0160 | PMS-HLD-Part02-M1-EIMS §3.2.15, §3.2.16 | Designed |
| FR-EIMS-034 | EIMS0140 | PMS-HLD-Part02-M1-EIMS §3.2.14 | Designed |
| FR-EIMS-035 | EIMS0140 | PMS-HLD-Part02-M1-EIMS §3.2.14 | Designed |
| FR-EIMS-040 | EIMS0030 | PMS-HLD-Part02-M1-EIMS §3.2.3 | Designed |
| FR-EIMS-041 | EIMS0030 | PMS-HLD-Part02-M1-EIMS §3.2.3 | Designed |
| FR-AMS-001 | AMS0010 | PMS-HLD-Part02-M2-AMS §3.2.1 | Designed |
| FR-AMS-002 | AMS0010 | PMS-HLD-Part02-M2-AMS §3.2.1 | Designed |
| FR-AMS-003 | AMS0010 | PMS-HLD-Part02-M2-AMS §3.2.1 | Designed |
| FR-AMS-004 | AMS0010 | PMS-HLD-Part02-M2-AMS §3.2.1 | Designed |
| FR-AMS-005 | AMS0010 | PMS-HLD-Part02-M2-AMS §3.2.1 | Designed |
| FR-AMS-006 | AMS0010 | PMS-HLD-Part02-M2-AMS §3.2.1 | Designed |
| FR-AMS-007 | AMS0010 | PMS-HLD-Part02-M2-AMS §3.2.1 | Designed |
| FR-AMS-008 | AMS0010 | PMS-HLD-Part02-M2-AMS §3.2.1 | Designed |
| FR-AMS-010 | AMS0020 | PMS-HLD-Part02-M2-AMS §3.2.2 | Designed |
| FR-AMS-011 | AMS0020 | PMS-HLD-Part02-M2-AMS §3.2.2 | Designed |
| FR-AMS-012 | AMS0030 | PMS-HLD-Part02-M2-AMS §3.2.3 | Designed |
| FR-AMS-013 | AMS0030 | PMS-HLD-Part02-M2-AMS §3.2.3 | Designed |
| FR-AMS-014 | AMS0020, AMS0030 | PMS-HLD-Part02-M2-AMS §3.2.2, §3.2.3 | Designed |
| FR-AMS-015 | AMS0020 | PMS-HLD-Part02-M2-AMS §3.2.2 | Designed |
| FR-AMS-016 | AMS0030 | PMS-HLD-Part02-M2-AMS §3.2.3 | Designed |
| FR-AMS-017 | AMS0040 | PMS-HLD-Part02-M2-AMS §3.2.4 | Designed |
| FR-AMS-020 | AMS0050 | PMS-HLD-Part02-M2-AMS §3.2.5 | Designed |
| FR-AMS-021 | AMS0050 | PMS-HLD-Part02-M2-AMS §3.2.5 | Designed |
| FR-AMS-022 | AMS0060 | PMS-HLD-Part02-M2-AMS §3.2.6 | Designed |
| FR-AMS-023 | AMS0070 | PMS-HLD-Part02-M2-AMS §3.2.7 | Designed |
| FR-AMS-024 | AMS0050 | PMS-HLD-Part02-M2-AMS §3.2.5 | Designed |
| FR-AMS-025 | AMS0080 | PMS-HLD-Part02-M2-AMS §3.2.8 | Designed |
| FR-AMS-026 | AMS0050 | PMS-HLD-Part02-M2-AMS §3.2.5 | Designed |
| FR-AMS-027 | AMS0050 | PMS-HLD-Part02-M2-AMS §3.2.5 | Designed |
| FR-AMS-030 | AMS0060 | PMS-HLD-Part02-M2-AMS §3.2.6 | Designed |
| FR-AMS-031 | AMS0080 | PMS-HLD-Part02-M2-AMS §3.2.8 | Designed |
| FR-AMS-032 | AMS0100 | PMS-HLD-Part02-M2-AMS §3.2.10 | Designed |
| FR-AMS-033 | AMS0120 (INT-09) | PMS-HLD-Part02-M2-AMS §3.2.12 | Designed (v1.2 trace, D-227) |
| FR-AMS-034 | AMS0120 (INT-11) | PMS-HLD-Part02-M2-AMS §3.2.12 | Designed (v1.2 trace, D-227) |
| FR-AMS-035 | EIMS0180, AMS0050, AMS0060; XF-08 | PMS-HLD-Part02-M1-EIMS §3.2.18; PMS-HLD-Part02-M2-AMS §3.2.5, §3.2.6 | Designed (v1.2 trace, D-227) |
| FR-AMS-036 | AMS0030 | PMS-HLD-Part02-M2-AMS §3.2.3 | Designed (v1.2, D-227) |
| FR-LMS-001 | LMS0010 | PMS-HLD-Part02-M3-LMS §3.2.1 | Designed |
| FR-LMS-002 | LMS0010 | PMS-HLD-Part02-M3-LMS §3.2.1 | Designed |
| FR-LMS-003 | LMS0010 | PMS-HLD-Part02-M3-LMS §3.2.1 | Designed |
| FR-LMS-004 | LMS0030 | PMS-HLD-Part02-M3-LMS §3.2.3 | Designed |
| FR-LMS-005 | LMS0030 | PMS-HLD-Part02-M3-LMS §3.2.3 | Designed |
| FR-LMS-006 | LMS0010 | PMS-HLD-Part02-M3-LMS §3.2.1 | Designed |
| FR-LMS-007 | LMS0010 | PMS-HLD-Part02-M3-LMS §3.2.1 | Designed |
| FR-LMS-008 | LMS0010 | PMS-HLD-Part02-M3-LMS §3.2.1 | Designed |
| FR-LMS-009 | LMS0010 | PMS-HLD-Part02-M3-LMS §3.2.1 | Designed |
| FR-LMS-010 | LMS0020 | PMS-HLD-Part02-M3-LMS §3.2.2 | Designed |
| FR-LMS-011 | LMS0020 | PMS-HLD-Part02-M3-LMS §3.2.2 | Designed |
| FR-LMS-012 | LMS0020 | PMS-HLD-Part02-M3-LMS §3.2.2 | Designed |
| FR-LMS-013 | LMS0020 | PMS-HLD-Part02-M3-LMS §3.2.2 | Designed |
| FR-LMS-014 | LMS0020 | PMS-HLD-Part02-M3-LMS §3.2.2 | Designed |
| FR-LMS-015 | LMS0020 | PMS-HLD-Part02-M3-LMS §3.2.2 | Designed |
| FR-LMS-016 | LMS0020 | PMS-HLD-Part02-M3-LMS §3.2.2 | Designed |
| FR-LMS-020 | LMS0040 | PMS-HLD-Part02-M3-LMS §3.2.4 | Designed |
| FR-LMS-021 | LMS0040 | PMS-HLD-Part02-M3-LMS §3.2.4 | Designed |
| FR-LMS-022 | LMS0040 | PMS-HLD-Part02-M3-LMS §3.2.4 | Designed |
| FR-LMS-023 | LMS0050 | PMS-HLD-Part02-M3-LMS §3.2.5 | Designed |
| FR-LMS-024 | LMS0060 | PMS-HLD-Part02-M3-LMS §3.2.6 | Designed |
| FR-LMS-025 | LMS0050 | PMS-HLD-Part02-M3-LMS §3.2.5 | Designed |
| FR-LMS-026 | LMS0040 | PMS-HLD-Part02-M3-LMS §3.2.4 | Designed |
| FR-LMS-027 | LMS0040 | PMS-HLD-Part02-M3-LMS §3.2.4 | Designed |
| FR-LMS-028 | LMS0040 | PMS-HLD-Part02-M3-LMS §3.2.4 | Designed |
| FR-LMS-029 | LMS0080 (INT-09, INT-11) | PMS-HLD-Part02-M3-LMS §3.2.8 | Designed (v1.2, D-227) |
| FR-LMS-030 | EIMS0180, LMS0040, LMS0050; XF-08 | PMS-HLD-Part02-M1-EIMS §3.2.18; PMS-HLD-Part02-M3-LMS §3.2.4, §3.2.5 | Designed (v1.2 trace, D-227) |
| FR-LMS-031 | LMS0020 | PMS-HLD-Part02-M3-LMS §3.2.2 | Designed (v1.2, D-227) |
| FR-SMS-001 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-002 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-003 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-004 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-005 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-006 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-007 | SMS0020 | PMS-HLD-Part02-M4-SMS §3.2.2 | Designed |
| FR-SMS-008 | SMS0020 | PMS-HLD-Part02-M4-SMS §3.2.2 | Designed |
| FR-SMS-009 | SMS0030 | PMS-HLD-Part02-M4-SMS §3.2.3 | Designed |
| FR-SMS-010 | SMS0030 | PMS-HLD-Part02-M4-SMS §3.2.3 | Designed |
| FR-SMS-011 | SMS0020, SMS0030 | PMS-HLD-Part02-M4-SMS §3.2.2, §3.2.3 | Designed |
| FR-SMS-012 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-013 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-014 | SMS0010 | PMS-HLD-Part02-M4-SMS §3.2.1 | Designed |
| FR-SMS-020 | SMS0040 | PMS-HLD-Part02-M4-SMS §3.2.4 | Designed |
| FR-SMS-021 | SMS0040 | PMS-HLD-Part02-M4-SMS §3.2.4 | Designed |
| FR-SMS-022 | SMS0050 | PMS-HLD-Part02-M4-SMS §3.2.5 | Designed |
| FR-SMS-023 | SMS0040 | PMS-HLD-Part02-M4-SMS §3.2.4 | Designed |
| FR-SMS-024 | SMS0050 | PMS-HLD-Part02-M4-SMS §3.2.5 | Designed |
| FR-SMS-025 | SMS0060 | PMS-HLD-Part02-M4-SMS §3.2.6 | Designed |
| FR-SMS-026 | SMS0070 | PMS-HLD-Part02-M4-SMS §3.2.7 | Designed |
| FR-SMS-027 | SMS0040 | PMS-HLD-Part02-M4-SMS §3.2.4 | Designed |
| FR-SMS-028 | SMS0040; EIMS0180 (Admin exception list, D-214) | PMS-HLD-Part02-M4-SMS §3.2.4 | Designed |
| FR-SMS-029 | SMS0040 | PMS-HLD-Part02-M4-SMS §3.2.4 | Designed |
| FR-SMS-040 | SMS0080 | PMS-HLD-Part02-M4-SMS §3.2.8 | Designed |
| FR-SMS-041 | SMS0080 | PMS-HLD-Part02-M4-SMS §3.2.8 | Designed |
| FR-SMS-042 | SMS0090 | PMS-HLD-Part02-M4-SMS §3.2.9 | Designed |
| FR-SMS-043 | SMS0100 | PMS-HLD-Part02-M4-SMS §3.2.10 | Designed |
| FR-SMS-044 | SMS0100 | PMS-HLD-Part02-M4-SMS §3.2.10 | Designed |
| FR-SMS-045 | SMS0100 | PMS-HLD-Part02-M4-SMS §3.2.10 | Designed |
| FR-SMS-046 | SMS0110 | PMS-HLD-Part02-M4-SMS §3.2.11 | Designed |
| FR-SMS-047 | SMS0110 (INT-11) | PMS-HLD-Part02-M4-SMS §3.2.11 | Designed (v1.2 trace, D-227) |
| FR-SMS-048 | EIMS0180, SMS0040, SMS0050, SMS0060; XF-08 | PMS-HLD-Part02-M1-EIMS §3.2.18; PMS-HLD-Part02-M4-SMS §3.2.4 to §3.2.6 | Designed (v1.2 trace, D-227) |
| FR-UM-001 | UM0010 | PMS-HLD-Part02-M5-SUP §4.1.1 | Designed |
| FR-UM-002 | UM0010 | PMS-HLD-Part02-M5-SUP §4.1.1 | Designed |
| FR-UM-003 | UM0040 | PMS-HLD-Part02-M5-SUP §4.1.4 | Designed |
| FR-UM-004 | UM0020 | PMS-HLD-Part02-M5-SUP §4.1.2 | Designed |
| FR-UM-005 | UM0020 | PMS-HLD-Part02-M5-SUP §4.1.2 | Designed |
| FR-UM-006 | UM0030 | PMS-HLD-Part02-M5-SUP §4.1.3 | Designed |
| FR-UM-007 | UM0040 | PMS-HLD-Part02-M5-SUP §4.1.4 | Designed |
| FR-UM-010 | UM0050 | PMS-HLD-Part02-M5-SUP §4.1.5 | Designed |
| FR-UM-011 | UM0050 | PMS-HLD-Part02-M5-SUP §4.1.5 | Designed |
| FR-UM-012 | SH0010 | This anchor §5.5, §6.5 | Designed |
| FR-UM-013 | UM0060 | PMS-HLD-Part02-M5-SUP §4.1.6 | Designed |
| FR-UM-014 | UM0060 | PMS-HLD-Part02-M5-SUP §4.1.6 | Designed |
| FR-UM-015 | UM0070 | PMS-HLD-Part02-M5-SUP §4.1.7 | Designed |
| FR-AUTH-001 | AUTH0010 | PMS-HLD-Part02-M5-SUP §4.2.4 | Designed |
| FR-AUTH-002 | AUTH0010 | PMS-HLD-Part02-M5-SUP §4.2.4 | Designed |
| FR-AUTH-003 | AUTH0010 | PMS-HLD-Part02-M5-SUP §4.2.4 | Designed |
| FR-AUTH-004 | AUTH0010 | PMS-HLD-Part02-M5-SUP §4.2.4 | Designed |
| FR-AUTH-005 | AUTH0010 | PMS-HLD-Part02-M5-SUP §4.2.4 | Designed |
| FR-AUTH-006 | AUTH0010, AUTH0020 | PMS-HLD-Part02-M5-SUP §4.2.4, §4.2.5 | Designed |
| FR-AUTH-007 | AUTH0010 | PMS-HLD-Part02-M5-SUP §4.2.4 | Designed |
| FR-AUTH-008 | AUTH0010 | PMS-HLD-Part02-M5-SUP §4.2.4 | Designed |
| FR-AUTH-010 | AUTH0020 | PMS-HLD-Part02-M5-SUP §4.2.5 | Designed |
| FR-AUTH-011 | AUTH0030 | PMS-HLD-Part02-M5-SUP §4.2.6 | Designed |
| FR-AUTH-012 | AUTH0020, AUTH0030 | PMS-HLD-Part02-M5-SUP §4.2.5, §4.2.6 | Designed |
| FR-AUTH-013 | AUTH0020 | PMS-HLD-Part02-M5-SUP §4.2.5 | Designed |
| FR-AUTH-014 | AUTH0010 | PMS-HLD-Part02-M5-SUP §4.2.4 | Designed |
| FR-AUTH-015 | AUTH0020, AUTH0030 | PMS-HLD-Part02-M5-SUP §4.2.5, §4.2.6 | Designed |
| FR-AUTH-020 | AUTH0040 | PMS-HLD-Part02-M5-SUP §4.2.7 | Designed |
| FR-AUTH-021 | AUTH0040 | PMS-HLD-Part02-M5-SUP §4.2.7 | Designed |
| FR-AUTH-022 | AUTH0030 | PMS-HLD-Part02-M5-SUP §4.2.6 | Designed |
| FR-AUTH-023 | AUTH0050 | PMS-HLD-Part02-M5-SUP §4.2.8 | Designed |
| FR-AUTH-024 | SH0010 | This anchor §5.5, §6.5 | Designed |
| FR-AUTH-030 | AUTH0060 | PMS-HLD-Part02-M5-SUP §4.2.9 | Designed |
| FR-AUTH-025 | UM0050 (with EIMS0040); XF-09 | PMS-HLD-Part02-M5-SUP §4.1.5 | Designed (v1.2 trace, D-227) |
| FR-ADM-101 | ADM0010 | PMS-HLD-Part02-M5-SUP §3.1.1 | Designed |
| FR-ADM-102 | ADM0010 | PMS-HLD-Part02-M5-SUP §3.1.1 | Designed |
| FR-ADM-103 | ADM0010 | PMS-HLD-Part02-M5-SUP §3.1.1 | Designed |
| FR-ADM-104 | ADM0010 | PMS-HLD-Part02-M5-SUP §3.1.1 | Designed |
| FR-ADM-105 | ADM0020 | PMS-HLD-Part02-M5-SUP §3.1.2 | Designed |
| FR-ADM-111 | ADM0030 | PMS-HLD-Part02-M5-SUP §3.1.3 | Designed |
| FR-ADM-112 | ADM0030 | PMS-HLD-Part02-M5-SUP §3.1.3 | Designed |
| FR-ADM-113 | ADM0040 | PMS-HLD-Part02-M5-SUP §3.1.4 | Designed |
| FR-ADM-114 | ADM0050 | PMS-HLD-Part02-M5-SUP §3.1.5 | Designed |
| FR-ADM-115 | ADM0030 | PMS-HLD-Part02-M5-SUP §3.1.3 | Designed |
| FR-ADM-116 | ADM0030 | PMS-HLD-Part02-M5-SUP §3.1.3 | Designed |
| FR-ADM-117 | ADM0060 | PMS-HLD-Part02-M5-SUP §3.1.6 | Designed |
| BR-CMN-01 | EIMS0180; XF-08 | this anchor §5.8; PMS-HLD-Part02-M1-EIMS §3.2.18 | Designed |
| BR-CMN-02 | All decision functions; XF-08 | PMS-HLD-Part03 anchor §2.4, §2.5 | Designed |
| BR-CMN-03 | EIMS0160, AMS0070, AMS0080, LMS0060, SMS0060 | This anchor §6.5 (remarks dialog); PMS-HLD-Part02-M1-EIMS §3.2.16; PMS-HLD-Part02-M2-AMS §3.2.7, §3.2.8; PMS-HLD-Part02-M3-LMS §3.2.6; PMS-HLD-Part02-M4-SMS §3.2.6 | Designed |
| BR-CMN-04 | EIMS0090, EIMS0120, AMS0030, LMS0020 | PMS-HLD-Part02-M1-EIMS §3.2.9, §3.2.12; PMS-HLD-Part02-M2-AMS §3.2.3; PMS-HLD-Part02-M3-LMS §3.2.2 | Designed |
| BR-CMN-05 | EIMS0110 to EIMS0150, AMS0080 | PMS-HLD-Part02-M1-EIMS §3.2.11, §3.2.12, §3.2.13, §3.2.14, §3.2.15; PMS-HLD-Part02-M2-AMS §3.2.8 | Designed |
| BR-CMN-06 | EIMS0050, UM0040; XF-09 | This anchor §5.9, §6.1 (no DELETE); PMS-HLD-Part02-M1-EIMS §3.2.5; PMS-HLD-Part02-M5-SUP §4.1.4 | Designed |
| BR-CMN-07 | ADM0010 | This anchor §6.4; PMS-HLD-Part03 anchor §2.4, §2.5; PMS-HLD-Part02-M5-SUP §3.1.1 | Designed |
| BR-CMN-08 | EIMS0180, UM0060; XF-02 | This anchor §5.2; PMS-HLD-Part02-M1-EIMS §3.2.18; PMS-HLD-Part02-M5-SUP §4.1.6 | Designed |
| BR-CMN-09 | AMS0030, LMS0020, EIMS0170 | PMS-HLD-Part02-M2-AMS §3.2.3; PMS-HLD-Part02-M3-LMS §3.2.2; PMS-HLD-Part02-M1-EIMS §3.2.17 | Designed |
| BR-CMN-10 | AMS0030, AMS0110, LMS0020, LMS0070; XF-06 | This anchor §5.6; PMS-HLD-Part02-M2-AMS §3.2.3, §3.2.11 (OI-P02-02 settled, D-147); PMS-HLD-Part02-M3-LMS §3.2.2, §3.2.7 | Designed |
| BR-CMN-11 | EIMS0110 to EIMS0150, EIMS0170 | PMS-HLD-Part02-M1-EIMS §3.2.11, §3.2.12, §3.2.13, §3.2.14, §3.2.15, §3.2.17 | Designed |
| BR-CMN-12 | SH0040, EIMS0150, AMS0060, LMS0050, SMS0050 | This anchor §6.1 (bulk actions); PMS-HLD-Part02-M1-EIMS §3.2.15; PMS-HLD-Part02-M2-AMS §3.2.6; PMS-HLD-Part02-M3-LMS §3.2.5; PMS-HLD-Part02-M4-SMS §3.2.5 | Designed |
| BR-CMN-13 | EIMS0040, EIMS0190, SMS0080; XF-02 | This anchor §5.2; PMS-HLD-Part02-M1-EIMS §3.2.4, §3.2.19; PMS-HLD-Part02-M4-SMS §3.2.8 | Designed |
| BR-CMN-14 | EIMS0040, EIMS0050; XF-09 | This anchor §5.9; PMS-HLD-Part02-M1-EIMS §3.2.4, §3.2.5 | Designed |
| BR-CMN-15 | AMS0080, SMS0070, SMS0090; XF-03 | This anchor §5.3; PMS-HLD-Part02-M2-AMS §3.2.8; PMS-HLD-Part02-M4-SMS §3.2.7, §3.2.9 | Designed |
| BR-CMN-16 | SMS0010, SMS0040, SMS0120; XF-05 | This anchor §5.5; PMS-HLD-Part02-M4-SMS §3.2.1, §3.2.4, §3.2.12 | Designed |
| BR-CMN-17 | SMS0080; XF-02 | This anchor §5.2; PMS-HLD-Part02-M4-SMS §3.2.8 | Designed |
| BR-CMN-18 | All | This anchor §6.1, §6.5 | Designed |
| BR-CMN-19 | ADM0010 | This anchor §6.4; PMS-HLD-Part02-M5-SUP §3.1.1 | Designed |
| INT-01 | AMS0060, AMS0090, SMS0080; XF-02 | This anchor §5.2, §6.2, §7.2; PMS-HLD-Part02-M2-AMS §3.2.6, §3.2.9; PMS-HLD-Part02-M4-SMS §3.2.8 | Designed |
| INT-02 | AMS0080, AMS0090, SMS0090; XF-03 | This anchor §5.3, §6.2, §7.2; PMS-HLD-Part02-M2-AMS §3.2.8, §3.2.9; PMS-HLD-Part02-M4-SMS §3.2.9 | Designed |
| INT-03 | EIMS0170; XF-05, XF-08 | This anchor §7.1; PMS-HLD-Part02-M1-EIMS §3.2.17 | Designed |
| INT-04 | EIMS0180; XF-02, XF-05, XF-08 | This anchor §5.8, §7.1; PMS-HLD-Part02-M1-EIMS §3.2.18 | Designed |
| INT-05 | EIMS0190; XF-02, XF-04 | This anchor §7.1; PMS-HLD-Part02-M1-EIMS §3.2.19 | Designed |
| INT-06 | AMS0110, LMS0070; XF-06 | This anchor §5.6; PMS-HLD-Part02-M2-AMS §3.2.11 (OI-P02-02 settled, D-147); PMS-HLD-Part02-M3-LMS §3.2.7 | Designed |
| INT-07 | SH0020, SH0030, EIMS0200, AMS0130, LMS0090, SMS0120; XF-05 | This anchor §5.5; PMS-HLD-Part02-M1-EIMS §3.2.20; PMS-HLD-Part02-M2-AMS §3.2.13; PMS-HLD-Part02-M3-LMS §3.2.9; PMS-HLD-Part02-M4-SMS §3.2.12 | Designed |
| INT-08 | UM0010 to UM0050; XF-01, XF-09 | This anchor §5.1, §5.9; PMS-HLD-Part02-M5-SUP §4.1.1, §4.1.2, §4.1.3, §4.1.4, §4.1.5 | Designed; OI-P02-01 closed (D-191) |
| INT-09 | AMS0120, LMS0080; XF-07 | This anchor §5.7; PMS-HLD-Part02-M2-AMS §3.2.12; PMS-HLD-Part02-M3-LMS §3.2.8 | Designed |
| INT-10 | AMS0050, AMS0080, SMS0110; XF-03 | This anchor §3.2, §5.3 (caller: AMS service, D-122); PMS-HLD-Part02-M2-AMS §3.2.5, §3.2.8; PMS-HLD-Part02-M4-SMS §3.2.11 | Designed |
| INT-11 | EIMS0050, EIMS0040 (role change, D-223), AMS0120, LMS0080, SMS0110; XF-10 | This anchor §5.10; PMS-HLD-Part02-M1-EIMS §3.2.5; PMS-HLD-Part02-M2-AMS §3.2.12; PMS-HLD-Part02-M3-LMS §3.2.8; PMS-HLD-Part02-M4-SMS §3.2.11 | Designed (D-213) |
| JOB-CMN-01 | SMS0100, AMS0100; XF-04 | This anchor §5.4, §7.3; PMS-HLD-Part02-M4-SMS §3.2.10; PMS-HLD-Part02-M2-AMS §3.2.10 | Designed |
| NFR-01 to NFR-09 | §8 | This anchor §8 | Designed |

## 10. Appendix

### 10.1 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-P02-01 | Onboarding and account changes (XF-01, XF-09): order of the identity-provider call and the EIMS commit, retry of a half-done onboarding by the same Employee Id, any gap in the Employee Id sequence, and recovery when the second step fails | Enterprise Architect – PMS-HLD-Part02-M5-SUP (Part01 §8.2 row 9) | Closed (D-191): EIMS side in PMS-HLD-Part02-M1-EIMS (D-132 to D-134) – every UM call inside the EIMS local transaction, commit after its success, rollback on failure, repair by repeating; identity-provider side in PMS-HLD-Part02-M5-SUP (D-187, D-189) – UM0010 create or take over keyed by Employee Id, account changes end all sessions with back-channel logout and refresh backstop; restore case stays OI-P02M1-01 |
| OI-P02-02 | Attendance / leave date check and date-of-joining check (XF-06, XF-07) are check-then-act across two databases: simultaneous submissions for the same employee and date can pass both checks. Decide prevention or detection | Enterprise Architect – before PMS-HLD-Part02-M2-AMS | Settled in PMS-HLD-Part02-M2-AMS (D-147): save and submit checks unchanged; the approval re-checks leave and the date of joining per item (AMS0060, D-151) and LMS0050 re-checks attendance through AMS0110 and the date of joining (PMS-HLD-Part02-M3-LMS, D-162, D-166 – designed); the same-instant double approval is accepted for the POC; no new entity, job or ADR |

### 10.2 Items brought forward from Part01 and Part01a

Not in the template; records how this anchor settled the items handed over.

| Item | Source | Outcome in this document |
| --- | --- | --- |
| OI-P01a-06 Ordering of approved and reopened events per attendance | Part01a §7 | Closed (D-122): subject version in every event, SMS applies only a higher version – §6.2, XF-02, XF-03; ADR-006 follow-up note |
| OI-P01a-03 Shared design system | Part01a §7 | Closed (D-122, D-124): style tokens and common components in §6.5; detail rules in docs/04-standards/PMS-STD-11-Frontend-and-UX.md (D-208) |
| OI-P01a-07 Dead-letter replay | Part01a §7 | Closed (D-200): inspection and replay in docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-25, 26); §6.2 sets only the design rule |
| OI-P01a-11 Version scheme | Part01a §7 | Closed (D-200): scheme in docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-08 to 12); §6.1 fixes only the version form in the path (D-122) |
| OI-P01a-08 Threat-modelling method | Part01a §7 | Closed (D-130): STRIDE at the trust boundaries TB-1 to TB-5, defined in PMS-HLD-Part02-M1-EIMS §2 and widened for SUP in PMS-HLD-Part02-M5-SUP §2 (D-191) |
| INT-10 caller | Part01 §8.2 row 11 | AMS service (D-122) – §3.2, XF-03; Part01 §8.2 row 11 aligned at the set consistency check (D-195) |
| Standard error body and common error catalogue | Part01 §8.2 row 12, §10.3 | §6.3 (D-124) |
| Event envelope and schema | ADR-006 follow-up | §6.2 envelope and payload (D-124); schemas in contracts/events with PMS-HLD-Part02-M2-AMS |
| Competing consumers on the SMS subscription | Part01a AP-CP-11 | §6.2 (D-124) |
