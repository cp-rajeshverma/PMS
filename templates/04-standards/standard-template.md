# <Project> – Standard: <Area name>

Document ID: <PRJ>-STD-<nn>-<AREA>-v<x.y>  (nn = standard number 01 to 12; file <PRJ>-STD-<nn>-<Area-name>.md)
Project: <project name and phase>
Author: <name and role>
Date: <Month YYYY>

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | <dd-Mon-yyyy> | <name> | First draft |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | | | |
| Product owner | | | |

## 2. Purpose and scope

<Two to four sentences: what this standard governs, who must follow it (architect, dev leads, developers, testers, IT operations), and the objective it serves (OBJ-06, D-61).>

**Inputs.** The HLD documents and decisions the rules come from: <Part01 sections>, <Part01a group codes>, <ADR ids>, <decision ids>. Rules never contradict an approved decision; a conflict is raised as a finding, not settled in the standard.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

Each rule is one statement that can be checked. Words: **must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed.

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-<CODE>-01 | <One checkable statement> | <HLD, Part01a, ADR, decision or BRD id> | Review · Pipeline · Test · Runtime | <all · backend · frontend · data · operations> |

Check values: **Review** (code or design review), **Pipeline** (an automated gate in the build and delivery pipeline), **Test** (a named test type), **Runtime** (a monitored setting or alert).

Group rules under short headings (§3.1, §3.2 …) when there are more than about 12.

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| <OI id> | <what was open> | <what was decided, or "Not in the POC – reason"> | STD-<CODE>-nn | D-<nnn> |

Write "None" when the area has no routed open item.

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change. The architect keeps the list of accepted deviations in the ADR register.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| <HLD or standard> | <one line> |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-<CODE>-01 | <what is still open> | STD-<CODE>-nn | <role> | <due date or "build start"> |

Write "None" when nothing remains open.
