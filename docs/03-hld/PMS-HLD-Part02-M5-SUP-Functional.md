# PMS – HLD Part02-M5: Supporting Modules (SUP) Functional Design

Document ID: PMS-HLD-Part02-M5-SUP-Functional-v1.0
Module: Supporting modules – Admin functions and master data (ADM), User and access management (UM), Authentication and session (AUTH), Notification management (NM), Document management (DM)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2, based on the approved BRD set v1.0 (D-107), UX v1.1 (D-105), PMS-HLD-Part01 v1.0 rev 0.9, Part01a v1.0 rev 0.8, the Part02 anchor v1.0 rev 0.9, the Part03 anchor v1.0 rev 0.9 and the EIMS, AMS, LMS and SMS module documents as pattern and callers; SUP Part02 design answers of 4 Dec 2026 – UM realised as identity-provider admin operations called directly by EIMS, sessions ended at the identity provider with back-channel logout to the gateway, identity-provider pages for sign-in and passwords with the gateway holding the session, review grouping (D-187) |
| 1.0 | 0.2 | 04-Dec-2026 | Rajesh Verma | §3 drafted: coverage of the audited record types; ADM0010 audit writer in the service template with a contract test (no shared library); ADM0020 history extract as an operations procedure with a read-only audit role and a protected CSV; ADM0030 activity log by allow-list, no new trust boundary for log shipping; ADM0040 flow reference always created by the gateway (browser value ignored), carried on calls and events, created for jobs and missing references, sign-in linked by session id; ADM0050 reference line in system errors (OI-P02M5-01 for the no-response case); ADM0060 refused requests with the real reason; §3.2 master data Phase 2 (D-188) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§2 approved (D-187); §3 ADM0010–ADM0060 approved (D-188) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§2 approved (D-187); §3 ADM0010–ADM0060 approved (D-188) |
| Business analyst | | | |
| Security lead | | | |
| Dev lead | | | |

## 2. Introduction: Function design

This document describes the high-level solution approach for the supporting system functions common to all functional modules (EIMS, AMS, LMS, SMS and the shell): user and access management, authentication and session, and the POC part of the admin functions – audit log, activity log and flow reference. Architecture-wide decisions, including the authentication and authorization architecture (Part01 §9) and the logging architecture (Part01 §10), are in PMS-HLD-Part01; cross-module flows and common design conventions are in the Part02 anchor. Neither is repeated here.

SUP is designed on a need basis (PMS-BRD-M5-SUP §3, D-57, D-98): where the identity provider, the API gateway or the logging platform provides a capability, this document records that and designs only the PMS side – configuration, calls and rules. SUP has no service and no database of its own: its functions are realised by the identity provider, the API gateway, the shell and a rule that every module service follows.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids UM0010 to UM0070, AUTH0010 to AUTH0060 and ADM0010 to ADM0060 as in the anchor §4 (D-123); they replace the typical function list of the SUP template (UM0010 Manage user … UM0110 Manage delegation), which does not fit the need-basis scope. Each function uses the per-function chapter of the Part02 module template §3.2.1 (D-38), with no appendix copy.
- API references use `[API-<MOD>-nn : METHOD /<ctx>/<resource> (Purpose : …)]`, rolled up in §5.2. The identity-provider admin operations of INT-08 get the ids API-UM-nn and endpoints named by role (identity-provider admin interface, `/idp-admin/…`); the product mapping is in the design notes only.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-UM, FR-AUTH, FR-ADM, VR-AUTH, BR-AUTH, BR-UM, BR-ADM, BR-CMN, FR-CMN, NFR-SUP, SCR-SH, UJ-SH) and not restated. The design is technology-neutral: identity provider, API gateway, edge, broker and logging platform are named by role (Part01 §2); product-specific configuration stays in the design notes (SUP template guidance).
- Cross-module flows XF-01 (onboarding and account creation) and XF-09 (account changes ending sessions) stay in the Part02 anchor §5; the chapters here design only the SUP steps. The EIMS side – the transaction that holds every UM call, the order of the identity-provider call and the commit, and recovery (D-132 to D-134) – is designed in PMS-HLD-Part02-M1-EIMS and is referenced, not repeated.
- The shell functions SH0010 to SH0040 stay designed in the anchor (§5.5, §6.5, D-123). SUP designs only what they call: UM0070 (no-access page), ADM0050 ("Reference:" in system errors) and AUTH0050 (log out from the user menu).
- The data side – identity-provider data, the common audit entry, any gateway session store – belongs to PMS-HLD-Part03-M5-SUP-Datamodel (planned); requirements handed to it are listed in §6.3.
- Need-basis results only, each with its heading and phase: ADM master data and Admin configuration (§3.2, Phase 2, D-57, D-97), notification management (§4.3, Phase 2, C-05), document management (§4.4, Phase 2).
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Every diagram keeps a text-version table.

**Settled in this document (D-187).**

- **UM realisation (prompt item (a)).** There is no SUP service. UM0010 to UM0050 are operations of the identity provider's admin interface (INT-08), called directly by the EIMS service with its user-management service client inside the EIMS local transaction (Part01 §8.2 row 9, §9.2; D-132 to D-134). This document designs the PMS side of INT-08: the operations, their order, the take-over rule and the error mapping. The operations get API ids API-UM-nn in §4.1 and are recorded in the anchor §7.1 INT-08 row at close-out. Idempotency is by Employee Id (Part01 §8.5): create is "create or take over", and setting the role, enabling or disabling, and ending sessions give the same result when repeated. A repeated reset replaces the unseen temporary password (D-134).
- **Ending sessions and OI-P02-01, identity-provider side (prompt item (b)).** UM0030 (reset), UM0040 (disable) and UM0050 (role change) each finish by ending all of the user's sessions at the identity provider. The identity provider sends a back-channel logout for each session to the gateway. The gateway instance that receives it drops the session and relays the logout to its peer instances (Part01 §9.3, §9.5). A session missed by the relay fails at its next token refresh, so it lasts at most one access-token lifetime (5 minutes, D-111). Take-over rule of UM0010: when the identity provider answers a create with "user exists", UM0010 finds the account by user name and sets the chosen role, a new temporary password and the enabled state, clears any lock and ends any sessions, so the account is as if newly created (D-132). With D-132 to D-134 on the EIMS side, this closes OI-P02-01. The restore case stays open item OI-P02M1-01 (docs/04-standards/database-and-data, planned).
- **Identity-provider pages and the gateway session (prompt item (c)).** The identity provider's own pages, styled to SCR-SH-01 and SCR-SH-02, handle sign-in, set password and change password. Change password is an update-password page started by the application, with the current-password field (UX SCR-SH-02 "Update password" page of the identity provider). The identity provider also applies the FR-AUTH messages, lockout (BR-AUTH-01), the password policy (VR-AUTH-01) and ends the user's other sessions after a password change (D-100). The API gateway holds the session: HttpOnly session cookie, CSRF token, 30 minutes idle and 10 hours absolute (D-26, D-111), several sessions per user, and log out started by the application (ADR-004, Part01 §9.6). PMS code never receives, checks or stores a password (ADR-003, NFR-SUP-01).
- **Review grouping.** R1 §1–§2; R2 §3 ADM0010 to ADM0060 with the Phase 2 master-data stub; R3 §4.1 UM0010 to UM0070; R4 §4.2 AUTH0010 to AUTH0060; R5 §4.3 NM and §4.4 DM stubs, §5 inventories and the appendix.

**Threat review in §n.n.n.5.8 (D-130).** Every function's "Security & data privacy" part keeps the template's five rows and adds one "Threat review" row per trust boundary the function crosses, naming only the STRIDE threats that apply there and the existing control by reference. A threat without an existing control becomes an open item of this document (§6.2). SUP owns two boundaries: TB-1 (including the identity provider's pages) and TB-4, which is extended from "EIMS → identity provider" (D-130) to the gateway's OIDC traffic. It shares TB-2 and TB-5 with the modules for UM0060 and ADM0010.

| Boundary | From → to | Typical threats | Existing controls (reference) |
| --- | --- | --- | --- |
| TB-1 | Browser → edge, API gateway and identity-provider pages | S (stolen session or guessed password), T (forged request), R (sign-in without a record), I (data in transit, user-name enumeration), D (sign-in or request flood) | HttpOnly, Secure, SameSite session cookie and CSRF token (ADR-004, Part01 §9.5, §9.6); TLS with HSTS, security headers, WAF and per-address rate limit on the sign-in path at the edge (ADR-005, Part01 §9.8); lockout after 5 failures and generic messages (BR-AUTH-01, BR-AUTH-02); single origin (Part01 §9.8); security events (AUTH0060) |
| TB-2 | API gateway → module services (UM0060, ADM0040, ADM0060) | S (call without a valid user), E (route or record outside the role or data scope), R (action without a trace) | Gateway route per role group and token validated again by the service (Part01 §9.7, §9.8); role and data scope in the query (UM0060); neutral refused response (anchor §6.3, D-99); flow reference and activity log (ADM0030, ADM0040, ADM0060) |
| TB-4 | API gateway and EIMS → identity provider (OIDC and admin interface) | S (client not the one it claims), E (admin operations beyond user management), T (forged logout or token), I (credentials in transit or logs), D (identity provider unavailable) | Confidential clients with secrets in the platform secret store (Part01 §9.2, §9.10); user-management client limited to the UM operations (D-111); signed tokens and back-channel logout tokens checked by the gateway (Part01 §9.5); admin console only inside the cluster (Part01 §9.1); timeouts with the Admin action refused with the flow reference (Part01 §8.5) |
| TB-5 | Module service → own database (ADM0010) | T (change outside the application), R (change without audit) | Audit entry in the same transaction; insert-and-select-only grant on AUDIT_ENTRY (Part03 anchor §2.5) |

### 2.1 Reference documents

**Requirement documents**

| # | Document | Version |
| --- | --- | --- |
| 1 | PMS-BRD (anchor) – §4 roles and data scope, BR-CMN-06, BR-CMN-07, BR-CMN-19, INT-08, NFR-03, NFR-05, NFR-09; PMS-BRD-M5-SUP – §3 need basis, §4 fixed business values, §5 FR-UM-001 to 015, §6 FR-AUTH-001 to 030, §8 FR-ADM-101 to 117, §10 rules, §11 data, §12 NFR-SUP-01 to 05; PMS-BRD-M1-EIMS (FR-EIMS-005, 010, 012, 016, 018, 040, 041) | v1.0, approved baseline (D-107) |
| 2 | UX Journey Index and UX Summaries SCR-SH-00 (layout, user menu, no-access and system-error pages), SCR-SH-01 (sign in), SCR-SH-02 (set and change password); mockups `docs/01-ux/mockups/html/scr-sh-00*.html` to `scr-sh-02*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-187; ADR-003 (identity provider issues tokens and holds passwords), ADR-004 (gateway holds the user tokens), ADR-005 (edge gateway with WAF) |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.9 | Integration catalogue §8.2 (rows 9, 12, 13, 14), resilience defaults §8.5, authentication and authorization §9.1 to §9.10, logging and observability §10.1 to §10.8, security guidelines and OWASP mapping §16 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.8 | Principles and patterns catalogue; ADR register; open items OI-P01a-05 (service template), OI-P01a-07, OI-P01a-11 (reference only) |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.9 | Function index §4, XF-01 and XF-09 (§5.1, §5.9), API, error, audit, activity-log and frontend conventions (§6), INT-08 row (§7.1), open item OI-P02-01 (§10.1) |
| 4 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.11 | Caller of UM0010 to UM0050 inside the EIMS transaction (EIMS0020, EIMS0040 to EIMS0060; D-132 to D-134); temporary password (EIMS0030); USER_ACCOUNT audit entries; OI-P02M1-01 |
| 5 | PMS-HLD-Part02-M2-AMS v1.0 rev 0.11, M3-LMS v1.0 rev 0.8, M4-SMS v1.0 rev 0.10 | Latest depth; how every function references UM0060, UM0070 and ADM0010 to ADM0060 (step names, threat-review rows) |
| 6 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.9 and PMS-HLD-Part03-M5-SUP-Datamodel (planned) | Identity-provider data not modelled by PMS (§2.2), user references (§2.3), common AUDIT_ENTRY (§2.5), classification (§6), retention (§7) |
| 7 | Identity-provider realm configuration kept as code (Part01 §9.2) and API contracts `contracts/openapi/` (planned) | Configuration as code of the realm, clients, policies and login theme; module contracts |

### 2.2 Supporting module overview

| Sub-module | Prefix | Owning component (service / platform product) | Realization (custom build / platform configuration / product feature) | Consumer modules |
| --- | --- | --- | --- | --- |
| Admin functions & master data – audit log, activity log, flow reference (POC part, D-101) | ADM | Every module service (audit entries in its own database, activity-log records); API gateway (flow reference, refused routes); logging platform (store, masking as second line, retention) | Custom build as a rule every service follows through the service template (no shared runtime library, D-18, OI-P01a-05); platform configuration of the logging platform (Part01 §10) | Shell, EIMS, AMS, LMS, SMS, gateway |
| Admin functions & master data – lookups, configuration values, Admin configuration screen | ADM | – | Not applicable in the POC – Phase 2 (D-57); every business value is fixed by a decision and changed by release or deployment setting (D-97) | – |
| User & access management | UM | Identity provider (accounts, roles, sessions); EIMS service (caller through INT-08, screens SCR-EIMS-01, 02); every module service (role and data-scope checks); shell (no-access page) | Product feature and configuration of the identity provider; calls from EIMS; checks built into each service (Part01 §9.7) | EIMS (drives it), shell, AMS, LMS, SMS |
| Authentication & authorization | AUTH | Identity provider (sign-in and password pages, credentials, lockout, security events); API gateway (session, CSRF, idle and absolute limits, log out); shell (user menu) | Product feature and configuration (realm, login theme, event forwarding); gateway configuration | All |
| Notification management | NM | – | Not applicable in the POC – Phase 2 (C-05, D-57); reminders are dashboard to-do items and inbox items (anchor §6.4) | – |
| Document management | DM | – | Not applicable in the POC – Phase 2 (D-57); no module stores documents | – |

### 2.3 System function index

| Function id | System function | Sub-module | Type (screen / API / backend job / configuration) | UX screen | Delivery phase | Design status |
| --- | --- | --- | --- | --- | --- | --- |
| ADM0010 | Write audit log entries for every data change (FR-ADM-101 to 104) | ADM | Backend process (rule in every service) | – | POC | Approved |
| ADM0020 | Extract a record's audit history on request (FR-ADM-105) | ADM | Configuration (operations procedure) | – | POC | Approved |
| ADM0030 | Write activity log entries for operations, jobs and events (FR-ADM-111, 112, 115, 116) | ADM | Backend process (rule in every service and the gateway) | – | POC | Approved |
| ADM0040 | Create and carry the flow reference (FR-ADM-113) | ADM | Backend process | – | POC | Approved |
| ADM0050 | Show "Reference: <flow reference>" in system error messages (FR-ADM-114) | ADM | Screen | SCR-SH-00 and every screen | POC | Approved |
| ADM0060 | Log refused requests (FR-ADM-117) | ADM | Backend process | – | POC | Approved |
| UM0010 | Create the user account at onboarding (FR-UM-001, 002; INT-08) | UM | Backend process (identity-provider admin operations) | – | POC | Not started |
| UM0020 | Set up the PMS Administrator account at installation (FR-UM-004, 005) | UM | Configuration | – | POC | Not started |
| UM0030 | Replace the password with a temporary one, clear the lock and end sessions (FR-UM-006) | UM | Backend process (identity-provider admin operations) | – | POC | Not started |
| UM0040 | Disable the account and end sessions on deactivation (FR-UM-003, 007) | UM | Backend process (identity-provider admin operations) | – | POC | Not started |
| UM0050 | Change the role and end sessions (FR-UM-010, 011) | UM | Backend process (identity-provider admin operations) | – | POC | Not started |
| UM0060 | Check role and data scope on every request (FR-UM-013, 014) | UM | Backend process (gateway and every service) | – | POC | Not started |
| UM0070 | Return the neutral no-access response and page (FR-UM-015) | UM | Screen | SCR-SH-00 | POC | Not started |
| AUTH0010 | Sign in (FR-AUTH-001 to 008, 014) | AUTH | Screen (identity-provider page) | SCR-SH-01 | POC | Not started |
| AUTH0020 | Set password at first sign-in or after a reset (FR-AUTH-006, 010, 012, 013, 015) | AUTH | Screen (identity-provider page) | SCR-SH-02 | POC | Not started |
| AUTH0030 | Change my password (FR-AUTH-011, 012, 015, 022) | AUTH | Screen (identity-provider page) | SCR-SH-02 | POC | Not started |
| AUTH0040 | End the session after 30 minutes idle or at the absolute limit (FR-AUTH-020, 021; FR-CMN-016) | AUTH | Backend process (gateway and identity provider) | SCR-SH-01 | POC | Not started |
| AUTH0050 | Log out (FR-AUTH-023) | AUTH | Screen | SCR-SH-00 | POC | Not started |
| AUTH0060 | Record security events (FR-AUTH-030) | AUTH | Backend process (identity provider) | – | POC | Not started |

Totals: 19 POC functions – ADM 6, UM 7, AUTH 6 (anchor §4). Phase 2 sub-modules keep their headings in §3.2, §4.3 and §4.4 without function ids.

## 3. Admin functions & master data

### 3.1 Admin functions

The POC part of ADM is the audit log, the activity log and the flow reference (PMS-BRD-M5-SUP §8, D-101). None of them is a service: each is a rule that every module service and the API gateway follow, realised in the service template (OI-P01a-05) and the logging platform (Part01 §10). There is no viewer screen in the POC (Phase 2).

**Audit log coverage (one row per audited record type).** The fields each module audits, and the exact functions that write them, are listed in its module documents (audit list, D-160); the table structure is the common AUDIT_ENTRY of the Part03 anchor §2.5.

| Record type | Owning module and database | Written by functions | Capture |
| --- | --- | --- | --- |
| EMPLOYEE | EIMS (eims) | EIMS0020, EIMS0040, EIMS0050; profile functions EIMS0080 to EIMS0100, EIMS0150, EIMS0160 | Synchronous, same local transaction (ADM0010) |
| PROFILE_CHANGE_REQUEST | EIMS (eims) | EIMS0110 to EIMS0130, EIMS0150, EIMS0160 | As above |
| USER_ACCOUNT | EIMS (eims) – the account itself is in the identity provider | EIMS0020 (with UM0010), EIMS0040 (with UM0050), EIMS0050 (with UM0040), EIMS0060 (with UM0030) | As above; no password values (FR-ADM-104) |
| ATTENDANCE | AMS (ams) | AMS0020 to AMS0040, AMS0060 to AMS0080 | As above |
| LEAVE_REQUEST | LMS (lms) | LMS0020, LMS0030, LMS0050, LMS0060 | As above |
| SALARY_RECORD | SMS (sms) | SMS0020, SMS0030, SMS0050, SMS0060, SMS0080, SMS0090, SMS0100 | As above; event-driven and job changes with the event actor or `SYSTEM` |

#### 3.1.1 ADM0010 – Write audit log entries for every data change (Module: ADM, Approved)

##### 3.1.1.1 Purpose, trigger and conditions

Every module service writes one audit entry per changed field of a business record or user account, in the same local transaction as the change, so that every change can be found with its old and new value, process, user, time and flow reference (FR-ADM-101 to 104, BR-ADM-01, BR-CMN-19, NFR-05, NFR-SUP-05).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Any create, update or status change of a record of the coverage table above, by a user action, an event consumer or a job |
| Pre-conditions | The change is inside a local transaction of the owning service; the flow reference, process and actor are known (ADM0040) |
| Post-conditions | One AUDIT_ENTRY row per changed field, committed with the change, or nothing at all when the transaction rolls back |

##### 3.1.1.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (each module service) | Insert and select on its own AUDIT_ENTRY; never update or delete | Its own database only |
| IT operations | Read only, through ADM0020 | On request |
| Employee, Manager, Admin | None – no screen, no API (viewer Phase 2) | – |

##### 3.1.1.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-ADM-101 to 104; FR-AUTH-030 (account changes also recorded by the identity provider) |
| BRD business / validation rules | BR-ADM-01; BR-CMN-02, 07, 19 |
| BRD NFRs | NFR-05, NFR-SUP-05 |
| UX | None |
| Decisions | D-18, D-98, D-101, D-110 (12), D-160, D-187, D-188 |
| Related functions – depends on | ADM0040 (flow reference) |
| Related functions – used by | Every function of the coverage table; ADM0020 (history extract) |

##### 3.1.1.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 3.1.1.5 Solution approach

###### 3.1.1.5.1 Design description

The [Write audit log entries for every data change] function covers these activities:

1. Collect the changes of the record
2. Write the entries in the same transaction
3. Keep the entries unchanged

**Collect the changes of the record**

1. The service template (OI-P01a-05) contains an audit-writer component and the AUDIT_ENTRY database migration; every service gets its own copy at creation and keeps it in step with the template – no shared runtime library (D-18, D-188).
2. The business code passes the writer the record type, record id, the field values before and after the change, the remarks entered (for a status change), and the request context: flow reference, process and actor.
3. The writer compares before and after field by field and produces one entry per changed field. A creation gives one entry `created` per initial value listed in the module's audit list; a status change gives one entry `status` with old and new status and the remarks (FR-ADM-102). Fields not in the module's audit list are not audited (record-level audit fields such as `changed_by`, `changed_at` and `version` are on the record itself, BR-CMN-07).

**Write the entries in the same transaction**

1. The entries are inserted in the same local transaction as the change (D-110 (12)); if an insert fails, the whole change is rolled back and the caller gets the module's SYS error with the flow reference – there is never a change without its audit.
2. `changed_at` is the change time of the record (UTC); `changed_by` is the token's `preferred_username` (Employee Id or the Admin user name), the event envelope's actor for event-driven changes, or `SYSTEM` for jobs (FR-ADM-102, anchor §6.2); `process` is the API id, the job id or the event type (anchor §6.4).
3. Values are written as text in their API format: ISO dates and times, amounts with 2 decimals, upper-case codes. Sensitive values are kept in full and protected like the record (FR-ADM-104, Part03 anchor §6).
4. Passwords and temporary passwords are never written. A user-account change through EIMS is written as record type USER_ACCOUNT with the Employee Id as record id: `created`, `role`, `enabled` and `password-reset` – the last without old or new value (FR-ADM-104, D-132 to D-134).

**Keep the entries unchanged**

1. The service's database user has insert and select rights on AUDIT_ENTRY only; there is no update or delete path and no clean-up job (FR-ADM-103, Part03 anchor §2.5). Records are never physically deleted (BR-CMN-06), so entries stay as long as the record.

###### 3.1.1.5.2 Design notes

1. **Template component, not a library (D-188).** Each service owns its copy of the writer, so the services stay independent (D-18). A contract test in the template checks the writer's behaviour – one entry per field, no update or delete, rollback on failure, no password field – and runs in every service's pipeline, so the copies cannot drift in behaviour.
2. **Account changes are audited twice, on purpose.** EIMS writes the USER_ACCOUNT entries in its transaction (business record of who changed what); the identity provider records the same change as a security event (AUTH0060). The two are linked by Employee Id and time; the EIMS entry carries the flow reference.
3. **Audit and activity log are different records.** The audit entry holds values and is never sent to the log store (Part01 §10.1); the activity log holds steps and outcomes without values (ADM0030).

###### 3.1.1.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant API as Module operation
  participant AW as Audit writer (service template copy)
  participant DB as Module database
  API->>DB: Begin local transaction
  API->>DB: Insert or update the business record
  API->>AW: Record type, id, before and after values, remarks, context
  AW->>AW: One entry per changed field, no password fields
  AW->>DB: Insert AUDIT_ENTRY rows
  alt Insert fails
    API->>DB: Roll back
  else All inserted
    API->>DB: Commit
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Internal | Module operation → audit writer | – | Same local transaction as the change |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Operation → database | Begin transaction, write the record | – |
| 2 | Operation → audit writer | Before and after values, remarks, flow reference, process, actor | Entries built, one per changed field |
| 3 | Audit writer → database | Insert the entries | Failure: roll back everything |
| 4 | Operation → database | Commit | Change and audit committed together |

###### 3.1.1.5.4 Frontend

None – backend process.

###### 3.1.1.5.5 Backend

No API. Audit-writer component of the service template, used by every module operation that changes a record.

###### 3.1.1.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| AUDIT_ENTRY (each module database) | C | One row per changed field; structure in Part03 anchor §2.5, audit lists in the module data-model documents |

###### 3.1.1.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-ADM-01 – no change without audit | DB | `<MOD>-SYS-…` of the calling operation | 500 | Generic message with "Reference: <flow reference>" (ADM0050) |
| FR-ADM-104 – no password value | Audit writer | – (contract test) | – | – |

###### 3.1.1.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API |
| Sensitive fields | Old and new values of sensitive fields (D-71 attributes, hourly wage rate, salary amounts) kept in full |
| Masking (UI / API response) | Not applicable – no screen or API; the extract (ADM0020) is protected like the record |
| Encryption (in transit / at rest / field-level) | Encrypted storage and backups of the module database (Part03 anchor §6) |
| Logging rule | Audit values never go to the activity log; the activity log shows only the step `audited` with the count |
| Threat review – TB-5 service → database | T: change outside the application – own database credentials per service; R: change without audit – same transaction, insert-and-select-only grant, contract test |

###### 3.1.1.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Any audited change | None (C-05) | Part of the calling operation's steps (named in each module document) | Record type, record id, field, old value, new value, process, changed_by, changed_at, flow reference |

###### 3.1.1.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| ADM0010-S01 | Field change | Positive | FR-ADM-101 | Admin changes EMP0007's rate 250.00 → 300.00 | One entry EMPLOYEE EMP0007 hourly wage rate, 250.00 → 300.00, API-EIMS-04, Admin user name, flow reference | Integration |
| ADM0010-S02 | Status change by the system | Positive | FR-ADM-102 | Attendance reopened, salary record voided | SALARY_RECORD `status` Disputed → Voided, changed_by `SYSTEM` or the event actor, process `ams.attendance.reopened` | Integration |
| ADM0010-S03 | Audit insert fails | Failure | BR-ADM-01 | AUDIT_ENTRY insert fails | Change rolled back; SYS error with the reference | Component |
| ADM0010-S04 | Password reset | Positive | FR-ADM-104 | Admin resets EMP0007's password | USER_ACCOUNT `password-reset` with no old or new value | Integration |
| ADM0010-S05 | No update or delete | Negative | FR-ADM-103 | Application user tries to update an entry | Refused by the database grant | Component |

##### 3.1.1.6 Notes, issues & assumptions

1. Reference: OI-P01a-05 (service template) – the audit writer and its contract test are part of it.

#### 3.1.2 ADM0020 – Extract a record's audit history on request (Module: ADM, Approved)

##### 3.1.2.1 Purpose, trigger and conditions

IT operations extract the complete change history of one record – every change in time order with old and new values, process, user and time – at the request of the HR Manager or Finance Manager, for an investigation or a dispute (FR-ADM-105, US-ADM-01). This is an operations procedure, not a PMS function with a screen or API (viewer Phase 2).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Written request from the HR Manager or Finance Manager to IT operations, naming the record (e.g. Employee EMP0007, or an attendance, leave or salary record) and the reason |
| Pre-conditions | Requester is the HR Manager or Finance Manager (business roles outside PMS, PMS-BRD §4.1); the record's owning module is known from its type (coverage table §3.1) |
| Post-conditions | History file delivered to the requester only; the extraction recorded in the IT operations request record with requester, reason, record and date |

##### 3.1.2.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| IT operations | Read on AUDIT_ENTRY through a read-only database role per module database | The requested record (and, on request, the records changed in the same flows) |
| HR Manager, Finance Manager | Receive the extract; no PMS access for this | The requested record |
| Employee, Manager, Admin | None | – |

##### 3.1.2.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-ADM-105 |
| BRD business / validation rules | BR-ADM-01 |
| BRD NFRs | NFR-05, NFR-SUP-05 |
| UX | None |
| Decisions | D-101, D-160, D-188 |
| Related functions – depends on | ADM0010 (entries), ADM0040 (flow reference to link modules) |
| Related functions – used by | – |

##### 3.1.2.4 Navigation & prototype reference

**Navigation:** None – operations procedure

**Prototype:** None

##### 3.1.2.5 Solution approach

###### 3.1.2.5.1 Design description

The [Extract a record's audit history on request] function covers these activities:

1. Accept the request
2. Query the owning module database
3. Link other modules by flow reference (when asked)
4. Deliver and record

**Accept the request**

1. IT operations open a request record with the requester, reason and record; requests from anyone other than the HR Manager or Finance Manager are declined.

**Query the owning module database**

1. Connect to the owning module's Production database with the read-only audit role (select on AUDIT_ENTRY only, no other table, no write).
2. Read the record's entries by record type and record id in time order – the index `ix_audit_entry_record` serves this query (Part03 anchor §2.5). For an employee, both EMPLOYEE and USER_ACCOUNT entries are read (same Employee Id).

**Link other modules by flow reference (when asked)**

1. When the requester needs the effect of the same actions elsewhere (for example an attendance reopen and the salary record it voided), the flow references of the first result are looked up in the other module databases and the entries merged in time order.

**Deliver and record**

1. The result is written as a CSV file with the columns time (IST), record type, record id, field, old value, new value, process, changed by and flow reference; it may hold sensitive values, so it is sent only to the requester by company email as a password-protected file, the password given separately (FR-ADM-104).
2. The request record is closed with the file name and the date. The procedure text is part of docs/04-standards/logging-and-observability (planned).

###### 3.1.2.5.2 Design notes

1. **Why a procedure (D-188).** A request is expected rarely (at most a few a month for about 100 employees); an API per module would add four secured endpoints for that. A viewer with its own API is Phase 2 (ADM).
2. **Security events of an account** (sign-in, lock, password set) are not in AUDIT_ENTRY; when asked, IT operations add them from the log store by Employee Id and time (AUTH0060).

###### 3.1.2.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor R as HR or Finance Manager
  actor O as IT operations
  participant DB as Owning module database
  participant ODB as Other module databases
  R->>O: Request history of a record, with the reason
  O->>O: Open request record, check requester
  O->>DB: Read entries by record type and id (read-only role)
  opt Effects in other modules asked
    O->>ODB: Read entries by the flow references found
  end
  O->>R: Password-protected CSV by company email
  O->>O: Close request record
```

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Requester → IT operations | Record and reason | Request record opened |
| 2 | IT operations → owning database | Read the record's entries in time order | History |
| 3 | IT operations → other databases (optional) | Read entries by flow reference | Merged history |
| 4 | IT operations → requester | Protected CSV | Delivered; request closed |

###### 3.1.2.5.4 Frontend

None.

###### 3.1.2.5.5 Backend

No API. A read-only audit database role per module database, created by the schema migrations (handed to PMS-HLD-Part03-M5-SUP, §6.3).

###### 3.1.2.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| AUDIT_ENTRY (each module database) | R | History of one record, or of the flows it took part in |

###### 3.1.2.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-ADM-105 – requester | Procedure | – | – | Request declined |
| – no entries found | Procedure | – | – | Requester told the record has no recorded changes (or the id is wrong) |

###### 3.1.2.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API; read-only audit role, used by IT operations only |
| Sensitive fields | Old and new values may be sensitive |
| Masking (UI / API response) | None – values are needed in full; the file is protected instead |
| Encryption (in transit / at rest / field-level) | Database connection over TLS inside the cluster; password-protected file |
| Logging rule | The request record holds the record id and reason, never values |
| Threat review – TB-5 operations → database | I: values seen by IT operations – read-only role limited to AUDIT_ENTRY, every extraction recorded; T: none (no write right) |

###### 3.1.2.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Extraction | None (C-05) | None in PMS; IT operations request record | None |

###### 3.1.2.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| ADM0020-S01 | Employee history | Positive | FR-ADM-105 | HR Manager asks for EMP0007 | Every EMPLOYEE and USER_ACCOUNT change in time order with old and new values | Operational acceptance |
| ADM0020-S02 | Across modules | Positive | FR-ADM-113 | Finance Manager asks about a voided salary record | Salary and attendance entries of the same flow merged in time order | Operational acceptance |
| ADM0020-S03 | Not allowed | Negative | FR-ADM-105 | A manager asks | Declined | Operational acceptance |

##### 3.1.2.6 Notes, issues & assumptions

1. Assumption: the HR Manager and Finance Manager are identified by IT operations outside PMS (they are business roles without a PMS role, PMS-BRD §4.1).

#### 3.1.3 ADM0030 – Write activity log entries for operations, jobs and events (Module: ADM, Approved)

##### 3.1.3.1 Purpose, trigger and conditions

Every service operation, job run and hand-over event writes activity-log records on entry, on each completed significant step and on exit with the result and duration, so the complete execution flow of a user action or job can be followed by its flow reference (FR-ADM-111, 112, 115, 116; NFR-09, NFR-SUP-04, US-ADM-02).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Every API operation in EIMS, AMS, LMS and SMS; every request through the gateway; every event published or consumed; every job run |
| Pre-conditions | Flow reference known (ADM0040) |
| Post-conditions | Structured records in the log store: entry, steps, exit; kept 90 days in Production, 14 days in Dev and QA (Part01 §10.8) |

##### 3.1.3.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (services, gateway) | Write to standard output and OTLP; never read | Own records |
| IT operations | Read through log search and dashboards | All (Production for IT operations only; developers Dev and QA) |
| Employee, Manager, Admin | None – no viewer (Phase 2) | – |

##### 3.1.3.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-ADM-111, 112, 115, 116 |
| BRD business / validation rules | BR-ADM-02 |
| BRD NFRs | NFR-09, NFR-SUP-04, NFR-SUP-05 |
| UX | None |
| Decisions | D-98, D-101, D-111 (5), D-188 |
| Related functions – depends on | ADM0040 |
| Related functions – used by | Every module function (step names in each module document); ADM0060 |

##### 3.1.3.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 3.1.3.5 Solution approach

###### 3.1.3.5.1 Design description

The [Write activity log entries for operations, jobs and events] function covers these activities:

1. Write entry, step and exit records
2. Log jobs and events
3. Mask by allow-list
4. Ship and keep

**Write entry, step and exit records**

1. The service template's logging component writes the standard log record of Part01 §10.3 as one JSON line to standard output: `event_type` entry, step or exit; `module`, `operation` (API id), `process` (API id, job id or event type, anchor §6.4), `user_id`, `correlation_id` (flow reference), trace ids, and on exit `result` (success, refused or error with the error code) and `duration_ms`.
2. Step records use the step names of each module document (for example `validated`, `approver-resolved`, `saved`, `outbox-written`, `committed`, `rolled-back`), so the flow reads step by step (anchor §6.4).
3. The gateway writes the access record of every request (method, route template, status, duration, user, flow reference) and its own session events (session start and end, back-channel logout, refused route) – Part01 §10.4.

**Log jobs and events**

1. A job writes `job-start`, `job-step` and `job-end` with counts (FR-ADM-112); the AMS outbox relay writes `event-published`; a consumer writes `event-consumed` with the outcome, including `ignored` for duplicates and stale versions (anchor §6.2, §6.4).

**Mask by allow-list**

1. Only allow-listed fields are logged: ids (Employee Id, record ids), statuses, codes, counts, outcomes, durations. Request and response bodies, query values, sensitive attributes (D-71), hourly wage rates, salary amounts, free-text remarks, search text, passwords, temporary passwords, tokens, cookies and session secrets are never logged (FR-ADM-115, Part01 §10.8).
2. The collector applies masking rules as a second line of defence (Part01 §10.1); log review for unmasked values is part of security testing (NFR-SUP-04).

**Ship and keep**

1. The collector ships the records to the log store; it buffers when the store is down, and a logging failure never fails the business operation (Part01 §8.2 row 14).
2. Retention: 90 days in Production, 14 days in Dev and QA, set in the log store (FR-ADM-116, Part01 §10.8). Read by IT operations only.

###### 3.1.3.5.2 Design notes

1. **No new trust boundary for log shipping (D-188).** Shipping to the collector is cluster-internal (Part01 §8.2 row 14, §10.1); its risks – personal data in logs – are controlled at the source by the allow-list and in the collector by masking.
2. **Level policy.** INFO in Production for entry, step and exit; WARN for refused requests and retried failures; ERROR with the stack trace in the log only (never to the user); DEBUG in Dev only (Part01 §10.3, §10.4).
3. **Volume.** About 100 users: entry, steps and exit give roughly 5 to 10 records per operation; sizing is part of the observability standard and of OI-P03M4-01 (Part01 §17).

###### 3.1.3.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant GW as API gateway
  participant S as Module service
  participant C as Telemetry collector
  participant L as Log store
  GW->>C: Access record (flow reference, route, status, duration)
  S->>C: entry
  S->>C: step records (named steps)
  S->>C: exit with result and duration
  C->>C: Masking rules (second line)
  C->>L: Store (90 days Production)
```

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Gateway → collector | Access record of the request | – |
| 2 | Service → collector | Entry, named steps, exit with result and duration | – |
| 3 | Collector | Second-line masking, environment labels | Buffered if the store is down |
| 4 | Collector → log store | Records | Kept 90 days in Production |

###### 3.1.3.5.4 Frontend

None.

###### 3.1.3.5.5 Backend

No API. Logging component of the service template; gateway access and session logging (configuration).

###### 3.1.3.5.6 Database

None – the log store is part of the logging platform (Part01 §10.1), not a PMS database.

###### 3.1.3.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-ADM-02 – no unmasked values | Logging component, collector | – | – | – |
| Part01 §8.2 row 14 – log platform down | Collector | – | – | Buffered; operation unaffected |

###### 3.1.3.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API; log search for IT operations only (Part01 §10.8) |
| Sensitive fields | None logged (allow-list) |
| Masking (UI / API response) | Allow-list at the source, masking rules in the collector |
| Encryption (in transit / at rest / field-level) | Cluster-internal transport; log store storage per the platform |
| Logging rule | This function is the logging rule |
| Threat review – TB-2 gateway → service | R: action without a trace – entry and exit records for every operation, flow reference on every record; I: personal data in logs – allow-list and collector masking |

###### 3.1.3.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Every operation, job, event | None (C-05); alerts to IT operations per Part01 §10.7 are operational | Entry, steps, exit | None |

###### 3.1.3.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| ADM0030-S01 | Follow an approval | Positive | FR-ADM-111, 113 | Manager approves attendance | AMS entry, steps, exit and SMS `event-consumed` with the same flow reference, in time order | End-to-end |
| ADM0030-S02 | Job run | Positive | FR-ADM-112 | Nightly reconciliation | `job-start`, steps, `job-end` with counts | Integration |
| ADM0030-S03 | No personal data | Negative | FR-ADM-115, NFR-SUP-04 | Employee submits a profile with date of birth and address | Log shows Employee Id and status only | Security test (log review) |
| ADM0030-S04 | Log store down | Failure | Part01 §8.2 row 14 | Log store unavailable | Operations succeed; records arrive after recovery | Integration |
| ADM0030-S05 | Retention | Positive | FR-ADM-116 | Production record older than 90 days | No longer kept | Operational acceptance |

##### 3.1.3.6 Notes, issues & assumptions

1. Reference: OI-P01a-05 (service template) – the logging component is part of it; Part01 §17 sizing with OI-P03M4-01.

#### 3.1.4 ADM0040 – Create and carry the flow reference (Module: ADM, Approved)

##### 3.1.4.1 Purpose, trigger and conditions

Each user action and each job run gets one flow reference, carried through every module, operation and event it triggers, so all its activity and audit entries can be read in sequence (FR-ADM-113, Part01 §10.5).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | A browser request reaches the gateway; a job run starts; a service receives an internal call or an event |
| Pre-conditions | None |
| Post-conditions | The flow reference is on the request, every downstream call (`X-Flow-Ref`), every event envelope (`flowRef`), every log record, audit entry and error body, and on the response to the browser |

##### 3.1.4.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (gateway, services, SMS job) | Create or pass on | The request, event or job run |
| Employee, Manager, Admin | See it only in system error messages (ADM0050) | Own request |

##### 3.1.4.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-ADM-113, 114 |
| BRD business / validation rules | – |
| BRD NFRs | NFR-09, NFR-SUP-05 |
| UX | SCR-SH-00 (system error with reference) |
| Decisions | D-101, D-111 (5), D-187, D-188 |
| Related functions – depends on | – |
| Related functions – used by | ADM0010, ADM0030, ADM0050, ADM0060; every module function; AMS0090 (event envelope), SMS0080, SMS0090 (continue it), SMS0100 (one per run) |

##### 3.1.4.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 3.1.4.5 Solution approach

###### 3.1.4.5.1 Design description

The [Create and carry the flow reference] function covers these activities:

1. Create at the gateway
2. Carry on calls and events
3. Create for jobs and missing references
4. Link sign-in and security events

**Create at the gateway**

1. For every request from the browser the gateway creates a new flow reference and ignores any `X-Flow-Ref` the browser sends (D-188), so a user cannot choose or reuse a reference and nothing from the browser enters the logs as a correlation id. One user action is one request, bulk actions included (Part01 §10.5); a dashboard with four cards gives four references, one per card call.
2. Format (Part01 §10.5): 12 characters in three groups of four joined by `-` (14 characters stored, Part03 anchor §2.5), upper-case letters and digits without look-alikes (no 0, O, 1, I, L), from a random source; for example `7K2M-QX9D-4TBR`.
3. The gateway sends it to the service in `X-Flow-Ref` with `traceparent`, and returns it to the browser in the `X-Flow-Ref` response header.

**Carry on calls and events**

1. A service reads `X-Flow-Ref` into its request context and sends it on every call it makes, relayed user token or service token (Part01 §9.9); it writes it in every log record, audit entry and error body (`flowRef`, anchor §6.3).
2. The AMS outbox row stores the flow reference of the approving or reopening request and the relay puts it in the event envelope `flowRef` (anchor §6.2); the SMS consumer continues that reference for its steps and audit entries, so the approval and the salary generation read as one flow (FR-ADM-113).

**Create for jobs and missing references**

1. The SMS job creates one reference per run of JOB-CMN-01 and uses it for every step, call and audit entry of the run (Part01 §10.5).
2. A service that receives an internal call without a valid `X-Flow-Ref` (missing or not in the format) creates a new one and logs a WARN record `flow-ref-missing` with the caller; the call itself is not refused.

**Link sign-in and security events**

1. The identity provider's pages are reached without the gateway's API path, so sign-in, set password and change password have no flow reference. The gateway's `session-start` record after the sign-in callback carries both the flow reference of the callback request and the identity-provider session id (`sid`); identity-provider security events carry the user and `sid` (AUTH0060). Together they link a session to its security events by user, session id and time.

###### 3.1.4.5.2 Design notes

1. **Why the browser value is ignored (D-188).** A browser-chosen reference could be used to mix one's own records into another flow or to inject text into logs; a retry by the user is a new action with a new reference, which matches FR-ADM-113 (one reference per user action).
2. **Trace context is separate.** `traceparent` (W3C) is for the tracing tools; the flow reference is the short, readable key users quote (Part01 §10.5).

###### 3.1.4.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant B as Browser
  participant GW as API gateway
  participant A as AMS
  participant BR as Broker
  participant S as SMS
  B->>GW: Approve attendance (any X-Flow-Ref ignored)
  GW->>GW: Create flow reference 7K2M-QX9D-4TBR
  GW->>A: Request with X-Flow-Ref and traceparent
  A->>A: Logs and audit with the reference, outbox row with it
  A-->>GW: Response with X-Flow-Ref
  GW-->>B: Response with X-Flow-Ref
  A->>BR: Event with flowRef 7K2M-QX9D-4TBR
  BR->>S: Deliver event
  S->>S: Logs and audit with the same reference
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | Gateway → service | Any API | Header on the call |
| 2 | Event | AMS → SMS | INT-01, INT-02 envelope `flowRef` | Stored with the outbox row |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Browser → gateway | User action | Browser value ignored |
| 2 | Gateway | Create reference | New reference |
| 3 | Gateway → AMS | Request with `X-Flow-Ref`, `traceparent` | AMS logs and audits with it, outbox row keeps it |
| 4 | AMS → gateway → browser | Response with `X-Flow-Ref` | Shell keeps it for error messages |
| 5 | AMS → broker → SMS | Event with `flowRef` | SMS continues the same reference |

###### 3.1.4.5.4 Frontend

The shell's API client reads `X-Flow-Ref` (and `flowRef` in error bodies) for ADM0050; it never sends one.

###### 3.1.4.5.5 Backend

No API. Gateway configuration (create, ignore inbound, add header); request-context, outbound-call and outbox handling in the service template.

###### 3.1.4.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| AUDIT_ENTRY, OUTBOX_EVENT (ams), RECONCILIATION_RUN (sms) | C | `flow_ref` column, as defined in their data-model documents |

###### 3.1.4.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-ADM-113 – missing or malformed on an internal call | Service | – (WARN `flow-ref-missing`) | – | New reference created; call continues |

###### 3.1.4.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | Not applicable |
| Sensitive fields | None – the reference is random and holds no data |
| Masking (UI / API response) | Not needed |
| Encryption (in transit / at rest / field-level) | As the request |
| Logging rule | Reference on every record |
| Threat review – TB-1 browser → gateway | T and R: forged or reused reference – browser value ignored, new reference per request (D-188) |

###### 3.1.4.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Every request, event, job run | None (C-05) | `correlation_id` on every record; WARN `flow-ref-missing` | `flow_ref` on every entry |

###### 3.1.4.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| ADM0040-S01 | Across modules | Positive | FR-ADM-113 | Attendance approval creates a salary record | AMS and SMS records and audit entries share one reference | End-to-end |
| ADM0040-S02 | Browser sends a reference | Negative | D-188 | Request with `X-Flow-Ref: AAAA-AAAA-AAAA` | Gateway creates a new one; logs show only the new one | API |
| ADM0040-S03 | Job run | Positive | Part01 §10.5 | Nightly reconciliation | One reference on every step and audit entry of the run | Integration |
| ADM0040-S04 | Internal call without reference | Edge | FR-ADM-113 | Call without `X-Flow-Ref` | New reference, WARN `flow-ref-missing` | Component |
| ADM0040-S05 | Format | Positive | Part01 §10.5 | Any created reference | Three groups of four from the allowed characters | Component |

##### 3.1.4.6 Notes, issues & assumptions

1. None.

#### 3.1.5 ADM0050 – Show "Reference: <flow reference>" in system error messages (Module: ADM, Approved)

##### 3.1.5.1 Purpose, trigger and conditions

When a system error is shown to a user, the message includes "Reference: <flow reference>" so the user can quote it to support (FR-ADM-114, UX SCR-SH-00 "System error").

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | A response with a SYS error (500 or 503) or a gateway error GW-… of the system kind (§5.6), on any screen or dashboard card |
| Pre-conditions | The response carries `flowRef` in its body or `X-Flow-Ref` in its header |
| Post-conditions | Error panel or message with Retry and "Reference: <flow reference>"; the menu stays usable |

##### 3.1.5.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee, Manager, Admin | Read the reference of their own failed request | Own request |

##### 3.1.5.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-ADM-114; FR-CMN-008 (card fails on its own) |
| BRD business / validation rules | – |
| BRD NFRs | NFR-09 |
| UX | SCR-SH-00 (System error state); every UX summary §7 system-error state |
| Decisions | D-101, D-105, D-124, D-188 |
| Related functions – depends on | ADM0040 |
| Related functions – used by | SH0010 to SH0040 and every module screen (shared API client, anchor §6.5) |

##### 3.1.5.4 Navigation & prototype reference

**Navigation:** Any screen → error panel in the content area (or in a dashboard card) with Retry

**Prototype:** `docs/01-ux/mockups/html/scr-sh-00*.html` (mockup control "system error with reference")

##### 3.1.5.5 Solution approach

###### 3.1.5.5.1 Design description

The [Show "Reference: <flow reference>" in system error messages] function covers these activities:

1. Read the reference
2. Show it with the message

**Read the reference**

1. The shell's shared API client (anchor §6.5) maps every 5xx response and every GW-… system code to the system-error state and takes the reference from the error body `flowRef`, or from the `X-Flow-Ref` header when the body is not a PMS error body (for example an error produced by the edge).

**Show it with the message**

1. The content area, or the failing dashboard card, shows the generic system message of the screen's UX summary, the Retry button and the line "Reference: <flow reference>"; the rest of the page and the menu stay usable (FR-CMN-008).
2. Validation (400), business-rule (422), conflict (409) and no-access (403, 404 with ACC) responses show their own messages without the reference line (anchor §6.3, §6.5); the reference is still in their bodies for support.
3. When no response arrived at all (gateway or network unreachable), there is no reference to show: the panel shows the generic message and Retry without the reference line (open item OI-P02M5-01 on the wording).

###### 3.1.5.5.2 Design notes

1. The reference is shown as plain text that can be selected and copied; it is never put in the page address.

###### 3.1.5.5.3 Sequence & orchestration

None beyond the request itself – see ADM0040.

###### 3.1.5.5.4 Frontend

| Item | Detail |
| --- | --- |
| Screen behaviour | Shared error-panel component (anchor §6.5) with message, Retry and the reference line; used by every screen and card |
| Client-side validation | None |
| State handling | The reference belongs to the failed request only; Retry is a new request with a new reference |
| Reusable components | Error panel, toast (anchor §6.5) |

###### 3.1.5.5.5 Backend

None – every service and the gateway already return `flowRef` in error bodies and `X-Flow-Ref` in headers (ADM0040, anchor §6.3).

###### 3.1.5.5.6 Database

None.

###### 3.1.5.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-ADM-114 | UI | `<MOD>-SYS-…`, GW-… (system kind) | 500, 502, 503, 504 | Screen's generic message + "Reference: <flow reference>" |
| – no response | UI | – | – | Generic message without the reference line (OI-P02M5-01) |

###### 3.1.5.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | Not applicable |
| Sensitive fields | None – the error body never holds personal or confidential values or stack traces (anchor §6.3) |
| Masking (UI / API response) | Not needed |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | – |
| Threat review – TB-1 | I: internal details in error messages – `detail` without personal data or stack traces (anchor §6.3); stack only in the log |

###### 3.1.5.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| System error shown | None (C-05) | The failed operation's exit record with `error` and code | None |

###### 3.1.5.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| ADM0050-S01 | Save fails | Positive | FR-ADM-114 | Save returns 503 with flowRef | Message, Retry and "Reference: 7K2M-QX9D-4TBR"; that reference finds the flow in the log store | End-to-end |
| ADM0050-S02 | One card fails | Positive | FR-CMN-008 | SMS card returns 500 | Only that card shows the panel with its reference | UI |
| ADM0050-S03 | Validation error | Negative | Anchor §6.3 | 400 response | Field messages, no reference line | UI |
| ADM0050-S04 | No response | Edge | OI-P02M5-01 | Gateway unreachable | Generic message and Retry, no reference line | UI |

##### 3.1.5.6 Notes, issues & assumptions

1. Open item OI-P02M5-01 (§6.2): wording of the system-error message when no reference exists.

#### 3.1.6 ADM0060 – Log refused requests (Module: ADM, Approved)

##### 3.1.6.1 Purpose, trigger and conditions

Every refused request – access outside the role or data scope (FR-UM-015), and validation or business-rule refusals – is logged with the real reason, the user and the flow reference, while the user sees only the neutral or rule message (FR-ADM-117, D-99).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The gateway refuses a route for the role; a service refuses a record outside the data scope or not found, a validation, a business rule or a version conflict |
| Pre-conditions | Flow reference known (ADM0040) |
| Post-conditions | One WARN record with `event_type` `refused` (access) or the operation's exit record with `result` refused and the error code (validation, business rule, conflict) |

##### 3.1.6.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (gateway, services) | Write | The refused request |
| IT operations; Security / IT owner | Read through log search, dashboard and alert | All |

##### 3.1.6.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-ADM-117, FR-UM-015 |
| BRD business / validation rules | BR-UM-04, BR-ADM-02 |
| BRD NFRs | NFR-03, NFR-SUP-02 |
| UX | SCR-SH-00 (No access) |
| Decisions | D-99, D-101, D-124, D-188 |
| Related functions – depends on | ADM0030, ADM0040, UM0060 |
| Related functions – used by | UM0070; KPI "refused requests by role and route" and the sign-in security alert (Part01 §10.6, §10.7) |

##### 3.1.6.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 3.1.6.5 Solution approach

###### 3.1.6.5.1 Design description

The [Log refused requests] function covers these activities:

1. Log access refusals with the real reason
2. Log rule refusals on exit

**Log access refusals with the real reason**

1. Gateway: a route the role may never use (Part01 §9.7) is refused with 403 and the module's `<MOD>-ACC-002` body (anchor §6.3) and logged as `refused` with reason `role-not-allowed`, the route template and the role.
2. Service: a record outside the data scope and a record that does not exist both return the same neutral 404 `<MOD>-ACC-001` body (D-99); the log record holds the real reason – `out-of-scope` or `not-found` – with the record type and id, the user and the role. An operation the role may not use that reached the service returns 403 `<MOD>-ACC-002` with reason `role-not-allowed`.
3. The access reason codes are fixed: `role-not-allowed`, `out-of-scope`, `not-found`. Self-approval (BR-CMN-08) is a business-rule refusal of the module, logged as in the next activity.

**Log rule refusals on exit**

1. Validation (400), business-rule (422) and version-conflict (409) refusals are logged on the operation's exit record with `result` refused and the error code, which names the VR or BR id (anchor §6.3); field values are never logged.

###### 3.1.6.5.2 Design notes

1. **The response never tells, the log always tells.** The neutral response is the same for "not found" and "out of scope"; only the log record distinguishes them (FR-UM-015, D-99).
2. **Monitoring.** Refused access records feed the KPI and the sign-in security alert of Part01 §10.6, §10.7 (threshold after the first month).

###### 3.1.6.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant B as Browser
  participant GW as API gateway
  participant S as Module service
  participant C as Log platform
  B->>GW: Request
  alt Route not allowed for the role
    GW->>C: refused, role-not-allowed
    GW-->>B: 403 with MOD-ACC-002
  else Route allowed
    GW->>S: Request
    S->>S: Data-scope query (UM0060)
    alt Outside scope or not found
      S->>C: refused, out-of-scope or not-found
      S-->>B: 404 with MOD-ACC-001 (neutral)
    else Rule refused
      S->>C: exit, refused, error code
      S-->>B: 400, 409 or 422 with the message
    end
  end
```

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Browser → gateway | Request | – |
| 2 | Gateway | Route check per role | Not allowed: 403, record `role-not-allowed` |
| 3 | Gateway → service | Request | – |
| 4 | Service | Data-scope query | Outside or missing: same 404, record with the real reason |
| 5 | Service | Validation or rule | Refused: exit record with the code |

###### 3.1.6.5.4 Frontend

The shell shows the no-access page for 403 and for 404 with an ACC code (UM0070), and field or form messages for 400, 409 and 422 (anchor §6.5).

###### 3.1.6.5.5 Backend

No API. Gateway route policy and refusal logging (configuration); refusal logging in the service template's error handling.

###### 3.1.6.5.6 Database

None.

###### 3.1.6.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-UM-04 – route for the role | Gateway / service | `<MOD>-ACC-002` | 403 | "You don't have access to this page." |
| BR-UM-04 – record outside scope or missing | Service | `<MOD>-ACC-001` | 404 | "You don't have access to this page." |
| VR / BR rules | Service | `<MOD>-VAL-…`, `<MOD>-BUS-…`, `<MOD>-CON-001` | 400, 422, 409 | BRD / UX message |

###### 3.1.6.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | This function logs the outcome of the checks of UM0060 |
| Sensitive fields | None logged – ids, role, route, reason and code only |
| Masking (UI / API response) | Neutral response (no record data, existence not revealed) |
| Encryption (in transit / at rest / field-level) | As the request |
| Logging rule | WARN for access refusals; exit record for rule refusals |
| Threat review – TB-2 gateway → service | E: access outside the role or scope – refused and logged with the real reason; R: refusal without a trace – flow reference and user on every record; I: existence of records – same 404 for both cases |

###### 3.1.6.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Request refused | None (C-05); alert to the Security / IT owner above the threshold (Part01 §10.7) | `refused` with reason, user, role, route or record type and id; or exit with `result` refused and code | None (nothing changed) |

###### 3.1.6.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| ADM0060-S01 | Employee opens an Admin page | Positive | FR-ADM-117 | Employee requests an Admin route | 403; log `refused`, `role-not-allowed`, user and route | API |
| ADM0060-S02 | Manager opens a non-report's attendance | Positive | FR-UM-015, D-99 | M1 requests C's attendance | Same 404 as a missing id; log `out-of-scope` | API |
| ADM0060-S03 | Missing record | Positive | D-99 | Unknown id | Same 404; log `not-found` | API |
| ADM0060-S04 | Business rule | Positive | FR-ADM-117 | Submit refused by a BR rule | Exit record `refused` with the BUS code; no field values | API |

##### 3.1.6.6 Notes, issues & assumptions

1. None.

### 3.2 Master data

Need-basis result: **Not applicable in the POC – Phase 2 (D-57).** No business value is changeable by the Admin: each is fixed by an approved decision and changes only through a release or a deployment setting (PMS-BRD-M5-SUP §4, D-97, OI-05 closed). The fixed values are listed as deployment settings in §5.5. Employee master data is EIMS (PMS-HLD-Part02-M1-EIMS).

| Function | Purpose | POC result |
| --- | --- | --- |
| Manage valid values (lookup / code tables) | Dropdown and status values | Not applicable – values fixed in the contracts and BRD (e.g. leave types, D-04); Phase 2 |
| Manage configuration parameters | Business thresholds changeable without deployment | Not applicable – deployment settings (§5.5, D-97); Phase 2 Admin configuration screen |
| Manage business calendar / holidays | Non-working days | Not applicable – not required by the BRD set |
| Master data loader | File-based bulk load | Not applicable – employees are onboarded one by one (EIMS0020) |
| Audit viewer | Screen for audit and activity log | Phase 2 (PMS-BRD-M5-SUP §3.1); POC uses ADM0020 and log search |
