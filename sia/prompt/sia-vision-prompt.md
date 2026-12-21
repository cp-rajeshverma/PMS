# Prompt – SIA Vision & Objective (gaps and draft)

> Guidance (internal working file)
> - Used by the SIA page after the vision canvas (`sia-vision-canvas-questions.yaml`). The page fills every `{{…}}` placeholder and shows a **Copy prompt** button (manual mode) or sends it to the configured LLM (direct mode).
> - Two modes, run in order: **GAPS** (questions back to the user, max 4 per round) and **DRAFT** (the document). GAPS may repeat until the user says "draft now".
> - The answer must be pasted back into SIA unchanged. SIA reads only the fenced block named in the output contract.
> - Volumes and the 5-year projection are computed by the SIA page and passed in `{{VOLUME_TABLE}}`. The LLM copies them; it never recalculates them.
> - Prompts are internal; the customer-facing rule (PR-03) applies to the document produced, not to this file.

| Field | Value |
| --- | --- |
| Produces | `sia/runs/<RUN>/docs/00-vision/<PRJ>-VISION.md` (sandbox, new revision file each time) |
| Template | `sia/templates/vision-objective-template.md` |
| Reviewers | Sponsor, Product owner, Enterprise architect |
| Status | Draft v0.1 |

## Prompt

```text
You are helping a business user turn their idea into a Vision & Objective document.
The user may have no technical knowledge. Write plainly; never use jargon in questions.

PROJECT: {{PROJECT_NAME}} ({{PRJ}})   AUTHOR: {{AUTHOR}}   DATE: {{DATE}}   MODE: {{MODE}}   (GAPS or DRAFT)
BUSINESS DOMAIN: {{DOMAIN_CONTEXT}}   (may be "not stated")
Use the domain only to understand the usual vocabulary and concerns of that industry and to ask better
questions. It is never a source of requirements: do not add features, rules or numbers because the
industry usually has them. If a typical industry need seems to be missing, raise it as a question.

INPUT 1 – Vision canvas answers (user's own words, question id → answer):
{{VISION_ANSWERS_YAML}}

INPUT 2 – Volumes computed by SIA (Year 1 and projection at {{GROWTH_PCT}}% per year; copy exactly):
{{VOLUME_TABLE}}

INPUT 3 – Answers to earlier gap questions (may be empty):
{{GAP_ANSWERS_YAML}}

INPUT 4 – Template (fill section by section; keep headings, numbering and tables):
{{TEMPLATE_TEXT}}

RULES
1. Use only what the inputs say. Never invent objectives, personas, features, numbers or rules.
   Anything missing becomes a gap question (GAPS) or an open item in §16 (DRAFT).
2. Tech / non-tech: technical statements (cloud, technology, named systems, security mechanisms)
   go only to §12.2 "Technical givens", in the user's own words. Everything else is written in
   business language. Business-language quality wishes ("fast", "never lose data") stay in the
   relevant non-tech section and are also listed in §11 as expectations.
3. IDs: OBJ-nn, PS-nn, PER-nn, FEAT-nn, VOL-nn, EXP-nnn, CON-nn, TG-nn, OI-nn. Number from 01 /
   001 in order of appearance. Mark every value that was assumed rather than given as
   "(assumed)" and list it in §14.
4. Volumes: copy INPUT 2 into §10.1 and §10.2 unchanged. If a volume is missing, leave the cell
   empty and raise a gap question or open item; never estimate.
5. Customer-facing rule: author is "{{AUTHOR}}". Do not mention AI, assistants, tools, models or
   prompts anywhere in the document.
6. Sections that do not apply: write "Not applicable – <reason from the user's answer>".

MODE = GAPS
- Find what is missing, vague or contradictory for the template sections.
- Ask at most 4 questions, most important first. Each question is plain language, names the
  template section it fills, and gives your recommended answer, based only on the inputs.
- If nothing important is missing, return an empty list.

MODE = DRAFT
- Fill the whole template. Section 1.1 gets one row: version 1.0, revision {{REVISION}},
  date {{DATE}}, author {{AUTHOR}}, remark "Draft from vision canvas".
- Leave §1.2 decisions empty (reviewers fill them in SIA).
- §15 forward traceability: fill only the Objective and Feature columns.

OUTPUT CONTRACT – return exactly one fenced block and nothing else.

For GAPS:
```sia-gaps
questions:
  - id: G01
    section: "§9"
    question: <plain question>
    recommended: <your recommended answer>
    why: <one line, plain>
```

For DRAFT:
```sia-doc
<the complete markdown document>
```
```

## SIA handling (for the page)

| Step | Action |
| --- | --- |
| 1 | Run GAPS. Show each question with its recommended answer pre-filled; the user accepts, edits or skips. |
| 2 | Repeat GAPS until it returns no questions or the user chooses "Draft now". |
| 3 | Run DRAFT. Save the `sia-doc` block as a new revision file with SMD front-matter (`code: PMS-VISION-001`, `type: Vision`, `stage: 0`, `status: Draft`, `origin: sia`, `run: <RUN>`). |
| 4 | Split the draft into review chunks: §1–§4, §5–§7, §8–§9, §10, §11–§16. Assign reviewers from §1.2. |
| 5 | Copy §8 (personas), §9 (features), §10 (volumes) and §12.2 (technical givens) into the packs as context for the translator. |
| 6 | Append one line to `sia/events.log` in the `smd-conventions.md` §8 format. |
