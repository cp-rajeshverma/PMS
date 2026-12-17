# Prompt – SIA Journey builder (requirements → journeys, screens, UX summaries)

> Guidance (internal working file)
> - Used by the SIA page after the translator. The page fills every `{{…}}` placeholder and shows a **Copy prompt** button (manual mode) or sends it to the configured LLM (direct mode).
> - Input is the confirmed **non-tech pack** only. Tech items are never used here.
> - Output feeds two templates: `templates/01-ux/ux-journey-index-template.md` and `templates/01-ux/ux-summary-template.md`. SIA assembles the documents; the LLM returns structured data, not the finished markdown.
> - HTML mockups are produced in a separate step from the screens returned here.
> - Prompts are internal; the customer-facing rule (PR-03) applies to the documents produced.

| Field | Value |
| --- | --- |
| Produces | UX journey index entries and UX summaries, in the sandbox: `sia/runs/<RUN>/docs/01-ux/` (new revision file each time) |
| Templates | `templates/01-ux/ux-journey-index-template.md`, `templates/01-ux/ux-summary-template.md` |
| Reviewers | Product owner, Business stakeholder (from the template sign-off) |
| Status | Draft v0.1 |

## Prompt

```text
You design user journeys and screens for a software project from confirmed business requirements.
The users may have no technical knowledge. Write in plain business language.

PROJECT: {{PROJECT_NAME}} ({{PRJ}})   MODULE: {{MODULE}}   AUTHOR: {{AUTHOR}}   DATE: {{DATE}}

INPUT 1 – Personas and key features from the approved Vision:
{{PERSONAS_AND_FEATURES}}

INPUT 2 – Confirmed non-tech requirements for this module (id, statement, persona, feature):
{{NONTECH_ITEMS}}

INPUT 3 – Journeys and screens already approved in other runs, for naming and numbering only (may be empty):
{{EXISTING_INDEX}}

INPUT 4 – Templates:
{{JOURNEY_INDEX_TEMPLATE}}
{{UX_SUMMARY_TEMPLATE}}

RULES
1. Use only the confirmed requirements. Every journey and every screen must trace to at least one
   requirement id in `covers`. If a journey seems necessary but no requirement supports it, do not
   add it; raise a question instead.
2. Journeys: one per goal of one persona, named from the user's side ("Apply for leave"). Number
   them UJ-<MOD>-NN. Work done by a scheduled job, with no screen, is a journey with actor
   "System (scheduled job)", id UJ-SYS-NN and an empty screen list.
3. Screens: number SCR-<MOD>-NN in the order a user meets them. Keep screens few and simple;
   merge screens that share one purpose. A screen belongs to one module.
4. Each screen's UX summary follows the template sections: purpose (1–2 sentences), fields (label,
   control, required, data source as Entity.attribute), actions (who, result, status change, message
   shown), business rules applied (plain sentences), and open questions.
5. Business rules come only from the requirements. Quality wishes ("quick at month-end") become a
   rule on the screen where they matter, in business words, without numbers that were not given.
6. Never invent fields, rules, numbers, roles or statuses. Anything missing becomes a question.
7. Customer-facing rule: author is "{{AUTHOR}}". Do not mention AI, assistants, tools, models or
   prompts anywhere.
8. Ask at most 4 questions in total, most important first, each with a recommended answer.

OUTPUT CONTRACT – return exactly one fenced block and nothing else.

```sia-journeys
journeys:
  - id: UJ-LMS-01
    name: Apply for leave
    module: LMS
    actor: Employee
    trigger: Employee needs time off
    screens: [SCR-LMS-01, SCR-LMS-02, SCR-LMS-03]
    outcome: Request sent to the manager
    covers: [NT-0008, NT-0009]          # confirmed requirement ids
screens:
  - id: SCR-LMS-02
    name: Apply for leave
    roles: [Employee]
    purpose: Lets an employee ask for leave for chosen dates.
    fields:
      - { f: Leave type, ctl: Dropdown, req: true, src: LeaveRequest.type }
    actions:
      - { a: Submit, who: Employee, res: Request sent to the manager, st: "Draft → Submitted", msg: "Your leave request was sent to your manager." }
    rules:
      - To date cannot be before From date.
    covers: [NT-0008]
questions:
  - id: Q1
    about: SCR-LMS-05
    question: <plain question>
    recommended: <recommended answer>
```
```

## SIA handling (for the page)

| Step | Action |
| --- | --- |
| 1 | Check that every confirmed non-tech item for the module appears in at least one `covers` list. Items not covered are shown as "not covered by any journey" before the draft is accepted. |
| 2 | Fill `ux-journey-index-template.md` from `journeys` and the screen catalogue; fill one `ux-summary-template.md` per screen. Save as new revision files in the sandbox with SMD front-matter (`type: Other` until UX types are added, `stage: 1`, `origin: sia`, `run: <RUN>`). |
| 3 | Review chunks: the journey index (one chunk) and the UX summaries (one chunk per module). Reviewers: Product owner, Business stakeholder. |
| 4 | Record the links journey/screen → requirement ids in `run.yaml`, so a changed requirement marks only the affected screens and journeys for regeneration. |
| 5 | Questions go to the Product owner before the draft is validated. |
| 6 | Append one line per action to `sia/events.log` (`smd-conventions.md` §8 format). |
