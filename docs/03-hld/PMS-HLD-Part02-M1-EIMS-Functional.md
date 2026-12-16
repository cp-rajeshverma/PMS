# PMS – HLD Part02-M1: Employee Information Management System (EIMS) Functional Design

Document ID: PMS-HLD-Part02-M1-EIMS-Functional-v1.4
Module: Employee Information Management System (EIMS)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 23-Nov-2026 | Rajesh Verma | First draft of §1–§2 and §3.1, based on the approved BRD set v1.0 (D-107), UX v1.1 (D-105), PMS-HLD-Part01 v1.0 rev 0.9, Part01a v1.0 rev 0.7, the Part02 anchor v1.0 rev 0.5 and the Part03 anchor v1.0 rev 0.4; threat-review method, settlement of the identity-provider order in this document and review grouping of 23 Nov 2026 (D-130) |
| 1.0 | 0.2 | 23-Nov-2026 | Rajesh Verma | §3.2.1 EIMS0010 employee directory drafted: API-EIMS-01, role copy on EMPLOYEE, search, sort and paging (D-131) |
| 1.0 | 0.3 | 23-Nov-2026 | Rajesh Verma | §3.2.2 EIMS0020 onboarding and §3.2.3 EIMS0030 Employee Id and temporary password drafted: API-EIMS-02, API-EIMS-03, identity-provider call inside the EIMS transaction with take-over of an orphan account (OI-P02-01 for onboarding), 12-character temporary password; OI-P02M1-01 (D-132) |
| 1.0 | 0.4 | 23-Nov-2026 | Rajesh Verma | §3.2.4 EIMS0040 Admin-owned fields drafted: API-EIMS-04, processing order, UM0050 inside the EIMS transaction (OI-P02-01 for the role change), reporting-line locks, inactive employees read only; OI-P02M1-02 (D-133) |
| 1.0 | 0.5 | 23-Nov-2026 | Rajesh Verma | §3.2.5 EIMS0050 deactivation and §3.2.6 EIMS0060 password reset drafted: API-EIMS-05, API-EIMS-06, UM0040 and UM0030 inside the EIMS transaction (OI-P02-01 complete for EIMS); OI-P02M1-03 (D-134) |
| 1.0 | 0.6 | 23-Nov-2026 | Rajesh Verma | §3.2.7 to §3.2.10 EIMS0070 to EIMS0100 my profile drafted: API-EIMS-07 to 10 (my-profile resources, owner from the token), draft-save checks, submit with the form, ISO country codes (D-135) |
| 1.0 | 0.7 | 23-Nov-2026 | Rajesh Verma | §3.2.11 to §3.2.13 EIMS0110 to EIMS0130 profile change request drafted: API-EIMS-11 to 15 (open request under my-profile), one open request under the own row lock, server-computed changed fields, full set of requested values (D-136) |
| 1.0 | 0.8 | 23-Nov-2026 | Rajesh Verma | §3.2.14 to §3.2.16 EIMS0140 to EIMS0160 review, approve and reject drafted: API-EIMS-16 to 21, approver check per item, bulk approve per kind, previous values copied and email re-checked at approval, Admin review limited to the top-level employee (D-137) |
| 1.0 | 0.9 | 23-Nov-2026 | Rajesh Verma | §3.2.17 to §3.2.20 EIMS0170 to EIMS0200 drafted: API-EIMS-22 to 28 for other modules and the shell (INT-03, 04, 05, 07), scope by token type, approvees list, dashboard card and approval items; all 20 functions drafted (D-138) |
| 1.0 | 0.10 | 23-Nov-2026 | Rajesh Verma | §4 (NFR summary, API inventory API-EIMS-01 to 28, no events or jobs, error catalogue) and §5 (future scope, open items OI-P02M1-01 to 03, items brought forward (a) to (d)) drafted; all sections drafted (D-139) |
| 1.0 | 0.11 | 24-Nov-2026 | Rajesh Verma | Correction found while modelling the data: §3.1.3 role note aligned with the role copy on EMPLOYEE (D-131) (D-141) |
| 1.0 | 0.12 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): forward references to the written documents and current revisions; §2 note on the TB-1 and TB-4 extension for SUP (D-191); EIMS0040 INT-09 API ids API-AMS-13, API-LMS-10; EIMS0170 design note 4 no in-memory copies (D-147); EIMS0190 and API-EIMS-26 purpose include the caller's own rate on My salary (D-174); §5.3 (d) OI-P02-02 settled (D-147) |
| 1.0 | 0.13 | 09-Dec-2026 | Rajesh Verma | Open items OI-P02M1-02 and OI-P02M1-03 prepared for the business in PMS-HLD-Open-Items-Note §2, §3 (recommendation A, decision by 10 Dec 2026); still open (D-196) |
| 1.0 | 0.14 | 09-Dec-2026 | Rajesh Verma | Alignment with the 12 standards (D-198 to D-209): references name the written standards; OI-P02M1-01 closed (D-201, STD-DB-24) |
| 1.0 | 0.15 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): EIMS0050 refuses deactivation while decisions of inactive reports wait (EIMS-BUS-008, EIMS-SYS-003; INT-11); inactive employees read only; OI-P02M1-02 and 03 closed, OI-P02M1-04 opened |
| 1.0 | 0.16 | 09-Dec-2026 | Rajesh Verma | Product owner decision of 9 Dec 2026: OI-P02M1-04 closed – the Administrator may decide a record left without an active approver, with a justification, to close the process |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Change for v1.1 (D-218): EIMS0180 / API-EIMS-25 list, for the Admin, employees whose manager is inactive, marked exception (D-214, BR-SMS-14), scenario EIMS0180-S06; §5.2 OI-P02M1-04 cites D-214; §2.1 BRD reference updated to v1.1 (D-217) |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change for v1.2 (D-227): EIMS0040 refuses Manager → Employee while decisions of inactive reports wait (INT-11, EIMS-BUS-009, D-223), scenarios EIMS0040-S10 and S11 (age rule without a date of birth); EIMS0180 / API-EIMS-25 exception also when the manager is no longer a Manager (D-223, D-224), scenario EIMS0180-S07; message "Account service unavailable – try again." for role change, deactivation and reset (BR-AUTH-06, D-225); §2.1 BRD reference updated to v1.5 (D-225) |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change request (D-229), draft: EIMS0040 INT-09 sequence and scenario S03 – only Submitted and Approved leave count (BR-EIMS-05, BR-LMS-11) |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Change request (D-234), draft – the pre-build fixes of QR-015 (D-232, D-233): §3.1.4 row for the open change request of a deactivated owner, EIMS0050 scenario S14 and traceability BR-EIMS-03 (QF-024); EIMS0050 confirmation reminder that the employee can no longer enter attendance, scenario S01 (QF-019); password policy wording "not containing the Employee Id" in EIMS0030 note 4 (QF-017) |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 23-Nov-2026 | §1–§3.1 approved (D-130); §3.2.1 EIMS0010 approved (D-131); §3.2.2–§3.2.3 EIMS0020–EIMS0030 approved (D-132); §3.2.4 EIMS0040 approved (D-133); §3.2.5–§3.2.6 EIMS0050–EIMS0060 approved (D-134); §3.2.7–§3.2.10 EIMS0070–EIMS0100 approved (D-135); §3.2.11–§3.2.13 EIMS0110–EIMS0130 approved (D-136); §3.2.14–§3.2.16 EIMS0140–EIMS0160 approved (D-137); §3.2.17–§3.2.20 EIMS0170–EIMS0200 approved (D-138); §4–§5 approved, all sections reviewed (D-139) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 23-Nov-2026 | §1–§3.1 approved (D-130); §3.2.1 EIMS0010 approved (D-131); §3.2.2–§3.2.3 EIMS0020–EIMS0030 approved (D-132); §3.2.4 EIMS0040 approved (D-133); §3.2.5–§3.2.6 EIMS0050–EIMS0060 approved (D-134); §3.2.7–§3.2.10 EIMS0070–EIMS0100 approved (D-135); §3.2.11–§3.2.13 EIMS0110–EIMS0130 approved (D-136); §3.2.14–§3.2.16 EIMS0140–EIMS0160 approved (D-137); §3.2.17–§3.2.20 EIMS0170–EIMS0200 approved (D-138); §4–§5 approved, all sections reviewed (D-139) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Business analyst | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction: Function design

This document describes the high-level solution approach for each system function of the Employee Information Management System (EIMS) module: APIs, database, orchestration and scenarios. Architecture-wide decisions (stack, resilience defaults, logging, security) are in PMS-HLD-Part01; cross-module flows and common design conventions (API, events, errors, audit and activity log, frontend) are in the Part02 anchor. Neither is repeated here. This is the first module document of the Part02 set; AMS, LMS, SMS and SUP follow its structure and depth.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids `EIMS0010` to `EIMS0200` in steps of 10 (anchor §4); API references `[API-EIMS-nn : METHOD /api/eims/v1/<resource> (Purpose : …)]`, rolled up in §4.2; business statuses stay in PMS-BRD-M1-EIMS §6; the design is technology-neutral and names the identity provider, gateway and broker by role.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-EIMS, VR-EIMS, BR-EIMS, BR-CMN, SCR-EIMS, UJ-EIMS) and not restated. Column definitions belong to PMS-HLD-Part03-M1-EIMS-Datamodel; this document names entities and the rules of the Part03 anchor, not columns.
- Cross-module flows XF-01, XF-07, XF-08 and XF-09 stay in the Part02 anchor §5; the function chapters here design only the EIMS steps of each flow.
- The identity-provider side of an account change (UM0010 to UM0050) is designed in PMS-HLD-Part02-M5-SUP; here it is a call to that function. The order of the identity-provider call and the EIMS commit, retry of a half-done onboarding and recovery (OI-P02-01) are settled in this document, with EIMS0020 and EIMS0040 to EIMS0060, because EIMS owns the transaction and the Employee Id counter (Part03 anchor §2.3); PMS-HLD-Part02-M5-SUP references them.
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Notifications: none in the POC (C-05, NM is Phase 2). Each function's §3.2.n.5.9 shows "None (C-05)" with its audit and activity-log entries; in-app items (BRD §10) are dashboard and inbox items supplied by EIMS0200.
- Every diagram keeps a text-version table.

**Threat review in §3.2.n.5.8 (closes OI-P01a-08).** Every function's "Security & data privacy" part applies STRIDE – Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege – only at the trust boundaries the function crosses. The template's five rows (authorization, sensitive fields, masking, encryption, logging) are kept; one "Threat review" row is added per boundary crossed, naming only the STRIDE threats that apply there and the control that answers each, by reference to PMS-HLD-Part01 §9 and §16.2 or the Part02 anchor §6. A threat without an existing control is recorded as an open item of the document, not designed ad hoc. The method is kept as a rule in docs/04-standards/PMS-STD-05-Security.md (STD-SEC-28).

| Boundary | From → to | Typical threats | Existing controls (reference) |
| --- | --- | --- | --- |
| TB-1 | Browser → edge and API gateway | S (stolen session), T (forged request), I (data in transit), D (request flood) | HttpOnly session cookie and CSRF token (ADR-004, Part01 §9.6); TLS with HSTS, WAF and rate limit at the edge (ADR-005, Part01 §9.8); payload limit 1 MB |
| TB-2 | API gateway → EIMS service | S (call without a valid user), E (route or record outside the role or data scope), R (action without a trace) | Gateway route per role group, access token validated again by the service (Part01 §9.7, §9.8); role and data scope in the service and in the query (UM0060); neutral refused response (anchor §6.3, D-99); flow reference and activity log (Part01 §10.3, §10.5) |
| TB-3 | Other service or shell → EIMS, and EIMS → AMS / LMS | S (caller not the service it claims), E (internal API reached from the browser), I (more data than the caller needs) | Service token or relayed user token, network policies per service pair (Part01 §9.9, D-111); `/internal/` APIs never routed by the gateway (anchor §6.1); responses limited to the fields of the integration (INT-03 to 05, 07, 09) |
| TB-4 | EIMS → identity provider (INT-08) | S (misuse of the admin API), T / R (account change without a record), I (temporary password exposed) | Separate service client with client credentials limited to user management – create, update role, reset credential, disable, end sessions (Part01 §9.2, ADR-003); account changes audited by EIMS and recorded as security events (anchor §6.4, AUTH0060); password never stored or logged (FR-ADM-104, NFR-EIMS-02) |
| TB-5 | EIMS service → eims database | T (change outside the application), R (change without audit), I (data at rest) | Database per service with its own credentials (Part03 anchor §2.2); audit entry in the same transaction, insert-and-select-only grant (Part03 anchor §2.5); encrypted storage and backups (Part03 anchor §6) |

TB-1 and TB-4 are widened for the supporting functions in PMS-HLD-Part02-M5-SUP §2 (D-191): TB-1 also covers the identity-provider pages, TB-4 also the gateway's OIDC traffic to the identity provider.

### 2.1 Reference documents

**Requirement documents**

| # | Document | Version |
| --- | --- | --- |
| 1 | PMS-BRD (anchor) – §4.3 roles and data scope, §5.3 dashboard and inbox, §6 BR-CMN, §7 INT-03 to INT-05, INT-07 to INT-09; PMS-BRD-M1-EIMS; PMS-BRD-M5-SUP (FR-UM-001 to 015, FR-AUTH, FR-ADM-101 to 117) | v1.6, approved baseline (D-231) |
| 2 | UX Journey Index and UX Summaries SCR-EIMS-01 to 04, SCR-SH-03, SCR-SH-04; mockups `docs/01-ux/mockups/html/scr-eims-0*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-139; ADR-001 to ADR-006 |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Overall architecture and design: integration catalogue §8.2, resilience defaults §8.5, authorization §9.7 to §9.9, log record §10.3, flow reference §10.5, masking §10.8, load tests §14, OWASP mapping §16.2, NFR realization §16.3 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.10 | Principles and patterns catalogue (AP-SEC-16 threat modelling); ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.14 | Function index §4, cross-module flows XF-01, XF-07 to XF-09 (§5), API, error, audit and frontend conventions (§6), roll-up inventories (§7) |
| 4 | PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.15, M3-LMS-Functional rev 0.9, M4-SMS-Functional rev 0.11 | Callers of the EIMS APIs; providers of INT-09 (AMS0120, LMS0080) |
| 5 | PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.10 | UM0010 to UM0060, AUTH, ADM0010 to ADM0060 called by EIMS functions |
| 6 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 and PMS-HLD-Part03-M1-EIMS-Datamodel | Data model: eims ownership, conventions, common columns, common audit entry; EIMS entity definitions |
| 7 | API contract `contracts/openapi/eims-v1.yaml` (planned) | OpenAPI 3 contract of the EIMS APIs |

## 3. Module: Employee Information Management System

### 3.1 Preread

#### 3.1.1 Overview

EIMS holds the employee master data of PMS and is the source of the reporting line that every approval in PMS follows.

| Item | Detail |
| --- | --- |
| What it does | Onboarding one employee at a time with a system-generated Employee Id and temporary password; maintenance of the Admin-owned fields (date of joining, role, manager, hourly wage rate); deactivation; password reset; the employee's own profile with submit, withdraw and approval; profile change requests on an approved profile; the employee directory (PMS-BRD-M1-EIMS §7) |
| Who uses it | Admin (onboarding, maintenance, directory, top-level employee's approvals); Manager (own profile, direct reports in the directory and their approvals); Employee (own profile and change requests); system SYS-EIMS (Employee Id and temporary password, UJ-SYS-04) – BRD §4 |
| What it owns | Data in the eims database: EMPLOYEE and PROFILE_CHANGE_REQUEST, system tables EMPLOYEE_ID_COUNTER and AUDIT_ENTRY (Part03 anchor §2.2). APIs under `/api/eims/v1`: the screen APIs of SCR-EIMS-01 to 04 and the APIs other modules and the shell use – INT-03, INT-04, INT-05, INT-07 (§4.2). EIMS publishes and consumes no events |
| What it does not own | The user account, role and password – held in the identity provider and changed only through UM0010 to UM0050 (INT-08, BR-EIMS-09, ADR-003); attendance and leave – read only through the INT-09 checks of AMS0120 and LMS0080 |
| Depends on | Identity provider through UM (INT-08); AMS and LMS for the date-of-joining check (INT-09, XF-07); AMS, LMS and SMS for the check of waiting decisions before a manager is deactivated (INT-11, D-213); API gateway and shell (session, routing, layout); ADM0010 to ADM0060 for audit, activity log and flow reference |
| Used by | Shell (INT-07: EIMS card and inbox items, SH0020 to SH0040); AMS, LMS, SMS and the shell (INT-03 employee details, INT-04 approver); SMS (INT-05 hourly wage rate) |
| In-memory copies of other services' data | None. EIMS reads AMS and LMS for the INT-09 check and AMS, LMS and SMS for the INT-11 check, at the moment of the change and never cached; OI-P03-03 stays with PMS-HLD-Part02-M2-AMS |
| Last approved profile | The EMPLOYEE record is always the last approved profile (or the not-yet-approved first profile); a profile change request holds the requested values separately, so other modules keep reading the approved values while a request is open (BR-CMN-11, FR-EIMS-028, D-70 – replaces the D-29 snapshot). The previous values are kept on the request when it is approved (BRD §9.2) |

#### 3.1.2 Module process flow

```mermaid
flowchart TD
  A0(["Admin: + Onboard employee"]) --> F20["EIMS0020 Onboard employee<br/>+ EIMS0030 Employee Id, temporary password<br/>(UM0010 account)"]
  F20 --> D1["Profile Draft, Active"]
  D1 --> F70["EIMS0070 View my profile<br/>EIMS0080 Save draft"]
  F70 --> F90["EIMS0090 Submit / resubmit"]
  F90 --> S1["Profile Submitted"]
  S1 -- "withdraw" --> F100["EIMS0100 Withdraw"] --> D1
  S1 --> F140["EIMS0140 Open for review<br/>(manager; Admin for top-level)"]
  F140 --> Q1{"Decision"}
  Q1 -- "approve" --> F150["EIMS0150 Approve"] --> AP["Profile Approved"]
  Q1 -- "reject" --> F160["EIMS0160 Reject with remarks"] --> RJ["Profile Rejected"] --> F70
  AP --> F110["EIMS0110 Start / save change request"]
  F110 --> F120["EIMS0120 Submit / resubmit request"]
  F120 --> F140
  F110 & F120 -- "withdraw" --> F130["EIMS0130 Withdraw request"]
  F150 -- "change request: values applied" --> AP
  A1(["Admin: directory EIMS0010"]) --> F40["EIMS0040 Edit Admin-owned fields<br/>(INT-09 check XF-07; manager change XF-08;<br/>role change UM0050)"]
  A1 --> F50["EIMS0050 Deactivate (UM0040)"]
  A1 --> F60["EIMS0060 Reset password (UM0030)"]
  F50 --> IN["Inactive"]
  AP -. "INT-03, INT-04, INT-05" .-> X["AMS, LMS, SMS, shell<br/>EIMS0170, EIMS0180, EIMS0190"]
  S1 -. "INT-07 inbox and card" .-> SH["Shell<br/>EIMS0200"]
```

**Text version of the diagram**

| Step | Function id | Actor | From state | Action / decision | To state / handover |
| --- | --- | --- | --- | --- | --- |
| 1 | EIMS0020, EIMS0030 | Admin; system | – | Onboard: validate, generate Employee Id and temporary password, create the account (UM0010) | Profile Draft, account Active (XF-01) |
| 2 | EIMS0070, EIMS0080 | Employee | Draft or Rejected | View, save draft | Unchanged |
| 3 | EIMS0090 | Employee | Draft or Rejected | Submit or resubmit | Submitted; item for the approver (EIMS0200) |
| 4 | EIMS0100 | Employee | Submitted (no decision yet) | Withdraw | Draft |
| 5 | EIMS0140 | Manager; Admin for the top-level employee | Submitted | Open for review | Unchanged |
| 6 | EIMS0150 / EIMS0160 | As step 5 | Submitted | Approve / reject with remarks | Approved / Rejected (back to step 2) |
| 7 | EIMS0110 | Employee | Profile Approved, no open request | Start and save a change request | Request Draft |
| 8 | EIMS0120 | Employee | Request Draft or Rejected | Submit or resubmit (at least one changed value) | Request Submitted; review as steps 5–6 |
| 9 | EIMS0130 | Employee | Request Draft, Submitted (no decision) or Rejected | Withdraw | Request Withdrawn |
| 10 | EIMS0150 | Approver | Request Submitted | Approve: requested values applied to the profile, previous values kept on the request | Request Approved; profile stays Approved |
| 11 | EIMS0010, EIMS0040 | Admin | Any active employee | Change date of joining (INT-09, XF-07), role (UM0050, XF-09), manager (XF-08) or hourly wage rate | Profile status unchanged (FR-EIMS-012) |
| 12 | EIMS0050 | Admin | Active | Deactivate (UM0040, XF-09) | Inactive |
| 13 | EIMS0060 | Admin | Active | Reset password (UM0030, XF-09) | Temporary password shown once |
| 14 | EIMS0170 to EIMS0190 | AMS, LMS, SMS, shell | – | Read employee details, approver, hourly wage rate | Read only |
| 15 | EIMS0200 | Shell | – | Read the EIMS card, to-do items and inbox items | Read only (XF-05) |

#### 3.1.3 High-level ER diagram

Entity level only; full definitions in PMS-HLD-Part03-M1-EIMS-Datamodel.

```mermaid
flowchart LR
  EMP["EMPLOYEE"]
  PCR["PROFILE_CHANGE_REQUEST"]
  CNT["EMPLOYEE_ID_COUNTER<br/>(control, one row)"]
  AUD["AUDIT_ENTRY<br/>(insert-only)"]
  EMP -- "reports to (0..1 : 0..n)" --> EMP
  EMP -- "has (1 : 0..n, at most one open)" --> PCR
  CNT -. "issues Employee Id to" .-> EMP
  AUD -. "records changes of (by record type and id)" .-> EMP & PCR
```

**Text version of the diagram**

| Entity | Related entity | Relationship | Cardinality | Rule |
| --- | --- | --- | --- | --- |
| EMPLOYEE | EMPLOYEE | reports to (Manager Id) | 0..1 : 0..n | Empty only for the one top-level employee (BR-CMN-01, VR-EIMS-05); no reporting loop |
| PROFILE_CHANGE_REQUEST | EMPLOYEE | is raised for | 0..n : 1 | At most one open request (Draft, Submitted, Rejected) per employee (BR-EIMS-03) |
| EMPLOYEE_ID_COUNTER | EMPLOYEE | issues the Employee Id | 1 : 0..n | Raised in the same local transaction that saves the employee; never reused (Part03 anchor §2.3, BR-EIMS-01) |
| AUDIT_ENTRY | EMPLOYEE, PROFILE_CHANGE_REQUEST, user account | records each change | 0..n : 1 | Record types EMPLOYEE, PROFILE_CHANGE_REQUEST, USER_ACCOUNT; no foreign key; written in the same transaction (Part03 anchor §2.5) |

The identity provider holds the role and stays the authority for sign-in (BR-EIMS-09, ADR-003); EMPLOYEE keeps a copy written only by EIMS0020 and EIMS0040 (D-131); columns in PMS-HLD-Part03-M1-EIMS-Datamodel §3.1.

#### 3.1.4 Status lifecycle

Business statuses and transitions are defined in PMS-BRD-M1-EIMS §6.1 (profile), §6.2 (Active / Inactive) and §6.3 (profile change request). Technical handling:

- Profile status is the `status` of EMPLOYEE, request status the `status` of PROFILE_CHANGE_REQUEST, both with check constraints of the BRD codes; Active / Inactive is `is_active` of EMPLOYEE (Part03 anchor §2.3, §2.4).
- Each transition is one command API of the owning function. The service checks the actor, data scope and current status, then updates the record with the version the command carries (row_version + 1); a version or status that no longer matches is refused (EIMS-CON-001 or a BUS code) and nothing changes (anchor §6.1).
- EIMS emits no events: other modules read the current values at the time they need them (INT-03, INT-04, INT-07).
- Every transition writes its audit entries in the same local transaction and an activity-log record with the function's step names (anchor §6.4).

| Transition | Enforced in | Event emitted | Audit / activity entry |
| --- | --- | --- | --- |
| Profile – → Draft, account Active | EIMS0020 (with UM0010) | None | EMPLOYEE `created` with initial values; USER_ACCOUNT `created` (no password) |
| Profile Draft / Rejected → Draft / Rejected (save) | EIMS0080 | None | One entry per changed field |
| Profile Draft / Rejected → Submitted | EIMS0090 | None | Changed fields and `status` |
| Profile Submitted → Draft | EIMS0100 | None | `status` |
| Profile Submitted → Approved / Rejected | EIMS0150 / EIMS0160 | None | `status` with the remarks of a rejection; approver and decision time |
| Request – → Draft, Draft → Draft | EIMS0110 | None | PROFILE_CHANGE_REQUEST `created`; changed fields |
| Request Draft / Rejected → Submitted | EIMS0120 | None | Changed fields and `status` |
| Request Draft / Submitted / Rejected → Withdrawn | EIMS0130 | None | `status` |
| Request Submitted → Approved (values applied) / Rejected | EIMS0150 / EIMS0160 | None | Request `status`; on approval one EMPLOYEE entry per applied field |
| Account Active → Inactive | EIMS0050 (with UM0040) | None | EMPLOYEE `is_active`; USER_ACCOUNT disabled |
| Open change request of the deactivated owner: Draft or Rejected stays as it is; Submitted stays with the approver | EIMS0050 (with UM0040); no change of the request | None | None – the request keeps its status for history; the owner can no longer sign in, so EIMS0120 (submit) and EIMS0130 (withdraw) cannot be reached for it (BR-EIMS-03, BR-CMN-06, D-225); a Submitted request can still be decided (EIMS0150 / EIMS0160) |
| Admin-owned field change (profile status unchanged) | EIMS0040 (role change with UM0050) | None | One EMPLOYEE entry per field; USER_ACCOUNT role |
| Password reset | EIMS0060 (with UM0030) | None | USER_ACCOUNT password reset (no value) |

#### 3.1.5 System function index

| Function id | System function | Type (screen / API / backend job) | UX screen | Delivery phase | Design status |
| --- | --- | --- | --- | --- | --- |
| EIMS0010 | View the employee directory – search, filter, show inactive (FR-EIMS-001 to 004, 006) | Screen | SCR-EIMS-01 | POC | Approved |
| EIMS0020 | Onboard an employee – create the employee and the user account (FR-EIMS-010, 011, 014; INT-08) | Screen | SCR-EIMS-02 | POC | Approved |
| EIMS0030 | Generate Employee Id and temporary password (FR-EIMS-040, 041; UJ-SYS-04) | Backend process | – (shown once on SCR-EIMS-02) | POC | Approved |
| EIMS0040 | Edit Admin-owned fields – date of joining, role, manager, hourly wage rate (FR-EIMS-012 to 017; INT-08, INT-09) | Screen | SCR-EIMS-02 | POC | Approved |
| EIMS0050 | Deactivate an employee (FR-EIMS-018; INT-08) | Screen | SCR-EIMS-02 | POC | Approved |
| EIMS0060 | Reset an employee's password (FR-EIMS-005; INT-08) | Screen | SCR-EIMS-01 | POC | Approved |
| EIMS0070 | View my profile and its status (FR-EIMS-020) | Screen | SCR-EIMS-03 | POC | Approved |
| EIMS0080 | Save a profile draft (FR-EIMS-021) | Screen | SCR-EIMS-03 | POC | Approved |
| EIMS0090 | Submit or resubmit my profile (FR-EIMS-022, 024) | Screen | SCR-EIMS-03 | POC | Approved |
| EIMS0100 | Withdraw my submitted profile (FR-EIMS-023) | Screen | SCR-EIMS-03 | POC | Approved |
| EIMS0110 | Start and save a profile change request (FR-EIMS-025, 026) | Screen | SCR-EIMS-03 | POC | Approved |
| EIMS0120 | Submit or resubmit a profile change request (FR-EIMS-026, 027) | Screen | SCR-EIMS-03 | POC | Approved |
| EIMS0130 | Withdraw a profile change request (FR-EIMS-027) | Screen | SCR-EIMS-03 | POC | Approved |
| EIMS0140 | Open a profile or change request for review, or read only from the directory (FR-EIMS-030 to 032, 034, 035) | Screen | SCR-EIMS-04 | POC | Approved |
| EIMS0150 | Approve profiles or change requests, one or several; apply approved changes (FR-EIMS-033, 028) | Screen | SCR-EIMS-04, SCR-SH-04 | POC | Approved |
| EIMS0160 | Reject a profile or change request with remarks (FR-EIMS-033) | Screen | SCR-EIMS-04, SCR-SH-04 | POC | Approved |
| EIMS0170 | Provide employee details to other modules (INT-03) | API | – | POC | Approved |
| EIMS0180 | Resolve the approver of a record (INT-04) | API | – | POC | Approved |
| EIMS0190 | Provide the current hourly wage rate (INT-05) | API | – | POC | Approved |
| EIMS0200 | Supply EIMS dashboard tiles, to-do items and inbox items (INT-07) | API | SCR-SH-03, SCR-SH-04 | POC | Approved |

Review grouping (each review adds a revision row): R1 §1–§3.1 · R2 EIMS0010 · R3 EIMS0020–EIMS0030 · R4 EIMS0040 · R5 EIMS0050–EIMS0060 · R6 EIMS0070–EIMS0100 · R7 EIMS0110–EIMS0130 · R8 EIMS0140–EIMS0160 · R9 EIMS0170–EIMS0200 · R10 §4–§5.

### 3.2 EIMS system functions

#### 3.2.1 EIMS0010 – View the employee directory (Module: EIMS, Approved)

##### 3.2.1.1 Purpose, trigger and conditions

The Admin finds any employee and starts onboarding, editing or a password reset from the list; a manager sees the direct reports and opens a read-only profile.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Admin opens "Employees" or a manager opens "My Team" (menu or Admin dashboard); any change of search, status filter, "Show inactive", sort or page |
| Pre-conditions | Signed in as Admin or Manager |
| Post-conditions | None – read only |

##### 3.2.1.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (EIMS-ACC-002) | – |
| Manager | Read | Direct reports only: Manager Id = own Employee Id; manager and hourly wage rate not returned (FR-EIMS-002, BR-EIMS-10) |
| Admin | Read; starts EIMS0020, EIMS0040, EIMS0060 | All employees; the Admin account is not an employee and is never listed (BR-EIMS-08, D-24) |

##### 3.2.1.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-001 to 004, 006; RPT-EIMS-06 |
| BRD business / validation rules | BR-EIMS-08, BR-EIMS-10; BR-CMN-06 |
| BRD NFRs | NFR-01, NFR-03, NFR-04; NFR-EIMS-01 |
| UX | UJ-EIMS-01, 06, 07, 08, 09; SCR-EIMS-01 |
| Decisions | D-24, D-58, D-63, D-99, D-105, D-124, D-130, D-131 |
| Related functions – depends on | UM0060 (role and scope check), UM0070 (no-access page), ADM0030, ADM0040 (activity log, flow reference) |
| Related functions – used by | EIMS0020 (+ Onboard employee), EIMS0040 and EIMS0050 (Edit), EIMS0060 (Reset password), EIMS0140 (View, read only) |

##### 3.2.1.4 Navigation & prototype reference

**Navigation:** Admin: Menu > Employees (or Admin dashboard) > Employee directory · Manager: Menu > My Team > Employee directory

**Prototype:** `docs/01-ux/mockups/html/scr-eims-01-directory.html` · UX summary `docs/01-ux/ux-summary/scr-eims-01-directory.md`

##### 3.2.1.5 Solution approach

###### 3.2.1.5.1 Design description

The [View the employee directory] function lets users work with the following sections / activities:

1. Search, status filter and "Show inactive"
2. Employee list with count and paging
3. Row and page actions (Admin: + Onboard employee, Edit, Reset password; Manager: View)

**Search, status filter and "Show inactive"**

1. One search box matches name, Employee Id or email; the profile-status filter and the "Show inactive" toggle narrow the list (FR-EIMS-003, 004).
2. Each change reloads the list from page 1 via [API-EIMS-01 : GET /api/eims/v1/employees (Purpose : list employees in the caller's data scope with search, filter, sort and paging)].
3. DB entity: [EMPLOYEE]
4. Search: one parameter `q`, case-insensitive "contains" on the full name, the Employee Id and the email. Filters: `status` (DRAFT, SUBMITTED, APPROVED, REJECTED) and `includeInactive` (default false, so inactive employees are hidden, BR-CMN-06).

**Employee list with count and paging**

1. Admin columns: Employee Id, name with role, email, manager, date of joining, hourly wage rate, profile status (FR-EIMS-001). Manager columns: the same without manager and rate (FR-EIMS-002). Inactive rows carry the "Inactive" badge (FR-EIMS-004).
2. Data fetched via [API-EIMS-01 : GET /api/eims/v1/employees (Purpose : as above)]; the count is `totalItems` (FR-EIMS-003).
3. DB entity: [EMPLOYEE] – the manager's name from the same table (reports-to relationship).
4. Paging per anchor §6.1: `page` from 1, `size` default 25, maximum 100. Sort: default Employee Id ascending; `sort` on `employeeId`, `name`, `dateOfJoining`, `status`.

**Row and page actions**

1. Admin: "+ Onboard employee" opens SCR-EIMS-02 in create mode (EIMS0020); "Edit" opens SCR-EIMS-02 in edit mode (EIMS0040, EIMS0050); "Reset password" runs EIMS0060 (FR-EIMS-005, 006).
2. Manager: "View" opens SCR-EIMS-04 read only (EIMS0140, FR-EIMS-034).
3. The actions call their own functions' APIs; this function only lists.

###### 3.2.1.5.2 Design notes

1. **One endpoint for both roles (D-131).** Admin and Manager use the same API; the service applies the data scope in the query – Admin: all employees; Manager: `Manager Id = token Employee Id` – so out-of-scope rows are never read (Part01 §9.7). For a manager the response leaves the manager and hourly wage rate fields out (not empty values), so the rate never leaves the service (BR-EIMS-10).
2. **Role mirror (D-131).** The role chip needs each employee's role. The identity provider holds the role and stays the authority for sign-in and the token role claim (BR-EIMS-09, ADR-003); EIMS keeps a copy of the role on EMPLOYEE, written only by EIMS0020 (with UM0010) and EIMS0040 (with UM0050) in the order settled in those chapters (OI-P02-01). The copy is not part of profile approval. The directory, the manager list (VR-EIMS-05, FR-EIMS-014) and the role-change rule (BR-EIMS-06) read the copy and need no identity-provider call. Column in PMS-HLD-Part03-M1-EIMS-Datamodel.
3. **Search and sort.** "Contains" matching over about 100 to 200 rows (BRD §13, Part01 §14.5) needs no special index in the POC; the index plan is in PMS-HLD-Part03-M1-EIMS-Datamodel. Sort by `name` orders by first name, then last name; Employee Id is always the final sort key, so pages are stable.
4. **No caching.** Every call reads the database; nothing is kept in memory between requests (§3.1.1). The list carries no record version: the list is read only, and each action loads its record with its version.
5. **Admin account.** The PMS Administrator is an identity-provider account without an EMPLOYEE record (BR-EIMS-08, FR-UM-004), so no filter is needed to keep it out.

###### 3.2.1.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Admin / Manager
  participant FE as Shell / EIMS package
  participant GW as API gateway
  participant E as EIMS service
  participant DB as eims database
  U->>FE: Open Employees / My Team, search, filter, page
  FE->>GW: GET /api/eims/v1/employees?q&status&includeInactive&page&size&sort (session cookie)
  GW->>GW: Session valid, route allowed for Admin or Manager
  alt Employee role
    GW-->>FE: 403 EIMS-ACC-002
    FE-->>U: No-access page (UM0070)
  else Admin or Manager
    GW->>E: Same request (access token, X-Flow-Ref)
    E->>E: Validate parameters, scope from role and Employee Id
    alt Invalid parameter
      E-->>FE: 400 EIMS-VAL-001
    else Valid
      E->>DB: Select page and count within scope
      DB-->>E: Rows, totalItems
      E-->>FE: 200 items, page, size, totalItems (manager: no rate, no manager)
      FE-->>U: Table, count, or "No employees found"
    end
  end
```

Single-service synchronous function: no cross-service or asynchronous steps.

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Open the screen or change search, filter, sort or page | – |
| 2 | Frontend → gateway | GET employees with the query parameters | Session cookie |
| 3 | Gateway | Session and route check | Employee role: 403 EIMS-ACC-002, no-access page |
| 4 | Gateway → EIMS | Same request with access token and flow reference | – |
| 5 | EIMS | Validate parameters; derive scope from role and Employee Id | Invalid: 400 EIMS-VAL-001 |
| 6 | EIMS → database | Select one page and the total count within scope | Rows and count |
| 7 | EIMS → frontend | 200 with items, page, size, totalItems | Fields per role |
| 8 | Frontend → user | Table and count, or the empty state | – |

###### 3.2.1.5.4 Frontend

Only what is not already in the UX summary:

1. One screen component for both menu entries; the role claim from the session chooses the columns and row actions (Admin: Edit, Reset password; Manager: View), never as the only check (Part01 §9.7).
2. Search, filter, "Show inactive", sort and page are kept in the page URL query, so a refresh or the browser's back button returns to the same list; any change except paging resets to page 1.
3. The search request is sent on Enter or when typing pauses; an earlier response that arrives late is ignored.
4. States per UX summary §7: table skeleton while loading; empty state with the BRD message; system error panel with Retry and "Reference: <flow reference>" (anchor §6.5).

###### 3.2.1.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-01 | List employees | GET /api/eims/v1/employees | Employees in the caller's data scope, with search, filter, sort and paging | Query: `q`, `status`, `includeInactive`, `page`, `size`, `sort` | `items[]`: employeeId, firstName, middleName, lastName, role, email, dateOfJoining, status, isActive; Admin only: managerId, managerName, hourlyWageRate; plus `page`, `size`, `totalItems` | Admin (all), Manager (direct reports) |

1. Server-side validation: `page` ≥ 1, `size` 1 to 100, `sort` and `status` from the listed values; anything else is refused with EIMS-VAL-001.
2. Read only: one read transaction for the page and the count; no audit entry, no events.
3. Idempotent and safe; reads may be retried (anchor §6.1).

###### 3.2.1.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R | Rows and count within the data scope; manager name through the reports-to relationship; `is_active` for "Show inactive"; role copy for the role chip |

No in-memory copy of other services' data (OI-P03-03 not affected).

###### 3.2.1.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 paging and sort | API | EIMS-VAL-001 | 400 | Generic validation message (not reachable from the screen controls) |
| BRD §4.2 – Employee has no access | Gateway / API | EIMS-ACC-002 | 403 | "You don't have access to this page." (FR-UM-015) |
| – (no match) | UI | – | 200 (empty list) | "No employees found – Try a different search or filter." (FR-EIMS-003) |
| – | API | EIMS-SYS-001 | 500 | Generic message with "Reference: <flow reference>" |

###### 3.2.1.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-01: gateway route for Admin and Manager; service checks the role claim and applies the scope in the query (Admin all; Manager by own Employee Id) |
| Sensitive fields | Email (sensitive personal, D-71); hourly wage rate (sensitive pay) |
| Masking (UI / API response) | Within scope shown unmasked (Part03 anchor §6); for a manager the rate and manager fields are not returned |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage; no field-level encryption (Part03 anchor §6) |
| Logging rule | Activity log holds caller, role, filters used (whether a search was given, never its text), page, count and result; never `q`, names, emails or rates (Part01 §10.8, NFR-EIMS-01) |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie, idle timeout (ADR-004, Part01 §9.6). I: data in transit – TLS and HSTS. D: repeated searches – gateway rate limit per user (Part01 §9.8) |
| Threat review – TB-2 gateway → EIMS | E: Employee calling the route – gateway route per role and service role check (EIMS-ACC-002). E / I: manager reading other teams or rates – scope in the query and role-shaped response (Part01 §9.7). T: injected filter values – contract validation and parameterised queries (Part01 §16.2 A03) |
| Threat review – TB-5 EIMS → database | I: data at rest – encrypted storage and backups (Part03 anchor §6). No writes, so no tampering or repudiation threat |

###### 3.2.1.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| List requested | None (C-05) | `process` API-EIMS-01; steps `validated`, `scope-applied`, `listed` (count); exit with result and duration | None – read only |
| Refused (Employee role) | None | Event type `refused` with the reason and user (FR-ADM-117) | None |

###### 3.2.1.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0010-S01 | Admin lists employees | Positive | FR-EIMS-001 | 30 active, 2 inactive employees | 30 rows over 2 pages of 25, all Admin columns, totalItems 30, no Admin account row | API, E2E |
| EIMS0010-S02 | Manager lists the team | Positive | FR-EIMS-002, BR-EIMS-10 | Manager M1 with 3 direct reports | Only the 3 reports; no `hourlyWageRate` or `managerId` in the response | API |
| EIMS0010-S03 | Search by Employee Id | Positive | FR-EIMS-003 | EMP0007 exists | `q=EMP0007` returns 1 row, totalItems 1 | API |
| EIMS0010-S04 | Search by part of an email, any case | Positive | FR-EIMS-003 | Email `asha.k@…` | `q=ASHA` finds the row | API |
| EIMS0010-S05 | No match | Edge | FR-EIMS-003 | – | 200 with empty items; empty-state message shown | API, E2E |
| EIMS0010-S06 | Inactive hidden, then shown | Positive | FR-EIMS-004, BR-CMN-06 | One inactive employee | Not listed by default; listed with `isActive` false and the badge when `includeInactive=true` | API, E2E |
| EIMS0010-S07 | Status filter | Positive | FR-EIMS-003 | Mixed statuses | `status=SUBMITTED` returns only Submitted profiles | API |
| EIMS0010-S08 | Employee calls the API | Negative | BRD §4.2, FR-UM-015 | Employee session | 403 EIMS-ACC-002; no-access page; refused entry in the activity log | API, E2E |
| EIMS0010-S09 | Manager after a manager change | Edge | FR-EIMS-017, XF-08 | B moved from M1 to M2 | B listed for M2 at once, no longer for M1 | API |
| EIMS0010-S10 | Invalid paging or sort | Negative | Anchor §6.1 | – | `size=500` or `sort=hourlyWageRate,asc` → 400 EIMS-VAL-001 | API |
| EIMS0010-S11 | Search text not logged | Negative | NFR-EIMS-01 | Search by an email | Activity log shows that a search was applied, not the text | API (log review) |
| EIMS0010-S12 | Response time | Performance | NFR-01, PT-08 | 200 employees (Part01 §14.5) | p95 ≤ 500 ms at the service at 2× load | Performance |

##### 3.2.1.6 Notes, issues & assumptions

1. Note: the role copy (design note 2) is written only by EIMS0020 and EIMS0040; how it stays in step with the identity provider when one of the two steps fails is designed with those functions (OI-P02-01).
2. Note: the Admin dashboard's "Recently onboarded employees" (RPT-EIMS-05) is supplied by EIMS0200, not by this API.

#### 3.2.2 EIMS0020 – Onboard an employee (Module: EIMS, Approved)

##### 3.2.2.1 Purpose, trigger and conditions

The Admin creates a new employee and the employee's user account in one action; the Employee Id and the temporary password are shown once.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Admin saves SCR-EIMS-02 in create mode ("+ Onboard employee" from SCR-EIMS-01 or the Admin dashboard) |
| Pre-conditions | Signed in as Admin; the form passes VR-EIMS-02, 04 to 07 and 10 (create); for "None – top-level", no other active top-level employee |
| Post-conditions | EMPLOYEE saved with a new Employee Id, profile Draft, Active, role copy; user account enabled with the Employee Id as user name, the chosen role and a temporary password to be replaced at first sign-in (FR-UM-001); audit entries written; temporary password returned once. On any failure nothing is saved and no Employee Id is used up |

##### 3.2.2.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (EIMS-ACC-002) | – |
| Manager | None – route refused (EIMS-ACC-002) | – |
| Admin | Read-write | All employees (manager options from all active managers) |

##### 3.2.2.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-010, 011, 014; FR-UM-001, 002, 010; NOT-EIMS-06 |
| BRD business / validation rules | VR-EIMS-02, 04, 05, 06, 07, 10; BR-EIMS-01, 08, 09; BR-CMN-01, 07 |
| BRD NFRs | NFR-03, NFR-05; NFR-EIMS-01, NFR-EIMS-02 |
| UX | UJ-EIMS-01, UJ-SYS-04; SCR-EIMS-02 (create mode) |
| Decisions | D-02, D-24, D-28, D-29, D-71, D-104, D-126, D-130, D-131, D-132; ADR-003 |
| Related functions – depends on | EIMS0030 (Employee Id, temporary password), UM0010 (account), UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0010 (+ Onboard employee); XF-01 (anchor §5.1); AUTH0010, AUTH0020 (first sign-in); EIMS0070 (employee completes the profile) |

##### 3.2.2.4 Navigation & prototype reference

**Navigation:** Menu > Employees > + Onboard employee (or Admin dashboard > + Onboard employee) > Employee admin form (create)

**Prototype:** `docs/01-ux/mockups/html/scr-eims-02-admin-form.html` · UX summary `docs/01-ux/ux-summary/scr-eims-02-admin-form.md`

##### 3.2.2.5 Solution approach

###### 3.2.2.5.1 Design description

The [Onboard an employee] function lets the Admin work with the following sections / activities:

1. Basic details, role, manager and hourly wage rate
2. Save – employee, Employee Id, temporary password and user account in one action
3. One-time success panel

**Basic details, role, manager and hourly wage rate**

1. Captures first, middle and last name, email, date of joining, role (Employee or Manager), manager or "None – top-level", and hourly wage rate (FR-EIMS-010).
2. The manager dropdown and the current top-level employee are loaded via [API-EIMS-03 : GET /api/eims/v1/manager-options (Purpose : eligible managers and the current top-level employee for the admin form)].
3. DB entity: [EMPLOYEE]
4. Rules: VR-EIMS-02, 04, 06, 07, 10 (create) on the fields; VR-EIMS-05 for the manager; role only Employee or Manager (FR-UM-010).

**Save**

1. Creates the employee and the user account together; on any failure neither exists (D-132).
2. Saved via [API-EIMS-02 : POST /api/eims/v1/employees (Purpose : onboard an employee – create the employee and the user account, return the Employee Id and the temporary password once)].
3. DB entities: [EMPLOYEE_ID_COUNTER], [EMPLOYEE], [AUDIT_ENTRY]; identity provider through UM0010.
4. Employee Id and temporary password from EIMS0030; profile status Draft, Active (BRD §6.1, §6.2).

**One-time success panel**

1. Shows the Employee Id and the temporary password with Copy, then "Back to employees" (UX summary §2, NOT-EIMS-06).
2. The temporary password comes only from the API-EIMS-02 response and cannot be fetched again (NFR-EIMS-02).

###### 3.2.2.5.2 Design notes

1. **Order of the identity-provider call and the EIMS commit (D-132, settles OI-P02-01 for onboarding).** One EIMS local transaction holds every step: validate, lock and raise EMPLOYEE_ID_COUNTER, generate the temporary password (EIMS0030), insert EMPLOYEE and its audit entries, call UM0010, and commit only when the account exists. If the identity provider refuses, times out or cannot be reached, the transaction is rolled back: no employee, no audit entry, and the counter is not raised, so no Employee Id is lost (FR-EIMS-040, Part03 anchor §2.3).
2. **Half-done onboarding.** If the commit fails after the account was created – or a timeout hid a successful create – an account exists under an Employee Id that the rollback freed, without an employee. The next onboarding receives the same Id from the counter. UM0010 is "create or take over", keyed by Employee Id (Part01 §8.5): when an account with that user name already exists, it sets the chosen role, a new temporary password and the enabled state, and the onboarding continues. This is safe because an account can only exist without an employee for an Id the counter has not issued: Employee Ids reach EMPLOYEE only by a committed onboarding and are never deleted or reused (BR-EIMS-01, BR-CMN-06). The take-over is written to the activity log (`account-taken-over`) and recorded by the identity provider as a security event. The take-over itself is designed in PMS-HLD-Part02-M5-SUP (UM0010).
3. **Concurrency.** The counter row lock serialises onboardings: a second Admin save waits until the first commits or rolls back – at most the identity-provider response time (5 s, Part01 §8.5). Onboarding is one by one (D-104), so this wait is acceptable. The same lock also serialises the email-uniqueness and top-level checks of two onboardings; a database uniqueness rule on email and on the one active top-level employee is the backstop (PMS-HLD-Part03-M1-EIMS-Datamodel, planned).
4. **Not retried.** The command is never retried automatically (anchor §6.1); the Admin saves again after a failure and gets the same Employee Id.
5. **Email.** Compared case-insensitively against every employee, active or inactive (VR-EIMS-02, D-71); stored as entered.
6. **Role copy.** The chosen role is saved on EMPLOYEE in the same transaction as the account is created with it (D-131).
7. **Manager options.** API-EIMS-03 returns active employees whose role copy is Manager, minus the employee and every direct or indirect report of the employee (none at create), plus the current active top-level employee, if any. The save checks VR-EIMS-05 again; the list is a convenience, not the rule.
8. **Temporary password handling.** Returned only in the 201 response of API-EIMS-02; never stored in eims, never audited or logged; API responses are not cached (Part01 §9.8).

###### 3.2.2.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor A as Admin
  participant FE as Shell / EIMS package
  participant GW as API gateway
  participant E as EIMS service
  participant DB as eims database
  participant IDP as Identity provider (UM0010)
  A->>FE: Open create form
  FE->>GW: GET manager-options
  GW->>E: GET manager-options (access token)
  E->>DB: Active managers and top-level employee
  E-->>FE: managers, topLevelEmployee
  A->>FE: Save
  FE->>GW: POST employees (session cookie, CSRF token)
  GW->>E: POST employees (access token, X-Flow-Ref)
  E->>E: Validate fields (VR-EIMS-02, 04 to 07, 10)
  alt Field errors
    E-->>FE: 400 EIMS-VAL-nnn per field
  else Valid
    E->>DB: Begin, lock counter row, raise number
    E->>E: EIMS0030 Employee Id and temporary password
    E->>DB: Check email and top-level rule, insert employee Draft Active, audit entries
    E->>IDP: Create or take over account (Employee Id, role, temporary password)
    alt Account created or taken over
      IDP-->>E: OK
      E->>DB: Commit
      E-->>FE: 201 employee and temporaryPassword (once)
      FE-->>A: Success panel with Copy
    else Refused, timeout or unreachable
      IDP-->>E: Error
      E->>DB: Rollback (counter not raised)
      E-->>FE: 503 EIMS-SYS-002 with flow reference
      FE-->>A: Employee could not be saved, Reference
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | Frontend → EIMS (gateway) | API-EIMS-02 | Local transaction opened |
| 2 | Internal | EIMS | EIMS0030 | Counter raised inside the local transaction |
| 3 | Sync call | EIMS → identity provider (service client `eims-admin`, Part01 §9.2) | UM0010, INT-08 | Create or take over, keyed by Employee Id |
| 4 | Internal | EIMS → eims database | – | Commit only after step 3 succeeds; rollback otherwise (D-132) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Admin → frontend → EIMS | Open create form; get manager options | Eligible managers, current top-level employee |
| 2 | Admin → frontend → gateway → EIMS | Save: POST employees | – |
| 3 | EIMS | Validate fields | Errors: 400 with one EIMS-VAL code per field, nothing saved |
| 4 | EIMS → database | Begin, lock counter row, raise number | Next Employee Id reserved inside the transaction |
| 5 | EIMS | EIMS0030 builds the Employee Id and the temporary password | – |
| 6 | EIMS → database | Check email and top-level rule, insert employee and audit entries | Not yet committed |
| 7 | EIMS → identity provider | Create or take over the account | – |
| 8a | EIMS → database → frontend | Account OK: commit, 201 with the temporary password | Success panel |
| 8b | EIMS → database → frontend | Account failed: rollback, 503 EIMS-SYS-002 | Error with reference; Employee Id not used up |

###### 3.2.2.5.4 Frontend

Only what is not already in the UX summary:

1. The create form loads API-EIMS-03 on open; the role list offers Employee and Manager only; "None – top-level" is offered always, and the form shows the current top-level employee's name when one exists (FR-EIMS-014).
2. Save is disabled while the request runs, so a double click sends one command.
3. Field errors from the 400 response are shown at their fields; 503 shows "Employee could not be saved. Please try again." with "Reference: <flow reference>" (UX summary §7).
4. The temporary password is held only in the success panel's memory and is dropped when the panel is left or the page is reloaded; it is never written to browser storage or the URL.

###### 3.2.2.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-02 | Onboard employee | POST /api/eims/v1/employees | Create the employee and the user account; return the Employee Id and the temporary password once | firstName, middleName, lastName, email, dateOfJoining, role (EMPLOYEE, MANAGER), managerId or topLevel true, hourlyWageRate | 201: employeeId, names, email, dateOfJoining, role, managerId, hourlyWageRate, status DRAFT, isActive true, version 1, temporaryPassword | Admin |
| API-EIMS-03 | Manager options | GET /api/eims/v1/manager-options | Eligible managers and the current top-level employee for the admin form | Query: forEmployeeId (left out at create) | managers[]: employeeId, name; topLevelEmployee: employeeId, name, or empty | Admin |

1. Server-side validation: all create rules (VR-EIMS-02, 04 to 07, 10; FR-UM-010) are checked again in the service; field errors are collected and returned together.
2. Transaction boundary: one local transaction from the counter lock to the commit, with the UM0010 call inside it (design note 1).
3. Idempotency: none (anchor §6.1); a repeated save after a failure reuses the freed Employee Id and takes over any orphan account (design note 2).
4. No events.

###### 3.2.2.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE_ID_COUNTER | R, U (row lock) | Next Employee Id number, raised only by a committed onboarding |
| EMPLOYEE | R, C | Email uniqueness, top-level rule, manager eligibility; new employee Draft, Active, role copy, row_version 1 |
| AUDIT_ENTRY | C | EMPLOYEE `created` with initial values; USER_ACCOUNT `created` with the role (no password) |

No in-memory copy of other services' data.

###### 3.2.2.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-EIMS-10 (create) | UI, API | EIMS-VAL-002 | 400 | Required-field message (UX SCR-EIMS-02) |
| VR-EIMS-07 | UI, API | EIMS-VAL-003 | 400 | Maximum-length message |
| VR-EIMS-02 (format) | UI, API | EIMS-VAL-004 | 400 | Invalid-email message |
| VR-EIMS-02 (unique) | API, DB | EIMS-VAL-005 | 400 | Duplicate-email message (FR-EIMS-011) |
| VR-EIMS-04 | UI, API | EIMS-VAL-006 | 400 | Future-joining-date message |
| VR-EIMS-06 | UI, API | EIMS-VAL-007 | 400 | Invalid-rate message |
| VR-EIMS-05 (manager not eligible) | API | EIMS-VAL-008 | 400 | Manager-choice message |
| VR-EIMS-05 (top-level already held) | API, DB | EIMS-VAL-009 | 400 | Message naming the current top-level employee (FR-EIMS-014) |
| FR-UM-010 (role) | API | EIMS-VAL-010 | 400 | Role-choice message |
| BRD §4.2 – Admin only | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| INT-08 – account not created | API | EIMS-SYS-002 | 503 | "Employee could not be saved. Please try again." with "Reference: <flow reference>" |
| – | API | EIMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.2.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-02, API-EIMS-03: gateway Admin route; service checks the Admin role claim |
| Sensitive fields | Email (sensitive personal); hourly wage rate (sensitive pay); temporary password (secret) |
| Masking (UI / API response) | Email and rate shown to the Admin unmasked; temporary password only in the 201 response and the one-time panel |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage; the temporary password is never at rest in PMS (held hashed by the identity provider only, ADR-003) |
| Logging rule | Activity log: Employee Id, steps and result only; never names, email, rate, request or response bodies, or the temporary password (Part01 §10.8, NFR-EIMS-01, 02) |
| Threat review – TB-1 browser → gateway | S / T: forged create from another site – CSRF token and SameSite cookie (ADR-004). I: temporary password in transit – TLS, HSTS, no caching of API responses (Part01 §9.8) |
| Threat review – TB-2 gateway → EIMS | E: non-Admin creating employees – Admin route and service role check (EIMS-ACC-002). T: invalid or injected values – contract and VR validation, parameterised queries. R: who onboarded – audit entries with the Admin user name and flow reference (anchor §6.4) |
| Threat review – TB-4 EIMS → identity provider | S / E: misuse of the admin API – separate `eims-admin` client limited to user management (Part01 §9.2). T: taking over a live account – take-over only for an Id with no employee, which only a failed onboarding leaves (design note 2). R: account change without a record – USER_ACCOUNT audit entry and identity-provider admin event (AUTH0060). I: temporary password – sent only in the admin API call, never logged |
| Threat review – TB-5 EIMS → database | T / R: change outside the application – audit in the same transaction, insert-and-select-only grant (Part03 anchor §2.5). I: data at rest – encrypted storage and backups |

###### 3.2.2.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Employee onboarded | None (C-05); NOT-EIMS-06 is the one-time panel | `process` API-EIMS-02; steps `validated`, `id-generated`, `employee-saved`, `account-created` or `account-taken-over`, `committed` | EMPLOYEE `created` with initial values (names, email, date of joining, manager, rate, status, is_active, role copy); USER_ACCOUNT `created` with the role; changed_by Admin user name; process API-EIMS-02 |
| Account step failed | None | Steps up to `employee-saved`, then `account-failed`, `rolled-back`; result error EIMS-SYS-002 | None (rolled back) |
| Manager options read | None | `process` API-EIMS-03; steps `validated`, `listed` | None |

###### 3.2.2.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0020-S01 | Onboard a valid employee | Positive | FR-EIMS-010, FR-UM-001 | Highest Id EMP0012 | 201 with EMP0013, Draft, Active, temporary password; account EMP0013 enabled with the role; next sign-in opens Set password | API, E2E |
| EIMS0020-S02 | Duplicate email of an inactive employee | Negative | FR-EIMS-011, VR-EIMS-02 | Inactive employee with the same email in other letter case | 400 EIMS-VAL-005; nothing created; counter unchanged | API |
| EIMS0020-S03 | Future date of joining, invalid rate, no manager choice | Negative | FR-EIMS-011, VR-EIMS-04, 06, 10 | – | 400 with three field errors in one response | API, E2E |
| EIMS0020-S04 | Second top-level employee | Negative | FR-EIMS-014, VR-EIMS-05 | C is the active top-level employee | 400 EIMS-VAL-009 naming C | API |
| EIMS0020-S05 | Identity provider unreachable | Failure | INT-08, D-132 | Identity provider down | 503 EIMS-SYS-002 with reference; no employee; the next successful onboarding gets the same Id | API |
| EIMS0020-S06 | Commit fails after the account was created | Failure | D-132 | Database fails at commit | 500; account left without employee; next onboarding gets the same Id, takes over the account with the new role and temporary password; activity log shows `account-taken-over` | API (integration) |
| EIMS0020-S07 | Two Admins save at the same time | Concurrency | FR-EIMS-040 | Two browser sessions | Second save waits; Ids EMP0013 and EMP0014, no gap, no duplicate | API |
| EIMS0020-S08 | Temporary password shown once | Positive | NFR-EIMS-02 | After S01 | Reloading the page or reopening the employee never shows it again; not in the activity log or audit | E2E, log review |
| EIMS0020-S09 | Manager or Employee calls the API | Negative | BRD §4.2 | Non-Admin session | 403 EIMS-ACC-002; refused entry in the activity log | API |
| EIMS0020-S10 | Manager options | Positive | FR-EIMS-014 | Inactive manager and an Employee-role employee exist | Neither is offered; top-level employee returned | API |
| EIMS0020-S11 | Role outside Employee and Manager | Negative | FR-UM-010 | – | `role=ADMIN` → 400 EIMS-VAL-010 | API |

##### 3.2.2.6 Notes, issues & assumptions

1. Note: the take-over of an existing account (design note 2) is a rule of UM0010; PMS-HLD-Part02-M5-SUP designs it and references this chapter.
2. Issue: after an eims database restore (Part03 anchor §8), accounts may exist for Employee Ids issued after the backup point; the counter would issue those Ids again and UM0010 would take over the accounts of employees onboarded in the lost period. Open item OI-P02M1-01 (§5.2).
3. Assumption: the identity provider answers a create for an existing user name with a conflict that UM0010 can tell apart from other errors.

#### 3.2.3 EIMS0030 – Generate Employee Id and temporary password (Module: EIMS, Approved)

##### 3.2.3.1 Purpose, trigger and conditions

The system (SYS-EIMS) issues the next Employee Id and a temporary password for a new employee, and a new temporary password for a password reset.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Called inside EIMS0020 (Employee Id and temporary password) and EIMS0060 (temporary password only); no API of its own |
| Pre-conditions | The caller's local transaction is open (EIMS0020) |
| Post-conditions | Employee Id `EMP` + 4 digits, one above the last committed number; temporary password meeting the password policy; both handed to the caller only |

##### 3.2.3.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None | – |
| Manager | None | – |
| Admin | Indirect, through EIMS0020 and EIMS0060 | – |
| System (SYS-EIMS) | Read-write | EMPLOYEE_ID_COUNTER |

##### 3.2.3.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-040, 041; FR-EIMS-005 (reset) |
| BRD business / validation rules | BR-EIMS-01 |
| BRD NFRs | NFR-EIMS-02; NFR-SUP-01 |
| UX | UJ-SYS-04 |
| Decisions | D-02, D-28, D-71, D-97, D-126, D-132 |
| Related functions – depends on | – |
| Related functions – used by | EIMS0020, EIMS0060 |

##### 3.2.3.4 Navigation & prototype reference

**Navigation:** None – backend process; results shown on SCR-EIMS-02 (create) and SCR-EIMS-01 (reset).

**Prototype:** UX summaries `scr-eims-02-admin-form.md` (success panel), `scr-eims-01-directory.md` (reset dialog)

##### 3.2.3.5 Solution approach

###### 3.2.3.5.1 Design description

The [Generate Employee Id and temporary password] function covers two activities:

1. Next Employee Id
2. Temporary password

**Next Employee Id**

1. Reads and locks the single EMPLOYEE_ID_COUNTER row inside the caller's transaction, adds 1 and formats `EMP` + the number padded to 4 digits (FR-EIMS-040, BR-EIMS-01).
2. No API; called by EIMS0020.
3. DB entity: [EMPLOYEE_ID_COUNTER]
4. The raised number becomes permanent only when the caller commits; a rollback leaves the counter unchanged, so no number is lost (D-126, D-132).

**Temporary password**

1. Generates a 12-character password with at least one upper-case letter, one lower-case letter, one digit and one special character, never containing the Employee Id, from a cryptographically secure random source (D-132). Look-alike characters (0, O, 1, l, I) are left out so the Admin can pass it on without errors.
2. No API; returned to the caller, which passes it to the identity provider (UM0010 or UM0030) and returns it once to the Admin.
3. DB entity: none – never stored in eims.
4. Meets the D-28 password policy (minimum 8, character classes, not containing the Employee Id), so the identity provider accepts it as a temporary credential.

###### 3.2.3.5.2 Design notes

1. **Counter, not a database sequence.** A sequence would keep numbers taken by rolled-back transactions and leave gaps; the counter row is raised in the onboarding transaction (D-126).
2. **Beyond EMP9999.** Four digits allow 9,999 employees against about 100 (BRD §13); FR-EIMS-040 pads to "4 digits", so EMP10000 onwards would remain valid if ever reached. No action in the POC.
3. **Password length.** 12 characters is above the policy minimum because a temporary password does not expire until it is replaced (FR-AUTH-013).
4. **One generator.** The same generator serves onboarding and reset, so both meet the same rules.

###### 3.2.3.5.3 Sequence & orchestration

Internal step of EIMS0020 (§3.2.2.5.3, steps 4–5) and EIMS0060; no diagram of its own, no cross-service steps.

###### 3.2.3.5.4 Frontend

None.

###### 3.2.3.5.5 Backend

No API. Internal component of the EIMS service, used inside the caller's transaction.

###### 3.2.3.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE_ID_COUNTER | R, U (row lock) | Last number issued; raised by 1 inside the caller's transaction |

###### 3.2.3.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-EIMS-01 – Employee Id unique | DB (unique Employee Id) | EIMS-SYS-001 | 500 | Generic message with the reference (not expected: the counter row lock serialises issuing) |

###### 3.2.3.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API; reachable only through EIMS0020 and EIMS0060 (Admin) |
| Sensitive fields | Temporary password (secret) |
| Masking (UI / API response) | Returned only to the calling function |
| Encryption (in transit / at rest / field-level) | Never at rest in PMS |
| Logging rule | Never logged or audited (FR-ADM-104, NFR-EIMS-02); the Employee Id may be logged |
| Threat review | No trust boundary of its own; the boundaries are those of EIMS0020 and EIMS0060. I: guessable password – cryptographically secure random source, 12 characters |

###### 3.2.3.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Employee Id issued | None (C-05) | Step `id-generated` of EIMS0020 | Within EMPLOYEE `created` (Employee Id) |
| Temporary password generated | None | No step of its own (part of `account-created` / `password-reset`) | None |

###### 3.2.3.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0030-S01 | Next Id after inactive employees | Positive | FR-EIMS-040 | EMP0012 inactive and the highest | EMP0013 | Unit, API |
| EIMS0030-S02 | Rolled-back onboarding | Edge | D-126, D-132 | Onboarding of EMP0013 fails | Next onboarding gets EMP0013 | API |
| EIMS0030-S03 | Password rules | Positive | FR-EIMS-041, D-28 | 10,000 generated passwords | Every one: 12 characters, all four classes, no look-alikes, no Employee Id | Unit |
| EIMS0030-S04 | Accepted by the identity provider | Positive | FR-UM-001 | – | Temporary credential set without a policy error | Integration |

##### 3.2.3.6 Notes, issues & assumptions

1. Note: the counter is created at 0 by the eims migrations (Part03 anchor §8).

#### 3.2.4 EIMS0040 – Edit Admin-owned fields (Module: EIMS, Approved)

##### 3.2.4.1 Purpose, trigger and conditions

The Admin changes an employee's date of joining, role, manager or hourly wage rate without employee approval (BR-CMN-13, BR-EIMS-04).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Admin saves SCR-EIMS-02 in edit mode ("Edit" in SCR-EIMS-01) |
| Pre-conditions | Signed in as Admin; employee active (inactive employees are read only, D-133); the command carries the version the form was loaded with |
| Post-conditions | Changed fields saved in one transaction, version + 1, profile status unchanged (FR-EIMS-012); role change: identity-provider role set and all the user's sessions ended (UM0050, XF-09); manager change: approval views and inboxes follow the new reporting line at once (XF-08); rate change: applies to salary records generated afterwards (FR-EIMS-013); audit entries written |

##### 3.2.4.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (EIMS-ACC-002) | – |
| Manager | None – route refused (EIMS-ACC-002) | – |
| Admin | Read-write (active employees); read only (inactive employees) | All employees |

##### 3.2.4.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-012 to 017; FR-UM-010, 011, 014; INT-08, INT-09 |
| BRD business / validation rules | VR-EIMS-01, 04, 05, 06; BR-EIMS-04, 05, 06, 07, 09; BR-CMN-01, 08, 13 |
| BRD NFRs | NFR-02, NFR-03, NFR-05, NFR-06; NFR-EIMS-01 |
| UX | UJ-EIMS-06; SCR-EIMS-02 (edit mode) |
| Decisions | D-71, D-97, D-104, D-111, D-123, D-124, D-131, D-132, D-133 |
| Related functions – depends on | EIMS0170 (employee details for the form), API-EIMS-03 manager options (§3.2.2), AMS0120 and LMS0080 (INT-09), UM0050 (role and sessions), UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0010 (Edit); XF-07, XF-08, XF-09 (anchor §5.7 to §5.9); EIMS0180 and the approval functions of all modules (new reporting line); SMS0080 through EIMS0190 (new rate) |

##### 3.2.4.4 Navigation & prototype reference

**Navigation:** Menu > Employees > Edit > Employee admin form (edit)

**Prototype:** `docs/01-ux/mockups/html/scr-eims-02-admin-form.html` · UX summary `docs/01-ux/ux-summary/scr-eims-02-admin-form.md`

##### 3.2.4.5 Solution approach

###### 3.2.4.5.1 Design description

The [Edit Admin-owned fields] function lets the Admin work with the following sections / activities:

1. Employee header and read-only fields
2. Admin-owned fields – date of joining, role, manager, hourly wage rate
3. Save

**Employee header and read-only fields**

1. Shows Employee Id, name and email read only (maintained by the employee, FR-EIMS-012), profile status and Active / Inactive badges.
2. Data fetched via the [API-EIMS-22 : GET /api/eims/v1/employees/{employeeId}/details (Purpose : employee details with the Admin-only fields)] (EIMS0170) and [API-EIMS-03 : GET /api/eims/v1/manager-options (Purpose : eligible managers and the current top-level employee, with forEmployeeId)].
3. DB entity: [EMPLOYEE]
4. An inactive employee opens fully read only, without Save and Deactivate (D-133).

**Admin-owned fields**

1. Date of joining, role (Employee, Manager), manager or "None – top-level", hourly wage rate.
2. Saved via [API-EIMS-04 : PUT /api/eims/v1/employees/{employeeId}/admin-details (Purpose : change date of joining, role, manager and hourly wage rate in one save)].
3. DB entities: [EMPLOYEE], [AUDIT_ENTRY]; AMS and LMS through INT-09; identity provider through UM0050.
4. Rules: VR-EIMS-04, 06; VR-EIMS-05 with loop and top-level checks; BR-EIMS-05 and VR-EIMS-01 for a new date of joining (when the profile holds no date of birth yet, the age rule is checked when the date of birth is entered or the profile is submitted, D-223); BR-EIMS-06 and BR-CMN-14 for Manager → Employee (design note 4).

**Save**

1. One save for all four fields with the loaded version; only changed fields are processed; a refused rule refuses the whole save (D-133).
2. Success message "Changes saved." (FR-EIMS-012); the form reloads with the new version.

###### 3.2.4.5.2 Design notes

1. **Processing order of one save (D-133).** (a) Load the employee; inactive → refused (EIMS-BUS-003). (b) Validate the fields (VAL). (c) If the date of joining changes: call AMS0120 and LMS0080 in parallel with the EIMS service token (INT-09, Part01 §9.9) and check VR-EIMS-01 against the date of birth when the profile already holds one; any record before the new date → refused with the blocking records (EIMS-BUS-001); a check that cannot be made → refused (EIMS-SYS-003, Part01 §8.2 row 10). These reads run before the transaction. (d) Open the local transaction, lock the employee row and compare the version (EIMS-CON-001). (e) Rules on the reporting line and role (below). (f) Update EMPLOYEE (version + 1) and write the audit entries. (g) If the role changes: call UM0050. (h) Commit.
2. **Order of the identity-provider call and the commit for a role change (D-133, settles OI-P02-01 for the role change).** Same pattern as onboarding (D-132): UM0050 is called inside the EIMS transaction, after the employee update and before the commit. UM0050 sets the role to the given value and ends all the user's sessions (FR-UM-011, D-97, XF-09); it is called only when the role changes. If the identity provider fails, the transaction is rolled back and nothing changes (EIMS-SYS-002). If the commit fails after UM0050 succeeded, the identity provider holds the new role and the role copy the old one; the form still shows the old role, so the Admin selects the new role again, which is a change, calls UM0050 again (setting the same role is harmless) and brings the copy in step. The failed commit is in the activity log with the flow reference.
3. **Reporting line (VR-EIMS-05, BR-CMN-01).** A new manager must be active, hold the Manager role (copy, D-131) and not be the employee; walking up from the new manager to the top-level employee must not reach the employee (no loop). "None – top-level" is allowed only if no other active employee is top-level. To keep two saves from building a loop or a second top-level employee together, the service locks, in Employee Id order, the employee's row and the rows on the new manager's chain before checking; the one-active-top-level database rule is the backstop (PMS-HLD-Part03-M1-EIMS-Datamodel, planned).
4. **Role Manager → Employee (BR-EIMS-06, FR-EIMS-016, D-223).** Refused while any active employee has this Manager Id; the error lists those reports (EIMS-BUS-002). Also refused, as for deactivation (EIMS0050 note 4), while decisions of former (inactive) direct reports still wait for the manager: before the transaction EIMS asks AMS, LMS and SMS in parallel (API-AMS-16, API-LMS-13, API-SMS-10, EIMS service token, INT-11) and counts the Submitted profiles and change requests of the inactive reports in eims; any waiting item refuses the save with EIMS-BUS-009 listing the items by module and employee; a call that fails refuses it with EIMS-SYS-003 (BR-CMN-14, FR-AMS-034, FR-LMS-029, FR-SMS-047). Employee → Manager has no condition.
5. **Manager change (FR-EIMS-017, XF-08).** Only the Manager Id changes; nothing is copied to other modules. Waiting items carry no stored approver (D-123 (5)), so every module resolves the new approver at listing and decision time through EIMS0180 (INT-04); no identity-provider call.
6. **Hourly wage rate (BR-CMN-13, FR-EIMS-013).** Only EMPLOYEE changes; SMS reads the current rate when it generates a record (EIMS0190, INT-05), so existing salary records keep their copied rate.
7. **Date-of-joining check is check-then-act across databases.** An attendance or leave saved in AMS or LMS between the INT-09 check and the EIMS commit is not seen; this is OI-P02-02, decided before PMS-HLD-Part02-M2-AMS, and not decided here. The INT-09 answers are used only for this save and never cached (§3.1.1).
8. **Profile status.** Never changed by this function (FR-EIMS-012); an open profile change request is not affected, as it covers only employee-editable fields (BR-EIMS-04).

###### 3.2.4.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor AD as Admin
  participant FE as Shell / EIMS package
  participant GW as API gateway
  participant E as EIMS service
  participant A as AMS (AMS0120)
  participant L as LMS (LMS0080)
  participant DB as eims database
  participant IDP as Identity provider (UM0050)
  AD->>FE: Save changes
  FE->>GW: PUT admin-details (fields, version, CSRF token)
  GW->>E: PUT admin-details (access token, X-Flow-Ref)
  E->>DB: Load employee
  alt Inactive or field errors
    E-->>FE: 422 EIMS-BUS-003 or 400 EIMS-VAL-nnn
  else Valid, date of joining changed
    par
      E->>A: Attendance before the new date (service token, INT-09)
    and
      E->>L: Submitted or Approved leave before the new date (service token, INT-09)
    end
    A-->>E: Records or none
    L-->>E: Records or none
  end
  alt Records found or a check failed
    E-->>FE: 422 EIMS-BUS-001 with the records, or 503 EIMS-SYS-003
  else Checks passed
    E->>DB: Begin, lock employee row, compare version
    E->>DB: Lock reporting-line rows, check loop, top-level, active reports
    E->>DB: Update employee (version + 1), audit entries
    opt Role changed
      E->>IDP: Set role and end sessions
      IDP-->>E: OK or error
    end
    alt All steps OK
      E->>DB: Commit
      E-->>FE: 200 admin details, new version
      FE-->>AD: Changes saved
    else Version, rule or identity-provider error
      E->>DB: Rollback
      E-->>FE: 409 EIMS-CON-001, 422 EIMS-BUS-002, 400 EIMS-VAL-008 or 009, or 503 EIMS-SYS-002
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | Frontend → EIMS (gateway) | API-EIMS-04 | Version check in the local transaction |
| 2 | Sync call (parallel, read only) | EIMS → AMS, EIMS → LMS (service token) | AMS0120, LMS0080 (INT-09) – API-AMS-13, API-LMS-10 | Before the transaction; check-then-act, OI-P02-02 |
| 3 | Sync call (role change only) | EIMS → identity provider (`eims-admin` client) | UM0050 (INT-08) | Inside the local transaction, commit after success (D-133) |
| 4 | Internal | EIMS → eims database | – | Commit or rollback |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Admin → frontend → gateway → EIMS | Save: PUT admin-details with the version | – |
| 2 | EIMS → database | Load employee | Inactive: 422 EIMS-BUS-003; field errors: 400 |
| 3 | EIMS → AMS and LMS, in parallel | Records before the new date of joining (only if it changes) | Records: 422 EIMS-BUS-001 listing them; check failed: 503 EIMS-SYS-003 |
| 4 | EIMS → database | Begin, lock employee row, compare version | Mismatch: 409 EIMS-CON-001 |
| 5 | EIMS → database | Lock reporting-line rows; check loop, top-level, active reports | Refused: 400 EIMS-VAL-008 or 009, 422 EIMS-BUS-002 |
| 6 | EIMS → database | Update employee, audit entries | Not yet committed |
| 7 | EIMS → identity provider | Set role and end sessions (only if the role changes) | Error: rollback, 503 EIMS-SYS-002 |
| 8 | EIMS → database → frontend | Commit; 200 with the new version | "Changes saved." |

###### 3.2.4.5.4 Frontend

Only what is not already in the UX summary:

1. The form loads the employee details and API-EIMS-03 with `forEmployeeId`, and keeps the version for the save.
2. An inactive employee is shown read only: no Save, no Deactivate, Inactive badge (D-133).
3. EIMS-BUS-001 and EIMS-BUS-002 are shown at the date-of-joining and role fields with the records or reports they list; 409 shows the refresh message (FR-CMN-014) and reloads on confirmation.
4. Save is disabled while the request runs.

###### 3.2.4.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-04 | Update admin details | PUT /api/eims/v1/employees/{employeeId}/admin-details | Change date of joining, role, manager and hourly wage rate in one save | dateOfJoining, role, managerId or topLevel true, hourlyWageRate, version | 200: employeeId, dateOfJoining, role, managerId, hourlyWageRate, status, isActive, version | Admin |

1. Server-side validation: as design note 1; field errors collected and returned together.
2. Transaction boundary: from the employee row lock to the commit, with UM0050 inside it for a role change; the INT-09 reads before it.
3. Idempotency: none; the version makes a repeated save fail with 409 once the first has committed.
4. No events.

###### 3.2.4.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R, U (row locks) | Load and version check; reporting-line checks over the new manager's chain; active direct reports; update of date of joining, role copy, Manager Id, hourly wage rate |
| AUDIT_ENTRY | C | One EMPLOYEE entry per changed field; USER_ACCOUNT role entry for a role change |

No in-memory copy of other services' data: the INT-09 answers are used for this save only.

###### 3.2.4.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-EIMS-04 | UI, API | EIMS-VAL-006 | 400 | Future-joining-date message |
| VR-EIMS-06 | UI, API | EIMS-VAL-007 | 400 | Invalid-rate message |
| VR-EIMS-05 (not eligible, loop) | API | EIMS-VAL-008 | 400 | Manager-choice message |
| VR-EIMS-05 (top-level held) | API, DB | EIMS-VAL-009 | 400 | Message naming the current top-level employee |
| FR-UM-010 (role) | API | EIMS-VAL-010 | 400 | Role-choice message |
| VR-EIMS-01 (age on new date) | API | EIMS-VAL-011 | 400 | Under-18-on-joining-date message (FR-EIMS-015) |
| BR-EIMS-05 | API | EIMS-BUS-001 | 422 | Change refused, naming the blocking attendance and leave dates (FR-EIMS-015) |
| BR-EIMS-06 | API | EIMS-BUS-002 | 422 | Role change refused, listing the active reports (FR-EIMS-016) |
| BR-EIMS-06, BR-CMN-14 – decision waiting on an inactive report (D-223) | API | EIMS-BUS-009 | 422 | Role change refused, listing the waiting items by module (message in §4.5) |
| INT-11 – a check cannot be made | API | EIMS-SYS-003 | 503 | "Changes could not be saved. Please try again." with the reference |
| D-133 – inactive read only | UI, API | EIMS-BUS-003 | 422 | Inactive employee cannot be changed |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| Neutral refused response | API | EIMS-ACC-001 | 404 | "You don't have access to this page." (unknown Employee Id) |
| BRD §4.2 – Admin only | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| INT-08 – role not changed | API | EIMS-SYS-002 | 503 | "Account service unavailable – try again." with the reference; nothing changed (BR-AUTH-06, D-225) |
| INT-09 – check not possible | API | EIMS-SYS-003 | 503 | As above, with the reference |

###### 3.2.4.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-04: gateway Admin route; service checks the Admin role claim |
| Sensitive fields | Hourly wage rate (sensitive pay); date of birth used for the age check (sensitive personal, read only) |
| Masking (UI / API response) | Shown to the Admin unmasked; the date of birth is never returned by this API |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage |
| Logging rule | Activity log: Employee Id, which fields changed (names only), steps and result; never values of rate, dates of birth or blocking-record details (Part01 §10.8) |
| Threat review – TB-1 browser → gateway | S / T: forged save – CSRF token and SameSite cookie (ADR-004) |
| Threat review – TB-2 gateway → EIMS | E: non-Admin changing roles or rates – Admin route and role check (EIMS-ACC-002). T: lost update – version check (EIMS-CON-001). R: who changed what – audit per field with the Admin user name |
| Threat review – TB-3 EIMS → AMS, LMS | S: EIMS calling as another caller – EIMS service token, network policy per service pair (Part01 §9.9). I: more than needed – INT-09 returns only dates and types of blocking records |
| Threat review – TB-4 EIMS → identity provider | E: a demoted manager keeping access – UM0050 ends every session at once (D-97, D-111). R: role change without a record – USER_ACCOUNT audit entry and identity-provider admin event (AUTH0060) |
| Threat review – TB-5 EIMS → database | T / R: audit in the same transaction, insert-and-select-only grant (Part03 anchor §2.5) |

###### 3.2.4.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Admin details saved | None (C-05) | `process` API-EIMS-04; steps `validated`, `joining-date-checked` (if changed), `version-checked`, `rules-checked`, `employee-updated`, `role-changed` (if changed), `committed` | One EMPLOYEE entry per changed field (date_of_joining, role, manager_id, hourly_wage_rate) with old and new value; USER_ACCOUNT `role` for a role change; changed_by Admin user name |
| Refused or failed | None | Steps up to the refusal, result with the error code; `rolled-back` after a failed identity-provider call or commit | None |

###### 3.2.4.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0040-S01 | Rate change on an approved profile | Positive | FR-EIMS-012, 013 | Approved, rate 250 | 200; rate 300, status still Approved; next salary record uses 300, existing ones keep 250 | API, E2E |
| EIMS0040-S02 | New joining date after existing attendance | Negative | FR-EIMS-015, BR-EIMS-05 | Attendance on 05-Nov | Joining date 10-Nov → 422 EIMS-BUS-001 naming 05-Nov; nothing changed | API |
| EIMS0040-S03 | Cancelled or Rejected leave before the new date | Positive | BR-EIMS-05, BR-LMS-11 | Only Cancelled or Rejected leave before the date | 200 | API |
| EIMS0040-S04 | AMS unreachable during a joining-date change | Failure | Part01 §8.2 row 10 | AMS down | 503 EIMS-SYS-003 with reference; nothing changed | API |
| EIMS0040-S05 | Under 18 on the new joining date | Negative | VR-EIMS-01 | Date of birth on the profile | 400 EIMS-VAL-011 | API |
| EIMS0040-S06 | Manager → Employee with active reports | Negative | FR-EIMS-016, BR-EIMS-06 | 3 active reports | 422 EIMS-BUS-002 listing the 3 | API, E2E |
| EIMS0040-S07 | Role change ends sessions | Positive | FR-UM-011, XF-09 | Employee signed in | 200; next action of the user opens sign-in; new menu after sign-in | E2E |
| EIMS0040-S08 | Identity provider fails on a role change | Failure | D-133 | Identity provider down | 503 EIMS-SYS-002; role copy and other fields unchanged | API |
| EIMS0040-S09 | Commit fails after the role was set | Failure | D-133 | Database fails at commit | Copy shows the old role; saving the new role again calls UM0050 again and brings the copy in step | API (integration) |
| EIMS0040-S10 | Manager → Employee with an inactive report's leave waiting | Negative | BR-EIMS-06, BR-CMN-14, D-223 | No active reports; inactive report's Submitted leave waits for the manager | 422 EIMS-BUS-009 listing the leave; role unchanged | API, E2E |
| EIMS0040-S11 | Joining date changed, no date of birth yet | Edge | VR-EIMS-01, D-223 | Draft profile without a date of birth | Change accepted; the age rule is checked when the date of birth is entered or the profile is submitted | API |
| EIMS0040-S10 | Reporting loop | Negative | FR-EIMS-014, VR-EIMS-05 | A manages B | Setting B as A's manager → 400 EIMS-VAL-008 | API |
| EIMS0040-S11 | Second top-level employee | Negative | VR-EIMS-05 | C is top-level | "None – top-level" for D → 400 EIMS-VAL-009 naming C | API |
| EIMS0040-S12 | Manager change moves waiting items | Positive | FR-EIMS-017, XF-08 | B's leave waiting for M1 | After the change it is in M2's inbox, not in M1's | E2E |
| EIMS0040-S13 | Two saves on the same version | Concurrency | FR-CMN-014 | Two sessions | First 200, second 409 EIMS-CON-001 | API |
| EIMS0040-S14 | Inactive employee | Negative | D-133 | Employee inactive | Form read only; API → 422 EIMS-BUS-003 | API, E2E |
| EIMS0040-S15 | Non-Admin call | Negative | BRD §4.2 | Manager session | 403 EIMS-ACC-002 | API |

##### 3.2.4.6 Notes, issues & assumptions

1. Note: the INT-09 APIs of AMS0120 and LMS0080 return the dates and types of records before a given date for one Employee Id; their ids are API-AMS-13 (PMS-HLD-Part02-M2-AMS §3.2.12) and API-LMS-10 (PMS-HLD-Part02-M3-LMS §3.2.8).
2. Note: OI-P02-02 (check-then-act of the joining-date check) is referenced, not decided (design note 7).
3. Decided (D-213; OI-P02M1-02 closed): inactive employees are read only; the BRD states it.

#### 3.2.5 EIMS0050 – Deactivate an employee (Module: EIMS, Approved)

##### 3.2.5.1 Purpose, trigger and conditions

The Admin deactivates an employee: the employee becomes Inactive, the account is disabled and all open sessions end; every record is kept (BR-CMN-06).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Admin confirms "Deactivate employee" in the Account section of SCR-EIMS-02 (edit mode) |
| Pre-conditions | Signed in as Admin; employee active; no active employee has this employee as manager (BR-CMN-14); no Submitted item of an inactive report waits for this employee's decision (INT-11, D-213); the command carries the loaded version |
| Post-conditions | EMPLOYEE Inactive (`is_active` false), version + 1; account disabled and all the user's sessions ended (UM0040, FR-UM-007); items waiting for a decision stay with their approver, other open items stay as they are (BR-CMN-06, D-104); audit entries written. No reactivation in the POC (BR-EIMS-07) |

##### 3.2.5.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (EIMS-ACC-002) | – |
| Manager | None – route refused (EIMS-ACC-002) | – |
| Admin | Read-write | All active employees; the Admin account is not an employee and cannot be deactivated (FR-UM-005) |

##### 3.2.5.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-018; FR-UM-003, 005, 007; FR-AUTH-004, 022; INT-08, INT-11 |
| BRD business / validation rules | BR-CMN-06, BR-CMN-14; BR-EIMS-03, BR-EIMS-07 |
| BRD NFRs | NFR-03, NFR-05 |
| UX | UJ-EIMS-07; SCR-EIMS-02 (Account section, confirmation dialog) |
| Decisions | D-29, D-97, D-104, D-111, D-132, D-133, D-134, D-213, D-225 |
| Related functions – depends on | UM0040 (disable, end sessions), AUTH0040 (back-channel logout), AMS0120, LMS0080, SMS0110 (INT-11 waiting decisions), UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | XF-09 (anchor §5.9); EIMS0010 (Inactive badge, "Show inactive"); EIMS0170 and EIMS0180 (active flag for other modules) |

##### 3.2.5.4 Navigation & prototype reference

**Navigation:** Menu > Employees > Edit > Employee admin form > Account > Deactivate employee

**Prototype:** `docs/01-ux/mockups/html/scr-eims-02-admin-form.html` · UX summary `docs/01-ux/ux-summary/scr-eims-02-admin-form.md`

##### 3.2.5.5 Solution approach

###### 3.2.5.5.1 Design description

The [Deactivate an employee] function lets the Admin work with one activity:

1. Deactivate with confirmation

**Deactivate with confirmation**

1. The confirmation dialog names the employee and reminds the Admin that the employee can no longer enter attendance after the deactivation; PMS does not check that the attendance up to the last working day is submitted – that is an Admin procedure (FR-EIMS-018, BR-CMN-06, D-225). On confirm the employee becomes Inactive and "<name> deactivated." is shown (UX summary §5).
2. Saved via [API-EIMS-05 : POST /api/eims/v1/employees/{employeeId}/deactivate (Purpose : deactivate an employee, disable the account and end all sessions)].
3. DB entities: [EMPLOYEE], [PROFILE_CHANGE_REQUEST], [AUDIT_ENTRY]; AMS, LMS and SMS through INT-11 (API-AMS-16, API-LMS-13, API-SMS-10); identity provider through UM0040.
4. Rules: BR-CMN-14 (no active direct reports; the error lists them, EIMS-BUS-004; no decision waiting for this employee on an inactive report, EIMS-BUS-008, D-213); employee active (D-133).

###### 3.2.5.5.2 Design notes

1. **Order of the identity-provider call and the commit (D-134, completes OI-P02-01 for EIMS).** Same pattern as D-132 and D-133: one EIMS transaction locks the employee row, compares the version, checks BR-CMN-14, sets `is_active` false, writes the audit entries, calls UM0040 (disable the account, end all sessions), and commits only after UM0040 succeeds. An identity-provider failure rolls back and nothing changes (EIMS-SYS-002). If the commit fails after UM0040, the account is disabled while the employee still shows Active; the Admin's next Deactivate calls UM0040 again (harmless for a disabled account) and commits. The failed commit is in the activity log.
2. **Active direct reports (BR-CMN-14).** Counted in eims under the row lock of the employee; a manager change that would add a report to this employee waits on the same row lock (EIMS0040 locks the new manager's chain), so the check cannot be passed by a concurrent save.
3. **Nothing changes in other modules (BR-CMN-06, XF-09).** AMS, LMS and SMS see the inactive flag through EIMS0170 and EIMS0180 when they next read it; waiting items stay with their approver and can still be decided.
4. **Waiting decisions of inactive reports (D-213, OI-P02M1-03 closed).** BR-CMN-14 counts active reports only. Before the transaction EIMS reads the inactive direct reports of the employee (no lock); when there are any, it asks AMS, LMS and SMS in parallel for their Submitted entries and requests and their GENERATED or DISPUTED salary records (API-AMS-16, API-LMS-13, API-SMS-10, EIMS service token, INT-11; batches of at most 50 ids) and counts their Submitted profiles and change requests in eims. Any waiting item refuses the deactivation with EIMS-BUS-008, which lists the items by module and employee (up to 50 per module); a call that fails refuses it with EIMS-SYS-003. The manager decides the items first, as for active reports.
5. **Top-level employee.** Deactivating the top-level employee is allowed when no active employee reports to them; afterwards no active top-level employee exists until the Admin chooses "None – top-level" for another employee (VR-EIMS-05).
6. **Check-then-act (D-213).** The INT-11 answers are read before the transaction and used for this request only. An inactive employee cannot create items, so the set can only shrink, except for a salary record generated after the check for attendance approved earlier (XF-02, XF-04); exception case OI-P02M1-04 (§5.2): the Administrator decides such a record with a justification in the remarks.

###### 3.2.5.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor AD as Admin
  participant FE as Shell / EIMS package
  participant GW as API gateway
  participant E as EIMS service
  participant DB as eims database
  participant IDP as Identity provider (UM0040)
  participant GWS as API gateway (all instances)
  participant A as AMS service
  participant L as LMS service
  participant S as SMS service
  AD->>FE: Confirm Deactivate
  FE->>GW: POST deactivate (version, CSRF token)
  GW->>E: POST deactivate (access token, X-Flow-Ref)
  E->>DB: Read the inactive direct reports (no lock)
  opt Inactive reports exist (INT-11)
    par
      E->>A: GET internal/waiting-decisions (service token)
    and
      E->>L: GET internal/waiting-decisions (service token)
    and
      E->>S: GET internal/waiting-decisions (service token)
    end
    E->>DB: Count Submitted profiles and change requests of these employees
    Note over E: A failed call: 503 EIMS-SYS-003. Any waiting item: 422 EIMS-BUS-008 with the items. Otherwise continue
  end
  E->>DB: Begin, lock employee row, compare version
  E->>DB: Count active direct reports
  alt Inactive, version changed or active reports
    E->>DB: Rollback
    E-->>FE: 422 EIMS-BUS-003 or EIMS-BUS-004 with the reports, or 409 EIMS-CON-001
  else Allowed
    E->>DB: Set inactive (version + 1), audit entries
    E->>IDP: Disable account and end all sessions
    IDP->>GWS: Back-channel logout per session (AUTH0040)
    alt Identity provider OK
      IDP-->>E: OK
      E->>DB: Commit
      E-->>FE: 200 isActive false, new version
      FE-->>AD: Name deactivated
    else Identity provider error
      IDP-->>E: Error
      E->>DB: Rollback
      E-->>FE: 503 EIMS-SYS-002 with flow reference
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | Frontend → EIMS (gateway) | API-EIMS-05 | Version check in the local transaction |
| 1a | Sync call (parallel, read only) | EIMS → AMS, LMS, SMS (service token) | API-AMS-16, API-LMS-13, API-SMS-10 (INT-11) | Before the transaction; EIMS refuses when a call fails (EIMS-SYS-003) or items wait (EIMS-BUS-008) |
| 2 | Sync call | EIMS → identity provider (`eims-admin` client) | UM0040 (INT-08) | Inside the local transaction, commit after success (D-134) |
| 3 | Back-channel logout | Identity provider → gateway instances | AUTH0040 (Part01 §9.6) | Every gateway instance drops the user's sessions |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Admin → frontend → gateway → EIMS | Confirm: POST deactivate with the version | – |
| 1a | EIMS → database, AMS, LMS, SMS | Inactive direct reports; their waiting decisions (INT-11) and Submitted profiles and change requests | Items waiting: 422 EIMS-BUS-008 listing them; call failed: 503 EIMS-SYS-003 |
| 2 | EIMS → database | Begin, lock row, compare version, count active reports | Refused: 422 EIMS-BUS-003 or 004, or 409 EIMS-CON-001 |
| 3 | EIMS → database | Set inactive, audit entries | Not yet committed |
| 4 | EIMS → identity provider | Disable account, end all sessions | Back-channel logout to every gateway instance |
| 5a | EIMS → database → frontend | OK: commit, 200 | "<name> deactivated." |
| 5b | EIMS → database → frontend | Error: rollback, 503 EIMS-SYS-002 | Nothing changed |

###### 3.2.5.5.4 Frontend

Only what is not already in the UX summary:

1. The dialog's confirm button is disabled while the request runs; EIMS-BUS-004 is shown in the dialog with the listed reports and a hint to reassign them first (FR-EIMS-018); EIMS-BUS-008 is shown with the waiting items by module, employee and date and a hint that the manager must decide them first (D-213).
2. After success the form reloads read only with the Inactive badge (D-133).

###### 3.2.5.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-05 | Deactivate employee | POST /api/eims/v1/employees/{employeeId}/deactivate | Deactivate the employee, disable the account and end all sessions | version | 200: employeeId, isActive false, status, version | Admin |

1. Transaction boundary: row lock to commit, with UM0040 inside it; the INT-11 reads happen before it.
2. Idempotency: none; a repeated call after success is refused as inactive (EIMS-BUS-003); after a failed commit it repeats UM0040 harmlessly (design note 1).
3. No events.

###### 3.2.5.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R, soft-D (`is_active` false) | Row lock, version check, active direct reports, inactive direct reports and their Submitted profiles, deactivation |
| PROFILE_CHANGE_REQUEST | R | Submitted change requests of the inactive direct reports (D-213) |
| AUDIT_ENTRY | C | EMPLOYEE `is_active` true → false; USER_ACCOUNT `enabled` true → false |

###### 3.2.5.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-CMN-14 | API | EIMS-BUS-004 | 422 | Deactivation refused, listing the active direct reports (FR-EIMS-018) |
| BR-CMN-14, D-213 – decision waiting on an inactive report | API | EIMS-BUS-008 | 422 | Deactivation refused, listing the waiting items by module (message in §4.5) |
| INT-11 – check not possible | API | EIMS-SYS-003 | 503 | "Employee could not be deactivated. Please try again." with the reference |
| BR-EIMS-07, D-133 – already inactive | API | EIMS-BUS-003 | 422 | Inactive employee cannot be changed |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| Neutral refused response | API | EIMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 – Admin only | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| INT-08 – account not disabled | API | EIMS-SYS-002 | 503 | "Account service unavailable – try again." with the reference; nothing changed (BR-AUTH-06, D-225) |

###### 3.2.5.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-05: gateway Admin route; service checks the Admin role claim |
| Sensitive fields | None returned |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage |
| Logging rule | Employee Id, steps and result only |
| Threat review – TB-1 browser → gateway | T: forged deactivation – CSRF token and SameSite cookie (ADR-004) |
| Threat review – TB-2 gateway → EIMS | E: non-Admin – route and role check (EIMS-ACC-002). R: who deactivated – audit with the Admin user name and flow reference |
| Threat review – TB-3 EIMS → AMS, LMS, SMS | S: EIMS calling as another caller – EIMS service token, network policy per service pair (Part01 §9.9). I: more than needed – INT-11 returns only employee ids, dates and statuses of waiting items. D: calls in parallel with the resilience defaults of Part01 §8.5; a failed call refuses the deactivation |
| Threat review – TB-4 EIMS → identity provider | S / E: a deactivated user keeping access – account disabled and every session ended at once, back-channel logout to every gateway instance (D-97, D-111); remaining exposure at most the access-token lifetime (Part01 AR-02). R: identity-provider admin event (AUTH0060) |
| Threat review – TB-5 EIMS → database | T / R: audit in the same transaction, insert-and-select-only grant |

###### 3.2.5.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Employee deactivated | None (C-05) | `process` API-EIMS-05; steps `validated`, `waiting-checked`, `version-checked`, `rules-checked`, `employee-deactivated`, `account-disabled`, `committed` | EMPLOYEE `is_active`; USER_ACCOUNT `enabled`; changed_by Admin user name |
| Refused or failed | None | Steps up to the refusal; `rolled-back` after a failed identity-provider call or commit | None |

###### 3.2.5.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0050-S01 | Deactivate an employee without reports | Positive | FR-EIMS-018, FR-UM-007 | EMP0009 signed in elsewhere; the confirmation dialog shows the attendance reminder | 200; Inactive; EMP0009's next action opens sign-in; sign-in with the correct password shows the inactive-account message | API, E2E |
| EIMS0050-S02 | Manager with active reports | Negative | BR-CMN-14 | 2 active reports | 422 EIMS-BUS-004 listing both; nothing changed | API |
| EIMS0050-S03 | Waiting items stay with the approver | Positive | BR-CMN-06, D-104 | Employee's leave waiting for M1 | After deactivation M1 can still approve it | E2E |
| EIMS0050-S04 | Identity provider down | Failure | D-134 | – | 503 EIMS-SYS-002; employee still Active; account unchanged | API |
| EIMS0050-S05 | Commit fails after the account was disabled | Failure | D-134 | Database fails at commit | Employee shows Active; repeating Deactivate succeeds and commits | API (integration) |
| EIMS0050-S06 | Already inactive | Negative | BR-EIMS-07 | Inactive employee | 422 EIMS-BUS-003 | API |
| EIMS0050-S07 | Stale version | Concurrency | FR-CMN-014 | Rate changed in another session | 409 EIMS-CON-001 | API |
| EIMS0050-S08 | Non-Admin call | Negative | BRD §4.2 | Manager session | 403 EIMS-ACC-002 | API |
| EIMS0050-S09 | Manager with an inactive report whose leave is waiting | Negative | BR-CMN-14, D-213 | Only report inactive, Submitted leave for the manager | 422 EIMS-BUS-008 listing the leave by employee and date; nothing changed | API, E2E |
| EIMS0050-S10 | Waiting items in several modules | Negative | D-213 | Inactive report with a Submitted entry, a GENERATED salary record and a Submitted profile | 422 EIMS-BUS-008 with one group per module | API |
| EIMS0050-S11 | Items decided, then deactivate | Positive | D-213 | The manager decided all waiting items | 200; Inactive | API, E2E |
| EIMS0050-S12 | SMS not answering | Failure | D-213 | SMS down, inactive reports exist | 503 EIMS-SYS-003; employee still Active | API |
| EIMS0050-S13 | No inactive reports | Positive | D-213 | Manager without inactive reports and without active reports | No INT-11 call; 200; Inactive | API |
| EIMS0050-S14 | Owner with an open change request | Positive | BR-EIMS-03, BR-CMN-06, D-225 | EMP0007's change request is Rejected (or Draft) | After the deactivation the request keeps its status for history; EMP0007 cannot sign in, so cannot submit or withdraw it; a Submitted request can still be decided | API |

##### 3.2.5.6 Notes, issues & assumptions

1. Decided (D-213; OI-P02M1-03 closed): a manager is not deactivated while an inactive report has items waiting for the manager's decision (EIMS-BUS-008); residual window closed by OI-P02M1-04 (§5.2): the Administrator decides it with a justification.
2. Note: the disabling and session ending are designed in PMS-HLD-Part02-M5-SUP (UM0040, AUTH0040).

#### 3.2.6 EIMS0060 – Reset an employee's password (Module: EIMS, Approved)

##### 3.2.6.1 Purpose, trigger and conditions

The Admin issues a new temporary password for an employee; earlier passwords stop working, any lock is cleared and all sessions end (FR-EIMS-005, FR-UM-006).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Admin confirms "Reset password" on a row of SCR-EIMS-01 |
| Pre-conditions | Signed in as Admin; employee active (D-134) |
| Post-conditions | Account holds a new temporary password to be replaced at the next sign-in; lock and failed-attempt count cleared; all the user's sessions ended (UM0030); audit entry written; temporary password returned once. No EIMS business record changes |

##### 3.2.6.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (EIMS-ACC-002); no self-service reset (D-07) | – |
| Manager | None – route refused (EIMS-ACC-002) | – |
| Admin | Read-write | All active employees; the Admin's own password is reset by IT operations outside PMS (FR-UM-005) |

##### 3.2.6.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-005; FR-UM-006; FR-AUTH-005, 013, 022; NOT-EIMS-06; INT-08 |
| BRD business / validation rules | BR-EIMS-07 |
| BRD NFRs | NFR-03, NFR-05; NFR-EIMS-02; NFR-SUP-01 |
| UX | UJ-EIMS-08; SCR-EIMS-01 (Reset password dialog) |
| Decisions | D-07, D-28, D-97, D-104, D-111, D-132, D-134 |
| Related functions – depends on | EIMS0030 (temporary password), UM0030 (set temporary password, clear lock, end sessions), AUTH0040, UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0010 (row action); XF-09 (anchor §5.9); AUTH0020 (Set password at the next sign-in) |

##### 3.2.6.4 Navigation & prototype reference

**Navigation:** Menu > Employees > row action Reset password > confirmation dialog > one-time password panel

**Prototype:** `docs/01-ux/mockups/html/scr-eims-01-directory.html` · UX summary `docs/01-ux/ux-summary/scr-eims-01-directory.md`

##### 3.2.6.5 Solution approach

###### 3.2.6.5.1 Design description

The [Reset an employee's password] function lets the Admin work with one activity:

1. Reset with confirmation and one-time display

**Reset with confirmation and one-time display**

1. After confirmation the temporary password is shown once with Copy and "Temporary password issued…" (UX summary §5, NOT-EIMS-06).
2. Run via [API-EIMS-06 : POST /api/eims/v1/employees/{employeeId}/reset-password (Purpose : issue a new temporary password, clear any lock and end all sessions; return the password once)].
3. DB entities: [EMPLOYEE] (read, row lock), [AUDIT_ENTRY]; identity provider through UM0030.
4. Rules: employee active (D-134); no version, as no EIMS record changes.

###### 3.2.6.5.2 Design notes

1. **Order of the identity-provider call and the commit (D-134).** One EIMS transaction locks the employee row and checks it is active, generates the temporary password (EIMS0030), writes the USER_ACCOUNT audit entry (no value), calls UM0030 and commits only after it succeeds; the password is returned only after the commit. An identity-provider failure rolls back (EIMS-SYS-002), so nothing changes and no audit entry claims a reset. If the commit fails after UM0030, the account holds a temporary password nobody saw and there is no audit entry; the Admin resets again, which replaces it (FR-UM-006). The failed commit is in the activity log.
2. **Row lock.** Serialises a reset with a deactivation of the same employee, so a reset never re-enables or follows a disabled account.
3. **No version.** The command changes no EIMS business record (anchor §6.1 version rule applies to record changes); repeated resets simply issue a new password each time.
4. **Temporary password.** Same generator and handling as onboarding (EIMS0030, D-132): returned only in the 200 response, never stored, audited or logged.

###### 3.2.6.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor AD as Admin
  participant FE as Shell / EIMS package
  participant GW as API gateway
  participant E as EIMS service
  participant DB as eims database
  participant IDP as Identity provider (UM0030)
  AD->>FE: Confirm Reset password
  FE->>GW: POST reset-password (CSRF token)
  GW->>E: POST reset-password (access token, X-Flow-Ref)
  E->>DB: Begin, lock employee row, check active
  alt Inactive
    E->>DB: Rollback
    E-->>FE: 422 EIMS-BUS-003
  else Active
    E->>E: EIMS0030 temporary password
    E->>DB: Audit entry USER_ACCOUNT password reset (no value)
    E->>IDP: Set temporary password, clear lock, end all sessions
    alt Identity provider OK
      IDP-->>E: OK
      E->>DB: Commit
      E-->>FE: 200 temporaryPassword (once)
      FE-->>AD: One-time panel with Copy
    else Identity provider error
      IDP-->>E: Error
      E->>DB: Rollback
      E-->>FE: 503 EIMS-SYS-002 with flow reference
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | Frontend → EIMS (gateway) | API-EIMS-06 | Row lock in the local transaction |
| 2 | Sync call | EIMS → identity provider (`eims-admin` client) | UM0030 (INT-08) | Inside the local transaction, commit after success (D-134) |
| 3 | Back-channel logout | Identity provider → gateway instances | AUTH0040 | Every gateway instance drops the user's sessions |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Admin → frontend → gateway → EIMS | Confirm: POST reset-password | – |
| 2 | EIMS → database | Begin, lock row, check active | Inactive: 422 EIMS-BUS-003 |
| 3 | EIMS | EIMS0030 generates the temporary password | – |
| 4 | EIMS → database | USER_ACCOUNT audit entry (no value) | Not yet committed |
| 5 | EIMS → identity provider | Set temporary password, clear lock, end sessions | – |
| 6a | EIMS → database → frontend | OK: commit, 200 with the password | One-time panel |
| 6b | EIMS → database → frontend | Error: rollback, 503 EIMS-SYS-002 | Nothing changed |

###### 3.2.6.5.4 Frontend

Only what is not already in the UX summary:

1. The row action is shown only for active employees; the dialog's confirm is disabled while the request runs.
2. The temporary password is held only in the panel's memory and dropped when the panel closes or the page reloads (as EIMS0020).

###### 3.2.6.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-06 | Reset password | POST /api/eims/v1/employees/{employeeId}/reset-password | Issue a new temporary password, clear any lock, end all sessions; return the password once | – (no body) | 200: employeeId, temporaryPassword | Admin |

1. Transaction boundary: row lock to commit, with UM0030 inside it.
2. Idempotency: none; each call issues a new password.
3. No events.

###### 3.2.6.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R (row lock) | Employee exists and is active; serialises with deactivation |
| AUDIT_ENTRY | C | USER_ACCOUNT `password-reset`, no old or new value (FR-ADM-104) |

###### 3.2.6.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-EIMS-07, D-134 – inactive | API | EIMS-BUS-003 | 422 | Inactive employee cannot be changed |
| Neutral refused response | API | EIMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 – Admin only | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| INT-08 – reset failed | API | EIMS-SYS-002 | 503 | "Account service unavailable – try again." with the reference; no temporary password issued (BR-AUTH-06, D-225) |

###### 3.2.6.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-06: gateway Admin route; service checks the Admin role claim |
| Sensitive fields | Temporary password (secret) |
| Masking (UI / API response) | Only in the 200 response and the one-time panel |
| Encryption (in transit / at rest / field-level) | TLS at the edge; never at rest in PMS (ADR-003) |
| Logging rule | Never logged or audited as a value (FR-ADM-104, NFR-EIMS-02); Employee Id and steps only |
| Threat review – TB-1 browser → gateway | T: forged reset (account takeover attempt) – CSRF token and SameSite cookie (ADR-004). I: password in transit – TLS, no caching of API responses |
| Threat review – TB-2 gateway → EIMS | E: non-Admin resetting another user – Admin route and role check (EIMS-ACC-002). R: who reset – audit entry with the Admin user name |
| Threat review – TB-4 EIMS → identity provider | S: old password or session still usable – UM0030 replaces every earlier password and ends every session (FR-UM-006, D-97). R: identity-provider admin event (AUTH0060) |
| Threat review – TB-5 EIMS → database | R: audit entry in the same transaction; no password value stored |

###### 3.2.6.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Password reset | None (C-05); NOT-EIMS-06 is the one-time panel | `process` API-EIMS-06; steps `validated`, `employee-checked`, `password-reset`, `committed` | USER_ACCOUNT `password-reset` without values; changed_by Admin user name |
| Refused or failed | None | Steps up to the refusal; `rolled-back` after a failed identity-provider call or commit | None |

###### 3.2.6.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0060-S01 | Reset a locked, signed-in employee | Positive | FR-EIMS-005, FR-UM-006 | EMP0007 locked and signed in elsewhere | 200 with a temporary password; other session returns to sign-in; old password refused; new one signs in at once and opens Set password | E2E |
| EIMS0060-S02 | Password shown once | Positive | NFR-EIMS-02 | After S01 | Not shown again; not in audit or activity log | E2E, log review |
| EIMS0060-S03 | Inactive employee | Negative | D-134 | Inactive | Row action hidden; API 422 EIMS-BUS-003 | API, E2E |
| EIMS0060-S04 | Identity provider down | Failure | D-134 | – | 503 EIMS-SYS-002; old password still works; no audit entry | API |
| EIMS0060-S05 | Two resets in a row | Edge | FR-UM-006 | – | Only the second temporary password works | API (integration) |
| EIMS0060-S06 | Non-Admin call | Negative | BRD §4.2 | Employee session | 403 EIMS-ACC-002 | API |

##### 3.2.6.6 Notes, issues & assumptions

1. Note: replacing the credential, clearing the lock and ending sessions are designed in PMS-HLD-Part02-M5-SUP (UM0030, AUTH0040).

#### 3.2.7 EIMS0070 – View my profile and its status (Module: EIMS, Approved)

##### 3.2.7.1 Purpose, trigger and conditions

The employee sees the profile, its status banner and the read-only block set by the Admin (FR-EIMS-020).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Employee or Manager opens "My Profile" (menu, dashboard banner or to-do item); reload after any profile or change-request action |
| Pre-conditions | Signed in as Employee or Manager (every such user has an EMPLOYEE record) |
| Post-conditions | None – read only |

##### 3.2.7.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read (own) | Own record only: Employee Id from the token (`preferred_username`) |
| Manager | Read (own) | As Employee |
| Admin | None – route refused (EIMS-ACC-002); the Admin has no profile (BR-EIMS-08) | – |

##### 3.2.7.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-020, 023 to 025, 027, 028 (banners and read-only states); NOT-EIMS-01, 04, 05 (banners) |
| BRD business / validation rules | BR-EIMS-02, 03, 10; BR-CMN-01, 11 |
| BRD NFRs | NFR-01, NFR-03; NFR-EIMS-01 |
| UX | UJ-EIMS-02, 04, 05; SCR-EIMS-03 |
| Decisions | D-70, D-72, D-123, D-130, D-135 |
| Related functions – depends on | UM0060, ADM0030, ADM0040 |
| Related functions – used by | EIMS0080 to EIMS0130 (actions on the screen); EIMS0200 (dashboard banner links here) |

##### 3.2.7.4 Navigation & prototype reference

**Navigation:** Menu > My Profile (or dashboard banner / Things to do > My Profile)

**Prototype:** `docs/01-ux/mockups/html/scr-eims-03-my-profile.html` · UX summary `docs/01-ux/ux-summary/scr-eims-03-my-profile.md`

##### 3.2.7.5 Solution approach

###### 3.2.7.5.1 Design description

The [View my profile and its status] function shows the following sections:

1. Status banner and badges
2. "Set by your administrator" block
3. Profile sections – Name, Parents, Birth, Employment, Address, Contact

**Status banner and badges**

1. Banner per profile status (UX summary §2): Draft; Submitted "Waiting for <approver>"; Rejected with the approver's remarks; Approved with "Request a change", or a link to the open change request with its status badge.
2. Data fetched via [API-EIMS-07 : GET /api/eims/v1/my-profile (Purpose : the caller's own profile, Admin-set block, status, remarks, approver name and open change request)].
3. DB entities: [EMPLOYEE], [PROFILE_CHANGE_REQUEST] (open request summary).
4. Approver name: resolved at read time from the current Manager Id – the manager's name, or "the administrator" for the top-level employee (rule of EIMS0180, BR-CMN-01); after a decision, the stored deciding approver (BR-CMN-02).

**"Set by your administrator" block**

1. Employee Id, manager name, date of joining and hourly wage rate, read only (FR-EIMS-020); the employee sees the own rate (BR-EIMS-10).
2. Same API.

**Profile sections**

1. Employee-editable fields of PMS-BRD-M1-EIMS §9.1, editable in Draft and Rejected, read only in Submitted and Approved (UX summary §2).
2. Same API; edits saved by EIMS0080 and EIMS0090.
3. While a change request is open the profile shows the approved values (FR-EIMS-028); the request values are shown by EIMS0110.

###### 3.2.7.5.2 Design notes

1. **Own record only (D-135).** The owner comes from the token, never from the path, so no other employee's profile can be addressed (Part01 §9.7).
2. **One read.** One API call returns everything the screen needs, including the approver name, which is resolved inside EIMS with the EIMS0180 rule – no cross-service call.
3. **Countries (D-135).** Country fields hold ISO 3166-1 alpha-2 codes; the frontend shows the English name from the shared design system.

###### 3.2.7.5.3 Sequence & orchestration

Single-service synchronous read: frontend → gateway → EIMS → eims database → frontend, as EIMS0010 (§3.2.1.5.3) without the list parameters. No cross-service or asynchronous steps.

###### 3.2.7.5.4 Frontend

Only what is not already in the UX summary:

1. The response's `status` and `openChangeRequest` choose the banner, the badges, the editable or read-only state and the offered actions; the server checks every action again.
2. The form keeps the `version` for EIMS0080 to EIMS0100.

###### 3.2.7.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-07 | Get my profile | GET /api/eims/v1/my-profile | The caller's own profile with status, remarks, approver name, Admin-set block and open change request | – | employeeId, employee-editable fields (names, parents, birth, last employer, address, contact), managerName, dateOfJoining, hourlyWageRate, status, remarks, approverName, submittedAt, version, openChangeRequest (id, status) or empty | Employee, Manager |

Read only; safe to retry.

###### 3.2.7.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R | Own record; manager's name |
| PROFILE_CHANGE_REQUEST | R | Open request (Draft, Submitted, Rejected) of the caller, if any |

###### 3.2.7.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BRD §4.2 – Admin has no profile | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | EIMS-SYS-001 | 500 | "Profile could not be loaded" error panel with Retry and the reference |

###### 3.2.7.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-07: gateway route for Employee and Manager; owner from the token |
| Sensitive fields | Parents' names, date, place and country of birth, address, email, mobile (sensitive personal, D-71); hourly wage rate (sensitive pay) |
| Masking (UI / API response) | Own data shown unmasked |
| Encryption (in transit / at rest / field-level) | TLS at the edge; encrypted storage |
| Logging rule | Employee Id, status and result only; never field values (NFR-EIMS-01) |
| Threat review – TB-1 browser → gateway | S: stolen session – HttpOnly cookie, idle timeout (ADR-004). I: TLS |
| Threat review – TB-2 gateway → EIMS | E / I: reading another employee's profile – no id in the request, owner from the token (D-135) |
| Threat review – TB-5 EIMS → database | I: encrypted storage and backups |

###### 3.2.7.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Profile viewed | None (C-05); NOT-EIMS-01, 04, 05 are banners on this screen | `process` API-EIMS-07; step `loaded` | None |

###### 3.2.7.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0070-S01 | First visit after onboarding | Positive | FR-EIMS-020 | Draft, only Admin fields set | Admin block filled, other fields empty, Draft banner | API, E2E |
| EIMS0070-S02 | Submitted banner names the current approver | Positive | FR-EIMS-023, XF-08 | Submitted; manager changed M1 → M2 | "Waiting for M2" | API |
| EIMS0070-S03 | Top-level employee | Edge | BR-CMN-01 | No manager | Approver shown as the administrator | API |
| EIMS0070-S04 | Approved with an open change request | Positive | FR-EIMS-025, 028 | Request Draft | Approved values; link to the request instead of "Request a change" | API, E2E |
| EIMS0070-S05 | Admin calls the API | Negative | BR-EIMS-08 | Admin session | 403 EIMS-ACC-002 | API |

##### 3.2.7.6 Notes, issues & assumptions

1. None.

#### 3.2.8 EIMS0080 – Save a profile draft (Module: EIMS, Approved)

##### 3.2.8.1 Purpose, trigger and conditions

The employee saves an incomplete profile at any time while it is Draft or Rejected (FR-EIMS-021).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Save draft" on SCR-EIMS-03 |
| Pre-conditions | Own profile in Draft or Rejected; the command carries the loaded version |
| Post-conditions | Employee-editable fields saved, status unchanged, version + 1, audit entries per changed field; "Draft saved." |

##### 3.2.8.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own record from the token |
| Manager | Read-write (own) | As Employee |
| Admin | None – route refused (EIMS-ACC-002) | – |

##### 3.2.8.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-021, 024 |
| BRD business / validation rules | VR-EIMS-02 (uniqueness), 07, 09, 10 (no required check on draft); BR-EIMS-02, 04 |
| BRD NFRs | NFR-03, NFR-05; NFR-EIMS-01 |
| UX | UJ-EIMS-02, 04; SCR-EIMS-03 |
| Decisions | D-70, D-71, D-132, D-135 |
| Related functions – depends on | EIMS0070; UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0090 (submit) |

##### 3.2.8.4 Navigation & prototype reference

**Navigation:** Menu > My Profile > Save draft

**Prototype:** `docs/01-ux/mockups/html/scr-eims-03-my-profile.html` · UX summary `docs/01-ux/ux-summary/scr-eims-03-my-profile.md`

##### 3.2.8.5 Solution approach

###### 3.2.8.5.1 Design description

The [Save a profile draft] function covers one activity:

1. Save draft

**Save draft**

1. Saves every employee-editable field as entered, empty fields allowed; Admin-owned fields are not part of the request (BR-EIMS-04).
2. Saved via [API-EIMS-08 : PUT /api/eims/v1/my-profile (Purpose : save the own profile as a draft without required-field checks)].
3. DB entities: [EMPLOYEE], [AUDIT_ENTRY]
4. Checks on a draft (D-135): maximum lengths (VR-EIMS-07), valid dates, country codes from the list (VR-EIMS-09) and email uniqueness (VR-EIMS-02); required fields, email format, mobile, zip and age only on submit (EIMS0090).

###### 3.2.8.5.2 Design notes

1. **Why these checks.** The draft must fit the stored structure and keep the email unique across employees (database backstop, D-132); everything else would stop a half-finished save, which FR-EIMS-021 allows.
2. **Status and version.** Allowed only in Draft or Rejected (BR-EIMS-02); the update compares the version and status in one statement under the row lock, so a save cannot overwrite a profile that was submitted or decided in the meantime (EIMS-CON-001, EIMS-BUS-005).
3. **Rejected stays Rejected.** A draft save of a rejected profile keeps the status and the remarks until the employee resubmits (BRD §6.1).

###### 3.2.8.5.3 Sequence & orchestration

Single-service synchronous command: frontend → gateway → EIMS (validate, lock, version and status check, update, audit, commit) → frontend. No cross-service or asynchronous steps.

###### 3.2.8.5.4 Frontend

Only what is not already in the UX summary:

1. Save draft sends the whole form with the version; field errors are shown at the fields; the form reloads with the new version.

###### 3.2.8.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-08 | Save my profile draft | PUT /api/eims/v1/my-profile | Save the own profile in Draft or Rejected without required-field checks | Employee-editable fields, version | As API-EIMS-07 with the new version | Employee, Manager |

One local transaction; no events; not retried automatically.

###### 3.2.8.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R, U | Email uniqueness; update of employee-editable fields, version + 1 |
| AUDIT_ENTRY | C | One entry per changed field |

###### 3.2.8.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-EIMS-07 | UI, API | EIMS-VAL-003 | 400 | Maximum-length message |
| VR-EIMS-09 (country), valid date | UI, API | EIMS-VAL-012 | 400 | Invalid-value message |
| VR-EIMS-02 (unique) | API, DB | EIMS-VAL-005 | 400 | Duplicate-email message |
| BR-EIMS-02 – status no longer Draft or Rejected | API | EIMS-BUS-005 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| BRD §4.2 | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | EIMS-SYS-001 | 500 | "Profile could not be saved. Please try again." with the reference |

###### 3.2.8.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-08: Employee and Manager route; owner from the token; Admin-owned fields cannot be sent |
| Sensitive fields | As EIMS0070 |
| Masking (UI / API response) | Own data unmasked |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Names of changed fields only, never values |
| Threat review – TB-1 browser → gateway | T: forged save – CSRF token (ADR-004) |
| Threat review – TB-2 gateway → EIMS | E: changing another profile or Admin-owned fields – owner from the token, Admin-owned fields not in the contract. T: injected values – contract validation, parameterised queries |
| Threat review – TB-5 EIMS → database | R: audit per changed field in the same transaction |

###### 3.2.8.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Draft saved | None (C-05) | `process` API-EIMS-08; steps `validated`, `version-checked`, `saved` | One EMPLOYEE entry per changed field, old and new value; changed_by Employee Id |

###### 3.2.8.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0080-S01 | Half-empty draft | Positive | FR-EIMS-021 | Draft | 200 "Draft saved."; status Draft | API, E2E |
| EIMS0080-S02 | Email of another employee | Negative | VR-EIMS-02 | – | 400 EIMS-VAL-005 | API |
| EIMS0080-S03 | Mobile with 9 digits in a draft | Edge | D-135 | – | Saved; refused only on submit | API |
| EIMS0080-S04 | Save while Submitted | Negative | BR-EIMS-02 | Submitted in another tab | 409 EIMS-CON-001 (or 422 EIMS-BUS-005 with the current version) | API |
| EIMS0080-S05 | Rejected profile draft | Positive | FR-EIMS-024 | Rejected | Saved; still Rejected with remarks | API |

##### 3.2.8.6 Notes, issues & assumptions

1. None.

#### 3.2.9 EIMS0090 – Submit or resubmit my profile (Module: EIMS, Approved)

##### 3.2.9.1 Purpose, trigger and conditions

The employee submits the completed profile, or resubmits a rejected one, for approval (FR-EIMS-022, 024).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Submit for approval" on SCR-EIMS-03 |
| Pre-conditions | Own profile in Draft or Rejected; all required fields and validations pass (VR-EIMS-01 to 03, 07 to 10); the command carries the form and the loaded version |
| Post-conditions | Fields saved and status Submitted in one transaction; submission time set; previous decision fields cleared (no stored approver while waiting, D-123 (5)); version + 1; item appears in the approver's inbox (EIMS0200); "Profile submitted to <approver> for approval." |

##### 3.2.9.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own record from the token |
| Manager | Read-write (own) | As Employee; never approves own profile (BR-CMN-08) |
| Admin | None – route refused (EIMS-ACC-002) | – |

##### 3.2.9.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-022, 024; NOT-EIMS-02 |
| BRD business / validation rules | VR-EIMS-01, 02, 03, 07, 08, 09, 10; BR-EIMS-02; BR-CMN-01, 02, 04, 08 |
| BRD NFRs | NFR-03, NFR-05, NFR-06; NFR-EIMS-01 |
| UX | UJ-EIMS-02, 04; SCR-EIMS-03 |
| Decisions | D-70, D-71, D-123, D-135 |
| Related functions – depends on | EIMS0070; UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0140 to EIMS0160 (review and decision); EIMS0200 (inbox item and count); EIMS0100 (withdraw) |

##### 3.2.9.4 Navigation & prototype reference

**Navigation:** Menu > My Profile > Submit for approval

**Prototype:** `docs/01-ux/mockups/html/scr-eims-03-my-profile.html` · UX summary `docs/01-ux/ux-summary/scr-eims-03-my-profile.md`

##### 3.2.9.5 Solution approach

###### 3.2.9.5.1 Design description

The [Submit or resubmit my profile] function covers one activity:

1. Submit with full validation

**Submit with full validation**

1. Validates the whole form, saves it and sets the status Submitted in one step; on errors the fields are highlighted with "Please correct the highlighted fields." and nothing changes (FR-EIMS-022).
2. Saved via [API-EIMS-09 : POST /api/eims/v1/my-profile/submit (Purpose : save and submit the own profile for approval)].
3. DB entities: [EMPLOYEE], [AUDIT_ENTRY]
4. Rules: VR-EIMS-10 (required to submit), VR-EIMS-01 (age ≥ 18 on the date of joining), 02, 03, 07, 08 (6 digits for country IN, otherwise 3 to 10 letters, digits, spaces or hyphens), 09; status Draft or Rejected (BR-EIMS-02, BR-CMN-04).

###### 3.2.9.5.2 Design notes

1. **Save and submit in one command (D-135).** The submit carries the form, so what is validated is exactly what is submitted; no separate save is needed.
2. **Waiting item without approver.** On submit, the decision fields of an earlier rejection (approver, decision time, remarks) are cleared on the record and remain in the audit history; the approver is resolved from the current Manager Id whenever the item is listed or decided (D-123 (5), XF-08).
3. **Approver name in the message.** Resolved inside EIMS with the EIMS0180 rule and returned with the response.
4. **Concurrency.** Version and status checked under the row lock (EIMS-CON-001, EIMS-BUS-005).

###### 3.2.9.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / EIMS package
  participant GW as API gateway
  participant E as EIMS service
  participant DB as eims database
  U->>FE: Submit for approval
  FE->>GW: POST my-profile/submit (form, version, CSRF token)
  GW->>E: POST my-profile/submit (access token, X-Flow-Ref)
  E->>E: Validate all fields (VR-EIMS-01 to 03, 07 to 10)
  alt Field errors
    E-->>FE: 400 with one EIMS-VAL code per field
    FE-->>U: Highlighted fields, Please correct the highlighted fields
  else Valid
    E->>DB: Begin, lock own row, check version and status, check email unique
    alt Version or status changed
      E->>DB: Rollback
      E-->>FE: 409 EIMS-CON-001 or 422 EIMS-BUS-005
    else OK
      E->>DB: Update fields, status Submitted, submitted time, clear decision fields, audit
      E->>DB: Commit
      E->>E: Resolve approver name (EIMS0180 rule)
      E-->>FE: 200 profile, approverName, new version
      FE-->>U: Profile submitted to approver for approval
    end
  end
```

Single-service synchronous command: no cross-service or asynchronous steps.

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → EIMS | Submit with the form and the version | – |
| 2 | EIMS | Validate all fields | Errors: 400, fields highlighted, nothing changed |
| 3 | EIMS → database | Begin, lock own row, check version, status and email uniqueness | Changed: 409 EIMS-CON-001 or 422 EIMS-BUS-005 |
| 4 | EIMS → database | Update fields, status Submitted, submitted time, clear decision fields, audit; commit | – |
| 5 | EIMS → frontend | 200 with the approver name and new version | "Profile submitted to <approver> for approval." |

###### 3.2.9.5.4 Frontend

Only what is not already in the UX summary:

1. Required and format checks also run in the browser for quick feedback; the server's answer is authoritative.
2. Submit is disabled while the request runs; after success the screen reloads read only with the Submitted banner.

###### 3.2.9.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-09 | Submit my profile | POST /api/eims/v1/my-profile/submit | Save and submit the own profile (Draft or Rejected) for approval | Employee-editable fields, version | As API-EIMS-07 with status SUBMITTED, approverName, new version | Employee, Manager |

One local transaction; no events; not retried automatically.

###### 3.2.9.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R, U | Email uniqueness; fields, status SUBMITTED, submitted time, decision fields cleared, version + 1 |
| AUDIT_ENTRY | C | Changed fields; `status` old → SUBMITTED |

###### 3.2.9.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-EIMS-10 | UI, API | EIMS-VAL-002 | 400 | Required-field message; toast "Please correct the highlighted fields." |
| VR-EIMS-07 | UI, API | EIMS-VAL-003 | 400 | Maximum-length message |
| VR-EIMS-02 | UI, API, DB | EIMS-VAL-004, EIMS-VAL-005 | 400 | Invalid / duplicate email message |
| VR-EIMS-01 | UI, API | EIMS-VAL-011 | 400 | Under-18 message |
| VR-EIMS-09, valid date | UI, API | EIMS-VAL-012 | 400 | Invalid-value message |
| VR-EIMS-03 | UI, API | EIMS-VAL-013 | 400 | Mobile-number message |
| VR-EIMS-08 | UI, API | EIMS-VAL-014 | 400 | Zip / PIN message |
| BR-EIMS-02, BR-CMN-04 | API | EIMS-BUS-005 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| BRD §4.2 | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | EIMS-SYS-001 | 500 | "Profile could not be saved. Please try again." with the reference |

###### 3.2.9.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-09: Employee and Manager route; owner from the token |
| Sensitive fields | As EIMS0070 |
| Masking (UI / API response) | Own data unmasked |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Field names in validation results, never values |
| Threat review – TB-1 browser → gateway | T: forged submit – CSRF token |
| Threat review – TB-2 gateway → EIMS | E: submitting for someone else or choosing the approver – owner from the token, approver never taken from the request (BR-CMN-01, 08). T: lost update – version check |
| Threat review – TB-5 EIMS → database | R: audit of fields and status in the same transaction |

###### 3.2.9.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Profile submitted | None (C-05); NOT-EIMS-02 is the approver's inbox item (EIMS0200) | `process` API-EIMS-09; steps `validated`, `version-checked`, `saved`, `submitted` | Changed fields; `status` old → SUBMITTED; changed_by Employee Id |

###### 3.2.9.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0090-S01 | Complete profile submitted | Positive | FR-EIMS-022 | Draft, all fields valid | 200 Submitted; message names the manager; item in the manager's inbox | API, E2E |
| EIMS0090-S02 | Mobile missing | Negative | FR-EIMS-022, VR-EIMS-10 | – | 400 EIMS-VAL-002 at mobile; status Draft | API, E2E |
| EIMS0090-S03 | Under 18 on the date of joining | Negative | VR-EIMS-01 | – | 400 EIMS-VAL-011 | API |
| EIMS0090-S04 | Zip for India and abroad | Positive / negative | VR-EIMS-08 | – | IN with 5 digits refused (EIMS-VAL-014); DE with "10115" accepted | API |
| EIMS0090-S05 | Resubmit a rejected profile | Positive | FR-EIMS-024, BR-CMN-04 | Rejected with remarks | 200 Submitted; decision fields cleared on the record, kept in the audit | API |
| EIMS0090-S06 | Top-level employee submits | Edge | BR-CMN-01 | No manager | Message names the administrator; item in the Admin's inbox | API |

##### 3.2.9.6 Notes, issues & assumptions

1. Note: attendance and leave stay blocked until the profile is Approved (BR-CMN-09); AMS and LMS read the profile status through EIMS0170.

#### 3.2.10 EIMS0100 – Withdraw my submitted profile (Module: EIMS, Approved)

##### 3.2.10.1 Purpose, trigger and conditions

The employee takes a submitted profile back to Draft before a decision (FR-EIMS-023, D-70).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Withdraw" on SCR-EIMS-03 while the profile is Submitted |
| Pre-conditions | Own profile Submitted and not yet decided; the command carries the loaded version |
| Post-conditions | Status Draft, version + 1; item leaves the approver's inbox (EIMS0200); "Profile withdrawn. You can edit it again." |

##### 3.2.10.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own record from the token |
| Manager | Read-write (own) | As Employee |
| Admin | None – route refused (EIMS-ACC-002) | – |

##### 3.2.10.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-023; NOT-EIMS-03 |
| BRD business / validation rules | BR-EIMS-02 |
| BRD NFRs | NFR-05, NFR-06 |
| UX | UJ-EIMS-02; SCR-EIMS-03 |
| Decisions | D-70, D-135 |
| Related functions – depends on | EIMS0070; UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0140 (withdrawn banner, FR-EIMS-035), EIMS0200 (inbox) |

##### 3.2.10.4 Navigation & prototype reference

**Navigation:** Menu > My Profile > Withdraw

**Prototype:** `docs/01-ux/mockups/html/scr-eims-03-my-profile.html` · UX summary `docs/01-ux/ux-summary/scr-eims-03-my-profile.md`

##### 3.2.10.5 Solution approach

###### 3.2.10.5.1 Design description

The [Withdraw my submitted profile] function covers one activity:

1. Withdraw before a decision

**Withdraw before a decision**

1. Returns the profile to Draft with its values unchanged.
2. Saved via [API-EIMS-10 : POST /api/eims/v1/my-profile/withdraw (Purpose : take the own submitted profile back to Draft before a decision)].
3. DB entities: [EMPLOYEE], [AUDIT_ENTRY]
4. Rule: only Submitted (BR-EIMS-02).

###### 3.2.10.5.2 Design notes

1. **Race with the approver.** Withdraw and decision both lock the row and check the version and status; whichever commits first wins, the other gets EIMS-CON-001 or EIMS-BUS-005 (FR-EIMS-035 on the approver's side).

###### 3.2.10.5.3 Sequence & orchestration

Single-service synchronous command, as EIMS0090 without the field validation. No cross-service or asynchronous steps.

###### 3.2.10.5.4 Frontend

Only what is not already in the UX summary:

1. After success the screen reloads editable with the Draft banner; on 409 / 422 it reloads and shows the decision.

###### 3.2.10.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-10 | Withdraw my profile | POST /api/eims/v1/my-profile/withdraw | Take the own submitted profile back to Draft before a decision | version | As API-EIMS-07 with status DRAFT, new version | Employee, Manager |

One local transaction; no events.

###### 3.2.10.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R, U | Status SUBMITTED → DRAFT, version + 1 |
| AUDIT_ENTRY | C | `status` SUBMITTED → DRAFT |

###### 3.2.10.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-EIMS-02 – already decided | API | EIMS-BUS-005 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| BRD §4.2 | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | EIMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.10.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-10: Employee and Manager route; owner from the token |
| Sensitive fields | None changed |
| Masking (UI / API response) | Own data unmasked |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Employee Id, status and result only |
| Threat review – TB-1 browser → gateway | T: forged withdraw – CSRF token |
| Threat review – TB-2 gateway → EIMS | E: withdrawing another employee's profile – owner from the token. T: withdrawing after a decision – status and version check |
| Threat review – TB-5 EIMS → database | R: status audit in the same transaction |

###### 3.2.10.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Profile withdrawn | None (C-05); NOT-EIMS-03 is the item leaving the inbox | `process` API-EIMS-10; steps `version-checked`, `withdrawn` | `status` SUBMITTED → DRAFT; changed_by Employee Id |

###### 3.2.10.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0100-S01 | Withdraw before a decision | Positive | FR-EIMS-023 | Submitted | 200 Draft; item gone from the approver's inbox | API, E2E |
| EIMS0100-S02 | Approver decides first | Concurrency | FR-EIMS-023, 035 | Manager approves at the same time | Withdraw → 409 EIMS-CON-001 or 422 EIMS-BUS-005; profile Approved | API |
| EIMS0100-S03 | Withdraw a Draft | Negative | BR-EIMS-02 | Draft | 422 EIMS-BUS-005 | API |

##### 3.2.10.6 Notes, issues & assumptions

1. None.

#### 3.2.11 EIMS0110 – Start and save a profile change request (Module: EIMS, Approved)

##### 3.2.11.1 Purpose, trigger and conditions

The employee starts a change to the approved profile, pre-filled with the approved values, and saves it as a draft (FR-EIMS-025, 026).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Request a change" on SCR-EIMS-03 (start); "Save draft" in the request (save); opening My Profile with an open request (read) |
| Pre-conditions | Own profile Approved; start: no open request (Draft, Submitted, Rejected) for the employee (BR-EIMS-03); save: open request in Draft or Rejected, with the loaded version |
| Post-conditions | Start: request Draft with the full set of employee-editable fields copied from the approved profile, version 1. Save: requested values saved, status unchanged, version + 1. The approved profile and its status stay as they are (FR-EIMS-028) |

##### 3.2.11.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own open request; owner from the token |
| Manager | Read-write (own) | As Employee |
| Admin | None – route refused (EIMS-ACC-002) | – |

##### 3.2.11.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-025, 026, 027 (status shown), 028 |
| BRD business / validation rules | BR-EIMS-03, 04; VR-EIMS-02 (uniqueness), 07, 09; BR-CMN-11 |
| BRD NFRs | NFR-03, NFR-05; NFR-EIMS-01 |
| UX | UJ-EIMS-05; SCR-EIMS-03 (change request) |
| Decisions | D-70, D-72, D-135, D-136 |
| Related functions – depends on | EIMS0070; UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0120, EIMS0130; EIMS0140 (review shows the same changed fields) |

##### 3.2.11.4 Navigation & prototype reference

**Navigation:** Menu > My Profile > Request a change (or the link to the open request)

**Prototype:** `docs/01-ux/mockups/html/scr-eims-03-my-profile.html` · UX summary `docs/01-ux/ux-summary/scr-eims-03-my-profile.md` (profile change request)

##### 3.2.11.5 Solution approach

###### 3.2.11.5.1 Design description

The [Start and save a profile change request] function lets the employee work with the following activities:

1. Read the open request
2. Start a request
3. Save a draft

**Read the open request**

1. Shows the requested values with "Changed" badges, the request status and, for a rejected request, the remarks (UX summary §2).
2. Data fetched via [API-EIMS-11 : GET /api/eims/v1/my-profile/change-request (Purpose : the caller's open change request with requested values and changed fields)].
3. DB entities: [PROFILE_CHANGE_REQUEST], [EMPLOYEE] (approved values for the comparison).
4. `changedFields` is computed by the service (D-136).

**Start a request**

1. Creates the request in Draft, filled with the approved values (FR-EIMS-025).
2. Saved via [API-EIMS-12 : POST /api/eims/v1/my-profile/change-request (Purpose : start a change request on the own approved profile)].
3. DB entities: [EMPLOYEE] (row lock), [PROFILE_CHANGE_REQUEST], [AUDIT_ENTRY]
4. Rules: profile Approved; no open request (BR-EIMS-03).

**Save a draft**

1. Saves the requested values without required-field checks; checks as a profile draft (D-135): lengths, valid dates, country codes, email uniqueness.
2. Saved via [API-EIMS-13 : PUT /api/eims/v1/my-profile/change-request (Purpose : save the open change request as a draft)].
3. DB entities: [PROFILE_CHANGE_REQUEST], [AUDIT_ENTRY]
4. Allowed in Draft and Rejected; a Rejected request stays Rejected with its remarks until resubmitted.

###### 3.2.11.5.2 Design notes

1. **Owner resources without an id (D-136).** The employee has at most one open request, so the owner's APIs address "the open request" of the caller; the approver opens a request by its id (EIMS0140). Withdrawn and approved requests are kept for history (BRD §6.3) but are not addressed by these APIs.
2. **One open request (BR-EIMS-03).** Start locks the employee's own EMPLOYEE row, checks that no open request exists and inserts the new one in the same transaction, so two tabs cannot open two requests; a database rule allowing one open request per employee is the backstop (PMS-HLD-Part03-M1-EIMS-Datamodel, planned).
3. **Full set of values (D-136).** The request holds every employee-editable field as requested, pre-filled at start; Admin-owned fields are never part of it (BR-EIMS-04). The previous values are copied at approval (EIMS0150).
4. **Changed fields (D-136).** The service compares each requested value with the approved value on EMPLOYEE – text trimmed and compared exactly, email case-insensitively, dates and country codes by value – and returns `changedFields` with every response; owner and approver see the same list.
5. **The base cannot move.** While a request is open the approved profile's employee-editable fields change only through this request (the profile is Approved, so EIMS0080 and EIMS0090 do not apply; Admin-owned fields are outside the request), so the comparison base stays the approved profile of the time.

###### 3.2.11.5.3 Sequence & orchestration

Single-service synchronous calls: frontend → gateway → EIMS → eims database → frontend, as EIMS0090 (§3.2.9.5.3); start adds the lock on the own EMPLOYEE row and the open-request check. No cross-service or asynchronous steps.

###### 3.2.11.5.4 Frontend

Only what is not already in the UX summary:

1. "Request a change" calls API-EIMS-12 and opens the request form from its response; when an open request exists, GET /my-profile already returns it and the link replaces the button (FR-EIMS-025).
2. "Changed" badges come from `changedFields` of each response; while typing, the frontend may mark a field locally, and the next response is authoritative.

###### 3.2.11.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-11 | Get my change request | GET /api/eims/v1/my-profile/change-request | The caller's open change request | – | id, status, requested employee-editable fields, changedFields, remarks, approverName, submittedAt, version; 404 EIMS-ACC-001 when none is open | Employee, Manager |
| API-EIMS-12 | Start my change request | POST /api/eims/v1/my-profile/change-request | Start a change request on the own approved profile | – | 201: as API-EIMS-11, status DRAFT, changedFields empty, version 1 | Employee, Manager |
| API-EIMS-13 | Save my change request | PUT /api/eims/v1/my-profile/change-request | Save the open request (Draft or Rejected) as a draft | Requested employee-editable fields, version | As API-EIMS-11 with the new version | Employee, Manager |

One local transaction per command; no events; not retried automatically.

###### 3.2.11.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R (row lock at start) | Approved values for pre-fill and comparison; serialises starts |
| PROFILE_CHANGE_REQUEST | C, R, U | New Draft request; requested values; version |
| AUDIT_ENTRY | C | PROFILE_CHANGE_REQUEST `created` with the initial values; one entry per changed requested value on save |

###### 3.2.11.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-EIMS-03 – open request exists | API, DB | EIMS-BUS-007 | 422 | An open change request already exists (link to it) |
| FR-EIMS-025 – profile not Approved; request not Draft or Rejected | API | EIMS-BUS-005 | 422 | Action not possible in the current status; refresh |
| VR-EIMS-07 | UI, API | EIMS-VAL-003 | 400 | Maximum-length message |
| VR-EIMS-09, valid date | UI, API | EIMS-VAL-012 | 400 | Invalid-value message |
| VR-EIMS-02 (unique) | API | EIMS-VAL-005 | 400 | Duplicate-email message |
| No open request | API | EIMS-ACC-001 | 404 | Neutral response; the screen shows "Request a change" |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| BRD §4.2 | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |

###### 3.2.11.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-11 to 13: Employee and Manager route; owner from the token |
| Sensitive fields | Requested values classified as the EMPLOYEE field they belong to (Part03 anchor §6) |
| Masking (UI / API response) | Own data unmasked |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Request id, status, names of changed fields only; never values |
| Threat review – TB-1 browser → gateway | T: forged start or save – CSRF token |
| Threat review – TB-2 gateway → EIMS | E: acting on another employee's request or on Admin-owned fields – owner from the token; Admin-owned fields not in the contract. T: lost update – version check |
| Threat review – TB-5 EIMS → database | R: audit in the same transaction |

###### 3.2.11.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Request started | None (C-05) | `process` API-EIMS-12; steps `validated`, `open-request-checked`, `request-created` | PROFILE_CHANGE_REQUEST `created` with initial values |
| Request draft saved | None | `process` API-EIMS-13; steps `validated`, `version-checked`, `saved` | One entry per changed requested value |
| Request read | None | `process` API-EIMS-11; step `loaded` | None |

###### 3.2.11.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0110-S01 | Start a request | Positive | FR-EIMS-025 | Approved, no open request | 201 Draft, values = approved values, changedFields empty | API, E2E |
| EIMS0110-S02 | Start a second request | Negative | BR-EIMS-03 | Open request in Draft | 422 EIMS-BUS-007 | API |
| EIMS0110-S03 | Start in two tabs at once | Concurrency | BR-EIMS-03 | – | One 201, one 422 EIMS-BUS-007 | API |
| EIMS0110-S04 | Start on a Draft profile | Negative | FR-EIMS-025 | Profile Draft | 422 EIMS-BUS-005 | API |
| EIMS0110-S05 | Save a changed address | Positive | FR-EIMS-026 | Request Draft | 200; changedFields lists the address fields; profile still shows the old address | API |
| EIMS0110-S06 | Value changed back | Edge | D-136 | Mobile changed, then restored | changedFields no longer lists mobile | API |

##### 3.2.11.6 Notes, issues & assumptions

1. None.

#### 3.2.12 EIMS0120 – Submit or resubmit a profile change request (Module: EIMS, Approved)

##### 3.2.12.1 Purpose, trigger and conditions

The employee submits the change request, or resubmits a rejected one, for approval (FR-EIMS-026, 027).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Submit change request" in the request on SCR-EIMS-03 |
| Pre-conditions | Own open request in Draft or Rejected; at least one value differs from the approved profile (D-72); all validations pass on the requested values; the command carries the form and the loaded version |
| Post-conditions | Requested values saved and status Submitted in one transaction; submission time set; earlier decision fields cleared (D-123 (5)); version + 1; item in the approver's inbox (EIMS0200); "Change request submitted to <approver> for approval." The approved profile is unchanged |

##### 3.2.12.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own open request |
| Manager | Read-write (own) | As Employee; never approves own request (BR-CMN-08) |
| Admin | None – route refused (EIMS-ACC-002) | – |

##### 3.2.12.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-026, 027; NOT-EIMS-02 |
| BRD business / validation rules | VR-EIMS-01 to 03, 07 to 10; BR-EIMS-03; BR-CMN-01, 04, 08 |
| BRD NFRs | NFR-03, NFR-05, NFR-06; NFR-EIMS-01 |
| UX | UJ-EIMS-04, 05; SCR-EIMS-03 |
| Decisions | D-70, D-72, D-123, D-135, D-136 |
| Related functions – depends on | EIMS0110; UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0140 to EIMS0160; EIMS0200; EIMS0130 |

##### 3.2.12.4 Navigation & prototype reference

**Navigation:** Menu > My Profile > change request > Submit change request

**Prototype:** `docs/01-ux/mockups/html/scr-eims-03-my-profile.html` · UX summary `docs/01-ux/ux-summary/scr-eims-03-my-profile.md`

##### 3.2.12.5 Solution approach

###### 3.2.12.5.1 Design description

The [Submit or resubmit a profile change request] function covers one activity:

1. Submit with full validation and change check

**Submit with full validation and change check**

1. Validates the requested values like a profile submit (EIMS0090), computes the changed fields and refuses "No changes to submit." when none differs (FR-EIMS-026, D-72).
2. Saved via [API-EIMS-14 : POST /api/eims/v1/my-profile/change-request/submit (Purpose : save and submit the open change request for approval)].
3. DB entities: [PROFILE_CHANGE_REQUEST], [EMPLOYEE] (approved values), [AUDIT_ENTRY]
4. Rules: VR-EIMS-01 to 03, 07 to 10 on the requested values; at least one changed value; status Draft or Rejected.

###### 3.2.12.5.2 Design notes

1. **Same pattern as the profile submit (D-135).** The command carries the form; save and submit in one transaction; version and status checked under the row lock; decision fields of an earlier rejection cleared; approver name resolved with the EIMS0180 rule and returned.
2. **Email uniqueness.** Checked against all other employees at submit; checked again at approval, when the value is applied to EMPLOYEE (EIMS0150).

###### 3.2.12.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / EIMS package
  participant GW as API gateway
  participant E as EIMS service
  participant DB as eims database
  U->>FE: Submit change request
  FE->>GW: POST my-profile/change-request/submit (form, version, CSRF token)
  GW->>E: POST submit (access token, X-Flow-Ref)
  E->>E: Validate requested values (VR-EIMS-01 to 03, 07 to 10)
  alt Field errors
    E-->>FE: 400 with one EIMS-VAL code per field
  else Valid
    E->>DB: Begin, lock open request, check version and status
    E->>DB: Read approved values, compute changed fields, check email unique
    alt No changed value
      E->>DB: Rollback
      E-->>FE: 422 EIMS-BUS-006 No changes to submit
    else Version or status changed
      E->>DB: Rollback
      E-->>FE: 409 EIMS-CON-001 or 422 EIMS-BUS-005
    else OK
      E->>DB: Save values, status Submitted, submitted time, clear decision fields, audit, commit
      E-->>FE: 200 request, changedFields, approverName, new version
      FE-->>U: Change request submitted to approver
    end
  end
```

Single-service synchronous command: no cross-service or asynchronous steps.

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend → gateway → EIMS | Submit with the form and the version | – |
| 2 | EIMS | Validate the requested values | Errors: 400 |
| 3 | EIMS → database | Lock the open request, check version and status | Changed: 409 or 422 EIMS-BUS-005 |
| 4 | EIMS → database | Compare with the approved values; email uniqueness | No change: 422 EIMS-BUS-006 |
| 5 | EIMS → database | Save, status Submitted, clear decision fields, audit, commit | – |
| 6 | EIMS → frontend | 200 with changed fields and approver name | "Change request submitted to <approver> for approval." |

###### 3.2.12.5.4 Frontend

Only what is not already in the UX summary:

1. EIMS-BUS-006 shows "No changes to submit." and keeps the request in Draft (FR-EIMS-026); after success the request is read only with the Submitted banner and the profile header shows both badges.

###### 3.2.12.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-14 | Submit my change request | POST /api/eims/v1/my-profile/change-request/submit | Save and submit the open change request (Draft or Rejected) | Requested employee-editable fields, version | As API-EIMS-11 with status SUBMITTED, approverName, new version | Employee, Manager |

One local transaction; no events; not retried automatically.

###### 3.2.12.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| PROFILE_CHANGE_REQUEST | R, U | Requested values, status SUBMITTED, submitted time, decision fields cleared, version + 1 |
| EMPLOYEE | R | Approved values for the change check; email uniqueness |
| AUDIT_ENTRY | C | Changed requested values; `status` old → SUBMITTED |

###### 3.2.12.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-EIMS-10, 07, 02, 01, 09, 03, 08 | UI, API | EIMS-VAL-002 to 005, 011 to 014 | 400 | As EIMS0090 |
| D-72 – no changed value | API | EIMS-BUS-006 | 422 | "No changes to submit." |
| BR-EIMS-03 – status | API | EIMS-BUS-005 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| No open request | API | EIMS-ACC-001 | 404 | Neutral response |
| BRD §4.2 | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |

###### 3.2.12.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-14: Employee and Manager route; owner from the token; approver never taken from the request |
| Sensitive fields | As EIMS0110 |
| Masking (UI / API response) | Own data unmasked |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Request id, status, names of changed fields only |
| Threat review – TB-1 browser → gateway | T: forged submit – CSRF token |
| Threat review – TB-2 gateway → EIMS | E: submitting for someone else or choosing the approver – owner from the token, approver resolved by EIMS (BR-CMN-01, 08). T: lost update – version check |
| Threat review – TB-5 EIMS → database | R: audit in the same transaction |

###### 3.2.12.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Request submitted | None (C-05); NOT-EIMS-02 is the inbox item (EIMS0200) | `process` API-EIMS-14; steps `validated`, `version-checked`, `changes-computed`, `saved`, `submitted` | Changed requested values; `status` old → SUBMITTED; changed_by Employee Id |

###### 3.2.12.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0120-S01 | Submit a changed mobile number | Positive | FR-EIMS-026 | Request Draft | 200 Submitted; changedFields [mobile]; profile still Approved with the old number | API, E2E |
| EIMS0120-S02 | Nothing changed | Negative | FR-EIMS-026, D-72 | Values equal to the approved profile | 422 EIMS-BUS-006 "No changes to submit."; stays Draft | API, E2E |
| EIMS0120-S03 | Only spaces added | Edge | D-136 | Trailing space on the city | Treated as unchanged → EIMS-BUS-006 | Unit, API |
| EIMS0120-S04 | Resubmit a rejected request | Positive | FR-EIMS-027, BR-CMN-04 | Rejected with remarks | 200 Submitted; decision fields cleared on the record, kept in the audit | API |
| EIMS0120-S05 | Invalid zip | Negative | VR-EIMS-08 | Country IN, 5 digits | 400 EIMS-VAL-014 | API |

##### 3.2.12.6 Notes, issues & assumptions

1. None.

#### 3.2.13 EIMS0130 – Withdraw a profile change request (Module: EIMS, Approved)

##### 3.2.13.1 Purpose, trigger and conditions

The employee abandons the open change request; it is closed as Withdrawn and kept for history (FR-EIMS-027, D-72).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Withdraw request" on SCR-EIMS-03 |
| Pre-conditions | Own open request in Draft, Submitted (before a decision) or Rejected; the command carries the loaded version |
| Post-conditions | Request Withdrawn (closed), version + 1; a Submitted request leaves the approver's inbox; a new request can be started; the approved profile is unchanged; "Change request withdrawn." |

##### 3.2.13.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (own) | Own open request |
| Manager | Read-write (own) | As Employee |
| Admin | None – route refused (EIMS-ACC-002) | – |

##### 3.2.13.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-027; NOT-EIMS-03 |
| BRD business / validation rules | BR-EIMS-03 |
| BRD NFRs | NFR-05, NFR-06 |
| UX | UJ-EIMS-05; SCR-EIMS-03 |
| Decisions | D-70, D-72, D-136 |
| Related functions – depends on | EIMS0110; UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | EIMS0140 (withdrawn banner, FR-EIMS-035); EIMS0200 |

##### 3.2.13.4 Navigation & prototype reference

**Navigation:** Menu > My Profile > change request > Withdraw request

**Prototype:** `docs/01-ux/mockups/html/scr-eims-03-my-profile.html` · UX summary `docs/01-ux/ux-summary/scr-eims-03-my-profile.md`

##### 3.2.13.5 Solution approach

###### 3.2.13.5.1 Design description

The [Withdraw a profile change request] function covers one activity:

1. Withdraw the open request

**Withdraw the open request**

1. Closes the request as Withdrawn with its values kept.
2. Saved via [API-EIMS-15 : POST /api/eims/v1/my-profile/change-request/withdraw (Purpose : withdraw the open change request)].
3. DB entities: [PROFILE_CHANGE_REQUEST], [AUDIT_ENTRY]
4. Rule: status Draft, Submitted or Rejected (BR-EIMS-03).

###### 3.2.13.5.2 Design notes

1. **Race with the approver.** As EIMS0100: the withdraw and the decision both lock the request and check version and status; the first commit wins (FR-EIMS-035).

###### 3.2.13.5.3 Sequence & orchestration

Single-service synchronous command, as EIMS0100. No cross-service or asynchronous steps.

###### 3.2.13.5.4 Frontend

Only what is not already in the UX summary:

1. After success the profile shows "Request a change" again; on 409 / 422 it reloads and shows the decision.

###### 3.2.13.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-15 | Withdraw my change request | POST /api/eims/v1/my-profile/change-request/withdraw | Withdraw the open change request (Draft, Submitted before a decision, Rejected) | version | id, status WITHDRAWN, version | Employee, Manager |

One local transaction; no events.

###### 3.2.13.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| PROFILE_CHANGE_REQUEST | R, U | Status → WITHDRAWN, version + 1 |
| AUDIT_ENTRY | C | `status` old → WITHDRAWN |

###### 3.2.13.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-EIMS-03 – already decided | API | EIMS-BUS-005 | 422 | Action not possible in the current status; refresh |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| No open request | API | EIMS-ACC-001 | 404 | Neutral response |
| BRD §4.2 | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |

###### 3.2.13.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-15: Employee and Manager route; owner from the token |
| Sensitive fields | None changed |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Request id, status and result only |
| Threat review – TB-1 browser → gateway | T: forged withdraw – CSRF token |
| Threat review – TB-2 gateway → EIMS | E: withdrawing another employee's request – owner from the token. T: withdrawing after a decision – status and version check |
| Threat review – TB-5 EIMS → database | R: status audit in the same transaction |

###### 3.2.13.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Request withdrawn | None (C-05); NOT-EIMS-03 is the item leaving the inbox | `process` API-EIMS-15; steps `version-checked`, `withdrawn` | `status` old → WITHDRAWN; changed_by Employee Id |

###### 3.2.13.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0130-S01 | Withdraw a rejected request | Positive | FR-EIMS-027 | Request Rejected | 200 Withdrawn; "Request a change" offered again | API, E2E |
| EIMS0130-S02 | Withdraw a submitted request | Positive | FR-EIMS-027 | Submitted, undecided | 200 Withdrawn; item gone from the inbox | API |
| EIMS0130-S03 | Approver decides first | Concurrency | FR-EIMS-035 | Approval at the same time | Withdraw → 409 or 422; request Approved, values applied | API |

##### 3.2.13.6 Notes, issues & assumptions

1. None.

#### 3.2.14 EIMS0140 – Open a profile or change request for review, or read only from the directory (Module: EIMS, Approved)

##### 3.2.14.1 Purpose, trigger and conditions

The approver opens a submitted profile or change request to decide it; a manager opens a direct report's profile read only from My Team (FR-EIMS-030 to 032, 034, 035).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Open" on a profile item in SCR-SH-04; "View" in SCR-EIMS-01 (manager); an old link to an item |
| Pre-conditions | Signed in as Manager (owner is a direct report) or Admin (owner is the top-level employee) |
| Post-conditions | None – read only |

##### 3.2.14.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (EIMS-ACC-002) | – |
| Manager | Read; Approve through EIMS0150 / EIMS0160 | Direct reports only (current Manager Id = own Employee Id); never own profile or request (BR-CMN-08) |
| Admin | Read; Approve through EIMS0150 / EIMS0160 | Top-level employee only (BRD §4.2, D-137); any other employee → neutral 404 |

##### 3.2.14.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-030, 031, 032, 034, 035 |
| BRD business / validation rules | BR-CMN-01, 08; BR-EIMS-10 |
| BRD NFRs | NFR-01, NFR-03; NFR-EIMS-01 |
| UX | UJ-EIMS-03, 09; SCR-EIMS-04; SCR-SH-04 (Open) |
| Decisions | D-58, D-63, D-70, D-99, D-104, D-123, D-136, D-137 |
| Related functions – depends on | EIMS0090, EIMS0120 (submitted items); UM0060, UM0070, ADM0030, ADM0040 |
| Related functions – used by | EIMS0150, EIMS0160; SH0030 (Open) |

##### 3.2.14.4 Navigation & prototype reference

**Navigation:** Approvals > Profiles > Open > Profile review · My Team > View > Profile review (read only)

**Prototype:** `docs/01-ux/mockups/html/scr-eims-04-profile-review.html` · UX summary `docs/01-ux/ux-summary/scr-eims-04-profile-review.md`

##### 3.2.14.5 Solution approach

###### 3.2.14.5.1 Design description

The [Open a profile or change request for review] function shows the following cases:

1. New profile for review
2. Change request for review
3. Read-only view from My Team
4. Already decided or withdrawn

**New profile for review**

1. Header (name, Employee Id, date of joining, submission date, status) and one "Submitted" column (FR-EIMS-030, 031).
2. Data fetched via [API-EIMS-16 : GET /api/eims/v1/employees/{employeeId}/profile-review (Purpose : a profile for review or read-only view, within the approver's scope)].
3. DB entity: [EMPLOYEE]
4. `canDecide` is true only when the profile is Submitted and the caller is its approver now.

**Change request for review**

1. "Approved profile" and "Requested change" columns; changed rows with the "Changed" badge and the old value struck through (FR-EIMS-032).
2. Data fetched via [API-EIMS-17 : GET /api/eims/v1/profile-change-requests/{id} (Purpose : a change request with approved and requested values and changed fields, within the approver's scope)].
3. DB entities: [PROFILE_CHANGE_REQUEST], [EMPLOYEE]
4. `changedFields` as computed for the owner (D-136); for an approved request the previous values kept on it are shown instead of the current profile.

**Read-only view from My Team**

1. One "Value" column with the profile as it stands, no actions (FR-EIMS-034).
2. API-EIMS-16; the frontend opens it read only from SCR-EIMS-01.
3. The hourly wage rate is not returned to a manager (BR-EIMS-10).

**Already decided or withdrawn**

1. Actions hidden; banner "Already approved / rejected by <name> on <date>" or "Withdrawn by the employee" (FR-EIMS-035).
2. Both read APIs return the status and, for a decided item, the deciding approver's name and decision time; a profile that went back to Draft, or a Withdrawn request, gives the withdrawn banner.

###### 3.2.14.5.2 Design notes

1. **Approver scope in the query (D-137).** The owner's current Manager Id must equal the caller's Employee Id; for the Admin, the owner must be the top-level employee. Anything else – unknown id, another team, own record – returns the same neutral 404 (EIMS-ACC-001, D-99), so a link to someone else's item reveals nothing.
2. **Approver resolved now.** No approver is stored on a waiting item (D-123 (5)); after a manager change the new manager can open the item and the old one gets 404 (XF-08).
3. **Inactive owner.** An item of an employee deactivated while it was waiting can still be opened and decided by the approver (BR-CMN-06, D-104).

###### 3.2.14.5.3 Sequence & orchestration

Single-service synchronous read, as EIMS0010 (§3.2.1.5.3) with the approver scope in the query. No cross-service or asynchronous steps.

###### 3.2.14.5.4 Frontend

Only what is not already in the UX summary:

1. The entry point chooses the mode: from SCR-SH-04 the review mode, from SCR-EIMS-01 the read-only mode; Approve and Reject are shown only when `canDecide` is true.
2. A 404 shows the no-access page (UM0070).

###### 3.2.14.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-16 | Get profile for review | GET /api/eims/v1/employees/{employeeId}/profile-review | A profile for review or read-only view, within the approver's scope | – | employeeId, name, dateOfJoining, submittedAt, status, employee-editable fields, decidedByName, decidedAt, remarks, canDecide, version; no hourly wage rate | Manager, Admin |
| API-EIMS-17 | Get change request for review | GET /api/eims/v1/profile-change-requests/{id} | A change request with approved and requested values, within the approver's scope | – | id, employee header, status, approvedValues (or previous values once approved), requestedValues, changedFields, submittedAt, decidedByName, decidedAt, remarks, canDecide, version | Manager, Admin |

Read only; safe to retry.

###### 3.2.14.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R | Owner, approver scope, profile values, deciding approver's name |
| PROFILE_CHANGE_REQUEST | R | Requested and previous values, status, decision fields |

###### 3.2.14.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Neutral refused response (FR-UM-015) – not found, outside scope, own record | API | EIMS-ACC-001 | 404 | "You don't have access to this page." |
| BRD §4.2 – Employee | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | EIMS-SYS-001 | 500 | Error panel with Retry and the reference |

###### 3.2.14.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-16, 17: Manager and Admin route; approver scope in the query (D-137) |
| Sensitive fields | Sensitive personal fields of the owner (D-71); no hourly wage rate |
| Masking (UI / API response) | Shown unmasked within the approver scope (Part03 anchor §6) |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Ids, status and result only; refused reads logged with the real reason (FR-ADM-117) |
| Threat review – TB-1 browser → gateway | S: stolen session – HttpOnly cookie, idle timeout. I: TLS |
| Threat review – TB-2 gateway → EIMS | E / I: reading another team's or own profile by id – approver scope in the query, neutral 404 for every miss (D-99). R: refused reads in the activity log |
| Threat review – TB-5 EIMS → database | I: encrypted storage and backups |

###### 3.2.14.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Item opened | None (C-05) | `process` API-EIMS-16 or 17; steps `scope-applied`, `loaded` | None |
| Refused | None | Event type `refused` with the reason (FR-ADM-117) | None |

###### 3.2.14.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0140-S01 | Manager opens a submitted profile | Positive | FR-EIMS-030, 031 | Direct report Submitted | Header and one column; canDecide true | API, E2E |
| EIMS0140-S02 | Change request shows only the changed row | Positive | FR-EIMS-032 | Only mobile changed | changedFields [mobile] | API, E2E |
| EIMS0140-S03 | Read only from My Team | Positive | FR-EIMS-034 | Approved report | One column, no actions, no rate | API, E2E |
| EIMS0140-S04 | Withdrawn request from an old link | Edge | FR-EIMS-035 | Request Withdrawn | Withdrawn banner, canDecide false | API, E2E |
| EIMS0140-S05 | Another team's item | Negative | FR-UM-015 | Owner reports to M2 | M1 gets 404 EIMS-ACC-001 | API |
| EIMS0140-S06 | Admin opens a non-top-level profile | Negative | BRD §4.2, D-137 | Owner has a manager | 404 EIMS-ACC-001 | API |
| EIMS0140-S07 | After a manager change | Edge | FR-EIMS-017, XF-08 | Item moved M1 → M2 | M2 can open it; M1 gets 404 | API |

##### 3.2.14.6 Notes, issues & assumptions

1. None.

#### 3.2.15 EIMS0150 – Approve profiles or change requests, one or several; apply approved changes (Module: EIMS, Approved)

##### 3.2.15.1 Purpose, trigger and conditions

The approver approves submitted profiles or change requests, one from the review or several from the approvals inbox; an approved change request's values become the profile (FR-EIMS-033, 028).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Approve" on SCR-EIMS-04 or on a row of SCR-SH-04; "Approve selected" on SCR-SH-04 (FR-CMN-011) |
| Pre-conditions | Per item: Submitted; the caller is the item's approver now (current manager, or the Admin for the top-level employee; never the owner); the item's version matches |
| Post-conditions | Per item, in its own transaction: profile → Approved; or request → Approved, the approved values it replaces copied to the request as previous values, the requested values applied to EMPLOYEE (profile stays Approved); approver and decision time stored (BR-CMN-02); versions + 1; item leaves the inbox. Failed items keep their own error (FR-CMN-014) |

##### 3.2.15.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (EIMS-ACC-002) | – |
| Manager | Approve | Direct reports' items; never own (BR-CMN-08) |
| Admin | Approve | Top-level employee's items (BR-CMN-01, D-58) |

##### 3.2.15.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-028, 033; FR-CMN-011, 014; NOT-EIMS-05 |
| BRD business / validation rules | BR-CMN-01, 02, 08, 11; BR-EIMS-03; VR-EIMS-02 (re-check) |
| BRD NFRs | NFR-01, NFR-05, NFR-06 |
| UX | UJ-EIMS-03; SCR-EIMS-04; SCR-SH-04 |
| Decisions | D-58, D-70, D-104, D-123, D-124, D-136, D-137 |
| Related functions – depends on | EIMS0140; UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SH0040 (inbox decisions); EIMS0170 (approved profile used by other modules, BR-CMN-09, 11); EIMS0200 |

##### 3.2.15.4 Navigation & prototype reference

**Navigation:** Approvals > Profiles > Approve / Approve selected · Approvals > Open > Profile review > Approve

**Prototype:** `docs/01-ux/mockups/html/scr-eims-04-profile-review.html`, `scr-sh-04-approvals.html` · UX summaries `scr-eims-04-profile-review.md`, `scr-sh-04-approvals.md`

##### 3.2.15.5 Solution approach

###### 3.2.15.5.1 Design description

The [Approve profiles or change requests] function lets the approver work with the following activities:

1. Approve new profiles
2. Approve change requests and apply them

**Approve new profiles**

1. Approves one or several submitted profiles; "Profile approved." or "<n> item(s) approved." (UX summaries §5).
2. Saved via [API-EIMS-18 : POST /api/eims/v1/employees/profiles/approve (Purpose : approve one or several submitted profiles with a result per item)].
3. DB entities: [EMPLOYEE], [AUDIT_ENTRY]
4. Rules: approver now, not own (BR-CMN-01, 08); status Submitted; version.

**Approve change requests and apply them**

1. Approves one or several submitted change requests and applies each to the profile (FR-EIMS-028).
2. Saved via [API-EIMS-19 : POST /api/eims/v1/profile-change-requests/approve (Purpose : approve one or several change requests, apply the requested values, with a result per item)].
3. DB entities: [PROFILE_CHANGE_REQUEST], [EMPLOYEE], [AUDIT_ENTRY]
4. Rules: as above; email uniqueness re-checked against all other employees (VR-EIMS-02, D-136).

###### 3.2.15.5.2 Design notes

1. **One request per kind, one transaction per item (D-137).** The inbox sends one request per kind with its selected items; the review screen sends one item. Each item is decided in its own local transaction, and the response is always 200 with `results[]` per item (anchor §6.1), so one failed item never undoes the others.
2. **Approver check per item.** Under the row lock, the owner's current Manager Id must equal the caller's Employee Id, or the owner must be the top-level employee and the caller the Admin; otherwise the item fails with the neutral EIMS-ACC-001 (D-99). The approver is not taken from the request (D-123 (5)).
3. **Applying a change request.** Lock order: the owner's EMPLOYEE row first, then the request (the same order as EIMS0110, so no deadlock with a start or a withdraw). In one transaction: check status and version, re-check email uniqueness, copy the full set of current approved values to the request as previous values (BRD §9.2), write the requested values to EMPLOYEE (version + 1, status stays Approved), set the request Approved with approver and decision time. The previous values make an approved request show exactly what it replaced (EIMS0140).
4. **Email taken meanwhile (D-137).** The item fails with EIMS-VAL-005 and stays Submitted; the approver sees the reason and can reject it with remarks. No automatic decision.
5. **Race with the owner.** A withdraw or a new submit by the owner changes status and version; the item fails with EIMS-CON-001 or EIMS-BUS-005 and the inbox shows it (FR-CMN-014).
6. **Effect on other modules.** None is notified: AMS and LMS read the profile status through EIMS0170 when they next need it (BR-CMN-09); a request's new values are visible to other modules only from its approval (BR-CMN-11).

###### 3.2.15.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor AP as Approver
  participant FE as Shell / EIMS package
  participant GW as API gateway
  participant E as EIMS service
  participant DB as eims database
  AP->>FE: Approve selected change requests
  FE->>GW: POST profile-change-requests/approve (items id and version, CSRF token)
  GW->>E: POST approve (access token, X-Flow-Ref)
  loop Each item, own transaction
    E->>DB: Begin, lock owner employee row, lock request
    E->>E: Approver now, status Submitted, version, email unique
    alt Check fails
      E->>DB: Rollback
      E->>E: Result failed with its error code
    else OK
      E->>DB: Copy approved values as previous values
      E->>DB: Apply requested values to employee (version + 1)
      E->>DB: Request Approved, approver, decision time, audit
      E->>DB: Commit
      E->>E: Result done with new version
    end
  end
  E-->>FE: 200 results per item
  FE-->>AP: n items approved, failed items stay selected with their error
```

Single-service synchronous command: no cross-service or asynchronous steps. Profiles (API-EIMS-18) follow the same loop without the copy and apply steps.

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Approver → frontend → gateway → EIMS | Approve with items (id, version) | – |
| 2 | EIMS → database, per item | Begin; lock owner row, then the request | – |
| 3 | EIMS, per item | Approver now, status, version, email uniqueness | Fail: rollback, item result with EIMS-ACC-001, CON-001, BUS-005 or VAL-005 |
| 4 | EIMS → database, per item | Copy previous values; apply requested values; request Approved; audit; commit | Item result done |
| 5 | EIMS → frontend | 200 with results per item | Approved items leave the inbox; failed items stay selected |

###### 3.2.15.5.4 Frontend

Only what is not already in the UX summary:

1. The inbox groups the selected EIMS items by kind and sends at most one request per kind; per-item results are shown on their rows (FR-CMN-014).
2. After the response the inbox and the EIMS card reload (EIMS0200).

###### 3.2.15.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-18 | Approve profiles | POST /api/eims/v1/employees/profiles/approve | Approve one or several submitted profiles | items[]: employeeId, version | 200 results[]: id, outcome (done / failed), version, error | Manager, Admin |
| API-EIMS-19 | Approve change requests | POST /api/eims/v1/profile-change-requests/approve | Approve one or several change requests and apply them | items[]: id, version | 200 results[]: id, outcome, version, error | Manager, Admin |

1. Items per request: at most 100 (anchor §6.1 page size); more → EIMS-VAL-001.
2. One local transaction per item; no events; not retried automatically.

###### 3.2.15.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R, U | Approver scope; profile status → APPROVED with approver and decision time; requested values applied for a change request; version + 1 |
| PROFILE_CHANGE_REQUEST | R, U | Status → APPROVED, previous values, approver and decision time; version + 1 |
| AUDIT_ENTRY | C | Status change of the profile or request; one EMPLOYEE entry per applied field (process API-EIMS-19) |

###### 3.2.15.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-CMN-01, 08 – not the approver now | API (per item) | EIMS-ACC-001 | 200 (item failed) | "You don't have access to this page." |
| Status not Submitted (withdrawn, decided) | API (per item) | EIMS-BUS-005 | 200 (item failed) | Already decided or withdrawn; refresh |
| FR-CMN-014 | API (per item) | EIMS-CON-001 | 200 (item failed) | Refresh message |
| VR-EIMS-02 – email taken | API (per item) | EIMS-VAL-005 | 200 (item failed) | Duplicate-email message |
| Too many items or bad body | API | EIMS-VAL-001 | 400 | Generic validation message |
| BRD §4.2 – Employee | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |

###### 3.2.15.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-18, 19: Manager and Admin route; approver check per item under the row lock |
| Sensitive fields | Applied values are sensitive personal fields (D-71) |
| Masking (UI / API response) | Results carry ids, outcome, version and error code only |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Ids, outcome and error code per item; never values |
| Threat review – TB-1 browser → gateway | T: forged approval – CSRF token (ADR-004) |
| Threat review – TB-2 gateway → EIMS | E: approving own or another team's item – approver check per item, never own (BR-CMN-08), neutral failure. T: approving a changed item – version check. R: approver and decision time stored with the record and audited |
| Threat review – TB-5 EIMS → database | T / R: profile changes only with an approved request, audited per field in the same transaction |

###### 3.2.15.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Profile approved | None (C-05); NOT-EIMS-05 is the status shown to the employee | `process` API-EIMS-18; per item `approver-checked`, `version-checked`, `approved`; exit with done / failed counts | EMPLOYEE `status` SUBMITTED → APPROVED; approver_id, approved_at; changed_by approver |
| Change request approved | None | `process` API-EIMS-19; per item `approver-checked`, `version-checked`, `changes-applied`, `approved` | PROFILE_CHANGE_REQUEST `status` → APPROVED; one EMPLOYEE entry per applied field |

###### 3.2.15.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0150-S01 | Approve a new profile | Positive | FR-EIMS-033 | Direct report Submitted | Approved; employee can enter attendance and leave (BR-CMN-09) | API, E2E |
| EIMS0150-S02 | Approve an address change | Positive | FR-EIMS-028 | Request Submitted | Profile shows the new address, stays Approved; request holds the old address as previous value | API, E2E |
| EIMS0150-S03 | Approve three, one withdrawn meanwhile | Concurrency | FR-CMN-011, 014 | 3 selected | 2 done, 1 failed EIMS-BUS-005 and stays selected | API, E2E |
| EIMS0150-S04 | Email taken by another employee | Negative | VR-EIMS-02, D-137 | Requested email now used | Item failed EIMS-VAL-005; request still Submitted | API |
| EIMS0150-S05 | Manager approves own item | Negative | BR-CMN-08 | Manager's own request id | Item failed EIMS-ACC-001 | API |
| EIMS0150-S06 | Old manager after a manager change | Edge | FR-EIMS-017, XF-08 | Item moved to M2 | M1's approve fails EIMS-ACC-001; M2's succeeds | API |
| EIMS0150-S07 | Admin approves the top-level employee | Positive | BR-CMN-01 | Top-level profile Submitted | Done | API |
| EIMS0150-S08 | Inactive owner's waiting item | Edge | BR-CMN-06, D-104 | Owner deactivated while Submitted | Approval succeeds | API |

##### 3.2.15.6 Notes, issues & assumptions

1. Note: EIMS-ACC-001 inside a per-item result is shown as the item's error text; the whole response stays 200 (anchor §6.1).

#### 3.2.16 EIMS0160 – Reject a profile or change request with remarks (Module: EIMS, Approved)

##### 3.2.16.1 Purpose, trigger and conditions

The approver returns a submitted profile or change request to the employee with remarks (FR-EIMS-033, BR-CMN-03).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | "Reject" on SCR-EIMS-04 or on a row of SCR-SH-04, then the remarks dialog |
| Pre-conditions | Submitted; the caller is the approver now; remarks not blank, up to 500 characters; version matches |
| Post-conditions | Profile or request → Rejected with remarks, approver and decision time (BR-CMN-02); version + 1; the employee sees the remarks and can correct and resubmit (BR-CMN-04); "Profile rejected and returned to <name>." |

##### 3.2.16.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | None – route refused (EIMS-ACC-002) | – |
| Manager | Approve (reject) | Direct reports' items; never own |
| Admin | Approve (reject) | Top-level employee's items |

##### 3.2.16.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-EIMS-033; FR-CMN-012; NOT-EIMS-04 |
| BRD business / validation rules | BR-CMN-01, 02, 03, 04, 08 |
| BRD NFRs | NFR-05, NFR-06 |
| UX | UJ-EIMS-03; SCR-EIMS-04; SCR-SH-04 |
| Decisions | D-24 (reject one at a time), D-70, D-123, D-137 |
| Related functions – depends on | EIMS0140; UM0060, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SH0040; EIMS0070, EIMS0110 (remarks shown); EIMS0200 (to-do item) |

##### 3.2.16.4 Navigation & prototype reference

**Navigation:** Approvals > Profiles > Reject · Profile review > Reject

**Prototype:** `docs/01-ux/mockups/html/scr-eims-04-profile-review.html`, `scr-sh-04-approvals.html`

##### 3.2.16.5 Solution approach

###### 3.2.16.5.1 Design description

The [Reject a profile or change request with remarks] function covers one activity:

1. Reject with remarks, one item at a time (D-24)

**Reject with remarks**

1. The dialog requires remarks; on success the item leaves the inbox.
2. Saved via [API-EIMS-20 : POST /api/eims/v1/employees/{employeeId}/profile/reject (Purpose : reject a submitted profile with remarks)] or [API-EIMS-21 : POST /api/eims/v1/profile-change-requests/{id}/reject (Purpose : reject a submitted change request with remarks)].
3. DB entities: [EMPLOYEE] or [PROFILE_CHANGE_REQUEST], [AUDIT_ENTRY]
4. Rules: BR-CMN-03 (remarks), approver now, status Submitted, version.

###### 3.2.16.5.2 Design notes

1. **Same checks as approval (D-137).** Row lock, approver now, status and version; an item outside the scope returns the neutral 404 (EIMS-ACC-001).
2. **Rejected request.** The approved profile is untouched; the request stays open (Rejected) until the owner resubmits or withdraws it (BR-EIMS-03).

###### 3.2.16.5.3 Sequence & orchestration

Single-service synchronous command, as one item of EIMS0150 without the apply steps. No cross-service or asynchronous steps.

###### 3.2.16.5.4 Frontend

Only what is not already in the UX summary:

1. Remarks are checked in the dialog (not blank, at most 500 characters) and again by the service.

###### 3.2.16.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-20 | Reject profile | POST /api/eims/v1/employees/{employeeId}/profile/reject | Reject a submitted profile with remarks | remarks, version | 200: employeeId, status REJECTED, version | Manager, Admin |
| API-EIMS-21 | Reject change request | POST /api/eims/v1/profile-change-requests/{id}/reject | Reject a submitted change request with remarks | remarks, version | 200: id, status REJECTED, version | Manager, Admin |

One local transaction; no events.

###### 3.2.16.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE or PROFILE_CHANGE_REQUEST | R, U | Status → REJECTED, remarks, approver, decision time, version + 1 |
| AUDIT_ENTRY | C | `status` SUBMITTED → REJECTED with the remarks |

###### 3.2.16.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-CMN-03 | UI, API | EIMS-VAL-015 | 400 | "Remarks are required to reject." (or the 500-character limit) |
| BR-CMN-01, 08 – not the approver now | API | EIMS-ACC-001 | 404 | "You don't have access to this page." |
| Status not Submitted | API | EIMS-BUS-005 | 422 | Already decided or withdrawn; refresh |
| FR-CMN-014 | API | EIMS-CON-001 | 409 | Refresh message |
| BRD §4.2 – Employee | Gateway, API | EIMS-ACC-002 | 403 | "You don't have access to this page." |

###### 3.2.16.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-20, 21: Manager and Admin route; approver check under the row lock |
| Sensitive fields | Remarks (free text) |
| Masking (UI / API response) | Remarks shown to the owner and the approver only |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Never the remarks text (Part01 §10.8) |
| Threat review – TB-1 browser → gateway | T: forged rejection – CSRF token |
| Threat review – TB-2 gateway → EIMS | E: rejecting own or another team's item – approver check, neutral 404. R: approver, time and remarks stored and audited |
| Threat review – TB-5 EIMS → database | R: audit in the same transaction |

###### 3.2.16.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Profile or request rejected | None (C-05); NOT-EIMS-04 is the employee's to-do item and banner | `process` API-EIMS-20 or 21; steps `validated`, `approver-checked`, `version-checked`, `rejected` | `status` SUBMITTED → REJECTED with remarks; approver_id, approved_at; changed_by approver |

###### 3.2.16.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0160-S01 | Reject with remarks | Positive | FR-EIMS-033 | Submitted | Rejected; employee sees the remarks and can resubmit | API, E2E |
| EIMS0160-S02 | Empty remarks | Negative | BR-CMN-03 | – | 400 EIMS-VAL-015 "Remarks are required to reject."; status unchanged | API, E2E |
| EIMS0160-S03 | 501 characters | Negative | BR-CMN-03 | – | 400 EIMS-VAL-015 | API |
| EIMS0160-S04 | Reject a change request | Positive | FR-EIMS-033, BR-EIMS-03 | Request Submitted | Request Rejected; profile unchanged | API |
| EIMS0160-S05 | Already withdrawn | Negative | FR-EIMS-035 | Owner withdrew | 422 EIMS-BUS-005 | API |

##### 3.2.16.6 Notes, issues & assumptions

1. None.

#### 3.2.17 EIMS0170 – Provide employee details to other modules (Module: EIMS, Approved)

##### 3.2.17.1 Purpose, trigger and conditions

EIMS gives AMS, LMS, SMS and the shell the employee data they need, always from the last approved profile (INT-03, BR-CMN-11).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | A call from another module or the shell: an AMS or LMS check that the profile is approved (BR-CMN-09), team and inbox views, salary generation, the EIMS admin form (EIMS0040) |
| Pre-conditions | Relayed user token (caller's data scope applies) or service token of an EIMS-trusted service (Part01 §9.9) |
| Post-conditions | None – read only |

##### 3.2.17.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (relayed token) | Read | Own record |
| Manager (relayed token) | Read | Own record and direct reports, active and inactive |
| Admin (relayed token) | Read | All employees (D-58); Admin-only fields for the admin form |
| Service (service token: AMS, LMS, SMS) | Read | Any employee, INT-03 fields only |

##### 3.2.17.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | INT-03; FR-EIMS-028 (approved values only); FR-CMN-010 (inbox scope) |
| BRD business / validation rules | BR-CMN-01, 06, 09, 11; BR-EIMS-10 |
| BRD NFRs | NFR-01, NFR-02, NFR-03; NFR-EIMS-01 |
| UX | – (used by SCR-AMS-*, SCR-LMS-*, SCR-SMS-*, SCR-SH-03, SCR-SH-04, SCR-EIMS-02) |
| Decisions | D-58, D-63, D-111, D-122, D-124, D-127, D-130, D-133, D-138 |
| Related functions – depends on | UM0060, ADM0030, ADM0040 |
| Related functions – used by | AMS0010 to AMS0130, LMS0010 to LMS0090, SMS0010 to SMS0120 (module documents, planned); SH0020, SH0030; EIMS0040 (admin form); XF-02, XF-05, XF-08 |

##### 3.2.17.4 Navigation & prototype reference

**Navigation:** None – API for other modules.

**Prototype:** –

##### 3.2.17.5 Solution approach

###### 3.2.17.5.1 Design description

The [Provide employee details to other modules] function offers two reads:

1. Details of one employee
2. Details of a list of employees

**Details of one employee**

1. Returns the INT-03 fields: Employee Id, first, middle and last name, date of joining, Manager Id, profile status, active flag; for an Admin caller also email, role and hourly wage rate (the admin form, D-133).
2. [API-EIMS-22 : GET /api/eims/v1/employees/{employeeId}/details (Purpose : INT-03 details of one employee within the caller's scope)]
3. DB entity: [EMPLOYEE]
4. Outside the caller's scope or unknown → neutral 404 (EIMS-ACC-001).

**Details of a list of employees**

1. Returns the same INT-03 fields for up to 100 Employee Ids in one call, for team and inbox views.
2. [API-EIMS-23 : GET /api/eims/v1/employee-details?employeeIds=… (Purpose : INT-03 details of several employees within the caller's scope)]
3. DB entity: [EMPLOYEE]
4. Ids outside the scope or unknown are left out of `items`; the caller treats a missing id as not visible.

###### 3.2.17.5.2 Design notes

1. **Normal resources (D-138).** Users reach these data through other services, so the APIs are normal resources under `/api/eims/v1` (anchor §6.1), called with the relayed user token or a service token; they are not offered on any screen.
2. **Scope by token (D-138).** With a user token the caller's data scope applies (Part01 §9.7): own record; a manager's direct reports (active and inactive, so waiting items of an inactive report stay visible, BR-CMN-06); the Admin all employees (D-58). With a service token any employee, INT-03 fields only.
3. **Approved values only.** EMPLOYEE always holds the approved profile (or the first profile not yet approved); requested values of an open change request are never returned (BR-CMN-11, D-130). The profile status lets AMS and LMS enforce BR-CMN-09.
4. **Fresh reads, no copies.** EIMS reads the database on every call and keeps no copy; callers keep no in-memory copies either and call EIMS on every request, one batched call per request (OI-P03-03 settled, D-147).
5. **Resilience.** Callers use the Part01 §8.5 defaults (timeout 2 s, two retries for reads, circuit breaker); if EIMS is unavailable, the caller's view or action fails with the flow reference (XF-08) rather than using an old reporting line.

###### 3.2.17.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant X as AMS / LMS / SMS / shell
  participant E as EIMS service
  participant DB as eims database
  alt On behalf of a user
    X->>E: GET details or employee-details (relayed user token, X-Flow-Ref)
    E->>E: Scope from role and Employee Id
  else As the system
    X->>E: GET details or employee-details (service token, X-Flow-Ref)
    E->>E: Any employee, INT-03 fields only
  end
  E->>DB: Read employees within scope
  alt Single employee outside scope or unknown
    E-->>X: 404 EIMS-ACC-001
  else Found
    E-->>X: 200 INT-03 fields (list: ids outside scope left out)
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | AMS, LMS, SMS, shell → EIMS | API-EIMS-22, API-EIMS-23 (INT-03) | Read only; fresh on every call |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1a | Caller → EIMS | GET with the relayed user token | Caller's data scope applied |
| 1b | Caller → EIMS | GET with a service token | Any employee, INT-03 fields only |
| 2 | EIMS → database | Read within scope | – |
| 3 | EIMS → caller | 200 with the fields, or 404 EIMS-ACC-001 for a single employee outside scope | List: ids outside scope left out |

###### 3.2.17.5.4 Frontend

None (the EIMS admin form calls API-EIMS-22 as described in §3.2.4).

###### 3.2.17.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-22 | Employee details | GET /api/eims/v1/employees/{employeeId}/details | INT-03 details of one employee | – | employeeId, firstName, middleName, lastName, dateOfJoining, managerId, profileStatus, isActive, version; Admin only: email, role, hourlyWageRate | Employee, Manager, Admin (relayed); service token |
| API-EIMS-23 | Employee details list | GET /api/eims/v1/employee-details | INT-03 details of up to 100 employees | Query: employeeIds (comma-separated, 1 to 100) | items[] with the INT-03 fields | As API-EIMS-22 |

Read only; safe to retry.

###### 3.2.17.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R | INT-03 fields within the caller's scope |

No in-memory copy kept by EIMS.

###### 3.2.17.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Neutral refused response | API | EIMS-ACC-001 | 404 | No record data |
| More than 100 ids, malformed ids | API | EIMS-VAL-001 | 400 | Generic validation message |
| – | API | EIMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.17.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-22, 23: token validated; user token → caller's scope; service token → client of AMS, LMS or SMS with the EIMS read role (Part01 §9.2) |
| Sensitive fields | None in the INT-03 fields; Admin-only fields (email, rate) only for an Admin user token |
| Masking (UI / API response) | Fields limited per integration and role |
| Encryption (in transit / at rest / field-level) | Inside the cluster behind the edge, network policies per service pair (Part01 §16.1, AR-04); encrypted storage |
| Logging rule | Caller, token type, number of ids, result; never names |
| Threat review – TB-2 gateway → EIMS (shell, admin form) | E / I: reading employees outside the scope – scope in the query, neutral 404 |
| Threat review – TB-3 service → EIMS | S: a caller pretending to be AMS, LMS or SMS – service token of its own client, network policy per service pair (Part01 §9.9). E: user token relayed for someone else's data – scope of the user in the token. I: over-sharing – INT-03 fields only for service tokens |
| Threat review – TB-5 EIMS → database | I: encrypted storage |

###### 3.2.17.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Details read | None (C-05) | `process` API-EIMS-22 or 23; steps `scope-applied`, `loaded` (count); the caller's flow reference is kept | None |

###### 3.2.17.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0170-S01 | AMS checks an approved profile | Positive | INT-03, BR-CMN-09 | Employee token relayed | Own details with profileStatus APPROVED | API (contract) |
| EIMS0170-S02 | Open change request not visible | Positive | BR-CMN-11 | Address change Submitted | Details unchanged until approval | API |
| EIMS0170-S03 | Manager reads another team | Negative | FR-UM-014 | Relayed manager token | 404 EIMS-ACC-001; list leaves the id out | API |
| EIMS0170-S04 | SMS with service token | Positive | INT-03 | Event processing | Any employee, INT-03 fields only | API |
| EIMS0170-S05 | Inactive direct report | Edge | BR-CMN-06 | Report deactivated | Returned to the manager with isActive false | API |
| EIMS0170-S06 | 101 ids | Negative | Anchor §6.1 | – | 400 EIMS-VAL-001 | API |

##### 3.2.17.6 Notes, issues & assumptions

1. Note: OI-P03-03 (lifetime of the callers' in-memory copies) stays with PMS-HLD-Part02-M2-AMS; no EIMS function keeps such a copy.

#### 3.2.18 EIMS0180 – Resolve the approver of a record (Module: EIMS, Approved)

##### 3.2.18.1 Purpose, trigger and conditions

EIMS tells other modules who decides an employee's records now: the employee's manager, or the Admin for the top-level employee, never the employee (INT-04, BR-CMN-01, 08). As an exception (D-214, BR-SMS-14), the Admin's approvees also include employees whose manager is inactive or no longer a Manager (D-223), so that a salary record left without an active approver can be decided.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | AMS, LMS or SMS: submit messages, approval views, inbox lists and the approver check at decision time (D-123 (5), XF-08) |
| Pre-conditions | Relayed user token or service token |
| Post-conditions | None – read only |

##### 3.2.18.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee (relayed token) | Read | Approver of the own record; no approvees |
| Manager (relayed token) | Read | Approver of own and direct reports' records; own approvees |
| Admin (relayed token) | Read | Any employee's approver; own approvees (the top-level employee, and employees whose manager is inactive or no longer a Manager – exception, D-214, D-223) |
| Service (service token) | Read | Approver of any employee |

##### 3.2.18.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | INT-04; FR-EIMS-017; FR-CMN-010; FR-UM-014 |
| BRD business / validation rules | BR-CMN-01, 06, 08; BR-SMS-14 (exception) |
| BRD NFRs | NFR-01, NFR-03 |
| UX | – (used by SCR-SH-04 and the team views) |
| Decisions | D-58, D-104, D-123, D-138, D-214 |
| Related functions – depends on | UM0060, ADM0030, ADM0040 |
| Related functions – used by | AMS0030, AMS0050 to AMS0080, LMS0020, LMS0040 to LMS0060, SMS0040 to SMS0070, AMS0130, LMS0090, SMS0120; XF-02, XF-05, XF-08; within EIMS the same rule serves EIMS0070, EIMS0090, EIMS0120, EIMS0140 to EIMS0160, EIMS0200 |

##### 3.2.18.4 Navigation & prototype reference

**Navigation:** None – API for other modules.

**Prototype:** –

##### 3.2.18.5 Solution approach

###### 3.2.18.5.1 Design description

The [Resolve the approver of a record] function offers two reads:

1. Approver of one employee's records
2. Employees whose records the caller decides

**Approver of one employee's records**

1. Returns approver type (MANAGER or ADMIN), the manager's Employee Id and name when type is MANAGER, and whether that manager is active.
2. [API-EIMS-24 : GET /api/eims/v1/employees/{employeeId}/approver (Purpose : the current approver of the employee's records)]
3. DB entity: [EMPLOYEE]
4. Rule: Manager Id set → MANAGER; empty (top-level employee) → ADMIN (BR-CMN-01).

**Employees whose records the caller decides**

1. Returns the Employee Ids, names and active flags the caller approves now: for a manager all employees whose Manager Id is the caller (active and inactive, BR-CMN-06); for the Admin the top-level employee(s) without a manager, active or inactive, plus – as an exception (D-214, BR-SMS-14) – employees whose manager is inactive or no longer holds the Manager role (role copy Employee, D-223, D-224), marked `exception: true`; for an Employee an empty list.
2. [API-EIMS-25 : GET /api/eims/v1/my-approvees (Purpose : the employees whose records the caller decides now)]
3. DB entity: [EMPLOYEE]
4. The caller is never in its own list (BR-CMN-08): no employee is their own manager, and the Admin is not an employee.

###### 3.2.18.5.2 Design notes

1. **One rule, one place (D-138).** Every module asks EIMS; none stores an approver on a waiting item (D-123 (5)). A module lists its inbox for the caller's approvees (API-EIMS-25) and, at decision time, checks that the record's owner is still among them – so a manager change moves waiting items at once (XF-08).
2. **Inactive manager.** An inactive employee keeps the Manager Id; `approverActive` lets a caller show that the approver is inactive. Such items block the manager's deactivation (EIMS0050, D-213, OI-P02M1-03 closed); EIMS0180 does not re-route them.
3. **Fresh reads.** As EIMS0170: read on every call, no copy kept in EIMS.

###### 3.2.18.5.3 Sequence & orchestration

As EIMS0170 (§3.2.17.5.3) with API-EIMS-24 or API-EIMS-25. No asynchronous steps.

###### 3.2.18.5.4 Frontend

None.

###### 3.2.18.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-24 | Approver of an employee | GET /api/eims/v1/employees/{employeeId}/approver | The current approver of the employee's records | – | employeeId, approverType (MANAGER, ADMIN), approverEmployeeId, approverName, approverActive | Employee (own), Manager (own, reports), Admin (all) relayed; service token |
| API-EIMS-25 | My approvees | GET /api/eims/v1/my-approvees | Employees whose records the caller decides now | – | items[]: employeeId, name, isActive, exception (Admin only, D-214) | Employee, Manager, Admin (relayed user token only) |

Read only; safe to retry.

###### 3.2.18.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R | Manager Id and the manager's name and active flag; employees by Manager Id or without a manager |

###### 3.2.18.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Neutral refused response | API | EIMS-ACC-001 | 404 | No record data |
| API-EIMS-25 with a service token | API | EIMS-ACC-002 | 403 | Not allowed |
| – | API | EIMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.18.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-24: scope as EIMS0170; API-EIMS-25: user token only, list derived from the token's Employee Id or Admin role |
| Sensitive fields | None |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | As EIMS0170 |
| Logging rule | Caller, result, count |
| Threat review – TB-3 service → EIMS | S: caller impersonation – service token and network policy. E: a manager widening their approvees – list derived from the token, never from a parameter; owners re-checked at decision time in the deciding module |
| Threat review – TB-5 EIMS → database | I: encrypted storage |

###### 3.2.18.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Approver or approvees read | None (C-05) | `process` API-EIMS-24 or 25; steps `scope-applied`, `approver-resolved` (count for approvees) | None |

###### 3.2.18.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0180-S01 | Employee with a manager | Positive | INT-04 | B reports to M1 | MANAGER, M1 | API (contract) |
| EIMS0180-S02 | Top-level employee | Positive | BR-CMN-01 | C has no manager | ADMIN | API |
| EIMS0180-S03 | Manager change | Positive | FR-EIMS-017, XF-08 | B moved to M2 | Approver M2; B in M2's approvees, not in M1's | API |
| EIMS0180-S04 | Approvees include an inactive report | Edge | BR-CMN-06 | Report deactivated | Listed with isActive false | API |
| EIMS0180-S05 | Admin approvees | Positive | D-58 | – | Only the employee(s) without a manager | API |
| EIMS0180-S06 | Admin approvees – exception | Positive | BR-SMS-14, D-214 | Manager M1 inactive; inactive report B still has M1 as Manager Id | B listed for the Admin with exception true; not listed for any manager | API |
| EIMS0180-S07 | Admin approvees – exception after a role change | Positive | BR-SMS-14, D-223, D-224 | Manager M1's role changed to Employee; B still has M1 as Manager Id; B's dispute raised after the change | B listed for the Admin with exception true; M1 (now Employee) gets an empty list | API |

##### 3.2.18.6 Notes, issues & assumptions

1. Note: the deciding modules re-check the approver at decision time against API-EIMS-25 or API-EIMS-24 (XF-08 step 4); their designs are in the module documents.

#### 3.2.19 EIMS0190 – Provide the current hourly wage rate (Module: EIMS, Approved)

##### 3.2.19.1 Purpose, trigger and conditions

EIMS gives SMS the employee's current hourly wage rate when a salary record is generated; SMS copies it into the record (INT-05, BR-CMN-13). SMS also reads it for the caller's own current rate on My salary (SMS0010, D-174), with the Employee Id taken from the caller's token.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | SMS0080 processing an attendance-approved event; SMS0100 nightly reconciliation creating a missing record (XF-02, XF-04); SMS0010 showing the caller's own current rate (D-174) |
| Pre-conditions | SMS service token |
| Post-conditions | None – read only |

##### 3.2.19.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee, Manager, Admin | None – internal API, never routed by the gateway | – |
| Service (SMS service token) | Read | Any employee, active or inactive |

##### 3.2.19.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | INT-05; FR-EIMS-013; FR-SMS-040, 041 (planned module document) |
| BRD business / validation rules | BR-CMN-13 |
| BRD NFRs | NFR-01 (salary record within 1 minute), NFR-06 |
| UX | – |
| Decisions | D-05, D-71, D-124, D-138 |
| Related functions – depends on | ADM0030, ADM0040 |
| Related functions – used by | SMS0080, SMS0100, SMS0010 (own rate, D-174); XF-02, XF-04 |

##### 3.2.19.4 Navigation & prototype reference

**Navigation:** None – internal API.

**Prototype:** –

##### 3.2.19.5 Solution approach

###### 3.2.19.5.1 Design description

The [Provide the current hourly wage rate] function offers one read:

1. Current rate of one employee

**Current rate of one employee**

1. Returns the Employee Id and the current hourly wage rate (decimal string, 2 decimals, INR).
2. [API-EIMS-26 : GET /api/eims/v1/internal/employees/{employeeId}/hourly-wage-rate (Purpose : current hourly wage rate for salary generation and the caller's own rate on My salary)]
3. DB entity: [EMPLOYEE]
4. Returned for inactive employees too: attendance approved before a deactivation still gets its salary record.

###### 3.2.19.5.2 Design notes

1. **Internal API (anchor §6.1).** Under `/internal/`, service token only, never routed by the gateway from the browser; only the SMS client holds the role for it (Part01 §9.2).
2. **Rate at generation (BR-CMN-13).** EIMS returns the rate as it is now; SMS copies it into the record and never asks again for that record, so a later rate change (EIMS0040) affects only later records.
3. **Failure.** If EIMS cannot answer, SMS does not acknowledge the event and the broker redelivers it (Part01 §8.2 row 6, anchor §6.2); EIMS keeps no state for the call.

###### 3.2.19.5.3 Sequence & orchestration

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | SMS → EIMS (service token) | API-EIMS-26 (INT-05) | Read only; SMS copies the rate in its own transaction (XF-02) |

The flow is drawn in the Part02 anchor XF-02 and XF-04; no diagram of its own.

###### 3.2.19.5.4 Frontend

None.

###### 3.2.19.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-26 | Current hourly wage rate | GET /api/eims/v1/internal/employees/{employeeId}/hourly-wage-rate | Current rate for salary generation (INT-05) | – | employeeId, hourlyWageRate | Service token (SMS) |

Read only; safe to retry.

###### 3.2.19.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R | Current hourly wage rate |

###### 3.2.19.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Unknown Employee Id | API | EIMS-ACC-001 | 404 | No record data |
| Not the SMS service client | API | EIMS-ACC-002 | 403 | Not allowed |
| – | API | EIMS-SYS-001 | 500 | Generic message with the reference |

###### 3.2.19.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-26: service token of the SMS client with the rate role; user tokens refused |
| Sensitive fields | Hourly wage rate (sensitive pay, D-71) |
| Masking (UI / API response) | Only to SMS |
| Encryption (in transit / at rest / field-level) | As EIMS0170 |
| Logging rule | Employee Id and result only; never the rate (Part01 §10.8) |
| Threat review – TB-1 / TB-2 | Not crossed: `/internal/` is never routed by the gateway (anchor §6.1) |
| Threat review – TB-3 SMS → EIMS | S: another service reading pay data – SMS client only, network policy per service pair. I: rate in logs – never logged |
| Threat review – TB-5 EIMS → database | I: encrypted storage |

###### 3.2.19.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Rate read | None (C-05) | `process` API-EIMS-26; step `loaded`; the event's flow reference is kept | None |

###### 3.2.19.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0190-S01 | SMS reads the rate | Positive | INT-05 | Rate 300.00 | 200 "300.00" | API (contract) |
| EIMS0190-S02 | Rate changed after generation | Positive | BR-CMN-13 | Record generated at 250, then rate 300 | Next call returns 300; the existing record keeps 250 (SMS) | API, E2E |
| EIMS0190-S03 | User token | Negative | Anchor §6.1 | Admin token | 403 EIMS-ACC-002; not reachable through the gateway | API |
| EIMS0190-S04 | Inactive employee | Edge | BR-CMN-06 | Deactivated after approval | 200 with the rate | API |

##### 3.2.19.6 Notes, issues & assumptions

1. None.

#### 3.2.20 EIMS0200 – Supply EIMS dashboard tiles, to-do items and inbox items (Module: EIMS, Approved)

##### 3.2.20.1 Purpose, trigger and conditions

EIMS supplies its dashboard card and its approvals-inbox items to the shell, one call per card (INT-07, XF-05).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | User opens Home (SCR-SH-03) or Approvals (SCR-SH-04); the shell's menu count on every page |
| Pre-conditions | Signed in |
| Post-conditions | None – read only |

##### 3.2.20.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read | Own profile and change request |
| Manager | Read | Own profile; direct reports' waiting items |
| Admin | Read | Counts over all employees; the top-level employee's waiting items; recently onboarded employees |

##### 3.2.20.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-CMN-001 to 008, 010, 013; INT-07; RPT-EIMS-01 to 05; NOT-EIMS-01 to 05 |
| BRD business / validation rules | BR-CMN-01, 08 |
| BRD NFRs | NFR-01, NFR-02 |
| UX | UJ-SH-03, UJ-SH-04; SCR-SH-03, SCR-SH-04 |
| Decisions | D-24, D-58, D-70, D-104, D-122, D-123, D-137, D-138 |
| Related functions – depends on | EIMS0180 rule (approvees); UM0060, ADM0030, ADM0040 |
| Related functions – used by | SH0020, SH0030, SH0040 (anchor §5.5, §6.5); EIMS0140 to EIMS0160 (Open, Approve, Reject from the inbox) |

##### 3.2.20.4 Navigation & prototype reference

**Navigation:** Home (EIMS card) · Approvals > Profiles tab · menu Approvals count

**Prototype:** `docs/01-ux/mockups/html/scr-sh-03-dashboard.html`, `scr-sh-04-approvals.html` · UX summaries `scr-sh-03-dashboard.md`, `scr-sh-04-approvals.md`

##### 3.2.20.5 Solution approach

###### 3.2.20.5.1 Design description

The [Supply EIMS dashboard tiles, to-do items and inbox items] function offers two reads:

1. EIMS dashboard card
2. EIMS approval items

**EIMS dashboard card**

1. Role-shaped content (D-138):
   - Employee and Manager: profile status tile with the open change request status (RPT-EIMS-01); the "complete your profile" banner flag while the profile is not Approved (FR-CMN-005, NOT-EIMS-01); to-do items "Profile not yet submitted" (Draft), "Profile returned – please correct" (Rejected, NOT-EIMS-04) and "Change request returned" (request Rejected) with links to My Profile (RPT-EIMS-02); a Manager also gets the count of EIMS items waiting for the manager (RPT-EIMS-03).
   - Admin: active employees, profiles not yet approved (active employees in Draft, Submitted or Rejected), EIMS items waiting for the Admin, and the 5 most recently created employees with Employee Id, name, date of joining and profile status (RPT-EIMS-04, 05; FR-CMN-007).
2. [API-EIMS-27 : GET /api/eims/v1/dashboard-card (Purpose : the EIMS card of the caller's dashboard)]
3. DB entities: [EMPLOYEE], [PROFILE_CHANGE_REQUEST]
4. The shell adds the other modules' counts for the cross-module tiles (FR-CMN-006, 007).

**EIMS approval items**

1. Submitted profiles and change requests the caller decides now, oldest first, with kind (PROFILE, CHANGE_REQUEST), id, Employee Id, name, summary ("New profile" / "Profile change request"), submission time and version (FR-CMN-010, RPT-EIMS-03); `totalItems` gives the Profiles tab count and the EIMS part of the menu count.
2. [API-EIMS-28 : GET /api/eims/v1/approval-items (Purpose : EIMS items waiting for the caller's decision, paged)]
3. DB entities: [EMPLOYEE], [PROFILE_CHANGE_REQUEST]
4. Approvees by the EIMS0180 rule; never the caller's own items (BR-CMN-08). Decisions go to EIMS0150 / EIMS0160 (D-137).

###### 3.2.20.5.2 Design notes

1. **Two calls (D-138).** The dashboard calls only API-EIMS-27; the inbox and the menu count call API-EIMS-28 (the menu with `size=1`, reading `totalItems`). The card never carries the inbox list.
2. **Fresh, scoped reads.** Each call reads eims with the caller's scope in the query; no cache (XF-05). If EIMS is unavailable only the EIMS card or tab fails with Retry (FR-CMN-008).
3. **Waiting items move with the manager.** API-EIMS-28 is built from the current approvees, so items move at once after a manager change (XF-08).
4. **Recently onboarded (D-138).** The 5 newest employees by creation time, newest first; "View all employees" leads to the directory (SCR-SH-03 §3).

###### 3.2.20.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as User
  participant SH as Shell
  participant GW as API gateway
  participant E as EIMS service
  participant DB as eims database
  alt Home
    U->>SH: Open Home
    SH->>GW: GET dashboard-card (session cookie)
    GW->>E: GET dashboard-card (access token, X-Flow-Ref)
    E->>DB: Own profile and request, or approvee counts, or Admin counts and latest 5
    E-->>SH: Card content for the role
  else Approvals or menu count
    U->>SH: Open Approvals
    SH->>GW: GET approval-items (page, size)
    GW->>E: GET approval-items (access token, X-Flow-Ref)
    E->>DB: Submitted profiles and requests of the caller's approvees
    E-->>SH: items, totalItems
  end
  alt EIMS unavailable
    SH-->>U: EIMS card or tab shows Couldn't load with Retry
  else OK
    SH-->>U: Card or Profiles tab rendered
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, one per card | Shell → EIMS (gateway, user session) | API-EIMS-27, API-EIMS-28 (INT-07) | Read only, scope in the query |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Shell → gateway → EIMS | GET dashboard-card on Home | Role-shaped card |
| 2 | Shell → gateway → EIMS | GET approval-items on Approvals or for the menu count | Items and totalItems |
| 3 | EIMS → database | Reads within the caller's scope | – |
| 4 | Shell → user | Card or tab rendered; on failure only the EIMS part shows "Couldn't load" with Retry | FR-CMN-008 |

###### 3.2.20.5.4 Frontend

Only what is not already in the UX summaries:

1. The EIMS package registers its dashboard card and its Profiles inbox tab with the shell (ADR-001, anchor §6.5); the card renders only the parts present for the caller's role.
2. Inbox rows of kind PROFILE open SCR-EIMS-04 with API-EIMS-16, rows of kind CHANGE_REQUEST with API-EIMS-17; selected rows are approved by kind (EIMS0150).

###### 3.2.20.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-27 | EIMS dashboard card | GET /api/eims/v1/dashboard-card | The EIMS card of the caller's dashboard | – | Employee / Manager: profileStatus, openChangeRequestStatus, showCompleteProfileBanner, todos[] (type, link), waitingCount (Manager); Admin: activeEmployees, profilesNotApproved, waitingForAdmin, recentlyOnboarded[] (employeeId, name, dateOfJoining, profileStatus) | Employee, Manager, Admin |
| API-EIMS-28 | EIMS approval items | GET /api/eims/v1/approval-items | EIMS items waiting for the caller's decision | Query: page, size | items[]: kind, id, employeeId, name, summary, submittedAt, version; page, size, totalItems | Manager, Admin (Employee: empty list) |

Read only; safe to retry.

###### 3.2.20.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| EMPLOYEE | R | Own status; approvees; Admin counts; recently created employees |
| PROFILE_CHANGE_REQUEST | R | Open request status; submitted requests of approvees |

###### 3.2.20.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 paging | API | EIMS-VAL-001 | 400 | Generic validation message |
| FR-CMN-008 | API, UI | EIMS-SYS-001 (or gateway SYS) | 500 / 503 | "Couldn't load" with Retry and the reference on the EIMS card or tab only |

###### 3.2.20.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-EIMS-27, 28: any signed-in role; content and scope derived from the token's role and Employee Id |
| Sensitive fields | None (names, Employee Ids, statuses, counts) |
| Masking (UI / API response) | Role-shaped content |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Caller, counts and result |
| Threat review – TB-1 browser → gateway | S: stolen session – HttpOnly cookie and idle timeout. D: frequent menu-count calls – gateway rate limit per user |
| Threat review – TB-2 gateway → EIMS | E / I: seeing another team's waiting items – approvees derived from the token (EIMS0180 rule), never from a parameter |
| Threat review – TB-5 EIMS → database | I: encrypted storage |

###### 3.2.20.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Card or items read | None (C-05); NOT-EIMS-01 to 05 are delivered as this card's banner, to-do items, tile and inbox items | `process` API-EIMS-27 or 28; steps `scope-applied`, `loaded` (counts) | None |

###### 3.2.20.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| EIMS0200-S01 | New employee's first sign-in | Positive | FR-CMN-005, RPT-EIMS-01, 02 | Profile Draft | Banner flag true; to-do "Profile not yet submitted" | API, E2E |
| EIMS0200-S02 | Rejected change request | Positive | RPT-EIMS-02 | Request Rejected | Tile shows Approved with request Rejected; to-do "Change request returned" | API |
| EIMS0200-S03 | Manager waiting count and inbox | Positive | FR-CMN-006, 010 | 2 reports Submitted | waitingCount 2; approval-items 2 | API, E2E |
| EIMS0200-S04 | Admin tiles | Positive | FR-CMN-007, RPT-EIMS-04, 05 | 30 active, 4 not approved | activeEmployees 30, profilesNotApproved 4, 5 recently onboarded | API, E2E |
| EIMS0200-S05 | Items move after a manager change | Edge | FR-EIMS-017, XF-08 | Item moved M1 → M2 | Listed for M2, not for M1 | API |
| EIMS0200-S06 | EIMS unavailable | Failure | FR-CMN-008 | EIMS down | Only the EIMS card shows "Couldn't load" with Retry | E2E |
| EIMS0200-S07 | Response time | Performance | NFR-01, PT-01 | 200 employees | p95 ≤ 500 ms at the service | Performance |

##### 3.2.20.6 Notes, issues & assumptions

1. Note: the Admin tile "items waiting for the Admin" counts all modules (FR-CMN-007); EIMS supplies its own part and the shell adds the other modules' counts (anchor §5.5).


## 4. NFR summary & inventories

### 4.1 NFR summary

NFR detail is kept out of each function's design description; functions reference an NFR id, and the authoritative value lives in the BRD (anchor §8, PMS-BRD-M1-EIMS §13) and PMS-HLD-Part01 §14 and §16.3.

| Seq | NFR id | Category | Requirement | Design approach | Applicable function(s) |
| --- | --- | --- | --- | --- | --- |
| 1 | NFR-01 | Performance | Page p95 ≤ 2 s, service p95 ≤ 500 ms at 25 users | One read per screen; server-side paging (25, max 100); no cross-service call on reads; only INT-09 (date-of-joining change) and INT-08 (account changes) leave EIMS; load tests PT-01 and PT-08 | EIMS0010, EIMS0070, EIMS0140, EIMS0170 to EIMS0200 |
| 2 | NFR-02 | Availability | 99 % in business hours; one module down does not stop the others | EIMS card and Profiles tab fail on their own (FR-CMN-008); a failed INT-09 check or identity-provider call refuses only that Admin action, nothing half-done (D-132 to D-134) | EIMS0020, EIMS0040 to EIMS0060, EIMS0200 |
| 3 | NFR-03 | Security | Role and data scope on every request | Scope in the query; owner from the token for own resources (D-135, D-136); approver scope per item (D-137); neutral 404 for every miss; internal rate API (D-138); CSRF token; STRIDE threat review at the boundaries crossed (§2) | All |
| 4 | NFR-04 | Usability and accessibility | Consistent layout, WCAG 2.1 AA, desktop 1366 px | Shared design system and shell conventions (anchor §6.5); BRD and UX messages; per-item bulk results | EIMS0010 to EIMS0160, EIMS0200 |
| 5 | NFR-05 | Auditability | Who created, changed and approved every record | Audit entry per changed field in the same transaction; USER_ACCOUNT entries for account create, role, enable and password reset without values; approver and decision time on every decision | EIMS0020 to EIMS0160 |
| 6 | NFR-06 | Data integrity | No lost updates, no duplicates | Version on every record command; row locks (counter, employee, reporting-line chain, open request); Employee Id without gaps; one open request per employee; database backstops for email, top-level employee and open request (PMS-HLD-Part03-M1-EIMS) | EIMS0020 to EIMS0160 |
| 7 | NFR-07 | Scalability | Each module scales on its own | Stateless service; only onboardings are serialised (counter row, one by one, D-104) | All |
| 8 | NFR-08 | Maintainability | Technology-neutral, contract per module | OpenAPI contract `eims-v1` with API-EIMS-01 to 28; no product names in the design | All |
| 9 | NFR-09 | Logging and observability | One flow reference per action across modules | Named activity-log steps per function; flow reference passed to UM and INT-09 calls and kept by the callers of EIMS0170 to EIMS0200 | All |
| 10 | NFR-EIMS-01 | Security / privacy | Sensitive attributes only within scope, never in logs | Role-shaped responses (rate never to managers); search text, field values, remarks and rates never logged (Part01 §10.8) | EIMS0010, EIMS0020, EIMS0040, EIMS0070 to EIMS0160, EIMS0190 |
| 11 | NFR-EIMS-02 | Security | Temporary password visible once, to the Admin | Generated by EIMS0030, returned only in the onboarding or reset response, never stored, audited or logged; frontend keeps it in memory only | EIMS0020, EIMS0030, EIMS0060 |

### 4.2 API inventory

Roll-up of the per-function API tables (§3.2.n.5.5); the API id is the key. Base path `/api/eims/v1`.

| API id | API name | Purpose | Method & endpoint | Request (key fields) | Roles | Idempotent | Function |
| --- | --- | --- | --- | --- | --- | --- | --- |
| API-EIMS-01 | List employees | Directory within the caller's scope | GET /employees | q, status, includeInactive, page, size, sort | Admin, Manager | Yes (read) | EIMS0010 |
| API-EIMS-02 | Onboard employee | Create employee and account; temporary password once | POST /employees | names, email, dateOfJoining, role, managerId or topLevel, hourlyWageRate | Admin | No (D-132) | EIMS0020 |
| API-EIMS-03 | Manager options | Eligible managers and current top-level employee | GET /manager-options | forEmployeeId | Admin | Yes (read) | EIMS0020, EIMS0040 |
| API-EIMS-04 | Update admin details | Date of joining, role, manager, rate in one save | PUT /employees/{employeeId}/admin-details | fields, version | Admin | No (version check) | EIMS0040 |
| API-EIMS-05 | Deactivate employee | Inactive, account disabled, sessions ended | POST /employees/{employeeId}/deactivate | version | Admin | No (version check) | EIMS0050 |
| API-EIMS-06 | Reset password | New temporary password once, lock cleared, sessions ended | POST /employees/{employeeId}/reset-password | – | Admin | No | EIMS0060 |
| API-EIMS-07 | Get my profile | Own profile, status, approver name, open request | GET /my-profile | – | Employee, Manager | Yes (read) | EIMS0070 |
| API-EIMS-08 | Save my profile draft | Draft without required-field checks | PUT /my-profile | fields, version | Employee, Manager | No (version check) | EIMS0080 |
| API-EIMS-09 | Submit my profile | Save and submit | POST /my-profile/submit | fields, version | Employee, Manager | No (version check) | EIMS0090 |
| API-EIMS-10 | Withdraw my profile | Back to Draft before a decision | POST /my-profile/withdraw | version | Employee, Manager | No (version check) | EIMS0100 |
| API-EIMS-11 | Get my change request | Open request with changed fields | GET /my-profile/change-request | – | Employee, Manager | Yes (read) | EIMS0110 |
| API-EIMS-12 | Start my change request | Start on the approved profile | POST /my-profile/change-request | – | Employee, Manager | No (one open request) | EIMS0110 |
| API-EIMS-13 | Save my change request | Draft of the open request | PUT /my-profile/change-request | fields, version | Employee, Manager | No (version check) | EIMS0110 |
| API-EIMS-14 | Submit my change request | Save and submit the open request | POST /my-profile/change-request/submit | fields, version | Employee, Manager | No (version check) | EIMS0120 |
| API-EIMS-15 | Withdraw my change request | Close the open request as Withdrawn | POST /my-profile/change-request/withdraw | version | Employee, Manager | No (version check) | EIMS0130 |
| API-EIMS-16 | Get profile for review | Profile for review or read-only view | GET /employees/{employeeId}/profile-review | – | Manager, Admin | Yes (read) | EIMS0140 |
| API-EIMS-17 | Get change request for review | Approved and requested values | GET /profile-change-requests/{id} | – | Manager, Admin | Yes (read) | EIMS0140 |
| API-EIMS-18 | Approve profiles | Bulk approve, result per item | POST /employees/profiles/approve | items (employeeId, version) | Manager, Admin | No (version check per item) | EIMS0150 |
| API-EIMS-19 | Approve change requests | Bulk approve and apply, result per item | POST /profile-change-requests/approve | items (id, version) | Manager, Admin | No (version check per item) | EIMS0150 |
| API-EIMS-20 | Reject profile | Reject with remarks | POST /employees/{employeeId}/profile/reject | remarks, version | Manager, Admin | No (version check) | EIMS0160 |
| API-EIMS-21 | Reject change request | Reject with remarks | POST /profile-change-requests/{id}/reject | remarks, version | Manager, Admin | No (version check) | EIMS0160 |
| API-EIMS-22 | Employee details (INT-03) | One employee, INT-03 fields | GET /employees/{employeeId}/details | – | User token relayed (scope applied) or service token | Yes (read) | EIMS0170 |
| API-EIMS-23 | Employee details list (INT-03) | Up to 100 employees | GET /employee-details | employeeIds | As API-EIMS-22 | Yes (read) | EIMS0170 |
| API-EIMS-24 | Approver of an employee (INT-04) | Current approver | GET /employees/{employeeId}/approver | – | As API-EIMS-22 | Yes (read) | EIMS0180 |
| API-EIMS-25 | My approvees (INT-04) | Employees the caller decides | GET /my-approvees | – | User token relayed | Yes (read) | EIMS0180 |
| API-EIMS-26 | Current hourly wage rate (INT-05) | Rate for salary generation (SMS0080, SMS0100) and the caller's own rate on My salary (SMS0010, D-174) | GET /internal/employees/{employeeId}/hourly-wage-rate | – | Service token (SMS) | Yes (read) | EIMS0190 |
| API-EIMS-27 | EIMS dashboard card (INT-07) | Role-shaped EIMS card | GET /dashboard-card | – | Employee, Manager, Admin | Yes (read) | EIMS0200 |
| API-EIMS-28 | EIMS approval items (INT-07) | Waiting items, paged | GET /approval-items | page, size | Manager, Admin | Yes (read) | EIMS0200 |

Calls EIMS makes: UM0010, UM0030, UM0040, UM0050 through the identity-provider admin API (INT-08, PMS-HLD-Part02-M5-SUP); AMS0120 and LMS0080 (INT-09, PMS-HLD-Part02-M2-AMS and M3-LMS); AMS0120, LMS0080 and SMS0110 (INT-11, API-AMS-16, API-LMS-13, API-SMS-10, PMS-HLD-Part02-M2-AMS, M3-LMS and M4-SMS). Resilience defaults (timeouts, retries, circuit breaker, idempotency): Part01 §8.5.

### 4.3 Event inventory

| Seq | Event | Producer | Consumer(s) | Queue / topic | Key payload fields | Function |
| --- | --- | --- | --- | --- | --- | --- |
| – | None – EIMS publishes and consumes no events (D-130); other modules read current values through EIMS0170 to EIMS0200 | – | – | – | – | – |

### 4.4 Scheduled job inventory

| Seq | Job | Schedule | Purpose | Function |
| --- | --- | --- | --- | --- |
| – | None – EIMS has no scheduled jobs (PMS-BRD-M1-EIMS §11) | – | – | – |

### 4.5 Error code catalogue

Problem details per anchor §6.3; every VAL and BUS code names the BRD rule it enforces. Within bulk approvals (API-EIMS-18, 19) the codes appear per item inside a 200 response.

| Error code | HTTP status | Meaning | Message |
| --- | --- | --- | --- |
| EIMS-VAL-001 | 400 | Invalid query parameters or request body: paging, sort, filters, id lists, bulk size (anchor §6.1) | Generic validation message |
| EIMS-VAL-002 | 400 | Required field missing (VR-EIMS-10) | Required-field message; "Please correct the highlighted fields." |
| EIMS-VAL-003 | 400 | Maximum length exceeded (VR-EIMS-07) | Maximum-length message |
| EIMS-VAL-004 | 400 | Invalid email format (VR-EIMS-02) | Invalid-email message |
| EIMS-VAL-005 | 400 | Email already used by another employee, active or inactive (VR-EIMS-02) | Duplicate-email message |
| EIMS-VAL-006 | 400 | Date of joining after today (VR-EIMS-04) | Future-joining-date message |
| EIMS-VAL-007 | 400 | Hourly wage rate not above 0 or more than 2 decimals (VR-EIMS-06) | Invalid-rate message |
| EIMS-VAL-008 | 400 | Manager not eligible or reporting loop (VR-EIMS-05) | Manager-choice message |
| EIMS-VAL-009 | 400 | Another active top-level employee exists (VR-EIMS-05) | Message naming the current top-level employee |
| EIMS-VAL-010 | 400 | Role other than Employee or Manager (FR-UM-010) | Role-choice message |
| EIMS-VAL-011 | 400 | Under 18 on the date of joining (VR-EIMS-01) | Under-18 message |
| EIMS-VAL-012 | 400 | Invalid date or country code (VR-EIMS-09) | Invalid-value message |
| EIMS-VAL-013 | 400 | Mobile number not exactly 10 digits (VR-EIMS-03) | Mobile-number message |
| EIMS-VAL-014 | 400 | Zip / PIN format (VR-EIMS-08) | Zip / PIN message |
| EIMS-VAL-015 | 400 | Remarks missing or longer than 500 characters (BR-CMN-03) | "Remarks are required to reject." |
| EIMS-BUS-001 | 422 | Attendance or leave before the new date of joining (BR-EIMS-05) | Change refused, naming the blocking records |
| EIMS-BUS-002 | 422 | Manager with active reports cannot become Employee (BR-EIMS-06) | Role change refused, listing the reports |
| EIMS-BUS-003 | 422 | Inactive employee cannot be changed (BR-EIMS-07, D-133) | Inactive-employee message |
| EIMS-BUS-004 | 422 | Manager with active reports cannot be deactivated (BR-CMN-14) | Deactivation refused, listing the reports |
| EIMS-BUS-005 | 422 | Status no longer allows the action (BR-EIMS-02, 03) | Action not possible in the current status; refresh |
| EIMS-BUS-006 | 422 | Change request without a changed value (D-72) | "No changes to submit." |
| EIMS-BUS-007 | 422 | An open change request already exists (BR-EIMS-03) | Open-request message with a link to it |
| EIMS-BUS-008 | 422 | Manager has decisions waiting for inactive team members, cannot be deactivated (BR-CMN-14, D-213) | "<Name> can't be deactivated yet. Decisions of former team members are still waiting: attendance <n>, leave <n>, salary <n>, profile <n>. Decide them first." with the items listed |
| EIMS-BUS-009 | 422 | Manager has decisions waiting for inactive team members, role cannot change to Employee (BR-EIMS-06, BR-CMN-14, D-223) | "<Name>'s role can't be changed to Employee yet. Decisions of former team members are still waiting: attendance <n>, leave <n>, salary <n>, profile <n>. Decide them first." with the items listed |
| EIMS-CON-001 | 409 | Changed by someone else – version mismatch (FR-CMN-014) | Refresh message |
| EIMS-ACC-001 | 404 | Record not found or outside the data scope – neutral (FR-UM-015, D-99) | "You don't have access to this page." |
| EIMS-ACC-002 | 403 | Route not allowed for the role or token type (FR-UM-015) | "You don't have access to this page." |
| EIMS-SYS-001 | 500 | Unexpected error | Generic message with "Reference: <flow reference>" |
| EIMS-SYS-002 | 503 | Identity provider refused or unavailable – account action not done (INT-08) | "Employee could not be saved. Please try again." at onboarding; "Account service unavailable – try again." for a role change, deactivation or password reset (BR-AUTH-06, D-225); with the reference |
| EIMS-SYS-003 | 503 | Check in AMS, LMS or SMS not possible – date of joining (INT-09) or waiting decisions (INT-11) | "Changes could not be saved. Please try again." or "Employee could not be deactivated. Please try again." with the reference |

## 5. Appendix

### 5.1 Future scope (not designed in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Onboarding | D-71 | Onboarding before the joining date (pre-boarding); VR-EIMS-04 kept |
| Onboarding | D-104 | Phase 2: bulk import of employees; onboarding stays one by one, serialised by the counter row |
| Deactivation | D-71, BR-EIMS-07 | Reactivating an inactive employee; inactive employees read only (D-133) |
| Passwords | BRD anchor §13.1 | Self-service password reset |
| Directory | D-63 | Skip-level view for managers |
| Documents | D-57 | Supporting documents attached to the profile (DM, Phase 2) |
| Notifications | C-05, D-57 | Email notifications (NM, Phase 2); the temporary password is passed on by the Admin outside PMS (D-104) |

### 5.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-P02M1-01 | After an eims database restore, user accounts may exist for Employee Ids issued after the backup point; the counter would issue those Ids again and UM0010 would take over those accounts (EIMS0020 design note 2). Restore procedure: compare identity-provider accounts with restored employees and disable or re-onboard the accounts above the restored counter before onboarding resumes | Enterprise Architect – docs/04-standards/PMS-STD-04-Database-and-Data.md (STD-DB-24), with PMS-HLD-Part02-M5-SUP | Closed (D-201); written restore runbook OI-STD-DB-01 before go-live |
| OI-P02M1-02 | Inactive employees are read only in the admin form (D-133); the BRD (PMS-BRD-M1-EIMS §6.2, FR-EIMS-012) was silent | HR Manager / product owner – PMS-HLD-Open-Items-Note §2, option A, decided 9 Dec 2026 | Closed (D-213): read only; the BRD (§6.2, FR-EIMS-012) states it |
| OI-P02M1-03 | A manager whose only reports are inactive can be deactivated (BR-CMN-14 counts active reports) while an inactive report still has items waiting for that manager's decision (BR-CMN-06); those items then have no active approver. Decide in the BRD: block the deactivation while the manager is the approver of waiting items, or let the Admin decide them | HR Manager / product owner – PMS-HLD-Open-Items-Note §3, option A, decided 9 Dec 2026 (BRD anchor BR-CMN-06, BR-CMN-14) | Closed (D-213): deactivation refused while waiting decisions exist (EIMS-BUS-008, INT-11); the BRD (BR-CMN-14, FR-EIMS-018, INT-11) states it |
| OI-P02M1-04 | A salary record can be generated after the deactivation check of a manager for attendance approved earlier (event delay or reconciliation) and then has no active approver (EIMS0050 note 6, SMS0110 note 5): decided by the product owner on 9 Dec 2026 (D-214): the Administrator may decide such a record, with a justification in the remarks, to close the process; the deactivation does not wait for a reconciliation | Product owner | Closed (9 Dec 2026) |

### 5.3 Items brought forward

Not in the template; records how this document settled the items handed over by the prompt of this document (as in the Part02 and Part03 anchors).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) OI-P01a-08 Threat-modelling method | Part01a §7 | Closed (D-130): STRIDE at the trust boundaries TB-1 to TB-5 each function crosses, one threat-review row per boundary (§2); Part01a rev 0.8; method kept as rule STD-SEC-28 in docs/04-standards/PMS-STD-05-Security.md |
| (b) OI-P03-03 Lifetime of in-memory copies | Part03 anchor §9.1 | Not affected: no EIMS function keeps a copy of other services' data, INT-09 answers are never cached, and EIMS0170 to EIMS0200 read fresh (§3.1.1, D-130, D-138); stays with PMS-HLD-Part02-M2-AMS |
| (c) OI-P02-01 Identity-provider order and recovery | Part02 anchor §10.1 | Settled for EIMS (D-132 to D-134): every UM call runs inside the EIMS local transaction and the commit follows its success; failures roll back; a failed commit is repaired by the next onboarding (account take-over keyed by Employee Id) or by repeating the Admin action; PMS-HLD-Part02-M5-SUP designs the UM side and references this document; restore case OI-P02M1-01 |
| (d) OI-P02-02 Check-then-act of the date-of-joining check | Part02 anchor §10.1 | Referenced in EIMS0040 design note 7, not decided here; settled in PMS-HLD-Part02-M2-AMS (D-147): the approval re-checks the date of joining and the other module (AMS0060, LMS0050) |
