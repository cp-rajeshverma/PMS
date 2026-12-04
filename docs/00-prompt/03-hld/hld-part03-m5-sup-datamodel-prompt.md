# Prompt – PMS-HLD-Part03-M5-SUP-Datamodel

| Field | Value |
| --- | --- |
| Document | docs/03-hld/PMS-HLD-Part03-M5-SUP-Datamodel.md |
| Template | templates/03-hld/hld-part03-sup-datamodel-template.md |
| Used | 5 Dec 2026 |
| Outcome | PMS-HLD-Part03-M5-SUP-Datamodel v1.0 rev 0.3, all sections reviewed (D-192 to D-194): (a) no new PMS entity per template group; (b) identity-provider store recorded as a provided capability with link, classification, backup and seed; (c) gateway sessions in memory, no store; (d) AUDIT_ENTRY by reference, USER_ACCOUNT entries, read-only role `audit_reader`, activity log as a log record; (e) ER view and volumetrics with the audit breakdown, OI-P03M4-01 closed; Part03 anchor rev 0.10; SMS data model rev 0.6; SUP Part02 rev 0.6 (audit cells) |
| Status | Used – final approval at the Stage 3 gate |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026,
target go-live 29 Jan 2027). Today: the HLD Part03 Data Model for the supporting modules
(cross-module common functions), docs/03-hld/PMS-HLD-Part03-M5-SUP-Datamodel.md – the last of the 14
HLD documents (order D-108: per module Part02 then Part03: EIMS, AMS, LMS, SMS, SUP).
Pre-condition: PMS-HLD-Part02-M5-SUP-Functional is written and all its sections reviewed; if not,
stop and tell me.
Scope (need basis, D-42, D-57, D-98): what the supporting capabilities keep and where – no entity
is modelled when an existing capability provides it. User accounts, credentials, roles, sessions
and security events live in the identity provider's own store (Part01 §12 row "Identity
provider / identity"); the audit entry is defined once in the Part03 anchor §2.5 and written by each
service (record types incl. USER_ACCOUNT by EIMS); the activity log lives in the logging platform,
not in a service database (Part01 §10, 90 days in Production, D-101); notification, reference and
master data and documents are Phase 2 or not needed (D-57, D-97). This document records that need
basis per template section, and defines columns only for a PMS-owned store the SUP Part02 decides
it needs (for example a gateway session store, if one is kept outside memory). The EIMS, AMS, LMS
and SMS data-model documents set the pattern; keep this one short and consistent with them.

1. Load context first (read, don't summarise back to me):
   - CLAUDE.md and memory/project/project-rules.md
     (PR-01: never use BMAD gds-* agents – use bmad-* equivalents;
      PR-02: never read, search, quote or reuse NPQMS reference content;
      PR-03: customer-facing documents never mention AI tools/agents or describe the delivery as
      AI-driven – author is "Rajesh Verma (Enterprise Architect)", human-accountable wording only;
      PR-04: token usage per stage + outcome in memory/usage/token-log.csv, every reading in
      memory/usage/session-readings.csv)
   - memory/project/design-artifact-conventions.md (supporting-module entities modelled on a need
     basis only, skipped when an existing capability provides them, D-42; entity status values;
     columns defined only in module data-model documents; database per service, no cross-database
     FK; every diagram keeps a text-version table; technology-neutral wording apart from the
     conventions the anchor fixes)
   - the latest handoff notes in memory/sessions/ (the SUP Part02 handoff with its requirements for
     the data model)
   - docs/decisions/decision-log.md (newest first; use the next free D-id after the newest entry)
     and docs/decisions/adr/ (ADR-001 to ADR-006; ADR-003 and ADR-004 above all)
   - docs/03-hld/PMS-HLD-Part03-Datamodel.md (latest revision, rev 0.9 at the time of writing) –
     §2.2 ownership (identity-provider data not PMS entities), §2.3 conventions (user references
     varchar(30), append-only and system tables, database users), §2.5 common AUDIT_ENTRY (the one
     definition; insert-and-select-only grant; index for the history extract), §3.1 module documents
     (SUP row Not started), §3.2 entity index (AUDIT_ENTRY "Draft (§2.5)"), §6 classification
     (identity-provider data, audit entries), §7 volumetrics (audit roll-up – OI-P03M4-01), §8 schema
     management (control rows by the migrations; the PMS Administrator account and roles set up in
     the identity provider at installation, UM0020), §9.1 open items, §9.2 items row
     "Identity-provider data"
   - the module BRD docs/02-brd/PMS-BRD-M5-SUP.md v1.0 – §3 need basis, §8 audit and activity log
     (FR-ADM-101 to 117: what is recorded, retention, no viewer), §11 data (11.1 user account,
     11.2 audit log entry, 11.3 activity log entry), §12 NFRs
   - docs/03-hld/PMS-HLD-Part02-M5-SUP-Functional.md (latest revision) – what each SUP function reads
     and writes, the identity-provider and gateway design, the activity-log record and flow
     reference, the API and configuration inventories, open items and the requirements handed to
     this document
   - docs/03-hld/PMS-HLD-Part01-Architecture-and-Design.md (rev 0.9) – §9.2, §9.5, §9.6 (identity
     provider, tokens, sessions), §10.3 standard log record, §10.8 privacy and retention, §12 data
     architecture (identity provider row), §13 seed data, §17 volumetrics
   - the module data-model documents as the pattern: docs/03-hld/PMS-HLD-Part03-M4-SMS-Datamodel.md
     v1.0 rev 0.5, docs/03-hld/PMS-HLD-Part03-M2-AMS-Datamodel.md v1.0 rev 0.5 (audit lists §3.3.2,
     items brought forward), docs/03-hld/PMS-HLD-Part03-M1-EIMS-Datamodel.md v1.0 rev 0.5 (USER_ACCOUNT
     audit entries, role copy on EMPLOYEE with the identity provider as authority, D-141)

2. Inputs for the SUP Part03:
   - Template: templates/03-hld/hld-part03-sup-datamodel-template.md
   - Decisions most relevant: D-26, D-28, D-29 (role held with the user account), D-42 (need basis),
     D-57, D-97, D-98, D-101 (audit and activity log, 90-day retention of the activity log),
     D-110 (audit in the same transaction), D-111 (tokens and sessions), D-112 (backups, seed
     data), D-113 (volumetrics), D-126 (common audit entry), D-131, D-140, D-141 (role copy), D-160
     (audit pattern), D-186 (OI-P03M4-01), and the SUP Part02 decisions
   - Points to settle (ask me where the inputs leave a choice):
     (a) the need-basis result per template section (§3): user and access management and
         authentication – identity provider store, no PMS entity; notification, reference and master
         data, document – Phase 2 or none; audit and activity log – AUDIT_ENTRY by reference to the
         anchor §2.5, activity log in the logging platform; integration and messaging – the outbox,
         processed-event and job-lock tables already in the AMS and SMS documents, by reference;
     (b) the identity-provider store recorded as a provided capability: what it holds (accounts
         keyed by Employee Id, roles, hashed credentials, lockout state, sessions, security events),
         classification, backup and restore with RPO / RTO (Part01 §12), retention of security
         events, and the installation seed (PMS Administrator account, the roles) – no PMS columns;
         the link to EIMS by Employee Id and the role copy on EMPLOYEE (D-141);
     (c) any PMS-owned store the SUP Part02 hands over – above all where the gateway keeps its
         sessions and the user tokens (ADR-004): in memory per replica, or a shared store – and if
         stored, its columns or keys, classification (tokens are secrets), expiry and retention;
     (d) the audit and activity-log data side: the anchor §2.5 stays the definition (no second
         definition here); list the SUP-related record types (USER_ACCOUNT, written by EIMS) and the
         ADM0020 history extract; the activity-log record of Part01 §10.3 described as a log record,
         not an entity, with its retention and masking rules;
     (e) ER view (§5) of the supporting data with stubs for EIMS EMPLOYEE and the identity-provider
         user account, and the volumetrics and retention roll-up (§6), including whether the anchor
         §7 audit roll-up is refreshed here or left with OI-P03M4-01 for the set consistency check.
   - Open items brought forward: those the SUP Part02 hands to the data model; OI-P03-01 (Part01 §12
     and §17 alignment – reference only); OI-P03M4-01 (audit roll-up – settle here or re-route);
     OI-P02M1-01 (restore with the identity provider – reference only).

3. Approach:
   - Output is markdown in docs/03-hld/ – the repo copy is the master. Document ID
     PMS-HLD-Part03-M5-SUP-Datamodel-v1.0, revision 0.1 at first draft.
   - Need basis only: where an existing product or platform provides the capability, record that
     and skip the design; Phase 2 capabilities keep their heading with the phase.
   - Columns are defined only here for any PMS-owned SUP store; sample data, if any, is synthetic
     only (no real personal data).
   - Before drafting, read the inputs and ask me the SUP Part03 gaps first, starting with (a) to
     (c) and the review grouping (suggestion, as the template: R1 §1–§3, R2 §4–§5, R3 §6–§7).
   - Every approved review adds a revision row to §1.1. Open items of this document are
     OI-P03M5-nn in §7.1.
   - Any change to the anchor (PMS-HLD-Part03-Datamodel) – §3.1 SUP row, §3.2 entity index, §7
     roll-up, §9.1 and §9.2 rows, a new rule or open item – gets a new anchor revision row (next
     revision after the newest row, rev 0.10 at the time of writing) and is mentioned in the
     decision. The only other document this session may change is the SUP Part02 document, and only
     for a correction found while modelling (with its own revision row and mention in the
     decision).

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
     to memory/usage/token-log.csv (stage 3, outcome PMS-HLD-Part03-M5-SUP-Datamodel, module SUP)
     and the reading itself, with its group split, to memory/usage/session-readings.csv; quote any
     text that contains commas; never invent figures.
   - Commit locally after each approved review with a clear message; I do the git push.
   - Work on my files on my computer (device shell), not by copying them to the cloud. Keep
     scratch files in $HOME (the device shell cannot write /tmp) and never read leftovers from /tmp.
     A single device-shell command is limited in size: write long content in several parts.
     Mermaid: no semicolons in diagram labels; check that each diagram renders.
   - Never delete any file without first listing exactly which files and asking my consent.
     If git leaves .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS,
     then remove only those files after each commit in this session.
   - Keep messages concise: what was drafted, points to check, proposed decision.

5. At the end of the SUP document: update the Part03 anchor for SUP (§3.1 module document status
   and version, §3.2 entity index, §7 roll-up if settled here, §9.1 and §9.2 rows) with an anchor
   revision row, record how the items in 2 were settled or re-routed, add a session handoff note in
   memory/sessions/<date>.md, add the outcome to docs/00-prompt/README.md and to this prompt file's
   header, and stop until I say go. All 14 HLD documents are then written: remind me to refresh the
   SDLC dashboard (smd/prompt/execute-prompt-file-smd-update-prompt.md) and that the next steps are
   the HLD set consistency check (prompt pair set-90-consistency-and-open-items from
   templates/00-prompt, with the open items and "(planned)" references collected in the handoff
   notes), the 12 standards in docs/04-standards, and the Part01 mind maps of D-146 before the
   Stage 3 gate.

Start by loading the context, then show me the SUP Part03 gaps you found (first round of questions).
```
