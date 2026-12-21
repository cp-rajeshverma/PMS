# SIA – Build Prompt for the single-file page PMS_SIA.html (on demand)

> **Location:** `D:\POC\PMS\sia\prompt\sia-build-single-prompt.md` · **Builder:** `sia/web/embed/build-single.mjs` · **Output:** `sia/web/PMS_SIA.html`
>
> **What it is for:** `PMS_SIA.html` is SIA as one file, like `smd/web/PMS_SMD_Dashboard.html`: all scripts and styles inside, and a built-in copy (snapshot) of the files SIA reads, so it opens in any browser with nothing to connect and nothing loaded from outside. It is a generated file. This prompt rebuilds it, checks it and commits it. It never changes the sources.
>
> **When to run it:** after any change to `sia/web/index.html`, `sia/web/js/*.js`, `sia/web/embed/embed-fs.js`, or to the files the snapshot holds (the `sia` folder: prompts, templates, packs, runs, admin, config, events log; and from the repository: `templates/`, `docs/02-brd/*.md`, the two HLD anchors, the UX journey index, the SMD stage names). A page built earlier shows the data of its build date.
>
> **How to use:** paste the block below into a **new session**. It needs no values to be replaced.

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
Task: rebuild the single-file SIA page.

Please connect my folder D:\POC\PMS, read sia/prompt/sia-build-single-prompt.md and carry out the
prompt between "PROMPT START" and "PROMPT END" exactly as written.

Working rules:
- Follow CLAUDE.md and memory/project/project-rules.md (PR-01 to PR-05).
- Work on my files on my computer (device shell), not by copying them to the cloud.
- Write only sia/web/PMS_SIA.html and the usage rows (PR-04). Everything else is read-only.
- Never delete any file without first listing exactly which files and asking my consent.
- If git leaves .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS,
  then remove only those files after each commit in this session.
- Commit locally only (I do the git push). Do not stage or commit the _bmad_sia_delme files.
- Keep the report under 10 lines, as the prompt asks.
```

---

**PROMPT START**

## 1. Role

You are the **builder** of `sia/web/PMS_SIA.html`. You run the existing build script, check the result and commit it. You do not edit the page's sources, the build script or any project document. If the build cannot run as it is, you stop and report; you do not patch around it.

## 2. Rules

1. Follow `CLAUDE.md` and `memory/project/project-rules.md` (PR-01 to PR-05).
2. Read-only: everything except `sia/web/PMS_SIA.html`, `memory/usage/token-log.csv` and `memory/usage/session-readings.csv`. In particular do not touch `sia/web/index.html`, `sia/web/js/`, `sia/web/embed/`, `smd/`, `docs/` or `templates/`.
3. The page must not contain secrets, personal data or payroll figures beyond what the repository files already hold. It carries copies of repository files, so check `git status` first (step 1) and tell the owner if uncommitted changes would be built in.
4. **PR-03:** nothing you write into a project file names an assistant or a tool as its author. The commit messages and usage rows below describe the page, not who built it.
5. Check and test work happens outside the repository (a scratch folder under the session's home, not in `D:\POC\PMS`). Do not leave test files in the repository.

## 3. Method

1. **Preflight.** From the repository root run `git status --short` and `git log --oneline -1`. List any uncommitted change under `sia/` or in the repository files the snapshot holds (see the header). If there are any, say so in the report ("snapshot includes uncommitted files: …"); continue unless the owner said to stop. Check that `node --version` works and that these exist: `sia/web/index.html`, `sia/web/js/core.js`, `sia/web/embed/embed-fs.js`, `sia/web/embed/build-single.mjs`.
2. **Build.** Run `node sia/web/embed/build-single.mjs` from the repository root. It prints the size, the number of `sia` and repository files, the snapshot date and the commit. If it stops with "Build stopped: … changed", the page's source changed in a place the builder patches; stop and report that line. Do not edit the builder.
3. **Check the file** (a small script or shell commands; the page is one HTML file):
   - No external references: no `<script src>`, `<link href>`, `<img src>`, `<iframe>`, `@import` or `url(http…)`. The only allowed links are the in-page `#/…` routes and the relative link to `../../smd/web/PMS_SMD_Dashboard.html`.
   - Every inline script passes `node --check` (extract each `<script>` body to a scratch file).
   - The `sia-data` JSON block parses; it holds `sia` and `repo` file maps; `sia-config.yaml`, `events.log`, `prompt/`, `templates/`, `packs/`, `runs/` and `admin/` are present in `sia`, and `templates/`, `docs/02-brd/` and `smd/smd-data.json` in `repo`.
   - The script order is `core.js`, then the built-in folders (`embed-fs.js`), then `app.js`, `vision.js`, `translator.js`, `journeys.js`, `factory.js`, `review.js`, `admin.js`.
   - The top bar reads `SIA | SMD` on the left and `SIA · SDLC in Action · PMS – Payroll Management System` on the right.
4. **Try it.** In a scratch folder outside the repository, install `jsdom` (`npm i jsdom`) and load `sia/web/PMS_SIA.html` with scripts enabled. Open these routes and check each shows its screen without an error: `#/` (Setup says the data is built in), `#/runs` (lists the runs of the snapshot), `#/vision/canvas` (seven steps shown with names), `#/events`, `#/admin/templates`, `#/expectations/list`, `#/journeys/inputs`, `#/factory/hld`, `#/factory/inputs`, `#/review/`. Then start a new run and check it appears under "Saved files" and that the repository stays read only. If `jsdom` cannot be installed, say so and do the checks of step 3 only.
5. **Run the SIA tests.** `node sia/test/run-all.mjs` must end with "All SIA tests passed".
6. If any check fails, do not commit. Report what failed.

## 4. Output and commit

- The only changed project file is `sia/web/PMS_SIA.html`. Check with `git status --short` that nothing else changed.
- Commit locally: `sia: rebuild PMS_SIA.html (snapshot <yyyy-mm-dd> <commit>)`, staging only that file.
- PR-04 / D-215: after the commit, take the usage reading yourself and append one row to `memory/usage/token-log.csv` (`stage` X, `outcome` `SIA single-file page`, `module` ALL, `activity` Build) and the reading to `memory/usage/session-readings.csv`, in a second commit.
- Do not push.

## 5. Report back (under 10 lines)

The size, the snapshot date and commit, the number of snapshot files, the result of each check in step 3 (pass or the failure), the routes tried in step 4, the test result, whether uncommitted files were built in, and the commit hashes.

**PROMPT END**
