# Execute prompt – Quality review (Quality Review Score / Gap Score)

Paste the block below into a **new session** to run `smd/prompt/smd-quality-review-prompt.md`. Replace only the command line. Use a new session for every review, so the reviewer has not seen how the documents were written.

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
Task: quality review.

Please connect my folder D:\POC\PMS, read smd/prompt/smd-quality-review-prompt.md and carry out
the prompt between "PROMPT START" and "PROMPT END" exactly as written.

Command: review RUB-BRD
(other commands: review RUB-TEMPLATE | review RUB-UX | review RUB-HLD | gap GAP-UX-BRD --gate | gap GAP-BRD-HLD --gate)

Working rules:
- Follow CLAUDE.md and memory/project/project-rules.md (PR-01 to PR-04).
- Work on my files on my computer (device shell), not by copying them to the cloud.
- Read-only for every project document; write only the record in memory/quality/ and the usage rows (PR-04).
- Never delete any file without first listing exactly which files and asking my consent.
- If git leaves .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS,
  then remove only those files after each commit in this session.
- Commit locally only (I do the git push).
- Keep the report under 10 lines, as the prompt asks.
```

Suggested order for the first run: `review RUB-TEMPLATE`, `review RUB-UX`, `review RUB-BRD`, `review RUB-HLD`, `gap GAP-UX-BRD --gate`, `gap GAP-BRD-HLD --gate`. Then run the SMD update (`execute-prompt-file-smd-update-prompt.md`).

After each review: read the record in `memory/quality/`, set `confirmed_by: "Your Name, yyyy-mm-dd"` if you accept the score, set `owner`, `due` and `status` on its findings, and commit.
