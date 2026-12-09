# PMS – Standard: Testing and Quality

Document ID: PMS-STD-09-TEST-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 24 rules; OI-P01a-04 (consumer-driven contract tests – not in the POC), OI-P01a-10 (dynamic scan in QA) and OI-P01a-13 (five failure tests) resolved |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-206); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-206); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules for how PMS is tested: test levels and where each runs, quality gates, test data, security and dynamic scanning, failure tests, end-to-end and acceptance tests, and defect handling. It serves OBJ-06 (D-61) and is followed by developers, dev leads, QA and the HR Manager and Finance Manager for acceptance tests.

**Inputs.** PMS-HLD-Part01 §14 (performance tests), §15 (environment strategy, CI/CD stages and quality gates, testing and deployment flow), §16.3, PMS-HLD-Part01a group QA and open items OI-P01a-04, OI-P01a-10 and OI-P01a-13, BRD acceptance criteria per requirement, NFR-SUP-02, decisions D-112, D-117, R-04. The definition of done is in PMS-STD-12-Documentation-and-Governance (OI-P01a-17).

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Test levels and gates

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-TEST-01 | Acceptance criteria must exist for every BRD requirement before design, and tests for a change must be written before or with the code. | AP-XF-09; AP-QA-09 | Review | all |
| STD-TEST-02 | Tests must follow the pyramid: many unit tests, fewer component and integration tests, few end-to-end tests, each at its pipeline stage. | AP-QA-01; Part01 §15 | Review | all |
| STD-TEST-03 | The pull-request pipeline must run unit, component and contract tests and fail below 80 % code coverage on the changed service. | AP-QA-02; Part01 §15; D-112 | Pipeline | backend |
| STD-TEST-04 | Integration tests must run against real dependencies in containers: the database, the broker and the identity provider. | AP-QA-04; Part01 §11.1; D-16 | Pipeline, Test | backend |
| STD-TEST-05 | Providers and consumers must be verified against the shared contracts in `contracts/` in the pipeline; consumer-driven contract tests are not used in the POC and must be reconsidered when a second consumer team or a second event consumer appears. | AP-QA-03, AP-MS-26; D-117; OI-P01a-04 | Pipeline | backend |
| STD-TEST-06 | Every API operation must have tests for its success, its validation errors (VAL), its business-rule errors (BUS), its access refusal (ACC) and its version conflict (CON) where the function design names them. | Part02 anchor §6.1, §6.3 | Test | backend |
| STD-TEST-07 | Every business rule with an id (BR, VR, FR) in a function design must be covered by at least one test that names the id. | AP-GOV-04; KPI-05 | Test, Review | all |
| STD-TEST-08 | A release must pass the Dev smoke and integration tests, the QA system, end-to-end, security and performance tests and the Production smoke test in that order; no stage may be skipped. | Part01 §15; AP-QA-01 | Pipeline | all |

### 3.2 End-to-end and acceptance tests

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-TEST-09 | The critical journeys must be automated as end-to-end UI tests in QA, including the accessibility checks of PMS-STD-11-Frontend-and-UX. | AP-QA-05; Part01 §15, §16.3 | Test | frontend, QA |
| STD-TEST-10 | Every cross-module flow XF-01 to XF-09 must have an end-to-end test of its main path and its failure paths. | Part02 anchor §5 | Test | QA |
| STD-TEST-11 | User acceptance tests must be run in QA by the HR Manager and the Finance Manager against the BRD acceptance criteria before the go-live gate; the result must be signed. | Part01 §15 | Review | QA, business |

### 3.3 Security and dynamic scanning (OI-P01a-10)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-TEST-12 | Security tests in QA must cover direct-link access per role and screen, sign-in behaviour (lockout, expiry, logout), the neutral refusal response and a log review for unmasked values. | AP-QA-07; Part01 §15, §16.3; NFR-SUP-02 | Test | QA |
| STD-TEST-13 | An automated dynamic security scan must run against the QA namespace for every release before the product owner approves the release for Production; a high or critical finding must block the release. | AP-SEC-18; OI-P01a-10; STD-SEC-26 | Pipeline | QA |
| STD-TEST-14 | Code, dependency, image and secret scans must run in the pull-request pipeline as PMS-STD-05-Security STD-SEC-25 requires. | AP-SEC-17, AP-SEC-18 | Pipeline | all |

### 3.4 Failure tests (OI-P01a-13)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-TEST-15 | Five failure tests must be run in QA before the go-live gate and the results recorded: (1) stop one replica of each service, (2) stop the broker, (3) stop the identity provider, (4) make EIMS unavailable, (5) restore one database from backup. | AP-RES-10; OI-P01a-13 | Test | QA |
| STD-TEST-16 | Test 1 must show no failed request beyond the in-flight ones and the user kept signed in through a gateway failover; test 2 that the outbox sends again every unacknowledged event with no loss; test 3 that new sign-ins fail with a clear message and nothing is corrupted; test 4 that dependent cards fail on their own with Retry; test 5 that the restore completes within RTO 8 h and STD-DB-24 and 25 are carried out. | STD-RES-06, 11, 15, 17; STD-DB-24 | Test | QA |
| STD-TEST-17 | Performance tests must follow PMS-STD-07-Performance-and-Scalability; the load-test smoke run must be part of every QA release. | AP-QA-06; STD-PERF-17 | Test | QA |

### 3.5 Test data and defects

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-TEST-18 | Test data must be synthetic in every environment; seed data and performance-test data must be created by jobs through the service APIs and the identity-provider admin API, and the QA databases must be restored from a snapshot before each performance run. | AP-QA-08; Part01 §13, §14.5; R-04 | Review, Test | QA |
| STD-TEST-19 | A test must not depend on the order of other tests or on data left by an earlier run; each test must create what it needs. | AP-QA-01 | Review | all |
| STD-TEST-20 | A defect must be recorded with the requirement id or function id, the environment, the build and the flow reference of the failing request. | AP-GOV-04; Part01 §10.5 | Review | QA |
| STD-TEST-21 | A defect with a high or critical severity must be fixed or accepted by the product owner with a recorded reason before the release it affects goes to Production. | AP-GOV-06 | Review | QA |
| STD-TEST-22 | A failing test must not be disabled to pass a gate; a test may be skipped only with a defect or task id and a date. | AP-QA-09 | Review, Pipeline | all |
| STD-TEST-23 | Test results (unit, coverage, scans, end-to-end, performance, failure tests) must be kept per release and linked from the release record. | AP-GOV-04; AP-GOV-06 | Review | QA |
| STD-TEST-24 | The definition of done of PMS-STD-12-Documentation-and-Governance must be applied to every change before it is merged. | AP-QA-10; OI-P01a-17 | Review | all |

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| OI-P01a-04 | Consumer-driven contract tests | Not in the POC; schema-based checks and architect approval; reconsider with a second consumer | STD-TEST-05 | D-206 |
| OI-P01a-10 | Dynamic security scanning | Automated scan against QA for every release before Production approval; high or critical blocks | STD-TEST-13 | D-206 |
| OI-P01a-13 | Failure-injection tests | Five tests in QA before go-live | STD-TEST-15, 16 | D-206 |

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part01 §14, §15, §16.3 | Test strategy, pipeline gates, security tests |
| PMS-STD-05-Security | Scans and fix times |
| PMS-STD-07-Performance-and-Scalability | Performance test rules |
| PMS-STD-08-Resilience-and-Availability | Behaviour the failure tests prove |
| PMS-STD-12-Documentation-and-Governance | Definition of done, traceability ids |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-TEST-01 | Choice of the test frameworks, the end-to-end tool and the dynamic scanner | STD-TEST-03, 09, 13 | Dev lead, QA | Build start |
