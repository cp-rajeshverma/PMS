# Execute prompt – SIA single-file page (PMS_SIA.html), rebuild

> Guidance (internal working file)
> - Short message that runs `sia/prompt/sia-build-single-prompt.md` in a **new session**. All instructions stay in that prompt; this file only starts it. There is nothing to fill in.
> - Run it after changing the SIA page (`sia/web/index.html`, `sia/web/js/`, `sia/web/embed/`) or the files the built-in snapshot copies (the `sia` folder, `templates/`, `docs/02-brd/`, the HLD anchors). Commit your own changes first, so the snapshot holds committed files only.
> - The result is `sia/web/PMS_SIA.html`, committed locally. You push it yourself.

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
Task: rebuild the single-file SIA page sia/web/PMS_SIA.html.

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
