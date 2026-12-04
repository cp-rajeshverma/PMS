# Prompt – PMS-HLD-Part03-M3-LMS-Datamodel

| Field | Value |
| --- | --- |
| Document | docs/03-hld/PMS-HLD-Part03-M3-LMS-Datamodel.md |
| Template | templates/03-hld/hld-part03-module-datamodel-template.md |
| Used | 4 Dec 2026 |
| Outcome | PMS-HLD-Part03-M3-LMS-Datamodel v1.0 rev 0.3, all sections reviewed (D-170 to D-172): LEAVE_REQUEST (18 columns, generated days, request_date and submitted_at, `ex_leave_request_no_overlap` with `btree_gist`, type, status, date-order, decision-field, remarks and is_active checks, no further index), LMS audit list, ER, volumetrics, sample data; Part03 anchor rev 0.8; LMS Part02 unchanged; no new ADR |
| Status | Used – final approval at the Stage 3 gate |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026,
target go-live 29 Jan 2027). Today: the HLD Part03 Data Model for the LMS module,
docs/03-hld/PMS-HLD-Part03-M3-LMS-Datamodel.md – the tenth of the 14 HLD documents and the third
module data-model document (order D-108: per module Part02 then Part03: EIMS, AMS, LMS, SMS, SUP).
Pre-condition: PMS-HLD-Part02-M3-LMS-Functional is written and all its sections reviewed; if not,
stop and tell me.
Scope: the column-level definitions of the lms database – business entity LEAVE_REQUEST and the list
of LMS records and fields written to AUDIT_ENTRY (AUDIT_ENTRY is defined once in the Part03 anchor
§2.5: here only what LMS audits, no second definition). LMS has no outbox and no job lock (anchor
§2.2; it publishes no events and runs no job) – confirm against the LMS Part02. Employee data stays
in EIMS (Employee Id only), attendance in AMS. The EIMS and AMS data-model documents set the
pattern; follow them (AMS above all), keep this one consistent and not heavier than needed.

1. Load context first (read, don't summarise back to me):
   - CLAUDE.md and memory/project/project-rules.md
     (PR-01: never use BMAD gds-* agents – use bmad-* equivalents;
      PR-02: never read, search, quote or reuse NPQMS reference content;
      PR-03: customer-facing documents never mention AI tools/agents or describe the delivery as
      AI-driven – author is "Rajesh Verma (Enterprise Architect)", human-accountable wording only;
      PR-04: token usage per stage + outcome in memory/usage/token-log.csv, every reading in
      memory/usage/session-readings.csv)
   - memory/project/design-artifact-conventions.md (entity status values; columns defined only in
     module data-model documents; database per service, no cross-database FK; every diagram keeps a
     text-version table; technology-neutral wording apart from the conventions the anchor fixes)
   - the latest handoff notes in memory/sessions/ (the LMS Part02 handoff with its requirements for
     the data model)
   - docs/decisions/decision-log.md (newest first; use the next free D-id after the newest entry)
     and docs/decisions/adr/ (ADR-001 to ADR-006)
   - docs/03-hld/PMS-HLD-Part03-Datamodel.md (latest revision) – conventions, index and roll-ups to
     follow: §2.2 lms ownership, §2.3 modelling conventions (uuid surrogate key, snake_case,
     constraint prefixes, user references varchar(30), timestamptz UTC and IST business dates,
     status codes with check constraints and no lookup tables, row_version), §2.4 common columns,
     §2.5 common audit entry, §3.1 module documents, §3.2 entity index (LEAVE_REQUEST Not started),
     §4.1 master ER, §5 cross-service rows (attendance / leave on the same date, records before a new
     date of joining), §6 classification (leave Internal, D-87), §7 volumetrics (about 3,600 leave
     requests after 3 years), §8 schema management, §9.1 open items
   - the module BRD docs/02-brd/PMS-BRD-M3-LMS.md v1.0 – §6.1 leave request lifecycle and status
     codes (SUBMITTED, APPROVED, REJECTED, CANCELLED; never discarded or deleted), §8 rules
     (VR-LMS-01 to 07, BR-LMS-01 to 09), §9.1 Leave attributes (Request Date, Submitted Date),
     §13 volumetrics
   - docs/03-hld/PMS-HLD-Part02-M3-LMS-Functional.md (latest revision) – what each function reads
     and writes: §3.1.3 ER, §3.1.4 status handling, the Database part (§3.2.n.5.6) and design notes of
     every function, §4.2 API inventory, §4.5 error catalogue, §5.2 open items, §5.3 requirements
     handed to this document
   - the AMS and EIMS data-model documents as the pattern: docs/03-hld/PMS-HLD-Part03-M2-AMS-
     Datamodel.md v1.0 rev 0.5 (generated values, partial unique backstop, status and decision-field
     checks, minimal index plan, audit list with decision fields recorded by changed_by /
     changed_at, items brought forward in §6.3) and docs/03-hld/PMS-HLD-Part03-M1-EIMS-Datamodel.md
     v1.0 rev 0.5

2. Inputs for the LMS Part03:
   - Template: templates/03-hld/hld-part03-module-datamodel-template.md
   - Decisions most relevant: D-04, D-32 (calendar days, Cancelled, no draft), D-71 (records before
     a date of joining), D-84 (Rejected cannot be cancelled), D-85 (never discarded – no is_active
     use), D-87 (Request Date and Submitted Date; leave data not sensitive), D-122, D-123 (no stored
     approver on a waiting item), D-126 to D-128 (anchor conventions, classification, volumetrics),
     D-140 to D-144 and D-157 to D-161 (EIMS and AMS data-model patterns), the LMS Part02 decisions
   - Design rules from the LMS Part02 to turn into columns and constraints (ask me where they leave
     a choice):
     (a) LEAVE_REQUEST columns: Employee Id (no FK, cross-service), leave type (CASUAL, SICK,
         EARNED), from and to date, leave days (BR-LMS-01 – generated from the dates as AMS hours,
         D-157, or stored), request date (first submission, never changes) and submitted_at (every
         submission) (BR-LMS-07), the common columns; is_active always true (no discard, D-85);
     (b) the overlap rule VR-LMS-03 (no two submitted or approved requests of one employee overlap):
         a database backstop such as an exclusion constraint on the employee and the date range
         for Submitted and Approved rows, or the service only – as settled in the LMS Part02;
     (c) checks: from ≤ to (VR-LMS-01), leave type and status codes, status and decision-field
         combinations as AMS (D-158), remarks on Rejected rows;
     (d) minimal index plan for the reads the LMS functions make: my leave list and tiles, team
         views and approval items, "Also away" overlap reads, the INT-06 leave-dates read (LMS0070)
         and the INT-09 read (LMS0080); load-test targets of Part01 §14;
     (e) the audit list against the anchor's AUDIT_ENTRY (record type LEAVE_REQUEST), as the AMS
         and EIMS lists.
   - Open items brought forward: those the LMS Part02 hands to the data model (its §5.3); OI-P03-01
     (Part01 §12 and §17 alignment – reference only); OI-P03-02 (SMS – reference only).

3. Approach:
   - Output is markdown in docs/03-hld/ – the repo copy is the master. Document ID
     PMS-HLD-Part03-M3-LMS-Datamodel-v1.0, revision 0.1 at first draft.
   - Columns are defined only here; business statuses stay in the BRD (§6) and only their technical
     handling is designed; database per service, no cross-database foreign keys; sample data per
     scenario in the appendix (synthetic only, no real personal data).
   - Before drafting, read the inputs and ask me the LMS Part03 gaps first, starting with (a) leave
     days generated or stored, (b) the overlap backstop and the review grouping (suggestion: R1
     §1–§2, R2 §3.1 LEAVE_REQUEST, R3 audit list and §4–§6).
   - Every approved review adds a revision row to §1.1. Open items of this document are
     OI-P03M3-nn in §6.2.
   - Any change to the anchor (PMS-HLD-Part03-Datamodel) – entity index status, a new rule or open
     item – gets a new anchor revision row (next revision after the newest row) and is mentioned in
     the decision. The only other document this session may change is the LMS Part02 document, and
     only for a correction found while modelling (with its own revision row and mention in the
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
     to memory/usage/token-log.csv (stage 3, outcome PMS-HLD-Part03-M3-LMS-Datamodel, module LMS)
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

5. At the end of the module document: update the Part03 anchor for LMS (§3.1 module document
   status and version, §3.2 entity index status of LEAVE_REQUEST, any roll-up the anchor keeps) with
   an anchor revision row, record how the items in 2 were settled or re-routed, add a session
   handoff note in memory/sessions/<date>.md, add the outcome to docs/00-prompt/README.md and to
   this prompt file's header, and stop before the next HLD document until I say go. Remind me to
   refresh the SDLC dashboard (smd/prompt/execute-prompt-file-smd-update-prompt.md) and that the
   next prompt is hld-part02-m4-sms-functional (from templates/00-prompt, prompt pair
   hld-part02-mN-mod-functional; the AMS requirements on SMS0110 and the salary-record responses
   are in PMS-HLD-Part02-M2-AMS §5.3; OI-P03-02 and the JOB_LOCK pattern of D-160 apply to SMS).

Start by loading the context, then show me the LMS Part03 gaps you found (first round of questions).
```
