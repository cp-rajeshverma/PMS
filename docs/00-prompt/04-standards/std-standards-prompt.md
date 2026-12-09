# Prompt – PMS standards and guardrails (12 areas, OBJ-06)

| Field | Value |
| --- | --- |
| Document | docs/04-standards/PMS-STD-<nn>-<Area>.md, one per area (12 documents) |
| Template | templates/04-standards/standard-template.md |
| Used | 9 Dec 2026 (one session; commits 0c15fb3 to 3b31758) |
| Outcome | Template and prompt pair approved (D-197); 12 standards PMS-STD-01 to PMS-STD-12 written and approved one by one (D-198 to D-209): 286 rules, all 15 routed open items resolved (OI-P01a-01, 02, 04, 05, 07, 09 to 17, OI-P02M1-01); policy: no foreign keys (D-201, amends AP-DATA-07); HLD alignment pending (OI-STD-DB-02) |
| Status | Done – reuse only to revise a standard; HLD alignment with the standards pending |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are continuing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108, gate 11 Dec 2026).
All 14 HLD documents are written and checked as a set (D-195, D-196). Today: the 12 OBJ-06
standards (D-61) in docs/04-standards/, one document per area, from the shared template. Depth is
lean: about 3 to 5 pages each, the rules the HLD routes to the area plus the open items routed to
it. Next free decision id: check the log first.

Areas, in this order (file name PMS-STD-<nn>-<Area>.md with nn the area number below, rule id prefix STD-<CODE>-nn):
 1 Architecture and design (ARCH): Part01a groups GOV, XF, WA, MS, CP; OI-P01a-01
 2 Coding and code review (COD): groups SD, TF; OI-P01a-02, 05
 3 API and integration (API): groups EIP, INT, AP-MS-33; OI-P01a-07, 11
 4 Database and data management (DB): group DATA; OI-P01a-16, OI-P02M1-01; data privacy
 5 Security (SEC): group SEC; Part01 §16; OI-P01a-09 is devops, OI-P01a-10 is testing
 6 Logging and observability (OBS): group OBS
 7 Performance and scalability (PERF): group PERF
 8 Resilience and availability (RES): group RES; OI-P01a-12
 9 Testing and quality (TEST): group QA; OI-P01a-04, 10, 13
10 DevOps, CI/CD and deployment (DEVOPS): group DEV; OI-P01a-09, 14, 15
11 Frontend and UX incl. accessibility (FE): group FE; docs/01-ux; Part02 anchor §6.5
12 Documentation, traceability and delivery governance (DOC): group DG; AP-GOV-04, 05; OI-P01a-17

1. Load context first (read, don't summarise back to me):
   - CLAUDE.md and memory/project/project-rules.md
     (PR-01: never use BMAD gds-* agents; PR-02: never use NPQMS reference content;
      PR-03: customer-facing documents never mention AI tools/agents – author is
      "Rajesh Verma (Enterprise Architect)", human-accountable wording only;
      PR-04: token usage per stage + outcome in memory/usage/token-log.csv, readings in
      memory/usage/session-readings.csv)
   - memory/project/design-artifact-conventions.md
   - the latest handoff notes in memory/sessions/
   - docs/decisions/decision-log.md (newest first; D-61, D-108, D-117 onward for Part01a)
   - docs/03-hld/PMS-HLD-Part01-Architecture-and-Design.md and
     PMS-HLD-Part01a-Principles-Patterns-Decisions.md (the groups and open items named above)
   - the Part02 and Part03 sections each area cites (read them as each area needs)
   - docs/03-hld/reviews/PMS-HLD-Open-Items-Note.md (items that wait for business answers
     stay open; do not decide them here)
   - templates/04-standards/standard-template.md

2. Approach, per area:
   - Output is markdown in docs/04-standards/ – the repo copy is the master.
   - Before drafting, read the area's Part01a rows and routed open items and ask me the
     gaps first. Every rule traces to an HLD section, a Part01a row, an ADR or a decision;
     never invent requirements; record gaps as open items (OI-STD-<CODE>-nn).
   - Each rule is one checkable statement with a reason (source id) and a check (Review,
     Pipeline, Test or Runtime). No rule contradicts an approved decision; raise a conflict
     as a finding.
   - Resolve each routed open item with a rule or an explicit "Not in the POC" note, my
     recommendation first, and record it in §4 of the standard.
   - Technology-neutral wording; named products only where Part01 names them by role.
   - After each area, update the Part01a Ref ("docs/04-standards/<area> (planned)" →
     the written file) and the open-item status in Part01a §7.

3. Working rules:
   - Ask me questions in rounds of at most 4, each with your recommended answer first, using
     the question tool. If I ask what an option means, explain, then re-ask.
   - Draft in the area order above; show each standard for review (rules and open-item
     resolutions); on my "yes" propose one decision-log entry for the area (or one entry for
     up to three small areas) and write it only after my "yes". Do not move to the next
     document until I give the go-ahead.
   - Customer-facing documents follow PR-03: author "Rajesh Verma (Enterprise Architect)", no
     mention of AI tools or agents anywhere in the document.
   - PR-04: take a usage reading at session start and at every outcome commit; append one row
     per outcome with the difference to memory/usage/token-log.csv and the reading itself to
     memory/usage/session-readings.csv, quoting any text that contains commas; never invent
     figures.
   - Commit locally after each approved area with a clear message; I do the git push.
   - Work on my files on my computer (device shell), not by copying them to the cloud. Keep
     scratch files in $HOME (the device shell cannot write /tmp) and never read leftovers
     from /tmp.
   - Never delete any file without first listing exactly which files and asking my consent.
     If git leaves .lock or tmp_obj files it cannot remove, tell me and ask before touching them.
   - Keep messages concise: what was drafted, points to check, proposed decision.

4. At the end of the 12 standards: a cross-check that every "(planned)" standard reference in
   docs/03-hld/ is resolved or intentionally left, rule ids are unique, and every routed open
   item is closed or re-owned; add a session handoff note in memory/sessions/<date>.md, the
   outcome in docs/00-prompt/README.md and in this prompt file's header, and stop before the
   next task until I say go. Remind me to refresh the SDLC dashboard
   (smd/prompt/execute-prompt-file-smd-update-prompt.md).

Start by loading the context, then show me the Architecture and design gaps you found (first
round of questions).
```
