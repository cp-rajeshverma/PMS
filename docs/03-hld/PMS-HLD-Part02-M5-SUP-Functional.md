# PMS – HLD Part02-M5: Supporting Modules (SUP) Functional Design

Document ID: PMS-HLD-Part02-M5-SUP-Functional-v1.4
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
| 1.0 | 0.3 | 04-Dec-2026 | Rajesh Verma | §4.1 drafted: overview and requirement map, role catalogue, INT-08 operations API-UM-01 to 07 named by role; UM0010 create or take over; UM0020 `pmsadmin` from the realm configuration with a temporary initial password from the secret store; UM0030 to UM0050 identity-provider steps with end of all sessions; UM0060 gateway route policy from the anchor §7.1 roles plus service checks in the query; UM0070 no-access page decided by the server (D-189) |
| 1.0 | 0.4 | 04-Dec-2026 | Rajesh Verma | §4.2 drafted: responsibility matrix, user categories, identity-provider parameters, gateway session endpoints API-AUTH-01 to 06; AUTH0010 sign-in with the BR-AUTH-02 message order; AUTH0020 set password as a required step; AUTH0030 change password on one identity-provider page with the current password through the PMS identity-provider extension; AUTH0040 idle and absolute limits ending the gateway and identity-provider session, back-channel logout relayed between gateway instances; AUTH0050 log out; AUTH0060 events in the identity-provider store and the log store, 90 days (D-190) |
| 1.0 | 0.5 | 05-Dec-2026 | Rajesh Verma | §4.3 NM and §4.4 DM Phase 2 stubs; §5 NFR summary, API inventory (API-UM-01 to 07, API-AUTH-01 to 06), no events or jobs, deployment settings, error catalogue with six GW codes and no SUP codes; §6 future scope, open items OI-P02M5-01 and 02, requirements handed to PMS-HLD-Part03-M5-SUP, items brought forward (a) to (f) and OI-P02-01; all sections drafted (D-191) |
| 1.0 | 0.6 | 05-Dec-2026 | Rajesh Verma | Correction found while modelling the data: USER_ACCOUNT `created` audit entry holds the role only (no enabled value), as the EIMS audit list (PMS-HLD-Part03-M1-EIMS, D-144) – UM0010 database and audit cells (D-193) |
| 1.0 | 0.7 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): forward references to the written data-model document and current revisions |
| 1.0 | 0.8 | 09-Dec-2026 | Rajesh Verma | Open item OI-P02M5-01 prepared for the business in PMS-HLD-Open-Items-Note §1 (recommendation A, decision by 10 Dec 2026); still open (D-196) |
| 1.0 | 0.9 | 09-Dec-2026 | Rajesh Verma | Alignment with the 12 standards (D-198 to D-209): OI-P02M1-01 closed (D-201, STD-DB-24); audit history extract procedure is STD-OBS-23 to 25 (D-210) |
| 1.0 | 0.10 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): approved texts for the no-reference, too-many-requests and too-large messages; OI-P02M5-01 closed |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Change for v1.1 (D-218): ROLE-ADM and UM0060 Admin data scope include the salary exception of D-214 (BR-SMS-14), scenario UM0060-S06; §2.1 BRD reference updated to v1.1 (D-217) |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change for v1.2 (D-227): AUTH0010 – a locked account gets the generic message, count and lock rules, standing help text, disabled accounts never counted (BR-AUTH-01, 02, 05; D-223, D-224), scenarios AUTH0010-S07 to S09; UM0040 clears lock and count before disabling, scenarios UM0040-S04, S05; BR-AUTH-05, BR-AUTH-06 and FR-AUTH-025 coverage; JOB-SUP-01 met by the log-store retention (§5.4); §2.1 BRD reference updated to v1.5 (D-225) |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Re-baselined with the HLD set for v1.3 (D-229): BRD reference updated to v1.6; no design change |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Change request (D-234), draft – the pre-build fixes of QR-015 (D-232, D-233): Password policy "does not contain the Employee Id" in §4.2.3, AUTH0020 and §5.5, scenario AUTH0020-S03 (QF-017); AUTH0040 one expiry message for every ended session, scenario S06 (QF-045); Admin data scope of the SMS exception (QF-011) |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§2 approved (D-187); §3 ADM0010–ADM0060 approved (D-188); §4.1 UM0010–UM0070 approved (D-189); §4.2 AUTH0010–AUTH0060 approved (05-Dec-2026, D-190); §4.3–§6 approved, all sections reviewed (D-191); audit cells corrected (D-193) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§2 approved (D-187); §3 ADM0010–ADM0060 approved (D-188); §4.1 UM0010–UM0070 approved (D-189); §4.2 AUTH0010–AUTH0060 approved (05-Dec-2026, D-190); §4.3–§6 approved, all sections reviewed (D-191); audit cells corrected (D-193) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Business analyst | | | |
| Security lead | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction: Function design

This document describes the high-level solution approach for the supporting system functions common to all functional modules (EIMS, AMS, LMS, SMS and the shell): user and access management, authentication and session, and the POC part of the admin functions – audit log, activity log and flow reference. Architecture-wide decisions, including the authentication and authorization architecture (Part01 §9) and the logging architecture (Part01 §10), are in PMS-HLD-Part01; cross-module flows and common design conventions are in the Part02 anchor. Neither is repeated here.

SUP is designed on a need basis (PMS-BRD-M5-SUP §3, D-57, D-98): where the identity provider, the API gateway or the logging platform provides a capability, this document records that and designs only the PMS side – configuration, calls and rules. SUP has no service and no database of its own: its functions are realised by the identity provider, the API gateway, the shell and a rule that every module service follows.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids UM0010 to UM0070, AUTH0010 to AUTH0060 and ADM0010 to ADM0060 as in the anchor §4 (D-123); they replace the typical function list of the SUP template (UM0010 Manage user … UM0110 Manage delegation), which does not fit the need-basis scope. Each function uses the per-function chapter of the Part02 module template §3.2.1 (D-38), with no appendix copy.
- API references use `[API-<MOD>-nn : METHOD /<ctx>/<resource> (Purpose : …)]`, rolled up in §5.2. The identity-provider admin operations of INT-08 get the ids API-UM-nn and endpoints named by role (identity-provider admin interface, `/idp-admin/…`); the product mapping is in the design notes only.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-UM, FR-AUTH, FR-ADM, VR-AUTH, BR-AUTH, BR-UM, BR-ADM, BR-CMN, FR-CMN, NFR-SUP, SCR-SH, UJ-SH) and not restated. The design is technology-neutral: identity provider, API gateway, edge, broker and logging platform are named by role (Part01 §2); product-specific configuration stays in the design notes (SUP template guidance).
- Cross-module flows XF-01 (onboarding and account creation) and XF-09 (account changes ending sessions) stay in the Part02 anchor §5; the chapters here design only the SUP steps. The EIMS side – the transaction that holds every UM call, the order of the identity-provider call and the commit, and recovery (D-132 to D-134) – is designed in PMS-HLD-Part02-M1-EIMS and is referenced, not repeated.
- The shell functions SH0010 to SH0040 stay designed in the anchor (§5.5, §6.5, D-123). SUP designs only what they call: UM0070 (no-access page), ADM0050 ("Reference:" in system errors) and AUTH0050 (log out from the user menu).
- The data side – identity-provider data, the common audit entry, any gateway session store – belongs to PMS-HLD-Part03-M5-SUP-Datamodel; requirements handed to it are listed in §6.3.
- Need-basis results only, each with its heading and phase: ADM master data and Admin configuration (§3.2, Phase 2, D-57, D-97), notification management (§4.3, Phase 2, C-05), document management (§4.4, Phase 2).
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Every diagram keeps a text-version table.

**Settled in this document (D-187).**

- **UM realisation (prompt item (a)).** There is no SUP service. UM0010 to UM0050 are operations of the identity provider's admin interface (INT-08), called directly by the EIMS service with its user-management service client inside the EIMS local transaction (Part01 §8.2 row 9, §9.2; D-132 to D-134). This document designs the PMS side of INT-08: the operations, their order, the take-over rule and the error mapping. The operations get API ids API-UM-nn in §4.1 and are recorded in the anchor §7.1 INT-08 row at close-out. Idempotency is by Employee Id (Part01 §8.5): create is "create or take over", and setting the role, enabling or disabling, and ending sessions give the same result when repeated. A repeated reset replaces the unseen temporary password (D-134).
- **Ending sessions and OI-P02-01, identity-provider side (prompt item (b)).** UM0030 (reset), UM0040 (disable) and UM0050 (role change) each finish by ending all of the user's sessions at the identity provider. The identity provider sends a back-channel logout for each session to the gateway. The gateway instance that receives it drops the session and relays the logout to its peer instances (Part01 §9.3, §9.5). A session missed by the relay fails at its next token refresh, so it lasts at most one access-token lifetime (5 minutes, D-111). Take-over rule of UM0010: when the identity provider answers a create with "user exists", UM0010 finds the account by user name and sets the chosen role, a new temporary password and the enabled state, clears any lock and ends any sessions, so the account is as if newly created (D-132). With D-132 to D-134 on the EIMS side, this closes OI-P02-01. The restore case, OI-P02M1-01, is closed by D-201 (docs/04-standards/PMS-STD-04-Database-and-Data.md, STD-DB-24).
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
| 1 | PMS-BRD (anchor) – §4 roles and data scope, BR-CMN-06, BR-CMN-07, BR-CMN-19, INT-08, NFR-03, NFR-05, NFR-09; PMS-BRD-M5-SUP – §3 need basis, §4 fixed business values, §5 FR-UM-001 to 015, §6 FR-AUTH-001 to 030, §8 FR-ADM-101 to 117, §10 rules, §11 data, §12 NFR-SUP-01 to 05; PMS-BRD-M1-EIMS (FR-EIMS-005, 010, 012, 016, 018, 040, 041) | v1.6, approved baseline (D-231) |
| 2 | UX Journey Index and UX Summaries SCR-SH-00 (layout, user menu, no-access and system-error pages), SCR-SH-01 (sign in), SCR-SH-02 (set and change password); mockups `docs/01-ux/mockups/html/scr-sh-00*.html` to `scr-sh-02*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-187; ADR-003 (identity provider issues tokens and holds passwords), ADR-004 (gateway holds the user tokens), ADR-005 (edge gateway with WAF) |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Integration catalogue §8.2 (rows 9, 12, 13, 14), resilience defaults §8.5, authentication and authorization §9.1 to §9.10, logging and observability §10.1 to §10.8, security guidelines and OWASP mapping §16 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.10 | Principles and patterns catalogue; ADR register; open items OI-P01a-05 (service template), OI-P01a-07, OI-P01a-11 (reference only) |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.14 | Function index §4, XF-01 and XF-09 (§5.1, §5.9), API, error, audit, activity-log and frontend conventions (§6), INT-08 row (§7.1), open item OI-P02-01 (§10.1) |
| 4 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.16 | Caller of UM0010 to UM0050 inside the EIMS transaction (EIMS0020, EIMS0040 to EIMS0060; D-132 to D-134); temporary password (EIMS0030); USER_ACCOUNT audit entries; OI-P02M1-01 |
| 5 | PMS-HLD-Part02-M2-AMS v1.0 rev 0.12, M3-LMS v1.0 rev 0.8, M4-SMS v1.0 rev 0.10 | Latest depth; how every function references UM0060, UM0070 and ADM0010 to ADM0060 (step names, threat-review rows) |
| 6 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12 and PMS-HLD-Part03-M5-SUP-Datamodel | Identity-provider data not modelled by PMS (§2.2), user references (§2.3), common AUDIT_ENTRY (§2.5), classification (§6), retention (§7) |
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
| UM0010 | Create the user account at onboarding (FR-UM-001, 002; INT-08) | UM | Backend process (identity-provider admin operations) | – | POC | Approved |
| UM0020 | Set up the PMS Administrator account at installation (FR-UM-004, 005) | UM | Configuration | – | POC | Approved |
| UM0030 | Replace the password with a temporary one, clear the lock and end sessions (FR-UM-006) | UM | Backend process (identity-provider admin operations) | – | POC | Approved |
| UM0040 | Disable the account and end sessions on deactivation (FR-UM-003, 007) | UM | Backend process (identity-provider admin operations) | – | POC | Approved |
| UM0050 | Change the role and end sessions (FR-UM-010, 011) | UM | Backend process (identity-provider admin operations) | – | POC | Approved |
| UM0060 | Check role and data scope on every request (FR-UM-013, 014) | UM | Backend process (gateway and every service) | – | POC | Approved |
| UM0070 | Return the neutral no-access response and page (FR-UM-015) | UM | Screen | SCR-SH-00 | POC | Approved |
| AUTH0010 | Sign in (FR-AUTH-001 to 008, 014) | AUTH | Screen (identity-provider page) | SCR-SH-01 | POC | Approved |
| AUTH0020 | Set password at first sign-in or after a reset (FR-AUTH-006, 010, 012, 013, 015) | AUTH | Screen (identity-provider page) | SCR-SH-02 | POC | Approved |
| AUTH0030 | Change my password (FR-AUTH-011, 012, 015, 022) | AUTH | Screen (identity-provider page) | SCR-SH-02 | POC | Approved |
| AUTH0040 | End the session after 30 minutes idle or at the absolute limit (FR-AUTH-020, 021; FR-CMN-016) | AUTH | Backend process (gateway and identity provider) | SCR-SH-01 | POC | Approved |
| AUTH0050 | Log out (FR-AUTH-023) | AUTH | Screen | SCR-SH-00 | POC | Approved |
| AUTH0060 | Record security events (FR-AUTH-030) | AUTH | Backend process (identity provider) | – | POC | Approved |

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
4. Passwords and temporary passwords are never written. A user-account change through EIMS is written as record type USER_ACCOUNT with the Employee Id as record id: `created` (with the role), `role`, `enabled` and `password-reset` – the last without old or new value (FR-ADM-104, D-132 to D-134).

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
2. The request record is closed with the file name and the date. The procedure is a mandatory rule of docs/04-standards/PMS-STD-06-Logging-and-Observability.md (STD-OBS-23 to 25).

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
| Trigger | A response with a SYS error (500 or 503) or a gateway system error GW-SYS-001 or GW-SYS-002 (§5.6), on any screen or dashboard card |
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
3. When no response arrived at all (gateway or network unreachable), there is no reference to show: the panel shows "Something went wrong. Please try again." and Retry without the reference line (D-213).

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
| – no response | UI | – | – | "Something went wrong. Please try again." without the reference line (D-213) |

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
| ADM0050-S04 | No response | Edge | D-213 | Gateway unreachable | Generic message and Retry, no reference line | UI |

##### 3.1.5.6 Notes, issues & assumptions

1. Decided (D-213; OI-P02M5-01 closed): the message when no reference exists is "Something went wrong. Please try again."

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

## 4. Supporting non-functional modules

### 4.1 User & access management

#### 4.1.0 Overview & requirement map

UM owns the user account, its one role and the role and data-scope checks (PMS-BRD-M5-SUP §5). Where each part is mastered:

| Item | Mastered in | Changed by | Read by |
| --- | --- | --- | --- |
| User account – user name (Employee Id or `pmsadmin`), enabled, temporary-password flag, failed-attempt count, lock | Identity provider (ADR-003; not a PMS entity, Part03 anchor §2.2) | EIMS through INT-08 (UM0010, UM0030 to UM0050); the identity provider itself (sign-in, lockout) | Identity provider; IT operations through its console |
| Role (EMPLOYEE, MANAGER, ADMIN) | Identity provider; copy on EMPLOYEE for the directory and rules (D-131) | EIMS through INT-08 (UM0010, UM0050) and its own copy in the same transaction | Every service from the token role claim (Part01 §9.5) |
| Reporting line (Manager Id) | EIMS (BR-CMN-01) | EIMS0040 | Every service through INT-04 (data scope, FR-UM-014) |
| Features, feature elements, user groups, delegation, hierarchy screens | Not applicable in the POC – the menu per role is fixed (FR-UM-012); delegation Future (R-02) | – | – |

| Requirement id | Requirement | Priority | System function | Actor |
| --- | --- | --- | --- | --- |
| FR-UM-001, 002 | One account per employee, created at onboarding; no self-registration | Must | UM0010 (with EIMS0020); AUTH0010 (no registration) | Admin (through EIMS) |
| FR-UM-003 | Account never removed, user name never reused | Must | UM0040; EIMS0030 counter | Admin |
| FR-UM-004, 005 | One PMS Administrator account at installation; not an employee | Must | UM0020 | IT operations |
| FR-UM-006 | Password reset: temporary password, lock cleared, sessions ended | Must | UM0030 (with EIMS0060) | Admin |
| FR-UM-007 | Deactivation: account disabled, sessions ended | Must | UM0040 (with EIMS0050) | Admin |
| FR-UM-010, 011 | One role, chosen by the Admin, effective at next sign-in | Must | UM0050 (with EIMS0040), UM0010 | Admin |
| FR-UM-012 | Menu per role | Must | SH0010 (anchor), from the role claim | All |
| FR-UM-013, 014 | Role and data scope on every request; scope follows the current Manager Id | Must | UM0060 | All |
| FR-UM-015 | Neutral no-access page, attempt logged | Must | UM0070, ADM0060 | All |
| BR-AUTH-05 | Disabled account: generic message, not counted, never locked; disabling clears the lock and the count | Must | AUTH0010, UM0040 | All; Admin |
| BR-AUTH-06 | Admin account action (deactivation, password reset, role change) all-or-nothing when the identity provider cannot be reached | Must | UM0030, UM0040, UM0050 (with EIMS0040, EIMS0050, EIMS0060) | Admin |
| FR-AUTH-025 | A role change ends all the user's sessions; new role from the next sign-in | Must | UM0050 (with EIMS0040), XF-09 | Admin |

**Role catalogue**

| Seq | Role id | Role name | Role type (business / system / external) | Description |
| --- | --- | --- | --- | --- |
| 1 | ROLE-EMP | Employee (identity-provider role EMPLOYEE) | Business | Own records (PMS-BRD §4.2) |
| 2 | ROLE-MGR | Manager (MANAGER) | Business | Own records plus direct reports by the current Manager Id (D-63) |
| 3 | ROLE-ADM | PMS Administrator (ADMIN) | Business | One account (UM0020); all EIMS employee master data; the top-level employee's records for review and decision only (D-58); as an exception, salary records left without an active approver (BR-SMS-14, D-214) |
| 4 | SYS-EIMS, SYS-AMS, SYS-LMS, SYS-SMS, SYS-REC | Service identities | System | As Part01 §9.1; the EIMS user-management client is limited to the INT-08 operations |

**Role × feature matrix.** Not repeated: the menu per role is FR-UM-012 and the UX Journey Index navigation map; the role × action access per module is in PMS-BRD §4.3 and the module BRDs §4.2, and each API's roles are in the anchor §7.1 "Roles" column, which is also the source of the gateway route policy (UM0060).

**INT-08 – identity-provider admin operations.** EIMS calls these operations with the user-management service client (client credentials, Part01 §9.2, §9.9) through the identity provider's admin interface; endpoints are named by role (`/idp-admin/…`), the product mapping is in the design notes of UM0010. Timeouts per Part01 §8.5 (connect 1 s, response 5 s); reads retried up to 2 times, changes never retried automatically (D-132).

| API id | Operation | Method & endpoint (by role) | Idempotent | Used by |
| --- | --- | --- | --- | --- |
| API-UM-01 | Find account by user name | [API-UM-01 : GET /idp-admin/users?username={employeeId}&exact=true (Purpose : find the account and its internal id)] | Yes (read) | UM0010 (take-over), UM0030 to UM0050 |
| API-UM-02 | Create account | [API-UM-02 : POST /idp-admin/users (Purpose : create an enabled account with the Employee Id as user name)] | Keyed by Employee Id – "user exists" leads to take-over | UM0010 |
| API-UM-03 | Set the one role | [API-UM-03 : PUT /idp-admin/users/{accountId}/role (Purpose : grant EMPLOYEE or MANAGER and remove the other)] | Yes | UM0010, UM0050 |
| API-UM-04 | Set a temporary password | [API-UM-04 : PUT /idp-admin/users/{accountId}/temporary-password (Purpose : replace the credential, must be changed at next sign-in)] | Repeat replaces the unseen password (D-134) | UM0010, UM0030 |
| API-UM-05 | Clear the lock | [API-UM-05 : DELETE /idp-admin/users/{accountId}/lock (Purpose : end a lock and reset the failed-attempt count)] | Yes | UM0010 (take-over), UM0030 |
| API-UM-06 | Enable or disable | [API-UM-06 : PUT /idp-admin/users/{accountId}/enabled (Purpose : enable at take-over, disable at deactivation)] | Yes | UM0010 (take-over), UM0040 |
| API-UM-07 | End all sessions | [API-UM-07 : POST /idp-admin/users/{accountId}/logout (Purpose : end every session of the user, back-channel logout to the gateway)] | Yes | UM0010 (take-over), UM0030, UM0040, UM0050 |

#### 4.1.1 UM0010 – Create the user account at onboarding (Module: UM, Approved)

##### 4.1.1.1 Purpose, trigger and conditions

The user account of a new employee is created in the identity provider – or an orphan account with the same Employee Id is taken over – as a step of the EIMS onboarding transaction (XF-01 step 3; FR-UM-001, 002; INT-08).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | EIMS0020 calls UM0010 inside its local transaction, after inserting the employee and before the commit (D-132) |
| Pre-conditions | Employee Id and temporary password generated (EIMS0030); role EMPLOYEE or MANAGER chosen by the Admin (FR-UM-010) |
| Post-conditions | One enabled account with the Employee Id as user name, the chosen role, the temporary password marked for change at next sign-in, no lock, no session; or a failure returned to EIMS, which rolls back |

##### 4.1.1.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (EIMS user-management client) | Create, read and update accounts through INT-08 | Accounts with an Employee Id user name; never the `pmsadmin` account |
| Admin | Indirectly, through EIMS0020 | – |

##### 4.1.1.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-UM-001, 002, 003; FR-EIMS-010, 040, 041; FR-AUTH-006, 013 |
| BRD business / validation rules | BR-UM-01, BR-UM-03, BR-AUTH-03 |
| BRD NFRs | NFR-03, NFR-SUP-01 |
| UX | UJ-EIMS-01, UJ-SYS-04; SCR-EIMS-02 |
| Decisions | D-29, D-71, D-97, D-104, D-111, D-131, D-132, D-187, D-189; ADR-003 |
| Related functions – depends on | EIMS0020, EIMS0030 (caller and temporary password); ADM0040 |
| Related functions – used by | AUTH0010, AUTH0020 (first sign-in) |

##### 4.1.1.4 Navigation & prototype reference

**Navigation:** None – backend process called by EIMS0020

**Prototype:** None

##### 4.1.1.5 Solution approach

###### 4.1.1.5.1 Design description

The [Create the user account at onboarding] function covers these activities:

1. Create the account
2. Take over an existing account
3. Return the outcome to EIMS

**Create the account**

1. EIMS obtains (or reuses until expiry) a client-credentials token of its user-management client.
2. [API-UM-02 : POST /idp-admin/users (Purpose : create an enabled account with the Employee Id as user name)] with user name = Employee Id, enabled, the temporary password marked "must change at next sign-in" (API-UM-04 semantics), and the role (API-UM-03 semantics). The identity provider stores the user name in lower case; sign-in is not case-sensitive (FR-AUTH-001).
3. Where the identity provider needs separate calls for credential and role, UM0010 makes them in the order create → temporary password → role, and the function succeeds only when all have succeeded.

**Take over an existing account**

1. If the create is answered "user exists" (conflict), UM0010 reads the account with [API-UM-01 : GET /idp-admin/users?username={employeeId}&exact=true (Purpose : find the account and its internal id)].
2. It then sets the chosen role (API-UM-03), a new temporary password (API-UM-04), enabled (API-UM-06), clears any lock (API-UM-05) and ends any sessions (API-UM-07), so the account is in the same state as a newly created one (D-132, D-187).
3. Why this is safe: the Employee Id comes from the EIMS counter, which is raised only when an onboarding commits; an account with a free Id exists only after a rolled-back or failed commit (D-132). The restore case, where the counter is behind the accounts, is OI-P02M1-01.

**Return the outcome to EIMS**

1. Success: EIMS commits and returns the temporary password once (EIMS0020).
2. Any other answer, a timeout or no connection: UM0010 returns a failure; EIMS rolls back and answers EIMS-SYS-002 with the flow reference (D-132). A timeout may hide a successful create; the next onboarding takes that account over.

###### 4.1.1.5.2 Design notes

1. **Product mapping (identity provider as selected in Part01 §9.2).** API-UM-01 users search with exact user name; API-UM-02 create user with `enabled`, a credential with `temporary=true` and the realm role mapping; API-UM-03 realm role mappings of the user (add one of EMPLOYEE / MANAGER, remove the other); API-UM-04 reset password with `temporary=true`; API-UM-05 clear the brute-force record of the user; API-UM-06 update user `enabled`; API-UM-07 log out the user (all sessions). Exact paths are kept in the realm configuration notes, not in this design.
2. **The service client can do only this.** The user-management client holds only the user-management rights needed by API-UM-01 to 07 (D-111); it cannot change realm settings, clients or the `pmsadmin` account (refused by a guard in EIMS: user names not in the Employee Id format are never sent).
3. **Passwords pass through, never stay.** The temporary password is in EIMS memory only for the request; it is sent over TLS to the identity provider and returned once to the Admin; never stored, audited or logged (D-132 (2), NFR-SUP-01).

###### 4.1.1.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant E as EIMS (EIMS0020 transaction)
  participant IDP as Identity provider admin interface
  E->>IDP: API-UM-02 create account (Employee Id, role, temporary password)
  alt Created
    IDP-->>E: Created
  else User exists
    IDP-->>E: Conflict
    E->>IDP: API-UM-01 find by user name
    E->>IDP: API-UM-03 role, API-UM-04 temporary password, API-UM-06 enabled
    E->>IDP: API-UM-05 clear lock, API-UM-07 end sessions
    IDP-->>E: Done
  else Error or timeout
    IDP-->>E: Failure
    E->>E: Roll back, EIMS-SYS-002
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | EIMS → identity provider | API-UM-02 (INT-08) | Inside the EIMS local transaction; commit only after success (D-132) |
| 2 | Sync call | EIMS → identity provider | API-UM-01, 03 to 07 (take-over) | As 1; repeatable by the next onboarding |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | EIMS → identity provider | Create account | Created: EIMS commits |
| 2 | Identity provider → EIMS | User exists | Take-over path |
| 3 | EIMS → identity provider | Find, set role, temporary password, enabled, clear lock, end sessions | Account as new; EIMS commits |
| 4 | Identity provider → EIMS | Error or timeout | EIMS rolls back, EIMS-SYS-002 |

###### 4.1.1.5.4 Frontend

None – the Admin sees the EIMS0020 result (SCR-EIMS-02).

###### 4.1.1.5.5 Backend

Calls API-UM-01 to API-UM-07 (table in §4.1.0) from the EIMS service; no PMS API of its own.

###### 4.1.1.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| User account (identity provider, not a PMS entity) | C, R, U | Account, role, credential, enabled, lock, sessions |
| AUDIT_ENTRY (eims) | C (by EIMS0020) | USER_ACCOUNT `created` with the role, no password (ADM0010) |

###### 4.1.1.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-UM-01 – user exists | Identity provider | – (take-over, step `account-taken-over`) | – | – |
| FR-UM-001 – identity provider error, timeout or unreachable | EIMS | EIMS-SYS-002 | 503 | EIMS0020 message with "Reference: <flow reference>" |

###### 4.1.1.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | User-management client with user-management rights only; EIMS0020 is Admin only (gateway and service) |
| Sensitive fields | Temporary password (secret) – in transit only |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS to the identity provider; credentials hashed by the identity provider (ADR-003) |
| Logging rule | Employee Id, role and outcome; never the password or the client secret |
| Threat review – TB-4 EIMS → identity provider | S: another caller using the client – client secret in the platform secret store, readable only by EIMS (Part01 §9.10); E: more than user management – client rights limited, `pmsadmin` never sent (design note 2); I: password in transit or logs – TLS, never logged; D: identity provider down – Admin action refused, nothing half-saved in EIMS |

###### 4.1.1.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Account created or taken over | None (C-05); the Admin passes the temporary password outside PMS (D-104) | EIMS0020 steps `account-created` or `account-taken-over`, or `account-failed` (D-132); identity-provider admin event (AUTH0060) | USER_ACCOUNT `created` with the role by EIMS0020 |

###### 4.1.1.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| UM0010-S01 | New account | Positive | FR-UM-001 | Onboard EMP0013 as Employee | Account emp0013, EMPLOYEE, enabled; first sign-in opens Set password | Integration |
| UM0010-S02 | Take-over | Edge | D-132 | Orphan account EMP0013 left by a failed commit, locked | Next onboarding gets EMP0013; account has the new role and temporary password, unlocked | Integration |
| UM0010-S03 | Identity provider down | Failure | D-132 | Identity provider unreachable | EIMS-SYS-002; no employee; counter unchanged | Integration |
| UM0010-S04 | Timeout hides success | Failure | D-132 | Create succeeds but the answer times out | Rollback; the next onboarding takes the account over | Integration |
| UM0010-S05 | Admin account guarded | Negative | FR-UM-005 | Call with user name `pmsadmin` | Refused in EIMS before any call | Component |

##### 4.1.1.6 Notes, issues & assumptions

1. Assumption: the identity provider answers a create for an existing user name with a conflict that UM0010 can tell apart from other errors (EIMS0020 note 3).
2. Reference: OI-P02M1-01 (restore with the identity provider), closed by D-201 – docs/04-standards/PMS-STD-04-Database-and-Data.md (STD-DB-24).

#### 4.1.2 UM0020 – Set up the PMS Administrator account at installation (Module: UM, Approved)

##### 4.1.2.1 Purpose, trigger and conditions

One PMS Administrator account is created when PMS is installed in an environment, with a fixed user name not in the Employee Id format and an initial password that must be replaced at the first sign-in (FR-UM-004, 005; BR-UM-02; D-24, D-97).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Installation of an environment: the pipeline applies the identity-provider realm configuration (Part01 §9.2) |
| Pre-conditions | The environment's secret store holds the initial Admin password |
| Post-conditions | Account `pmsadmin`, enabled, role ADMIN, initial password marked temporary; no employee record |

##### 4.1.2.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| IT operations (through the pipeline and the identity-provider console inside the cluster) | Create at installation; reset the password later | The `pmsadmin` account |
| Admin | Signs in; sets own password (AUTH0020) | Own account |

##### 4.1.2.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-UM-004, 005; FR-AUTH-006, 024 |
| BRD business / validation rules | BR-UM-02 |
| BRD NFRs | NFR-03, NFR-SUP-01 |
| UX | SCR-SH-01, SCR-SH-02 |
| Decisions | D-24, D-58, D-97, D-111, D-189 |
| Related functions – depends on | – |
| Related functions – used by | AUTH0010, AUTH0020; EIMS0010 (never lists it) |

##### 4.1.2.4 Navigation & prototype reference

**Navigation:** None – configuration

**Prototype:** None

##### 4.1.2.5 Solution approach

###### 4.1.2.5.1 Design description

The [Set up the PMS Administrator account at installation] function covers these activities:

1. Create the account from configuration
2. Hand over and first sign-in
3. Keep it out of PMS administration

**Create the account from configuration**

1. The realm configuration kept as code defines the account: user name `pmsadmin` (not in the EMP + 4 digits format), enabled, role ADMIN, display name "PMS Administrator" (FR-AUTH-024), and an initial password read at apply time from the environment's secret store and marked temporary (D-189). Applying the configuration again does not reset an existing account's password.

**Hand over and first sign-in**

1. IT operations give the initial password to the PMS Administrator outside PMS; the first sign-in opens Set password and no other screen can be reached before a new password is saved (AUTH0020, FR-UM-004). Policy, lockout and idle timeout are the same as for every user (FR-UM-004).
2. A forgotten or locked Admin password is reset by IT operations in the identity-provider console, reachable only inside the cluster (Part01 §9.1), with a new temporary password (FR-UM-005).

**Keep it out of PMS administration**

1. The account has no EMPLOYEE record, so EIMS never lists it, never offers it as a manager and offers no Reset password, Edit or Deactivate for it (FR-UM-005, BR-EIMS-08). The EIMS user-management client never sends a user name outside the Employee Id format (UM0010 design note 2).

###### 4.1.2.5.2 Design notes

1. The header shows "PMS Administrator" without an Employee Id, from the display name and the ADMIN role claim (FR-AUTH-024, SH0010).
2. The user name `pmsadmin` is a deployment setting (§5.5); changing it later is a configuration change, not a PMS function.

###### 4.1.2.5.3 Sequence & orchestration

None – configuration applied by the pipeline; first sign-in as AUTH0010 and AUTH0020.

###### 4.1.2.5.4 Frontend

None.

###### 4.1.2.5.5 Backend

None – identity-provider realm configuration.

###### 4.1.2.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| User account (identity provider) | C | The `pmsadmin` account |

###### 4.1.2.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-UM-02 – one Admin | Configuration | – | – | Pipeline fails the installation if the secret is missing |

###### 4.1.2.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | Not applicable |
| Sensitive fields | Initial password (secret store only, never in the repository) |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | Secret store; hashed by the identity provider |
| Logging rule | Pipeline logs never print the secret (Part01 §9.10) |
| Threat review – TB-4 | S: initial password known to others – temporary, replaced at first sign-in; E: Admin changed through PMS – not possible (design note, FR-UM-005) |

###### 4.1.2.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Account created; password reset by IT operations | None | Identity-provider admin event (AUTH0060) | None in PMS (not an employee) |

###### 4.1.2.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| UM0020-S01 | First Admin sign-in | Positive | FR-UM-004 | New installation | Set password opens; nothing else reachable until saved | End-to-end |
| UM0020-S02 | Not an employee | Positive | FR-UM-005 | Admin opens Employees | Admin account not listed; no actions for it | UI |
| UM0020-S03 | Re-apply configuration | Edge | D-189 | Admin already set an own password | Password unchanged | Operational acceptance |

##### 4.1.2.6 Notes, issues & assumptions

1. None.

#### 4.1.3 UM0030 – Replace the password with a temporary one, clear the lock and end sessions (Module: UM, Approved)

##### 4.1.3.1 Purpose, trigger and conditions

Behind the Admin's password reset, the identity provider replaces the user's password with a new temporary one, clears any lock and the failed-attempt count, and ends all the user's open sessions (XF-09; FR-UM-006).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | EIMS0060 calls UM0030 inside its local transaction (D-134) |
| Pre-conditions | Active employee (EIMS-BUS-003); new temporary password from EIMS0030 |
| Post-conditions | Only the new temporary password works, marked for change at next sign-in; no lock; failed-attempt count 0; no open session |

##### 4.1.3.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (EIMS user-management client) | Update through INT-08 | The employee's account |
| Admin | Indirectly, through EIMS0060 | Any active employee |

##### 4.1.3.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-UM-006; FR-EIMS-005; FR-AUTH-005, 013, 022 |
| BRD business / validation rules | BR-AUTH-01, 03, 04 |
| BRD NFRs | NFR-03, NFR-SUP-01 |
| UX | UJ-EIMS-08; SCR-EIMS-01 |
| Decisions | D-07, D-97, D-111, D-134, D-187 |
| Related functions – depends on | EIMS0060, EIMS0030 |
| Related functions – used by | AUTH0040 (back-channel logout at the gateway), AUTH0020 (next sign-in) |

##### 4.1.3.4 Navigation & prototype reference

**Navigation:** None – backend process called by EIMS0060

**Prototype:** None

##### 4.1.3.5 Solution approach

###### 4.1.3.5.1 Design description

The [Replace the password with a temporary one, clear the lock and end sessions] function covers these activities:

1. Find the account
2. Replace the password and clear the lock
3. End all sessions

**Find the account**

1. [API-UM-01 : GET /idp-admin/users?username={employeeId}&exact=true (Purpose : find the account and its internal id)]. No account: failure with step `account-missing` – EIMS rolls back (EIMS-SYS-002) and IT operations repair the account (should not occur, D-132).

**Replace the password and clear the lock**

1. [API-UM-04 : PUT /idp-admin/users/{accountId}/temporary-password (Purpose : replace the credential, must be changed at next sign-in)]: the earlier password and any earlier temporary password stop working (FR-UM-006, BR-AUTH-03).
2. [API-UM-05 : DELETE /idp-admin/users/{accountId}/lock (Purpose : end a lock and reset the failed-attempt count)] (FR-AUTH-005, D-97 (5)).

**End all sessions**

1. [API-UM-07 : POST /idp-admin/users/{accountId}/logout (Purpose : end every session of the user, back-channel logout to the gateway)] – the gateway drops each session (AUTH0040), so the user's next action opens the sign-in page (FR-AUTH-022).
2. Any failure of steps 1 to 3 returns a failure; EIMS rolls back. A partly done reset (for example the password replaced but sessions not ended) is repaired by the Admin repeating the reset (D-134).

###### 4.1.3.5.2 Design notes

1. **Order.** Password first, then lock, then sessions: a session ended before the password change could sign in again with the old password in between.

###### 4.1.3.5.3 Sequence & orchestration

As XF-09 (anchor §5.9) steps 2 and 3: find, temporary password, clear lock, end sessions, back-channel logout to the gateway.

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | EIMS → identity provider | API-UM-01, 04, 05, 07 (INT-08) | Inside the EIMS transaction; repeat by the Admin repairs a partial reset (D-134) |
| 2 | Back-channel | Identity provider → gateway | OIDC back-channel logout | Gateway drops the sessions (AUTH0040) |

###### 4.1.3.5.4 Frontend

None – the Admin sees the EIMS0060 result with the temporary password shown once.

###### 4.1.3.5.5 Backend

Calls API-UM-01, 04, 05, 07.

###### 4.1.3.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| User account (identity provider) | R, U | Credential, lock, sessions |
| AUDIT_ENTRY (eims) | C (by EIMS0060) | USER_ACCOUNT `password-reset`, no values |

###### 4.1.3.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-UM-006 – account missing, error, timeout | EIMS | EIMS-SYS-002 | 503 | EIMS0060 message with the reference |

###### 4.1.3.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | As UM0010 |
| Sensitive fields | Temporary password – in transit only |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | Employee Id and outcome; never the password |
| Threat review – TB-4 | As UM0010; T: forged back-channel logout at the gateway – signed logout token checked (AUTH0040) |

###### 4.1.3.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Reset | None (C-05) | EIMS0060 step `password-reset` (D-134); gateway `back-channel-logout`; identity-provider admin event (AUTH0060) | USER_ACCOUNT `password-reset` without values |

###### 4.1.3.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| UM0030-S01 | Locked user signed in elsewhere | Positive | FR-UM-006 | EMP0007 locked and signed in on another browser | Other session at sign-in at its next action; old password refused; new temporary password signs in and opens Set password | End-to-end |
| UM0030-S02 | Second reset | Edge | BR-AUTH-03 | Reset twice | Only the second temporary password works | Integration |
| UM0030-S03 | Identity provider down | Failure | D-134 | Unreachable | EIMS-SYS-002; nothing changed | Integration |

##### 4.1.3.6 Notes, issues & assumptions

1. Assumption: ending sessions through the admin interface sends the back-channel logout to the gateway client; verified in the first integration test – otherwise a session lasts at most until its next refresh (5 minutes, D-111).

#### 4.1.4 UM0040 – Disable the account and end sessions on deactivation (Module: UM, Approved)

##### 4.1.4.1 Purpose, trigger and conditions

Behind the Admin's deactivation of an employee, the account is disabled at once and all the user's open sessions end; the account is kept and its user name never reused (XF-09; FR-UM-003, 007).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | EIMS0050 calls UM0040 inside its local transaction (D-134) |
| Pre-conditions | No active direct reports (BR-CMN-14, checked by EIMS) |
| Post-conditions | Account disabled and kept; no open session; sign-in with the correct password shows the inactive message (FR-AUTH-004) |

##### 4.1.4.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (EIMS user-management client) | Update through INT-08 | The employee's account |
| Admin | Indirectly, through EIMS0050 | Any active employee |

##### 4.1.4.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-UM-003, 007; FR-EIMS-018; FR-AUTH-004, 022 |
| BRD business / validation rules | BR-CMN-06, BR-UM-01, BR-AUTH-04 |
| BRD NFRs | NFR-03 |
| UX | UJ-EIMS-07; SCR-EIMS-02 |
| Decisions | D-71, D-97, D-134, D-187 |
| Related functions – depends on | EIMS0050 |
| Related functions – used by | AUTH0010 (inactive message), AUTH0040 |

##### 4.1.4.4 Navigation & prototype reference

**Navigation:** None – backend process called by EIMS0050

**Prototype:** None

##### 4.1.4.5 Solution approach

###### 4.1.4.5.1 Design description

The [Disable the account and end sessions on deactivation] function covers these activities:

1. Find and disable the account
2. End all sessions

**Find and disable the account**

1. API-UM-01, then API-UM-05 to clear any lock and set the failed count to zero (BR-AUTH-05, D-224), then [API-UM-06 : PUT /idp-admin/users/{accountId}/enabled (Purpose : enable at take-over, disable at deactivation)] with enabled = false. A disabled account cannot sign in or refresh a token. The account is never deleted (FR-UM-003).

**End all sessions**

1. API-UM-07, back-channel logout to the gateway (AUTH0040). Any failure returns a failure and EIMS rolls back; disabling an already disabled account is harmless, so the Admin's repeat repairs a partial deactivation (D-134).

###### 4.1.4.5.2 Design notes

1. No reactivation in the POC (BR-EIMS-07); API-UM-06 with enabled = true is used only by the UM0010 take-over.

###### 4.1.4.5.3 Sequence & orchestration

As XF-09 steps 2 and 3.

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | EIMS → identity provider | API-UM-01, 06, 07 | Inside the EIMS transaction; repeat repairs (D-134) |

###### 4.1.4.5.4 Frontend

None.

###### 4.1.4.5.5 Backend

Calls API-UM-01, 06, 07.

###### 4.1.4.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| User account (identity provider) | R, U | Enabled = false; sessions |
| AUDIT_ENTRY (eims) | C (by EIMS0050) | USER_ACCOUNT `enabled` true → false |

###### 4.1.4.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-UM-007 – account missing, error, timeout | EIMS | EIMS-SYS-002 | 503 | EIMS0050 message with the reference |

###### 4.1.4.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | As UM0010 |
| Sensitive fields | None |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | Employee Id and outcome |
| Threat review – TB-4 | As UM0010; S: leaver keeps a session – sessions ended, refresh refused for a disabled account (at most 5 minutes) |

###### 4.1.4.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Deactivation | None (C-05) | EIMS0050 step `account-disabled` (D-134); gateway `back-channel-logout`; identity-provider admin event | USER_ACCOUNT `enabled` |

###### 4.1.4.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| UM0040-S01 | Signed-in user deactivated | Positive | FR-UM-007 | EMP0009 signed in | Next action opens sign-in; correct password shows the inactive message | End-to-end |
| UM0040-S02 | User name kept | Positive | FR-UM-003 | EMP0009 deactivated, new onboarding | New account is not EMP0009; EMP0009 still exists, disabled | Integration |
| UM0040-S03 | Repeat after a failed commit | Edge | D-134 | Account disabled, EIMS commit failed | Repeat succeeds; employee Inactive | Integration |
| UM0040-S04 | Locked account deactivated | Edge | BR-AUTH-05 | EMP0009 locked at 10:00 after 5 failures | Deactivated at 10:05: lock and count cleared, account disabled; later attempts get the generic message and are not counted | Integration |
| UM0040-S05 | Identity provider unreachable | Failure | BR-AUTH-06 | Identity provider down | Deactivation refused with "Account service unavailable – try again" and the reference; employee and account unchanged | API |

##### 4.1.4.6 Notes, issues & assumptions

1. As UM0030 note 1.

#### 4.1.5 UM0050 – Change the role and end sessions (Module: UM, Approved)

##### 4.1.5.1 Purpose, trigger and conditions

Behind the Admin's role change, the identity provider holds the new role and all the user's sessions end, so the new role applies to every request and to the menu from the next sign-in (XF-09; FR-UM-010, 011; D-111 (6)).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | EIMS0040 calls UM0050 inside its transaction, only when the role changes (D-133) |
| Pre-conditions | Manager → Employee only without active direct reports (FR-EIMS-016, checked by EIMS) |
| Post-conditions | Account holds exactly the new role; no open session |

##### 4.1.5.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (EIMS user-management client) | Update through INT-08 | The employee's account |
| Admin | Indirectly, through EIMS0040 | Any active employee |

##### 4.1.5.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-UM-010, 011; FR-EIMS-012, 016 |
| BRD business / validation rules | BR-UM-03 |
| BRD NFRs | NFR-03 |
| UX | UJ-EIMS-06; SCR-EIMS-02 |
| Decisions | D-29, D-97 (4), D-111 (6), D-131, D-133, D-187 |
| Related functions – depends on | EIMS0040 |
| Related functions – used by | UM0060 (role claim), SH0010 (menu), AUTH0040 |

##### 4.1.5.4 Navigation & prototype reference

**Navigation:** None – backend process called by EIMS0040

**Prototype:** None

##### 4.1.5.5 Solution approach

###### 4.1.5.5.1 Design description

The [Change the role and end sessions] function covers these activities:

1. Set the role
2. End all sessions

**Set the role**

1. API-UM-01, then [API-UM-03 : PUT /idp-admin/users/{accountId}/role (Purpose : grant EMPLOYEE or MANAGER and remove the other)] – the account always holds exactly one of the two roles (FR-UM-010).

**End all sessions**

1. API-UM-07: the user signs in again and receives a token with the new role (FR-UM-011); until the back-channel logout arrives, the old token is limited to its 5-minute lifetime and every service checks the token's role on every request (UM0060).
2. A failure rolls back EIMS; the Admin's next save of the new role repeats UM0050 and brings the copy on EMPLOYEE in step (D-133).

###### 4.1.5.5.2 Design notes

1. FR-UM-011 says the menu changes at the next sign-in; because the role change ends the sessions (D-111 (6)), the next sign-in follows at the user's next action.

###### 4.1.5.5.3 Sequence & orchestration

As XF-09 steps 2 and 3.

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | EIMS → identity provider | API-UM-01, 03, 07 | Inside the EIMS transaction; next save repairs (D-133) |

###### 4.1.5.5.4 Frontend

None.

###### 4.1.5.5.5 Backend

Calls API-UM-01, 03, 07.

###### 4.1.5.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| User account (identity provider) | R, U | Role; sessions |
| EMPLOYEE (eims) role copy, AUDIT_ENTRY | U, C (by EIMS0040) | Role copy (D-131); USER_ACCOUNT `role` old → new |

###### 4.1.5.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-UM-010 – account missing, error, timeout | EIMS | EIMS-SYS-002 | 503 | EIMS0040 message with the reference |

###### 4.1.5.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | As UM0010; ADMIN is never granted through API-UM-03 (only EMPLOYEE or MANAGER) |
| Sensitive fields | None |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | Employee Id, old and new role, outcome |
| Threat review – TB-4 | E: escalation to ADMIN – role values limited to EMPLOYEE and MANAGER in EIMS and by the client's rights |

###### 4.1.5.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Role change | None (C-05) | EIMS0040 step `role-changed` (D-133); gateway `back-channel-logout`; identity-provider admin event | USER_ACCOUNT `role` |

###### 4.1.5.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| UM0050-S01 | Employee → Manager | Positive | FR-UM-011 | EMP0007 signed in as Employee | Next action opens sign-in; after sign-in Approvals is in the menu | End-to-end |
| UM0050-S02 | Manager → Employee | Positive | FR-UM-011, 015 | Signed-in manager changed to Employee | Session ended at once (at most 5 minutes if the back-channel logout is missed); after sign-in Team attendance is refused (no-access page) | Integration |
| UM0050-S03 | Never ADMIN | Negative | FR-UM-010 | Request with role ADMIN | Refused by EIMS (VR), no call made | API |

##### 4.1.5.6 Notes, issues & assumptions

1. As UM0030 note 1.

#### 4.1.6 UM0060 – Check role and data scope on every request (Module: UM, Approved)

##### 4.1.6.1 Purpose, trigger and conditions

Every request – opening a screen, reading data, taking an action – is checked against the user's role and data scope, at the gateway by route and in the service by operation and query, never only by hiding menu items (FR-UM-013, 014; BR-UM-04; NFR-03, NFR-SUP-02).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Every request through the gateway; every relayed call between services |
| Pre-conditions | Valid session at the gateway; valid access token at the service (Part01 §9.8) |
| Post-conditions | The request runs only on data in the user's scope, or is refused with the neutral response (UM0070) and logged (ADM0060) |

##### 4.1.6.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Per the API roles | Own records (owner = token `preferred_username`) |
| Manager | Per the API roles | Own records plus direct reports by the current Manager Id (INT-04, no skip-level, D-63) |
| Admin | Per the API roles | All EIMS employee master data; in AMS, LMS and SMS only the top-level employee's records for review and decision (D-58); in SMS also, as an exception, the records waiting for a decision (Generated or Disputed) of employees whose manager is inactive or no longer a Manager (BR-SMS-14, D-214, D-223) |
| Service identities | Per the internal API | As Part01 §9.1 |

##### 4.1.6.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-UM-012, 013, 014; FR-CMN-015 |
| BRD business / validation rules | BR-UM-04; BR-CMN-01, 08 |
| BRD NFRs | NFR-03, NFR-SUP-02 |
| UX | UX Journey Index navigation map; SCR-SH-00 |
| Decisions | D-58, D-63, D-99, D-104, D-111, D-122, D-189 |
| Related functions – depends on | EIMS0180 (INT-04 approver and approvees) |
| Related functions – used by | Every module function (§n.n.n.5.8 "Authorization check per API"); UM0070; ADM0060 |

##### 4.1.6.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 4.1.6.5 Solution approach

###### 4.1.6.5.1 Design description

The [Check role and data scope on every request] function covers these activities:

1. Route check at the gateway
2. Operation and data-scope check in the service
3. Menu as a convenience only

**Route check at the gateway**

1. The gateway route policy is derived from the "Roles" column of the anchor §7.1 API inventory: one rule per route (method and path template) listing the roles allowed (D-189). The policy is kept as configuration next to the gateway routes and regenerated when §7.1 changes; a route missing from the policy is refused.
2. A role not listed gets 403 with the module's `<MOD>-ACC-002` body and the refusal is logged as `role-not-allowed` (ADM0060). Paths under `/internal/` are never routed from the browser (anchor §6.1).

**Operation and data-scope check in the service**

1. The service validates the token again (signature, issuer, own audience, expiry; Part01 §9.8) and checks the operation's roles from the token role claim – the gateway is a first filter, not the only check (Part01 §9.7).
2. Data scope is applied in the query, so data outside the scope is never read: Employee – owner = `preferred_username`; Manager – owner in the manager's current approvees, read from EIMS at the moment of the request (INT-04, API-EIMS-25; no copy, D-147), so a manager change applies at once (FR-UM-014, D-104); Admin – all employees in EIMS, and in AMS, LMS and SMS only the records whose approver is the Admin, that is the top-level employee's (INT-04, D-58). No one approves their own records (BR-CMN-08).
3. Out of scope or not found → the same neutral 404 `<MOD>-ACC-001` (D-99); the real reason is logged (ADM0060).
4. Each module document designs the exact check of each operation in its §n.n.n.5.8; this function is the rule they follow.

**Menu as a convenience only**

1. The shell builds the menu from the role claim (SH0010, FR-UM-012); hiding an item never replaces the checks above (NFR-SUP-02).

###### 4.1.6.5.2 Design notes

1. **Role source.** The token role claim, issued by the identity provider (ADR-003); the EIMS role copy (D-131) is never used for an access decision.
2. **Policy drift.** A test in the gateway pipeline compares the route policy with the §7.1 rows and the module contracts; every role × route combination is tested by direct call (NFR-SUP-02).

###### 4.1.6.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant B as Browser
  participant GW as API gateway
  participant S as Module service
  participant E as EIMS (INT-04)
  participant DB as Module database
  B->>GW: Request with session cookie
  GW->>GW: Route policy for the role
  alt Role not allowed
    GW-->>B: 403 MOD-ACC-002
  else Allowed
    GW->>S: Request with access token and flow reference
    S->>S: Validate token, check operation roles
    opt Manager or Admin scope
      S->>E: Approvees or approver (relayed token)
      E-->>S: Ids
    end
    S->>DB: Query limited to the scope
    alt Nothing in scope
      S-->>B: 404 MOD-ACC-001 (neutral)
    else Found
      S-->>B: Data or result
    end
  end
```

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Browser → gateway | Request with cookie | – |
| 2 | Gateway | Route policy from §7.1 roles | Not allowed: 403 `<MOD>-ACC-002` |
| 3 | Gateway → service | Request with token | – |
| 4 | Service | Token and operation roles | – |
| 5 | Service → EIMS | Approvees or approver (Manager, Admin) | Ids in scope |
| 6 | Service → database | Query limited to the scope | Nothing: neutral 404; otherwise the result |

###### 4.1.6.5.4 Frontend

Menu per role (SH0010); no-access page for refusals (UM0070).

###### 4.1.6.5.5 Backend

Gateway route policy (configuration); token, role and scope checks in the service template and each module operation.

###### 4.1.6.5.6 Database

None of its own – scope conditions in each module's queries.

###### 4.1.6.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-UM-04 – route not for the role | Gateway / service | `<MOD>-ACC-002` | 403 | "You don't have access to this page." |
| BR-UM-04 – outside scope or missing | Service | `<MOD>-ACC-001` | 404 | "You don't have access to this page." |
| – no or expired session | Gateway | GW-ACC-001 | 401 | "Your session has expired. Please sign in again." (FR-CMN-016) |

###### 4.1.6.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | This function |
| Sensitive fields | None added |
| Masking (UI / API response) | Neutral response; role-shaped responses per module (e.g. BR-EIMS-10) |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | Refusals with the real reason (ADM0060) |
| Threat review – TB-1 | S: stolen session – HttpOnly cookie and CSRF token (ADR-004) |
| Threat review – TB-2 | E: route or record outside the role or scope – gateway policy plus service check in the query; S: call without a valid user – token validated again in the service |

###### 4.1.6.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Every request | None | Module step `scope-applied` (module documents); refusals per ADM0060 | None |

###### 4.1.6.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| UM0060-S01 | Manager reads a non-report | Negative | FR-UM-013 | M1 manages B, not C | C's data not returned; 404 neutral | API |
| UM0060-S02 | Manager change | Positive | FR-UM-014 | B moved from M1 to M2 | M1 no longer sees B; M2 does, at once | Integration |
| UM0060-S03 | Admin and attendance | Negative | D-58 | Admin requests a non-top-level employee's attendance | 404 neutral | API |
| UM0060-S04 | Direct link for every role | Negative | NFR-SUP-02 | Every role × screen by direct link | Only allowed combinations return data | Security test |
| UM0060-S05 | Gateway bypass attempt | Negative | Part01 §9.7 | Route policy wrongly open | Service still refuses by role | API |
| UM0060-S06 | Admin and a salary record without an active approver | Positive | BR-SMS-14, D-214 | B's manager inactive | Admin may read and decide B's Generated or Disputed salary records only; B's attendance and leave stay refused (404 neutral) | API |

##### 4.1.6.6 Notes, issues & assumptions

1. None.

#### 4.1.7 UM0070 – Return the neutral no-access response and page (Module: UM, Approved)

##### 4.1.7.1 Purpose, trigger and conditions

A request outside the user's role or data scope shows a neutral page "You don't have access to this page." with a link to Home; no record data is shown and the page does not reveal whether the record exists (FR-UM-015, D-99).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | A 403 or 404 response with an ACC code to any page or action, for example from a saved link |
| Pre-conditions | User signed in |
| Post-conditions | No-access page shown in the content area; layout and menu usable; refusal logged (ADM0060) |

##### 4.1.7.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee, Manager, Admin | See the page | – (no data shown) |

##### 4.1.7.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-UM-015 |
| BRD business / validation rules | BR-UM-04 |
| BRD NFRs | NFR-03, NFR-SUP-02 |
| UX | SCR-SH-00 (No access state) |
| Decisions | D-99, D-105, D-124, D-189 |
| Related functions – depends on | UM0060, ADM0060 |
| Related functions – used by | SH0010 and every module screen (shared API client, anchor §6.5) |

##### 4.1.7.4 Navigation & prototype reference

**Navigation:** Any address → no-access page in the content area → Home (SCR-SH-03)

**Prototype:** `docs/01-ux/mockups/html/scr-sh-00*.html` (mockup control "no access")

##### 4.1.7.5 Solution approach

###### 4.1.7.5.1 Design description

The [Return the neutral no-access response and page] function covers these activities:

1. Let the server decide
2. Show the page

**Let the server decide**

1. The shell does not decide access by itself for an address it knows: every page loads its data first, so a page outside the role or scope is refused by the API, which logs the refusal (ADM0060, FR-UM-015). An address that matches no route shows the same page (no server call, nothing to log).

**Show the page**

1. The shared API client maps 403 and 404 with an ACC code to the no-access page (anchor §6.5): the text "You don't have access to this page." and a link to Home, in the content area with the layout and menu; the address stays as requested, so Back works. Nothing from the refused response is shown; the reference line is not shown (not a system error, ADM0050).

###### 4.1.7.5.2 Design notes

1. A 404 for a record that does not exist and one outside the scope look the same to the user by design (D-99).

###### 4.1.7.5.3 Sequence & orchestration

As UM0060 steps 2 and 6, then the shell shows the page.

###### 4.1.7.5.4 Frontend

| Item | Detail |
| --- | --- |
| Screen behaviour | No-access component (anchor §6.5) with the fixed text and Home link |
| Client-side validation | None |
| State handling | Nothing from the refused response kept |
| Reusable components | No-access page, layout (SCR-SH-00) |

###### 4.1.7.5.5 Backend

None beyond UM0060 and ADM0060.

###### 4.1.7.5.6 Database

None.

###### 4.1.7.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| FR-UM-015 | UI | `<MOD>-ACC-001`, `<MOD>-ACC-002` | 404, 403 | "You don't have access to this page." |

###### 4.1.7.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | UM0060 |
| Sensitive fields | None shown |
| Masking (UI / API response) | Neutral body without record data |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | By the server (ADM0060) |
| Threat review – TB-1 | I: record existence revealed – same page and body for missing and out-of-scope |

###### 4.1.7.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| No-access page shown | None | ADM0060 `refused` record by the server | None |

###### 4.1.7.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| UM0070-S01 | Employee opens SCR-EIMS-02 link | Positive | FR-UM-015 | Saved Admin link | No-access page, Home link, no employee data; refusal logged | End-to-end |
| UM0070-S02 | Missing vs out of scope | Positive | D-99 | One missing id, one other employee's id | Identical page and response | API |
| UM0070-S03 | Unknown address | Edge | – | Address matches no route | Same page | UI |

##### 4.1.7.6 Notes, issues & assumptions

1. None.

### 4.2 Authentication & authorization

Architecture, token design, OIDC flows, MFA approach and API-level security are defined in Part01 §9; this section covers only the user-facing and session functions. Sign-in, set password and change password are pages of the identity provider styled to SCR-SH-01 and SCR-SH-02; the API gateway holds the session (D-187).

#### 4.2.1 Responsibility matrix

| Function | Owner (identity provider / application / gateway) |
| --- | --- |
| User authentication (credentials; no SSO, no MFA in the POC) | Identity provider – sign-in page, password check, lockout, messages (AUTH0010) |
| Password policy, set and change password | Identity provider – pages and policy (AUTH0020, AUTH0030), with the PMS extension for the change page and the sign-in message order (D-190) |
| Token issue, refresh and revocation | Identity provider; refresh by the gateway (Part01 §9.5) |
| Token validation at the edge | Gateway, and again in every service (Part01 §9.8) |
| Session (cookie, CSRF token, idle and absolute limits, several per user, log out) | Gateway (AUTH0040, AUTH0050; ADR-004) |
| Application authorization (role, data scope) | Gateway route policy and every service (UM0060) |
| Role & permission management | Identity provider, changed only by EIMS through INT-08 (UM0010, UM0050) |
| Security events | Identity provider, forwarded to the log store (AUTH0060) |

#### 4.2.2 User categories

As Part01 §9.1: employees including managers (user name = Employee Id), the one PMS Administrator (`pmsadmin`, UM0020), service identities (client credentials) and IT operations (outside PMS). All users sign in the same way; no MFA in the POC (FR-AUTH-001, Part01 §9.4).

#### 4.2.3 Identity provider integration parameters

| Item | Value (per environment) |
| --- | --- |
| Protocol / flow | OIDC Authorization Code + PKCE; the gateway is the confidential client (Part01 §9.3) |
| Issuer / realm | One realm `pms` per environment, served under `/auth` on the PMS host name (single origin, Part01 §9.8) |
| Client(s) | Gateway client (authorization code, back-channel logout URL set); one client-credentials client per service; EIMS user-management client for INT-08 (Part01 §9.2) |
| Redirect / logout URLs | Redirect only to `/api/auth/v1/callback`; after log out to the sign-in start `/api/auth/v1/login`; back-channel logout to the gateway's internal endpoint, reachable inside the cluster only |
| Token lifetimes (access / refresh / idle session) | Access 5 minutes; identity-provider session and refresh bound to 30 minutes idle and 10 hours absolute; refresh rotated on every use (D-111) |
| Claims consumed | `sub`, `preferred_username`, one realm role, `aud`, `azp`, `sid`, `exp`, `iat`; display name for the header (Part01 §9.5) |
| Password policy and lockout | Length 8, upper case, lower case, digit, special character, does not contain the Employee Id (the user name is the Employee Id; VR-AUTH-01, FR-AUTH-012), differs from the current password (history 1); 5 failures → 15 minutes temporary lock, no permanent lock; registration, social sign-in and "forgot password" off (Part01 §9.2) |
| Events | User and admin events on, admin event details without request bodies, expiry 90 days, forwarded to the log store (AUTH0060, D-190) |
| Secrets location | Platform secret store per environment; never in code or configuration files (Part01 §9.10) |

**Gateway session endpoints (AUTH).** Served by the gateway under `/api/auth/v1`; not routed to any module service.

| API id | Purpose | Method & endpoint | Roles | Used by |
| --- | --- | --- | --- | --- |
| API-AUTH-01 | Start sign-in | [API-AUTH-01 : GET /api/auth/v1/login?reason={expired} (Purpose : start the authorization code flow and redirect to the sign-in page)] | Public | AUTH0010, AUTH0040 |
| API-AUTH-02 | Sign-in callback | [API-AUTH-02 : GET /api/auth/v1/callback (Purpose : exchange the code, create the session, set the cookie)] | Public (code checked) | AUTH0010, AUTH0020 |
| API-AUTH-03 | Current session | [API-AUTH-03 : GET /api/auth/v1/session (Purpose : user name, display name, role and CSRF token for the shell)] | Any signed-in user | SH0010, AUTH0010 |
| API-AUTH-04 | Change password | [API-AUTH-04 : GET /api/auth/v1/change-password (Purpose : redirect to the identity provider's change-password page)] | Any signed-in user | AUTH0030 |
| API-AUTH-05 | Log out | [API-AUTH-05 : POST /api/auth/v1/logout (Purpose : end the gateway and identity-provider session)] | Any signed-in user (CSRF token) | AUTH0050 |
| API-AUTH-06 | Back-channel logout | [API-AUTH-06 : POST /api/auth/v1/internal/backchannel-logout (Purpose : end the sessions named by the identity provider's logout token; relay to peer instances)] | Identity provider and peer gateway instances only (cluster-internal) | AUTH0040, UM0030 to UM0050 |

#### 4.2.4 AUTH0010 – Sign in (Module: AUTH, Approved)

##### 4.2.4.1 Purpose, trigger and conditions

A user signs in with Employee Id (or `pmsadmin`) and password on the identity provider's sign-in page; a valid sign-in creates a gateway session and opens the dashboard, or Set password first for a temporary password (UJ-SH-01; FR-AUTH-001 to 008, 014).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The shell gets 401 (no or expired session) or the user opens PMS without a session |
| Pre-conditions | None |
| Post-conditions | Gateway session with HttpOnly cookie and CSRF token; failed-attempt count 0; or a sign-in message and, after 5 failures in a row, a 15-minute lock |

##### 4.2.4.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Any user (not yet signed in) | Sign-in page | Own account |

##### 4.2.4.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AUTH-001 to 008, 014; FR-UM-002; FR-CMN-001 |
| BRD business / validation rules | VR-AUTH-03; BR-AUTH-01, 02, 03; BR-CMN-06 |
| BRD NFRs | NFR-01, NFR-03, NFR-SUP-01, NFR-SUP-03 |
| UX | SCR-SH-01; UJ-SH-01 |
| Decisions | D-01, D-07, D-26, D-97, D-109, D-111, D-187, D-190; ADR-003, ADR-004, ADR-005 |
| Related functions – depends on | UM0010, UM0020 (accounts), UM0040 (disabled), ADM0040 |
| Related functions – used by | AUTH0020 (temporary password), SH0010, SH0020 |

##### 4.2.4.4 Navigation & prototype reference

**Navigation:** Any PMS address without a session → sign-in page → dashboard (SCR-SH-03), or Set password (SCR-SH-02) first

**Prototype:** `docs/01-ux/mockups/html/scr-sh-01*.html`

##### 4.2.4.5 Solution approach

###### 4.2.4.5.1 Design description

The [Sign in] function covers these activities:

1. Start the flow at the gateway
2. Check the credentials at the identity provider
3. Create the session

**Start the flow at the gateway**

1. The shell, on 401 or with no session, navigates the browser to [API-AUTH-01 : GET /api/auth/v1/login?reason={expired} (Purpose : start the authorization code flow and redirect to the sign-in page)]; the gateway creates the PKCE verifier and state and redirects to the identity provider's sign-in page. `reason=expired` makes the page show "Your session has expired. Please sign in again." (FR-CMN-016, AUTH0040); without it the page shows no message (after log out, FR-AUTH-023).
2. If the identity provider cannot be reached, the gateway shows its own unavailable page "PMS is unavailable right now. Please try again shortly." (FR-AUTH-008, GW-SYS-001); no attempt is counted.

**Check the credentials at the identity provider**

1. The page (theme styled to SCR-SH-01) requires both fields and shows "Enter your Employee Id." or "Enter your password." without sending (FR-AUTH-002, VR-AUTH-03); the button shows "Signing in…" and is disabled while sending; Show / Hide on the password only (FR-AUTH-014). The user name is not case-sensitive (FR-AUTH-001).
2. Order of checks (BR-AUTH-02, D-223, D-224): (a) locked → the generic message "Employee Id or password is incorrect. Please try again." even with the correct password, so the response never shows that an account exists or is locked; an attempt while locked is not counted and does not extend the lock (FR-AUTH-005, BR-AUTH-01); (b) wrong password or unknown user name → the same generic message, password cleared; the failed count is raised only for an existing enabled account – never for a disabled account, which is never locked (BR-AUTH-05) – and unknown names are never locked (FR-AUTH-003, 005); (c) correct password of a disabled account → "Your account is inactive. Contact your PMS administrator." (FR-AUTH-004); (d) correct password → failed count 0; temporary password → Set password (AUTH0020); otherwise redirect to the callback with a code.
3. The page shows "Forgot your password? Contact your PMS administrator." and offers no registration or reset link (FR-AUTH-007, FR-UM-002). It also shows the standing help text "After 5 failed attempts in a row your account is locked for 15 minutes. If you still cannot sign in, contact your PMS administrator." (FR-AUTH-005, D-223).

**Create the session**

1. [API-AUTH-02 : GET /api/auth/v1/callback (Purpose : exchange the code, create the session, set the cookie)]: the gateway checks state, exchanges the code with the client secret and PKCE verifier, validates the tokens, stores them in the gateway session (never in the browser, ADR-004), sets the HttpOnly, Secure, SameSite=Lax cookie and redirects to the dashboard (FR-CMN-001) or the address first requested.
2. The shell reads [API-AUTH-03 : GET /api/auth/v1/session (Purpose : user name, display name, role and CSRF token for the shell)] to build the header and menu (FR-AUTH-024, SH0010) and to send the CSRF token on every POST and PUT (anchor §6.1).

###### 4.2.4.5.2 Design notes

1. **Message order needs the extension (D-190).** Where the identity provider's standard sign-in step checks a disabled account before the password, or hides a temporary lock behind the generic message, the PMS identity-provider extension provides a sign-in step with the order (a) to (d) above. The extension is configuration and code of the identity provider only; PMS services are unchanged. It is listed for replatforming with the identity provider (Part01 §20).
2. **Count and lock rules (BR-AUTH-01, D-223).** "In a row" means consecutive failed attempts with no successful sign-in between them, with no time window. The count goes back to zero on a successful sign-in, when the lock ends 15 minutes after it was set, and on an Admin password reset (UM0030, API-UM-05). The identity provider's brute-force settings are configured to match; where a setting cannot express a rule, the extension of note 1 applies it.
3. **Rate limit.** The edge limits requests per client address on the sign-in path, in addition to the lockout (Part01 §9.8).

###### 4.2.4.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant B as Browser
  participant GW as API gateway
  participant IDP as Identity provider
  B->>GW: API-AUTH-01 start sign-in
  GW-->>B: Redirect to sign-in page (state, PKCE)
  B->>IDP: Employee Id and password
  alt Locked, wrong, unknown or inactive
    IDP-->>B: Sign-in page with the message
  else Temporary password
    IDP-->>B: Set password page (AUTH0020)
  else Valid
    IDP-->>B: Redirect to callback with code
    B->>GW: API-AUTH-02 callback
    GW->>IDP: Exchange code (secret, PKCE verifier)
    IDP-->>GW: Tokens
    GW-->>B: Session cookie, redirect to dashboard
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | Browser → gateway → identity provider | API-AUTH-01, OIDC authorization | – |
| 2 | Sync call | Gateway → identity provider | OIDC token exchange (API-AUTH-02) | Session created only after valid tokens |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Browser → gateway | Start sign-in | Redirect to the sign-in page |
| 2 | Browser → identity provider | Employee Id and password | Message (locked, wrong or unknown, inactive), Set password, or code |
| 3 | Browser → gateway | Callback with code | – |
| 4 | Gateway ↔ identity provider | Code exchange | Tokens kept in the gateway |
| 5 | Gateway → browser | Cookie, redirect | Dashboard |

###### 4.2.4.5.4 Frontend

| Item | Detail |
| --- | --- |
| Screen behaviour | Identity-provider page styled to SCR-SH-01 (theme with the PMS design tokens, anchor §6.5); messages exactly as FR-AUTH-002 to 008 |
| Client-side validation | Required fields (VR-AUTH-03) |
| State handling | Password cleared after a failure |
| Reusable components | Theme only; no shell component |

###### 4.2.4.5.5 Backend

API-AUTH-01, 02, 03 at the gateway; identity-provider sign-in step.

###### 4.2.4.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| User account (identity provider) | R, U | Credential check, failed count, lock |
| Gateway session (in gateway memory, ADR-004) | C | Tokens and session data; handed to PMS-HLD-Part03-M5-SUP |

###### 4.2.4.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-AUTH-03 | Identity-provider page | – | – | "Enter your Employee Id." / "Enter your password." |
| BR-AUTH-02 – wrong or unknown | Identity provider | – | – | "Employee Id or password is incorrect. Please try again." |
| BR-AUTH-01 – locked | Identity provider | – | – | "Employee Id or password is incorrect. Please try again." (same as wrong or unknown, D-223) |
| BR-AUTH-05 – disabled, wrong password | Identity provider | – | – | "Employee Id or password is incorrect. Please try again."; not counted, never locked |
| BR-CMN-06 – inactive, correct password | Identity provider | – | – | "Your account is inactive. Contact your PMS administrator." |
| FR-AUTH-008 – identity provider unreachable | Gateway | GW-SYS-001 | 503 | "PMS is unavailable right now. Please try again shortly." |

###### 4.2.4.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AUTH-01, 02 public with state and PKCE checks; API-AUTH-03 needs a session |
| Sensitive fields | Password – only on the identity-provider page, over TLS |
| Masking (UI / API response) | Password field masked, Show / Hide (FR-AUTH-014) |
| Encryption (in transit / at rest / field-level) | TLS; password hashed by the identity provider (ADR-003) |
| Logging rule | User name, outcome, session id; never the password; failed attempts as security events (AUTH0060) |
| Threat review – TB-1 browser → edge, gateway, identity-provider pages | S: password guessing – lockout, edge rate limit; I: user-name enumeration – same message for unknown and wrong, inactive only after the correct password; T: forged callback – state and PKCE; D: sign-in flood – rate limit and WAF |
| Threat review – TB-4 gateway → identity provider | S: code interception – PKCE and client secret; T: forged tokens – signature, issuer, audience checks |

###### 4.2.4.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Sign-in success or failure | None | Gateway `session-start` with flow reference, user and `sid` (ADM0040); identity-provider events (AUTH0060) | None |

###### 4.2.4.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH0010-S01 | Sign in, any case | Positive | FR-AUTH-001 | EMP0007 with own password | "emp0007" signs in; dashboard | End-to-end |
| AUTH0010-S02 | Same message | Negative | FR-AUTH-003 | EMP9999 unknown, EMP0007 wrong password | Same message for both | Security test |
| AUTH0010-S03 | Lock | Negative | FR-AUTH-005, BR-AUTH-01 | 4 failures | 5th locks; for 15 minutes the correct password gets the generic message; attempts while locked are not counted and do not extend the lock | Integration |
| AUTH0010-S04 | Inactive | Negative | FR-AUTH-004 | EMP0009 disabled | Correct password: inactive message; wrong: generic message | Security test |
| AUTH0010-S05 | Identity provider down | Failure | FR-AUTH-008 | Unreachable | Unavailable message; nothing counted | Integration |
| AUTH0010-S06 | Unknown never locked | Edge | BR-AUTH-01 | 6 failures for EMP9999 | Generic message each time | Integration |
| AUTH0010-S07 | Disabled account not counted | Edge | BR-AUTH-05 | EMP0009 disabled | 6 wrong passwords: generic message each time; account never locked; correct password: inactive message | Security test |
| AUTH0010-S08 | Count resets on lock expiry | Edge | BR-AUTH-01 | EMP0007 locked at 10:00 | At 10:15 the lock has ended and the count is 0; one wrong password gives count 1, not a new lock | Integration |
| AUTH0010-S09 | Standing help text | Positive | FR-AUTH-005 | Sign-in page opened | Help text on the lock shown under the form | End-to-end |

##### 4.2.4.6 Notes, issues & assumptions

1. Assumption: the extension of D-190 is needed for the message order; verified against the selected identity provider at build start – if the standard step already meets BR-AUTH-02, only the change-password page needs it.

#### 4.2.5 AUTH0020 – Set password at first sign-in or after a reset (Module: AUTH, Approved)

##### 4.2.5.1 Purpose, trigger and conditions

A user who signs in with a temporary password must set an own password before any other screen can be reached (UJ-SH-02; FR-AUTH-006, 010, 012, 013, 015).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Valid sign-in with a temporary password (after UM0010, UM0020 or UM0030) |
| Pre-conditions | Temporary credential marked "must change at next sign-in" |
| Post-conditions | Own password set; temporary password no longer works; session created; dashboard with "Password saved." |

##### 4.2.5.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Any user with a temporary password | Set password page | Own account |

##### 4.2.5.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AUTH-006, 010, 012, 013, 015; FR-UM-004 |
| BRD business / validation rules | VR-AUTH-01, 02; BR-AUTH-03 |
| BRD NFRs | NFR-03, NFR-SUP-01 |
| UX | SCR-SH-02 (set mode); UJ-SH-02 |
| Decisions | D-28, D-97, D-99, D-104, D-187, D-190 |
| Related functions – depends on | AUTH0010; UM0010, UM0020, UM0030 |
| Related functions – used by | SH0020 (dashboard) |

##### 4.2.5.4 Navigation & prototype reference

**Navigation:** Sign-in → Set password (no Cancel) → dashboard

**Prototype:** `docs/01-ux/mockups/html/scr-sh-02*.html`

##### 4.2.5.5 Solution approach

###### 4.2.5.5.1 Design description

The [Set password at first sign-in or after a reset] function covers these activities:

1. Require the new password
2. Save and continue

**Require the new password**

1. The identity provider's required "update password" step runs inside the sign-in, before the code is returned to the gateway, so no gateway session exists and no PMS page can be reached until it is done (FR-AUTH-006).
2. The page (styled to SCR-SH-02, set mode) has New password and Confirm, with the checklist of VR-AUTH-01 shown as met (✓) or not (○), not by colour alone (FR-AUTH-012). No Cancel.

**Save and continue**

1. The identity provider applies the policy (§4.2.3): length, character classes, does not contain the Employee Id (the user name), differs from the current (temporary) password; otherwise "The new password does not meet all the rules below." or "Passwords do not match." (VR-AUTH-01, 02).
2. On success the temporary flag is cleared, the sign-in completes, the gateway creates the session (API-AUTH-02) and the dashboard opens with "Password saved." (FR-AUTH-010). On a technical failure "Password could not be saved. Please try again." and the temporary password stays valid (FR-AUTH-015).

###### 4.2.5.5.2 Design notes

1. A temporary password does not expire (FR-AUTH-013): no expiry is set on the temporary credential; a later reset replaces it (UM0030).
2. "Password saved." is shown by the shell from a flag the gateway adds to the post-sign-in redirect.

###### 4.2.5.5.3 Sequence & orchestration

As AUTH0010, with the Set password page between the credential check and the code redirect.

###### 4.2.5.5.4 Frontend

| Item | Detail |
| --- | --- |
| Screen behaviour | Identity-provider page styled to SCR-SH-02; live checklist |
| Client-side validation | Checklist and match (VR-AUTH-01, 02), repeated by the identity provider |
| State handling | Fields cleared after a refusal |
| Reusable components | Theme |

###### 4.2.5.5.5 Backend

Identity-provider required action and password policy; API-AUTH-02 afterwards.

###### 4.2.5.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| User account (identity provider) | U | Credential, temporary flag |

###### 4.2.5.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-AUTH-01 | Page and identity provider | – | – | "The new password does not meet all the rules below." |
| VR-AUTH-02 | Page and identity provider | – | – | "Passwords do not match." |
| FR-AUTH-015 | Identity provider | – | – | "Password could not be saved. Please try again." |

###### 4.2.5.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | Inside an authenticated sign-in at the identity provider |
| Sensitive fields | New password |
| Masking (UI / API response) | Password fields masked |
| Encryption (in transit / at rest / field-level) | TLS; hashed (ADR-003) |
| Logging rule | Event "password set" without value (AUTH0060) |
| Threat review – TB-1 | S: someone else uses the temporary password – shown once to the Admin only, replaced at first sign-in; I: password in transit – TLS |

###### 4.2.5.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Password set | None | Identity-provider event "update password" (AUTH0060); gateway `session-start` | None |

###### 4.2.5.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH0020-S01 | First sign-in | Positive | FR-AUTH-010 | New employee | Set password, then dashboard with "Password saved."; temporary password refused next time | End-to-end |
| AUTH0020-S02 | Direct address | Negative | FR-AUTH-006 | Opens the dashboard address | Set password shown again | End-to-end |
| AUTH0020-S03 | Contains the Employee Id | Negative | FR-AUTH-012, VR-AUTH-01 | "Emp0007!x" for EMP0007 (contains the Employee Id, not equal to it) | Refused with "The new password does not meet all the rules below." | Integration |
| AUTH0020-S04 | Old temporary password unused 10 days | Positive | FR-AUTH-013 | Issued 10 days ago | Set password opens | Integration |

##### 4.2.5.6 Notes, issues & assumptions

1. None.

#### 4.2.6 AUTH0030 – Change my password (Module: AUTH, Approved)

##### 4.2.6.1 Purpose, trigger and conditions

Any signed-in user changes their password from the user menu, entering the current password, the new password and its confirmation on one page; the user's other sessions end and the current one continues (FR-AUTH-011, 012, 015, 022; D-100).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | User menu → Change password (SCR-SH-00) |
| Pre-conditions | Signed in |
| Post-conditions | New password; other sessions ended; this session continues; dashboard with "Password saved." – or Cancel back to the dashboard |

##### 4.2.6.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee, Manager, Admin | Change own password | Own account |

##### 4.2.6.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AUTH-011, 012, 015, 022 |
| BRD business / validation rules | VR-AUTH-01, 02; BR-AUTH-04 |
| BRD NFRs | NFR-03, NFR-SUP-01 |
| UX | SCR-SH-02 (change mode), SCR-SH-00 user menu |
| Decisions | D-28, D-97, D-100, D-187, D-190 |
| Related functions – depends on | AUTH0010 |
| Related functions – used by | AUTH0040 (back-channel logout of the other sessions) |

##### 4.2.6.4 Navigation & prototype reference

**Navigation:** User menu → Change password → dashboard (save or Cancel)

**Prototype:** `docs/01-ux/mockups/html/scr-sh-02*.html` (change mode)

##### 4.2.6.5 Solution approach

###### 4.2.6.5.1 Design description

The [Change my password] function covers these activities:

1. Open the change page
2. Check and save at the identity provider
3. End the other sessions and return

**Open the change page**

1. The menu item navigates to [API-AUTH-04 : GET /api/auth/v1/change-password (Purpose : redirect to the identity provider's change-password page)]; the gateway starts an application-initiated action at the identity provider for the signed-in user.

**Check and save at the identity provider**

1. The PMS change-password page of the identity provider (extension, D-190), styled to SCR-SH-02 change mode, shows Current password, New password, Confirm and the checklist, with Save and Cancel.
2. It checks the current password ("Current password is incorrect.", VR-AUTH-02), then the policy and the match (VR-AUTH-01, 02); it saves the new password, or shows "Password could not be saved. Please try again." and keeps the old one (FR-AUTH-015).

**End the other sessions and return**

1. After saving, the identity provider ends every other session of the user (back-channel logout to the gateway, AUTH0040) and keeps the current one (D-100); the browser returns through the gateway to the dashboard with "Password saved.". Cancel returns to the dashboard without change.

###### 4.2.6.5.2 Design notes

1. **Extension (D-190).** The page and the current-password check are part of the PMS identity-provider extension; PMS services and the gateway never see a password (ADR-003). Listed for replatforming with the identity provider.

###### 4.2.6.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant B as Browser
  participant GW as API gateway
  participant IDP as Identity provider
  B->>GW: API-AUTH-04 change password
  GW-->>B: Redirect to change-password action
  B->>IDP: Current, new and confirm
  alt Wrong current or policy not met
    IDP-->>B: Page with the message
  else Saved
    IDP->>GW: Back-channel logout of the other sessions
    IDP-->>B: Redirect back to the gateway
    GW-->>B: Dashboard with Password saved
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call | Browser → gateway → identity provider | API-AUTH-04, application-initiated action | – |
| 2 | Back-channel | Identity provider → gateway | API-AUTH-06 | Other sessions dropped |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Browser → gateway | Change password | Redirect to the identity provider |
| 2 | Browser → identity provider | Current, new, confirm | Message, or saved |
| 3 | Identity provider → gateway | Back-channel logout of other sessions | Those sessions dropped |
| 4 | Identity provider → gateway → browser | Return | Dashboard with "Password saved." |

###### 4.2.6.5.4 Frontend

User-menu item (SH0010); page as the identity-provider theme; toast on return.

###### 4.2.6.5.5 Backend

API-AUTH-04; identity-provider extension; API-AUTH-06 for the other sessions.

###### 4.2.6.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| User account (identity provider) | R, U | Current-password check, new credential, sessions |
| Gateway session | D (other sessions) | Dropped by AUTH0040 |

###### 4.2.6.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-AUTH-02 – current password | Identity provider | – | – | "Current password is incorrect." |
| VR-AUTH-01, 02 | Identity provider | – | – | As AUTH0020 |
| FR-AUTH-015 | Identity provider | – | – | "Password could not be saved. Please try again." |

###### 4.2.6.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AUTH-04 needs a session; the action applies only to the signed-in user |
| Sensitive fields | Current and new password |
| Masking (UI / API response) | Masked fields |
| Encryption (in transit / at rest / field-level) | TLS; hashed |
| Logging rule | Event "update password" without value |
| Threat review – TB-1 | S: unattended session used to change the password – current password required; I: password in transit – TLS |
| Threat review – TB-4 | T: forged back-channel logout – signed logout token checked by the gateway |

###### 4.2.6.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Password changed | None | Identity-provider event (AUTH0060); gateway `back-channel-logout` for the other sessions | None |

###### 4.2.6.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH0030-S01 | Change on two browsers | Positive | FR-AUTH-011, D-100 | EMP0007 on two browsers | Changed in one; the other opens sign-in at its next action; this one continues | End-to-end |
| AUTH0030-S02 | Wrong current | Negative | FR-AUTH-011 | Wrong current password | "Current password is incorrect."; not changed | Integration |
| AUTH0030-S03 | Same as current | Negative | FR-AUTH-012 | New equals current | Refused | Integration |
| AUTH0030-S04 | Cancel | Positive | FR-AUTH-011 | Cancel | Dashboard, nothing changed | UI |

##### 4.2.6.6 Notes, issues & assumptions

1. As AUTH0010 note 1 (extension verified at build start).

#### 4.2.7 AUTH0040 – End the session after 30 minutes idle or at the absolute limit (Module: AUTH, Approved)

##### 4.2.7.1 Purpose, trigger and conditions

A session ends after 30 minutes without activity or 10 hours after sign-in, and when the identity provider ends it (deactivation, password reset, role change, own password change on another browser); the next action opens the sign-in page (FR-AUTH-020, 021, 022; FR-CMN-016).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Idle or absolute limit reached at the gateway; back-channel logout from the identity provider (API-AUTH-06) |
| Pre-conditions | A gateway session exists |
| Post-conditions | Gateway session dropped and its identity-provider session ended; next request 401 → sign-in page with the one message "Your session has expired. Please sign in again." for every ended session – time limit or Admin action (FR-AUTH-022, FR-CMN-016) |

##### 4.2.7.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (gateway, identity provider) | End sessions | The session or the user's sessions |

##### 4.2.7.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AUTH-020, 021, 022; FR-CMN-016; FR-UM-006, 007, 011 |
| BRD business / validation rules | BR-AUTH-04 |
| BRD NFRs | NFR-03 |
| UX | SCR-SH-00, SCR-SH-01 |
| Decisions | D-26, D-97, D-100, D-110 (6), D-111, D-187, D-190; ADR-004 |
| Related functions – depends on | AUTH0010; UM0030 to UM0050, AUTH0030 (back-channel logouts) |
| Related functions – used by | Shell (401 handling, anchor §6.5) |

##### 4.2.7.4 Navigation & prototype reference

**Navigation:** Any screen → next action → sign-in page

**Prototype:** None

##### 4.2.7.5 Solution approach

###### 4.2.7.5.1 Design description

The [End the session after 30 minutes idle or at the absolute limit] function covers these activities:

1. Time limits at the gateway
2. Back-channel logout from the identity provider
3. Next request after the end

**Time limits at the gateway**

1. The gateway records the sign-in time and the last request time of each session; a request after 30 minutes idle or 10 hours since sign-in finds the session expired (D-26, D-111). Every session of a user times out on its own (FR-AUTH-021).
2. On expiry the gateway drops the session and ends that identity-provider session through the identity provider's logout endpoint with the session's tokens, so the refresh token can no longer be used (D-190). The identity-provider session has the same limits, so both normally end together.

**Back-channel logout from the identity provider**

1. [API-AUTH-06 : POST /api/auth/v1/internal/backchannel-logout (Purpose : end the sessions named by the identity provider's logout token; relay to peer instances)]: the gateway checks the logout token (signature, issuer, audience, event, `sid` or `sub`), drops the matching sessions and relays the token to its peer instances, which do the same (Part01 §9.3). Reachable only inside the cluster.
2. A session missed by the relay (instance down at that moment) fails at its next refresh, at most 5 minutes later (D-111).

**Next request after the end**

1. The gateway answers 401 with GW-ACC-001; the shell navigates to API-AUTH-01 with `reason=expired` for every ended session (time limit, or sessions ended by the Admin's deactivation, reset or role change), so the sign-in page shows "Your session has expired. Please sign in again."; unsaved entries are lost; no warning before the timeout (Future).
2. Sessions are held in gateway memory with session affinity at the edge (ADR-004, D-110 (6)); a gateway restart ends its sessions, and users sign in again (handed to PMS-HLD-Part03-M5-SUP).

###### 4.2.7.5.2 Design notes

1. After a back-channel logout the user returns to sign-in; FR-AUTH-022 says only that the next action opens the sign-in page, so the page shows the one expiry message of FR-CMN-016 for every ended session; there is no second message for an Admin-triggered end.

###### 4.2.7.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant IDP as Identity provider
  participant G1 as Gateway instance 1
  participant G2 as Gateway instance 2
  participant B as Browser
  IDP->>G1: Back-channel logout token (sid or sub)
  G1->>G1: Check token, drop sessions
  G1->>G2: Relay logout token
  G2->>G2: Drop sessions
  B->>G2: Next request with old cookie
  G2-->>B: 401 session expired
  B->>G2: API-AUTH-01 with reason expired
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Back-channel | Identity provider → gateway | API-AUTH-06 | Relay to peers; refresh failure as backstop |
| 2 | Sync call | Gateway → identity provider | Logout endpoint (time limits) | Both sessions ended |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Identity provider → gateway 1 | Logout token | Token checked, sessions dropped |
| 2 | Gateway 1 → gateway 2 | Relay | Sessions dropped |
| 3 | Browser → gateway | Next request | 401 |
| 4 | Browser → gateway | Start sign-in with `reason=expired` | Sign-in page with the expiry message |

###### 4.2.7.5.4 Frontend

Shared API client: 401 → API-AUTH-01 with `reason=expired` (anchor §6.5).

###### 4.2.7.5.5 Backend

Gateway session limits; API-AUTH-06; logout call to the identity provider.

###### 4.2.7.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| Gateway session (memory) | U, D | Last request time; dropped at the end |
| Identity-provider session | D | Ended with the gateway session |

###### 4.2.7.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-AUTH-04 – session ended | Gateway | GW-ACC-001 | 401 | "Your session has expired. Please sign in again." |
| – invalid logout token | Gateway | – (WARN `logout-token-invalid`) | 400 | – |

###### 4.2.7.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AUTH-06 cluster-internal; logout token signature checked |
| Sensitive fields | Tokens in gateway memory only |
| Masking (UI / API response) | – |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | Session id, user, reason (`idle`, `absolute`, `back-channel`); never tokens or cookies |
| Threat review – TB-1 | S: unattended or stolen session – idle and absolute limits, ended at the identity provider too |
| Threat review – TB-4 | T: forged logout token – signature check, internal endpoint only; D: logout flood – internal only |

###### 4.2.7.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Session ended | None | Gateway `session-end` with reason, or `back-channel-logout` | None |

###### 4.2.7.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH0040-S01 | Idle 30 minutes | Positive | FR-AUTH-020 | Idle 30 minutes | Next click: sign-in page with the expiry message | End-to-end |
| AUTH0040-S02 | Two browsers | Positive | FR-AUTH-021 | One idle, one active | Only the idle one ends | End-to-end |
| AUTH0040-S03 | Relay | Positive | Part01 §9.3 | Session on instance 2, logout received by instance 1 | Session on instance 2 ended | Integration |
| AUTH0040-S04 | Relay missed | Failure | D-111 | Instance 2 restarting during the logout | Session ends at its next refresh (≤ 5 minutes) | Integration |
| AUTH0040-S05 | Absolute limit | Positive | D-111 | Active for 10 hours | Next request: sign-in with the expiry message | Integration |
| AUTH0040-S06 | Ended by the Admin | Positive | FR-AUTH-022, FR-CMN-016 | EMP0007 signed in; the Admin resets the password | EMP0007's next action opens the sign-in page with "Your session has expired. Please sign in again." | End-to-end |

##### 4.2.7.6 Notes, issues & assumptions

1. Reference: shared session store (Redis) is Future (D-110 (6)).

#### 4.2.8 AUTH0050 – Log out (Module: AUTH, Approved)

##### 4.2.8.1 Purpose, trigger and conditions

Log out from the user menu, without confirmation, ends the session in PMS and in the identity provider and opens the sign-in page without a message; Back does not show PMS pages again (FR-AUTH-023, UJ-SH-05).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | User menu → Log out (SCR-SH-00) |
| Pre-conditions | Signed in |
| Post-conditions | This session ended at the gateway and the identity provider; cookie cleared; other sessions unaffected (FR-AUTH-021) |

##### 4.2.8.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee, Manager, Admin | Log out | Own current session |

##### 4.2.8.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AUTH-021, 023 |
| BRD business / validation rules | BR-AUTH-04 |
| BRD NFRs | NFR-03 |
| UX | SCR-SH-00; UJ-SH-05 |
| Decisions | D-97 (10), D-187 |
| Related functions – depends on | AUTH0010 |
| Related functions – used by | SH0010 (user menu) |

##### 4.2.8.4 Navigation & prototype reference

**Navigation:** User menu → Log out → sign-in page

**Prototype:** `docs/01-ux/mockups/html/scr-sh-00*.html`

##### 4.2.8.5 Solution approach

###### 4.2.8.5.1 Design description

The [Log out] function covers these activities:

1. End the session
2. Return to the sign-in page

**End the session**

1. The shell sends [API-AUTH-05 : POST /api/auth/v1/logout (Purpose : end the gateway and identity-provider session)] with the CSRF token; the gateway ends the identity-provider session of this session (logout started by the application, Part01 §9.3), drops its session and clears the cookie. A failure to reach the identity provider does not keep the gateway session: it is dropped anyway and the identity-provider session ends at its idle limit.

**Return to the sign-in page**

1. The shell navigates to API-AUTH-01 without `reason`, so the sign-in page shows no message. Back shows no PMS data: API responses are not cached (Part01 §9.8) and any page opened again gets 401 and returns to sign-in.

###### 4.2.8.5.2 Design notes

1. POST with the CSRF token prevents a forged log-out link.

###### 4.2.8.5.3 Sequence & orchestration

Single call API-AUTH-05, then API-AUTH-01; no diagram.

###### 4.2.8.5.4 Frontend

User-menu item, no confirmation (D-97 (10)).

###### 4.2.8.5.5 Backend

API-AUTH-05 at the gateway.

###### 4.2.8.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| Gateway session, identity-provider session | D | Ended |

###### 4.2.8.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| – CSRF token missing | Gateway | GW-ACC-002 | 403 | Generic message with reference |

###### 4.2.8.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | Session and CSRF token |
| Sensitive fields | None |
| Masking (UI / API response) | – |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | `session-end` reason `logout` |
| Threat review – TB-1 | T: forged log out – POST with CSRF token; I: pages shown after log out – no caching, 401 on any call |

###### 4.2.8.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Log out | None | Gateway `session-end` reason `logout`; identity-provider logout event | None |

###### 4.2.8.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH0050-S01 | Log out and Back | Positive | FR-AUTH-023 | Signed in | Sign-in page without message; Back shows sign-in | End-to-end |
| AUTH0050-S02 | Other browser | Positive | FR-AUTH-021 | Signed in on two browsers | The other stays signed in | End-to-end |

##### 4.2.8.6 Notes, issues & assumptions

1. None.

#### 4.2.9 AUTH0060 – Record security events (Module: AUTH, Approved)

##### 4.2.9.1 Purpose, trigger and conditions

The identity provider records every successful and failed sign-in, lock, log out, password set, change and reset, account creation, role change and deactivation, with the user and the time, never the password; IT operations read them for investigation (FR-AUTH-030, D-97 (9)).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Any of those events at the identity provider |
| Pre-conditions | Events enabled in the realm (§4.2.3) |
| Post-conditions | Event in the identity provider's event store (90 days) and in the log store as a security record (90 days Production, 14 days Dev and QA) |

##### 4.2.9.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (identity provider) | Write | – |
| IT operations | Read through log search (and the console inside the cluster) | All |
| Employee, Manager, Admin | None (viewer Phase 2) | – |

##### 4.2.9.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-AUTH-030; FR-ADM-104 |
| BRD business / validation rules | BR-ADM-02 |
| BRD NFRs | NFR-05, NFR-SUP-01, NFR-SUP-05 |
| UX | None |
| Decisions | D-97 (9), D-98, D-101, D-111, D-190 |
| Related functions – depends on | AUTH0010 to AUTH0050, UM0010 to UM0050 |
| Related functions – used by | ADM0020 (on request), KPI and alert on sign-in failures (Part01 §10.6, §10.7) |

##### 4.2.9.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 4.2.9.5 Solution approach

###### 4.2.9.5.1 Design description

The [Record security events] function covers these activities:

1. Record at the identity provider
2. Forward to the log store
3. Show who performed an Admin change

**Record at the identity provider**

1. User events (sign-in, sign-in error with reason incl. lock and inactive, log out, password set and change) and admin events (account create, role change, credential reset, enable or disable, sessions ended) are stored in the identity provider's event store with event type, user name, session id, client and UTC time; expiry 90 days (D-190).
2. Admin events are stored without request bodies, so a temporary password sent by UM0010 or UM0030 is never recorded (FR-ADM-104, NFR-SUP-01).

**Forward to the log store**

1. An event listener writes each event as a security record (Part01 §10.2, §10.3: `event_type`, user, session id, outcome, no personal values) to standard output; the collector ships it to the log store, kept 90 days in Production and 14 days in Dev and QA. The identity provider's own store is the fallback if forwarding is interrupted.

**Show who performed an Admin change**

1. The identity provider sees account changes as made by the EIMS user-management client. Who performed them (the Admin) is in the EIMS activity log and USER_ACCOUNT audit entry of the same change (EIMS0020, EIMS0040 to EIMS0060), with the flow reference; IT operations link the two by Employee Id and time (FR-AUTH-030 "who performed it").

###### 4.2.9.5.2 Design notes

1. Sign-ins are linked to the gateway's `session-start` by session id (ADM0040).

###### 4.2.9.5.3 Sequence & orchestration

None – event recording and log shipping (Part01 §10.1).

###### 4.2.9.5.4 Frontend

None.

###### 4.2.9.5.5 Backend

Identity-provider event configuration and listener; collector.

###### 4.2.9.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| Identity-provider event store | C, expiry | User and admin events, 90 days |

###### 4.2.9.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| – forwarding interrupted | Collector | – | – | Buffered; events kept in the identity-provider store |

###### 4.2.9.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API; log search for IT operations only |
| Sensitive fields | None recorded (no passwords, no request bodies) |
| Masking (UI / API response) | Collector masking as second line |
| Encryption (in transit / at rest / field-level) | Cluster-internal; identity-provider database storage |
| Logging rule | This function |
| Threat review – TB-4 | R: account change without a record – admin events plus the EIMS audit entry; I: secrets in events – request bodies off |

###### 4.2.9.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Security event | None; alert to the Security / IT owner above the threshold (Part01 §10.7) | Security record in the log store | None in PMS databases |

###### 4.2.9.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH0060-S01 | Admin reset | Positive | FR-AUTH-030 | Admin resets EMP0007 | Admin event for EMP0007 with time, no password; EIMS audit entry names the Admin | Integration |
| AUTH0060-S02 | Failed sign-in and lock | Positive | FR-AUTH-030 | 5 failures | 5 error events and the lock | Integration |
| AUTH0060-S03 | No password anywhere | Negative | NFR-SUP-01 | Any password change | No password in events or log store | Security test |

##### 4.2.9.6 Notes, issues & assumptions

1. Event store sizing (about 100 users) is part of PMS-HLD-Part03-M5-SUP (identity-provider store, need basis).

### 4.3 Notification management

#### 4.3.0 Overview

Need-basis result: **Not applicable in the POC – Phase 2 (C-05, D-57).** PMS sends no email or SMS. Users are guided in the application by dashboard to-do items, the approvals inbox and list statuses (anchor §6.4, XF-05); the in-app items of the module BRDs §10 (NOT-EIMS, NOT-AMS, NOT-LMS, NOT-SMS) are designed in the module documents as tiles, to-do items and inbox items. The temporary password is passed on by the Admin outside PMS (D-104). Operational alerts to IT operations (Part01 §10.7) are not business notifications.

| NOT id | Notification type | Trigger (event / schedule) | Mode (real-time / batch) | Recipients | In-app | Email | Template id |
| --- | --- | --- | --- | --- | --- | --- | --- |
| – | None in the POC (channels, templates, preferences, reminders, escalation – Phase 2) | – | – | – | – | – | – |

#### 4.3.1 NM0010 – Notification engine (Module: NM, Deferred)

Phase 2 (C-05, D-57) – not designed in this phase.

#### 4.3.2 NM0020 – Notification bell & history (Module: NM, Deferred)

Phase 2 – not designed in this phase.

#### 4.3.3 NM0030 – Manage notification rules & templates (Module: NM, Deferred)

Phase 2 – not designed in this phase.

### 4.4 Document management

#### 4.4.1 DM0010 – Manage document (Module: DM, Deferred)

Need-basis result: **Not applicable in the POC – Phase 2 (D-57).** No module stores attachments or documents (PMS-BRD-M1-EIMS to M4-SMS); file types, size, malware scanning, storage and retention are Phase 2.

## 5. NFR summary & inventories

### 5.1 NFR summary

| Seq | NFR id | Category | Requirement | Design approach | Applicable function(s) |
| --- | --- | --- | --- | --- | --- |
| 1 | NFR-01 | Performance | Sign-in and password pages within the page-load target | Identity-provider pages served from the same host; no PMS call during sign-in; one `/session` read after it | AUTH0010 to AUTH0030 |
| 2 | NFR-02 | Availability | Identity provider part of PMS availability | Identity provider and gateway health checks and alerts (Part01 §10.7); Admin account actions refused with the reference when the identity provider is down (UM0010 to UM0050); unavailable page at sign-in (AUTH0010) | UM0010 to UM0050, AUTH0010 |
| 3 | NFR-03 | Security | Role and scope on every request; generic sign-in messages; no readable passwords | Gateway route policy plus service checks in the query (UM0060); neutral response (UM0070); BR-AUTH-02 message order (AUTH0010); passwords only at the identity provider (ADR-003) | UM0060, UM0070, AUTH0010 to AUTH0030 |
| 4 | NFR-05 | Auditability | Who changed what and when | Audit writer in every service, same transaction (ADM0010); security events (AUTH0060) | ADM0010, ADM0020, AUTH0060 |
| 5 | NFR-09 | Logging and observability | Activity log with one flow reference | Entry, step and exit records; gateway-created reference carried on calls, events and jobs (ADM0030, ADM0040) | ADM0030 to ADM0060 |
| 6 | NFR-SUP-01 | Security | No readable passwords anywhere | Passwords only on identity-provider pages and in transit to it; never stored, audited or logged by PMS; admin events without request bodies | UM0010, UM0030, AUTH0010 to AUTH0030, AUTH0060 |
| 7 | NFR-SUP-02 | Security | Every role × screen and action checked, incl. direct links | Server decides (UM0070); deny-by-default route policy with a pipeline test; direct-link tests per role | UM0060, UM0070 |
| 8 | NFR-SUP-03 | Security | No user-name enumeration; lockout | Same message for unknown, wrong and locked; disabled accounts not counted; inactive only after the correct password; 5 failures → 15 minutes | AUTH0010 |
| 9 | NFR-SUP-04 | Privacy | No unmasked personal data in logs | Allow-list logging and collector masking; log review in security testing | ADM0030 |
| 10 | NFR-SUP-05 | Auditability | Every change found; every flow traceable | ADM0010, ADM0020, ADM0040 | ADM0010 to ADM0040 |

### 5.2 API inventory

Roll-up of the APIs designed in this document; the API id is the key. Resilience defaults: Part01 §8.5.

| API id | API name | Purpose | Method & endpoint | Request (key fields) | Roles | Idempotent | Function |
| --- | --- | --- | --- | --- | --- | --- | --- |
| API-UM-01 | Find account | Find the account by user name (INT-08) | GET /idp-admin/users?username={employeeId}&exact=true | Employee Id | EIMS user-management client | Yes (read) | UM0010, UM0030 to UM0050 |
| API-UM-02 | Create account | Create an enabled account (INT-08) | POST /idp-admin/users | Employee Id, role, temporary password | As above | Keyed by Employee Id (take-over) | UM0010 |
| API-UM-03 | Set role | Grant EMPLOYEE or MANAGER, remove the other | PUT /idp-admin/users/{accountId}/role | Role | As above | Yes | UM0010, UM0050 |
| API-UM-04 | Set temporary password | Replace the credential, change required | PUT /idp-admin/users/{accountId}/temporary-password | Temporary password | As above | Repeat replaces | UM0010, UM0030 |
| API-UM-05 | Clear lock | End a lock, reset the failed count | DELETE /idp-admin/users/{accountId}/lock | – | As above | Yes | UM0010, UM0030 |
| API-UM-06 | Enable or disable | Set enabled | PUT /idp-admin/users/{accountId}/enabled | Enabled | As above | Yes | UM0010, UM0040 |
| API-UM-07 | End all sessions | End every session, back-channel logout | POST /idp-admin/users/{accountId}/logout | – | As above | Yes | UM0010, UM0030 to UM0050 |
| API-AUTH-01 | Start sign-in | Authorization code flow, redirect to sign-in | GET /api/auth/v1/login | `reason` (optional) | Public | Yes | AUTH0010, AUTH0040 |
| API-AUTH-02 | Sign-in callback | Code exchange, session, cookie | GET /api/auth/v1/callback | code, state | Public (state, PKCE) | No | AUTH0010, AUTH0020 |
| API-AUTH-03 | Current session | User name, display name, role, CSRF token | GET /api/auth/v1/session | – | Any signed-in user | Yes (read) | AUTH0010, SH0010 |
| API-AUTH-04 | Change password | Redirect to the change-password page | GET /api/auth/v1/change-password | – | Any signed-in user | Yes | AUTH0030 |
| API-AUTH-05 | Log out | End the gateway and identity-provider session | POST /api/auth/v1/logout | CSRF token | Any signed-in user | Yes | AUTH0050 |
| API-AUTH-06 | Back-channel logout | End sessions named by the logout token, relay | POST /api/auth/v1/internal/backchannel-logout | Logout token | Identity provider, peer gateway instances (cluster-internal) | Yes | AUTH0040 |

### 5.3 Event inventory

| Seq | Event | Producer | Consumer(s) | Queue / topic | Key payload fields | Function |
| --- | --- | --- | --- | --- | --- | --- |
| – | None – SUP publishes and consumes no broker events. Security events of the identity provider go to the log store, not the broker (AUTH0060) | – | – | – | – | – |

### 5.4 Scheduled job inventory

| Seq | Job | Schedule | Purpose | Function |
| --- | --- | --- | --- | --- |
| 1 | JOB-SUP-01 Activity-log purge (BRD, FR-ADM-116) | Daily 02:00 IST in the BRD; met by the log store's 90-day retention setting, which removes older entries every day – no PMS job | Remove activity-log entries older than 90 days in Production; audit entries not affected | ADM0030 |
| – | Identity-provider event expiry (90 days, FR-AUTH-030) is a setting of the identity provider | – | – | AUTH0060 |

### 5.5 Configuration parameter inventory

Deployment settings per environment, changed by release or deployment only, never by the Admin (PMS-BRD-M5-SUP §4, D-97, D-111).

| Parameter | Default | Unit | Changeable by | Used by function(s) |
| --- | --- | --- | --- | --- |
| Session idle timeout (gateway and identity provider) | 30 | minutes | Deployment setting | AUTH0040 |
| Session absolute limit | 10 | hours | Deployment setting | AUTH0040 |
| Access-token lifetime | 5 | minutes | Deployment setting | AUTH0040, UM0060 |
| Failed sign-ins before lock | 5 | attempts in a row | Deployment setting | AUTH0010 |
| Lock duration | 15 | minutes | Deployment setting | AUTH0010, UM0030 |
| Password policy | 8 characters; upper, lower, digit, special; does not contain the Employee Id (user name) – the identity provider rule must be "does not contain the user name", not "is not equal to the user name", checked when the realm is set up; history 1 | – | Deployment setting | AUTH0020, AUTH0030 |
| PMS Administrator user name | `pmsadmin` | – | Deployment setting | UM0020 |
| INT-08 timeouts | connect 1, response 5 | seconds | Deployment setting | UM0010 to UM0050 |
| Identity-provider event expiry | 90 | days | Deployment setting | AUTH0060 |
| Activity and security log retention | 90 Production; 14 Dev and QA | days | Deployment setting (log store) | ADM0030, AUTH0060 |
| Gateway payload limit | 1 | MB | Deployment setting | §5.6 GW-VAL-001 |
| Gateway rate limits per user and route; edge limit per client address on sign-in | Set in the security standard | requests per minute | Deployment setting | §5.6 GW-ACC-003, AUTH0010 |

### 5.6 Error code catalogue

Owned by this document: the gateway codes (anchor §6.3 row "API gateway"). There are no UM-, AUTH- or ADM- codes: UM failures surface through the calling EIMS function as EIMS-SYS-002, AUTH messages are texts of the identity provider's pages (§4.2.4 to §4.2.6), and ADM has no API (D-191).

| Error code | HTTP status | Meaning | Message |
| --- | --- | --- | --- |
| GW-ACC-001 | 401 | No session or session ended (idle, absolute, back-channel, log out) | Shell goes to sign-in: "Your session has expired. Please sign in again." (FR-CMN-016) |
| GW-ACC-002 | 403 | CSRF token missing or invalid on POST or PUT | Generic system message with "Reference: <flow reference>" |
| GW-ACC-003 | 429 | Rate limit reached | "Too many requests. Please wait a minute and try again." (D-213) |
| GW-VAL-001 | 413 | Request body over 1 MB | "This is too large to send. Shorten the longer text fields and try again." (D-213) |
| GW-SYS-001 | 503 | Module service or identity provider unavailable, or circuit open; at sign-in the unavailable page | Generic system message with the reference; sign-in: "PMS is unavailable right now. Please try again shortly." (FR-AUTH-008) |
| GW-SYS-002 | 504 | Module service did not answer in time | Generic system message with the reference |

## 6. Appendix

### 6.1 Future scope (not designed in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Audit viewer, Admin configuration, lookups and master data | PMS-BRD-M5-SUP §3.1, §4 | Phase 2 (ADM) |
| Notifications (email, SMS, preferences, reminders) | PMS-BRD-M5-SUP §7, C-05 | Phase 2 (NM) |
| Documents and attachments | PMS-BRD-M5-SUP §9 | Phase 2 (DM) |
| Self-service password reset; single sign-on; MFA (Admin first) | C-06, D-07, Part01 §9.4 | Future; MFA by identity-provider configuration |
| Password history and expiry; warning before the idle timeout | D-97 | Future |
| Reactivation of a deactivated account | D-71, BR-EIMS-07 | Future (API-UM-06 already supports it) |
| Delegation of approvals; skip-level manager view | R-02, D-63 | Future |
| Shared gateway session store (sessions survive a gateway restart) | D-110 (6) | Future |

### 6.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-P02M5-01 | Message wording for cases the BRD and UX do not cover: system error when no response arrived and no reference exists (ADM0050); rate limit (GW-ACC-003); request too large (GW-VAL-001) | HR Manager / product owner – PMS-HLD-Open-Items-Note §1, option A, decided 9 Dec 2026 | Closed (D-213): texts approved as written |
| OI-P02M5-02 | Identity-provider extension (D-190): confirm at build start whether the selected product's standard sign-in step already meets BR-AUTH-02; and that ending sessions through the admin interface sends the back-channel logout (D-189) | Dev lead – build start | Open |

### 6.3 Requirements handed to PMS-HLD-Part03-M5-SUP-Datamodel

| # | Requirement | Source |
| --- | --- | --- |
| 1 | User account, credentials, role, sessions and security events stay in the identity provider's own store – need basis records them, not PMS entities; event expiry 90 days; sizing for about 101 accounts | UM0010 to UM0050, AUTH0060; Part03 anchor §2.2 |
| 2 | USER_ACCOUNT audit entries are written in eims AUDIT_ENTRY (record type USER_ACCOUNT, record id = Employee Id; fields `created`, `role`, `enabled`, `password-reset` without values) – no change to the common structure | ADM0010, D-132 to D-134 |
| 3 | A read-only audit database role per module database (select on AUDIT_ENTRY only) for the history extract | ADM0020, D-188 |
| 4 | Gateway sessions are kept in gateway memory with session affinity (no PMS store in the POC); a restart ends them; shared store Future | AUTH0040, D-110 (6), D-190 |
| 5 | Activity log and security records are in the log store (not a PMS database), 90 days Production; audit and activity log volumes for the anchor §7 roll-up and Part01 §17 (OI-P03M4-01) | ADM0030, AUTH0060 |
| 6 | `flow_ref` char(14) on AUDIT_ENTRY, OUTBOX_EVENT and RECONCILIATION_RUN as already defined; format of ADM0040 | ADM0040 |

### 6.4 Items brought forward

Not in the template; records how the prompt points and open items were settled.

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) UM realisation, API ids, idempotency | SUP Part02 prompt | No SUP service; INT-08 operations API-UM-01 to 07, keyed by Employee Id (D-187, D-189) |
| (b) Identity-provider side of XF-01 and XF-09; ending sessions | SUP Part02 prompt | Create or take over; every account change ends all sessions with back-channel logout and refresh backstop (D-187, D-189) |
| (c) Identity-provider pages vs gateway session; security events | SUP Part02 prompt | Pages and policy at the identity provider with the PMS extension; session at the gateway; events 90 days in the identity-provider store and the log store (D-187, D-190) |
| (d) Audit, activity log, flow reference, refused requests | SUP Part02 prompt | ADM0010 to ADM0060 (D-188) |
| (e) GW and SUP error codes; configuration parameters | SUP Part02 prompt | §5.6 six GW codes, no SUP codes; §5.5 deployment settings (D-191) |
| (f) Threat review and masking | SUP Part02 prompt | TB-1, TB-4 owned, TB-2, TB-5 shared (D-187); no new boundary for log shipping (D-188); masking by allow-list (ADM0030) |
| OI-P02-01 | Part02 anchor §10.1 | Closed: EIMS side D-132 to D-134; identity-provider side D-187, D-189 |
| OI-P02M1-01 restore with the identity provider | PMS-HLD-Part02-M1-EIMS | Closed (D-201) – docs/04-standards/PMS-STD-04-Database-and-Data.md (STD-DB-24); UM0010 take-over noted |
| OI-P01a-05 service template | Part01a §7 | Reference: audit writer, logging component and flow-reference handling are part of it (ADM0010, ADM0030, ADM0040) |
| OI-P01a-07, OI-P01a-11 | Part01a §7 | Reference only – no SUP impact |
