# SMD Delivery Metrics v1.0 — README

> **Location:** `D:\POC\PMS\smd\metrics\` · **Catalogue:** `MET-CATALOG.yaml` · **Records:** `memory/metrics/MR-NNN_<yyyy-mm-dd>.md` · **Inputs:** `memory/metrics/inputs/*.csv` · **Calculator:** `smd/metrics.mjs`
>
> Metrics are refreshed **on their own** with `execute-prompt-file-smd-metrics-prompt.md`, never as part of the dashboard refresh. The dashboard refresh only **reads** the latest record and tells you when a metrics refresh or a re-review is due (§7).

## 1. How it fits with quality scoring

| | Quality Review / Gap Score (v1.1) | Delivery Metrics (v1.2) |
|---|---|---|
| Measures | Documents against a rubric | Delivery performance over a reporting period |
| Governed input | `smd/rubrics/*.yaml` | `smd/metrics/MET-CATALOG.yaml` |
| Who computes | Reviewer session (judgement) | `smd/metrics.mjs` (arithmetic); session writes root cause and actions only |
| Record | `memory/quality/QR-NNN` | `memory/metrics/MR-NNN` |
| Dashboard | `#/quality`, `#/score/{id}` | `#/metrics`, `#/metric/{id}` |
| Gates | Count only when `confirmed_by` is set | Information only in v1 (`affects_health: false`) |

Metrics that the quality records already measure are **reused, not re-measured** (`reuse: true` in the catalogue):

| Metric | Taken from |
|---|---|
| MET-2-01 Requirements Traceability Coverage | Gap Score component C of GAP-UX-BRD, GAP-BRD-HLD (later GAP-PRD-STORIES); actual = lowest pair |
| MET-2-02 Design Review Blocker & Major Count | Open Critical / High findings of RUB-HLD, GAP-BRD-HLD and HLD review records |
| MET-2-03 Backlog Refinement Readiness | Story front-matter `dor: true`; RUB-STORY once it exists |
| MET-X-03 / MET-1-01 Scope Creep, RSI | One requirement-ID diff (sign-off version vs current), two views |

A reused value carries the QR record ID it came from. If that QR record is stale, the metric is shown as **stale** as well.

## 2. Status values

| Status | Meaning | Shown as |
|---|---|---|
| Green / Amber / Red | Computed against `green` / `amber` in the catalogue; anything else is Red | 🟢 / 🟡 / 🔴 |
| `no-data` | Metric applies, but its source is missing, empty or has no rows in the period | grey "No data" (never Red) |
| `not-applicable` | `pms_applicability: not-applicable`, or the pipeline has not reached `applicable_from_stage` / the stage map | hatched "N/A" |
| `target-not-set` | `target: null` (e.g. MET-5-04) | grey "Target to agree" |
| `stale` | A reused QR record is stale, or an input changed after the record date | value greyed, "stale – refresh" |

**Direction:** `higher` = bigger is better; `lower` = smaller is better; `abs-lower` = compare the absolute value. `count-pair` / `count-triple` metrics use the named fields in their condition (`critical`, `high`, `blocker`, `major`, `sev1`, `sev2`).

**Trend:** ↑ better, → within ±2 % (or same count), ↓ worse, versus the previous record's value for the same metric.

## 3. Overall metrics RAG

Per record, over metrics with a Green/Amber/Red status only:
- **Red** – any `mandatory` metric is Red.
- **Amber** – any `mandatory` metric is Amber, or two or more `good-to-have` metrics are Red.
- **Green** – otherwise.

`no-data` on a mandatory metric does not change the RAG, but it is listed at the top of the record and on the dashboard as "Mandatory metrics without data". `optional` metrics are shown but never count.

## 4. Inputs (`memory/metrics/inputs/`)

CSV, UTF-8, header row, ISO dates (`yyyy-mm-dd`), one row per event. `module` is EIMS / AMS / LMS / SMS / SUP / All. Files are added when the stage that needs them starts; a missing file is fine (`no-data`). **No payroll figures, salaries, personal data or secrets** in any input.

| File | Columns | Kept by | Needed from |
|---|---|---|---|
| `plan.csv` | `item_id, kind (stage/step/milestone/story), stage, module, planned_start, planned_end, weight, actual_end` | PM | now |
| `effort.csv` | `date, stage, item_id, person_role, hours` | Team (optional) | now, if CPI is wanted |
| `resources.csv` | `role, planned_date, onboarded_date` | PM | N/A for PMS |
| `sprints.csv` | `sprint, start, end, committed_points, completed_points, initial_estimate, refined_estimate` | SM | Stage 4 |
| `ci-runs.csv` | `run_id, date, branch, result (pass/fail), coverage_pct, module` | CI export | Stage 5 |
| `scans.csv` | `scan_id, date, tool_kind (sast/sca/quality-gate), critical, high, high_waived, gate_result` | CI export | Stage 5 |
| `pull-requests.csv` | `pr, opened_at, merged_at, first_commit_at` | Git export | Stage 5 |
| `test-runs.csv` | `cycle (SIT/UAT/REG), date, module, planned, executed, passed, automated` | QA | Stage 6 |
| `defects.csv` | `defect_id, raised, phase_found (dev/SIT/UAT/prod), severity, module, status, closed, reopened_count` | QA | Stage 6 |
| `nfr-results.csv` | `nfr_id, date, target, measured, result (pass/fail), critical (y/n)` | QA / Architect | Stage 6 |
| `releases.csv` | `release, date, env, checklist_required, checklist_done, rolled_back (y/n), hotfix (y/n)` | DevOps | Stage 7 |
| `migration-recon.csv` | `entity, source_count, target_count, checksum_match (y/n)` | DevOps | Stage 7, if migrating |
| `incidents.csv` | `incident_id, severity, start, restored, module` | Support | Stage 8 |
| `uptime.csv` | `date, minutes_total, unplanned_downtime_min` | Support | Stage 8 |

Sources that already exist are read directly: `smd/smd-data.json` (stages, milestones, risks, findings), `memory/quality/` (QR records), and the repo (requirement IDs by document version, story files, OpenAPI files).

## 5. PMS tailoring (proposed — confirm in an ADR)

The template is generic. For PMS (a lightweight POC) the catalogue proposes:

| Metric | Template | PMS | Reason |
|---|---|---|---|
| MET-X-01 SPI | mandatory | mandatory, **effort-based** | No money tracked; EV/PV use plan weights |
| MET-X-02 CPI | mandatory | **optional** | No cost tracking; only if `effort.csv` is kept |
| MET-X-05 Milestone Hit Rate | good-to-have | **mandatory** | Stage and gate dates are the main schedule signal |
| MET-1-04 Resource Ramp-Up | good-to-have | **not-applicable** | Small fixed team |
| MET-5-02 Cutover & Migration | mandatory | **optional** | Only if existing data is loaded at go-live |
| MET-5-04 Lead Time | target open | **target to agree** (proposal ≤ 5 days) | Template gives no value |
| "Unit Test Coverage & Build Pass Rate", "Test Execution & Pass Rate" | one row each | **split into a / b** | One number per metric |

All **Amber bands** are proposals (the template gives targets only). Review them with the targets before the catalogue leaves `status: draft`.

## 6. Health and gates

- v1 (`affects_health: false`): metrics never change app health or gate status. They are shown on `#/metrics`, in two Overview tiles, and on each Stage page.
- Possible v2 (team decision, ADR): a Red **mandatory** metric of the current stage makes health **A**, with the metric named in the reason. Metrics would still never pass or fail a gate on their own.

## 7. SMD integration (dashboard v1.2)

The binding definition is in `smd-generate-prompt.md` §6c (rules), §7 (`metrics` schema) and §8 (screens 5c `#/metrics`, 5d `#/metric/{id}`, Overview tiles and banner, Stage panel), and in `smd-update-prompt.md` §9 (`--metrics-upgrade`). In short:

**Dashboard (once, `--metrics-upgrade`):**
- `smd-data.json` gets a `metrics` block (items, actions, history, `refresh_due`).
- Screens: `#/metrics`, `#/metric/{id}`; Overview tiles **Delivery metrics** and **Refresh due**, plus a refresh-due banner; a Delivery metrics panel on each Stage page. Like quality records, MR records and input files are internal and **never linked**; a reused metric links to its `#/score/{QR-id}`.
- `build.mjs` re-checks each stored status against the catalogue condition (it never recomputes values).
- The module filter applies to `by_module` metrics.

**Update (every refresh) — reads only, no metric arithmetic:**
1. Read the latest `memory/metrics/MR-*.md` front-matter only and copy it into `metrics` (no recomputation, no input CSV reads).
2. Work out **`refresh_due`** from dates and versions only:
   - **Metrics due** – today > last record's `period.to` + `cadence_days`, or any input file is newer than the record date, or a QR record used by a reused metric is newer than the record.
   - **Metrics newly applicable** – the current stage reached a metric's `applicable_from_stage` or stage map, and no record has measured it yet.
   - **Quality / gap re-review due** – the existing stale-score check (unchanged).
   - **No metrics record** – the catalogue exists but no MR record does (suggests `setup` or `refresh`).
3. Show a "Refresh due" banner on Overview and `#/metrics`, and add ready-to-paste lines under **Report back**, for example:
   - `Metrics: refresh --period 2026-12-02..2026-12-16` (last record MR-003 ended 2026-12-01; defects.csv changed 2026-12-12)
   - `Quality: review RUB-HLD` then `gap GAP-BRD-HLD --gate` (HLD moved to v1.2)
4. Never start a metrics refresh or a review from the dashboard refresh.

## 8. Governance

| Who | What |
|---|---|
| Rajesh / BA / Architect | Agree targets, Amber bands and PMS applicability; record the tailoring as an ADR; set `status: approved`. |
| PM / SM / QA / DevOps | Keep their input files current (§4). |
| Claude (metrics session) | Runs `smd/metrics.mjs`, writes the MR record, drafts root cause and corrective actions for Red/Amber metrics. Never edits the catalogue, inputs, QR records or project documents. |
| Person | Reviews the MR record; sets `confirmed_by`, and `owner` / `due` / `status` on each action. |

Catalogue changes bump `version` and are noted in §9. A record names the catalogue version it used; values are not trended across a changed formula (the dashboard marks the break).

## 9. Change log

| Date | Version | Change |
|---|---|---|
| 2026-12-16 | 1.0 (draft) | Initial catalogue from the SDLC Delivery Assurance Metric Report template, mapped to PMS stages 0–8, with proposed PMS tailoring and Amber bands |
