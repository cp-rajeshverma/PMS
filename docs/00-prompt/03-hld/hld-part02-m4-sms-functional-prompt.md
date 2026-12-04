# Prompt – PMS-HLD-Part02-M4-SMS-Functional

| Field | Value |
| --- | --- |
| Document | docs/03-hld/PMS-HLD-Part02-M4-SMS-Functional.md |
| Template | templates/03-hld/hld-part02-module-functional-template.md |
| Used | 4 Dec 2026 |
| Outcome | PMS-HLD-Part02-M4-SMS-Functional v1.0 rev 0.9, all sections reviewed (D-173 to D-181): 12 functions SMS0010 to SMS0120, API-SMS-01 to 09, 11 error codes, consumers of the approved and reopened events v1, JOB-CMN-01; (a) INT-10 as API-SMS-07 with the SMS scope check, (b) attendanceId and attendanceVersion in approver responses, (c) consumers with schema check, pre-check, rate before any lock and one transaction, (d) reconciliation under a 15-minute lease with keyset pages of 100 and a race guard; OI-P03-02 functional side – times copied at generation; OI-P02M4-01; Part02 anchor rev 0.9; Part03 anchor and AMS document unchanged; no new ADR |
| Status | Used – final approval at the Stage 3 gate |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026,
target go-live 29 Jan 2027). Today: the HLD Part02 Functional Design for the SMS module,
docs/03-hld/PMS-HLD-Part02-M4-SMS-Functional.md – the eleventh of the 14 HLD documents and the fourth
and last functional module document (order D-108: per module Part02 then Part03: EIMS, AMS, LMS, SMS,
SUP). The EIMS, AMS and LMS Part02 documents set the pattern; follow them (AMS above all – SMS is the
consumer of its events and the caller of its reconciliation read), keep this one consistent and not
heavier than needed.
Scope: the 12 SMS system functions SMS0010 to SMS0120 of the Part02 anchor §4, each designed with the
template's per-function chapter: screens (my salary, accept, dispute, team salary, approve, keep as
is, the reopen dialog that calls AMS0080), the two event consumers (SMS0080 generate on
ams.attendance.approved, SMS0090 void on ams.attendance.reopened), the nightly reconciliation
JOB-CMN-01 (SMS0100), the INT-10 salary-status read for AMS (SMS0110) and the dashboard card and
approval items (SMS0120); the SMS steps of the cross-module flows XF-02 (approval → salary), XF-03
(dispute → reopen → void), XF-04 (nightly reconciliation), XF-05 (dashboard and inbox) and XF-08
(manager change) – the flows themselves stay in the anchor; the SMS API, event-consumer, job,
error-code and NFR inventories. Column definitions belong to PMS-HLD-Part03-M4-SMS-Datamodel (next
document): the database parts of this document name the entities (SALARY_RECORD,
ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH,
JOB_LOCK (sms), AUDIT_ENTRY) and the rules of the Part03 anchor, not columns.

1. Load context first (read, don't summarise back to me):
   - CLAUDE.md and memory/project/project-rules.md
     (PR-01: never use BMAD gds-* agents – use bmad-* equivalents;
      PR-02: never read, search, quote or reuse NPQMS reference content;
      PR-03: customer-facing documents never mention AI tools/agents or describe the delivery as
      AI-driven – author is "Rajesh Verma (Enterprise Architect)", human-accountable wording only;
      PR-04: token usage per stage + outcome in memory/usage/token-log.csv, every reading in
      memory/usage/session-readings.csv)
   - memory/project/design-artifact-conventions.md (function ids, per-function chapter D-38, API
     reference format, design status values, text-version table for every diagram,
     technology-neutral designs)
   - the latest handoff notes in memory/sessions/ (2026-12-04.md: LMS Part02 and Part03 handoffs;
     2026-12-03.md: AMS Part02 and Part03 handoffs with the requirements handed to SMS)
   - docs/decisions/decision-log.md (newest first; use the next free D-id after the newest entry,
     D-173 at the time of writing) and docs/decisions/adr/ (ADR-001 to ADR-006; ADR-006 outbox,
     idempotent consumer and nightly reconciliation above all)
   - docs/03-hld/PMS-HLD-Part02-Functional.md (latest revision, rev 0.8 at the time of writing) –
     §2 reading rules, §3.2 dependency map, §4 (SMS0010 to SMS0120 and the AMS, EIMS functions they
     call or are called by), §5.2 XF-02, §5.3 XF-03, §5.4 XF-04, §5.5 XF-05, §5.8 XF-08, §6.1 API
     conventions (incl. the keyset exception of API-AMS-11), §6.2 event conventions (envelope,
     ordering rule by subject version, idempotent consumers, competing consumers, dead-letter and
     replay), §6.3 error codes, §6.4 audit and activity log, §6.5 frontend, §7.1 API inventory (SMS
     rows planned; the INT-10 row note), §7.2 event inventory, §7.3 job inventory (JOB-CMN-01 and its
     processed-event clean-up step), §10.1 and §10.2
   - docs/03-hld/PMS-HLD-Part03-Datamodel.md (latest revision, rev 0.8 at the time of writing) –
     §2.2 sms ownership (copied event values, no in-memory copies, D-147), §2.3 to §2.5, §3.2 SMS
     entities, §4.1 master ER, §5 cross-service rows (approved and reopened attendance, reconciliation,
     hourly wage rate), §6 classification (hourly wage rate and amounts Sensitive-financial), §7
     volumetrics and the processed-event clean-up, §9.1 OI-P03-02
   - the module BRD docs/02-brd/PMS-BRD-M4-SMS.md v1.0 – §3.3 hand-overs, §4 access, §5 journeys,
     §6.1 salary record lifecycle (GENERATED, MANAGER_APPROVED, ACCEPTED, DISPUTED, VOIDED; never
     deleted), §7 FR-SMS-001 to 046 by screen and system, §8 rules (VR-SMS-01 to 04, BR-SMS-01 to
     13), §9.1 data, §10 notifications, §11 integrations, §12 dashboard, §13 NFRs; the BRD anchor
     PMS-BRD.md §4.3, §6 BR-CMN rules (BR-CMN-13 rate, 15 reopen, 16 voided, 17 approved only) and
     §7 INT-01 to 05, 07, 10, JOB-CMN-01
   - the AMS module documents as the closest pattern and the producer side:
     docs/03-hld/PMS-HLD-Part02-M2-AMS-Functional.md (latest revision) – AMS0050 (INT-10 call),
     AMS0060, AMS0080 (reopen called by SMS0070), AMS0090 (outbox relay, event schemas v1 – §4.3),
     AMS0100 (API-AMS-11 reconciliation read), §5.3 "Requirements handed to other module
     documents"; docs/03-hld/PMS-HLD-Part03-M2-AMS-Datamodel.md (JOB_LOCK layout and lease rule,
     D-160); docs/03-hld/PMS-HLD-Part02-M3-LMS-Functional.md (latest revision) for the latest
     depth and the LMS0090 card pattern; docs/03-hld/PMS-HLD-Part02-M1-EIMS-Functional.md for the
     EIMS APIs SMS calls – API-EIMS-22 to 25 (INT-03, INT-04) and API-EIMS-26 (INT-05 hourly wage
     rate, service token)

2. Inputs for the SMS Part02:
   - UX v1.1 (D-105): docs/01-ux/ux-summary/scr-sms-01-my-salary.md, scr-sms-02-team-review.md,
     plus scr-sh-03-dashboard.md (earnings tile, salary to-do items, Admin last-reconciliation tile)
     and scr-sh-04-approvals.md (salary rows: approve only, Keep as is, Reopen attendance);
     mockups docs/01-ux/mockups/html/scr-sms-0*.html (reference them, don't copy them)
   - HLD Part01 v1.0 rev 0.9: §8.2 rows 1 to 5, 8, 11 (INT-01 to 05, INT-07, INT-10), §8.3 outbox,
     job lock and broker, §8.5 resilience defaults (redelivery, dead-letter), §9.7 to §9.9
     authorization, refused response and service-to-service identity, §10.3 log record, §10.5 flow
     reference, §10.7 alerts, §10.8 masking (wage rate and amounts never logged), §14 load-test
     cases, §16.3 NFR realization
   - Decisions most relevant: D-05 (salary basics), D-07 (manager cannot reject a generated record),
     D-24 (reconciliation 01:00 IST), D-25 (Voided, one non-voided record per attendance), D-33
     (multi-accept, Keep as is), D-58, D-63 (Admin only for the top-level employee), D-90 (dispute
     again after Keep as is, separate remark and explanation, Accepted and Disputed dates, current
     rate when generated late or again, reconciliation actions, team views), D-104 (OI-04 waiting
     items move to the new manager), D-122 (ordering rule by subject version, INT-10 caller is AMS),
     D-124, D-126 to D-128 (SMS tables, processed-event clean-up step of JOB-CMN-01), D-130 (threat
     review per trust boundary), D-138 (API-EIMS-22 to 26), D-147 (no in-memory copies), D-150
     (INT-10 batched per page), D-151, D-152 (reopen from the SMS0070 dialog; salary-record
     responses carry attendanceId and attendanceVersion; server-side INT-10 check before a reopen),
     D-153 (event schemas v1, relay under a lease), D-154 (API-AMS-11 keyset reconciliation read),
     D-155 (dashboard card and approval items pattern), D-160 (JOB_LOCK layout and lease rule, the
     pattern for the SMS JOB_LOCK), D-163 to D-168 (LMS patterns: one read per screen, bulk
     decisions with a result per item, cancelled-meanwhile code, dashboard card)
   - Requirements handed to SMS by the AMS documents (PMS-HLD-Part02-M2-AMS §5.3) – design them:
     (a) SMS0110 – INT-10 as one batched salary-status read: up to 100 attendance ids, status per
         id, relayed user token (AMS0050 History page, D-150) and the server-side check before a
         reopen (AMS0080, D-122, D-152); assign its API id and endpoint and update the anchor §7.1
         INT-10 row;
     (b) salary-record responses (SMS0040 and the approval items of SMS0120) carry attendanceId
         and attendanceVersion so the SMS0070 dialog can call AMS0080 [API-AMS-10] with the
         attendance version (D-152);
     (c) SMS0080 and SMS0090 consume `ams.attendance.approved` v1 and `ams.attendance.reopened` v1
         (schemas in contracts/events, D-153) as idempotent competing consumers: event id in
         PROCESSED_EVENT, ordering by subject version in ATTENDANCE_APPLIED_VERSION (anchor §6.2,
         D-122); the hourly wage rate read through API-EIMS-26 before acknowledging (XF-02 step 6);
     (d) SMS0100 – JOB-CMN-01 under the SMS JOB_LOCK with the AMS layout and lease rule (D-160),
         reading API-AMS-11 with keyset paging (D-154), plus the processed-event clean-up step
         (D-128); run log in RECONCILIATION_RUN and RECONCILIATION_MISMATCH.
   - Points to settle while drafting (ask me where the inputs leave a choice): the SMS API list and
     ids API-SMS-01 …; my salary read (period, tiles, records, Show voided, total – BR-SMS-05, 09);
     accept several and dispute one with a remark (VR-SMS-01, D-33, D-90); team salary views (Needs
     action without date range, All records and team totals defaulting to the current month,
     inactive reports – BR-SMS-13) with scope from API-EIMS-25; approve only on Generated with the
     attendance still Approved (VR-SMS-04 – how SMS knows, given no copy beyond the applied
     version); Keep as is with explanation (VR-SMS-02); the reopen dialog (SMS0070 → AMS0080) and
     what SMS shows until the reopened event arrives; consumer failure handling (EIMS rate read
     failing, redelivery up to 5 times, dead-letter, alert – OI-P01a-07 stays with the standard);
     reconciliation actions and run time (NFR-01 under 5 minutes), mismatch kinds, last-run tile
     for the Admin; the event actor in audit entries; masking of rate and amounts (Sensitive-
     financial); the SMS error codes SMS-VAL / BUS / CON / ACC / SYS-nnn with the VR / BR id each
     enforces; activity-log step names per function.
   - Open items brought forward: OI-P03-02 (how SMS holds the attendance from and to time shown on
     salary screens – copied from the approved event, which carries them since D-147, or read from
     AMS; decide the functional side here, the columns in Part03-M4-SMS); OI-P01a-07 (dead-letter
     replay – reference only); OI-P02M2-02 (reopen for an inactive owner – reference only).
   - No email notifications in the POC (C-05; NM Phase 2): §3.2.n.5.9 shows "None (C-05)" and the
     audit and activity entries; NOT-SMS-01 to 07 are in-app items.
   - Template: templates/03-hld/hld-part02-module-functional-template.md

3. Approach:
   - Output is markdown in docs/03-hld/ – the repo copy is the master. Document ID
     PMS-HLD-Part02-M4-SMS-Functional-v1.0, revision 0.1 at first draft.
   - Each function chapter follows the template's per-function structure as in the AMS and LMS
     documents; reference BRD and UX ids instead of restating them; API references use
     [API-SMS-nn : METHOD /api/sms/v1/... (Purpose : …)]; designs stay technology-neutral (broker,
     gateway, identity provider named by role); the threat review rows of D-130 per trust boundary
     crossed (TB-3 includes SMS ↔ AMS, EIMS and the broker subscription).
   - Propose the grouping of the 12 functions into reviews in the first round (suggestion: R1
     §1–§3.1, R2 SMS0010, R3 SMS0020–SMS0030, R4 SMS0040, R5 SMS0050–SMS0070, R6 SMS0080–SMS0090,
     R7 SMS0100, R8 SMS0110–SMS0120, R9 §4–§5).
   - Every sequence diagram keeps its text-version table; check that each diagram renders (no
     semicolons in diagram labels or sequence messages).
   - Before drafting, read the inputs and ask me the SMS Part02 gaps first, starting with (a) to
     (d), OI-P03-02 and the review grouping.
   - Draft in this order, one review at a time: §1–§2 and §3.1, then §3.2 one system function (or a
     few small ones) per review, then §4–§5.
   - Every approved review adds a revision row to §1.1. Open items of this document are
     OI-P02M4-nn in §5.2.
   - Any change to the Part02 anchor (PMS-HLD-Part02-Functional) – API ids and endpoints in §7.1,
     error-code row in §6.3, design status in §4 and §2.2, event or job inventory, a new rule or
     open item – gets a new anchor revision row (next revision after the newest row, rev 0.9 at the
     time of writing) and is mentioned in the decision. The only other documents this session may
     change: the Part03 anchor (only if a data-side rule changes – next revision after its newest
     row), Part01a / Part01 only to register a new ADR, and the AMS Part02 document only for a
     correction found while designing SMS (each with its own revision row and mention in the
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
     to memory/usage/token-log.csv (stage 3, outcome PMS-HLD-Part02-M4-SMS-Functional, module SMS)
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

5. At the end of the SMS document: update the Part02 anchor for SMS (§2.2 status and version, §4
   design status of SMS0010 to SMS0120, §6.3 error-code row, §7.1 API ids and endpoints, §7.2 and
   §7.3 if the consumers or the job change, any rule or open item) with a revision row; record how
   (a) to (d) and OI-P03-02 (functional side) were settled or re-routed; list the requirements
   handed to PMS-HLD-Part03-M4-SMS-Datamodel in §5.3; add a session handoff note in
   memory/sessions/<date>.md, add the outcome to docs/00-prompt/README.md and to this prompt file's
   header, and stop before the next HLD document until I say go. Remind me to refresh the SDLC
   dashboard (smd/prompt/execute-prompt-file-smd-update-prompt.md) and that the next prompt is
   hld-part03-m4-sms-datamodel (prompt pair already written in docs/00-prompt/03-hld/).

Start by loading the context, then show me the SMS Part02 gaps you found (first round of questions).
```
