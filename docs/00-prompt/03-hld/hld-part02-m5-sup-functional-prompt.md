# Prompt – PMS-HLD-Part02-M5-SUP-Functional

| Field | Value |
| --- | --- |
| Document | docs/03-hld/PMS-HLD-Part02-M5-SUP-Functional.md |
| Template | templates/03-hld/hld-part02-sup-functional-template.md |
| Used | 4–5 Dec 2026 |
| Outcome | PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.5, all sections reviewed (D-187 to D-191): 19 functions ADM0010 to ADM0060, UM0010 to UM0070, AUTH0010 to AUTH0060; (a) no SUP service, INT-08 as API-UM-01 to 07 called by EIMS; (b) create or take over, every account change ends all sessions with back-channel logout; (c) identity-provider pages with a PMS extension (change password, sign-in message order), gateway session API-AUTH-01 to 06, security events 90 days; (d) audit writer in the service template, history extract procedure, allow-list activity log, gateway-created flow reference; (e) six GW codes, no SUP codes, deployment settings; (f) TB-1 and TB-4 owned, no log-shipping boundary; OI-P02-01 closed; OI-P02M5-01, 02; six requirements handed to PMS-HLD-Part03-M5-SUP; Part02 anchor rev 0.10 |
| Status | Used – final approval at the Stage 3 gate |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026,
target go-live 29 Jan 2027). Today: the HLD Part02 Functional Design for the supporting modules
(cross-module common functions), docs/03-hld/PMS-HLD-Part02-M5-SUP-Functional.md – the thirteenth of
the 14 HLD documents and the last functional document (order D-108: per module Part02 then Part03:
EIMS, AMS, LMS, SMS, SUP). The EIMS, AMS, LMS and SMS module documents set the depth and the
per-function chapter (D-38); the SUP template sets the structure (need basis first). Keep it
consistent with them and not heavier than needed.
Scope (need basis, PMS-BRD-M5-SUP §3, D-57, D-98): the 19 SUP system functions of the Part02 anchor §4
– UM0010 to UM0070 (user and access management), AUTH0010 to AUTH0060 (authentication and session),
ADM0010 to ADM0060 (audit log, activity log, flow reference, refused requests) – each designed with
the per-function chapter; the SUP steps of the cross-module flows XF-01 (onboarding and account
creation) and XF-09 (account changes ending sessions) – the flows themselves stay in the anchor;
the identity-provider admin interface INT-08 (anchor §7.1 row "Identity provider admin API"); the
gateway error codes GW-… (anchor §6.3 owner row); the SUP API, configuration-parameter and
error-code inventories. Need-basis results only, with their heading and phase: ADM master data and
Admin configuration (Phase 2, D-97), notification management NM (Phase 2, C-05), document management
DM (Phase 2). The shell functions SH0010 to SH0040 stay designed in the anchor (D-123); SUP designs
only what they call (UM0070 no-access page, ADM0050 reference in error messages, AUTH0050 log out).
The data side (identity-provider data, the audit entry, any gateway session store) belongs to
PMS-HLD-Part03-M5-SUP-Datamodel (next document).

1. Load context first (read, don't summarise back to me):
   - CLAUDE.md and memory/project/project-rules.md
     (PR-01: never use BMAD gds-* agents – use bmad-* equivalents;
      PR-02: never read, search, quote or reuse NPQMS reference content;
      PR-03: customer-facing documents never mention AI tools/agents or describe the delivery as
      AI-driven – author is "Rajesh Verma (Enterprise Architect)", human-accountable wording only;
      PR-04: token usage per stage + outcome in memory/usage/token-log.csv, every reading in
      memory/usage/session-readings.csv)
   - memory/project/design-artifact-conventions.md (function ids incl. the supporting prefixes UM,
     AUTH, ADM, NM, DM; per-function chapter D-38; SUP functions reuse the Part02 §3.2.1 structure
     with no appendix copy; API reference format, design status values, text-version table for
     every diagram, technology-neutral designs)
   - the latest handoff notes in memory/sessions/ (2026-12-04.md: SMS Part02 and Part03 handoffs)
   - docs/decisions/decision-log.md (newest first; use the next free D-id after the newest entry,
     D-187 at the time of writing) and docs/decisions/adr/ (ADR-001 to ADR-006; ADR-003 identity
     provider issues tokens and holds passwords, ADR-004 gateway holds the user tokens – browser gets
     only a session cookie, ADR-005 edge gateway with WAF above all)
   - docs/03-hld/PMS-HLD-Part02-Functional.md (latest revision, rev 0.9 at the time of writing) –
     §2 reading rules, §3.2 dependency map, §4 (UM0010 to UM0070, AUTH0010 to AUTH0060, ADM0010 to
     ADM0060, SH0010 to SH0040), §5.1 XF-01, §5.9 XF-09, §6.1 API conventions, §6.3 error codes (the
     neutral refused response D-99, the GW-… row owned by this document), §6.4 audit, activity log
     and notification conventions, §6.5 frontend (shell, no-access and system-error pages), §7.1
     INT-08 row, §8 NFR summary, §9 coverage rows for FR-UM, FR-AUTH, FR-ADM, §10.1 OI-P02-01
   - docs/03-hld/PMS-HLD-Part01-Architecture-and-Design.md (rev 0.9) – §8.2 row 9 (INT-08), §8.5
     resilience defaults, §9.1 to §9.10 (users and roles, identity provider, authentication flows,
     MFA approach, token design, session management, authorization model, API-level security,
     service-to-service authentication, secrets), §10.1 to §10.8 (logging architecture, log types,
     standard log record, logging per node, correlation and tracing, KPIs, alerts, privacy and
     retention), §16 security guidelines and OWASP mapping; PMS-HLD-Part01a §7 open items that touch
     SUP (OI-P01a-05 service template, OI-P01a-07, OI-P01a-11 – reference only)
   - docs/03-hld/PMS-HLD-Part03-Datamodel.md (rev 0.9) – §2.2 (identity-provider data not PMS
     entities), §2.3 user references varchar(30), §2.5 common AUDIT_ENTRY (record types incl.
     USER_ACCOUNT written by EIMS, insert-and-select-only grant, ix_audit_entry_record for the history
     extract), §6 classification, §7 activity-log retention note
   - the module BRD docs/02-brd/PMS-BRD-M5-SUP.md v1.0 – §3 need basis and POC scope of UM and AUTH,
     §3.3 hand-overs, §4 fixed business values, §5 FR-UM-001 to 015, §6 FR-AUTH-001 to 030 (sign
     in, passwords, session and log out, security events), §8 FR-ADM-101 to 117 (audit log, activity
     log, flow reference, refused requests, retention), §10 rules (VR-AUTH-01 and the others), §11
     data, §12 NFRs; the BRD anchor PMS-BRD.md §4 roles and data scope, BR-CMN-06 and 07, INT-08,
     NFR-03, NFR-05, NFR-09
   - the module documents as the pattern and the callers: docs/03-hld/PMS-HLD-Part02-M1-EIMS-Functional.md
     (rev 0.11) – EIMS0020, EIMS0040 to EIMS0060 calling UM0010 to UM0050 inside the EIMS
     transaction (OI-P02-01 settled for EIMS, D-132 to D-134), §5.2 OI-P02M1-01 (restore and
     accounts), the USER_ACCOUNT audit entries; PMS-HLD-Part02-M2-AMS, M3-LMS and M4-SMS for the
     latest depth and for how every function already references UM0060, UM0070 and ADM0010 to
     ADM0060 (activity-log step names, threat-review rows TB-1 to TB-5, D-130)

2. Inputs for the SUP Part02:
   - UX v1.1 (D-105): docs/01-ux/ux-summary/scr-sh-00-layout.md (user menu, log out, no-access and
     system-error pages), scr-sh-01-login.md, scr-sh-02-set-password.md; mockups
     docs/01-ux/mockups/html/scr-sh-0[0-2]*.html (reference them, don't copy them)
   - Decisions most relevant: D-24 (Admin is system-only), D-26 (idle timeout 30 minutes; lock 15
     minutes after 5 failed sign-ins), D-28 (password policy), D-29 (role chosen by the Admin, held
     with the user account), D-57 (UM and AUTH in the POC; ADM, NM, DM Phase 2), D-58, D-63 (Admin
     scope), D-97 (SUP rules: no Admin-changeable values, one PMS Administrator, new password differs,
     security events by the identity provider), D-98 (need-basis result, activity log of every use
     case), D-99 (FR-UM, FR-AUTH, neutral no-access page), D-101 (audit and activity log, retention 90
     days), D-110 (audit in the same transaction), D-111 (token lifetimes, refresh rotation, session,
     service-to-service identity), D-113 (volumetrics), D-122, D-123 (77-function index, SH in the
     anchor), D-130 (threat review per trust boundary), D-131 (role copy on the employee record with
     the identity provider as authority), D-132 to D-134 (UM calls inside the EIMS transaction),
     D-138, D-141, D-147, D-160 (audit pattern: decision fields through changed_by / changed_at);
     ADR-003, ADR-004, ADR-005
   - Points to settle while drafting (ask me where the inputs leave a choice):
     (a) how the UM functions are realised – identity-provider admin interface called by EIMS with a
         service account (INT-08), or a thin SUP service in between – and their API ids (INT-08
         endpoints by role, no product names) and idempotency keyed by Employee Id (anchor §7.1);
         update the anchor §7.1 INT-08 row;
     (b) the identity-provider side of XF-01 and XF-09: account created with the Employee Id and a
         temporary password, role change, password reset with unlock, deactivation – and how open
         sessions are ended at the gateway and the identity provider (FR-UM-003, 006, 007, 011,
         FR-CMN-016); reference the EIMS order and recovery (OI-P02-01 settled for EIMS) and close
         OI-P02-01 for the identity-provider side;
     (c) AUTH0010 to AUTH0050: what the identity provider's own pages do (FR-AUTH messages, lockout,
         password policy VR-AUTH-01) versus the gateway session (ADR-004: HttpOnly session cookie,
         CSRF token, idle timeout 30 minutes, absolute limit, several sessions per user, log out),
         the first-sign-in and after-reset password change, change my password; AUTH0060 security
         events – recorded by the identity provider: which events, where they are kept, retention,
         and how operations read them (no audit viewer in the POC);
     (d) ADM0010 to ADM0060: audit writing as a rule every service follows (no shared runtime
         library, D-18, OI-P01a-05 – service template), ADM0020 the history extract as an operations
         procedure, ADM0030 the activity log as structured log records to the logging platform
         (Part01 §10.3), ADM0040 flow-reference format and who creates it (gateway or first
         service) and how it is carried on calls, events and jobs, ADM0050 the "Reference:" text in
         system errors, ADM0060 refused requests logged with the real reason (FR-ADM-117, D-99);
     (e) the GW-… error codes of the gateway (session expired, CSRF token missing, rate limit,
         downstream unavailable) and the SUP error codes UM-…, AUTH-…, ADM-… with the VR / BR id
         each enforces; the configuration-parameter inventory (template §5.5) for the fixed
         business values of BRD §4 (deployment settings, not Admin-changeable, D-97);
     (f) the threat-review rows of D-130 for the boundaries SUP owns (TB-1 browser → edge and gateway,
         TB-4 gateway and services → identity provider) and the masking rules of Part01 §10.8.
   - Open items brought forward: OI-P02-01 (identity-provider side – settle here); OI-P02M1-01
     (restore procedure with the identity provider – reference, docs/04-standards/database-and-data);
     OI-P01a-05, OI-P01a-07, OI-P01a-11 (reference only).
   - No email notifications in the POC (C-05; NM Phase 2): NM keeps its heading with "Phase 2".
   - Template: templates/03-hld/hld-part02-sup-functional-template.md

3. Approach:
   - Output is markdown in docs/03-hld/ – the repo copy is the master. Document ID
     PMS-HLD-Part02-M5-SUP-Functional-v1.0, revision 0.1 at first draft.
   - Need basis only: where the identity provider, the gateway or the logging platform provides the
     capability, record that and design only the PMS side (configuration, calls, rules); Phase 2
     capabilities keep their heading with the phase.
   - Each in-scope function follows the per-function chapter as in the module documents; reference
     BRD and UX ids instead of restating them; API references use
     [API-<MOD>-nn : METHOD /<ctx>/... (Purpose : …)]; designs stay technology-neutral (identity
     provider, gateway, logging platform named by role); every sequence diagram keeps its
     text-version table and renders (no semicolons in diagram labels or messages).
   - Before drafting, read the inputs and ask me the SUP Part02 gaps first, starting with (a) to (c)
     and the review grouping (suggestion: R1 §1–§2, R2 §3 ADM0010 to ADM0060 with the Phase 2
     master-data stub, R3 §4.1 UM0010 to UM0070, R4 §4.2 AUTH0010 to AUTH0060, R5 §4.3 NM and §4.4 DM
     stubs, §5 inventories and the appendix).
   - Draft in this order, one review at a time: §1–§2, then §3, then §4 in-scope capabilities
     (§4.1 UM, §4.2 AUTH), then the remaining §4 sections, then §5 and the appendix.
   - Every approved review adds a revision row to §1.1. Open items of this document are
     OI-P02M5-nn in the appendix.
   - Any change to the Part02 anchor (PMS-HLD-Part02-Functional) – §2.2 status, §4 design status of
     the 19 SUP functions, §6.3 GW-… and SUP error-code rows, §7.1 INT-08 and SUP API rows, §10.1
     OI-P02-01, a new rule or open item – gets a new anchor revision row (next revision after the
     newest row, rev 0.10 at the time of writing) and is mentioned in the decision. The only other
     documents this session may change: the Part03 anchor (only if a data-side rule changes – next
     revision after its newest row), Part01 / Part01a only to register a new ADR, and a module
     Part02 document only for a correction found while designing SUP (each with its own revision
     row and mention in the decision).

4. Working rules:
   - Fill sections only from the inputs and approved decisions; never invent requirements or
     design – record gaps as open items.
   - Ask me design questions a few at a time (max 4 per round), each with your recommended
     answer first, using the question tool. If I ask what an option means, explain, then re-ask.
   - I review section by section; after each review propose one decision-log entry and write it
     only after my "yes". Do not move to the next section or document until I give the go-ahead.
   - New ADRs only for new significant decisions, after my "yes"; register them in Part01a §5 and
     Part01 §18.
   - Customer-facing documents follow PR-03: author "Rajesh Verma (Enterprise Architect)",
     no mention of AI tools, agents or assistants (Claude, BMAD or any other) anywhere in the
     document, and no description of the delivery as AI-driven.
   - PR-04: take a usage reading at session start and at every outcome commit (in the Claude app:
     "show me where this session's tokens went"); append one row per outcome with the difference
     to memory/usage/token-log.csv (stage 3, outcome PMS-HLD-Part02-M5-SUP-Functional, module SUP)
     and the reading itself, with its group split, to memory/usage/session-readings.csv; quote any
     text that contains commas; never invent figures.
   - Commit locally after each approved review with a clear message; I do the git push.
   - Work on my files on my computer (device shell), not by copying them to the cloud. Keep
     scratch files in $HOME (the device shell cannot write /tmp) and never read leftovers from /tmp.
     A single device-shell command is limited in size: write long content in several parts, and
     avoid many git calls per file in one command (they are slow on the connected folder).
   - Never delete any file without first listing exactly which files and asking my consent.
     If git leaves .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS,
     then remove only those files after each commit in this session.
   - Keep messages concise: what was drafted, points to check, proposed decision.

5. At the end of the SUP document: update the Part02 anchor for SUP (§2.2 status and version, §4
   design status of the 19 SUP functions, §6.3 GW-… and SUP error-code rows, §7.1 INT-08 and SUP API
   ids, §10.1 OI-P02-01, any rule or open item) with a revision row; record how (a) to (f) and
   OI-P02-01 were settled or re-routed; list the requirements handed to
   PMS-HLD-Part03-M5-SUP-Datamodel in the appendix; add a session handoff note in
   memory/sessions/<date>.md, add the outcome to docs/00-prompt/README.md and to this prompt file's
   header, and stop before the next HLD document until I say go. Remind me to refresh the SDLC
   dashboard (smd/prompt/execute-prompt-file-smd-update-prompt.md) and that the next prompt is
   hld-part03-m5-sup-datamodel (prompt pair already written in docs/00-prompt/03-hld/).

Start by loading the context, then show me the SUP Part02 gaps you found (first round of questions).
```
