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

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§2 approved (D-187) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§2 approved (D-187) |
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
| ADM0010 | Write audit log entries for every data change (FR-ADM-101 to 104) | ADM | Backend process (rule in every service) | – | POC | Not started |
| ADM0020 | Extract a record's audit history on request (FR-ADM-105) | ADM | Configuration (operations procedure) | – | POC | Not started |
| ADM0030 | Write activity log entries for operations, jobs and events (FR-ADM-111, 112, 115, 116) | ADM | Backend process (rule in every service and the gateway) | – | POC | Not started |
| ADM0040 | Create and carry the flow reference (FR-ADM-113) | ADM | Backend process | – | POC | Not started |
| ADM0050 | Show "Reference: <flow reference>" in system error messages (FR-ADM-114) | ADM | Screen | SCR-SH-00 and every screen | POC | Not started |
| ADM0060 | Log refused requests (FR-ADM-117) | ADM | Backend process | – | POC | Not started |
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
