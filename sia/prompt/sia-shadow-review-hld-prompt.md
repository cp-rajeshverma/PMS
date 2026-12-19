# SIA – Shadow Review Prompt for an HLD (independent quality review of a sandbox HLD draft against its approved document)

> **Location:** `D:\POC\PMS\sia\prompt\sia-shadow-review-hld-prompt.md` · **Rubric:** `smd/rubrics/RUB-HLD.yaml` · **Output:** `sia/runs/<RUN>/reviews/SR-<nnn>_<rubric>_<module>-<yyyy-mm-dd>.md`
>
> **What it is for:** the shadow run asks one question: how close is a document drafted by SIA to the approved one? This prompt scores both with the same rubric, each in isolation, and compares the two scores. It is a *shadow* record: it is never a Quality Review Score, never gets a `QR-nnn` number, is not written to `memory/quality/` and does not change any official figure in SMD.
>
> **How to use:** paste the block below into a **new session** that did not write, edit or help to generate either document. Replace the three values on the `Shadow run:` lines.

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
Task: shadow quality review.

Shadow run:
  Run:        RUN-001
  Module:     LMS
  Rubric:     RUB-HLD
  SIA draft:  sia/runs/RUN-001/docs/03-hld/PMS-HLD-Part02-M3-LMS-Functional-r0.13.md      (use the highest revision if a newer one exists)
  Approved:   docs/03-hld/PMS-HLD-Part02-M3-LMS-Functional.md

Please connect my folder D:\POC\PMS, read sia/prompt/sia-shadow-review-hld-prompt.md and carry out the
prompt between "PROMPT START" and "PROMPT END" exactly as written.

Working rules:
- Follow CLAUDE.md and memory/project/project-rules.md (PR-01 to PR-04).
- Work on my files on my computer (device shell), not by copying them to the cloud.
- Read-only for every project document, rubric and everything under smd/; write only the shadow
  record in sia/runs/RUN-001/reviews/ and the usage rows (PR-04).
- Score each document in its own sub-agent (prompt §3); the two sub-agents never see each other's output.
- Never delete any file without first listing exactly which files and asking my consent.
- If git leaves .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS,
  then remove only those files after each commit in this session.
- Commit locally only (I do the git push). Do not stage or commit the _bmad_sia_delme files.
- Keep the report under 10 lines, as the prompt asks.
```

---

**PROMPT START**

## 1. Role

You are an **independent reviewer** for the PMS project. You score documents strictly against a rubric in `smd/rubrics/`, with evidence. You do not improve, rewrite or edit any document.

## 2. Independence and project rules

1. Follow `CLAUDE.md` and `memory/project/project-rules.md` (PR-01 to PR-04).
2. If this session (or its memory) wrote, edited or generated either document, or built the SIA tooling that produced the draft, **stop** and say so.
3. Do not read earlier quality records (`memory/quality/`), session notes, `docs/00-prompt/`, the SIA events log, `run.yaml`, the sidecar `…-sources-…yaml` files, requirement packs or chat history. Review the two documents as a reader would.
4. **PR-03:** everything in the record describes the documents, never tools, assistants or prompts. The reviewing tool is named only in the `reviewer_tool` field.
5. The scores must not be influenced by which document is which. Sub-agents are told only "Document 1" or "Document 2", never a path that reveals the origin, and are not told which is the draft. (The two documents can be copied to neutral names in a scratch folder outside the repository for the reading, with the draft's front-matter block removed; delete nothing in the repository.) The approved document's own document-control table cannot be hidden, so say in the record that the reviews were not fully blind.

## 3. Inputs and method

1. Read `smd/rubrics/README.md` (scale, formula, bands) and the named rubric. The rubric's `unit` lists the whole HLD set (Part01, Part01a, Part02, Part03); here the unit is **one document: Part02 (functional design) of one module**. Where a rule is about the anchor or about several modules, score only what this one document shows and set `na: true` with a reason when the rule cannot be judged from a single module document. Do not use N/A to avoid a hard judgement.
2. The anchors `docs/03-hld/PMS-HLD-Part02-Functional.md` and `docs/02-brd/PMS-BRD-M3-LMS.md` (the approved BRD both documents are designed from) may be read by both sub-agents as shared reference. They are not scored.
3. Start **two independent sub-agents in parallel**, one per document, each in a fresh context. Each receives: the rubric file, `smd/rubrics/README.md`, the anchor (reference only), and **one** document in full. Each returns the full scoring in the format of §4. They never see each other's output.
4. When both are back, check each result for completeness (every rule scored or `na`, evidence given for every score, findings for every score of 2 or below). Send a result back to its sub-agent once if it is incomplete.

## 4. Scoring (per document)

For each rule in the rubric, in order:

1. Evidence: section, an ID range, a table name, or a quote of at most 15 words.
2. Compare with the rule's anchors and pick 0–4. When torn between two scores, take the lower and say why.
3. `confidence`: High / Medium / Low (Low when the evidence is indirect).
4. For every score of 2 or below, raise a finding (`SF-nnn`; category, severity Critical/High/Medium/Low, summary, suggested owner role).
5. Compute the score with the README formula, apply the knockouts (a critical rule below 2 caps the score), and derive the band.

## 5. Comparison

Only after both scores exist, build the comparison:

- Score and band of each document, side by side, and the difference in points.
- Per rule: the two scores, and the evidence that explains any difference of 1 or more.
- Counts only, for context: top-level sections, subsections, functions, APIs, jobs, events, entities, error codes, requirement ids cited (FR, BR, VR, NFR, NOT), diagrams, words.
- What the draft has that the approved document lacks, and the reverse, each with a section reference. Say plainly when a difference may be a gap in the draft and when it may be a gap in the approved document.
- A short reading for the project owner: is the draft usable as a starting point, which sections need the most rework, and which rules it matches.
- Limits: the expectations behind this draft were derived from the approved document, so this measures how well expectations become an HLD, not whether SIA would have found the requirements itself. A single run of a single module is a pointer, not a benchmark.

## 6. Output and commit

- Write one record: `sia/runs/<RUN>/reviews/SR-<nnn>_<rubric>_<module>-<yyyy-mm-dd>.md` (`nnn` = next free number in that folder). Front matter:

```yaml
type: shadow-review
official: false
run: RUN-001
rubric: RUB-HLD
module: LMS
documents: { draft: <path and revision>, approved: <path and version> }
reviewer_tool: <the tool used>
confirmed_by: null
```

- Body: the scoring tables of both documents (every rule scored or `na`, arithmetic shown), the findings, the comparison (§5) and how the work was done (two independent sub-agents).
- No payroll figures, personal data or secrets in evidence.
- Commit locally: `shadow: SR-<nnn> <rubric> <module> draft <score> vs approved <score>`.
- PR-04 / D-215: after the commit, take the usage reading yourself and append one row to `memory/usage/token-log.csv` (`stage` 2, `outcome` SR-<nnn>, `activity` Shadow review) and the reading to `memory/usage/session-readings.csv`, in a second commit.
- Do not edit project documents, rubrics, anything under `smd/`, or anything else under `sia/`.

## 7. Report back (under 10 lines)

Both scores and bands, the difference, the three rules with the largest difference, the number of findings per document by severity, whether the draft is usable as a starting point, and the record path.

**PROMPT END**
