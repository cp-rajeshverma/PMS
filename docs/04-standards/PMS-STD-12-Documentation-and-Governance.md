# PMS – Standard: Documentation, Traceability and Delivery Governance

Document ID: PMS-STD-12-DOC-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 22 rules; OI-P01a-17 (definition of done, 8 points) resolved; id traceability in pull requests, commits and tests decided |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-209); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-209); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules for how PMS documents are written, reviewed, approved and kept, how requirements are traced to design, code and tests, and how each delivery step is governed: gates, decisions, deviations and the definition of done. It serves OBJ-05 and OBJ-06 (D-61) and KPI-05, and is followed by everyone who writes, reviews or approves a PMS artifact.

**Inputs.** PMS-HLD-Part01 §1, §2.1, §3, PMS-HLD-Part01a group DG and AP-GOV-01 to AP-GOV-08, the standing project rules and their decisions (D-17, D-54, D-60, D-116), the decision log, D-95 (prompt pairs) and D-108.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Documents

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DOC-01 | Every PMS document must be a markdown file in the repository, in the folder of its set (`docs/01-ux`, `02-brd`, `03-hld`, `04-standards`), with a document id, a version and revision history, an approval table and a list of its reference documents. | AP-GOV-08, AP-DG-02; Part01 §1, §2.1 | Review | all |
| STD-DOC-02 | A document must be written from its approved template in `templates/`; a change to a template needs a decision. | D-95, D-108 | Review | all |
| STD-DOC-03 | A document must state its inputs and cite the requirement and decision ids it implements; it must not state a requirement or design that no input or decision supports. | AP-DG-02; KPI-05 | Review | all |
| STD-DOC-04 | The author of a customer-facing document must be a named, accountable person with the role; the document must not name delivery tools or automated assistants as authors, users or sources. | D-60 | Review | all |
| STD-DOC-05 | A diagram must have a text version (a table) in the same document, and a diagram in a document must pass the syntax check of its tool before the document is approved. | Part01 §2.1 | Review, Pipeline | all |
| STD-DOC-06 | An id (function, API, event, rule, decision, open item, standard rule) must be unique, follow the id scheme of its anchor document, and never be reused; a retired id must be marked, not deleted. | AP-GOV-04; Part02 anchor §4 | Review, Pipeline | all |
| STD-DOC-07 | An open item must carry an id, an owner (a role) and a due date or milestone; when it is closed the document must say by which decision. | Part01a §7 | Review | all |

### 3.2 Review, decisions and gates

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DOC-08 | Every document must be reviewed section by section and approved by its accountable owner, and each approval must be recorded in the decision log. | AP-DG-01; D-116 | Review | all |
| STD-DOC-09 | A delivery step may be closed only at its gate: a review record with the reviewers' names, the findings, the decision and the decision-log id. | AP-GOV-02, AP-GOV-06; OBJ-05; KPI-05 | Review | all |
| STD-DOC-10 | Every significant decision must be entered in the decision log with the next free D-id, the date, the area and the reasoning; an ADR file follows the triggers of STD-ARCH-03. | AP-GOV-03; STD-ARCH-02, 03 | Review | all |
| STD-DOC-11 | After a set of documents is complete, a consistency check across the set must be done and its findings recorded and closed before the gate. | D-195 | Review | all |
| STD-DOC-12 | The delivery dashboard (SDLC monitoring) must be refreshed after each outcome and before each gate. | D-96; AP-GOV-06 | Review | all |

### 3.3 Traceability (KPI-05)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DOC-13 | A requirement must be traceable BRD to design to code to test by ids: BRD ids (FR, BR, VR, NFR, INT, JOB), function ids, API ids, event ids and rule ids. | AP-GOV-04; KPI-05 | Review, Pipeline | all |
| STD-DOC-14 | A pull request title must start with the function id (for example `EIMS0020`) and its description must list the BRD ids the change covers; a commit message should start with the same function id. | AP-GOV-04; STD-COD-21 | Review, Pipeline | all |
| STD-DOC-15 | A test must name the function, API and rule ids it covers (STD-TEST-07). | AP-GOV-04; STD-TEST-07 | Test | all |
| STD-DOC-16 | A traceability extract (requirement, function, API, test, result) must be produced for every release from these ids and kept in the release record. | AP-GOV-04; STD-DEVOPS-24 | Pipeline, Review | all |

### 3.4 Definition of done (OI-P01a-17)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DOC-17 | A change is done only when all eight points hold: (1) it implements a named function or API id; (2) its acceptance criteria are met and its tests pass; (3) it was reviewed and merged by pull request; (4) the pipeline gates are green; (5) the design documents and contracts were changed in the same pull request; (6) logs, error codes and messages follow the standards; (7) no high or critical defect is open against it; (8) the release record has its entry. | AP-QA-10; OI-P01a-17 | Review | all |
| STD-DOC-18 | The reviewer must confirm points 1 to 6 in the pull request (STD-COD-21) and QA must confirm points 7 and 8 at release. | AP-QA-10; STD-TEST-24 | Review | all |

### 3.5 Standards, deviations and knowledge

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DOC-19 | Design and code must follow the published standards; a deviation from a **must** rule needs an ADR and is listed in the ADR register (Part01a §5). | AP-GOV-05; STD-ARCH-03 | Review | all |
| STD-DOC-20 | A standard must be changed only by a revision of its document with an entry in the decision log; every rule keeps its id, and a removed rule is marked as withdrawn, not deleted. | AP-GOV-05; STD-DOC-06 | Review | architect |
| STD-DOC-21 | Project knowledge must be kept in separate layers: organisation standards, project rules and documents, personal settings, and session notes; each session must leave a handoff note of what was done, what is open and the next steps. | AP-DG-03; D-116 | Review | all |
| STD-DOC-22 | Delivery tools and reference sources must be limited by standing project rules, each traced to a decision, and only approved repository documents and decisions may be used as inputs; superseded material must be excluded. | AP-DG-04, AP-DG-05; D-17, D-54, D-116 | Review | all |

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| OI-P01a-17 | Definition-of-done checklist per story | Eight points applied by the reviewer and QA | STD-DOC-17, 18 | D-209 |

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part01a-Principles-Patterns-Decisions | Group DG, AP-GOV-01 to 08 and the ADR register |
| docs/decisions/decision-log.md | Every decision and approval |
| PMS-STD-02-Coding-and-Code-Review | Review checklist and pull-request rules |
| PMS-STD-09-Testing-and-Quality | Test naming, release test results |
| PMS-STD-10-DevOps-CICD-and-Deployment | Release record |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-DOC-01 | Automatic check of the pull-request title and test names for ids, and the tool that produces the traceability extract | STD-DOC-14, 16 | Dev lead | Build start |
