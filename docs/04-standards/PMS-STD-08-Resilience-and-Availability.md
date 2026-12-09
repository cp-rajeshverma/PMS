# PMS – Standard: Resilience and Availability

Document ID: PMS-STD-08-RES-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 20 rules; OI-P01a-12 (bulkheads) resolved; retry jitter and graceful stop set |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-205); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-205); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules for how PMS keeps working, or fails in a controlled way, when an instance, a dependency, the broker or a database fails: bounded calls, retries, isolation, degradation, redundancy, start and stop behaviour, recovery objectives and failure tests. It serves OBJ-06 (D-61) and is followed by developers, dev leads, QA and IT operations.

**Inputs.** PMS-HLD-Part01 §6.4 (per-tier redundancy), §8.5 (integration resilience defaults), §12, §19 (AR-02, AR-03, AR-04) and §20.3 (Future), PMS-HLD-Part01a group RES and open item OI-P01a-12, NFR-02, decisions D-109, D-110, D-112. The call values are held in PMS-STD-03-API-and-Integration §3.3; this standard adds the rules that depend on them.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Calls and isolation

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-RES-01 | Every remote call must have the connect and response timeouts of PMS-STD-03-API-and-Integration §3.3 (STD-API-13); a call without a timeout must not be merged. | AP-RES-01; Part01 §8.5 | Review, Test | backend |
| STD-RES-02 | A retry must wait with exponential backoff and full jitter (a random wait up to the backoff step); only reads may be retried, up to 2 times (STD-API-14); broker redelivery must follow STD-API-19. | AP-RES-02; Part01 §8.5 | Test | backend |
| STD-RES-03 | A circuit breaker per downstream service must follow STD-API-15; an open breaker must refuse only the part of the request that needs the dependency. | AP-RES-03; STD-API-15, 16 | Test | backend |
| STD-RES-04 | Inside a service the dependencies must be isolated: its own HTTP pool per downstream service, its own database pool, and a separate worker pool for event consumers, so a slow dependency cannot use up the threads that handle requests. | AP-RES-04; OI-P01a-12; STD-PERF-08, 09 | Review, Test | backend |
| STD-RES-05 | Each service must keep its own database, broker credentials and runtime, so a failure in one service must not stop another (isolation per service). | AP-RES-04; Part01 §4.3 | Review | backend, operations |

### 3.2 Degradation and idempotency

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-RES-06 | A screen that loads several module cards must let each card fail on its own with a Retry action; one failing card must not block the others. | AP-RES-05; FR-CMN-008 | Test | frontend, backend |
| STD-RES-07 | An approval must not wait for salary generation; when the salary status cannot be read it must be shown as unknown with a Retry action. | AP-RES-05; Part01 §8.2; ADR-006 | Test | backend, frontend |
| STD-RES-08 | A write must be safe to repeat: commands carry the record version so a repeated submit is refused by the status rules; event processing must be idempotent (STD-API-18). | AP-RES-08; Part01 §8.5 | Test | backend |
| STD-RES-09 | A missed or failed hand-over between services must be repaired by the nightly reconciliation; no alert or manual step may be needed for a normal repair. | AP-INT-12; KPI-04; JOB-CMN-01 | Test, Runtime | backend, operations |

### 3.3 Redundancy, start and stop

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-RES-10 | Production must run 2 replicas of the static web, the gateway, the identity provider and every business service (Dev and QA 1); the platform must restart a failed instance and route only to healthy instances. | AP-RES-09, AP-RES-06; Part01 §6.4; D-109 | Runtime | operations |
| STD-RES-11 | A gateway failover must keep the user signed in through the identity-provider session. | Part01 §6.4; ADR-004 | Test | backend, operations |
| STD-RES-12 | A service must report ready only when its database and broker connections work; the platform must send no traffic before readiness. | AP-TF-09; AP-OBS-08 | Test, Runtime | backend |
| STD-RES-13 | On the stop signal a service must refuse new work, finish running requests and events for up to 30 s (the event processing limit), then exit. | AP-TF-09; Part01 §8.5 | Test | backend |
| STD-RES-14 | The scheduled reconciliation must run in one SMS replica under the database job lock; if that replica fails, the next scheduled or a manual run must repair the missed work. | Part01 §6.4; JOB-CMN-01 | Test | backend |
| STD-RES-15 | The broker must keep messages on persistent storage; after a restart anything not acknowledged must be sent again by the outbox. | Part01 §6.4; ADR-006 | Test, Runtime | operations |
| STD-RES-16 | Loss of logging or monitoring must not stop PMS; the collector must buffer logs while the store is unavailable. | Part01 §6.4; AP-OBS-01 | Test | operations |

### 3.4 Recovery and availability

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-RES-17 | Recovery objectives are RPO 24 h and RTO 8 h; backup, restore and the restore tests follow PMS-STD-04-Database-and-Data (STD-DB-22 to 25). | AP-RES-07; NFR-02; D-112 | Runtime, Test | operations |
| STD-RES-18 | The availability target of 99 % from 08:00 to 20:00 IST, Monday to Saturday, must be verified in the AWS production simulation and reported monthly (STD-OBS-20); on the local deployment redundancy is demonstrated, not guaranteed. | NFR-02; D-109, D-110; Part01 §19 | Test, Runtime | operations |
| STD-RES-19 | The known single points of failure – single zone, single-node database and single-node broker – must stay listed in Part01 §19 and §20.3 until they are removed; removing one needs a decision. | AP-RES-06; AR-03; D-109 | Review | architect |
| STD-RES-20 | Failure tests (instance, broker, database and dependency failure) must follow the test set of PMS-STD-09-Testing-and-Quality (OI-P01a-13) and be run before the go-live gate. | AP-RES-10; OI-P01a-13 | Test | QA |

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| OI-P01a-12 | Bulkheads inside a service | Separate pools per dependency and a separate worker pool for event consumers | STD-RES-04 | D-205 |

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part01 §6.4, §8.5, §19 | Redundancy, call defaults and accepted limitations |
| PMS-STD-03-API-and-Integration | Timeout, retry, breaker and redelivery values |
| PMS-STD-04-Database-and-Data | Backup, restore and recovery after a restore |
| PMS-STD-09-Testing-and-Quality | Failure tests (OI-P01a-13) |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| None | – | – | – | – |
