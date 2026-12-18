# Execute prompt – SIA module HLD, LMS, Part02 Functional, chunk F-A (first run)

> Guidance (internal working file)
> - Short message that runs `sia/prompt/sia-hld-module-factory-prompt.md` for LMS in a **new session**. All instructions stay in that prompt; this file only says where the inputs are, because the SIA page does not fill the HLD placeholders yet.
> - Decisions behind it: upstream is the SIA BRD draft r0.8 (not the approved BRD); Part02 uses `templates/03-hld/hld-part02-module-functional-template.md`, Part03 uses `templates/03-hld/hld-part03-module-datamodel-template.md`; no pattern HLD from another module is given.
> - For the next chunks (F-B, F-C, then Part03 D-A, D-B, D-C) copy the block, change the chunk, the part and the revision, and add the validated chunks to the inputs.
> - Use a session that did not write the HLD prompt, so that session can still review the result later.

```text
Project: Payroll Management System (PMS) POC – repo folder D:\POC\PMS (git, main branch).
Task: SIA run RUN-001, LMS module, HLD Part02 Functional Design, review chunk F-A (§1–§2 and §3.1), revision 0.1.

Please connect my folder D:\POC\PMS, read sia/prompt/sia-hld-module-factory-prompt.md and carry out the
prompt in its "Prompt" code block exactly as written. The SIA page does not fill the placeholders for this
step, so read the inputs yourself from these files (highest revision where several exist):

  {{PROJECT_NAME}} Payroll Management System; {{RUN}} RUN-001; {{MODULE}} LMS; {{PART}} Part02; {{CHUNK}} F-A;
  {{AUTHOR}} Rajesh Verma (Enterprise Architect); {{REVISION}} 0.1;
  {{DOC_PATH}} sia/runs/RUN-001/docs/03-hld/PMS-HLD-Part02-M3-LMS-Functional-r0.1.md
  {{HLD_TEMPLATE_TEXT}} templates/03-hld/hld-part02-module-functional-template.md
  {{MODULE_BRD_TEXT}} / {{BRD_REVISION}} sia/runs/RUN-001/docs/02-brd/PMS-BRD-M3-LMS-r0.8.md (revision 0.8)
                      and its sidecar sia/runs/RUN-001/docs/02-brd/PMS-BRD-M3-LMS-sources-r0.8.yaml
  {{UX_INDEX_AND_SUMMARIES}} sia/runs/RUN-001/docs/01-ux/PMS-UXJ-LMS-r0.3.md and PMS-UXS-LMS-r0.3.md
  {{TECH_ITEMS}} sia/packs/PMS/02-tech-pack-*.yaml (highest revision), items that apply to LMS
  {{NONTECH_ITEMS}} sia/packs/PMS/02-nontech-pack-*.yaml (highest revision), LMS items, for traceability only
  {{VOLUME_TABLE}} the volumetrics table in §13 of the BRD draft; copy it, do not recalculate
  {{SHARED_HLD_EXTRACT}} docs/03-hld/PMS-HLD-Part01-Architecture-and-Design.md, PMS-HLD-Part01a-Principles-Patterns-Decisions.md,
                      PMS-HLD-Part02-Functional.md (anchor), PMS-HLD-Part03-Datamodel.md (anchor) – reference only
  {{BRD_ANCHOR_EXTRACT}} docs/02-brd/PMS-BRD.md – reference only
  {{VALIDATED_CHUNKS}} none yet;  {{PATTERN_HLD}} none

Do not read: docs/03-hld/PMS-HLD-Part02-M3-LMS-Functional.md, PMS-HLD-Part03-M3-LMS-Datamodel.md,
the module HLD documents of other modules, docs/00-prompt/, memory/quality/, sia/runs/RUN-001/reviews/.

Working rules:
- Follow CLAUDE.md and memory/project/project-rules.md (PR-01 to PR-05).
- Work on my files on my computer (device shell), not by copying them to the cloud. Keep scratch files in $HOME.
- If `questions` is not empty, return the sia-chunk block and stop; write nothing until I answer.
- If it is empty: write the `document` text to {{DOC_PATH}} with the SMD front matter the prompt lists
  (status Draft), and the `sources` to a sidecar next to it (…-sources-r0.1.yaml, same form as the BRD sidecar),
  then return the sia-chunk block. Do not edit run.yaml, sia/events.log, the shared documents or any
  other file under docs/, smd/ or sia/ (the SIA page registers the chunk later).
- Never delete any file without first listing exactly which files and asking my consent. If git leaves
  .lock or tmp_obj files: list them, ask once for delete permission on D:\POC\PMS, then remove only those.
- Commit the two new files locally (message: "sia: HLD Part02 LMS chunk F-A r0.1 draft"); I do the git push.
  Do not stage or commit the _bmad_sia_delme files.
- PR-04: take the usage reading yourself after the commit and append the rows as the usage README says
  (stage 3, activity "SIA HLD draft").
- Keep the report under 10 lines: what was drafted, open items, questions, files written.
```
