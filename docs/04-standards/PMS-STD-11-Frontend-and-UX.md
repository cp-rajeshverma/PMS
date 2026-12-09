# PMS – Standard: Frontend and UX

Document ID: PMS-STD-11-FE-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 24 rules; design-system upkeep, accessibility enforcement and the frontend build budget set (values Part02 anchor §6.5 left to this standard) |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-208); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-208); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules for the PMS frontend: how the shell and the module packages are built, the shared design system, screen states, error handling, formats, accessibility, browser support, client-side security and performance. It serves OBJ-06 (D-61) and is followed by frontend developers, QA and the UX owner.

**Inputs.** PMS-HLD-Part02 anchor §6.5 (frontend conventions, style tokens, common components), PMS-HLD-Part01 §5.3, §9.5, §16.3, ADR-001 and ADR-004, PMS-HLD-Part01a group FE, `docs/01-ux` (journey index, module UX summaries and approved mockups, D-27, D-82), NFR-04, FR-CMN-008, FR-CMN-015, FR-CMN-016, FR-ADM-114, decisions D-117, D-122.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Composition and structure

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-FE-01 | The frontend must be one single-page application: the shell (`platform/shell-ui`) built with the module packages (`services/<module>/frontend`) into one build at build time; a module's code may be split into chunks of that one build. | ADR-001; AP-FE-02, AP-FE-03; STD-ARCH-14 | Review, Pipeline | frontend |
| STD-FE-02 | A module package must register with the shell its routes, menu entries and role access; it must not import code from another module package. | ADR-001; Part02 anchor §6.5 | Review, Pipeline | frontend |
| STD-FE-03 | The frontend must call the backend only through the gateway APIs with the shared API client; no screen may call a service or the identity provider directly. | AP-FE-01; Part02 anchor §6.5 | Review, Test | frontend |
| STD-FE-04 | Each page must load its own data from the module API and keep no copy across pages; after a command the affected records must be reloaded; the API is the source of truth. | Part02 anchor §6.5; FR-CMN-014 | Test | frontend |

### 3.2 Design system

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-FE-05 | Style tokens and common components must come from the design-system part of the shell (colours, shape, type, layout, and the components listed in Part02 anchor §6.5); a module package must not define tokens of its own or copy a component. | D-122; AP-FE-04; OI-P01a-03 | Review, Pipeline | frontend |
| STD-FE-06 | The design system must have one owner, a frontend lead named by the architect. A new token or common component must be added by pull request to the shell's design-system part and checked against the approved mockups before a module uses it. | D-122; Part02 anchor §6.5 | Review | frontend |
| STD-FE-07 | Component names must describe the purpose (for example `StatusBadge`, `ConfirmDialog`), one component per file, with typed properties; styles must use the tokens, not fixed values. | AP-FE-04; Part02 anchor §6.5 | Review, Pipeline | frontend |
| STD-FE-08 | A status must be shown by text plus colour, never by colour alone. | NFR-04; Part02 anchor §6.5 | Test | frontend |
| STD-FE-09 | Labels, messages and field names must be exactly those of the BRD and the UX summaries; English only; a screen must follow its approved mockup unless a decision changes both. | AP-FE-08; D-27, D-82; Part02 anchor §6.5 | Review | frontend |

### 3.3 Screen states, errors and formats

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-FE-10 | Every screen must handle the empty, loading, validation-error, system-error and no-access states as its UX summary §7 states. | AP-FE-10; Part02 anchor §6.5 | Test | frontend |
| STD-FE-11 | A dashboard card must load and fail on its own with a Retry action. | AP-RES-05; FR-CMN-008; STD-RES-06 | Test | frontend |
| STD-FE-12 | The shared API client must map responses: 401 to the sign-in page with the session-expired message; 403 or 404 with an ACC code to the no-access page; 400 or 422 to field or form messages; 409 to the refresh message; 5xx to an error panel with Retry and "Reference: <flow reference>". | Part02 anchor §6.5; FR-CMN-016, FR-ADM-114 | Test | frontend |
| STD-FE-13 | A bulk action must show its result per item and keep failed items selected. | FR-CMN-014; Part02 anchor §6.1 | Test | frontend |
| STD-FE-14 | Dates and times must be shown in IST, amounts with ₹ and 2 decimals, hours with 2 decimals; the formatting must live in one shared place. | AP-DATA-13; Part02 anchor §6.5 | Test | frontend |
| STD-FE-15 | A confirmation or required-remark dialog (up to 500 characters) must be used for reject, reopen, keep as is, dispute, discard, cancel, deactivate and reset password. | BR-CMN-03; Part02 anchor §6.5 | Test | frontend |

### 3.4 Accessibility and browsers

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-FE-16 | Every screen must meet WCAG 2.1 AA: contrast at least 4.5:1, operable by keyboard, a visible focus outline and the landmarks of SCR-SH-00. | AP-FE-07; NFR-04 | Test | frontend |
| STD-FE-17 | An automated accessibility check must run in every end-to-end run in QA; a serious or critical violation must fail the run. | AP-FE-07; Part01 §16.3; STD-TEST-09 | Pipeline | frontend, QA |
| STD-FE-18 | QA must check by keyboard and with a screen reader every new or changed screen before its release and record the result. | AP-FE-07; NFR-04 | Review, Test | QA |
| STD-FE-19 | The frontend must support the latest Chrome and Edge on the desktop at widths from 1366 px; tablet and phone layouts are not required in the POC. | AP-FE-06; NFR-04; D-117 | Test | frontend |

### 3.5 Client security and performance

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-FE-20 | The browser must hold no token and no secret: only the gateway session cookie, and the CSRF token on every POST and PUT. | AP-FE-09; ADR-004; STD-SEC-04 | Test | frontend |
| STD-FE-21 | Menu and button visibility by role is a convenience only; the server check is the real one, so a screen must never rely on hiding. | AP-SEC-07; Part01 §9.7 | Review, Test | frontend |
| STD-FE-22 | The frontend must not insert untrusted text as markup, must not use inline scripts or styles that break the Content-Security-Policy of the edge, and must leave output encoding to the UI library. | AP-SEC-13; STD-SEC-17, 23 | Review, Pipeline | frontend |
| STD-FE-23 | A module's package must be loaded on demand when its route is opened; the build must fail when the initial script is over 300 KB compressed. The limit may be changed only on a load-test result (STD-PERF-10). | STD-PERF-01; AP-PERF-07 | Pipeline | frontend |
| STD-FE-24 | Page-load time must be measured in the end-to-end and load tests against the 2 s target (STD-PERF-01). | Part01 §10.6; STD-PERF-01 | Test | frontend, QA |

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| (Part02 anchor §6.5) | Design-system detail rules: naming, component API, upkeep | Purpose-based names, typed properties, tokens only; one owner, change by pull request checked against the mockups | STD-FE-05 to 07 | D-208 |
| (AP-FE-07) | How accessibility is enforced | Automated gate in every end-to-end run plus a manual keyboard and screen-reader check per changed screen | STD-FE-17, 18 | D-208 |

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part02-Functional (anchor) §6.5 | Frontend conventions, style tokens, common components |
| docs/01-ux | Journeys, UX summaries and approved mockups |
| PMS-STD-05-Security | Cookie, CSRF, Content-Security-Policy |
| PMS-STD-09-Testing-and-Quality | End-to-end and accessibility tests |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-FE-01 | Name of the frontend lead who owns the design system, and choice of the accessibility check tool | STD-FE-06, 17 | Enterprise Architect | Build start |
