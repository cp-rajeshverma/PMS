# Prompt – PMS HLD set: consistency check and open-items note

| Field | Value |
| --- | --- |
| Document | docs/03-hld/reviews/PMS-HLD-Consistency-Report.md (check result); docs/03-hld/reviews/PMS-HLD-Open-Items-Note.md (note for the HR Manager and the product owner); fixes in the HLD documents |
| Template | templates/00-prompt/set-90-consistency-and-open-items-prompt-template.md |
| Used | 9 Dec 2026 (one session; commits f41eb02, 6791f04, usage 454d882, 4bb82c2) |
| Outcome | Part A: consistency report CC-01 to CC-29 – 28 editorial and 1 content finding fixed (Part01a caching rows AP-CP-06, AP-DATA-09, AP-PERF-03 Deferred after D-147; totals 230 / 32 / 6 / 62), no business question raised; OI-P03-01 closed; every HLD document one revision row (D-195). Part B: open-items note for the HR Manager and the product owner – nine business items and one confirmation, recommendation A each, decision by 10 Dec 2026; open-item rows in six HLD documents point to the note; nothing closed (D-196) |
| Status | Done – business answers to the open-items note pending (by 10 Dec 2026) |

## Prompt

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
We are closing Step 4: HLD (SDLC Stage 3 Solution Design, plan D-108: 23 Nov – 11 Dec 2026).
All 14 HLD documents are written and reviewed: PMS-HLD-Part01, Part01a, Part02 anchor (rev 0.10),
Part02-M1 to M5, Part03 anchor (rev 0.10), Part03-M1 to M5 (all in docs/03-hld/). Today, in this
order: (A) a consistency check of the HLD set, then (B) a decision note on the open items that
need a business or product-owner answer. Next free decision id: D-195 (check the log first).

1. Load context first (read, don't summarise back to me):
   - CLAUDE.md and memory/project/project-rules.md
     (PR-01: never use BMAD gds-* agents; PR-02: never use NPQMS reference content;
      PR-03: customer-facing documents never mention AI tools/agents – author is
      "Rajesh Verma (Enterprise Architect)", human-accountable wording only;
      PR-04: token usage per stage + outcome in memory/usage/token-log.csv, readings in
      memory/usage/session-readings.csv)
   - memory/project/design-artifact-conventions.md
   - the latest handoff notes in memory/sessions/ (2026-12-05.md)
   - docs/decisions/decision-log.md (newest first; HLD decisions are D-108 onward)
   - all 14 HLD documents in docs/03-hld/ in full (read the open-item, coverage, reference and
     revision sections first, then the rest as each check needs)
   - the BRD set in docs/02-brd/ and docs/01-ux/ux-journey-index.md where a check needs them
   - docs/04-standards/ (list what exists; the 12 standards are a separate task, not this one)

2. Part A – consistency check. Check the HLD set against itself, the BRD, the UX index and the
   decision log, and list every finding with document, section, id, issue and proposed fix:
   a. Ids and counts: function ids (EIMS, AMS, LMS, SMS, ADM, UM, AUTH), API-, EVT-, INT-, XF-,
      ADR-, AP-, TB-, error codes, entities and tables are unique, follow the anchor id rules, and
      the counts in the Part02 anchor §2 and §4 and the Part03 anchor §3 match the module documents
      (including the 77 functions of the anchor and the 19 SUP functions).
   b. Cross-references: every id cited in one document exists where it is cited from; no dangling
      or superseded reference. Known to check: Part01 §12 (SMS row) and §17 (outbox cleanup) against
      Part03 anchor §2.2, §3.2, §7 (OI-P03-01); INT-10 caller row in Part01; API-EIMS-26 purpose
      wording; Part02 anchor §7.1 API list against the module API inventories (API-UM-01 to 07,
      API-AUTH-01 to 06); event names and versions between publisher and subscriber documents.
   c. Coverage: Part02 anchor §9 coverage rows and the flow step tables still marked "(planned)"
      for AMS, LMS, SMS and SUP – fill them from the approved module documents; each BRD
      requirement (FR, BR, VR, NFR, RPT, JOB, INT) is covered by at least one function, API or
      rule; each of the 30 journeys and 17 screens by at least one function.
   d. Decisions: every design rule traces to an approved decision (D-108 to D-194); later decisions
      that amend earlier ones are reflected everywhere; no document contradicts a decision or an ADR.
   e. Terms and status lists: role names, status codes, message ids, error codes (GW-, VAL, BUS,
      SYS families), glossary terms and design status values are used the same way everywhere;
      technology-neutral wording (named products only where Part01 names them by role).
   f. Versions and references: §1.1 revision rows and reference versions (anchor revisions, decision
      range) are current in every document; the status of an open item is the same wherever it
      appears; D-130 trust-boundary text (TB-4 widened for SUP) is the same in Part01, Part02
      anchor and the SUP document.
   g. Security and data: every function's threat review names only boundaries TB-1 to TB-5; data
      classification, retention and backup values agree between Part01 §16 and §17, the Part03
      anchor and the module data models; the audit volume roll-up (about 40,000 a month, D-194)
      is the same in Part01 §17, Part03 anchor §7 and the SMS and SUP data models.
   h. Customer-facing rules: no AI tool, agent or assistant named anywhere (PR-03); author line
      correct; no look-alike or unexplained abbreviations; every diagram has its text-version table.
   i. Open items inventory: collect every open item in all 14 documents with its status, owner and
      target. Known list at the start (verify, do not trust): OI-P01a-01, 02, 04, 05, 07, 09 to 17
      (open, pointing to docs/04-standards); OI-P02-02; OI-P02M1-01 (restore procedure), 02, 03;
      OI-P02M2-01 to 03; OI-P02M3-01; OI-P02M4-01; OI-P02M5-01 and 02; OI-P03-01 to 03;
      OI-P03M1-01 (email length); the Part03 M2/M3/M4/M5 reference rows. Classify each as: close in
      this check (editorial), route to a standard (docs/04-standards), carry to build start, or
      business or product-owner question (Part B).
   Review documents live in docs/03-hld/reviews/ (create the folder if needed).
   Classify each finding: Editorial (wording, stale reference, count, "(planned)" row) – fix
   directly; Content (a design rule or an interface changes) – propose the change, apply after my
   "yes"; Question for the business or the product owner – record as an open item in the document
   concerned and carry it to Part B.
   Write the result to docs/03-hld/reviews/PMS-HLD-Consistency-Report.md (customer-facing, PR-03):
   document control, scope and method, summary counts by class and document, findings table
   (id CC-01…, document, section, item, issue, class, fix / status), the open-items inventory with
   its classification, and the open items raised. Present the findings to me in groups of at most
   10 before fixing. Any change to an HLD document gets a new revision row in that document and is
   named in the decision.

3. Part B – open-items note. Cover the open items that need an answer from the HR Manager or the
   product owner before the Stage 3 gate: the message wordings missing in the BRD and UX
   (OI-P02M2-01, OI-P02M3-01, OI-P02M4-01, OI-P02M5-01), OI-P02M1-02 (inactive employees read only
   in the admin form), OI-P02M1-03 (manager with only inactive reports), OI-P02M2-02 (reopen for an
   inactive owner), OI-P02M2-03 (dashboard window), OI-P03M1-01 (email length), OI-P03-02 (attendance
   times on salary screens), and any new item from Part A. Technical items stay with the Enterprise
   Architect or the dev lead and are only listed in the report. For each business item: the
   question in plain business language, why it matters (documents and functions it affects), 2–3
   options with their effect on users, my recommended option first, and the decision needed by when
   (before 11 Dec 2026). Write it to docs/03-hld/reviews/PMS-HLD-Open-Items-Note.md (customer-facing,
   PR-03; addressed to the HR Manager and the product owner, from Rajesh Verma (Enterprise
   Architect)); keep it to about two to three pages. Before writing, ask me for my recommendation on
   each item using the question tool (max 4 per round, your recommended answer first).
   Do not close any open item that needs the business – the HR Manager decides; the note only
   prepares the decision.

4. Working rules:
   - Never invent requirements or design; record gaps as open items.
   - Ask me questions a few at a time (max 4 per round), each with your recommended answer
     first, using the question tool. If I ask what an option means, explain, then re-ask.
   - After Part A and after Part B propose one decision-log entry each (D-195 onward) and write it
     only after my "yes". Do not move from Part A to Part B without my go-ahead.
   - Check every Mermaid diagram you touch with the parse check (~/mmd/check.mjs, or rebuild it
     if the helper is missing) and keep a text-version table under each diagram.
   - PR-04: take a usage reading at session start and at every outcome commit (in the Claude app:
     "show me where this session's tokens went"); append one row per outcome (stage 3, outcomes
     "HLD consistency check" and "HLD open-items note") with the difference to
     memory/usage/token-log.csv and the reading itself, with its group split, to
     memory/usage/session-readings.csv; quote any text that contains commas; never invent figures.
   - Commit locally after each approved part with a clear message; I do the git push.
   - Work on my files on my computer (device shell), not by copying them to the cloud. Keep scratch
     files in $HOME, never in /tmp.
   - Never delete any file without first listing exactly which files and asking my consent. If git
     leaves .lock or tmp_obj files it cannot remove, tell me and ask before touching them.
   - Keep messages concise: what was checked or drafted, points to check, proposed decision.

5. At the end: update the open-item sections of the documents changed, add a session handoff note
   in memory/sessions/<date>.md, add the outcome to docs/00-prompt/README.md and to this prompt
   file's header, and stop until I say go. Remind me to refresh the SDLC dashboard
   (smd/prompt/execute-prompt-file-smd-update-prompt.md) and list what remains for the Stage 3 gate
   (the 12 standards in docs/04-standards, the Part01 mind maps of D-146, business answers from
   Part B, stakeholder review with named reviewers, sign-off on 11 Dec 2026).

Start by loading the context, then show me the Part A findings (first group).
```
