# SMD Rubrics — Quality Review Score and Gap Score

This folder holds the **rule catalogues** used to score each stage's documents (Quality Review Score) and each pair of consecutive document sets (Gap Score). Repo location: `smd/rubrics/`. SMD **reads** these files and never edits them. A change to a rubric is a versioned change: bump `version` and add a line to the change log below.

Reviews are run with `smd/prompt/smd-quality-review-prompt.md`. Review records are **internal** and live in `memory/quality/` (PR-03): the dashboard shows the scores, the rules and the evidence, but never who or what produced a review, other than the person who confirmed it.

| File | Kind | Review unit | Stage | Pass threshold |
|---|---|---|---|---|
| `RUB-TEMPLATE.yaml` | document set | `templates/` (excluding `templates/00-prompt/`) | 0 | 75 |
| `RUB-UX.yaml` | document set | UX journey index, 17 UX summaries, HTML mockups | 1 | 75 |
| `RUB-BRD.yaml` | document set | PMS-BRD anchor, M1-EIMS … M4-SMS, M5-SUP | 2 | 75 |
| `RUB-HLD.yaml` | document set | HLD Part01, Part01a, Part02 (anchor + modules + SUP), Part03 (anchor + modules + SUP) | 3 | 75 |
| `GAP-UX-BRD.yaml` | gap | UX (SCR, UJ) → BRD set | 2 (exit gate) | 85 |
| `GAP-BRD-HLD.yaml` | gap | BRD set (FR, BR, VR, NFR) → HLD set | 3 (exit gate) | 85 |
| `RUB-BRIEF.yaml` *(draft)* | document set | Product brief | 4 | 75 |
| `RUB-PRD.yaml` *(draft)* | document set | PRD and shards | 4 | 75 |
| `RUB-UXSPEC.yaml` *(draft)* | document set | UX specification | 4 | 75 |
| `RUB-ARCH.yaml` *(draft)* | document set | Build architecture (refines the HLD) | 4 | 75 |
| `RUB-STORY.yaml` *(draft)* | document set | Epics and stories | 4 | 75 |
| `GAP-BRD-PRD.yaml` *(draft)* | gap | BRD set (FR, BR, VR, NFR) → PRD | 4 (exit gate) | 85 |
| `GAP-HLD-ARCH.yaml` *(draft)* | gap | HLD set (services, INT, JOB, ADR, NFR) → architecture | 4 (exit gate) | 85 |
| `GAP-PRD-STORIES.yaml` *(draft)* | gap | PRD + HLD functions → stories | 4 (exit gate) | 85 |

**Still to write:** `RUB-STD` (Stage 3 standards, optional). Before Stage 6: `RUB-TESTPLAN`, `GAP-STORIES-TESTS`. **To settle before the Stage 4 rubrics are approved:** the id patterns of PRD requirements and stories in `smd-config.yaml → id_patterns` (stories are `US-<MOD>-NN` today), so that coverage and orphans can be counted.

## 1. Scoring scale (the same for every rule)

| Score | Label | Meaning |
|---|---|---|
| 0 | Absent | Not addressed at all |
| 1 | Weak | Mentioned, but largely incomplete or wrong |
| 2 | Partial | About half there; material gaps remain |
| 3 | Good | Substantially complete; minor gaps only |
| 4 | Exemplary | Complete, precise, nothing to add |

Each rule has **anchors** that describe what 0, 2 and 4 look like for that rule. Reviewers score against the anchors, not a general impression. A rule can be marked `na: true` with a reason; its weight then drops out of the denominator.

## 2. Quality Review Score (one document set)

```
Score = Σ (rule score ÷ 4 × weight) ÷ Σ weight (excluding N/A) × 100     → 0–100, 1 decimal
```

- **Knockout:** if any rule marked `critical: true` scores **below 2**, the score is capped at `threshold − 16` and the band is **Fail**.
- **No evidence, no score:** a rule without an `evidence` reference (document + section or ID range) is excluded from the total and raised as a data-quality warning.
- **Per module:** where a rule can be judged per module (EIMS, AMS, LMS, SMS, SUP), the record also gives `by_module` scores, used by the dashboard's module filter.

## 3. Gap Score (two consecutive document sets)

```
Coverage    C = (covered + 0.5 × partial) ÷ source IDs in scope × 100
Orphans     O = 100 − (orphan target items ÷ target items in scope × 100)
Consistency K = rule-weighted score of the rubric's consistency rules (as in §2)
Findings    P = max(0, 100 − Σ open-finding penalties)   # Critical 10, High 5, Medium 2, Low 0.5

Gap score = (C × w_cov + O × w_orph + K × w_cons + P × w_find) ÷ 100
```

Default component weights: coverage 40, orphans 15, consistency 30, findings 15 (a rubric can override them).

- **C and O come from IDs**, using `smd-config.yaml → id_patterns`, and are recomputed by SMD from the review's coverage table. An item is `trace: declared` when the target cites the source ID itself (e.g. a function's "Requirement traceability" section, or the HLD Part02 anchor §9 coverage table); otherwise `trace: inferred`, shown with the dotted "inferred" badge.
- **K is the reviewer's judgement** of whether the linked items actually agree (fields, rules, statuses, roles, data).
- **P counts the findings that are open now**, so closing findings raises P without a new review.
- **Knockouts** are listed per rubric (for example, coverage below 95 %, or any open Critical finding).

## 4. Bands

| Band | Rule | Shown as |
|---|---|---|
| Pass | score ≥ threshold, no knockouts | ✔ Pass |
| Conditional | threshold − 15 ≤ score < threshold, no knockouts | ◐ Conditional |
| Fail | score < threshold − 15, or any knockout | ✖ Fail |

## 5. Stage score, staleness, confirmation

- **Stage score** = weighted mean of the current, non-stale Quality Review Scores of the stage's document sets (`smd-config.yaml → quality.stage_sets`). The stage band is the worst of the score's band and any knockout. Gap scores are shown beside the stage score, never blended into it.
- **Stale:** a score is stale when any reviewed document's version / revision is newer than the one recorded in the review. Stale scores stay visible, greyed out, labelled "stale – re-review".
- **Unconfirmed:** a score counts towards a gate only when a person has set `confirmed_by` in the review record. Until then the dashboard labels it "unconfirmed".

## 6. Change log

| Date | Rubric | Version | Change |
|---|---|---|---|
| 2026-12-13 | all six | 1.0 | Initial set, aligned to the PMS document set and ID patterns |
| 2026-12-13 | RUB-BRIEF, RUB-PRD, RUB-UXSPEC, RUB-ARCH, RUB-STORY, GAP-BRD-PRD, GAP-HLD-ARCH, GAP-PRD-STORIES | 1.0 (draft) | Stage 4 rubrics drafted for review; gate 4 knockouts follow the existing gate criteria (PRD ↔ BRD ≥ 95 %, stories ↔ PRD = 100 %); GAP-HLD-ARCH weights consistency 45 for "Architecture consistent with HLD" |
