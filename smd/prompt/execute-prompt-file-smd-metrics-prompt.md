# Execute prompt – Delivery metrics refresh

Paste the block below into a **new session** to run `smd/prompt/smd-metrics-prompt.md`. Run it whenever you need fresh metrics – typically when the dashboard refresh lists **"Metrics: refresh …"** under Report back or shows the "Refresh due" banner. It is never part of the dashboard refresh. You may type the command into the `Command:` line before pasting; if you leave the placeholder, the session asks you which command to run before it starts.

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
Task: delivery metrics refresh.

Please connect my folder D:\POC\PMS, read smd/prompt/smd-metrics-prompt.md and carry out
the prompt between "PROMPT START" and "PROMPT END" exactly as written.

Command: <one command from the list below – if this placeholder is still here, ask me which one
before you start, and run only that one in this session>

Valid commands (one per session):
  setup                                   (once: checks the calculator and its tests, creates folders and header-only inputs)
  refresh                                 (all metrics; period = since last record → today)
  refresh --period yyyy-mm-dd..yyyy-mm-dd
  refresh --stage X,1,2                   (template stages from the catalogue stage_map)
  refresh MET-ID[,MET-ID…]                (targeted; writes a partial record)

Working rules:
- Follow CLAUDE.md and memory/project/project-rules.md (PR-01 to PR-04).
- Work on my files on my computer (device shell), not by copying them to the cloud.
- Read-only for the catalogue (smd/metrics/), every input CSV, smd/smd-data.json, quality records
  and every project document; write only the MR record in memory/metrics/, the usage rows (PR-04)
  and, for setup, the files the prompt lists in §4.
- Numbers come only from node smd/metrics.mjs. Never compute, estimate or back-fill a value yourself, and never edit the calculator or its tests.
- Do not open input files or quality records in full; open only the driver rows of Red/Amber metrics.
- Never delete any file without first listing exactly which files and asking my consent.
- If git leaves .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS,
  then remove only those files after each commit in this session.
- Commit locally only (I do the git push).
- Keep the report under 10 lines, as the prompt asks.
```

**First time.** Run the SMD update once with `--metrics-upgrade --commit` (adds the Delivery Metrics screens). Then `setup` here (it asks you for the BRD sign-off commit for `baseline.csv`), then a person agrees the catalogue (`smd/metrics/README.md` §8: targets, Amber bands, PMS applicability, ADR) and fills `memory/metrics/inputs/plan.csv`. Then `refresh`, then the SMD update (`execute-prompt-file-smd-update-prompt.md`).

**Usual cycle.** SMD update → Report back says "Metrics: refresh --period …" → paste this block with that command → read the record → SMD update again to show it.

**After each refresh:** read the record in `memory/metrics/`, set `confirmed_by: "Your Name, yyyy-mm-dd"` if you accept it, set `owner`, `due` and `status` on each action, and commit. Carried-forward actions are closed by setting `status: Closed` in the record where they were raised.

**Stage start.** When the pipeline enters a new stage, the SMD update lists the metrics that became applicable and the input files they need (README §4). Create those files with their header rows before the next refresh; until then those metrics show "No data", not Red.
