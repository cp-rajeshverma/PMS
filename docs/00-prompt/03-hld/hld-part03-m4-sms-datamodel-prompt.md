# Prompt – PMS-HLD-Part03-M4-SMS-Datamodel

| Field | Value |
| --- | --- |
| Document | docs/03-hld/PMS-HLD-Part03-M4-SMS-Datamodel.md |
| Template | templates/03-hld/hld-part03-module-datamodel-template.md |
| Used | 4 Dec 2026 |
| Outcome | PMS-HLD-Part03-M4-SMS-Datamodel v1.0 rev 0.5, all sections reviewed (D-182 to D-186): SALARY_RECORD (25 columns, generated hours and amount, copied times, rate and attendance version, voided_at, partial unique key on non-voided records per attendance, per-employee index), ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH, JOB_LOCK (sms); SMS audit list; OI-P03-02 settled; OI-P03M4-01; Part03 anchor rev 0.9; SMS Part02 rev 0.10 (audit cells); no new ADR |
| Status | Used – final approval at the Stage 3 gate |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026,
target go-live 29 Jan 2027). Today: the HLD Part03 Data Model for the SMS module,
docs/03-hld/PMS-HLD-Part03-M4-SMS-Datamodel.md – the twelfth of the 14 HLD documents and the fourth
and last functional module data-model document (order D-108: per module Part02 then Part03: EIMS,
AMS, LMS, SMS, SUP).
Pre-condition: PMS-HLD-Part02-M4-SMS-Functional is written and all its sections reviewed; if not,
stop and tell me.
Scope: the column-level definitions of the sms database – business entity SALARY_RECORD; system
tables ATTENDANCE_APPLIED_VERSION (last applied attendance version, its row lock serialises two SMS
instances), PROCESSED_EVENT (consumed event ids, kept 90 days), RECONCILIATION_RUN and
RECONCILIATION_MISMATCH (nightly run log, kept like business records) and JOB_LOCK (sms) (same
layout and lease rule as JOB_LOCK (ams), D-160); and the list of SMS records and fields written to
AUDIT_ENTRY (AUDIT_ENTRY is defined once in the Part03 anchor §2.5: here only what SMS audits, no
second definition). Employee data stays in EIMS (Employee Id only), attendance in AMS (attendance id
and the values copied from the approved event). The EIMS, AMS and LMS data-model documents set the
pattern; follow them (AMS above all for the system tables), keep this one consistent and not heavier
than needed.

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
   - the latest handoff notes in memory/sessions/ (the SMS Part02 handoff with its requirements for
     the data model)
   - docs/decisions/decision-log.md (newest first; use the next free D-id after the newest entry)
     and docs/decisions/adr/ (ADR-001 to ADR-006; ADR-006 above all)
   - docs/03-hld/PMS-HLD-Part03-Datamodel.md (latest revision) – conventions, index and roll-ups to
     follow: §2.2 sms ownership (copied event values, no replicated tables, no in-memory copies,
     D-147), §2.3 modelling conventions (uuid surrogate key, snake_case, constraint prefixes incl.
     `ex_`, user references varchar(30), timestamptz UTC and IST business dates, money
     numeric(12,2) half up, hours numeric(5,2), status codes with check constraints and no lookup
     tables, row_version, system tables without common columns), §2.4 common columns, §2.5 common
     audit entry, §3.1 module documents, §3.2 entity index (SALARY_RECORD and the five SMS system
     tables Not started), §4.1 master ER, §5 cross-service rows (approved and reopened attendance,
     reconciliation, hourly wage rate), §6 classification (hourly wage rate and amounts
     Sensitive-financial), §7 volumetrics, retention and the processed-event clean-up step of
     JOB-CMN-01 (D-128), §8 schema management (control rows created by the migrations), §9.1
     OI-P03-02
   - the module BRD docs/02-brd/PMS-BRD-M4-SMS.md v1.0 – §6.1 salary record lifecycle and status
     codes (GENERATED, MANAGER_APPROVED, ACCEPTED, DISPUTED, VOIDED; never deleted), §8 rules
     (VR-SMS-01 to 04, BR-SMS-01 to 13), §9.1 Salary record attributes (Day Hour, Day Wage Rate, Day
     Wage Amount, dispute remark, Keep as is explanation, void reason, Accepted and Disputed dates),
     §13 volumetrics
   - docs/03-hld/PMS-HLD-Part02-M4-SMS-Functional.md (latest revision) – what each function reads
     and writes: §3.1.3 ER, §3.1.4 status handling, the Database part (§3.2.n.5.6) and design notes of
     every function, §4.2 API inventory, §4.3 events consumed, §4.4 JOB-CMN-01, §4.5 error
     catalogue, §5.2 open items, §5.3 requirements handed to this document
   - the module data-model documents as the pattern: docs/03-hld/PMS-HLD-Part03-M2-AMS-Datamodel.md
     v1.0 rev 0.5 (generated values, partial unique backstop, status and decision-field checks,
     JOB_LOCK layout and lease rule §3.3, outbox with identity sequence, minimal index plan, audit
     list with decision fields recorded by changed_by / changed_at, items brought forward in §6.3),
     docs/03-hld/PMS-HLD-Part03-M3-LMS-Datamodel.md v1.0 rev 0.3 (generated days, exclusion
     constraint) and docs/03-hld/PMS-HLD-Part03-M1-EIMS-Datamodel.md v1.0 rev 0.5

2. Inputs for the SMS Part03:
   - Template: templates/03-hld/hld-part03-module-datamodel-template.md
   - Decisions most relevant: D-05, D-07, D-25 (Voided, one non-voided record per attendance),
     D-33, D-90 (dispute remark and Keep as is explanation separate, void reason in remarks,
     Accepted and Disputed dates, current rate when generated late or again, reconciliation
     actions), D-97 (status changes only by release), D-122 (ordering by subject version, stale
     events logged), D-123 (no stored approver on a waiting item), D-126 to D-128 (SMS tables,
     classification, volumetrics, 90-day processed-event clean-up), D-147 (approved event carries
     from and to time; no in-memory copies), D-153 (event schemas v1), D-154 (API-AMS-11 keyset
     read), D-157 to D-161 (AMS data-model pattern; D-160 JOB_LOCK), D-170 to D-172 (LMS data-model
     pattern), and the SMS Part02 decisions
   - Design rules from the SMS Part02 to turn into columns and constraints (ask me where they leave
     a choice):
     (a) SALARY_RECORD columns: attendance_id (uuid, no FK, cross-service), employee_id, work date
         and the values copied from the approved event, day hours, day wage rate and day wage
         amount (BR-SMS-05 – amount generated from hours × rate rounded half up, D-157 pattern, or
         stored), the attendance version applied, dispute remark, Keep as is explanation, void
         reason (remarks), accepted_at and disputed_at, decision fields, the common columns;
         OI-P03-02 – attendance from and to time copied from the event or read from AMS, as the
         SMS Part02 settled it;
     (b) at most one non-voided salary record per attendance (BR-SMS-01, D-25, NFR-06): a partial
         unique index on attendance_id where status is not VOIDED (AMS D-158 pattern);
     (c) checks: status codes, amounts and rate not negative, hours as AMS, decision-field and
         remark combinations per status, voided only by the system;
     (d) ATTENDANCE_APPLIED_VERSION and PROCESSED_EVENT layouts (anchor §6.2 of Part02: one
         transaction checks the event id, the ordering rule and stores both; the reconciliation
         stores the version it read), PROCESSED_EVENT clean-up after 90 days (D-128);
     (e) RECONCILIATION_RUN (start, end, result, counts created / voided / mismatches, flow
         reference; last run on the Admin dashboard) and RECONCILIATION_MISMATCH (kind, attendance
         and salary-record ids, detail, linked to the run by a foreign key);
     (f) JOB_LOCK (sms) with the AMS layout and lease rule (D-160), its seed row created by the
         migrations;
     (g) minimal index plan for the reads the SMS functions make: my salary by period, team views
         and approval items by the approvees' Employee Ids, the INT-10 batch read by attendance id,
         the reconciliation comparison, the last run; load-test targets of Part01 §14;
     (h) the audit list against the anchor's AUDIT_ENTRY (record type SALARY_RECORD; event-driven
         changes with the envelope actor and process = event type; JOB-CMN-01 changes with SYSTEM),
         as the AMS and LMS lists;
     (i) classification: day wage rate and amount Sensitive-financial (never logged, masked as the
         Part02 decides).
   - Open items brought forward: OI-P03-02 (data side – settle here); those the SMS Part02 hands to
     the data model (its §5.3); OI-P03-01 (Part01 §12 and §17 alignment – reference only).

3. Approach:
   - Output is markdown in docs/03-hld/ – the repo copy is the master. Document ID
     PMS-HLD-Part03-M4-SMS-Datamodel-v1.0, revision 0.1 at first draft.
   - Columns are defined only here; business statuses stay in the BRD (§6) and only their technical
     handling is designed; database per service, no cross-database foreign keys; sample data per
     scenario in the appendix (synthetic only, no real personal data or real wage figures).
   - Before drafting, read the inputs and ask me the SMS Part03 gaps first, starting with (a)
     generated or stored amount and OI-P03-02, (b) the non-voided backstop and the review grouping
     (suggestion: R1 §1–§2, R2 §3.1 SALARY_RECORD, R3 ATTENDANCE_APPLIED_VERSION and
     PROCESSED_EVENT, R4 RECONCILIATION_RUN, RECONCILIATION_MISMATCH and JOB_LOCK, R5 audit list and
     §4–§6).
   - Every approved review adds a revision row to §1.1. Open items of this document are
     OI-P03M4-nn in §6.2.
   - Any change to the anchor (PMS-HLD-Part03-Datamodel) – entity index status, a new rule or open
     item – gets a new anchor revision row (next revision after the newest row) and is mentioned in
     the decision. The only other document this session may change is the SMS Part02 document, and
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
     to memory/usage/token-log.csv (stage 3, outcome PMS-HLD-Part03-M4-SMS-Datamodel, module SMS)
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

5. At the end of the module document: update the Part03 anchor for SMS (§3.1 module document
   status and version, §3.2 entity index status of SALARY_RECORD and the five SMS system tables,
   §9.1 OI-P03-02, any roll-up the anchor keeps) with an anchor revision row, record how the items
   in 2 were settled or re-routed, add a session handoff note in memory/sessions/<date>.md, add the
   outcome to docs/00-prompt/README.md and to this prompt file's header, and stop before the next
   HLD document until I say go. Remind me to refresh the SDLC dashboard
   (smd/prompt/execute-prompt-file-smd-update-prompt.md) and that the next documents are the SUP
   pair – PMS-HLD-Part02-M5-SUP-Functional and PMS-HLD-Part03-M5-SUP-Datamodel (prompt pairs from
   templates/00-prompt, hld-part02-mN-sup-functional and hld-part03-mN-sup-datamodel; OI-P02-01
   identity-provider side and OI-P01a items apply).

Start by loading the context, then show me the SMS Part03 gaps you found (first round of questions).
```
