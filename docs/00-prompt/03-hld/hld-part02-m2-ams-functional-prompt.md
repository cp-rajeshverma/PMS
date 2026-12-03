# Prompt – PMS-HLD-Part02-M2-AMS-Functional

| Field | Value |
| --- | --- |
| Document | docs/03-hld/PMS-HLD-Part02-M2-AMS-Functional.md |
| Template | templates/03-hld/hld-part02-module-functional-template.md |
| Used | 3 Dec 2026 |
| Outcome | PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.10, all sections reviewed (D-147 to D-156): 13 functions AMS0010 to AMS0130, API-AMS-01 to 15, 24 error codes, events v1 with from and to time, outbox relay under a lease and JOB-AMS-01; OI-P02-02 settled by a re-check at approval, OI-P03-03 settled (no in-memory copies), OI-P01a-07 reference only; reopened flag; OI-P02M2-01 to 03; Part02 anchor rev 0.7, Part03 anchor rev 0.6; no new ADR |
| Status | Used – final approval at the Stage 3 gate |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026,
target go-live 29 Jan 2027). Today: the HLD Part02 Functional Design for the AMS module,
docs/03-hld/PMS-HLD-Part02-M2-AMS-Functional.md – the seventh of the 14 HLD documents and the second
module document (order D-108: per module Part02 then Part03: EIMS, AMS, LMS, SMS, SUP). The EIMS
Part02 and Part03 documents are done and set the pattern; follow them, keep this one consistent and
not heavier than needed.
Scope: the 13 AMS system functions AMS0010 to AMS0130 of the Part02 anchor §4, each designed with the
template's per-function chapter; the AMS steps of the cross-module flows XF-02 (approval → salary
generation), XF-03 (dispute → reopen → void), XF-04 (nightly reconciliation, AMS side), XF-05
(dashboard and inbox), XF-06 (attendance / leave date check), XF-07 (date-of-joining check, AMS side)
and XF-08 (manager change) – the flows themselves stay in the anchor; the outbox relay and the
outbox clean-up job JOB-AMS-01 (AMS0090); the AMS API, event, job, error-code and NFR inventories.
Column definitions belong to PMS-HLD-Part03-M2-AMS-Datamodel (next document): the database parts of
this document name the entities (ATTENDANCE, OUTBOX_EVENT, JOB_LOCK, AUDIT_ENTRY) and the rules of
the Part03 anchor, not columns.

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
   - the latest handoff notes in memory/sessions/ (2026-11-24.md: EIMS Part03 handoff and the
     SMD refresh; 2026-12-03.md: this prompt pair)
   - docs/decisions/decision-log.md (newest first; use the next free D-id after the newest entry,
     D-147 at the time of writing) and docs/decisions/adr/ (ADR-001 to ADR-006, above all ADR-006
     AMS → SMS outbox, idempotent consumer and nightly reconciliation)
   - docs/03-hld/PMS-HLD-Part02-Functional.md v1.0 rev 0.6 – conventions, index and roll-ups to
     follow: §2 reading rules, §3.2 dependency map, §4 (AMS0010 to AMS0130 and the EIMS, LMS, SMS
     functions they call), §5.2 to §5.8 (XF-02 to XF-08), §6.1 API, §6.2 events (names, envelope,
     at-least-once delivery, ordering by record version D-122, dead-letter after 5 attempts), §6.3
     error codes, §6.4 audit and activity log, §6.5 frontend, §7.1 API inventory, §7.2 event
     inventory, §7.3 JOB-AMS-01, §10.1 OI-P02-02
   - docs/03-hld/PMS-HLD-Part03-Datamodel.md v1.0 rev 0.5 – §2.2 ams ownership, §2.3 conventions
     (times of day in 15-minute steps, row_version, references by Employee Id), §2.4 common columns,
     §2.5 common audit entry, §3.2 entities ATTENDANCE, OUTBOX_EVENT, JOB_LOCK (ams), §5
     cross-service rows (approved and reopened attendance, order and duplicates, reconciliation
     read, INT-06, INT-09, INT-10, employee details and approver), §6 classification (attendance
     Internal, D-80), §7 volumetrics and the JOB-AMS-01 clean-up rule, §9.1 OI-P03-03 and the
     OI-P02-02 data-side options
   - the module BRD docs/02-brd/PMS-BRD-M2-AMS.md v1.0 – §3.3 hand-overs, §4 access, §5 journeys,
     §6.1 attendance lifecycle, §7 FR-AMS-001 to 032 by screen and §7.4 hand-over to salary, §8 rules
     (VR-AMS-01 to 07, BR-AMS-01 to 06), §9.1 data, §10 notifications, §11 jobs and integrations,
     §12 dashboard, §13 NFRs; the BRD anchor PMS-BRD.md §4.3 (role and data scope), §6 BR-CMN rules
     (BR-CMN-10 attendance / leave clash) and §7 INT-01, 02, 03, 04, 06, 07, 09, 10
   - the EIMS module documents as the pattern: docs/03-hld/PMS-HLD-Part02-M1-EIMS-Functional.md
     v1.0 rev 0.11 (structure, depth, threat review per trust boundary D-130, review grouping, §4
     inventories, §5.3 items brought forward) and the EIMS APIs AMS calls – API-EIMS-22 to 25
     (INT-03, INT-04: employee details, approver, my approvees; scope by token, D-138);
     docs/03-hld/PMS-HLD-Part03-M1-EIMS-Datamodel.md v1.0 rev 0.5 only for the pattern of the
     database notes

2. Inputs for the AMS Part02:
   - UX v1.1 (D-105): docs/01-ux/ux-summary/scr-ams-01-my-attendance.md, scr-ams-02-entry.md,
     scr-ams-03-team-review.md, plus scr-sh-03-dashboard.md and scr-sh-04-approvals.md for the AMS
     card and inbox items; mockups docs/01-ux/mockups/html/scr-ams-0*.html (reference them, don't
     copy them)
   - HLD Part01 v1.0 rev 0.9: §8.2 rows 1, 2, 3, 4, 5, 7, 8, 10, 11 (INT-01, 02, reconciliation read,
     INT-03, 04, 06, 07, 09, 10), §8.3 outbox and job lock, §8.5 resilience defaults, §9.7 to §9.9
     authorization, refused response and service-to-service identity, §10.3 log record, §10.5 flow
     reference, §10.8 masking, §14 load-test cases PT-02, PT-03, PT-06, §16.3 NFR realization.
     Part01a v1.0 rev 0.8: AP-EIP-61, AP-DATA-11 (outbox), AP-CP-11 / AP-EIP-51 (competing consumers
     in SMS), OI-P01a-07 (dead-letter replay – stays with the api-and-integration standard)
   - Decisions most relevant: D-03 (one entry per day, same-day times, no clash with leave), D-07,
     D-24 (multi-select approve, reject one at a time, calendar and list, inbox and team tabs), D-31
     (no withdrawal of Submitted attendance, 15-minute steps, warn above 12 hours), D-58 (Admin
     decides only the top-level employee's records, no other attendance access), D-63, D-77 (discard
     Draft or Rejected as soft delete, leave on a Draft / Rejected date, no backdating limit beyond
     the joining date, "Over 12 h" flag, team history default), D-78 (reopen reuses the Rejected
     status), D-79 to D-81 (AMS BRD), D-90 (reconciliation rules seen from SMS), D-99, D-101 (audit
     and activity log), D-104 (OI-03 missing days up to yesterday, OI-04 waiting items move to the
     new manager), D-110 (7) (JOB-CMN-01 reads AMS by a paged API), D-111, D-122 (event ordering by
     attendance version; INT-10 called by AMS), D-123 (5) (no stored approver on a waiting item),
     D-124 (API, event, error, audit and frontend conventions), D-126 (row_version, outbox and
     processed-event retention), D-128 (JOB-AMS-01, 90-day clean-up), D-130 (threat review per trust
     boundary), D-131 to D-139 (EIMS design pattern; API-EIMS-22 to 25 for INT-03 / INT-04), D-140 to
     D-144 (EIMS data-model pattern); ADRs ADR-001, ADR-004, ADR-006
   - Open items brought forward (must be answered or re-routed in this document):
     (a) OI-P02-02 – attendance / leave date check (XF-06, INT-06) and date-of-joining check (XF-07,
         INT-09) are check-then-act across two databases: simultaneous submissions can pass both
         checks. Due before / in this document. Ask it in the first round: present the options
         with trade-offs – accept the race in the POC with detection (e.g. a nightly cross-check
         logged like the JOB-CMN-01 mismatches), prevention through one owner of the "employee +
         date taken" fact (a claim record in one service that the other calls), or a lock /
         re-check pattern around the remote call – with your recommendation; record the answer in
         the Part02 anchor §10.1 and the Part03 anchor §9.1 (revision rows), and propose an ADR only
         if the answer is a new significant decision.
     (b) OI-P03-03 – lifetime of the short-lived in-memory copies of employee and approver details
         (INT-03, INT-04). AMS is the first module that uses them. Ask whether AMS keeps any copy
         at all (EIMS reads fresh on every call, D-138) and, if so, its lifetime and invalidation;
         the answer is the rule LMS and SMS follow. Update the Part03 anchor §5 and §9.1 with a
         revision row.
     (c) OI-P01a-07 – dead-letter inspection and replay: reference only (api-and-integration
         standard); AMS0090 designs only the publish side and the dead-letter hand-off of the
         anchor §6.2.
     (d) Event payloads – the fields of ams.attendance.approved and ams.attendance.reopened (anchor
         §6.2 envelope; Part03 anchor §5 "values a salary record needs"). OI-P03-02 (whether SMS
         copies the from / to time) is decided in PMS-HLD-Part03-M4-SMS; ask whether the approved
         event carries the from / to time anyway so SMS can choose later without changing AMS.
   - Points to settle while drafting (ask me where the inputs leave a choice): the AMS API list and
     ids API-AMS-01 … (anchor §7.1 rows show "API-AMS-nn (planned)"), user vs internal APIs
     (INT-06, INT-09, the reconciliation read under /api/ams/v1/internal/…); the month view query
     with missing weekdays and leave days (AMS0010: reads LMS through INT-06 or another API – check
     the anchor and ask); the team view scope through API-EIMS-25 my approvees; bulk approve per
     item with the outbox row in the same transaction; reopen only when the salary record is
     Disputed (INT-10 server-side check, D-122); the outbox relay (polling, ordering per attendance,
     retries, dead-letter) and JOB-AMS-01 under the AMS job lock; the dashboard card and inbox items
     (AMS0130, INT-07); the AMS error codes AMS-VAL / BUS / CON / ACC / SYS-nnn with the VR / BR id
     each enforces; activity-log step names per function.
   - No notifications in the POC (C-05; NM Phase 2): §3.2.n.5.9 shows "None (C-05)" and the audit
     and activity entries.
   - Template: templates/03-hld/hld-part02-module-functional-template.md

3. Approach:
   - Output is markdown in docs/03-hld/ – the repo copy is the master. Document ID
     PMS-HLD-Part02-M2-AMS-Functional-v1.0, revision 0.1 at first draft.
   - Each function chapter follows the template's per-function structure as in the EIMS document;
     reference BRD and UX ids instead of restating them; API references use
     [API-AMS-nn : METHOD /api/ams/v1/... (Purpose : …)]; designs stay technology-neutral (broker,
     gateway, identity provider named by role); the threat review rows of D-130 per trust boundary
     crossed (TB-3 includes AMS → EIMS, LMS, SMS and the broker hand-off).
   - Propose the grouping of the 13 functions into reviews in the first round (suggestion: R1 §1–§3.1,
     R2 AMS0010, R3 AMS0020–AMS0040, R4 AMS0050, R5 AMS0060–AMS0070, R6 AMS0080, R7 AMS0090,
     R8 AMS0100–AMS0120, R9 AMS0130, R10 §4–§5).
   - Every sequence diagram keeps its text-version table; check that each diagram renders (no
     semicolons in diagram labels or sequence messages).
   - Before drafting, read the inputs and ask me the AMS Part02 gaps first, starting with (a), (b)
     and the review grouping.
   - Draft in this order, one review at a time: §1–§2 and §3.1, then §3.2 one system function (or a
     few small ones) per review, then §4–§5.
   - Every approved review adds a revision row to §1.1. Open items of this document are
     OI-P02M2-nn in §5.2.
   - Any change to the Part02 anchor (PMS-HLD-Part02-Functional) – API ids and endpoints in §7.1,
     event payload notes in §7.2, error-code row in §6.3, design status in §4 and §2.2, OI-P02-02 in
     §10.1, a new rule or open item – gets a new anchor revision row (next rev 0.7) and is mentioned
     in the decision. The only other documents this session may change: the Part03 anchor
     (OI-P03-03, OI-P02-02 data side – next rev 0.6), Part01a / Part01 only to register a new ADR,
     and the EIMS Part02 document only for a correction found while designing AMS (each with its own
     revision row and mention in the decision).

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
     to memory/usage/token-log.csv (stage 3, outcome PMS-HLD-Part02-M2-AMS-Functional, module AMS)
     and the reading itself, with its group split, to memory/usage/session-readings.csv; quote any
     text that contains commas; never invent figures.
   - Commit locally after each approved review with a clear message; I do the git push.
   - Work on my files on my computer (device shell), not by copying them to the cloud. Keep
     scratch files in $HOME (the device shell cannot write /tmp) and never read leftovers from /tmp.
     A single device-shell command is limited in size: write long content in several parts.
   - Never delete any file without first listing exactly which files and asking my consent.
     If git leaves .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS,
     then remove only those files after each commit in this session.
   - Keep messages concise: what was drafted, points to check, proposed decision.

5. At the end of the AMS document: update the Part02 anchor for AMS (§2.2 status and version, §4
   design status of AMS0010 to AMS0130, §6.3 error-code row, §7.1 API ids and endpoints, §7.2 event
   payload note, §10.1 OI-P02-02) and, where (a) or (b) changed it, the Part03 anchor (§5, §9.1),
   each with a revision row; record how (a) to (d) were settled or re-routed; add a session handoff
   note in memory/sessions/<date>.md, add the outcome to docs/00-prompt/README.md and to this prompt
   file's header, and stop before the next HLD document until I say go. Remind me to refresh the SDLC
   dashboard (smd/prompt/execute-prompt-file-smd-update-prompt.md) and that the next prompt is
   hld-part03-m2-ams-datamodel (from templates/00-prompt, prompt pair hld-part03-mN-mod-datamodel).

Start by loading the context, then show me the AMS Part02 gaps you found (first round of questions).
```
