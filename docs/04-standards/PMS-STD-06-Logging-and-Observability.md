# PMS – Standard: Logging and Observability

Document ID: PMS-STD-06-OBS-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 22 rules from Part01 §10; no routed open item; one rule value left to the first month of Production (OI-STD-OBS-01) |
| 1.0 | 0.2 | 09-Dec-2026 | Rajesh Verma | HLD alignment (D-210): rules STD-OBS-23 to 25 added – the audit history extract procedure that the Part02 anchor and PMS-HLD-Part02-M5-SUP (ADM0020) refer to this standard for |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-203); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-203); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules for the logs, traces, metrics, dashboards and alerts of every PMS component, and for keeping personal and pay data out of them. It serves OBJ-06 (D-61) and is followed by developers, testers and IT operations.

**Inputs.** PMS-HLD-Part01 §10 (§10.1 to §10.8) and §9.8, PMS-HLD-Part01a group OBS, PMS-HLD-Part02 anchor §6.4, decisions D-101, D-111, R-04, FR-ADM-111 to 117 and NFR-SUP-04. Part01 §10 holds the design; this standard makes it mandatory for every change.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Logs

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-OBS-01 | Every component must write logs, metrics and traces to standard output or the telemetry endpoint so one collector ships them to the central stores; no component may keep its own log files. | AP-OBS-01; AP-TF-11; Part01 §10.1 | Review, Runtime | all |
| STD-OBS-02 | Every log record must be structured JSON with the standard fields of Part01 §10.3: timestamp (UTC), level, service and instance, environment, correlation id (the flow reference), trace and span id, event type, message, module, operation and process; exit records must also carry result and duration in milliseconds. | AP-OBS-02, AP-OBS-03; Part01 §10.3 | Test | backend |
| STD-OBS-03 | Event types must be limited to entry, step, exit, event-published, event-consumed, job-start, job-step, job-end, refused and error. | Part01 §10.3 | Test | backend |
| STD-OBS-04 | Levels must be ERROR, WARN, INFO and DEBUG with one meaning each; Production must log at INFO (broker and database at WARN) and DEBUG must never be enabled in Production; DEBUG may be used in Dev only. | AP-OBS-04; Part01 §10.3, §10.4 | Runtime, Test | all |
| STD-OBS-05 | Each service must log an activity record at entry, at each significant step and at exit of every API operation, every refused request, every event published or consumed, every job run and every error with its error code. | AP-OBS-05; Part01 §10.2, §10.4 | Test | backend |
| STD-OBS-06 | Business events (publish, consume, job runs) must be logged so the business KPIs of Part01 §10.6 can be derived from the logs without extra code. | AP-OBS-05; Part01 §10.6 | Test | backend |
| STD-OBS-07 | Business audit entries must be written to the audit table of the service's database; activity and security logs must go to the log store; the two must not be mixed. | AP-OBS-12; Part01 §10.1, §10.2 | Review | backend |

### 3.2 Privacy of logs

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-OBS-08 | A service must log only an allow-list of fields (ids, statuses, counts, outcomes); request and response bodies must never be logged. | AP-SEC-20; Part01 §10.8; FR-ADM-115 | Review, Test | backend |
| STD-OBS-09 | Sensitive personal attributes, hourly wage rates, salary amounts and free-text remarks must never appear in a log; passwords, temporary passwords, tokens, cookies and session secrets must never appear anywhere. | Part01 §10.8; NFR-SUP-04; D-71 | Review, Test | all |
| STD-OBS-10 | The collector must apply masking rules as a second line of defence, and the log review for unmasked values must be part of the security test. | Part01 §10.8 | Runtime, Test | operations, testers |
| STD-OBS-11 | `user_id` in a log must be the Employee Id, the Admin user name or `System`, and nothing else about the person. | Part01 §10.3 | Test | backend |
| STD-OBS-12 | Production logs (application, access, business event, security) must be kept 90 days; Dev, QA and platform logs 14 days; only IT operations may read Production logs and dashboards; developers may read Dev and QA logs. | AP-OBS-11; Part01 §10.8; D-101 | Runtime | operations |

### 3.3 Correlation, tracing and health

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-OBS-13 | The flow reference must be created by the gateway for a user request that has none, and by SMS for each job run; it must be passed in `X-Flow-Ref` on every call, in the event envelope, on every job step and audit entry, and in every error response. | AP-OBS-03, AP-INT-06; Part01 §10.5; FR-ADM-113, 114 | Test | backend |
| STD-OBS-14 | Every service and the gateway must propagate W3C Trace Context and be instrumented for distributed tracing; the sampling rate must be 100 % in the POC. | AP-OBS-07; Part01 §10.5 | Test | backend |
| STD-OBS-15 | Every component must expose liveness and readiness endpoints reachable inside the cluster only. | AP-OBS-08; Part01 §9.8 | Test, Runtime | backend, operations |

### 3.4 Metrics, dashboards and alerts

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-OBS-16 | Every service must report request rate, error rate and p95 latency; the platform must report database storage, queue depth and outbox backlog. | AP-OBS-06; Part01 §10.6, §10.7 | Runtime | backend, operations |
| STD-OBS-17 | The dashboards of Part01 §10.6 – integration, operations, business quality, service health, performance, security and business activity – must exist before go-live. | AP-OBS-09; Part01 §10.6 | Review | operations |
| STD-OBS-18 | Alerts must be set with the thresholds of Part01 §10.7: a component unavailable for 2 minutes; p95 latency above 500 ms for 10 minutes; more than 2 % 5xx for 5 minutes; any dead-letter message; unsent events older than 1 minute; reconciliation not finished by 01:30 IST, failed or with mismatches; database storage above 80 % or a missing backup for 24 hours. | AP-OBS-10; Part01 §10.7; NFR-01, NFR-02 | Runtime | operations |
| STD-OBS-19 | Alerts must be sent by email to IT operations; the reconciliation alert must also go to the product owner. | Part01 §10.7; D-111 | Runtime | operations |
| STD-OBS-20 | The availability of Production and the AWS simulation (99 % from 08:00 to 20:00 IST, Monday to Saturday) must be reported to the product owner each month. | Part01 §10.7; NFR-02 | Runtime | operations |
| STD-OBS-21 | A new alert threshold must come from an NFR or a measured baseline and must name its duration window and owner; alerts without an owner must not be created. | AP-OBS-10 | Review | operations |
| STD-OBS-22 | The sign-in security alert threshold (lockouts and refused requests above normal) must be set from the first month's measurements, then reviewed every quarter. | Part01 §10.7 | Runtime, Review | operations |

### 3.5 Audit history extract (ADM0020)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-OBS-23 | IT operations must extract a record's audit history only at the request of the HR Manager or the Finance Manager; each request must be opened as a request record with the requester, the reason and the record, and a request from anyone else must be declined. | FR-ADM-105; Part02-M5-SUP ADM0020; D-188 | Review, Runtime | operations |
| STD-OBS-24 | The extract must be read from the owning module's Production database with the read-only audit role (select on the audit table only) granted to named operations accounts; an employee's history must read both EMPLOYEE and USER_ACCOUNT entries; the entries of other modules must be linked by flow reference, and an account's security events added from the log store, only when the requester asks. | Part03 anchor §2.5; D-188, D-193; AUTH0060 | Review, Runtime | operations |
| STD-OBS-25 | The result must be a CSV file with the columns time (IST), record type, record id, field, old value, new value, process, changed by and flow reference; it must be sent only to the requester by company email as a password-protected file with the password given separately; the request record must be closed with the file name and the date. | FR-ADM-104, FR-ADM-105; Part02-M5-SUP ADM0020 | Review | operations |

## 4. Open items closed by this standard

None. The standard turns the design of Part01 §10 into rules.

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part01 §10 | Logging architecture, log record, KPIs, alerts and retention |
| PMS-STD-05-Security | Security log, masking and scans |
| PMS-STD-07-Performance-and-Scalability | Measurements behind the latency alert |
| PMS-STD-08-Resilience-and-Availability | Availability target and health behaviour |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-OBS-01 | Sign-in security alert threshold, to be set from the first month of Production | STD-OBS-22 | IT operations | End of the first month in Production |
