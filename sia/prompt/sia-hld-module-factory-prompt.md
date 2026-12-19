# Prompt – SIA Artifact factory: module HLD (Part02 Functional and Part03 Data Model, one review chunk at a time)

> Guidance (internal working file)
> - Wraps the project's own prompt templates `templates/00-prompt/hld-part02-mN-mod-functional-prompt-template.md` and `templates/00-prompt/hld-part03-mN-mod-datamodel-prompt-template.md`. They define the context to load, the design-question rules (at most 4 per round, recommended answer first) and the review order. SIA keeps all of it and adds the sandbox rules, the requirement packs and a machine-readable output. Same pattern as `sia-brd-module-factory-prompt.md`.
> - One module HLD is two documents. Run **Part02 Functional first**, then **Part03 Data Model**, because the data model records what each function reads and writes. Run once per chunk; a chunk starts only after the previous one is validated, unless the user chooses to continue.
>   - Part02: **F-A** §1–§2 and §3.1 (preread) · **F-B** §3.2, one system function (or a few small ones) per run · **F-C** §4–§5 (NFR summary, API, event, job and error inventories, appendix).
>   - Part03: **D-A** §1–§2 (document control, references, entity list) · **D-B** §3, one entity per run · **D-C** §4–§6 (ER diagram, volumetrics and retention, appendix).
> - SIA computes everything numeric (volumes, coverage, projections) and passes it in. The LLM copies it and never recalculates.
> - **Upstream is the SIA BRD draft, not the approved BRD** (decision: use r0.8). Where that draft leaves a gap (for example an NFR without a target), the HLD records an open item. It never fills the gap from memory or from the approved set.
> - Technical items from the requirement pack are the main input here (in the BRD they were awareness only).
> - Prompts are internal; the customer-facing rule (PR-03) applies to the document produced.
> - Open decision for the product owner (default shown): other modules' approved HLD as a pattern for depth and wording – default **not given**, so the draft shows what the template and shared documents alone produce. Set `{{PATTERN_HLD}}` to a path only if you decide otherwise.

| Field | Value |
| --- | --- |
| Produces | `sia/runs/<RUN>/docs/03-hld/<PRJ>-HLD-Part02-M<n>-<MOD>-Functional-r<x.y>.md` and `…-HLD-Part03-M<n>-<MOD>-Datamodel-r<x.y>.md` (sandbox; new revision file each time) |
| Templates | `templates/03-hld/hld-part02-module-functional-template.md`, `templates/03-hld/hld-part03-module-datamodel-template.md` |
| Based on | `templates/00-prompt/hld-part02-mN-mod-functional-prompt-template.md`, `templates/00-prompt/hld-part03-mN-mod-datamodel-prompt-template.md` |
| Reviewers | Per the template's §1.2 for each document; the page offers Enterprise architect, Architect, Dev lead, DBA (data model) |
| Status | Draft v0.1 |

## Prompt

```text
Project: {{PROJECT_NAME}} – SIA sandbox run {{RUN}}. Document: {{DOC_PATH}}  (new revision {{REVISION}}).
We are drafting the HLD {{PART}} for the {{MODULE}} module, review chunk {{CHUNK}} ({{CHUNK_SECTIONS}}).
Template: {{HLD_TEMPLATE_TEXT}}

1. Inputs (read, do not summarise back to me):
   - The {{MODULE}} module BRD draft, revision {{BRD_REVISION}} – the requirements to design for
     (§4 access, §6 status lifecycle, §7 requirements, §8 rules, §9 data, §10 notifications,
     §11 integrations, §13 NFRs, §15 traceability, §16 open items):
     {{MODULE_BRD_TEXT}}
   - UX journey index and UX summaries for {{MODULE}}:
     {{UX_INDEX_AND_SUMMARIES}}
   - Confirmed tech requirement pack items that apply to {{MODULE}} (stack, security, deployment, data):
     {{TECH_ITEMS}}
   - Confirmed non-tech pack items for {{MODULE}} (for traceability only):
     {{NONTECH_ITEMS}}
   - Vision volumes, computed by SIA (copy exactly):
     {{VOLUME_TABLE}}
   - Shared design documents, reference only (conventions, ids, index, principles, ADR register) –
     do not repeat their content:
     {{SHARED_HLD_EXTRACT}}   (Part01 architecture, Part01a principles and ADRs, Part02 anchor, Part03 anchor)
   - BRD anchor (glossary, roles, cross-module rules, system-wide NFRs):
     {{BRD_ANCHOR_EXTRACT}}
   - Previously validated chunks of this document and, for Part03, the validated Part02 module
     document (what each function reads and writes): {{VALIDATED_CHUNKS}}
   - Pattern from another module's HLD (only if the product owner supplied one): {{PATTERN_HLD}}

2. Approach:
   - Draft only the sections of chunk {{CHUNK}}. Keep the template's headings, numbering and tables.
   - Part02: each system function chapter follows the template's per-function structure (purpose,
     trigger and conditions; actor and data scope; requirement traceability; navigation and
     prototype; solution approach; notes). Function ids <MOD>0010, 0020, … in order; API ids
     API-<MOD>-nn, jobs JOB-<MOD>-nn, events and error codes as the Part02 anchor defines.
     Reference BRD and UX ids instead of restating them. Every API reference reads
     [API-<MOD>-nn : METHOD /ctx/resource (Purpose : …)]. Designs stay technology-neutral.
   - Part03: columns are defined only in this document; business statuses stay in the BRD (§6) and
     only their technical handling is designed; database per service, no foreign keys across
     services (key-reference policy, D-201); sample data per scenario in the appendix.
   - Fill sections only from the inputs; never invent requirements, rules, data, numbers or design
     decisions. Record gaps as open items in the document's open-items section or as questions.
   - Every function, API, job, event, entity and column names the BRD id(s) it realises
     (FR / BR / VR / NFR) and the UX ids it serves. A function with no BRD id is allowed only when it is a
     shell or platform function the shared documents mark as cross-cutting.
   - Every BRD rule and every NFR must have a home: a named function (validation and error handling)
     or job for a rule, and a design approach with a measurable target for an NFR. Where the BRD gives
     no target, keep the BRD's open item, write no number, and add a design open item.
   - Keep ids already used in validated chunks; never renumber.

3. Working rules:
   - Customer-facing rule (PR-03): author is "{{AUTHOR}}"; do not mention AI, assistants, tools,
     models or prompts anywhere in the document.
   - Never read, edit or quote the approved HLD for {{MODULE}} (Part02 or Part03); you were not given it.
   - Ask design questions only when a section cannot be filled: at most 4, most important first,
     each with a recommended answer.
   - Any change the shared documents would need (new convention, integration, prefix, index entry)
     is listed under `anchor_changes`; do not edit them.
   - Keep the answer to the output contract below; no commentary.
   - FORMAT RULES FOR THE BLOCK (the page reads it as simple YAML; a slip here stops the page reading your answer):
   - Return exactly one block. Open it once with ```sia-chunk and close it once with ```. Nothing after the closing fence.
   - Every line of the markdown under `document: |` starts with two spaces, including the lines of tables, the lines inside code fences (for example a sequence diagram) and the closing fence of that code fence. Never start a document line at the left margin.
   - Write the lists under `sources`, `open_items`, `questions` and `anchor_changes` with "- " (a hyphen and a space), never "*".
   - Write each list entry on one line in braces, as in the example, and put text that contains a colon in double quotes.
   - Every `sources` entry has a `kind`: function, api, job, event or entity. Chunk F-C holds sections, not ids: list one entry per sub-section, as { id: "§4.1", kind: section, brd: [NFR-LMS-01] }; brd may be empty for an inventory or the appendix.
   - An event already listed in the event catalogue of chunk F-A (§3.1.4) is cited by the function chapter that emits it; list it under `sources` of that chapter without renaming it.

OUTPUT CONTRACT – return exactly one fenced block and nothing else.

```sia-chunk
part: Part02
chunk: F-B
revision: "0.1"
document: |
  <the markdown for the sections of this chunk only, headings and tables as in the template>
sources:                                  # one entry per function, API, job, event, entity DEFINED in this chunk; ids only cited are not listed
  - { id: LMS0010, kind: function, section: "§3.2.1", brd: [FR-LMS-001, BR-LMS-003], ux: [SCR-LMS-01], pack: [T-0007] }
  - { id: API-LMS-01, kind: api, section: "§3.2.1.5", brd: [FR-LMS-001], ux: [], pack: [] }
open_items:
  - { id: OI-01, question: <plain question>, owner: Enterprise architect }
questions:
  - { id: Q1, section: "§3.2", question: <plain question>, recommended: <recommended answer> }
anchor_changes:
  - { document: Part02 anchor, change: <what would need to be added>, reason: <why> }
```
```

## SIA handling (for the page)

| Step | Action |
| --- | --- |
| 1 | If `questions` is not empty, show them to the Enterprise architect (Part03: DBA) role with the recommended answers; run the chunk again with the answers. |
| 2 | Save the `document` text as a new revision of the sandbox file (chunks merged in section order) with SMD front-matter: `code: PMS-HLD-Part02-M3-LMS-Functional` (or `…Part03-M3-LMS-Datamodel`), `type: HLD`, `stage: 3`, `module: LMS`, `origin: sia`, `run: <RUN>`, `status: Draft`. |
| 3 | Coverage check from `sources` against the BRD revision named in the run: each BRD requirement, rule and NFR of the module appears in at least one function, API, job, entity or NFR approach; each function and API names at least one BRD id or is marked cross-cutting. This is the same check as the BRD-to-HLD gap rubric (coverage, orphans); F-C and D-C cannot be validated while it fails. |
| 4 | Show the chunk with its reviewer roles. Validate or Send back, recorded as person + role. Rework regenerates only this chunk, as a new revision. |
| 5 | Store the `sources` links in `run.yaml`. When the BRD revision or a pack item changes, mark the chunks that use it "Needs regeneration" and block validation until they are regenerated. |
| 6 | `anchor_changes` are shown to the product owner as a list; SIA edits no shared document. They are the input to the later consolidation of the two sets. |
| 7 | Shadow run: for a module that already has an approved HLD, compare the SIA draft with it (read-only): section, function, API and entity counts, and BRD coverage. A quality score comes only from a separate review session (`smd-quality-review-prompt.md` with RUB-HLD and GAP-BRD-HLD, or `sia-shadow-review-prompt.md` with the rubric changed). |
| 8 | Append one line per action to `sia/events.log` (`smd-conventions.md` §8 format). |
