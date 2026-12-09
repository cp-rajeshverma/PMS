# PMS – Standard: API and Integration

Document ID: PMS-STD-03-API-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 26 rules; OI-P01a-11 (version scheme) and OI-P01a-07 (dead-letter inspection and replay) resolved; Part01 §8.5 defaults made final |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-200); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-200); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules for the PMS REST APIs, the events on the broker and the scheduled jobs that connect services: contracts, naming, versions, errors, the call and delivery defaults, and the handling of failed messages. It serves OBJ-06 (D-61) and is followed by the architect, dev leads, developers and IT operations.

**Inputs.** PMS-HLD-Part01 (§8.2 to §8.5, §9.8, §9.9, §10.5), PMS-HLD-Part01a groups EIP and INT and AP-MS-33, PMS-HLD-Part02 anchor §6.1 (API conventions), §6.2 (event conventions) and §6.3 (error codes), ADR-004 and ADR-006, decisions D-16, D-18, D-122, D-147. Where this standard and the Part02 anchor conventions state the same rule, the rule is the same; the anchor holds the detail of each convention, this standard makes it mandatory.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Contracts and naming

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-API-01 | Every REST API must have an OpenAPI 3 contract in `contracts/openapi/`, one per module and major version, written and approved before implementation; every operation must carry its API id `API-<MOD>-nn` and its function id. | AP-INT-02; D-16, D-18; Part02 anchor §6.1 | Review, Pipeline | backend |
| STD-API-02 | Every event must have a JSON schema in `contracts/events/` approved before implementation. | AP-INT-02; Part02 anchor §6.2 | Review, Pipeline | backend |
| STD-API-03 | REST paths must follow `/api/<module>/v1/<resource>` with plural kebab-case nouns and ids in the path; a status change must be a POST action sub-resource; there must be no DELETE (records are never physically deleted). | Part02 anchor §6.1; BR-CMN-06 | Review, Pipeline | backend |
| STD-API-04 | APIs that only systems call with a service token must be grouped under `/api/<module>/v1/internal/` and must not be routed by the gateway from the browser. | Part02 anchor §6.1; Part01 §9.9 | Pipeline, Test | backend |
| STD-API-05 | Event names must follow `<module>.<entity>.<past-tense-verb>`; every event must use the common envelope (event id, type, version, time, source, flow reference, trace parent, actor, subject with version, data). | AP-INT-11; Part02 anchor §6.2 | Review, Pipeline | backend |
| STD-API-06 | Payloads must use camelCase JSON, ISO dates for business dates, UTC timestamps with `Z`, money as decimal strings with 2 decimals in INR, and upper-case codes for statuses and types. | Part02 anchor §6.1; AP-DATA-13 | Review, Test | backend |
| STD-API-07 | Every list API must page on the server (`page`, `size` default 25, maximum 100) and sort and filter by named parameters; an exception (keyset paging) must be named in the module document. | AP-DATA-17; Part02 anchor §6.1 | Review, Test | backend |

### 3.2 Versions and compatibility (OI-P01a-11)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-API-08 | The major version of an API must be in its path (`v1`) and the major version of an event in `eventVersion`; each module versions its contract on its own. | AP-MS-33; AP-INT-10; Part02 anchor §6.1, §6.2 | Review, Pipeline | backend |
| STD-API-09 | Within a major version only compatible changes are allowed: adding an optional field, a new operation or a new optional parameter. Removing or renaming a field, changing a type, making a field required or changing the meaning of a value is a breaking change. | AP-MS-33; AP-INT-10; STD-ARCH-17 | Pipeline | backend |
| STD-API-10 | A breaking change must publish a new major version next to the old one; the old major must stay until every consumer has moved, and its removal must be approved by the architect and recorded in the decision log. | AP-MS-33; STD-ARCH-03 c | Review | backend |
| STD-API-11 | A consumer must ignore fields it does not know. | AP-INT-10 | Test | backend |
| STD-API-12 | A service build must carry a version `MAJOR.MINOR.PATCH`; its MAJOR must equal the major of its contract. | AP-DEV-09; OI-P01a-11 | Pipeline | backend |

### 3.3 Calls, delivery and failure handling

Values of Part01 §8.5 are final (D-200).

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-API-13 | An internal REST call must use a connect timeout of 1 s and a response timeout of 2 s; a call to the identity provider's admin API must use 1 s and 5 s. | AP-INT-08; Part01 §8.5 | Review, Test | backend |
| STD-API-14 | Only reads may be retried automatically, up to 2 times with exponential backoff; a command must never be retried automatically. | AP-INT-08; Part02 anchor §6.1 | Test | backend |
| STD-API-15 | A call to another service must be protected by a circuit breaker per downstream service that opens after 50 % failures in a window of 20 calls and goes half-open after 30 s. | AP-MS-34; Part01 §8.5 | Test | backend |
| STD-API-16 | A failed call to another service must refuse only the part of the request that needs it, with the dependency error (503, SYS family) and the flow reference. | AP-MS-34; Part02 anchor §6.1 | Test | backend |
| STD-API-17 | A state change that other services need must be published as an event through the transactional outbox: the outbox row is written in the same transaction as the change, and the relay publishes in written order and marks the row sent after the broker confirms. | AP-INT-01; ADR-006; Part02 anchor §6.2 | Review, Test | backend |
| STD-API-18 | Delivery is at least once. A consumer must be idempotent: it must check the event id, apply the ordering rule by subject version, apply the change and store the event id and version in one local transaction. | AP-INT-07; Part02 anchor §6.2 | Test | backend |
| STD-API-19 | A consumer must process an event within 30 s. An event must be redelivered up to 5 times with backoff starting at 1 s and doubling, then moved to the dead-letter queue, with an alert to IT operations. | Part01 §8.5; AP-INT-09 | Test, Runtime | backend, operations |
| STD-API-20 | A scheduled job must read through paged APIs and must be repeatable: running it again must not duplicate or undo results. | Part01 §8.4; JOB-CMN-01; AP-INT-12 | Test | backend |
| STD-API-21 | Every request and response must carry `X-Flow-Ref` and `traceparent`; every error body must repeat the flow reference. | AP-INT-06; Part02 anchor §6.1 | Test | backend |

### 3.4 Errors and security of calls

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-API-22 | Errors must be returned as problem details (RFC 9457) with the PMS code family and status: 400 VAL, 401 no or expired session, 403 ACC, 404 not found or outside the data scope (neutral), 409 CON, 422 BUS, 503 and 500 SYS. | Part02 anchor §6.1, §6.3 | Test | backend |
| STD-API-23 | Every call must carry a relayed user token or a service token; there must be no anonymous endpoint other than the sign-in redirect and the health checks. | AP-INT-04; Part01 §9.9 | Review, Test | backend |
| STD-API-24 | A request payload must not exceed 1 MB. | Part01 §9.8; AP-PERF-07 | Test | backend |

### 3.5 Dead-letter inspection and replay (OI-P01a-07)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-API-25 | IT operations must inspect a dead-letter message within one working day of its alert. A message must be replayed only after its cause is fixed, must be replayed unchanged (its body is never edited), and a replay must pass the same id and version checks, so it never undoes a newer change. | AP-INT-09; Part02 anchor §6.2; OI-P01a-07 | Review, Runtime | operations |
| STD-API-26 | Each replay must be logged with who, when, event id and result; the nightly reconciliation must confirm the outcome; a message still open after 7 days must go to the dev lead of the consuming service. | AP-INT-09, AP-INT-12; OI-P01a-07 | Runtime, Review | operations |

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| OI-P01a-11 | Version scheme and compatibility rules | Major version in path and envelope; compatible changes inside a major; breaking change as a new major next to the old; service build MAJOR.MINOR.PATCH | STD-API-08 to 12 | D-200 |
| OI-P01a-07 | Dead-letter inspection and replay | Inspect within one working day; replay unchanged after the fix; replay logged; escalation after 7 days | STD-API-25, 26 | D-200 |

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part02-Functional (anchor) §6 | Detail of the API, event and error conventions |
| PMS-STD-01-Architecture-and-Design | Contract compatibility check (STD-ARCH-17) |
| PMS-STD-08-Resilience-and-Availability | Uses the timeout, retry and breaker values of §3.3 |
| PMS-STD-06-Logging-and-Observability | Flow reference, alerts for the dead-letter queue |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-API-01 | Choice of the tool that checks OpenAPI and event schemas for breaking changes | STD-API-09 | Dev lead | Build start |
