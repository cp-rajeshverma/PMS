# SMD — SDLC Monitoring & Dashboard · UPDATE Prompt (recurring)

> **Location:** `D:\POC\PMS\smd\prompt\smd-update-prompt.md` · **Output:** `D:\POC\PMS\smd\web\PMS_SMD_Dashboard.html`
>
> **How to use:** Run this in an agent session with access to `D:\POC\PMS` whenever you want a fresh dashboard: end of day, after a stage gate, before a steering meeting, or after a BMAD agent session. It refreshes the **data only**. The renderer (`smd-template.html`) is not changed unless you explicitly ask.
>
> **v1.1 (13 Dec 2026):** also reads the quality rubrics (`smd/rubrics/`) and the internal quality review records (`memory/quality/`) and shows Quality Review Scores and Gap Scores. To add the v1.1 screens to the existing dashboard, run once with `--quality-upgrade` (§8).

---

**PROMPT START**

You are maintaining **SMD (SDLC Monitoring & Dashboard)** for the PMS project. SMD lives in `D:\POC\PMS\smd\` and is described in `smd/README.md`. Refresh the dashboard data from the current state of the repository.

## Inputs to read first
1. `smd/smd-config.yaml` (stages, path mapping, people)
2. `smd/CONVENTIONS.md` (front-matter, review, decision and CR file formats)
3. `smd/smd-data.json` (the previous data, i.e. the baseline for this refresh)
4. The latest file in `smd/snapshots/`
5. *(v1.1)* `smd/rubrics/README.md` and every `smd/rubrics/*.yaml` (scale, formulas, bands, rules, weights)
6. *(v1.1)* `smd/prompt/smd-generate-prompt.md` §6b and §7 (quality scoring rules and data schema)

## Steps
1. **Detect changes.** If the repo is a git repo, list the commits since `meta.repo_commit` (author, date, files touched). Otherwise compare file modification times against `meta.generated_at`. Also look for new or changed files in the mapped artifact, review, decision, CR, story, agent-memory and session-log folders, and *(v1.1)* in `memory/quality/` and `smd/rubrics/`.
2. **Re-derive the data.**
   - Update artifacts, stages, steps, stories (coding steps), reviews, findings, coverage, decisions, CRs and risks, using the **source precedence** in the generate prompt (declared > config > git > inferred).
   - *(v1.1)* **Quality scores** (generate prompt §6b): reload the rubrics; for every record in `memory/quality/`, recompute the score from its rule scores (for gaps, recompute C and O from its coverage table and P from the findings of that pair that are **open now**); apply knockouts and bands; set `stale` where a reviewed document's version or revision has moved on; rebuild `history`; recompute each stage's `quality` block and the quality criteria of each gate. Never create, change or delete a score yourself, never copy `reviewer_tool`, and never link a record file.
   - Refresh the `repo_files` index: add, rename or remove entries, update dates and authors, and relink to stories and artifacts. Keep `path` repo-relative so links from `smd/web/` (`../../<path>`) open the real file. Never index secrets files.
   - **Agent memory and session logs:** add one summarized `activity` entry per new session. Never copy raw log text, secrets, credentials, personal data or payroll figures.
   - Recompute stage `percent`, gate criteria `met`, pipeline `current_stage`, and app `health`. Health is **R** if any Critical finding is open or the current stage is more than 10 days past its planned end. It is **A** if any High finding is open or any item is overdue, or *(v1.1)* the quality band of the current stage, or the gap band of the next gate's pair, is Fail. Otherwise it is **G**. Always give a reason. A Fail score on a stage signed off before v1.1 (`quality.signed_off_before_v1_1`) does not change health; report it under warnings and in **Report back**.
3. **Record the diff.** Fill `changes_since_last` with every status change, new artifact, version bump, new or closed finding, gate decision, stage transition, and *(v1.1)* every new or changed score (old → new, band change), newly stale score and newly confirmed score.
4. **Guardrails.**
   - Never move a stage backwards, or mark a gate Passed, **only on inference**. A change like that needs declared evidence (a review or decision file, or front-matter). If the evidence conflicts, keep the previous value and add a `data_quality.warnings` entry.
   - Never delete history. Removed artifacts become `status: "Superseded"` with a warning.
   - *(v1.1)* A quality or gap score never satisfies a gate criterion unless `confirmed_by` is set in its record, and never changes the decision of a gate signed off before v1.1.
   - *(v1.1)* If a stored score differs from the recomputed one by more than 0.1, a rubric's weights do not sum to 100, a record omits rubric rules, or a rule has no evidence: use the recomputed value and add a warning naming the record.
   - *(v1.1)* If a record names a rubric version that no longer exists, keep the score, mark it "rubric v‹x› retired", and do not trend it against newer versions.
   - *(v1.1)* PR-03: dashboard wording is "Quality Review Score", "Gap Score", "unconfirmed", "stale" – never "AI" or a tool, model or agent name.
   - Do not edit project artifacts, code or logs, quality records or rubrics. SMD only writes inside `smd/`, and never inside `smd/prompt/` or `smd/rubrics/`. Ignore `smd/prompt/SDLC-Pipe_Master_Prompt.md`, which is for the phase-2 dynamic app.
   - If a new repo folder isn't covered by the mapping, don't guess silently. List it under warnings and propose a mapping line.
4a. **Token utilization (internal sections, PR-04, D-96).**
   - Source: `memory/usage/token-log.csv` (format in `memory/usage/README.md`): one row per **stage + outcome/artifact** checkpoint, so a session with several outcomes has several rows. Read it; never write to it from SMD and never invent, estimate or back-fill figures (rows marked `not-recorded` stay "not recorded").
   - Check the log against the repo: every outcome completed since the last refresh (new or bumped artifact, approved section, stage transition, quality review run, SMD refresh) should have at least one row. List missing ones under **Report back** as "token rows missing" (stage › outcome › closing commit) so they can be added; do not add them yourself.
   - Flag rows whose `stage` is not 0–8 or `X`, whose `outcome` matches no artifact code or known outcome name, or whose `total` differs from the sum of its columns.
   - `node smd/build.mjs` aggregates the log into the single dashboard `smd/web/PMS_SMD_Dashboard.html`: an Overview card "Token utilization – stage › outcome (internal view)" under "Timeline (actual)" with Stage › outcome/artifact rows (module, tokens, effective tokens = input×1 + cache write×2 + cache read×0.1 + output×5, requests, source), followed by "Token readings – whole session (internal view)" from `memory/usage/session-readings.csv` (each session's cumulative readings, tokens by type, effective tokens, group split). Both sections sit between the `TK-START` / `TK-END` markers and are removed manually before the dashboard is shared with the customer. Check that every reading behind a measured token-log row is also in `session-readings.csv`; list missing ones under **Report back**.
   - Decisions, commits or activity whose text mentions tokens (e.g. D-89) are shown with `neutral_generic` from `smd-config.yaml` (`neutral_patterns`).
   - Never put token figures in `smd-data.json`, snapshots, `CHANGELOG.md` or any customer-facing text (PR-03).
5. **Write the outputs.**
   - `smd/smd-data.json` (update `meta.generated_at`, `meta.repo_commit`, `meta.previous_snapshot`, and the trend series)
   - `smd/snapshots/YYYY-MM-DD_HHmm.json`
   - Run `node smd/build.mjs` to regenerate `smd/web/PMS_SMD_Dashboard.html` (one dashboard; token sections internal, D-96)
   - Prepend an entry to `smd/CHANGELOG.md`
6. **Verify.**
   - The build passes schema validation.
   - Every `path` exists. `build.mjs` reports 0 broken file links; list any that remain.
   - The HTML opens with no console errors (headless check, if available), including *(v1.1)* `#/quality` and one `#/score/…` route.
   - *(v1.1)* Every score recomputes cleanly; `build.mjs` reports recomputed / mismatched counts.
   - The file is under 2 MB.
   - The dashboard shows both token cards with the same totals as the logs; outside the two internal cards no text names tokens (neutral_patterns).
7. **Report back** in under 15 lines:
   - current stage and health (with reason),
   - the key changes since the last update,
   - newly opened or closed findings,
   - *(v1.1)* quality: stage scores and bands, gate-pair gap scores, stale or unconfirmed scores, and sets or pairs with a rubric but no review yet,
   - items due in the next 7 days,
   - data-quality warnings,
   - suggested mapping or convention fixes,
   - token utilization: total and effective tokens this refresh period per stage › outcome, the latest whole-session reading, plus any "token rows missing" (internal; remove the token sections before sharing the dashboard with the customer).

## 8. One-time `--quality-upgrade` (v1.0 → v1.1)

Run once, only when I pass `--quality-upgrade`:
1. Add the `quality` block from generate prompt §5 to `smd-config.yaml`, keeping every existing value.
2. Copy `smd/prompt/smd-conventions.md` to `smd/CONVENTIONS.md`.
3. Extend `smd-data.json` to the v1.1 schema (generate prompt §7): add `quality_rubrics`, `quality_scores`, `stages[].quality`, the new `coverage` fields and the new `type` / `kind` values, and set `meta.smd_version` to `"1.1"`. Existing data is kept as it is.
4. Extend `smd-template.html` with the v1.1 screens and badges only (generate prompt §8: Overview quality badges and gap connectors, two KPI tiles, Stage Quality panel, Artifact score line, `#/quality`, `#/score/{id}`, About additions). Leave the token sections between `TK-START` / `TK-END` and every other screen unchanged.
5. Extend `build.mjs` with the score re-check (generate prompt §3, step 5).
6. Create `memory/quality/` with a short `README.md` (internal records, format in CONVENTIONS §3a) if it does not exist.
7. Then run the normal refresh (steps 1–7). With no records yet, every stage shows "Not reviewed", which is correct.

Optional, only if I ask in this run: `--quality-upgrade` (§8), `--with-template` (also apply the UI changes I describe to `smd-template.html`), `--attach` (send me the generated HTML as an attachment), or `--commit` (create a git commit `chore(smd): refresh dashboard YYYY-MM-DD`).

**PROMPT END**
