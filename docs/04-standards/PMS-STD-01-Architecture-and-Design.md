# PMS – Standard: Architecture and Design

Document ID: PMS-STD-01-ARCH-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 20 rules; OI-P01a-01 resolved (three pipeline checks); ADR triggers and change review decided |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-198); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-198); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules that keep the PMS architecture and design consistent from the Stage 3 gate until go-live and after it. It governs decisions and their records, the approved technology stack, how services are cut and share nothing but contracts, the automatic checks that protect key qualities, and who reviews changes to the shared design. It serves OBJ-06 (D-61). It is followed by the architect, the dev leads and every developer.

**Inputs.** PMS-HLD-Part01 (§2, §3.1, §11, §14.7, §14.8, §19), PMS-HLD-Part01a groups GOV, XF, WA, MS, CP and open item OI-P01a-01, ADR-001 to ADR-006, and decisions D-10, D-12, D-16, D-18, D-23, D-147. Rules never contradict an approved decision; a conflict is raised as a finding, not settled in this standard.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review** (design or code review), **Pipeline** (automated gate), **Test**, **Runtime**.

### 3.1 Governance and decisions

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-ARCH-01 | Build of a module must start only after the Stage 3 gate has approved the HLD set, the contracts and the standards. | AP-GOV-01, AP-GOV-06; D-108 | Review | all |
| STD-ARCH-02 | Every approved decision must be entered in the decision log with the next free D-id. | AP-GOV-03 | Review | all |
| STD-ARCH-03 | A decision must also be written as an ADR file (Part01a §6 format, indexed in §5) when it (a) adds or changes a technology or product of the stack, (b) changes a trust boundary, (c) breaks a contract or event schema, (d) changes which service owns data, or (e) deviates from a **must** rule of any standard. | AP-GOV-03, AP-GOV-05; ADR-005 | Review | all |
| STD-ARCH-04 | Only technologies on the stack of Part01 §11 may be used; adding or replacing one needs an ADR (STD-ARCH-03 a). | AP-GOV-07; D-112 | Review | all |
| STD-ARCH-05 | A capability that the identity provider, the broker, the gateway or the observability products already provide must not be built again; a custom build needs an ADR. Order of choice: reuse, then proven product, then custom build. | AP-GOV-09; ADR-003 | Review | backend |
| STD-ARCH-06 | Design documents must be markdown files in the repository, with version and revision history, changed in the same pull request as the code they describe. | AP-GOV-08; D-18 | Review | all |
| STD-ARCH-07 | Architecture review gates must be held at the end of design, before build, and before go-live (performance results and a restore test are inputs to the last). | AP-GOV-06; Part01 §14.7, §14.8 | Review | all |

### 3.2 Service structure and sharing

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-ARCH-08 | A service must own one business capability and its own database; no service may read or write another service's database. | D-10, D-16; AP-SD-01; AP-GOV-11 | Pipeline (STD-ARCH-16) | backend, data |
| STD-ARCH-09 | Services must share only contracts (REST contracts and event schemas) and no runtime library or code; common set-up is copied from the service template. | D-18; AP-MS-30 | Pipeline (STD-ARCH-16), Review | backend |
| STD-ARCH-10 | APIs and events must be contract-first: the contract is approved and published in `contracts/` before the code that implements it. | AP-GOV-11; D-12; NFR-08 | Review | backend |
| STD-ARCH-11 | Contract and event payloads must be technology-neutral (JSON, no framework or language types), so a service can move to another runtime. | AP-GOV-11; D-12; AR-09 | Review | backend |
| STD-ARCH-12 | A service must read employee and approver details from EIMS on every request; it must not keep in-memory copies or a shared cache. A copy or cache needs a new decision after a failed load test. | D-147; AP-CP-06, AP-MS-34 | Review | backend |
| STD-ARCH-13 | A synchronous call to another service must have a timeout; only reads may be retried; a circuit breaker must protect the call (values in PMS-STD-03-API-and-Integration §3.3, further rules in PMS-STD-08-Resilience-and-Availability). | AP-MS-34; Part01 §6.4 | Review, Test | backend |
| STD-ARCH-14 | Module screens must be built into the single shell application at build time; runtime micro-frontends must not be used in the POC. | ADR-001; D-23; AP-WA-04 | Review | frontend |
| STD-ARCH-15 | No framework-specific behaviour may leak into a contract, an event or the data model (backend is built first in Java and replatformed later). | AR-09; D-12 | Review | backend |

### 3.3 Automatic checks of key qualities (fitness functions)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-ARCH-16 | The pipeline must fail a build when a service accesses another service's database or code (service boundary check). | AP-GOV-10; OI-P01a-01 | Pipeline | backend |
| STD-ARCH-17 | The pipeline must compare every changed contract and event schema with the published version and fail on a breaking change without a new version (version scheme in the API and integration standard). | AP-GOV-10; AP-MS-33; OI-P01a-01 | Pipeline | backend |
| STD-ARCH-18 | The performance gate must compare measured response times with the NFR targets and fail the release when a target is missed (test details in the performance and testing standards). | AP-GOV-10, AP-GOV-06; Part01 §14.7; OI-P01a-01 | Pipeline, Test | all |

### 3.4 Change review and environment

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-ARCH-19 | A pull request that changes `contracts/`, an event schema or a database migration must be approved by the architect and co-signed by the dev lead of the service. | AP-GOV-02, AP-GOV-05 | Review | all |
| STD-ARCH-20 | Configuration must be kept outside the container images, and every component must map to an AWS target service as recorded in Part01 §6.2, so the on-premises POC stays cloud-ready. | AP-XF-05; ADR-002 | Review | operations, backend |

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| OI-P01a-01 | Which key qualities are checked automatically | Three checks in the pipeline: service boundary, contract compatibility, response-time budget | STD-ARCH-16, 17, 18 | D-198 |

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change. The architect keeps the accepted deviations in the ADR register (Part01a §5).

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part01-Architecture-and-Design | Principles, stack, gates and risks the rules come from |
| PMS-HLD-Part01a-Principles-Patterns-Decisions | Catalogue rows assessed against these rules; ADR register and record format |
| PMS-STD-03-API-and-Integration | Version scheme and compatibility rules (STD-ARCH-17) |
| PMS-STD-08-Resilience-and-Availability | Isolation, degradation and recovery rules that build on STD-ARCH-13 |
| PMS-STD-12-Documentation-and-Governance | Traceability ids and the definition of done |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-ARCH-01 | Choice of the tools that run the service boundary check and the schema comparison | STD-ARCH-16, 17 | Dev lead | Build start |
