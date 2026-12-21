# SMD — SIA lane · ONE-TIME UPGRADE Prompt (v1.2 → v1.3) — APPROVED, APPLIED 16 Dec 2026
 
> **Status:** v0.2, reviewed and approved by Rajesh Verma on 16 Dec 2026, with decisions D1–D4 as recommended (§0). Applied to `D:\POC\PMS` on 16 Dec 2026 (SMD v1.3); see `smd/CHANGELOG.md`.
> **Location when approved:** `D:\POC\PMS\smd\prompt\smd-sia-upgrade-prompt.md`. Run once, in an agent session with access to `D:\POC\PMS`, after the SIA concept note (`SIA/sia-concept-note.md`) is accepted.
> **Pattern:** the same as `--quality-upgrade` and `--metrics-upgrade` in `smd-update-prompt.md`. After this run, the recurring update prompt reads the SIA lane on every refresh.
> **Closes:** SIA-OI-01 (Vision artifact type) and SIA-OI-02 (exclude `sia/runs/**`, add SIA lane).
 
## 0. Decisions (approved 16 Dec 2026, all as recommended)
 
| # | Question | Recommended | Why |
| --- | --- | --- | --- |
| D1 | Stage 0 is signed off. How should the new **Vision & Objective** artifact be treated? | Show it as a **Stage 0 addendum**: listed on the Stage 0 page, but it never changes Stage 0's status, percent or gate. | Same rule already used for scores of stages signed off before v1.1 (`signed_off_before_v1_1`). Avoids reopening a closed stage. |
| D2 | Artifact type name | `Vision` | Short, and matches the template name (`vision-objective-template.md`). |
| D3 | Where do the SMD ↔ SIA links go? | A top bar on every page of both tools, `SMD \| SIA`, plus a left-nav entry "SIA lane" in SMD. | Matches your note: two separate pages, linked at the top. |
| D4 | Do SIA sandbox documents count in official KPIs (artifacts approved, coverage, gap scores, findings)? | **No.** They appear only in the SIA lane. | Protects the official status of existing artifacts (concept note §9). |
 
## 1. Scope and hard rules
 
- SMD still **only reads**. This run writes only inside `D:\POC\PMS\smd\` (and never inside `smd/rubrics/` or `smd/metrics/`). It does **not** touch `docs/`, `templates/`, `memory/` or `sia/`.
- SIA data **never** changes any stage status, percent, gate decision, health, quality score, gap score or metric. It is shown in its own lane.
- The sandbox (`sia/runs/**`) is never treated as an approved or master artifact. Promotion of a sandbox document into `docs/` is out of scope.
- PR-03 wording: the SIA lane never names a tool, model or agent. Use "SIA run", "review chunk", "on behalf of".
- Links stay relative (`meta.repo_rel_prefix`). The SIA page is reached from `smd/web/` at `../../sia/web/index.html`.
- If `sia/` does not exist yet, build everything but show "No SIA runs yet", which is correct.
 
## 2. Inputs to read first
 
1. `smd/smd-config.yaml`, `smd/CONVENTIONS.md`, `smd/smd-data.json`, the latest file in `smd/snapshots/`
2. `smd/prompt/smd-generate-prompt.md` (§3 layout, §5 config, §6 sources, §7 schema, §8 screens, §9 criteria) and `smd/prompt/smd-update-prompt.md`
3. The accepted SIA concept note: folder layout (§12), run structure (§9), events (§7) and review chunks (§6, §7)
4. If present: `sia/runs/*/run.yaml`, `sia/packs/*/*.yaml` (**front-matter / header keys only**), `sia/events.log`
 
## 3. Steps
 
1. **Config.** Add to `smd-config.yaml`, keeping every existing value:
 
```yaml
sia:                              # v1.3 – SIA lane (read-only)
  dir: sia
  runs_glob: sia/runs/*/run.yaml
  packs_glob: sia/packs/*/*.yaml  # latest revision file per pack is current
  events_log: sia/events.log
  page: sia/web/index.html           # linked as ../../sia/web/index.html from smd/web/
  exclude_from_official: ["sia/runs/**"]   # artifacts, coverage, findings, gap and quality scores, repo KPIs
  stage0_addendum: [Vision]       # artifact types shown on a signed-off stage without changing it
```
 
   Add the artifact type `Vision` (stage 0, addendum) to the artifact-type mapping, and map `sia/runs/**` to `kind: sia-run` in the repo-path mapping.
 
2. **Conventions.** Update `smd/prompt/smd-conventions.md` and copy it to `smd/CONVENTIONS.md`:
   - §1: add `Vision` to the `type` list. Add optional keys `origin: sia` and `run: RUN-nnn` to the front-matter. A document with `origin: sia` is never counted as an official artifact.
   - New §11 **SIA runs**, with this `run.yaml` shape (written by SIA, read by SMD):
 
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
 
     Chunk status values: `Draft | In-review | Validated | Rework | Needs-regeneration`.
   - Pack files (`sia/packs/<APP>/nontech-pack-r0.N.yaml`, `tech-pack-r0.N.yaml`): SMD counts items by `status` (`Proposed | Confirmed | Changed | Rejected`) and never copies statements into `smd-data.json`.
   - Section 8 (session lines): unchanged. SIA writes its events in the same line format with `Agent: SIA-…`; SMD shows them in Activity.
 
3. **Data.** Extend `smd-data.json` (generate prompt §7), keeping existing data. Set `meta.smd_version` to `"1.3"`. Add:
 
```json
"sia": { "present": true, "page": "../../sia/web/index.html",
  "packs": { "nontech": { "confirmed": 0, "proposed": 0, "changed": 0 }, "tech": { "confirmed": 0, "proposed": 0, "changed": 0 }, "revision": "r0.1" },
  "runs": [ { "id": "RUN-001", "status": "Active", "started": "", "path": "sia/runs/RUN-001/run.yaml",
    "coverage": { "total": 0, "covered": 0, "orphans": 0 },
    "documents": [ { "code": "", "type": "", "path": "", "master_path": "", "revision": "",
      "chunks": [ { "id": "A", "sections": "", "status": "", "rev": 1, "reviewers": [], "reviewed_by": "", "on_behalf_of": "", "date": "", "stale_reason": "" } ] } ] } ],
  "pending_reviews": [ { "run": "", "document": "", "chunk": "", "role": "" } ],
  "stale_chunks": 0, "events": 0 }
```
 
     Also: add `vision` to the artifact `type` values (as a Stage 0 addendum entry when a Vision document exists in `docs/`, never from `sia/runs/**`), and add `sia-session` to the `activity.type` values and `sia-run` to `repo_files.kind`. Add `sia_runs_read` and `sia_chunks_read` to `data_quality`.
 
4. **Template (`smd-template.html`).** Add only the following; leave the token sections between `TK-START` / `TK-END` and every other screen unchanged:
   - **Top bar** on every page: `SMD` (current) and `SIA` (link to `sia.page`, opens in the same tab). Hidden if `sia.present` is false.
   - Left-nav entry **SIA lane** (`#/sia`).
   - **Overview card "SIA lane (not part of official status)"**, under the pipeline strip: active runs, chunks validated / total, pending reviews by role, stale chunks, pack items confirmed / proposed. No KPI tile and no health effect.
   - `#/sia`: runs table, then per document the chunk strip (status icon and label, never colour alone) with reviewer roles and "on behalf of" marking, a pending-reviews list by role, pack counts (non-tech and tech), the coverage line, and for modules with a master BRD a **shadow-run** row linking the sandbox file and the master file (both are repo files, relative links).
   - `#/sia/run/{id}`: the same for one run, with its event lines from Activity.
   - Stage 0 page: if a Vision document exists, a small "Addendum" row. It never changes the stage's percent or gate.
   - About / Data quality: SIA runs read, chunks read, and the line "SIA documents are drafts in a sandbox and are not counted in official status".
   - Wording: "SIA run", "review chunk", "validated on behalf of", "needs regeneration".
 
5. **`build.mjs`.** Add: validate the `sia` block's shape; check every `sia.runs[].documents[].path` and `master_path` resolves to an existing file (warnings, not errors); assert that no object in `artifacts`, `coverage`, `findings` or `quality_scores` has a path under `sia/runs/`.
 
6. **Update prompt (`smd-update-prompt.md`).** Add to "Inputs to read first": `sia/runs/*/run.yaml`, pack file headers and `sia/events.log`. Add to step 2 "Re-derive the data": *(v1.3)* **SIA lane** — read each `run.yaml`, count pack items by status, compute pending reviews by role, set `stale_chunks`, take events into Activity; never write inside `sia/`, never read sandbox documents' contents, never count them in official numbers. Add to step 3 (diff): new or closed runs, chunk status changes, pending-review changes. Add to step 4 (guardrails): the SIA data never changes stage, gate, health, scores or metrics. Add to step 7 (report back): one line, "SIA: runs, chunks validated/total, pending reviews, stale chunks". Add a section **10. `--sia-upgrade`** describing this run in the same way as §8 and §9.
 
7. **Generate prompt (`smd-generate-prompt.md`).** Add a v1.3 note at the top, the `sia:` block to §5, the SIA sources to §6 (new §6d "SIA lane"), the `sia` block to §7, the new screens to §8 (`#/sia`, `#/sia/run/{id}`, top bar), and the acceptance criteria in §9 below.
 
8. **Then run the normal refresh** (update prompt steps 1–7). With no `sia/` folder yet, the lane shows "No SIA runs yet" and the top bar link is hidden.
 
## 4. Acceptance criteria
 
- [ ] Opening `smd/web/PMS_SMD_Dashboard.html` shows a top bar with `SMD | SIA`; the SIA link opens `../../sia/web/index.html` when it exists.
- [ ] With a sandbox run present, `#/sia` lists runs, chunk statuses, pending reviews by role, pack counts and coverage.
- [ ] No number on the Overview (stages, artifacts approved, stories, findings, gap or quality scores, health) changes because of any file under `sia/`.
- [ ] No document under `sia/runs/` appears in the artifact register, coverage or findings.
- [ ] Stage 0 remains Completed with an unchanged gate when a Vision document is added.
- [ ] `build.mjs` reports 0 broken SIA links, and fails the build if a `sia/runs/` path appears in an official block.
- [ ] No page names a tool, model or agent (PR-03), apart from the two internal token cards.
- [ ] `node smd/build.mjs` regenerates an identical file from the same `smd-data.json`, and the file stays under 2 MB.
 
## 5. Report back (under 12 lines)
 
Files changed in `smd/` (names only), the new data counts, anything ambiguous in the SIA files read, and any official figure that changed (there should be none).
 
**Optional flags:** `--commit` (git commit `chore(smd): add SIA lane`).
 