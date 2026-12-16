# SMD Quality Scoring v1.1 — Runbook (who does what)

Repo: `D:\POC\PMS`. Every Claude step uses an execute prompt from `smd/prompt/`: open a **new session**, paste the block, run. The execute prompts already carry the working rules (PR-01 to PR-04, device shell, local commits only, lock-file clean-up).

| # | Who | What | How |
|---|---|---|---|
| 1 | Rajesh / BA / Architect | Agree the rules | Open `smd/rubrics/*.yaml`; check `pass_threshold` (75 per set, 85 per pair), weights (each file sums to 100) and `critical` rules. Note changes in the change log at the bottom of `smd/rubrics/README.md`; keep `version: "1.0"` until the first review has run. Commit. |
| 2 | Claude | Upgrade the dashboard (once) | Paste `execute-prompt-file-smd-update-prompt.md` with `Options for this run: --quality-upgrade --commit.` Every stage then shows "Not reviewed". |
| 3 | Claude, one new session each | Run the reviews | Paste `execute-prompt-file-smd-quality-review-prompt.md`, changing only the `Command:` line, in this order: `review RUB-TEMPLATE`, `review RUB-UX`, `review RUB-BRD`, `review RUB-HLD`, `gap GAP-UX-BRD --gate`, `gap GAP-BRD-HLD --gate`. Each creates `memory/quality/QR-NNN_….md` and commits it. |
| 4 | Rajesh / BA / Architect | Confirm the scores | In each record: read the rule table and findings; set `confirmed_by: "Name, yyyy-mm-dd"` if accepted; set `owner`, `due`, `status` on each finding. If `variance: high`, sharpen the anchors of the listed rules (step 1, bump the rubric to 1.1) and re-run that review. Commit. |
| 5 | Claude | Refresh the dashboard | Paste `execute-prompt-file-smd-update-prompt.md` as usual (`--commit`). Check the stage badges, the Quality page and the BRD→HLD gap score. |
| 6 | Claude drafts, team agrees | Stage 4 rubrics | Before Agile Planning: `RUB-BRIEF`, `RUB-PRD`, `RUB-UXSPEC`, `RUB-ARCH`, `RUB-STORY`, `GAP-BRD-PRD`, `GAP-HLD-ARCH`, `GAP-PRD-STORIES`. |

## Delivery Metrics v1.2 (separate from quality scoring)

| # | Who | What | How |
|---|---|---|---|
| M1 | Rajesh / BA / Architect | Agree the catalogue | Review `smd/metrics/MET-CATALOG.yaml` and README §5 (PMS tailoring, Amber bands, cadence 14 days, `affects_health: false`); record the tailoring as an ADR; set `status: approved`. Commit. |
| M2 | Claude | Upgrade the dashboard (once) | Paste `execute-prompt-file-smd-update-prompt.md` with `Options for this run: --metrics-upgrade --commit.` `#/metrics` shows "Not measured yet". |
| M3 | Claude | Prepare the metrics folders (once) | Paste `execute-prompt-file-smd-metrics-prompt.md` with `Command: setup`. Checks `smd/metrics.mjs` and runs its tests (`node --test smd/metrics.test.mjs`); creates `memory/metrics/` with header-only `plan.csv` and `baseline.csv`; asks you for the BRD sign-off commit. |
| M4 | PM / BA | Fill inputs | `baseline.csv` (BRD sign-off commit and folder) and `plan.csv` (planned hours per stage, step and milestone) now; later-stage files when the dashboard lists them as newly applicable. |
| M5 | Claude | Refresh metrics (when due) | Paste the metrics execute prompt with the `Metrics: refresh …` line from the dashboard's **Report back**. Creates `memory/metrics/MR-NNN_….md`. |
| M6 | Rajesh / PM | Confirm the record | Set `confirmed_by`; set `owner`, `due`, `status` on each action. Commit, then run the dashboard refresh. |

Notes
- Stages 0–3 were signed off before v1.1 (D-216). Their scores are shown as information and never reopen a gate.
- Review records in `memory/quality/` are internal (PR-03): the dashboard shows scores, rules, evidence and the confirming person, never the reviewing tool.
- Requirement IDs already in use (SCR, UJ, FR, BR, VR, NFR, function ids, API, JOB) are enough for gap coverage; no extra ID work is needed.
