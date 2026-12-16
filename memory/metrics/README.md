# Delivery metrics records (internal)

Internal records of the delivery metrics runs (PR-03: never linked from the dashboard). Catalogue and rules: `smd/metrics/MET-CATALOG.yaml` (version 1.0, approved, D-236) and `smd/metrics/README.md`.

## What is here

| Path | Content | Who writes it |
| --- | --- | --- |
| `MR-NNN_<period-end>.md` | One immutable record per metrics run (front-matter + report). Only `confirmed_by` and an action's `owner` / `due` / `status` may be changed afterwards | the metrics refresh |
| `inputs/plan.csv` | Planned dates and effort weight per item: `item_id,kind,stage,module,planned_start,planned_end,weight,actual_end` (`weight` = planned hours) | project manager / BA |
| `inputs/baseline.csv` | Requirement baseline: `set,commit,path` – the git commit and folder at BRD sign-off. Used by Scope Creep and Requirements Stability | product owner |
| `inputs/*.csv` (later) | `effort`, `resources`, `sprints`, `ci-runs`, `scans`, `defects`, `incidents` – created when the stage that needs them starts (catalogue `sources`, README §4) | the role named in README §4 |

## Rules

- Values are calculated by `node smd/metrics.mjs` (tested, writes nothing); nobody calculates by hand.
- Input files are changed by people only. A metrics run reads them and never edits them.
- No payroll figures, personal data or secrets in any file here.
- Refresh on demand: `smd/prompt/smd-metrics-prompt.md` (`refresh`). The dashboard refresh only reports what is due.
