# PMS – Stage 3 Solution Design: stakeholder review summary

Document ID: PMS-HLD-RVS-v1.0
To: Stage 3 stakeholders (product owner, BA, HR Manager, Finance Manager, IT operations / infrastructure, Security / IT owner, DevOps, QA, DBA, module dev leads)
From: Rajesh Verma (Enterprise Architect)
Date: 9 December 2026
Status: For review before the Stage 3 sign-off on 11 December 2026

## 1. What you are asked to do

Review the parts of the design that concern you (section 3), raise questions or objections by 10 December 2026, and confirm at the sign-off on 11 December 2026 that the design set and the 12 standards can be baselined. After sign-off, agile delivery starts from these documents; changes then go through the change process.

The two business owners are also asked to answer the open-items note (PMS-HLD-Open-Items-Note, seven decision items) by 10 December 2026.

## 2. What the design set contains

| Part | Document | Revision | Covers |
| --- | --- | --- | --- |
| Part01 | PMS-HLD-Part01-Architecture-and-Design | 0.12 | Functional, system, deployment, integration, security, logging architecture; technology stack; performance test plan; environments; volumetrics; eleven mind maps |
| Part01a | PMS-HLD-Part01a-Principles-Patterns-Decisions | 0.10 | 330 principles and patterns assessed: 244 Applied, 16 Partial, 7 Deferred, 63 not applicable; architecture decision register |
| Part02 | Anchor, EIMS, AMS, LMS, SMS, SUP | 0.12, 0.14, 0.14, 0.10, 0.13, 0.9 | 77 system functions, 77 APIs, 2 events, 1 nightly reconciliation, error catalogue, requirement coverage |
| Part03 | Anchor, EIMS, AMS, LMS, SMS, SUP | 0.12, 0.8, 0.7, 0.5, 0.8, 0.5 | 5 business entities and the system tables, one database per service, no foreign keys, audit entries, volumetrics and retention |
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
| Business items | Seven decision items with recommendations, answers due 10 December 2026 |
| Standards open items | 11 items, each due at build start, at the end of the tests or before the gate; none blocks the sign-off |
| Contracts | API and event contracts are written after the sign-off and before build (plan D-212) |

## 6. Sign-off

| Role | Name | Decision | Date |
| --- | --- | --- | --- |
| Product owner | | | |
| Enterprise Architect | Rajesh Verma | | |
| HR Manager | | | |
| Finance Manager | | | |
| IT operations / infrastructure | | | |
| Security / IT owner | | | |
