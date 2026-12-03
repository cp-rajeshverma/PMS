# Prompt – PMS-HLD-Part02-M3-LMS-Functional

| Field | Value |
| --- | --- |
| Document | docs/03-hld/PMS-HLD-Part02-M3-LMS-Functional.md |
| Template | templates/03-hld/hld-part02-module-functional-template.md |
| Used | 4 Dec 2026 |
| Outcome | PMS-HLD-Part02-M3-LMS-Functional v1.0 rev 0.8, all sections reviewed (D-162 to D-169): 9 functions LMS0010 to LMS0090, API-LMS-01 to 12, 20 error codes, no events or jobs; (c) attendance check in windows of at most 366 days, (d) INT-09 counts every status except Cancelled, approval re-checks attendance (API-AMS-12) and the date of joining, overlap backstop handed to PMS-HLD-Part03-M3-LMS; OI-P02M3-01; Part02 anchor rev 0.8; Part03 anchor and AMS document unchanged; no new ADR |
| Status | Used – final approval at the Stage 3 gate |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026,
target go-live 29 Jan 2027). Today: the HLD Part02 Functional Design for the LMS module,
docs/03-hld/PMS-HLD-Part02-M3-LMS-Functional.md – the ninth of the 14 HLD documents and the third
module document (order D-108: per module Part02 then Part03: EIMS, AMS, LMS, SMS, SUP). The EIMS and
AMS Part02 documents set the pattern; follow them (AMS above all, the closest module), keep this one
consistent and not heavier than needed.
Scope: the 9 LMS system functions LMS0010 to LMS0090 of the Part02 anchor §4, each designed with the
template's per-function chapter; the LMS steps of the cross-module flows XF-05 (dashboard and inbox),
XF-06 (attendance / leave date check, LMS side), XF-07 (date-of-joining check, LMS side) and XF-08
(manager change) – the flows themselves stay in the anchor; the LMS API, error-code and NFR
inventories. LMS publishes and consumes no events and has no scheduled job (BRD §11) – confirm.
Column definitions belong to PMS-HLD-Part03-M3-LMS-Datamodel (next document): the database parts of
this document name the entities (LEAVE_REQUEST, AUDIT_ENTRY) and the rules of the Part03 anchor, not
columns.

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
   - the latest handoff notes in memory/sessions/ (2026-12-03.md: AMS Part02 and Part03 handoffs,
     with the requirements handed to LMS)
   - docs/decisions/decision-log.md (newest first; use the next free D-id after the newest entry,
     D-162 at the time of writing) and docs/decisions/adr/ (ADR-001 to ADR-006)
   - docs/03-hld/PMS-HLD-Part02-Functional.md v1.0 rev 0.7 – conventions, index and roll-ups to
     follow: §2 reading rules, §3.2 dependency map, §4 (LMS0010 to LMS0090 and the EIMS and AMS
     functions they call), §5.5 to §5.8 (XF-05 to XF-08; XF-06 now settled by the re-check at
     approval), §6.1 API (incl. the keyset exception of API-AMS-11), §6.3 error codes, §6.4 audit and
     activity log, §6.5 frontend, §7.1 API inventory (LMS rows planned; the LMS INT-06 row note),
     §10.1 OI-P02-02 (settled, LMS side to design)
   - docs/03-hld/PMS-HLD-Part03-Datamodel.md v1.0 rev 0.7 – §2.2 lms ownership (no in-memory
     copies, D-147), §2.3 conventions, §2.4 common columns, §2.5 common audit entry, §3.2 entity
     LEAVE_REQUEST, §5 cross-service rows (attendance / leave on the same date, records before a new
     date of joining), §6 classification (leave Internal, D-87), §7 volumetrics
   - the module BRD docs/02-brd/PMS-BRD-M3-LMS.md v1.0 – §3.3 hand-overs, §4 access, §5 journeys,
     §6.1 leave request lifecycle (no draft, Cancelled, Rejected cannot be cancelled), §7
     FR-LMS-001 to 028 by screen, §8 rules (VR-LMS-01 to 07, BR-LMS-01 to 09), §9.1 data, §10
     notifications, §11 integrations, §12 dashboard, §13 NFRs; the BRD anchor PMS-BRD.md §4.3,
     §6 BR-CMN rules (BR-CMN-10 attendance / leave clash) and §7 INT-03, 04, 06, 07, 09
   - the AMS module documents as the closest pattern: docs/03-hld/PMS-HLD-Part02-M2-AMS-Functional.md
     v1.0 rev 0.11 (structure, depth, threat review per trust boundary, review grouping, §4
     inventories, §5.3 "Requirements handed to other module documents") and
     docs/03-hld/PMS-HLD-Part02-M1-EIMS-Functional.md v1.0 rev 0.11 for the EIMS APIs LMS calls –
     API-EIMS-22 to 25 (INT-03, INT-04)

2. Inputs for the LMS Part02:
   - UX v1.1 (D-105): docs/01-ux/ux-summary/scr-lms-01-my-leave.md, scr-lms-02-request.md,
     scr-lms-03-team-review.md, plus scr-sh-03-dashboard.md and scr-sh-04-approvals.md for the LMS
     card and inbox items; mockups docs/01-ux/mockups/html/scr-lms-0*.html (reference them, don't
     copy them)
   - HLD Part01 v1.0 rev 0.9: §8.2 rows 4, 5, 7, 8, 10 (INT-03, 04, 06, 07, 09), §8.5 resilience
     defaults, §9.7 to §9.9 authorization, refused response and service-to-service identity, §10.3
     log record, §10.5 flow reference, §10.8 masking, §14 load-test cases, §16.3 NFR realization
   - Decisions most relevant: D-04 (request date, types, full days, no balances, no overlaps), D-07
     (cancel while Submitted), D-24 (multi-select approve, reject one at a time), D-32 (calendar days
     incl. weekends, Cancelled status, no reason field, no draft), D-58, D-63 (Admin only for the
     top-level employee), D-77 (leave allowed on a Draft / Rejected attendance date), D-84 (Rejected
     cannot be cancelled, approved leave cannot be cancelled), D-85 to D-88 (LMS BRD), D-104 (OI-04
     waiting items move to the new manager), D-122 to D-124 (anchor conventions), D-130 (threat
     review per trust boundary), D-138 (API-EIMS-22 to 25, scope by token), D-147 (no in-memory
     copies; OI-P02-02 re-check at approval – LMS0050 re-checks attendance through AMS0110), D-148
     (INT-06 as one LMS leave-dates read), D-150, D-151 (team view and bulk approve pattern), D-154
     (API-AMS-12 attendance dates, at most 366 days), D-155 (dashboard card and approval items)
   - Requirements handed to LMS by the AMS documents (PMS-HLD-Part02-M2-AMS §5.3) – design them:
     (a) LMS0070 – INT-06 as one internal leave-dates read: service token, one Employee Id, a range of
         at most 31 days, returning date, leave type and status of submitted or approved leave
         (D-148); used by AMS0010, AMS0020, AMS0030, AMS0060 and AMS0130; assign its API id and
         endpoint and update the anchor §7.1 row;
     (b) LMS0020 submit check and LMS0050 approval re-check of attendance through AMS0110
         [API-AMS-12 : GET /api/ams/v1/internal/employees/{employeeId}/attendance-dates] (D-147,
         D-154) – batched per owner as AMS0060 does (D-151); never skipped (AMS down refuses);
     (c) API-AMS-12 accepts at most 366 days, while FR-LMS-011 / VR-LMS-02 allow a leave request of
         any length – ask me: LMS splits longer ranges into several calls, a longer limit in AMS, or
         a maximum leave length in the BRD (open item);
     (d) LMS0080 – INT-09 for EIMS0040: leave other than Cancelled before a proposed date of joining
         (D-71), shaped like AMS0120 (API-AMS-13: count and up to 50 records) – ask whether Rejected
         requests count.
   - Points to settle while drafting (ask me where the inputs leave a choice): the LMS API list and
     ids API-LMS-01 …; my leave list and tiles (FR-LMS-001 to 009; days per calendar month and year,
     BR-LMS-08); submit and resubmit in one API with the form (no draft, D-32), Request Date vs
     Submitted Date (BR-LMS-07); the overlap check VR-LMS-03 with concurrency (two submissions of one
     employee at once – row lock or a database backstop in Part03); cancel (FR-LMS-004, 005);
     "Also away" (FR-LMS-022, BR-LMS-09) from the approvees and leave in lms; the team view scope
     through API-EIMS-25 my approvees; bulk approve per item with the approval re-check; reject with
     remarks; the dashboard card and approval items (LMS0090, INT-07, as D-155); the LMS error codes
     LMS-VAL / BUS / CON / ACC / SYS-nnn with the VR / BR id each enforces; activity-log step names
     per function.
   - No notifications in the POC (C-05; NM Phase 2): §3.2.n.5.9 shows "None (C-05)" and the audit
     and activity entries.
   - Template: templates/03-hld/hld-part02-module-functional-template.md

3. Approach:
   - Output is markdown in docs/03-hld/ – the repo copy is the master. Document ID
     PMS-HLD-Part02-M3-LMS-Functional-v1.0, revision 0.1 at first draft.
   - Each function chapter follows the template's per-function structure as in the AMS document;
     reference BRD and UX ids instead of restating them; API references use
     [API-LMS-nn : METHOD /api/lms/v1/... (Purpose : …)]; designs stay technology-neutral; the threat
     review rows of D-130 per trust boundary crossed (TB-3 includes LMS → EIMS and AMS).
   - Propose the grouping of the 9 functions into reviews in the first round (suggestion: R1 §1–§3.1,
     R2 LMS0010, R3 LMS0020–LMS0030, R4 LMS0040, R5 LMS0050–LMS0060, R6 LMS0070–LMS0080, R7 LMS0090,
     R8 §4–§5).
   - Every sequence diagram keeps its text-version table; check that each diagram renders (no
     semicolons in diagram labels or sequence messages).
   - Before drafting, read the inputs and ask me the LMS Part02 gaps first, starting with (c), (d)
     and the review grouping.
   - Draft in this order, one review at a time: §1–§2 and §3.1, then §3.2 one system function (or a
     few small ones) per review, then §4–§5.
   - Every approved review adds a revision row to §1.1. Open items of this document are
     OI-P02M3-nn in §5.2.
   - Any change to the Part02 anchor (PMS-HLD-Part02-Functional) – API ids and endpoints in §7.1,
     error-code row in §6.3, design status in §4 and §2.2, a new rule or open item – gets a new
     anchor revision row (next rev 0.8) and is mentioned in the decision. The only other documents
     this session may change: the Part03 anchor (only if a data-side rule changes – next rev 0.8),
     Part01a / Part01 only to register a new ADR, and the AMS Part02 document only for a correction
     found while designing LMS (each with its own revision row and mention in the decision).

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
     to memory/usage/token-log.csv (stage 3, outcome PMS-HLD-Part02-M3-LMS-Functional, module LMS)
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

5. At the end of the LMS document: update the Part02 anchor for LMS (§2.2 status and version, §4
   design status of LMS0010 to LMS0090, §6.3 error-code row, §7.1 API ids and endpoints, any rule or
   open item) with a revision row; record how (a) to (d) were settled or re-routed; add a session
   handoff note in memory/sessions/<date>.md, add the outcome to docs/00-prompt/README.md and to
   this prompt file's header, and stop before the next HLD document until I say go. Remind me to
   refresh the SDLC dashboard (smd/prompt/execute-prompt-file-smd-update-prompt.md) and that the
   next prompt is hld-part03-m3-lms-datamodel (prompt pair already written in docs/00-prompt/03-hld/).

Start by loading the context, then show me the LMS Part02 gaps you found (first round of questions).
```
