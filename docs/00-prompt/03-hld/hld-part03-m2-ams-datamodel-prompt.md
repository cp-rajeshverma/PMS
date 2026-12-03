# Prompt – PMS-HLD-Part03-M2-AMS-Datamodel

| Field | Value |
| --- | --- |
| Document | docs/03-hld/PMS-HLD-Part03-M2-AMS-Datamodel.md |
| Template | templates/03-hld/hld-part03-module-datamodel-template.md |
| Used | 3 Dec 2026 |
| Outcome | PMS-HLD-Part03-M2-AMS-Datamodel v1.0 rev 0.5, all sections reviewed (D-157 to D-161): ATTENDANCE (18 columns, generated hours, reopened flag, one active entry per employee and date, time and status checks), OUTBOX_EVENT (event id key, identity sequence, FK to ATTENDANCE, unsent index), JOB_LOCK (two lease rows, pattern for SMS), audit list as EIMS; Part02-M2-AMS rev 0.11 (audit correction), Part03 anchor rev 0.7; no new ADR |
| Status | Used – final approval at the Stage 3 gate |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026,
target go-live 29 Jan 2027). Today: the HLD Part03 Data Model for the AMS module,
docs/03-hld/PMS-HLD-Part03-M2-AMS-Datamodel.md – the eighth of the 14 HLD documents and the second
module data-model document (order D-108: per module Part02 then Part03: EIMS, AMS, LMS, SMS, SUP).
Scope: the column-level definitions of the ams database – business entity ATTENDANCE, system tables
OUTBOX_EVENT and JOB_LOCK (ams), and the list of AMS records and fields written to AUDIT_ENTRY
(AUDIT_ENTRY is defined once in the Part03 anchor §2.5: here only what AMS audits, no second
definition). Employee data stays in EIMS and is referenced by Employee Id only; salary records stay
in SMS (Part03 anchor §2.2). The EIMS data-model document set the pattern; follow it, keep this one
consistent and not heavier than needed.

1. Load context first (read, don't summarise back to me):
   - CLAUDE.md and memory/project/project-rules.md
     (PR-01: never use BMAD gds-* agents – use bmad-* equivalents;
      PR-02: never read, search, quote or reuse NPQMS reference content;
      PR-03: customer-facing documents never mention AI tools/agents or describe the delivery as
      AI-driven – author is "Rajesh Verma (Enterprise Architect)", human-accountable wording only;
      PR-04: token usage per stage + outcome in memory/usage/token-log.csv, every reading in
      memory/usage/session-readings.csv)
   - memory/project/design-artifact-conventions.md (entity status values Draft / In review /
     Approved / Deferred / Moved / Removed; columns defined only in module data-model documents;
     database per service, no cross-database FK; every diagram keeps a text-version table;
     technology-neutral wording apart from the conventions the Part03 anchor already fixes)
   - the latest handoff notes in memory/sessions/ (2026-12-03.md, last section: HLD Part02-M2 AMS
     handoff with "Handed to PMS-HLD-Part03-M2-AMS")
   - docs/decisions/decision-log.md (newest first; use the next free D-id after the newest entry,
     D-157 at the time of writing) and docs/decisions/adr/ (ADR-001 to ADR-006, above all ADR-006
     AMS → SMS outbox, idempotent consumer and nightly reconciliation)
   - docs/03-hld/PMS-HLD-Part03-Datamodel.md v1.0 rev 0.6 – conventions, index and roll-ups to
     follow: §2.2 ams ownership (no in-memory copies, D-147), §2.3 modelling conventions (uuid
     surrogate key, snake_case, constraint prefixes pk_ / uk_ / fk_ / ck_ / ix_, user references
     varchar(30), timestamptz UTC and IST business dates, times of day as `time` in 15-minute steps,
     numeric(5,2) hours, status codes with check constraints and no lookup tables, is_active soft
     delete, jsonb only for the outbox event, row_version), §2.4 common columns, §2.5 common audit
     entry, §3.1 module documents, §3.2 entity index (ATTENDANCE, OUTBOX_EVENT, JOB_LOCK (ams) Not
     started; JOB_LOCK (ams) holds the outbox-relay lease and the JOB-AMS-01 lock), §4.1 master ER,
     §5 cross-service rows (approved and reopened attendance, order and duplicates, reconciliation
     read, INT-06, INT-09), §6 classification (attendance Internal, D-80; outbox payload Internal,
     never logged), §7 volumetrics and the JOB-AMS-01 clean-up rule, §8 schema management and
     control rows, §9.1 open items
   - the module BRD docs/02-brd/PMS-BRD-M2-AMS.md v1.0 – §6.1 attendance lifecycle and status codes,
     §8 rules (VR-AMS-01 to 07, BR-AMS-01 to 06), §9.1 Attendance attributes, §13 volumetrics
   - docs/03-hld/PMS-HLD-Part02-M2-AMS-Functional.md v1.0 rev 0.10 – what each function reads and
     writes: §3.1.3 ER, §3.1.4 status handling, the Database part (§3.2.n.5.6) and design notes of
     every function, §3.2.9 AMS0090 (outbox, event schemas v1, relay lease, JOB-AMS-01), §4.2 API
     inventory, §4.5 error catalogue, §5.2 open items, §5.3 "Requirements handed to other module
     documents"
   - the EIMS data-model document as the pattern: docs/03-hld/PMS-HLD-Part03-M1-EIMS-Datamodel.md
     v1.0 rev 0.5 (structure, depth, common columns named once per entity, backstops as partial
     unique indexes, minimal index plan, audit list against anchor §2.5, sample data, items brought
     forward in §6.3)

2. Inputs for the AMS Part03:
   - Template: templates/03-hld/hld-part03-module-datamodel-template.md
   - Decisions most relevant: D-03 (one entry per day, same-day times), D-31 (15-minute steps, over
     12 hours warns), D-77 (discard as soft delete, 00:00 to 23:45, minimum 0.25 h), D-80 (attendance
     data not sensitive), D-122 (record version as event subject version), D-123 (no stored
     approver on a waiting item), D-126 (row_version, outbox and processed-event retention, common
     audit entry, conventions), D-127, D-128 (classification, volumetrics, JOB-AMS-01, schema
     management), D-140 to D-144 (EIMS data-model pattern), D-147 to D-156 (AMS Part02 – above all
     D-149 entry rules and soft delete, D-151 approval with outbox row, D-152 reopen, D-153 outbox
     relay under a lease and JOB-AMS-01, D-154 internal reads, D-155 reopened flag); ADR-006
   - Design rules from the AMS Part02 to turn into columns and constraints (ask me where they
     leave a choice):
     (a) ATTENDANCE columns: Employee Id (no FK, cross-service), work date, from and to time,
         hours – stored or calculated (AMS0010 note, BR-AMS-01), submission time (BRD §9.1
         "Submitted Date"), the reopened flag (D-155), the common columns of anchor §2.4;
     (b) database backstop: at most one active entry per employee and work date (VR-AMS-01, D-149)
         – partial unique index ignoring inactive rows, as the EIMS pattern;
     (c) which time rules become database checks: from before to, 15-minute steps from 00:00 to
         23:45, minimum 0.25 h (VR-AMS-02, VR-AMS-06) – note that a draft may lack times (VR-AMS-07);
     (d) OUTBOX_EVENT layout: write-order sequence, unique event id, event type, subject attendance
         id and version, envelope and payload as jsonb, created time, sent time (D-153); the index
         for unsent rows in write order and for the clean-up by sent time;
     (e) JOB_LOCK (ams) layout: two rows created by the migrations – the outbox-relay lease (holder,
         expiry, renewed every 10 s, taken over after 30 s) and the JOB-AMS-01 lock (D-153);
     (f) minimal index plan for the reads the functions make: month view (employee, work date),
         team views and approval items (employee list, status, work date, submitted time), keyset
         reconciliation read of Approved entries by id (API-AMS-11), INT-06 dates and INT-09 before
         a date (API-AMS-12, 13); PT-06 is the heaviest read;
     (g) which AMS fields and status changes are audited, as a list against the anchor's
         AUDIT_ENTRY (record type ATTENDANCE; OUTBOX_EVENT and JOB_LOCK not audited).
   - Open items brought forward (answer or re-route): OI-P03-02 (how SMS holds from and to time –
     not an AMS item; the approved event already carries them, D-147; stays with
     PMS-HLD-Part03-M4-SMS); OI-P03-01 (Part01 §12 and §17 alignment – set consistency check,
     reference only); OI-P02M2-01 to 03 (BRD and product-owner items – reference only).

3. Approach:
   - Output is markdown in docs/03-hld/ – the repo copy is the master. Document ID
     PMS-HLD-Part03-M2-AMS-Datamodel-v1.0, revision 0.1 at first draft.
   - Columns are defined only here; business statuses stay in the BRD (§6) and only their technical
     handling is designed; database per service, no cross-database foreign keys; sample data per
     scenario in the appendix (synthetic only, no real personal data).
   - Before drafting, read the inputs and ask me the AMS Part03 gaps first, starting with (a) hours
     stored or calculated, (c) and the review grouping.
   - Draft in this order, one review at a time: §1–§2, then §3 one entity per review (ATTENDANCE,
     OUTBOX_EVENT, JOB_LOCK with the audit list), then §4–§6.
   - Every approved review adds a revision row to §1.1. Open items of this document are
     OI-P03M2-nn in §6.2.
   - Any change to the anchor (PMS-HLD-Part03-Datamodel) – entity index status, a new rule or open
     item – gets a new anchor revision row (next rev 0.7) and is mentioned in the decision. The only
     other document this session may change is the Part02 AMS document, and only for a correction
     found while modelling (with its own revision row and mention in the decision).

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
     to memory/usage/token-log.csv (stage 3, outcome PMS-HLD-Part03-M2-AMS-Datamodel, module AMS)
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

5. At the end of the module document: update the Part03 anchor for AMS (§3.1 module document
   status and version, §3.2 entity index status of ATTENDANCE, OUTBOX_EVENT and JOB_LOCK (ams), any
   roll-up the anchor keeps) with an anchor revision row, record how the items in 2 were settled or
   re-routed, add a session handoff note in memory/sessions/<date>.md, add the outcome to
   docs/00-prompt/README.md and to this prompt file's header, and stop before the next HLD document
   until I say go. Remind me to refresh the SDLC dashboard
   (smd/prompt/execute-prompt-file-smd-update-prompt.md) and that the next prompt is
   hld-part02-m3-lms-functional (from templates/00-prompt, prompt pair hld-part02-mN-mod-functional;
   the AMS requirements on LMS0070 and LMS0050 are in PMS-HLD-Part02-M2-AMS §5.3).

Start by loading the context, then show me the AMS Part03 gaps you found (first round of questions).
```
