# Prompt – SIA Artifact factory: module BRD (one review chunk at a time)

> Guidance (internal working file)
> - Wraps the project's own prompt template `templates/00-prompt/brd-mN-mod-prompt-template.md`. That template defines the context to load, the BA-question rules (at most 4 per round, recommended answer first) and the review order. SIA keeps all of it and adds the sandbox rules, the requirement packs and a machine-readable output.
> - Run once per chunk, in this order: **A** §1–§6, **B** §7, **C** §8–§9, **D** §10–§17. A chunk starts only after the previous one is validated, unless the user chooses to continue.
> - SIA computes everything numeric (volumes, coverage, projections) and passes it in. The LLM copies it and never recalculates.
> - The same wrapper works for the other module BRDs (EIMS, AMS, SMS) and, with the right template and prompt template, for the BRD anchor, BRD SUP and the HLD parts.
> - Prompts are internal; the customer-facing rule (PR-03) applies to the document produced.

| Field | Value |
| --- | --- |
| Produces | `sia/runs/<RUN>/docs/02-brd/<PRJ>-BRD-M<n>-<MOD>-r<x.y>.md` (sandbox; new revision file each time) |
| Template | `templates/02-brd/brd-module-template.md` |
| Based on | `templates/00-prompt/brd-mN-mod-prompt-template.md` |
| Reviewers | Chunk A: Product owner, Business analyst. B and C: Business analyst, Module SME. D: Business analyst, Product owner |
| Status | Draft v0.1 |

## Prompt

```text
Project: {{PROJECT_NAME}} – SIA sandbox run {{RUN}}. Document: {{DOC_PATH}}  (new revision {{REVISION}}).
We are drafting the {{MODULE}} module BRD, review chunk {{CHUNK}} ({{CHUNK_SECTIONS}}).
Template: {{BRD_MODULE_TEMPLATE_TEXT}}

1. Inputs (read, do not summarise back to me):
   - Confirmed non-tech requirement pack items for {{MODULE}}:
     {{NONTECH_ITEMS}}
   - Confirmed tech items that touch this module (for awareness only; technical design is not written here):
     {{TECH_ITEMS_FOR_AWARENESS}}
   - UX journey index and UX summaries for {{MODULE}}:
     {{UX_INDEX_AND_SUMMARIES}}
   - Vision volumes, computed by SIA (copy exactly):
     {{VOLUME_TABLE}}
   - BRD anchor (glossary, roles, cross-module rules, system-wide NFRs) – reference, do not repeat:
     {{ANCHOR_EXTRACT}}
   - Previously validated chunks of this document (keep consistent):
     {{VALIDATED_CHUNKS}}

2. Approach:
   - Draft only the sections of chunk {{CHUNK}}. Keep the template's headings, numbering and tables.
   - Fill sections only from the inputs; never invent requirements, rules, data or numbers.
     Record gaps as open items (OI-nn) in §16 or as questions.
   - Every requirement row, rule and data attribute names the pack item id(s) it comes from.
   - Requirement ids: FR-<MOD>-NNN, rules BR-<MOD>-NNN, notifications NOT-<MOD>-NN, jobs JOB-<MOD>-NN,
     numbered in order; keep ids already used in validated chunks.
   - Technical statements stay out of this document; they belong in the HLD.
   - Quality wishes appear as business-language NFRs (§13) with the measure left empty and an open
     item if the user gave no number.

3. Working rules:
   - Customer-facing rule (PR-03): author is "{{AUTHOR}}"; do not mention AI, assistants, tools,
     models or prompts anywhere in the document.
   - Never edit or quote the approved master BRD; you were not given it.
   - Ask BA questions only when a section cannot be filled: at most 4, most important first, each
     with a recommended answer.
   - Keep the answer to the output contract below; no commentary.
   - FORMAT RULES FOR THE BLOCK (the page reads it as simple YAML; a slip here stops the page reading your answer):
   - Return exactly one block. Open it once with ```sia-chunk and close it once with ```. Nothing after the closing fence.
   - Every line of the markdown under `document: |` starts with two spaces, including the lines of tables, the lines inside code fences (for example a sequence diagram) and the closing fence of that code fence. Never start a document line at the left margin.
   - Write the lists under `sources`, `open_items`, `questions` and `anchor_changes` with "- " (a hyphen and a space), never "*".
   - Write each list entry on one line in braces, as in the example, and put text that contains a colon in double quotes.

OUTPUT CONTRACT – return exactly one fenced block and nothing else.

```sia-chunk
chunk: B
revision: "0.1"
document: |
  <the markdown for the sections of this chunk only, headings and tables as in the template>
sources:                                  # one entry per requirement, rule, notification, job, attribute DEFINED in this chunk; ids that are only cited (for example in the §15 traceability matrix) are not listed here
  - { id: FR-LMS-001, section: "§7.2", pack: [NT-0008], journey: [UJ-LMS-01], screen: [SCR-LMS-02] }
open_items:
  - { id: OI-01, question: <plain question>, owner: Product owner }
questions:
  - { id: Q1, section: "§7", question: <plain question>, recommended: <recommended answer> }
```
```

## SIA handling (for the page)

| Step | Action |
| --- | --- |
| 1 | If `questions` is not empty, show them to the Business analyst role with the recommended answers; run the chunk again with the answers. |
| 2 | Save the `document` text as a new revision of the sandbox file (chunks are merged in section order) with SMD front-matter: `code: PMS-BRD-M3-LMS`, `type: BRD`, `stage: 2`, `module: LMS`, `origin: sia`, `run: <RUN>`, `status: Draft`. |
| 3 | Coverage check from `sources`: each confirmed non-tech item must appear in at least one requirement, rule or attribute; each requirement must name at least one confirmed item. Chunk B cannot be validated while either check fails. |
| 4 | Show the chunk with its reviewer roles. Validate or Send back, recorded as person + role. Rework regenerates only this chunk, as a new revision. |
| 5 | Store the `sources` links in `run.yaml`. When a pack item changes, mark the chunks that use it "Needs regeneration" and block validation until they are regenerated. |
| 6 | Shadow run: for modules that already have an approved BRD, compare the SIA draft with the master (read-only): section and requirement counts, requirement coverage of the same UX screens. A quality score comes only from a separate review session (`smd-quality-review-prompt.md`). |
| 7 | Append one line per action to `sia/events.log` (`smd-conventions.md` §8 format). |
