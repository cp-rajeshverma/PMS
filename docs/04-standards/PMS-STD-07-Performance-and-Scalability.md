# PMS – Standard: Performance and Scalability

Document ID: PMS-STD-07-PERF-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 20 rules; connection pool and compression values set (the values Part01a AP-INT-13 and AP-PERF-07 left to this standard) |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-204); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-204); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules that keep PMS within its performance targets: the budgets, how queries, connections and payloads are built, how services scale, and how performance is tested and reported. It serves OBJ-06 (D-61) and is followed by developers, dev leads, QA and IT operations.

**Inputs.** PMS-HLD-Part01 §14 (performance test strategy and plan), §17 (volumetrics and capacity), §6.2 and §8.4, PMS-HLD-Part01a group PERF and AP-INT-13, NFR-01 and NFR-07, decisions D-109, D-110, D-147. Part01 §14 holds the test plan; this standard makes its targets and gates mandatory.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Budgets

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-PERF-01 | Page load of a shell screen must be at most 2 s at p95 at 25 concurrent users, verified at 50, with an error rate under 1 %. | AP-PERF-01; Part01 §14.1; NFR-01, NFR-07 | Test | all |
| STD-PERF-02 | A service API call through the gateway must be at most 500 ms at p95 at about 1,500 user iterations an hour at 50 users, with an error rate under 1 %. | AP-PERF-01; Part01 §14.1 | Test | backend |
| STD-PERF-03 | A salary record must exist within 1 minute of an attendance approval for all approvals of the peak hour, with no event lost. | AP-PERF-01; Part01 §14.1; INT-01; KPI-04 | Test, Runtime | backend |
| STD-PERF-04 | The nightly reconciliation must finish in under 5 minutes for one year of data of 200 employees, with no failure. | AP-PERF-01; Part01 §14.1; JOB-CMN-01 | Test | backend |
| STD-PERF-05 | A new function or API must name its performance budget in its design; where it names none, STD-PERF-02 applies. | AP-PERF-01; AP-XF-04 | Review | design |

### 3.2 Queries, connections and payloads

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-PERF-06 | Every query that filters or joins on a column must be backed by an index named `ix_`; the data scope must be applied in the query; N+1 reads must not be used; a list must select only the columns it returns. | AP-PERF-06; Part01 §9.7, §14.2; STD-DB-30 | Review, Test | backend, data |
| STD-PERF-07 | A request that needs employee or approver details must read them in one batched call to EIMS (API-EIMS-23), not one call per record. | AP-PERF-03; D-147 | Review, Test | backend |
| STD-PERF-08 | Each service must use a database connection pool of at most 20 connections with 5 idle per instance. | AP-INT-13, AP-PERF-05; Part01 §14.9 | Review, Runtime | backend |
| STD-PERF-09 | Each HTTP client must use a pool of at most 40 connections per downstream service with keep-alive. | AP-INT-13, AP-PERF-05 | Review, Runtime | backend |
| STD-PERF-10 | Pool sizes may be changed only on a load-test result, and the new value must be written in the test report and in the service's deployment values. | Part01 §14.9; STD-ARCH-18 | Review | backend, operations |
| STD-PERF-11 | Every list must page on the server (default 25, maximum 100); responses over 2 KB must be compressed; the payload limit is 1 MB. | AP-PERF-07; STD-API-07, STD-API-24 | Test | backend |
| STD-PERF-12 | Slow statements over 1 s must be logged by the database and reviewed in each tuning round. | Part01 §10.4; Part01 §14.9 | Runtime, Review | operations |
| STD-PERF-13 | Heavy work must run off the request path: salary generation by event after approval and reconciliation as a nightly job; a request must not wait for either. | AP-PERF-04; ADR-006 | Review | backend |
| STD-PERF-14 | No cache, shared or in-memory, may be added without a decision after a load-test miss (D-147). | AP-PERF-03; AP-CP-06; STD-ARCH-12 | Review | backend |

### 3.3 Scaling and capacity

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-PERF-15 | Services must be stateless so replicas can be added per service by the platform; Production must run 2 replicas of each business service and scale to 10 times the sized load. | AP-PERF-02; Part01 §6.2; NFR-07 | Runtime | backend, operations |
| STD-PERF-16 | Capacity must be sized from the volumetrics with 20 % headroom and load-tested to 2 times; the sizing must be reviewed every year. | AP-PERF-09; Part01 §17; NFR-07 | Review | operations |

### 3.4 Performance testing

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-PERF-17 | A release must pass a load test at 25 and 50 users (30 minutes each, 5-minute ramp), a stress test from 50 to 150 users until a target is breached, a soak test of 2 hours at 25 users and a spike test (5 to 50 users in 1 minute) before the go-live gate; later releases must repeat the load test. | AP-PERF-10; Part01 §14.4 | Test | QA |
| STD-PERF-18 | A test run must start from the QA snapshot with about 200 synthetic employees and one year of data and must use no real personal data. | Part01 §14.5; R-04 | Test | QA |
| STD-PERF-19 | A test run may start only when functional tests pass in QA, QA is at Production sizing and monitoring works; it passes only when the targets are met at 1 and 2 times load, there is no memory growth or backlog in the soak test and recovery after the spike takes under 5 minutes. | Part01 §14.7; STD-ARCH-18 | Pipeline, Test | QA |
| STD-PERF-20 | The final NFR-01 and NFR-07 verification must run in the AWS production simulation; the results report (targets, measured p95 and error rate per use case, resource use, findings, actions) must be approved by the product owner before the go-live gate. | AP-GOV-06; Part01 §14.6, §14.8, §14.9 | Review | QA, operations |

## 4. Open items closed by this standard

None routed here. Pool and compression values left to this standard by Part01a (AP-INT-13, AP-PERF-07) are set in STD-PERF-08, 09 and 11 (D-204).

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part01 §14, §17 | Targets, test types, entry and exit criteria, volumetrics |
| PMS-STD-06-Logging-and-Observability | Latency alerts and slow-statement logging |
| PMS-STD-09-Testing-and-Quality | How performance tests fit the test levels |
| PMS-STD-08-Resilience-and-Availability | Behaviour under failure and recovery targets |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-PERF-01 | Choice of the load-test tool and scripts layout (Part01 §11 names the tool by role) | STD-PERF-17 | QA | Build start |
