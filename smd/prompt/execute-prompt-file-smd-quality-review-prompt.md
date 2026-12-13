# Execute prompt – Quality review (Quality Review Score / Gap Score)

Paste the block below into a **new session** to run `smd/prompt/smd-quality-review-prompt.md`. Use a new session for every review, so the reviewer has not seen how the documents were written. You may type the command into the `Command:` line before pasting; if you leave the placeholder, the session asks you which command to run before it starts.

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
Task: quality review.

Please connect my folder D:\POC\PMS, read smd/prompt/smd-quality-review-prompt.md and carry out
the prompt between "PROMPT START" and "PROMPT END" exactly as written.

Command: <one command from the list below – if this placeholder is still here, ask me which one
before you start, and run only that one in this session>

Valid commands (one per session):
  review RUB-TEMPLATE
  review RUB-UX
  review RUB-BRD
  review RUB-HLD
  gap GAP-UX-BRD --gate
  gap GAP-BRD-HLD --gate

Working rules:
- Follow CLAUDE.md and memory/project/project-rules.md (PR-01 to PR-04).
- Work on my files on my computer (device shell), not by copying them to the cloud.
- Read-only for every project document; write only the record in memory/quality/ and the usage rows (PR-04).
- A set or pair too large for one context (e.g. the HLD set, the BRD→HLD pair): read it in slices with
  separate reader sub-agents, each reading its documents in full, and combine their results; say in the
  record how the set was read. For --gate, run 1 and run 2 are separate sub-agents that never see each
  other's output (prompt §6).
- Re-review: only after scoring (prompt §5 step 7), fill `previous` with the earlier record of the same
  rubric and list in the body which of its findings the new document versions fix.
- Never delete any file without first listing exactly which files and asking my consent.
- If git leaves .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS,
  then remove only those files after each commit in this session.
- Commit locally only (I do the git push).
- Keep the report under 10 lines, as the prompt asks.
```

**Order.** First run: `review RUB-TEMPLATE`, `review RUB-UX`, `review RUB-BRD`, `review RUB-HLD`, `gap GAP-UX-BRD --gate`, `gap GAP-BRD-HLD --gate`. Re-review after a document change: re-run only the sets and pairs whose scores the dashboard shows as stale, sets before pairs (e.g. after BRD and HLD v1.1: `review RUB-UX`, `review RUB-BRD`, `review RUB-HLD`, `gap GAP-UX-BRD --gate`, `gap GAP-BRD-HLD --gate`). Then run the SMD update (`execute-prompt-file-smd-update-prompt.md`).

**After each review:** read the record in `memory/quality/`, set `confirmed_by: "Your Name, yyyy-mm-dd"` if you accept the score, set `owner`, `due` and `status` on its findings, and commit. After a re-review, also set `status: Resolved` on the findings of the earlier record that the new versions fixed – the dashboard counts open findings from every record.
