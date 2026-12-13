---
smd-quality:
  id: QR-001
  type: quality-review
  rubric: RUB-TEMPLATE@1.0
  stage: 0
  documents:                     # templates carry no version of their own; pinned to the last commit that changed each file
    - { code: TPL-UX-JOURNEY-INDEX, version: "template", revision: "acf55e7", path: templates/01-ux/ux-journey-index-template.md }
    - { code: TPL-UX-SUMMARY, version: "template", revision: "acf55e7", path: templates/01-ux/ux-summary-template.md }
    - { code: TPL-BRD-ANCHOR, version: "template", revision: "05830ca", path: templates/02-brd/brd-anchor-template.md }
    - { code: TPL-BRD-MODULE, version: "template", revision: "05830ca", path: templates/02-brd/brd-module-template.md }
    - { code: TPL-BRD-SUP, version: "template", revision: "05830ca", path: templates/02-brd/brd-sup-template.md }
    - { code: TPL-HLD-PART01, version: "template", revision: "32949ac", path: templates/03-hld/hld-part01-architecture-and-design-template.md }
    - { code: TPL-HLD-PART01A, version: "template", revision: "05830ca", path: templates/03-hld/hld-part01a-principles-patterns-decisions-template.md }
    - { code: TPL-HLD-PART02-ANCHOR, version: "template", revision: "05830ca", path: templates/03-hld/hld-part02-anchor-functional-template.md }
    - { code: TPL-HLD-PART02-MODULE, version: "template", revision: "acf55e7", path: templates/03-hld/hld-part02-module-functional-template.md }
    - { code: TPL-HLD-PART02-SUP, version: "template", revision: "05830ca", path: templates/03-hld/hld-part02-sup-functional-template.md }
    - { code: TPL-HLD-PART03-ANCHOR, version: "template", revision: "05830ca", path: templates/03-hld/hld-part03-anchor-datamodel-template.md }
    - { code: TPL-HLD-PART03-MODULE, version: "template", revision: "05830ca", path: templates/03-hld/hld-part03-module-datamodel-template.md }
    - { code: TPL-HLD-PART03-SUP, version: "template", revision: "05830ca", path: templates/03-hld/hld-part03-sup-datamodel-template.md }
    - { code: TPL-STD, version: "template", revision: "8d90e3e", path: templates/04-standards/standard-template.md }
  reviewer_tool: "Claude Opus 5.5 (claude-opus-5-5), Claude app session linked to the repo"
  runs: [78.8]
  variance: null
  date: 2026-12-13
  score: 78.8
  band: Pass
  knockouts: []
  by_module: null                # templates are not module-specific
  confirmed_by: "Rajesh Verma, 2026-12-13"
  previous: { id: null, score: null }
  rules:
    - { id: TPL-R01, score: 4, weight: 15, critical: true, evidence: "templates/01-ux (2), 02-brd (anchor, module, sup), 03-hld (Part01, Part01a, Part02 anchor/module/sup, Part03 anchor/module/sup), 04-standards (1)", rationale: "All 14 planned document types have a template", confidence: High }
    - { id: TPL-R02, score: 2, weight: 15, evidence: "BRD anchor §9–§13, BRD module §11–§16, Part03 anchor §5–§8: table headers only; Part02 module §3.2.1 has guidance blocks and worked rows", rationale: "Guidance and examples are rich in Part02 module, Part01 and the standard template, but many BRD and Part03 sections are bare tables; no template marks which sections are mandatory. Torn between 2 and 3; took 2 because the 'mandatory' marking is absent everywhere", confidence: Medium }
    - { id: TPL-R03, score: 3, weight: 15, critical: true, evidence: "Document ID line and §1.1/§1.2 tables in all 12 BRD, HLD and standard templates; UX journey index and UX summary have a field table (Version, Status) only", rationale: "Full document control in 12 of 14 templates; the two UX templates lack Document ID and revision history, and the UX summary has no review-approval table", confidence: High }
    - { id: TPL-R04, score: 3, weight: 15, evidence: "BRD anchor template §2.5 (FR, BR, VR, NFR, NOT, JOB, UJ, SCR with examples); Part02 module §3.1.5 (<MOD>0010) and §3.2.1.5.5 (API-<MOD>-01); standard template §7 (OI-STD-<CODE>-01)", rationale: "Most ID types defined with examples and used the same way; INT ids and a general OI format are not defined (BRD §7 and every Open items table use a free 'Id' column), and API ids are not in the central conventions table", confidence: Medium }
    - { id: TPL-R05, score: 4, weight: 15, evidence: "BRD module §15, BRD SUP §13, BRD anchor §11 roll-up; Part02 module §3.2.1.3 Requirement traceability; Part02 anchor §9 Requirement coverage; UX summary 'User journeys' field and §6 rule table", rationale: "Structured traceability tables at UX, BRD and HLD layers", confidence: High }
    - { id: TPL-R06, score: 4, weight: 10, evidence: "BRD anchor §8, module §13, SUP §8 and §12; Part02 module §3.2.1.5.8 and §3.2.1.5.9, §4.1; Part03 module §3.1 Data classification; Part01 §9, §10.8, §16", rationale: "NFR, security, privacy, audit and notification prompts are present wherever they apply", confidence: Medium }
    - { id: TPL-R07, score: 2, weight: 10, evidence: "Status lists: Part02 module guidance (Draft/In review/Approved/Deferred), Part02 SUP (+Moved), Part03 anchor/module/SUP (Draft/In review/Approved/Removed/Moved), UX summary (Draft); text-version table rule stated in Part02 anchor, Part03 anchor/module/SUP and Part01 §5.1, §5.2, §2.2 only", rationale: "The anchor + module + SUP pattern is consistent for BRD, Part02 and Part03, but the status vocabulary differs by template family and the text-version rule is missing from the BRD, UX, Part02 module and Part02 SUP templates, which all contain diagrams", confidence: High }
    - { id: TPL-R08, score: 3, weight: 5, evidence: "Part02 module §3.2.1 guidance (technology-neutral); Part03 anchor guidance on engine-specific types; Part02 module §4.2 API inventory (8 header columns, 7 separator cells); Part01a §2 repeated phrase 'For each row, record'", rationale: "Neutral, clearly placeholdered and mostly quick to fill; minor defects (a malformed table, a duplicated phrase) and Part01a is long to complete", confidence: Medium }
  findings:
    - { id: QF-001, source: TPL-BRD-ANCHOR, target: null, rule: TPL-R02, category: Ambiguous, severity: Medium, summary: "Templates do not mark which sections are mandatory, and many BRD and Part03 sections (e.g. BRD anchor §9–§13, Part03 anchor §5–§8) have no guidance text or example row", owner: "Enterprise Architect", due: null, status: Open }
    - { id: QF-002, source: TPL-HLD-PART02-MODULE, target: null, rule: TPL-R07, category: Inconsistent, severity: Medium, summary: "Status values differ across template families (Part02: Draft/In review/Approved/Deferred; Part02 SUP adds Moved; Part03: Removed/Moved, no Deferred; UX: Draft only); no single list of Draft, In review, Approved, Deferred, Moved, Removed", owner: "Enterprise Architect", due: null, status: Open }
    - { id: QF-003, source: TPL-BRD-MODULE, target: null, rule: TPL-R07, category: Inconsistent, severity: Low, summary: "Text-version table under every diagram is required in Part01, Part02 anchor and Part03 templates but not in the BRD (process, state diagrams), UX (navigation map), Part02 module and Part02 SUP (process, ER, sequence diagrams) templates", owner: "Enterprise Architect", due: null, status: Open }
    - { id: QF-004, source: TPL-UX-SUMMARY, target: null, rule: TPL-R03, category: Missing, severity: Medium, summary: "UX journey index and UX summary templates have no Document ID and no revision history; the UX summary template has no review-approval table", owner: "UX designer", due: null, status: Open }
    - { id: QF-005, source: TPL-BRD-ANCHOR, target: null, rule: TPL-R04, category: Missing, severity: Low, summary: "No ID format defined for integrations (INT) or for open items in BRD and HLD templates; BRD anchor §2.5 does not list API or function ids", owner: "Business analyst", due: null, status: Open }
    - { id: QF-006, source: TPL-HLD-PART02-MODULE, target: null, rule: TPL-R08, category: Inconsistent, severity: Low, summary: "Part02 module template §4.2 API inventory table has 8 header columns but 7 separator cells; Part01a template §2 repeats 'For each row, record'", owner: "Enterprise Architect", due: null, status: Open }
    - { id: QF-007, source: TPL-HLD-PART01A, target: null, rule: null, category: Out-of-scope, severity: Medium, summary: "Part01a template catalogue group R ('AI-assisted delivery', AP-AI-01..05) describes how artifacts are produced; documents built from it would describe the delivery method, which project rule PR-03 excludes from customer-facing documents", owner: "Enterprise Architect", due: null, status: Open }
---

# QR-001 – Quality Review Score – RUB-TEMPLATE v1.0 – 13 Dec 2026

Unit: `templates/**` excluding `templates/00-prompt/**` (14 templates). Single run (not gate-grade).

## Rule-by-rule

| Rule | Weight | Critical | Score | Weighted (score ÷ 4 × weight) |
|---|---|---|---|---|
| TPL-R01 Template set complete | 15 | yes | 4 | 15.00 |
| TPL-R02 Mandatory sections, guidance, example | 15 | | 2 | 7.50 |
| TPL-R03 Document control | 15 | yes | 3 | 11.25 |
| TPL-R04 ID conventions | 15 | | 3 | 11.25 |
| TPL-R05 Traceability built in | 15 | | 4 | 15.00 |
| TPL-R06 NFR, security, privacy, audit prompts | 10 | | 4 | 10.00 |
| TPL-R07 Consistency across templates | 10 | | 2 | 5.00 |
| TPL-R08 Technology-neutral and usable | 5 | | 3 | 3.75 |
| **Total** | **100** | | | **78.75** |

## Arithmetic

Score = 78.75 ÷ 100 × 100 = **78.8** (1 decimal).
Knockouts: critical rules TPL-R01 = 4 and TPL-R03 = 3, both ≥ 2 → none.
Band: 78.8 ≥ 75 (pass threshold) → **Pass**.

## Findings by severity

Critical 0 · High 0 · Medium 4 (QF-001, QF-002, QF-004, QF-007) · Low 3 (QF-003, QF-005, QF-006).

## Notes

- `previous`: no earlier record for RUB-TEMPLATE exists.
- by_module is not applicable: the templates are not module-specific.
