# PMS – Stage 3 Solution Design: stakeholder review summary

Document ID: PMS-HLD-RVS-v1.0
To: Stage 3 stakeholders (product owner, BA, HR Manager, Finance Manager, IT operations / infrastructure, Security / IT owner, DevOps, QA, DBA, module dev leads)
From: Rajesh Verma (Enterprise Architect)
Date: 9 December 2026
Status: Signed off on 9 December 2026 (D-216); record PMS-HLD-Stage3-Review-Record

## 1. What you are asked to do

Review the parts of the design that concern you (section 3), raise questions or objections by 10 December 2026, and confirm at the sign-off on 11 December 2026 that the design set and the 12 standards can be baselined. After sign-off, agile delivery starts from these documents; changes then go through the change process.

The two business owners answered the seven decision items of the open-items note (PMS-HLD-Open-Items-Note) on 9 December 2026, all as recommended; the design and the requirements are updated (section 5). Please check that the updated texts match what was decided.

## 2. What the design set contains

| Part | Document | Revision | Covers |
| --- | --- | --- | --- |
| Part01 | PMS-HLD-Part01-Architecture-and-Design | 0.13 | Functional, system, deployment, integration, security, logging architecture; technology stack; performance test plan; environments; volumetrics; eleven mind maps |
| Part01a | PMS-HLD-Part01a-Principles-Patterns-Decisions | 0.10 | 330 principles and patterns assessed: 244 Applied, 16 Partial, 7 Deferred, 63 not applicable; architecture decision register |
| Part02 | Anchor, EIMS, AMS, LMS, SMS, SUP | 0.14, 0.16, 0.15, 0.11, 0.15, 0.10 | 77 system functions, 80 APIs, 2 events, 1 nightly reconciliation, error catalogue, requirement coverage |
| Part03 | Anchor, EIMS, AMS, LMS, SMS, SUP | 0.12, 0.9, 0.8, 0.6, 0.9, 0.5 | 5 business entities and the system tables, one database per service, no foreign keys, audit entries, volumetrics and retention |
| Standards | PMS-STD-01 to PMS-STD-12 | – | 289 rules in 12 areas (architecture, coding, API, database, security, logging, performance, resilience, testing, DevOps, frontend, documentation) |

Every requirement of the approved BRD set, every user journey (30) and every screen (17) is covered in the design (consistency check D-195, final check 9 December 2026).

## 3. Where to look, by role

| Role | Read | Main points to confirm |
| --- | --- | --- |
| Product owner, BA | Part01 §2, §5; Part02 anchor | Scope and flows match the approved requirements; open-items note |
| HR Manager | Part02 EIMS, AMS, LMS; open-items note | Employee, attendance and leave behaviour, message texts, inactive records, manager deactivation |
| Finance Manager | Part02 SMS; Part03 SMS | Salary record generation, approval, accept or dispute, nightly check |
| IT operations / infrastructure | Part01 §6, §7, §10, §15; PMS-STD-06, 08, 10 | Environments, deployment, logging and alerts, backup and restore |
| Security / IT owner | Part01 §9, §16; Part02 SUP; PMS-STD-05 | Identity provider, roles and data scope, key rotation, rate limits, fix times |
| DevOps, QA | Part01 §11, §14, §15; PMS-STD-09, 10 | Pipelines, quality gates, test levels, performance plan |
| Architect, DBA, dev leads | Part01 §8, §12; Part03; PMS-STD-01 to 04, 07, 11, 12 | Service boundaries, data ownership, contracts, database rules |

## 4. Main design decisions in brief

- Four business modules as separate services, each with its own database and no shared tables; services share contracts only.
- AMS to SMS hand-over by events with a transactional outbox, backed by a nightly reconciliation so every approved attendance day has exactly one valid salary record.
- Standards-based identity provider for accounts, passwords, lockout and sessions; the gateway validates the access token and each service checks role and data scope again.
- One single-page frontend with the module screens built into one shell, loaded on demand.
- On-premises POC on a container platform, designed to move unchanged to a public cloud later.
- No foreign keys in any database; references across and within services are checked by the services and indexed (D-201).

## 5. Status and open points

| Item | Status |
| --- | --- |
| Design documents | All 14 written, reviewed section by section and checked as a set |
| Standards | All 12 written and approved one by one on 9 December 2026 |
| Business items | Seven decision items decided on 9 December 2026 (D-213, D-214): message texts approved; inactive records read only; a manager is not deactivated while decisions of former team members still wait (the Administrator can decide a record that arrives late, with a justification); reopen of attendance refused for an inactive employee, only Keep as is; dashboard counts the current and previous month; email up to 254 characters; salary times copied from attendance. Closed: all seven plus one follow-up item |
| Standards open items | 11 items, none blocks the sign-off; owner and due point in the table below |
| Contracts | API and event contracts are written after the sign-off and before build (plan D-212) |

Standards open items (all are tool choices or operating details, decided after the sign-off):

| Item | What is open | Owner | Due |
| --- | --- | --- | --- |
| OI-STD-ARCH-01 | Tools for the service boundary check and the schema comparison | Dev lead | Build start |
| OI-STD-COD-01 | Formatter, static-analysis, architecture-test and dependency-scan tools | Dev lead | Build start |
| OI-STD-API-01 | Tool that checks OpenAPI and event schemas for breaking changes | Dev lead | Build start |
| OI-STD-SEC-01 | Scanners for dependencies, code, images and secrets | Dev lead | Build start |
| OI-STD-PERF-01 | Load-test tool and scripts layout | QA | Build start |
| OI-STD-TEST-01 | Test frameworks, end-to-end tool and dynamic scanner | Dev lead, QA | Build start |
| OI-STD-DEVOPS-01 | CI/CD service, registry, chart format and bill-of-materials tool | Dev lead | Build start |
| OI-STD-FE-01 | Frontend lead who owns the design system; accessibility check tool | Enterprise Architect | Build start |
| OI-STD-DOC-01 | Automatic check of pull-request titles and test names; traceability extract tool | Dev lead | Build start |
| OI-STD-DB-01 | Written restore runbook, tested in the first restore test | IT operations | Before go-live |
| OI-STD-OBS-01 | Sign-in security alert threshold, set from the first month of Production | IT operations | End of the first month in Production |

## 6. Sign-off

Each role's decision was confirmed by Rajesh Verma on behalf of the role (as in D-106); the record is PMS-HLD-Stage3-Review-Record.

| Role | Name | Decision | Date |
| --- | --- | --- | --- |
| Product owner | Rajesh Verma | Approved | 09-Dec-2026 |
| Enterprise Architect | Rajesh Verma | Approved | 09-Dec-2026 |
| HR Manager | Sunil Bhatt (sample reviewer, POC) | Approved, confirmed by Rajesh Verma | 09-Dec-2026 |
| Finance Manager | Meenakshi Pillai (sample reviewer, POC) | Approved, confirmed by Rajesh Verma | 09-Dec-2026 |
| IT operations / infrastructure | Role confirmed by Rajesh Verma | Approved | 09-Dec-2026 |
| Security / IT owner | Arvind Kulkarni (sample reviewer, POC) | Approved, confirmed by Rajesh Verma | 09-Dec-2026 |
