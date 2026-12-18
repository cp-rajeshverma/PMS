# SMD Conventions — cheat-sheet for the team and BMAD agents

These conventions are what make SMD accurate. Anything that doesn't follow them is still picked up, but it shows as **inferred** in the dashboard. The source copy lives in `D:\POC\PMS\smd\prompt\`. The generate prompt copies it to `D:\POC\PMS\smd\CONVENTIONS.md`.

## 1. Artifact front-matter (Markdown artifacts)

Add this at the top of every key artifact (BRD, HLD, Brief, PRD, UX Spec, Architecture, test strategy, release notes…):

```yaml
---
smd:
  code: PMS-BRD-001            # <APP>-<TYPE>-<NNN>; delta artifacts in CRs: PMS-CR-2027-03-BRD
  type: BRD                    # Template|Vision|Mockup|BRD|HLD|Brief|PRD|UXSpec|Architecture|Epic|Story|TestPlan|TestReport|ReleaseNote|Runbook|Other
  stage: 2                     # stage number from smd-config.yaml
  step: null                   # e.g. PRD, Architecture (BMAD steps)
  module: ALL                  # ALL|EIMS|AMS|LMS|SMS
  author: Rajesh Verma
  reviewers: [ ]
  version: 0.6
  status: Draft                # Planned|Draft|In Review|Rework|Approved|Superseded
  planned: 2026-12-05
  completed: null              # set when Approved
  depends_on: [PMS-MOCKUP-001, PMS-TEMPLATE-BRD]
  origin: sia                  # optional (v1.3): set only on documents written by an SIA run
  run: RUN-001                 # optional (v1.3): the SIA run that wrote it (with origin: sia)
---
```

`Vision` (Vision & Objective, v1.3) is a **Stage 0 addendum**: it is listed on the Stage 0 page but never changes Stage 0's status, percent or gate. A document with `origin: sia` is a sandbox draft (under `sia/runs/`) and is **never counted as an official artifact**; SMD shows it only in the SIA lane.

For non-Markdown files (Word, PDF, Figma exports, images), add a **sidecar file** with the same name plus `.smd.yaml` next to it, e.g. `PMS_Mockups_v1.pdf.smd.yaml`, containing the same keys.

## 2. Requirement IDs (for coverage and gap analysis)

Use stable IDs in headings or tables so coverage can be computed:

| Artifact | ID pattern | Example |
|---|---|---|
| Mockup screen | `UI-<MOD>-NNN` | UI-LMS-004 |
| BRD requirement | `BR-<MOD>-NNN` | BR-AMS-012 |
| HLD component / NFR | `HLD-<AREA>-NN`, `NFR-NN` | HLD-API-03, NFR-07 |
| PRD functional req. | `FR-<MOD>-NNN` | FR-LMS-004 |
| Story | `STORY-<MOD>-NN` (or BMAD `epic.story`, e.g. 2.3) | STORY-SMS-21 |
| Test case | `TC-<MOD>-NNN` | TC-EIMS-033 |

Reference an upstream ID where it is implemented, e.g. "FR-LMS-004 (← BR-LMS-002, UI-LMS-004)". Use the same pattern in story files.

## 3. Review and gap files — `reviews/`

One file per review: `reviews/RV-NNN_<short-name>.md`

```yaml
---
smd-review:
  id: RV-003
  type: gap                     # peer|stage-exit|gap
  artifacts: [PMS-MOCKUP-001, PMS-BRD-001]
  reviewers: [<name>, <agent: QA>]
  date: 2026-11-20
  verdict: Rework               # Approved|Approved-with-comments|Rework
  findings:
    - id: F-011
      source: PMS-MOCKUP-001
      target: PMS-BRD-001
      category: Missing         # Missing|Inconsistent|Ambiguous|Out-of-scope|NFR-gap
      severity: High            # Critical|High|Medium|Low
      summary: Leave cancellation screen (UI-LMS-007) has no BRD requirement
      owner: <BA name>
      due: 2026-11-27
      status: Open              # Open|In-progress|Resolved|Accepted-risk|Deferred-to-CR
---
Free-text review notes below…
```

## 3a. Quality review records (internal) — `memory/quality/`

Quality Review Scores (one document set) and Gap Scores (two consecutive document sets) are scored against the rule catalogues in `smd/rubrics/` (scale, formulas and bands in `smd/rubrics/README.md`). They are produced with `smd/prompt/smd-quality-review-prompt.md`, by a session that did **not** author or edit the documents under review.

Review records are **internal** (PR-03): they live in `memory/quality/`, are never linked from the dashboard, and are the only place where the reviewing tool or model is recorded. The dashboard shows the score, band, rule table, evidence, coverage and findings, plus the name of the person who confirmed the score.

IDs: `QR-NNN`. File: `memory/quality/QR-NNN_<rubric>-<yyyy-mm-dd>.md`. ID patterns for coverage come from `smd/smd-config.yaml → id_patterns`.

**Quality Review Score** (`type: quality-review`):

```yaml
---
smd-quality:
  id: QR-003
  type: quality-review
  rubric: RUB-BRD@1.0
  stage: 2
  documents:                               # pin each reviewed document's version / revision
    - { code: PMS-BRD, version: "1.0", revision: "0.9", path: docs/02-brd/PMS-BRD.md }
    - { code: PMS-BRD-M3-LMS, version: "1.0", revision: "0.7", path: docs/02-brd/PMS-BRD-M3-LMS.md }
  reviewer_tool: <tool / model>            # internal only; never copied to smd-data.json
  runs: [78.0, 76.5]                       # one value, or two for a gate-grade run
  variance: low                            # low|high (gate-grade runs only)
  date: 2026-12-14
  score: 76.5                              # lower run for gate-grade runs; SMD recomputes it
  band: Pass                               # Pass|Conditional|Fail
  knockouts: []
  by_module: { EIMS: 80.0, AMS: 77.5, LMS: 72.5, SMS: 75.0, SUP: 78.0 }
  confirmed_by: null                       # set by a person: "Rajesh Verma, 2026-12-15"
  previous: { id: null, score: null }
  rules:
    - { id: BRD-R01, score: 4, weight: 10, evidence: "All six documents, §7 and §8 tables; FR-EIMS-001 … FR-SUP-0xx unique", rationale: "No duplicates found", confidence: High }
    - { id: BRD-R04, score: 2, weight: 20, evidence: "PMS-BRD-M3-LMS §8", rationale: "Overlap with an existing request not stated", confidence: High }
  findings: [ … same schema as §3; ids QF-NNN … ]
---
Body: rule-by-rule table and the arithmetic of the score.
```

**Gap Score** (`type: quality-gap`) adds the pair, the coverage table and the component scores:

```yaml
---
smd-quality:
  id: QR-005
  type: quality-gap
  rubric: GAP-BRD-HLD@1.0
  pair: BRD→HLD
  stage: 3
  gate: 3
  documents: [ … both sets, pinned as above … ]
  reviewer_tool: <tool / model>
  runs: [86.2, 88.1]
  variance: low
  date: 2026-12-14
  components: { coverage: 100.0, orphans: 98.0, consistency: 60.0, findings: 90.0 }
  score: 86.2                              # 0.40×100 + 0.15×98 + 0.30×60 + 0.15×90 (lower run)
  band: Pass
  knockouts: []
  by_module: { EIMS: 88.0, AMS: 86.5, LMS: 84.0, SMS: 85.5, SUP: 87.0 }
  coverage:
    - { source: FR-LMS-004, targets: [LMS0020, API-LMS-03], status: covered, trace: declared }
    - { source: NFR-05, targets: [], status: partial, trace: inferred, note: "Approach stated, no target" }
  orphans: []
  rules: [ … consistency rules, same shape as above … ]
  findings: [ … ]
  confirmed_by: null
---
```

Rules:
- One file per review run. Never edit a scored record afterwards, except `confirmed_by` and the `status`, `owner` and `due` of its findings. A re-review is a new `QR-NNN` that names the old one in `previous`.
- A rule without `evidence` is excluded from the score and flagged by SMD.
- A score is **unconfirmed** until a person sets `confirmed_by`. When a reviewed document moves to a newer version or revision, SMD marks the score **stale**.
- Wording in records follows PR-03 wherever it can reach the dashboard (rationale, evidence, findings): describe the documents, never the tools.

## 4. Decision log — `decisions/`

`decisions/ADR-NNN_<short-name>.md` with:

```yaml
---
smd-decision: { id: ADR-004, title: SQLite for POC persistence, date: 2026-11-18, author: <name>, stage: 3, status: Accepted }
---
```

## 5. Gate sign-off

When a stage gate is passed, record it as a `stage-exit` review with `verdict: Approved`, and add `gate: <stage number>` under `smd-review`. SMD marks a gate Passed **only** when it finds this evidence.

Each gate of Stages 0–3 also lists two quality criteria, evaluated from §3a records:
- the stage's Quality Review Score is **Pass** (or Conditional, with the conditions recorded in the stage-exit review), with no knockouts and `confirmed_by` set, and
- the gap score of the gate's pair (Stage 2: UX→BRD; Stage 3: BRD→HLD) is **Pass**, with no open Critical findings.

Quality scores never pass a gate on their own; the human stage-exit record is still required. For stages already signed off before 13 Dec 2026 (Stages 0–3, e.g. D-216), the scores are shown as information and do not reopen the gates.

## 6. Stories and coding steps (Build)

In each BMAD story file, keep a status block that SMD can read:

```yaml
smd-story: { id: STORY-LMS-03, epic: EPIC-LMS-1, module: LMS,
  steps: { drafted: 2027-01-05, approved: 2027-01-06, branch: feature/lms-03, implemented: null,
           unit_tests: null, dod: null, code_review: null, qa_review: null, merged_ci: null, done: null } }
```

Also reference the story ID in branch names and commit messages, e.g. `feat(LMS-03): apply leave API`.

## 7. Change Requests (after go-live) — `crs/`

- `crs/CR-YYYY-NNN_<short-name>.md`, containing an `smd-cr:` block with `id, title, requester, modules, type, priority, status, pipeline`.
- A CR bundle is a pipeline file, `crs/pipelines/PMS-CR-YYYY-NN.yaml`, which lists its CRs and the date of each stage.

## 8. Agent memory and session logs

No format is required. SMD summarizes them into the activity feed and never embeds them. SIA writes its events (`sia/events.log`) in the same line format, with `Agent: SIA-…` (v1.3). Agents writing session logs should start each one with a line in this form:

`Session: <date> · Agent: <BMAD role> · Stage: <n> · Story/Artifact: <id> · Outcome: <one line>`

That line becomes the activity entry as-is.

## 9. Token usage log (internal, PR-04)

Log token consumption per **stage + outcome/artifact** in `memory/usage/token-log.csv` — not only at session close:

1. Take a cumulative usage reading when the session starts.
2. Each time an outcome/artifact is completed (usually at its commit), take a new reading and append one row with the difference since the previous reading. One session with three outcomes = three rows.
3. Columns: `date, stage (0–8 or X), outcome (artifact code or module-wise outcome name), module, activity, requests, input, cache_write, cache_read, output, total, source (measured|estimated|not-recorded), ref (commit / decision), note`.
4. Never invent figures. Every reading is also appended, as taken, to `memory/usage/session-readings.csv` (`date, session, checkpoint, requests, input, cache_write, cache_read, output, total, instructions_pct, files_pct, documents_pct, conversation_pct, other_pct, source, ref, note`).
5. Token data is internal: the single SMD dashboard shows it in two sections marked "(internal view)" – remove both manually before the dashboard is shared with the customer (D-96); never in customer-facing documents.
6. Each quality review run logs one row with `activity: Quality review` and `outcome: QR-NNN`.

Readings: Claude app / Cowork – ask for the session's usage explanation; Claude Code – `/cost`; API – Admin usage report.

## 10. Rubrics — `smd/rubrics/`

Rubrics are rule catalogues in YAML: `RUB-<SET>.yaml` for one document set, `GAP-<SRC>-<TGT>.yaml` for a pair. Each rule has an `id`, `criterion`, `weight` (weights sum to 100 per rubric), optional `critical: true` (knockout) and `anchors` for scores 0, 2 and 4. A change to a rule, weight or threshold bumps the rubric `version` and adds a line to the change log in `smd/rubrics/README.md`. Scores made under different rubric versions are marked and not trended as like-for-like.

## 11. SIA runs (v1.3) — `sia/runs/RUN-nnn/run.yaml`

SIA (the producer) writes draft documents into its own sandbox, `sia/runs/RUN-nnn/`, laid out like `docs/`. Each save is a new revision file (`…-r0.2.md`); nothing in `docs/` or `templates/` is changed. SMD (the observer) reads `run.yaml` and shows it in the **SIA lane** only; sandbox documents never count in official status, coverage, findings, gap or quality scores.

`run.yaml` (written by SIA, read by SMD):

```yaml
run: RUN-001
app: PMS
status: Active                 # Active | Closed
started: 2026-12-16
documents:
  - code: PMS-BRD-M3-LMS
    type: BRD
    path: sia/runs/RUN-001/docs/02-brd/PMS-BRD-M3-LMS-r0.2.md
    master_path: docs/02-brd/PMS-BRD-M3-LMS.md     # read-only comparison target, may be null
    chunks:
      - { id: A, sections: "§1–§6", reviewers: [Product owner, Business analyst], status: Validated, rev: 1,
          reviewed_by: Rajesh Verma, on_behalf_of: Product owner, date: 2026-12-16, sources: [NT-0008, UJ-LMS-01] }
      - { id: C, sections: "§8–§9", status: Needs-regeneration, rev: 1, stale_reason: "NT-0007 changed" }
coverage: { total: 6, covered: 6, orphans: 0 }
```

- Chunk status: `Not started | Draft | In-review | Validated | Rework | Needs-regeneration` (`Not started` is a planned chunk with no draft yet). Chunks may also carry `uses`, `links` and `coverage` keys, which SIA uses itself and SMD ignores. A **review chunk** is the unit of review defined by the document's prompt template; the document status rolls up from its chunks.
- `reviewed_by` + `on_behalf_of` record who validated a chunk and for which role (POC rule: one person may validate on behalf of each role).
- **Pack files** (`sia/packs/<APP>/02-nontech-pack-r0.N.yaml`, `02-tech-pack-r0.N.yaml`; the highest revision is current): SMD counts items by `status` (`Proposed | Confirmed | Changed | Rejected`) and never copies statements into `smd-data.json`. Only the `nontech-pack` and `tech-pack` files are packs; other files in `packs/<APP>/` (`01-vision-answers-…`, `01-vision-context-…`, `02-expectations-…`, `03-journeys-<mod>-…`; naming rule in `sia/README.md`) are SIA inputs and are never counted.
- **Events** (`sia/events.log`): one line per action in the §8 session-line format, with `Agent: SIA-…`; SMD shows them in Activity as `sia-session`.
- Wording on the dashboard (PR-03): "SIA run", "review chunk", "validated on behalf of", "needs regeneration" – never a tool, model or agent name.
