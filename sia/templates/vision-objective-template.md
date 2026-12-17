# <Project> – Vision & Objective

Document ID: <PRJ>-VISION-v<x.y>
Stage: 0 – Initiation & Governance
Project: <project name and phase>
Author: <name>
Date: <Month YYYY>

> Template guidance
> - One document per application. It is the first artifact of Stage 0 and the source for the BRD anchor (§3 business overview, §4 stakeholders and roles, §8.1 business volumetrics) and for the UX journey index (personas × key features).
> - Write in plain business language. A non-technical sponsor or entrepreneur must be able to read and approve every section.
> - Technical statements given by the user (preferred cloud, technology, integrations with named systems) are recorded only in §12.2 and are carried to the HLD by SIA; they are not discussed elsewhere in this document.
> - Sections marked "(if applicable)" may be written as "Not applicable – <reason>".
> - IDs defined here (OBJ, PER, FEAT, VOL, EXP) are referenced by later artifacts; never renumber them.
> - Customer-facing rule (PR-03) applies: the author is the accountable person; no mention of tools or agents.

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | <dd-Mon-yyyy> | <name> | First draft from vision canvas |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Sponsor | | | |
| Product owner | | | |
| Enterprise architect | | | |

## 2. Introduction

### 2.1 Purpose

<What this document sets out: why the application is being built, for whom, what it must achieve and at what scale.>

### 2.2 Reference documents

| # | Document | Version | Use |
| --- | --- | --- | --- |
| 1 | Project charter | v<x> | Sponsor, budget, timeline |
| 2 | Decision log | D-01 to D-<nn> | Approved decisions |

## 3. Vision statement

<Two to four sentences: what the application is, who it serves and the change it brings. Example form: "For <users> who <need>, <product> is a <category> that <key benefit>. Unlike <current way>, it <main difference>.">

## 4. Business domain and context

### 4.1 Business domain

| Item | Value |
| --- | --- |
| Industry / domain | <e.g. Human resources – payroll> |
| Sub-domain(s) | <e.g. employee records, attendance, leave, salary> |
| Organisation type | <e.g. mid-size IT services company> |
| Geography | <countries / regions served> |
| Regulatory context | <e.g. labour law, tax, data protection – plain description> |

### 4.2 Current situation and problem

<How the work is done today, what goes wrong, who is affected and what it costs.>

### 4.3 Why now

<Trigger for the project: growth, compliance deadline, cost, customer demand.>

## 5. Objectives

| Id | Objective | Measure of success | Target (value and date) | Priority (Must / Should / Could) |
| --- | --- | --- | --- | --- |
| OBJ-01 | | | | |

## 6. Products and services (if applicable)

| Id | Product / service | Description | Offered to | Count today |
| --- | --- | --- | --- | --- |
| PS-01 | | | | |

## 7. Product market (if applicable)

| Item | Value |
| --- | --- |
| Target market / segments | |
| Customer type (internal / B2B / B2C) | |
| Geography | |
| Current alternatives or competitors | |
| What makes this offering different | |

## 8. Users of the application (personas)

### 8.1 Persona catalogue

| Id | Persona | Who they are | Main goals | Pain points today | Comfort with technology (low / medium / high) | How often they use it | Device(s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PER-01 | | | | | | | |

### 8.2 Persona × key feature map

✔ = uses the feature, A = approves, — = not involved.

| Feature id | Feature | PER-01 | PER-02 | PER-03 |
| --- | --- | --- | --- | --- |

## 9. Key features

| Id | Feature | Described in plain words | For persona(s) | Objective(s) supported | Priority (Must / Should / Could) | Phase (POC / Phase 2 / Future) |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-01 | | | | | | |

## 10. Volumes and growth

> Volumes are given for Year 1 (go-live year). Unless the user states otherwise, growth is 15% per year (year-on-year). Projection formula: Year n = Year 1 × (1 + growth)^(n − 1).

### 10.1 Baseline volumes (Year 1)

| Id | Volume type | Persona / product (if applicable) | Year 1 – normal | Year 1 – peak | Peak period / reason | Source (user / assumed) |
| --- | --- | --- | --- | --- | --- | --- |
| VOL-01 | Registered users | <persona> | | | | |
| VOL-02 | Concurrent users | <persona> | | | <e.g. month-end, 9–10 am> | |
| VOL-03 | Customer base served | | | | | |
| VOL-04 | Products / services count | | | | | |
| VOL-05 | Transactions per day | <transaction type> | | | | |
| VOL-06 | Transactions per week | <transaction type> | | | | |
| VOL-07 | Transactions per month | <transaction type> | | | | |
| VOL-08 | <other, e.g. documents stored per month> | | | | | |

### 10.2 Five-year projection

Growth rate used: <15>% per year (<default / stated by user>).

| Id | Volume type | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 | Year 5 peak |
| --- | --- | --- | --- | --- | --- | --- | --- |
| VOL-01 | | | | | | | |

### 10.3 Volume notes

<Seasonality, one-off events (e.g. year-end appraisal), expected step changes (e.g. acquisition), and any volume where growth differs from the default.>

## 11. Key expectations (summary)

The full register of user expectations, with their translation, is kept in the SIA requirement packs. This table lists the expectations that shape the product.

| Id | Expectation (user's own words) | Raised by (persona / stakeholder) | Classified as (non-tech / tech / mixed) | Carried to |
| --- | --- | --- | --- | --- |
| EXP-001 | | | | <e.g. BRD-M3 §7, HLD Part01 §6> |

## 12. Constraints and givens

### 12.1 Business constraints

| Id | Type (budget / timeline / regulatory / organisational) | Statement |
| --- | --- | --- |
| CON-01 | | |

### 12.2 Technical givens stated by the user (carried to HLD)

| Id | Statement (user's own words) | Area (cloud / technology / integration / security / other) | HLD reference (later) |
| --- | --- | --- | --- |
| TG-01 | | | |

## 13. Scope boundaries

| In scope (POC) | Phase 2 / Future | Out of scope (reason) |
| --- | --- | --- |

## 14. Assumptions, risks and dependencies

| Type (assumption / risk / dependency) | Id | Statement | Impact | Owner |
| --- | --- | --- | --- | --- |

## 15. Forward traceability

Filled as later artifacts are produced.

| Objective | Feature | Journey (UX) | Requirement ids (BRD) |
| --- | --- | --- | --- |

## 16. Open items

| Id | Question | Owner | Due | Status / decision |
| --- | --- | --- | --- | --- |
