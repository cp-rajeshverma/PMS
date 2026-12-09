# PMS – Standard: Coding and Code Review

Document ID: PMS-STD-02-COD-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 22 rules; OI-P01a-02 (domain core, ports and adapters) and OI-P01a-05 (service template) resolved; review and code-quality gate rules decided |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-199); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-199); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules for writing and reviewing backend code in every PMS service: how a service is structured inside, what the copied service template contains, the design rules applied in code, and how a change is reviewed and checked before it is merged. Frontend rules are in PMS-STD-11-Frontend-and-UX; database rules in PMS-STD-04-Database-and-Data. It serves OBJ-06 (D-61) and is followed by dev leads and developers.

**Inputs.** PMS-HLD-Part01 (§5.3, §8.4, §9.7, §9.8, §11), PMS-HLD-Part01a groups SD and TF and open items OI-P01a-02 and OI-P01a-05, and decisions D-12, D-18, D-97, D-147. Rules never contradict an approved decision.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12). Language-specific tool names are chosen at build start (OI-STD-COD-01).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Structure of a service

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-COD-01 | A service must keep its domain logic (rules, calculations, status changes) in a domain package that has no framework imports; web, database and messaging code must sit in adapters around it and call the domain through interfaces. | AP-SD-16; AP-SD-05; D-12; OI-P01a-02 | Pipeline (STD-COD-22), Review | backend |
| STD-COD-02 | Server interfaces must be generated from the contracts in `contracts/`; they must not be written by hand. | AP-SD-05; AP-SD-08; Part01 §11.1 | Pipeline | backend |
| STD-COD-03 | A class or module must have one reason to change; a service must not hold more than one business capability. | AP-SD-01 | Review | backend |
| STD-COD-04 | Presentation, business logic and data access must be kept in separate packages; a controller must not contain business rules or queries. | AP-SD-06 | Review, Pipeline (STD-COD-01 test) | backend |
| STD-COD-05 | Code must depend on interfaces, not on concrete classes of another package, and must be extended by adding code rather than editing working code where a new case is added (open–closed). | AP-SD-02, AP-SD-05 | Review | backend |
| STD-COD-06 | A subtype must be usable wherever its base type is expected, and a client must depend only on the methods it uses; interfaces must be small. | AP-SD-03, AP-SD-04 | Review | backend |
| STD-COD-07 | An object must talk only to its direct collaborators (no chains of calls through other objects). | AP-SD-11 | Review | backend |
| STD-COD-08 | Behaviour should be built by composing objects; inheritance should be used only for a true "is a" relationship. | AP-SD-12 | Review | backend |
| STD-COD-09 | The simplest design that meets the current requirement must be built; code for a later phase or an unconfirmed need must not be added. | AP-SD-09, AP-SD-10 | Review | backend |

### 3.2 Behaviour in code

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-COD-10 | Every request must be validated at entry against the contract and the BRD validation rules; the server check is authoritative and the screen check is never the only one. | AP-SD-13, AP-SD-19; Part01 §9.7, §9.8 | Test | backend |
| STD-COD-11 | A stale update must be refused by the version check; an invalid state must be reported at the earliest point and must not be written. | AP-SD-13; Part01 §8.4 | Test | backend |
| STD-COD-12 | Audit records must be append-only; business records must never be physically deleted; a salary record must be voided, not changed. | AP-SD-15; BR-CMN-06 | Review, Test | backend, data |
| STD-COD-13 | Errors must be returned in the standard error body with the code family and flow reference from the Part02 anchor; stack traces and internal names must not be returned. | Part02 anchor error conventions; Part01 §9.8 | Test | backend |
| STD-COD-14 | Settings that differ by environment must come from deployment configuration; secrets must come from protected pipeline secrets; neither may be written in code or in a committed file. | AP-TF-03; AP-SD-14; D-97; Part01 §9.10 | Pipeline, Review | backend |
| STD-COD-15 | Dependencies must be declared in the service's build file with pinned versions; a new dependency must be listed in the pull request with its reason. | AP-TF-02; AP-GOV-07 | Pipeline, Review | backend |
| STD-COD-16 | A service must start fast, shut down gracefully on the platform signal and serve HTTP on its own container port. | AP-TF-07, AP-TF-09 | Test | backend |

### 3.3 Service template

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-COD-17 | A new service must be created by copying the service template. The template must contain: framework set-up, token validation with role and data-scope check, structured JSON logging with trace id, health and readiness endpoints, the standard error body, pinned dependencies, the container file, the pipeline file and the flow-reference convention. It must not contain a shared runtime library. | AP-MS-30; D-18; OI-P01a-05 | Review | backend |
| STD-COD-18 | The architect must own the template. A change to it must be announced to the dev leads and taken into each service by that service's own pull request; services are not forced to update at once, but must be on the current template at each release. | AP-MS-30; OI-P01a-05 | Review | backend |

### 3.4 Code review and pipeline checks

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-COD-19 | No change may be committed directly to the main branch; every change must be made by pull request. | AP-GOV-05; D-18 | Review | all |
| STD-COD-20 | A pull request must be approved by at least one reviewer who is not its author, and by the dev lead of the service; changes to `contracts/`, event schemas and migrations also follow STD-ARCH-19. | AP-GOV-05; STD-ARCH-19 | Review | all |
| STD-COD-21 | The reviewer must use the review checklist of §3.5 and record the result in the pull request. | AP-GOV-05 | Review | all |
| STD-COD-22 | The pipeline must fail a build on a format error, a static-analysis error, an architecture-test failure (STD-COD-01, STD-ARCH-16) or a known high-severity dependency vulnerability. Coverage and test gates are in PMS-STD-09-Testing-and-Quality. | AP-TF-05; STD-ARCH-16 | Pipeline | backend |

### 3.5 Review checklist

A change may be merged only when the reviewer can answer "yes" to each point that applies:

1. The change implements a function, API or rule by id and the id is in the pull request title or description.
2. Domain logic is in the domain package and no framework import was added to it (STD-COD-01).
3. Input is validated at entry and errors use the standard body (STD-COD-10, 13).
4. No secret, environment value or personal data is in code, logs or test data (STD-COD-14).
5. Tests for the changed behaviour are in the same pull request (PMS-STD-09-Testing-and-Quality).
6. Contracts, schemas and migrations changed only with the architect's approval (STD-ARCH-19).
7. The design document in the repository is changed in the same pull request when the design changed (STD-ARCH-06).

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| OI-P01a-02 | Internal service structure (ports and adapters) | Domain core without framework code, adapters around it, checked by an architecture test | STD-COD-01, 04 | D-199 |
| OI-P01a-05 | Content and upkeep of the service template | Full starter owned by the architect; changes taken by pull request | STD-COD-17, 18 | D-199 |

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-STD-01-Architecture-and-Design | Contract-first, service boundary and change review rules |
| PMS-STD-09-Testing-and-Quality | Test and coverage gates; architecture test |
| PMS-STD-05-Security | Secrets, authorisation and dependency rules |
| PMS-HLD-Part02-Functional (anchor) | Error body, code families and flow reference |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-COD-01 | Choice of the formatter, static-analysis, architecture-test and dependency-scan tools for the Java backend | STD-COD-01, 22 | Dev lead | Build start |
