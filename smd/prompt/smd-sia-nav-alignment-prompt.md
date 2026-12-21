# SMD — SIA navigation alignment · ONE-TIME DELTA Prompt (v1.3 → v1.4) — APPLIED 21 Dec 2026

> **Status:** v0.2. Applied to `D:\POC\PMS` on 21 Dec 2026 (SMD v1.4; not yet committed). Do not run it again.
> **Location:** `D:\POC\PMS\smd\prompt\smd-sia-nav-alignment-prompt.md`.
> **Pattern:** the same as `--quality-upgrade`, `--metrics-upgrade` and `--sia-upgrade` in `smd-update-prompt.md`. A small delta on top of v1.3; it does not replace `smd-sia-upgrade-prompt.md`.
> **Based on:** `SIA/sia-concept-note.md` §16 and decision D-240.

## 0. What changed and why

SIA now has two navigation areas, **Work** (Runs, Events, active run and its steps) and **Configuration** (Admin, then Setup). Every new run records the configuration revisions in force (`config_rev`). SMD stays read-only and gets no Admin or Setup. It only:

1. shows each run's `config_rev`,
2. links each run to its page in SIA, and
3. counts configuration changes (event lines written by SIA-Admin or SIA-Setup).

## 1. Scope and hard rules

- Same rules as `smd-sia-upgrade-prompt.md` §1. SMD only reads. Writes only inside `smd/` (never `smd/rubrics/` or `smd/metrics/`); does not touch `docs/`, `templates/`, `memory/` or `sia/`.
- SIA data never changes any stage status, percent, gate, health, quality score, gap score or metric.
- SMD never reads `sia/sia-config.yaml` or `sia/admin/`. It reads only the `config_rev` key of each `run.yaml` and the event lines in `sia/events.log`.
- PR-03 wording: no page names a tool, model or agent.
- A run without `config_rev` (older runs) shows "—". The value `none` also shows "—" (nothing had been saved yet).

## 2. What was done

1. `smd/refresh-sia.mjs`: each run in `sia.runs[]` carries `config_rev` (`{ platform, project }` or `null`); `sia.config_events` counts event lines whose agent is `SIA-Admin` or `SIA-Setup`; `data_quality.sia_config_rev_read` counts runs with a record; `meta.smd_version` is `"1.4"`.
2. `smd/build.mjs`: warns when a run's `config_rev` lacks `platform` or `project`; sets `data_quality.sia_config_rev_read`. The existing guard that no `sia/runs/` path appears in an official block is unchanged.
3. `smd/smd-template.html` (only these changes; token sections and every other screen unchanged):
   - `#/sia` runs table: a **Configuration** column (platform and project revisions) and an **Open in SIA** link per run (`sia.page` + `#/runs/{id}`).
   - `#/sia/run/{id}`: a "Configuration when started" line and an **Open in SIA** link.
   - SIA lane packs card: "configuration changes: n".
   - About / Data quality: "Run configuration revisions read".
4. Ran `node smd/refresh-sia.mjs && node smd/build.mjs`: 0 broken SIA links, 0 sandbox paths in official blocks, no official block changed.

SIA routes used for the links (kept as built): `sia/web/index.html#/runs/{id}`. Each SIA run page links back to `smd/web/PMS_SMD_Dashboard.html#/sia/run/{id}`.

## 3. Acceptance criteria (met on 21 Dec 2026)

- [x] `#/sia` shows a Configuration column and an "Open in SIA" link for every run; a run without `config_rev` shows "—".
- [x] The run page shows the configuration line and the link.
- [x] No number on the Overview changes because of this run (the refresh stops if an official block would change).
- [x] SMD has no Admin or Setup screen and writes nothing outside `smd/`.
- [x] `build.mjs`: 0 broken links.

## 4. Later

- Show configuration change events inside the run page once a run can be frozen to one configuration (concept note §16.5, later step).
- Add the v1.4 note to `smd-generate-prompt.md` (§5 config, §7 `sia` block, §8 screens) and a `--sia-nav-upgrade` section to `smd-update-prompt.md` at the next prompt clean-up; the live files already follow v1.4.
