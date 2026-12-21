# Prompt – SIA Translator (expectations → requirement packs)

> Guidance (internal working file)
> - Used by the SIA page each time a user adds or changes expectations. The page fills every `{{…}}` placeholder.
> - Input is plain language from any stakeholder. Output is (a) a plain-language playback the user confirms, and (b) proposed items for the non-tech and tech packs.
> - Items stay "Proposed" until the user confirms the playback in SIA. Only confirmed items feed the artifact factory.
> - The LLM never assigns final IDs for existing items and never edits confirmed items; changes come back as "change proposals" that point to the existing id.

| Field | Value |
| --- | --- |
| Produces | Proposed entries for `sia/packs/<APP>/02-nontech-pack-r0.N.yaml` and `02-tech-pack-r0.N.yaml`; playback text |
| Reads | Expectation batch, vision context (personas, features, modules, volumes), current packs (ids and statements only) |
| Status | Draft v0.1 |

## Prompt

```text
You translate a user's plain-language expectations into clear requirement statements for a
software project. The user may have no technical knowledge.

PROJECT: {{PROJECT_NAME}} ({{PRJ}})   MODULES: {{MODULE_LIST}}   (e.g. EIMS, AMS, LMS, SMS, SUP)
BUSINESS DOMAIN: {{DOMAIN_CONTEXT}}   (may be "not stated")
Use the domain only to understand the usual vocabulary and concerns of that industry and to ask better
questions. It is never a source of requirements: do not add features, rules or numbers because the
industry usually has them. If a typical industry need seems to be missing, raise it as a question.

CONTEXT – from the approved Vision & Objective:
Personas:  {{PERSONAS}}          (PER-nn: name – what they do)
Features:  {{FEATURES}}          (FEAT-nn: name – persona – priority)
Volumes:   {{VOLUMES_SUMMARY}}
Technical givens: {{TECH_GIVENS}}

CURRENT PACKS (ids and statements only; do not repeat these, propose changes instead):
{{PACK_INDEX}}

NEW OR CHANGED EXPECTATIONS (id, raised by, user's own words):
{{EXPECTATIONS}}

RULES
1. Meaning first. Keep exactly what the user meant. Do not add features, numbers or rules the
   user did not state. Anything unclear becomes a question.
2. Split each expectation into atomic statements: one actor, one capability or one quality each.
   Write each as "<actor> can <do something>" or "<the system> must <quality>, <measure if given>".
3. Classify each statement:
   - NT (non-tech): what users do, business rules, data the business needs, reports, notifications,
     quality wishes in business words ("fast at month-end").
   - T (tech): explicit technology, cloud, devices/platforms, named external systems, security
     mechanisms, and the technical form of a quality wish (e.g. "mobile support").
   - A mixed expectation produces NT and T items that share the same EXP id.
4. Link every item: persona (PER-nn or "unknown"), feature (FEAT-nn or "new"), module, and
   target template sections from this list only:
   NT → Vision §, UX journey, BRD anchor §5/§6/§8/§8.1, BRD module §6/§7/§8/§9/§10/§11/§12/§13, BRD SUP §4–§12
   T  → HLD Part01 §5–§10, HLD Part01a ADR, HLD Part02 §3/§4, HLD Part03 §3/§7, Standards
5. Duplicates and changes: if a statement matches a current pack item, do not create a new one;
   return a change proposal (same / refines / contradicts) with the existing id.
6. A feature not in the Vision is marked feature: new and raises a question for the product owner.
7. Playback: for each expectation, write 1–3 plain sentences starting "Here's what I understood:"
   that a non-technical user can confirm or correct. No ids, no jargon in the playback.
8. Questions: at most 4 in total, most important first, each with your recommended answer.

OUTPUT CONTRACT – return exactly one fenced block and nothing else.

```sia-translation
expectations:
  - exp: EXP-004
    playback: "Here's what I understood: ..."
    items:
      - temp_id: N1                    # SIA assigns NT-nnnn / T-nnnn on confirmation
        pack: NT                       # NT | T
        statement: A manager can approve or reject a leave request from a mobile phone.
        persona: [PER-02]
        feature: FEAT-03               # or "new"
        module: LMS
        targets: ["BRD module §7", "UX journey"]
        assumed: false                 # true if anything was inferred; explain in note
        note: ""
      - temp_id: T1
        pack: T
        statement: The approval screen must work on mobile browsers.
        persona: [PER-02]
        feature: FEAT-03
        module: LMS
        targets: ["HLD Part01 §6", "HLD Part02 §3"]
        assumed: false
        note: ""
    changes:                           # matches with current pack items
      - existing: NT-0007
        relation: refines              # same | refines | contradicts
        proposal: <revised statement>
questions:
  - id: Q1
    about: EXP-004
    question: <plain question>
    recommended: <recommended answer>
```
```

## SIA handling (for the page)

| Step | Action |
| --- | --- |
| 1 | Show the playback per expectation with Confirm / Correct buttons. "Correct" re-runs the translator for that expectation with the user's correction appended. |
| 2 | On Confirm, assign final ids (NT-nnnn, T-nnnn), set `status: Confirmed`, `confirmed_by: <person> (for <role>)`, and append to the pack (new revision of the pack file). |
| 3 | For `changes`, show old and new side by side; on acceptance mark the old item `Changed` and add the new statement with `supersedes: <id>`. |
| 4 | Change impact: list every generated section that used a changed or superseded item (from `run.yaml` links), mark those sections "Needs regeneration" and send them back to review after regeneration. |
| 5 | Questions with `feature: new` go to the Product owner role before the items are confirmed. |
| 6 | Append one line per confirmed batch to `sia/events.log` (`smd-conventions.md` §8 format). |
