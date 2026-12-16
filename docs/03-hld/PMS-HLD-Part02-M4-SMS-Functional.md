# PMS – HLD Part02-M4: Salary Management System (SMS) Functional Design

Document ID: PMS-HLD-Part02-M4-SMS-Functional-v1.4
Module: Salary Management System (SMS)
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 04-Dec-2026 | Rajesh Verma | First draft of §1–§2 and §3.1, based on the approved BRD set v1.0 (D-107), UX v1.1 (D-105), PMS-HLD-Part01 v1.0 rev 0.9, Part01a v1.0 rev 0.8, the Part02 anchor v1.0 rev 0.8, the Part03 anchor v1.0 rev 0.8 and the AMS, LMS and EIMS module documents as pattern; SMS Part02 design answers of 4 Dec 2026 – INT-10 as one batched, scope-checked salary-status read, event consumers with a pre-check, rate read and one transaction, from and to time copied from the approved event (OI-P03-02, functional side), reconciliation under a lease with keyset paging, review grouping (D-173) |
| 1.0 | 0.2 | 04-Dec-2026 | Rajesh Verma | §3.2.1 SMS0010 my salary drafted: API-SMS-01 one read with tiles and total over the period and one page of records, Show voided affects the list only, the three notes as separate values, the caller's current rate through API-EIMS-26 with the Employee Id of the token (shown as not available when EIMS is down), Team tab count from the SMS0120 approval-items read (D-174) |
| 1.0 | 0.3 | 04-Dec-2026 | Rajesh Verma | §3.2.2 SMS0020 accept and §3.2.3 SMS0030 dispute drafted: API-SMS-02 accept 1 to 100 own Manager Approved records with one transaction and a result per record, API-SMS-03 dispute one record with a remark, approver name read from EIMS after the commit and optional, latest remark and explanation kept as separate values with earlier rounds in the audit; codes SMS-VAL-003, SMS-BUS-001, SMS-CON-001, SMS-ACC-001 (D-175) |
| 1.0 | 0.4 | 04-Dec-2026 | Rajesh Verma | §3.2.4 SMS0040 team salary drafted: API-SMS-04 one read with Needs action (no date range, disputes first) and All records views, Needs action count on every response, team totals with All records (one row per approvee with non-voided records in the period, inactive marked), scope and names from API-EIMS-25 (503 when unavailable), attendanceId and attendanceVersion on each row (D-176) |
| 1.0 | 0.5 | 04-Dec-2026 | Rajesh Verma | §3.2.5 SMS0050 approve, §3.2.6 SMS0060 Keep as is and §3.2.7 SMS0070 reopen dialog drafted: API-SMS-05 bulk approve with one transaction per record and the attendance-still-Approved check from the applied attendance version (SMS-BUS-002), API-SMS-06 Keep as is with an explanation, the reopen dialog calling API-AMS-10 directly with attendanceId and attendanceVersion and no SMS state; codes SMS-VAL-004, SMS-BUS-002, SMS-SYS-002 (D-177) |
| 1.0 | 0.6 | 04-Dec-2026 | Rajesh Verma | §3.2.8 SMS0080 generate and §3.2.9 SMS0090 void drafted: idempotent competing consumers of the v1 events – schema check with invalid or unknown-version events straight to the dead-letter queue, pre-check of event id and version, rate read through API-EIMS-26 before any lock (SMS0080), one transaction under the applied-version row lock with re-check, copied values and attendance version, void with the reopen remarks and date, version stored without a record; redelivery 5 times then dead-letter and alert (D-178) |
| 1.0 | 0.7 | 04-Dec-2026 | Rajesh Verma | §3.2.10 SMS0100 nightly reconciliation drafted: JOB-CMN-01 under the 15-minute JOB_LOCK (sms) lease, API-AMS-11 keyset pages of 100 merged with the non-voided records by attendance-id range, missing records created under the applied-version lock with the version read, stale records voided only if created before the run start with an unchanged applied version, mismatch kinds incl. VERSION_DIFFERS, 3 retries then FAILED with an alert, 90-day processed-event clean-up, run and mismatch rows (D-179) |
| 1.0 | 0.8 | 04-Dec-2026 | Rajesh Verma | §3.2.11 SMS0110 and §3.2.12 SMS0120 drafted: API-SMS-07 salary status of 1 to 100 attendance ids with the relayed user token and the SMS scope check (NONE, NOT_IN_SCOPE), API-SMS-08 role-shaped Salary card (earnings this month, to-review summary, waiting count, Admin last finished run; the Employee card never calls EIMS), API-SMS-09 approval items with disputes first then oldest, attendanceId and attendanceVersion; all 12 functions drafted (D-180) |
| 1.0 | 0.9 | 04-Dec-2026 | Rajesh Verma | §4 (NFR summary, API inventory API-SMS-01 to 09, consumed events, JOB-CMN-01, error catalogue of 11 codes) and §5 (future scope, open item OI-P02M4-01, items brought forward (a) to (d) and OI-P03-02, requirements handed to PMS-HLD-Part03-M4-SMS) drafted; all sections reviewed (D-181) |
| 1.0 | 0.10 | 04-Dec-2026 | Rajesh Verma | Correction found while modelling the data: audit columns of SMS0020, SMS0030, SMS0050, SMS0060 and SMS0090 aligned with the SMS audit list – approver, decision, accepted, disputed and void times recorded by the audit entry's changed_by and changed_at, not as separate fields (PMS-HLD-Part03-M4-SMS §3.7, D-186, as D-160) |
| 1.0 | 0.11 | 09-Dec-2026 | Rajesh Verma | HLD set consistency check (D-195): forward references to the written documents and current revisions; SMS0010 notes – API-EIMS-26 purpose aligned in PMS-HLD-Part02-M1-EIMS (D-174) |
| 1.0 | 0.12 | 09-Dec-2026 | Rajesh Verma | Open item OI-P02M4-01 prepared for the business in PMS-HLD-Open-Items-Note §1 (recommendation A, decision by 10 Dec 2026); still open (D-196) |
| 1.0 | 0.13 | 09-Dec-2026 | Rajesh Verma | Alignment with the 12 standards (D-198 to D-209) and D-201: dead-letter references name PMS-STD-03; the mismatch relationship reads "checked by the service" (no foreign keys) |
| 1.0 | 0.14 | 09-Dec-2026 | Rajesh Verma | Decisions of 9 Dec 2026 (D-213): SMS0110 extended with API-SMS-10 (INT-11, SMS-VAL-005); only Keep as is for an inactive owner; approved texts; OI-P02M4-01 and OI-P02M2-02 closed; OI-P03-02 confirmed |
| 1.0 | 0.15 | 09-Dec-2026 | Rajesh Verma | Product owner decision of 9 Dec 2026: OI-P02M1-04 closed – the Administrator may decide a record left without an active approver, with a justification, to close the process |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | Change for v1.1 (D-218): Administrator exception of D-214 (BR-SMS-14, VR-SMS-05) in SMS0050 and SMS0060 – data scope, API-SMS-05 justification, remarks, SMS-VAL-006, audit, scenarios SMS0050-S10, S11 and SMS0060-S09; §4.2, §4.5; §2.1 BRD reference updated to v1.1 (D-217) |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | Approved baseline v1.1 (D-218); later changes only through change requests |
| 1.2 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change for v1.2 (D-227): SMS0100 never voids an Accepted record, mismatch ACCEPTED_NOT_APPROVED (BR-SMS-11, D-223), scenario SMS0100-S13; SMS0040 Manager Approved record of an inactive owner final with the note "Owner inactive" (BR-SMS-15, D-225); voided-record notice on the home dashboard – SMS0010, SMS0120, API-SMS-11 (NOT-SMS-06, D-223), scenario SMS0120-S12; §2.1 BRD reference updated to v1.5 (D-225) |
| 1.2 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.2 (D-227); later changes only through change requests |
| 1.3 | 0.1 | 15-Dec-2026 | Rajesh Verma | Change request (D-229), draft: §3.1.1, SMS0040 (scope, scenario S07) and SMS0120 include the BR-SMS-14 exception records in the Admin scope; SMS0090 never voids an Accepted record (§3.1.4 rows 2 and 10, step 2, post-conditions, error row, activity log, scenario S09; BR-SMS-11) |
| 1.3 | 1.0 | 15-Dec-2026 | Rajesh Verma | Approved baseline v1.3 (D-231); later changes only through change requests |
| 1.4 | 0.1 | 16-Dec-2026 | Rajesh Verma | Change request (D-234), draft – the pre-build fixes of QR-015 (D-232, D-233): SMS0040, SMS0050, SMS0060 Admin exception scope narrowed to the records waiting for a decision (Generated or Disputed) as BR-SMS-14, scenario SMS0040-S07 (QF-011); SMS0120 voidedUnseenCount in API-SMS-08 and NOT-SMS-06 in the traceability (QF-012); SMS-VAL-006 added to §4.5 and the misplaced row removed from SMS0110 (QF-039); SMS0110 trigger for the role change (QF-001) |
| 1.4 | 1.0 | 16-Dec-2026 | Rajesh Verma | Approved baseline v1.4 (D-235); later changes only through change requests |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 04-Dec-2026 | §1–§3.1 approved (D-173); §3.2.1 SMS0010 approved (D-174); §3.2.2–§3.2.3 SMS0020–SMS0030 approved (D-175); §3.2.4 SMS0040 approved (D-176); §3.2.5–§3.2.7 SMS0050–SMS0070 approved (D-177); §3.2.8–§3.2.9 SMS0080–SMS0090 approved (D-178); §3.2.10 SMS0100 approved (D-179); §3.2.11–§3.2.12 SMS0110–SMS0120 approved (D-180); §4–§5 approved, all sections reviewed (D-181); audit cells corrected (D-186) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 04-Dec-2026 | §1–§3.1 approved (D-173); §3.2.1 SMS0010 approved (D-174); §3.2.2–§3.2.3 SMS0020–SMS0030 approved (D-175); §3.2.4 SMS0040 approved (D-176); §3.2.5–§3.2.7 SMS0050–SMS0070 approved (D-177); §3.2.8–§3.2.9 SMS0080–SMS0090 approved (D-178); §3.2.10 SMS0100 approved (D-179); §3.2.11–§3.2.12 SMS0110–SMS0120 approved (D-180); §4–§5 approved, all sections reviewed (D-181); audit cells corrected (D-186) – approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Business analyst | | | |
| Dev lead | | | |
| Product owner | Rajesh Verma | 13-Dec-2026 | Approved – v1.1 re-baseline signed off (D-218) |
| Product owner | Rajesh Verma | 15-Dec-2026 | Approved – v1.2 re-baseline signed off (D-227) |

## 2. Introduction: Function design

This document describes the high-level solution approach for each system function of the Salary Management System (SMS) module: APIs, event consumers, the nightly job, database and scenarios. Architecture-wide decisions (stack, resilience defaults, logging, security) are in PMS-HLD-Part01; cross-module flows and common design conventions (API, events, errors, audit and activity log, frontend) are in the Part02 anchor. Neither is repeated here. It follows the structure and depth of PMS-HLD-Part02-M2-AMS-Functional, the producer of the events SMS consumes and the caller of its salary-status read.

Reading rules:

- Conventions of the Part02 anchor §2 apply: function ids `SMS0010` to `SMS0120` in steps of 10 (anchor §4); API references `[API-SMS-nn : METHOD /api/sms/v1/<resource> (Purpose : …)]`, rolled up in §4.2; business statuses stay in PMS-BRD-M4-SMS §6.1; the design is technology-neutral and names the gateway, broker and identity provider by role.
- Requirements, rules and screen behaviour are referenced by their BRD and UX ids (FR-SMS, VR-SMS, BR-SMS, BR-CMN, FR-CMN, SCR-SMS, SCR-SH, UJ-SMS, UJ-SYS) and not restated. Column definitions belong to PMS-HLD-Part03-M4-SMS-Datamodel; this document names the entities SALARY_RECORD, ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH, JOB_LOCK (sms) and AUDIT_ENTRY and the rules of the Part03 anchor, not columns.
- Cross-module flows XF-02 to XF-05 and XF-08 stay in the Part02 anchor §5; the function chapters here design only the SMS steps of each flow. The AMS side (AMS0050 and AMS0080 as callers of SMS0110, AMS0080 reopen called from the SMS0070 dialog, AMS0090 outbox relay and event schemas v1, AMS0100 reconciliation read API-AMS-11) is designed in PMS-HLD-Part02-M2-AMS; the EIMS APIs SMS calls (API-EIMS-22 to 26) in PMS-HLD-Part02-M1-EIMS.
- Design status per function: Not started until its chapter is drafted, then Draft, In review, Approved or Deferred (D-123).
- Notifications: none by email in the POC (C-05, NM is Phase 2). Each function's §3.2.n.5.9 shows "None (C-05)" with its audit and activity-log entries; the in-app items of BRD §10 (NOT-SMS-01 to 07) are list statuses, tiles, dashboard to-do items, inbox items and the Admin last-run tile supplied by SMS0010, SMS0040 and SMS0120.
- SMS publishes no events. It consumes `ams.attendance.approved` v1 and `ams.attendance.reopened` v1 through one durable subscription (SMS0080, SMS0090) and runs one scheduled job, JOB-CMN-01 (SMS0100). §4.3 and §4.4 record them.
- Every diagram keeps a text-version table.

**Settled in this document (D-173).**

- **INT-10 salary-status read (prompt item (a), D-150, D-152).** SMS0110 is one batched read for AMS: 1 to 100 attendance ids per call, relayed user token, answered per id with the status of the non-voided salary record (GENERATED, MANAGER_APPROVED, ACCEPTED, DISPUTED) or NONE, and the attendance version SMS last applied. SMS checks the caller's scope itself through API-EIMS-25 (approvees) – it never trusts the caller to have filtered the ids – and returns NOT_IN_SCOPE for ids of other owners. One read serves the AMS0050 History page and the server-side check before a reopen (AMS0080, D-122). API id and endpoint are assigned in §3.2.11 and recorded in the anchor §7.1 INT-10 row at close-out.
- **Attendance id and version in salary-record responses (prompt item (b), D-152).** Every salary-record row SMS returns to an approver (SMS0040 and the approval items of SMS0120) carries `attendanceId` and `attendanceVersion` – the version SMS last applied for that attendance – so the SMS0070 dialog can call AMS0080 [API-AMS-10] with the attendance version.
- **Event consumers (prompt item (c), anchor §6.2, D-122, D-153).** SMS0080 and SMS0090 are idempotent competing consumers of the v1 events. Each delivery is first pre-checked without a transaction: a known event id (PROCESSED_EVENT) or a subject version not above the last applied version (ATTENDANCE_APPLIED_VERSION) is acknowledged with no change and logged as duplicate or stale. For an approved event that still applies, SMS reads the current hourly wage rate through API-EIMS-26 (INT-05, service token) before any lock is taken (XF-02 step 6). Then one local transaction locks or creates the attendance's applied-version row, repeats both checks, writes the salary change, the processed event id, the applied version and the audit entries with the event's actor (anchor §6.2). A rate read or database failure leaves the event unacknowledged: redelivery up to 5 times with backoff, then the dead-letter queue and an alert (Part01 §8.5); the nightly reconciliation repairs the outcome. Dead-letter inspection and replay stay with the standard (OI-P01a-07, reference only).
- **Attendance from and to time (OI-P03-02, functional side).** SMS holds the from and to time shown on the salary screens as values copied into the salary record when it is generated – from the approved event, which carries them since D-147, or from the API-AMS-11 row when the reconciliation generates the record. No read from AMS at view time, so the salary screens do not depend on AMS. The columns are defined in PMS-HLD-Part03-M4-SMS-Datamodel.
- **Nightly reconciliation (prompt item (d), D-24, D-128, D-154, D-160).** SMS0100 runs JOB-CMN-01 at 01:00 IST under the JOB_LOCK (sms) row of the job, with the AMS layout and lease rule (a 15-minute lease on the database clock, renewed while the run is alive). It reads API-AMS-11 in keyset pages of 100 in attendance-id order and merges each page with the non-voided salary records of the same id range: it creates missing records (rate read per record, BR-SMS-02) and voids stale ones, one transaction each, storing the version it read under the same ordering rule as the consumers; other mismatches – more than one non-voided record, hours that differ, owner or work date that differ – are logged in RECONCILIATION_MISMATCH and never changed (FR-SMS-044). A failed page read is retried 3 times with backoff; a run that still fails is logged FAILED with its flow reference and an alert, and the next night repairs. The last step deletes processed event ids older than 90 days (Part03 anchor §7). Each run is logged in RECONCILIATION_RUN.
- **No in-memory copies (OI-P03-03, D-147).** SMS keeps no copy of employee details, approver, approvees or the hourly wage rate: every request that needs them reads EIMS at that moment, one batched call per request (API-EIMS-22 to 26, D-138). The rate is copied into the salary record only as the record's own value (BR-SMS-02), never as a cache.

**Threat review in §3.2.n.5.8 (D-130).** Every function's "Security & data privacy" part keeps the template's five rows and adds one "Threat review" row per trust boundary the function crosses, naming only the STRIDE threats that apply there and the existing control by reference. A threat without an existing control becomes an open item of this document (§5.2). SMS crosses no identity-provider boundary (TB-4).

| Boundary | From → to | Typical threats | Existing controls (reference) |
| --- | --- | --- | --- |
| TB-1 | Browser → edge and API gateway | S (stolen session), T (forged request), I (data in transit), D (request flood) | HttpOnly session cookie and CSRF token (ADR-004, Part01 §9.6); TLS with HSTS, WAF and rate limit at the edge (ADR-005, Part01 §9.8); payload limit 1 MB |
| TB-2 | API gateway → SMS service | S (call without a valid user), E (route or record outside the role or data scope), R (action without a trace), I (wage rate or amount shown outside the scope) | Gateway route per role group, access token validated again by the service (Part01 §9.7, §9.8); role and data scope in the service and in the query (UM0060); neutral refused response (anchor §6.3, D-99); flow reference and activity log (Part01 §10.3, §10.5); rate and amounts never logged (Part01 §10.8) |
| TB-3 | SMS → EIMS and AMS; AMS and the shell → SMS; broker → SMS subscription | S (caller or publisher not the service it claims), E (internal API reached from the browser), I (more data than the caller needs), T (forged or replayed event), D (event flood or poison message) | Service token or relayed user token, network policies per service pair (Part01 §9.9, D-111); `/internal/` APIs never routed by the gateway (anchor §6.1); responses limited to the fields of the integration (INT-03 to 05, 07, 10); broker credentials per service, consume right on the SMS subscription only (Part01 §9.10); event id and subject-version checks (anchor §6.2); redelivery limit, processing time limit and dead-letter queue (Part01 §8.5); flow reference carried on every call and event |
| TB-5 | SMS service → sms database | T (change outside the application), R (change without audit), I (data at rest – wage rate and amounts) | Database per service with its own credentials (Part03 anchor §2.2); audit entry in the same transaction, insert-and-select-only grant on AUDIT_ENTRY (Part03 anchor §2.5); encrypted storage and backups (Part03 anchor §6, Sensitive – pay) |

### 2.1 Reference documents

**Requirement documents**

| # | Document | Version |
| --- | --- | --- |
| 1 | PMS-BRD (anchor) – §4.3 roles and data scope, §5.3 dashboard and inbox, §6 BR-CMN (BR-CMN-13 rate, 15 reopen, 16 voided, 17 approved only), §7 INT-01 to INT-05, INT-07, INT-10, JOB-CMN-01; PMS-BRD-M4-SMS; PMS-BRD-M5-SUP (FR-UM-015, FR-ADM-101 to 117) | v1.6, approved baseline (D-231) |
| 2 | UX Journey Index and UX Summaries SCR-SMS-01, SCR-SMS-02, SCR-SH-03, SCR-SH-04; mockups `docs/01-ux/mockups/html/scr-sms-0*.html` | v1.1 (D-105) |
| 3 | Decision log / ADRs | D-01 to D-173; ADR-001 to ADR-006 (ADR-006 outbox, idempotent consumer and nightly reconciliation above all) |

**Design documents**

| # | Document | Purpose |
| --- | --- | --- |
| 1 | PMS-HLD-Part01-Architecture-and-Design v1.0 rev 0.13 | Overall architecture and design: integration catalogue §8.2 (rows 1 to 5, 8, 11), outbox, job lock and broker §8.3, resilience defaults §8.5, authorization §9.7 to §9.9, log record §10.3, flow reference §10.5, alerts §10.7, masking §10.8, load tests (§14), NFR realization §16.3 |
| 2 | PMS-HLD-Part01a-Principles-Patterns-Decisions v1.0 rev 0.10 | Principles and patterns catalogue; ADR register |
| 3 | PMS-HLD-Part02-Functional (anchor) v1.0 rev 0.14 | Function index §4, cross-module flows XF-02 to XF-05 and XF-08 (§5), API, event, error, audit and frontend conventions (§6), roll-up inventories (§7) |
| 4 | PMS-HLD-Part02-M2-AMS-Functional v1.0 rev 0.15 | Pattern of this document; AMS0050 and AMS0080 call SMS0110 (INT-10); AMS0080 [API-AMS-10] called from the SMS0070 dialog; AMS0090 event schemas v1 (§4.3); AMS0100 [API-AMS-11] read by SMS0100 |
| 5 | PMS-HLD-Part02-M3-LMS-Functional v1.0 rev 0.11 | Latest depth; one read per screen, bulk decisions with a result per item, dashboard card and approval items pattern (D-163 to D-168) |
| 6 | PMS-HLD-Part02-M1-EIMS-Functional v1.0 rev 0.16 | EIMS APIs that SMS calls: API-EIMS-22 to 25 (INT-03, INT-04) and API-EIMS-26 (INT-05, hourly wage rate, service token) |
| 7 | PMS-HLD-Part02-M5-SUP-Functional v1.0 rev 0.10 | UM0060 role and data-scope checks, UM0070 no-access page, ADM0010 to ADM0060 audit, activity log and flow reference |
| 8 | PMS-HLD-Part03-Datamodel (anchor) v1.0 rev 0.12, PMS-HLD-Part03-M2-AMS-Datamodel v1.0 rev 0.8 (JOB_LOCK layout and lease rule, D-160) and PMS-HLD-Part03-M4-SMS-Datamodel | Data model: sms ownership, conventions, common columns, common audit entry, cross-service rows; SMS entity definitions |
| 9 | API contract `contracts/openapi/sms-v1.yaml` (planned); event schemas `contracts/events/ams.attendance.approved-v1.json` and `ams.attendance.reopened-v1.json` (D-153) | OpenAPI 3 contract of the SMS APIs; the event schemas SMS consumes |

## 3. Module: Salary Management System

### 3.1 Preread

#### 3.1.1 Overview

SMS keeps one salary record per approved attendance day: hours, the hourly wage rate copied at generation and the amount (BR-SMS-01, 02, 05). Records are generated and voided only by the system; people approve, accept, dispute or keep them as is (BR-SMS-04, 06, 10).

| Item | Detail |
| --- | --- |
| What it does | My salary tiles, list and total for a period; accept one or several and dispute one with a remark; team salary with Needs action, All records and team totals; approve generated records (one or several); Keep as is with an explanation; the reopen dialog that calls AMS; generate on attendance approved and void on attendance reopened; nightly reconciliation with a run log; salary status for AMS; SMS card, to-do items, inbox items and the Admin last-run tile for the shell (PMS-BRD-M4-SMS §7, §11, §12) |
| Who uses it | Employee and Manager (own salary); Manager (direct reports' records, active and inactive); Admin (the top-level employee's records and, as an exception, records left without an active approver (BR-SMS-14, D-214), through SCR-SMS-02 and the approvals inbox, D-58, D-63; the last reconciliation run on the dashboard); AMS (INT-10); the broker subscription (INT-01, INT-02); the scheduler (JOB-CMN-01) – BRD §4 |
| What it owns | Data in the sms database: SALARY_RECORD and the system tables ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH, JOB_LOCK and AUDIT_ENTRY (Part03 anchor §2.2). APIs under `/api/sms/v1`: the screen APIs of SCR-SMS-01 and 02 and the APIs AMS and the shell use – INT-07 and INT-10 (§4.2). The durable SMS subscription on the attendance events topic |
| What it does not own | Attendance and its status – AMS (events INT-01, INT-02; API-AMS-11; the reopen itself, AMS0080); employee details, reporting line, approver and approvees, the hourly wage rate – EIMS (INT-03 to INT-05) |
| Depends on | EIMS (API-EIMS-22 to 26); AMS (API-AMS-10 from the SMS0070 dialog, API-AMS-11 for SMS0100); the broker topic and the SMS subscription; API gateway and shell (session, routing, layout); ADM0010 to ADM0060 for audit, activity log and flow reference |
| Used by | Shell (INT-07: SMS card, inbox items and last-run tile, SH0020 to SH0040); AMS (INT-10, SMS0110 – AMS0050, AMS0080) |
| In-memory copies of other services' data | None (OI-P03-03, D-147). Values copied from the approved event or API-AMS-11 (Employee Id, work date, from and to time, hours) and the rate read at generation are the salary record's own values, kept with it (Part03 anchor §2.2, §5) |
| Events and jobs | Consumes `ams.attendance.approved` v1 (SMS0080) and `ams.attendance.reopened` v1 (SMS0090); runs JOB-CMN-01 (SMS0100); publishes no events (BRD §11) |

#### 3.1.2 Module process flow

```mermaid
flowchart TD
  EV1(["AMS event: attendance approved"]) --> F80["SMS0080 Generate<br/>(rate from EIMS, copied values)"]
  J0(["Scheduler 01:00 IST"]) --> F100["SMS0100 Reconciliation<br/>(create missing, void stale, log mismatches)"]
  F80 --> GE["Generated"]
  F100 --> GE
  M0(["Approver: Team tab or approvals inbox"]) --> F40["SMS0040 Team salary<br/>(Needs action, All records, totals)"]
  GE --> F40
  F40 --> F50["SMS0050 Approve, one or several"]
  F50 --> MA["Manager Approved"]
  E0(["Employee or Manager: My salary"]) --> F10["SMS0010 My salary<br/>(tiles, list, total, Show voided)"]
  MA --> F10
  F10 --> Q1{"Employee decision"}
  Q1 -- "accept, one or several" --> F20["SMS0020 Accept"]
  Q1 -- "dispute one with a remark" --> F30["SMS0030 Dispute"]
  F20 --> AC["Accepted, final"]
  F30 --> DI["Disputed"]
  DI --> Q2{"Approver decision"}
  Q2 -- "keep as is with an explanation" --> F60["SMS0060 Keep as is"]
  F60 --> MA
  Q2 -- "reopen attendance" --> F70["SMS0070 Reopen dialog<br/>(calls AMS0080)"]
  F70 -.-> EV2(["AMS event: attendance reopened"])
  EV2 --> F90["SMS0090 Void"]
  F90 --> VO["Voided, final"]
  F100 -. "attendance no longer Approved" .-> VO
  A1(["AMS0050 History, AMS0080 check"]) -.-> F110["SMS0110 Salary status (INT-10)"]
  SH(["Shell: Home and Approvals"]) -.-> F120["SMS0120 Card, to-do items, inbox items, last run"]
```

**Text version of the diagram**

| Step | Function id | Actor | From state | Action / decision | To state / handover |
| --- | --- | --- | --- | --- | --- |
| 1 | SMS0080 | System (SMS subscription) | – | Attendance approved event: duplicate and version checks, rate read, record generated | Generated; inbox item for the approver (SMS0120) |
| 2 | SMS0100 | System (scheduler, 01:00 IST) | – or any non-voided status | Compare approved attendance with salary records; create missing, void stale (never an Accepted record, which is only logged, BR-SMS-11), log other mismatches | Generated or Voided; Accepted unchanged; run logged |
| 3 | SMS0040 | Manager; Admin for the top-level employee | Generated, Disputed, decided | Needs action, All records and team totals | Read only |
| 4 | SMS0050 | As step 3 | Generated | Approve one or several (attendance still Approved) | Manager Approved |
| 5 | SMS0010 | Employee, Manager (own) | Any | Tiles, list and total for a period; Show voided; Team tab for a manager | Read only |
| 6 | SMS0020 | Owner | Manager Approved | Accept one or several | Accepted (final) |
| 7 | SMS0030 | Owner | Manager Approved | Dispute one with a remark | Disputed; inbox item for the approver |
| 8 | SMS0060 | As step 3 | Disputed | Keep as is with an explanation | Manager Approved (back to step 5) |
| 9 | SMS0070 | As step 3 | Disputed | Reopen dialog: remarks, then AMS0080 with the attendance version | Attendance Rejected in AMS; reopened event |
| 10 | SMS0090 | System (SMS subscription) | Generated, Manager Approved or Disputed (never Accepted, BR-SMS-11) | Attendance reopened event: duplicate and version checks, void | Voided (final) with the reopen remarks and date; an Accepted record stays Accepted and is logged |
| 11 | SMS0110 | AMS (relayed user token) | – | Salary status for up to 100 attendance ids | Read only (XF-03) |
| 12 | SMS0120 | Shell | – | SMS card, to-do items, inbox items, Admin last-run tile | Read only (XF-05) |

#### 3.1.3 High-level ER diagram

Entity level only; full definitions in PMS-HLD-Part03-M4-SMS-Datamodel.

```mermaid
flowchart LR
  SAL["SALARY_RECORD"]
  AAV["ATTENDANCE_APPLIED_VERSION"]
  PE["PROCESSED_EVENT"]
  RR["RECONCILIATION_RUN"]
  RM["RECONCILIATION_MISMATCH"]
  JL["JOB_LOCK (sms)"]
  AUD["AUDIT_ENTRY<br/>(insert-only)"]
  EMP(["Employee in EIMS<br/>(by Employee Id, no FK)"])
  ATT(["Attendance in AMS<br/>(by attendance id, no FK)"])
  SAL -- "belongs to (0..n : 1)" --> EMP
  SAL -- "is paid for (0..n : 1)" --> ATT
  AAV -. "last applied version of (1 : 1)" .-> ATT
  RM -- "found by (0..n : 1)" --> RR
  AUD -. "records changes of (by record type and id)" .-> SAL
```

**Text version of the diagram**

| Entity | Related entity | Relationship | Cardinality | Rule |
| --- | --- | --- | --- | --- |
| SALARY_RECORD | Employee (EIMS) | belongs to, by Employee Id copied from the attendance | 0..n : 1 | No foreign key across databases (Part03 anchor §2.2) |
| SALARY_RECORD | Attendance (AMS) | is paid for, by attendance id | 0..n : 1 | At most one non-voided record per attendance (BR-SMS-01, NFR-06) – a database rule, handed to PMS-HLD-Part03-M4-SMS; voided records are kept (BR-SMS-10) |
| SALARY_RECORD | Employee (EIMS) | decided by, approver id stored only with the decision | 0..n : 0..1 | Approver resolved from EIMS whenever an item is listed or decided (BR-CMN-02, XF-08) |
| ATTENDANCE_APPLIED_VERSION | Attendance (AMS) | last applied version of, by attendance id | 1 : 1 | One row per attendance whose event or reconciliation was applied; its row lock serialises two SMS instances on one attendance (anchor §6.2) |
| PROCESSED_EVENT | Event of the attendance topic | consumed event id | 1 : 1 | Unique event id; deleted after 90 days by the last step of JOB-CMN-01 (Part03 anchor §7) |
| RECONCILIATION_MISMATCH | RECONCILIATION_RUN | found by | 0..n : 1 | Reference inside sms checked by the service (no foreign key, D-201); attendance and salary record held by id |
| JOB_LOCK (sms) | – | – | One row per job | JOB-CMN-01 lease, same layout and lease rule as JOB_LOCK (ams) (D-160) |
| AUDIT_ENTRY | SALARY_RECORD | records each change | 0..n : 1 | Record type SALARY_RECORD; no foreign key; written in the same transaction (Part03 anchor §2.5) |

#### 3.1.4 Status lifecycle

Business statuses and transitions are defined in PMS-BRD-M4-SMS §6.1. Technical handling:

- Salary status is the `status` of SALARY_RECORD with a check constraint of the BRD codes GENERATED, MANAGER_APPROVED, ACCEPTED, DISPUTED, VOIDED. Records are never deleted; `is_active` stays true, no user action sets it in the POC (BR-CMN-06).
- Each user transition is one command API of the owning function. The service checks the actor, data scope and current status, then updates the record with the version the command carries (row_version + 1); a version or status that no longer matches is refused (SMS-CON-001 or a BUS code) and nothing changes (anchor §6.1, VR-SMS-04).
- System transitions (generate, void) are made by the consumers and the reconciliation under the ordering rule of the anchor §6.2; they carry no user version and run in the transaction that stores the applied attendance version.
- No transition emits an event (BRD §11).
- Every transition writes its audit entries in the same local transaction and an activity-log record with the function's step names (anchor §6.4). For system transitions the audit actor is the event's actor (SMS0080, SMS0090) or SYSTEM for the reconciliation. Approver and decision time are recorded as the record's approver id and approved date (BRD §9.1).

| Transition | Enforced in | Event emitted | Audit / activity entry |
| --- | --- | --- | --- |
| – → Generated | SMS0080 (event), SMS0100 (reconciliation) | None | SALARY_RECORD `created` with initial values; actor from the approved event, or SYSTEM |
| Generated → Manager Approved | SMS0050 | None | `status`; approver and decision time recorded as the entry's changed_by and changed_at |
| Manager Approved → Accepted | SMS0020 | None | `status`; acceptance time recorded as the entry's changed_at |
| Manager Approved → Disputed | SMS0030 | None | `status`, dispute remark; dispute time as the entry's changed_at |
| Disputed → Manager Approved | SMS0060 | None | `status`, resolution explanation; approver and decision time as changed_by and changed_at |
| Generated, Manager Approved, Disputed → Voided | SMS0090 (event), SMS0100 (reconciliation) | None | `status` with the void reason (reopen remarks, or the reconciliation reason); actor from the reopened event, or SYSTEM; void time as changed_at |

#### 3.1.5 System function index

| Function id | System function | Type (screen / API / backend job) | UX screen | Delivery phase | Design status |
| --- | --- | --- | --- | --- | --- |
| SMS0010 | View my salary – period, tiles, records, voided toggle, total (FR-SMS-001 to 006, 012 to 014) | Screen | SCR-SMS-01 | POC | Approved |
| SMS0020 | Accept salary records, one or several (FR-SMS-007, 008, 011) | Screen | SCR-SMS-01 | POC | Approved |
| SMS0030 | Dispute a salary record with a remark (FR-SMS-009 to 011) | Screen | SCR-SMS-01 | POC | Approved |
| SMS0040 | View team salary – needs action, all records, team totals (FR-SMS-020, 021, 023, 027 to 029) | Screen | SCR-SMS-02 | POC | Approved |
| SMS0050 | Approve generated salary records, one or several (FR-SMS-022, 024) | Screen | SCR-SMS-02, SCR-SH-04 | POC | Approved |
| SMS0060 | Close a dispute with Keep as is (FR-SMS-025) | Screen | SCR-SMS-02, SCR-SH-04 | POC | Approved |
| SMS0070 | Start a reopen from a disputed salary record – dialog calling AMS0080 (FR-SMS-026) | Screen | SCR-SMS-02, SCR-SH-04 | POC | Approved |
| SMS0080 | Generate a salary record on attendance approved (FR-SMS-040, 041; INT-01, INT-05) | Backend process (event) | – | POC | Approved |
| SMS0090 | Void the salary record on attendance reopened (FR-SMS-042; INT-02) | Backend process (event) | – | POC | Approved |
| SMS0100 | Nightly salary reconciliation (FR-SMS-043 to 045; JOB-CMN-01) | Backend job | – | POC | Approved |
| SMS0110 | Provide salary status for approved attendance (FR-SMS-046; INT-10) | API | – | POC | Approved |
| SMS0120 | Supply SMS dashboard tiles, to-do items, inbox items and last reconciliation run (INT-07) | API | SCR-SH-03, SCR-SH-04 | POC | Approved |

Review grouping (each review adds a revision row): R1 §1–§3.1 · R2 SMS0010 · R3 SMS0020–SMS0030 · R4 SMS0040 · R5 SMS0050–SMS0070 · R6 SMS0080–SMS0090 · R7 SMS0100 · R8 SMS0110–SMS0120 · R9 §4–§5.

### 3.2 SMS system functions

#### 3.2.1 SMS0010 – View my salary (Module: SMS, Approved)

##### 3.2.1.1 Purpose, trigger and conditions

The employee sees their own salary records for a period with the four tiles and the period total, shows or hides voided records, and starts an accept or a dispute.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Employee or Manager opens "Salary" (menu or the dashboard "Review" to-do), changes the period, the Show voided toggle or the page, or returns after an accept or a dispute |
| Pre-conditions | Signed in as Employee or Manager |
| Post-conditions | None – read only |

##### 3.2.1.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read; starts SMS0020 (Accept, Accept selected) and SMS0030 (Dispute) | Own records only: Employee Id from the token, never from the request |
| Manager | Read (own records, as Employee); the "Team" tab opens SMS0040 | Own records only |
| Admin | None – route refused (SMS-ACC-002); the Admin has no salary of their own (D-24, D-58) | – |

##### 3.2.1.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-001 to 006, 012 to 014; RPT-SMS-05; NOT-SMS-02, 03, 05, 06 |
| BRD business / validation rules | VR-SMS-03; BR-SMS-05, 07, 09, 10, 12; BR-CMN-16, BR-CMN-18 |
| BRD NFRs | NFR-01, NFR-02, NFR-03, NFR-04, NFR-05 |
| UX | UJ-SMS-02, UJ-SMS-04; SCR-SMS-01 |
| Decisions | D-05, D-24, D-25, D-33, D-58, D-90, D-105, D-124, D-130, D-138, D-147, D-173, D-174 |
| Related functions – depends on | EIMS0190 (API-EIMS-26, the caller's current rate, service token), UM0060, UM0070, ADM0030, ADM0040 |
| Related functions – used by | SMS0020 (Accept), SMS0030 (Dispute), SMS0040 ("Team" tab, count from the SMS0120 approval-items read) |

##### 3.2.1.4 Navigation & prototype reference

**Navigation:** Menu > Salary > My salary (Team tab for a manager)

**Prototype:** `docs/01-ux/mockups/html/scr-sms-01-my-salary.html` · UX summary `docs/01-ux/ux-summary/scr-sms-01-my-salary.md`

##### 3.2.1.5 Solution approach

###### 3.2.1.5.1 Design description

The [View my salary] function lets users work with the following sections / activities:

1. Period, Show voided and the tiles
2. Current rate line
3. Record list with notes and row actions, and the period total
4. Team tab

**Period, Show voided and the tiles**

1. The period (`from`, `to`, work dates in IST) defaults to the first day of the current month to today (FR-SMS-002, BR-CMN-18); From must be on or before To (VR-SMS-03). Show voided is off by default (D-25).
2. Data fetched via [API-SMS-01 : GET /api/sms/v1/my-salary (Purpose : the caller's tiles and total for a period and one page of their salary records, with the current rate)].
3. DB entity: [SALARY_RECORD]
4. When the page opens, the frontend also sends [API-SMS-11 : POST /api/sms/v1/my-salary/voided-notices/seen (Purpose : mark the caller's voided-record notices as seen)], which sets `void_seen_at` on the caller's VOIDED records that have none; the home-dashboard notice (SMS0120) then ends (NOT-SMS-06, D-223). A failure is logged and does not affect the page.
5. Tiles over the caller's records whose work date lies in the period (FR-SMS-001, RPT-SMS-05): Earned = sum of the amounts of Manager Approved and Accepted records; To review = count and sum of the amounts of Manager Approved records; Waiting for manager = count of Generated records; Disputed = count of Disputed records. Voided records never count (BR-SMS-09, BR-CMN-16). Tiles and the total ignore the toggle and the page.

**Current rate line**

1. The caller's current hourly wage rate (FR-SMS-003) is read from EIMS through [API-EIMS-26 : GET /api/eims/v1/internal/employees/{employeeId}/hourly-wage-rate (Purpose : current hourly wage rate)] with the SMS service token, for the Employee Id taken from the caller's access token only (D-174). API-EIMS-22 does not return the rate to an employee (Admin-only field), so this is the one way SMS can show it without an EIMS change.
2. The rate is display only and is never copied or cached by this function; the rates used for amounts are the ones copied into each record at generation (BR-SMS-02).
3. If EIMS cannot be read, the response is still 200 with `rateAvailable` = false and no rate; the line shows "Rate not available" (D-174). Salary data never depends on EIMS.

**Record list with notes and row actions, and the period total**

1. One page of the caller's records in the period, newest work date first, then the record id descending (FR-SMS-003); server-side paging per anchor §6.1 (`page`, `size` default 25). With Show voided off, Voided records are left out; with it on they are listed and the frontend shows them greyed with the amount struck through and the "Voided" badge (FR-SMS-005).
2. Each row carries date, from and to time (copied at generation, D-173), hours, rate, amount, status, the three notes as separate values – the latest dispute remark, the latest Keep as is explanation and the void reason (FR-SMS-004, BR-SMS-12, D-90) – the Accepted and Disputed dates, and the version for the commands.
3. Row actions come from the status in the response: Accept, the checkbox for Accept selected, and Dispute only on Manager Approved (FR-SMS-007 to 011); none on Generated, Accepted, Disputed or Voided. The service enforces the same rules on the commands (VR-SMS-04).
4. The footer total equals the Earned tile (FR-SMS-006): the sum of the rounded record amounts (BR-SMS-05).
5. Manager Approved records stay listed and counted in To review until the employee acts (FR-SMS-012); nothing is accepted automatically (BR-SMS-07).

**Team tab**

1. The Team tab and its Needs action count are shown for the Manager role only (FR-SMS-014). The count comes from the SMS0120 approval-items read with `size=1` (`totalItems`: Generated and Disputed records of the caller's approvees), as in LMS and AMS; API-SMS-01 never reads the approvees.

###### 3.2.1.5.2 Design notes

1. **One read, paged (D-174).** One API returns the tiles, the total, the rate and one page of the list; a period, toggle or page change calls it again. Tiles and the total are computed over the whole period on every call (about 22 records a month per employee, BRD §13), which keeps tiles, total and list consistent.
2. **Rate read per request (D-147, D-174).** The rate is read from EIMS in parallel with the sms reads on every call; nothing is kept between requests. The service token is used because EIMS returns the rate only to the Admin through relayed reads; the Employee Id is never taken from the request, so a caller can only ever see their own rate. PMS-HLD-Part02-M1-EIMS names this use in the purpose of EIMS0190 and API-EIMS-26 (aligned at the set consistency check, D-195).
3. **Degraded rate, not a failed page (D-174).** Unlike AMS0010 and LMS0010, whose EIMS values gate actions, the rate here is display only; an EIMS failure leaves it out and the page still loads.
4. **Amounts.** Amounts and totals are returned as decimal strings with 2 places (BR-SMS-05, anchor §6.1 number format); the frontend formats them as ₹ and never recomputes them.

###### 3.2.1.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / SMS package
  participant GW as API gateway
  participant S as SMS service
  participant E as EIMS
  participant DB as sms database
  U->>FE: Open My salary, change the period, toggle or page
  FE->>GW: GET /api/sms/v1/my-salary?from&to&showVoided&page&size (session cookie)
  GW->>GW: Session valid, route allowed for Employee or Manager
  alt Admin role
    GW-->>FE: 403 SMS-ACC-002
    FE-->>U: No-access page (UM0070)
  else Employee or Manager
    GW->>S: Same request (access token, X-Flow-Ref)
    S->>S: Validate period, toggle and paging
    par Current rate
      S->>E: API-EIMS-26 rate of the caller (service token, Employee Id from the token)
      E-->>S: Rate, or no answer
    and Records
      S->>DB: Tiles and total for the period, one page of own records
      DB-->>S: Tiles, total, page
    end
    S-->>FE: 200 tiles, total, rate or rateAvailable false, page of records
    FE-->>U: Tiles, rate line, list, total
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | SMS → EIMS | API-EIMS-26 (INT-05) | Read only; optional – failure gives `rateAvailable` = false |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Open the screen, change the period, the toggle or the page | – |
| 2 | Frontend → gateway | GET my-salary with period, toggle and paging | Session cookie |
| 3 | Gateway | Session and route check | Admin role: 403 SMS-ACC-002, no-access page |
| 4 | Gateway → SMS | Same request with access token and flow reference | – |
| 5 | SMS | Validate period, toggle and paging | From after To: 400 SMS-VAL-002; other: 400 SMS-VAL-001 |
| 6 | SMS → EIMS, in parallel with step 7 | Current rate of the caller | Rate; failure: `rateAvailable` = false |
| 7 | SMS → database | Tiles and total for the period, one page of own records | Tiles, total, items, totalItems |
| 8 | SMS → frontend → user | 200 with tiles, total, rate and the page | Tiles, rate line, list, total |

###### 3.2.1.5.4 Frontend

Only what is not already in the UX summary:

1. Period, toggle and page are kept in the page URL query, so refresh and back return to the same view; a period or toggle change goes back to page 1.
2. From ≤ To is checked in the form before the call (VR-SMS-03); the service checks it again.
3. Row actions, checkboxes and the voided style come from `status`; amounts are shown as returned (decimal strings) with the ₹ sign; the frontend computes no rule or amount.
4. The Team tab is rendered for the Manager role only; its count is read from the SMS0120 approval-items read with `size=1` and fails on its own (no count shown) without affecting the list.
5. After an accept or a dispute the page is reloaded (anchor §6.5 state handling).
6. States per UX summary: table skeleton; empty message "No salary records in this period." (FR-SMS-013); To review tile 0 and no checkboxes when nothing is Manager Approved; "Rate not available" when `rateAvailable` is false; system error alert with Retry and "Reference: <flow reference>".

###### 3.2.1.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-SMS-01 | Get my salary | GET /api/sms/v1/my-salary | The caller's tiles and total for a period and one page of their salary records, with the current rate | Query: `from`, `to` (dates; default first day of the current month and today), `showVoided` (default false), `page`, `size` | from, to, today; rateAvailable, currentRate; tiles: earnedAmount, toReviewCount, toReviewAmount, waitingCount, disputedCount; totalEarned; items[]: id, workDate, fromTime, toTime, hours, rate, amount, status, disputeRemark, resolutionExplanation, voidReason, disputedAt, acceptedAt, version; page, size, totalItems | Employee, Manager (own) |

1. Server-side validation: dates, From ≤ To (SMS-VAL-002), `showVoided` boolean and paging per anchor §6.1; anything else is refused with SMS-VAL-001.
2. Read only: one read transaction for tiles, total and page; no audit entry, no events.
3. Idempotent and safe; reads may be retried (anchor §6.1). The EIMS call follows the resilience defaults (Part01 §8.5) with a short timeout; its failure never fails the read.

###### 3.2.1.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| SALARY_RECORD | R | The caller's records with a work date in the period: tile sums and counts and the total (non-voided only), one page ordered by work date and id (Voided included only when the toggle is on) |

No in-memory copy of other services' data (OI-P03-03, D-147). Index needs for the per-employee, per-period reads are settled in PMS-HLD-Part03-M4-SMS.

###### 3.2.1.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – dates, toggle and paging | UI (date pickers) / API | SMS-VAL-001 | 400 | Generic validation message (not reachable from the screen controls) |
| VR-SMS-03 – From on or before To | UI / API | SMS-VAL-002 | 400 | "From must be on or before To." |
| BRD §4.2 – Admin has no access | Gateway / API | SMS-ACC-002 | 403 | "You don't have access to this page." (FR-UM-015) |
| FR-SMS-013 – data cannot be loaded | API | SMS-SYS-001 | 500 | Alert with Retry and "Reference: <flow reference>" |

###### 3.2.1.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-SMS-01: gateway route for Employee and Manager; service checks the role claim and reads only the caller's own records (Employee Id from the token) |
| Sensitive fields | currentRate, rate, amount and the tile and total amounts – Sensitive – pay (D-71, D-93, Part03 anchor §6); returned only to the owner |
| Masking (UI / API response) | Not needed; only the caller's own data is returned |
| Encryption (in transit / at rest / field-level) | TLS at the edge and between services; encrypted storage; no field-level encryption (Part03 anchor §6) |
| Logging rule | Activity log holds caller, period, toggle and counts; never rate, amounts, remarks or explanations (Part01 §10.8) |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie, idle timeout (ADR-004, Part01 §9.6). I: pay data in transit – TLS and HSTS. D: repeated reloads – gateway rate limit per user (Part01 §9.8) |
| Threat review – TB-2 gateway → SMS | E: Admin calling the route – gateway route per role and service role check (SMS-ACC-002). E / I: reading another employee's salary – no Employee Id parameter, owner from the token (Part01 §9.7). T: injected filter value – contract validation and parameterised queries (Part01 §16.2 A03) |
| Threat review – TB-3 SMS → EIMS | E / I: the service token reads any employee's rate – SMS passes only the Employee Id of the caller's token, never a request value (D-174); network policy per service pair (Part01 §9.9); the rate is never logged |
| Threat review – TB-5 SMS → database | I: pay data at rest – encrypted storage and backups (Part03 anchor §6). No writes |

###### 3.2.1.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| My salary requested | None (C-05); NOT-SMS-02, 03, 05 and 06 are shown in place – To review tile, statuses, notes and the voided rows | `process` API-SMS-01; steps `validated`, `rate-read` (available or not), `listed` (item count); exit with result and duration | None – read only |
| Refused (Admin role) | None | Event type `refused` with the reason and user (FR-ADM-117) | None |

###### 3.2.1.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0010-S01 | Tiles for the period | Positive | FR-SMS-001, BR-SMS-09 | In the period: 1 Accepted ₹ 2,000.00, 2 Manager Approved ₹ 1,000.00 each, 1 Generated, 1 Disputed, 1 Voided | earnedAmount 4,000.00; toReviewCount 2, toReviewAmount 2,000.00; waitingCount 1; disputedCount 1; totalEarned 4,000.00 | API, E2E |
| SMS0010-S02 | Default period | Positive | FR-SMS-002 | Opened on 19 Nov 2026 | from 2026-11-01, to 2026-11-19, voided hidden | API, E2E |
| SMS0010-S03 | Row values | Positive | FR-SMS-003, BR-SMS-05 | Record Mon 02 Nov, 09:00–17:30, 8.50 h, rate 250.00 | Row 09:00–17:30, 8.50, 250.00, 2125.00 | API |
| SMS0010-S04 | Notes after Keep as is | Positive | FR-SMS-004, D-90 | Disputed then kept as is | disputeRemark and resolutionExplanation both returned; Accept and Dispute offered | API, E2E |
| SMS0010-S05 | Show voided | Positive | FR-SMS-005, BR-CMN-16 | Voided record and its replacement on one date | Toggle off: replacement only; on: both rows, voidReason on the voided one; totals unchanged | API, E2E |
| SMS0010-S06 | Row actions | Positive | FR-SMS-011 | One row in each status | Accept, checkbox and Dispute only on Manager Approved | E2E |
| SMS0010-S07 | Never auto-accepted | Positive | FR-SMS-012 | Manager Approved for 30 days | Still Manager Approved, counted in To review | API |
| SMS0010-S08 | No records | Positive | FR-SMS-013 | New employee | Empty items; empty message; To review 0, no checkboxes | E2E |
| SMS0010-S09 | EIMS unavailable | Failure | FR-SMS-003, D-174 | EIMS down | 200 with rateAvailable false; "Rate not available"; tiles and list shown | API |
| SMS0010-S10 | Rate changed | Edge | BR-SMS-02 | Rate raised after two records were generated | currentRate shows the new rate; the two rows keep their copied rate and amount | API |
| SMS0010-S11 | Paging | Positive | Anchor §6.1 | 30 records in the period | Page 1 has 25 rows, totalItems 30; tiles and total over all 30 | API |
| SMS0010-S12 | Team tab | Positive | FR-SMS-014 | Manager with 3 Generated and 1 Disputed team records; Employee without the role | Manager sees Team with 4; Employee sees no Team tab | E2E |
| SMS0010-S13 | Admin calls the API | Negative | BRD §4.2, FR-UM-015 | Admin session | 403 SMS-ACC-002; refused entry in the activity log | API |
| SMS0010-S14 | From after To | Negative | VR-SMS-03 | – | 400 SMS-VAL-002 | API |
| SMS0010-S15 | Response time | Performance | NFR-01 | Employee with a year of records, 366-day period | Service p95 ≤ 500 ms at 25 users; page p95 ≤ 2 s | Performance |

##### 3.2.1.6 Notes, issues & assumptions

1. Note: the API id of the SMS0120 approval-items read used for the Team tab count is assigned with SMS0120 (review R8).
2. Note: SMS0010 also reads API-EIMS-26 for the caller's own current rate (D-174); PMS-HLD-Part02-M1-EIMS names this use in the purpose of EIMS0190 (aligned at the set consistency check, D-195).


#### 3.2.2 SMS0020 – Accept salary records (Module: SMS, Approved)

##### 3.2.2.1 Purpose, trigger and conditions

The employee accepts one Manager Approved salary record or several selected ones; each accepted record becomes final.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Employee or Manager clicks Accept on a row or Accept selected on SCR-SMS-01 |
| Pre-conditions | Each record is the caller's own, Manager Approved, at the version the list showed (VR-SMS-04) |
| Post-conditions | Each record that passed: Accepted, Accepted Date set, version + 1, audited; each record that failed: unchanged, with its own error (FR-SMS-008, FR-CMN-014) |

##### 3.2.2.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (accept) | Own records only: Employee Id from the token |
| Manager | Read-write (accept, own records as Employee) | Own records only |
| Admin | None – route refused (SMS-ACC-002) | – |

##### 3.2.2.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-007, 008, 011, 012; FR-CMN-014; NOT-SMS-02, 03 |
| BRD business / validation rules | VR-SMS-04; BR-SMS-07, 12; BR-CMN-07 |
| BRD NFRs | NFR-01, NFR-03, NFR-05, NFR-06 |
| UX | UJ-SMS-02; SCR-SMS-01 |
| Decisions | D-05, D-33, D-90, D-130, D-166, D-173, D-174, D-175 |
| Related functions – depends on | SMS0010 (rows and versions), UM0060, UM0070, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SMS0010 (reloaded after the action), SMS0120 (To review to-do item no longer counts the record) |

##### 3.2.2.4 Navigation & prototype reference

**Navigation:** Menu > Salary > My salary > Accept / Accept selected

**Prototype:** `docs/01-ux/mockups/html/scr-sms-01-my-salary.html` · UX summary `docs/01-ux/ux-summary/scr-sms-01-my-salary.md`

##### 3.2.2.5 Solution approach

###### 3.2.2.5.1 Design description

The [Accept salary records] function lets users work with the following sections / activities:

1. Accept one row or the selected rows
2. Result per record

**Accept one row or the selected rows**

1. Saved via [API-SMS-02 : POST /api/sms/v1/salary-records/accept (Purpose : accept 1 to 100 of the caller's Manager Approved records, one transaction per record)]. A single-row Accept sends one item; Accept selected sends every checked row, each with the version from the list.
2. DB entity: [SALARY_RECORD], [AUDIT_ENTRY]
3. Per record, in its own local transaction: lock the row; check owner (token Employee Id), status MANAGER_APPROVED and version; set status ACCEPTED, Accepted Date = now, changed_by and changed_at, version + 1; write the audit entries (BR-CMN-07). No remote call is needed.
4. Rules: VR-SMS-04 (accept only on own Manager Approved), BR-SMS-07 (Accepted is final, never automatic), FR-CMN-014 (version).

**Result per record**

1. The response lists one result per item: done with the new version, or failed with its code (FR-SMS-008). The frontend keeps the failed rows selected with their own message and shows "<n> salary record(s) accepted." for the others, or "Salary for <date> accepted." for a single row.
2. A record voided, kept or changed meanwhile has a new version: it fails with SMS-CON-001 and stays as it is (FR-SMS-011 example).

###### 3.2.2.5.2 Design notes

1. **One transaction per record (D-175).** As the bulk approvals of AMS and LMS (D-151, D-166), each record is locked, checked and saved on its own, so one failing record never blocks the others; the whole request is answered 200 with the per-item results. Up to 100 items per call (anchor §6.1 bulk limit); duplicates in one call are refused as invalid input (SMS-VAL-001).
2. **No EIMS read.** Accept needs only the caller's own records; no approver or rate is involved.
3. **Voided meanwhile.** A void by SMS0090 or SMS0100 raises the version, so the accept with the list's version fails with SMS-CON-001; a record whose version still matches but whose status is not Manager Approved fails with SMS-BUS-001.
4. **Order of results.** Results come back in the order of the items, so the frontend maps them by id.

###### 3.2.2.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / SMS package
  participant GW as API gateway
  participant S as SMS service
  participant DB as sms database
  U->>FE: Accept a row or Accept selected
  FE->>GW: POST /api/sms/v1/salary-records/accept (items with id and version)
  GW->>S: Same request (access token, X-Flow-Ref)
  S->>S: Validate items (1 to 100, no duplicates)
  loop Each item
    S->>DB: Lock the record, check owner, status and version
    alt Own, Manager Approved, same version
      S->>DB: Accepted, Accepted Date, version + 1, audit (one transaction)
    else Changed meanwhile or wrong status or not found
      S->>S: Item failed with its code, nothing changed
    end
  end
  S-->>FE: 200 results per item
  FE-->>U: Success message, failed rows stay selected with their error
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call through the gateway | Frontend → SMS | API-SMS-02 | Local transaction per item, version check |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Accept one row or the selected rows | – |
| 2 | Frontend → gateway → SMS | POST accept with ids and versions | Admin role: 403 SMS-ACC-002 |
| 3 | SMS | Validate the item list | Invalid: 400 SMS-VAL-001 |
| 4 | SMS → database, per item | Lock, check owner, status and version | Not own or missing: SMS-ACC-001; changed: SMS-CON-001; not Manager Approved: SMS-BUS-001 |
| 5 | SMS → database, per item | Accepted, Accepted Date, version + 1, audit in one transaction | Item done |
| 6 | SMS → frontend → user | 200 with a result per item | Message; failed rows stay selected |

###### 3.2.2.5.4 Frontend

Only what is not already in the UX summary:

1. Accept selected is enabled when at least one checkbox is set; checkboxes exist only on Manager Approved rows (from `status`).
2. After the response the list is reloaded; failed rows stay selected and show their message under the row.
3. A double click sends one request: the button is disabled while the call runs (anchor §6.5).

###### 3.2.2.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-SMS-02 | Accept salary records | POST /api/sms/v1/salary-records/accept | Accept 1 to 100 of the caller's Manager Approved records, one transaction per record | items[]: id, version | results[]: id, outcome (done, failed), status, acceptedAt, version, error (code, message) | Employee, Manager (own) |

1. Server-side validation: 1 to 100 items, unique ids, versions as integers (SMS-VAL-001).
2. Per item one local transaction with the row lock; audit in the same transaction; no events.
3. Not idempotent by itself; a repeated call fails per item with SMS-CON-001 because the version has moved, and changes nothing (anchor §6.1).

###### 3.2.2.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| SALARY_RECORD | R, U | Lock and check the record; set status, Accepted Date, changed_by, changed_at and version |
| AUDIT_ENTRY | C | `status` MANAGER_APPROVED → ACCEPTED (Part03 anchor §2.5) |

###### 3.2.2.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – item list | API | SMS-VAL-001 | 400 | Generic validation message |
| VR-SMS-04, BR-SMS-07 – accept only on Manager Approved | API (per item) | SMS-BUS-001 | 422 (item) | "This action is not possible in the record's current status. Refresh to see the latest." |
| FR-CMN-014 – changed meanwhile | API / DB (per item) | SMS-CON-001 | 409 (item) | "This item was changed by someone else. Refresh to see the latest." |
| FR-UM-015 – not own or missing | API (per item) | SMS-ACC-001 | 404 (item) | "You don't have access to this page." – neutral, no record data |
| BRD §4.2 – Admin has no access | Gateway / API | SMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | SMS-SYS-001 | 500 | Generic message with "Reference: <flow reference>" |

###### 3.2.2.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-SMS-02: gateway route for Employee and Manager; service checks the role and that every record belongs to the token's Employee Id |
| Sensitive fields | None returned beyond status and dates; amounts are not in the response |
| Masking (UI / API response) | Not needed |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage (Part03 anchor §6) |
| Logging rule | Ids, outcomes and codes; never amounts |
| Threat review – TB-1 browser → gateway | T: forged request – CSRF token (ADR-004). D: repeated submits – button disabled, rate limit (Part01 §9.8) |
| Threat review – TB-2 gateway → SMS | E: accepting another employee's record – owner checked per item from the token, neutral SMS-ACC-001. T: lost update – version per item. R: accept without trace – audit entry and activity log with the flow reference |
| Threat review – TB-5 SMS → database | R: audit in the same transaction, insert-only grant (Part03 anchor §2.5) |

###### 3.2.2.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Records accepted | None (C-05); the To review tile and the dashboard to-do (NOT-SMS-02, 03) no longer count them | `process` API-SMS-02; steps `validated`, `item-accepted` or `item-failed` (code) per item; exit with counts and duration | `status` MANAGER_APPROVED → ACCEPTED |

###### 3.2.2.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0020-S01 | Accept one | Positive | FR-SMS-007 | Own Manager Approved record | ACCEPTED, acceptedAt set; "Salary for <date> accepted."; no further action offered | API, E2E |
| SMS0020-S02 | Accept selected | Positive | FR-SMS-008 | 3 own Manager Approved records | All 3 done; "3 salary record(s) accepted." | API, E2E |
| SMS0020-S03 | One voided meanwhile | Concurrency | FR-SMS-008, 011 | 3 selected, one voided by SMS0090 after the list loaded | 2 done; the voided one failed SMS-CON-001 and stays selected, still VOIDED | API |
| SMS0020-S04 | Wrong status, same version | Negative | VR-SMS-04 | Item for a Generated record with its current version | Failed SMS-BUS-001 | API |
| SMS0020-S05 | Another employee's record | Negative | FR-UM-015 | Id of a colleague's record | Failed SMS-ACC-001, no record data; refused entry in the activity log | API |
| SMS0020-S06 | Accept twice | Edge | Anchor §6.1 | Same request sent again | Every item failed SMS-CON-001; nothing changed | API |
| SMS0020-S07 | 101 items | Negative | Anchor §6.1 | – | 400 SMS-VAL-001 | API |
| SMS0020-S08 | Admin calls the API | Negative | BRD §4.2 | Admin session | 403 SMS-ACC-002 | API |
| SMS0020-S09 | Audit | Positive | BR-CMN-07, NFR-05 | Accept one | One audit entry with old and new status, changed_by the owner and changed_at the acceptance time | API |

##### 3.2.2.6 Notes, issues & assumptions

1. Note: approval items and the dashboard to-do of SMS0120 read the current statuses, so an accepted record leaves "Things to do" at the next load.

#### 3.2.3 SMS0030 – Dispute a salary record (Module: SMS, Approved)

##### 3.2.3.1 Purpose, trigger and conditions

The employee disputes one Manager Approved salary record with a remark; the record goes to the approver as Disputed.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Employee or Manager clicks Dispute on a row of SCR-SMS-01 and confirms the dialog with a remark |
| Pre-conditions | Record own, Manager Approved, at the version the list showed (VR-SMS-04); remark given (VR-SMS-01). Allowed again after Keep as is, without limit (BR-SMS-08, D-90) |
| Post-conditions | Record Disputed with the latest dispute remark and Disputed Date, version + 1, audited; an inbox item for the approver (SMS0120, NOT-SMS-04); the attendance shows "Salary disputed" in AMS0050 History (INT-10, SMS0110) |

##### 3.2.3.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read-write (dispute) | Own records only: Employee Id from the token |
| Manager | Read-write (dispute, own records as Employee) | Own records only |
| Admin | None – route refused (SMS-ACC-002) | – |

##### 3.2.3.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-009 to 011; FR-CMN-014; NOT-SMS-04 |
| BRD business / validation rules | VR-SMS-01, VR-SMS-04; BR-SMS-07, 08, 12; BR-CMN-03, 07 |
| BRD NFRs | NFR-01, NFR-03, NFR-05 |
| UX | UJ-SMS-02; SCR-SMS-01; XF-03 step 1 |
| Decisions | D-05, D-07, D-33, D-90, D-130, D-173, D-175 |
| Related functions – depends on | SMS0010 (row and version), EIMS0180 (API-EIMS-24, approver name for the message, optional), UM0060, UM0070, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SMS0040 (Needs action, disputes first), SMS0060 (Keep as is), SMS0070 (reopen), SMS0110 (status DISPUTED for AMS), SMS0120 (inbox item) |

##### 3.2.3.4 Navigation & prototype reference

**Navigation:** Menu > Salary > My salary > Dispute (dialog)

**Prototype:** `docs/01-ux/mockups/html/scr-sms-01-my-salary.html` · UX summary `docs/01-ux/ux-summary/scr-sms-01-my-salary.md`

##### 3.2.3.5 Solution approach

###### 3.2.3.5.1 Design description

The [Dispute a salary record] function lets users work with the following sections / activities:

1. Dispute dialog
2. Save and confirmation

**Dispute dialog**

1. The dialog shows date, from and to time, hours × rate = amount from the row already loaded by SMS0010, and the explanation text of FR-SMS-009; no extra read.
2. "What is wrong?" is required, not blank, up to 500 characters (VR-SMS-01), checked in the dialog and again by the service.

**Save and confirmation**

1. Saved via [API-SMS-03 : POST /api/sms/v1/salary-records/{id}/dispute (Purpose : dispute one of the caller's Manager Approved records with a remark)].
2. DB entity: [SALARY_RECORD], [AUDIT_ENTRY]
3. In one local transaction: lock the row; check owner, status MANAGER_APPROVED and version; set status DISPUTED, dispute remark = the new remark (replacing the earlier one), Disputed Date = now, changed_by and changed_at, version + 1; write the audit entries with the remark (BR-SMS-12). The Keep as is explanation of an earlier round is left as it is until the next Keep as is replaces it (D-175).
4. After the commit the service reads the owner's current approver name through API-EIMS-24 (relayed user token) and returns it as `approverName`: "Dispute sent to <approver>." If EIMS cannot be read, the dispute stands and `approverName` is empty: "Dispute sent to your manager." (D-175).

###### 3.2.3.5.2 Design notes

1. **One record at a time (BR-SMS-07).** There is no bulk dispute; the API takes one id.
2. **The dispute never waits for EIMS (D-175).** The approver is not stored with a dispute – it is resolved whenever the item is listed or decided (BR-CMN-02, XF-08) – so the save needs no remote call; the name is only for the message.
3. **Latest values, earlier rounds in the audit (BR-SMS-12, D-90, D-175).** The record holds the latest dispute remark and the latest Keep as is explanation as separate values; every earlier remark and explanation is in the audit trail. Disputed Date is the latest dispute's time.
4. **Effect on AMS.** Nothing is sent to AMS: AMS reads the status through SMS0110 when its History page loads or before a reopen (D-122), so the "Salary disputed" marker appears at the next read.

###### 3.2.3.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor U as Employee / Manager
  participant FE as Shell / SMS package
  participant GW as API gateway
  participant S as SMS service
  participant DB as sms database
  participant E as EIMS
  U->>FE: Dispute, enter the remark, confirm
  FE->>GW: POST /api/sms/v1/salary-records/{id}/dispute (remark, version)
  GW->>S: Same request (access token, X-Flow-Ref)
  S->>S: Validate the remark
  S->>DB: Lock the record, check owner, status and version
  alt Own, Manager Approved, same version
    S->>DB: Disputed, remark, Disputed Date, version + 1, audit (one transaction)
    S->>E: API-EIMS-24 approver of the owner (user token relayed)
    E-->>S: Approver name, or no answer
    S-->>FE: 200 record DISPUTED, approverName or empty
    FE-->>U: Dispute sent to the approver or to your manager
  else Changed meanwhile or wrong status or not found
    S-->>FE: 409 SMS-CON-001, 422 SMS-BUS-001 or 404 SMS-ACC-001
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call through the gateway | Frontend → SMS | API-SMS-03 | Local transaction, version check |
| 2 | Sync call, user token relayed | SMS → EIMS | API-EIMS-24 (INT-04) | Read only; optional, after the commit |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Dispute, remark, confirm | Dialog checks the remark |
| 2 | Frontend → gateway → SMS | POST dispute with remark and version | Admin role: 403 SMS-ACC-002 |
| 3 | SMS | Validate the remark | Blank or too long: 400 SMS-VAL-003 |
| 4 | SMS → database | Lock, check owner, status and version | Not own or missing: 404 SMS-ACC-001; changed: 409 SMS-CON-001; not Manager Approved: 422 SMS-BUS-001 |
| 5 | SMS → database | Disputed, remark, Disputed Date, version + 1, audit in one transaction | Saved |
| 6 | SMS → EIMS | Approver of the owner | Name; failure: empty name, dispute still saved |
| 7 | SMS → frontend → user | 200 record with approverName | "Dispute sent to <approver>." or "Dispute sent to your manager." |

###### 3.2.3.5.4 Frontend

Only what is not already in the UX summary:

1. The dialog is filled from the loaded row; the remark counter shows the 500-character limit; Confirm is disabled while the remark is blank.
2. On 409 or 422 the dialog closes with the refresh message and the list reloads; on 400 the message is shown at the remark field.
3. After success the list reloads; the row shows Disputed with "With your manager" and the remark in Notes.

###### 3.2.3.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-SMS-03 | Dispute salary record | POST /api/sms/v1/salary-records/{id}/dispute | Dispute one of the caller's Manager Approved records with a remark | remark, version | 200 id, status DISPUTED, disputeRemark, disputedAt, version, approverName (empty when EIMS did not answer) | Employee, Manager (own) |

1. Server-side validation: remark trimmed, not blank, at most 500 characters (VR-SMS-01, SMS-VAL-003); version as integer (SMS-VAL-001).
2. One local transaction with the row lock; audit in the same transaction; no events. The EIMS read happens after the commit and never rolls it back.
3. Not idempotent by itself; a repeat fails with SMS-CON-001 because the version has moved.

###### 3.2.3.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| SALARY_RECORD | R, U | Lock and check; set status, dispute remark, Disputed Date, changed_by, changed_at and version |
| AUDIT_ENTRY | C | `status` MANAGER_APPROVED → DISPUTED with the remark; dispute remark (Part03 anchor §2.5) |

###### 3.2.3.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-SMS-01, BR-CMN-03 – remark required, up to 500 characters | UI / API | SMS-VAL-003 | 400 | "Please describe what is wrong (up to 500 characters)." |
| Anchor §6.1 – version | API | SMS-VAL-001 | 400 | Generic validation message |
| VR-SMS-04 – dispute only on own Manager Approved | API | SMS-BUS-001 | 422 | "This action is not possible in the record's current status. Refresh to see the latest." |
| FR-CMN-014 – changed meanwhile | API / DB | SMS-CON-001 | 409 | "This item was changed by someone else. Refresh to see the latest." |
| FR-UM-015 – not own or missing | API | SMS-ACC-001 | 404 | "You don't have access to this page." – neutral |
| BRD §4.2 – Admin has no access | Gateway / API | SMS-ACC-002 | 403 | "You don't have access to this page." |
| – | API | SMS-SYS-001 | 500 | Generic message with "Reference: <flow reference>" |

###### 3.2.3.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-SMS-03: gateway route for Employee and Manager; service checks that the record belongs to the token's Employee Id |
| Sensitive fields | None in the response beyond the caller's own remark and status |
| Masking (UI / API response) | Not needed |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage (Part03 anchor §6) |
| Logging rule | Id, outcome and code; never the remark (free text, Part01 §10.8) |
| Threat review – TB-1 browser → gateway | T: forged request – CSRF token (ADR-004). D: repeated submits – button disabled, rate limit (Part01 §9.8) |
| Threat review – TB-2 gateway → SMS | E: disputing another employee's record – owner from the token, neutral SMS-ACC-001. T: lost update – version. T: script in the remark – stored as text, encoded on output (Part01 §16.2 A03). R: remark and time audited |
| Threat review – TB-3 SMS → EIMS | S: SMS impersonated – relayed user token, network policy (Part01 §9.9). I: EIMS applies the caller's own scope to API-EIMS-24 (D-138) |
| Threat review – TB-5 SMS → database | R: audit in the same transaction, insert-only grant (Part03 anchor §2.5) |

###### 3.2.3.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Record disputed | None (C-05); NOT-SMS-04 is the approver's inbox item, Approvals count and dashboard card (SMS0120) and the first rows of Needs action (SMS0040) | `process` API-SMS-03; steps `validated`, `disputed`, `approver-read` (available or not); exit with result and duration | `status` MANAGER_APPROVED → DISPUTED with the remark; dispute remark |

###### 3.2.3.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0030-S01 | Dispute | Positive | FR-SMS-009 | Own Manager Approved record | DISPUTED, remark and disputedAt stored; "Dispute sent to <approver>."; inbox item for the approver | API, E2E |
| SMS0030-S02 | Blank remark | Negative | VR-SMS-01 | Remark of spaces | 400 SMS-VAL-003 at the field | API, E2E |
| SMS0030-S03 | Remark of 501 characters | Negative | VR-SMS-01 | – | 400 SMS-VAL-003 | API |
| SMS0030-S04 | Dispute again after Keep as is | Positive | FR-SMS-010, BR-SMS-08, D-90 | Record kept as is with an explanation | DISPUTED again; new remark replaces the old one; explanation still returned; earlier remark in the audit | API |
| SMS0030-S05 | EIMS unavailable | Failure | D-175 | EIMS down | 200 DISPUTED, approverName empty; "Dispute sent to your manager." | API |
| SMS0030-S06 | Generated record | Negative | VR-SMS-04 | Generated record, current version | 422 SMS-BUS-001 | API |
| SMS0030-S07 | Changed meanwhile | Concurrency | FR-CMN-014 | Record voided after the list loaded | 409 SMS-CON-001; record stays VOIDED | API |
| SMS0030-S08 | Another employee's record | Negative | FR-UM-015 | Colleague's record id | 404 SMS-ACC-001; refused entry in the activity log | API |
| SMS0030-S09 | Salary disputed in AMS | Positive | FR-SMS-046, XF-03 | Record disputed | AMS0050 History shows "Salary disputed" at its next load (SMS0110 returns DISPUTED) | E2E |
| SMS0030-S10 | Remark not logged | Positive | Part01 §10.8 | Dispute | Activity log has id and result, no remark text | API |

##### 3.2.3.6 Notes, issues & assumptions

1. Note: the approver who decides the dispute is resolved when the item is listed or decided (SMS0040, SMS0050 to SMS0070), so a manager change between the dispute and the decision moves the item to the new manager (XF-08, D-104).

#### 3.2.4 SMS0040 – View team salary (Module: SMS, Approved)

##### 3.2.4.1 Purpose, trigger and conditions

The approver sees the salary records of their approvees that need action – every Generated and Disputed record – and all records with team totals for a period, and starts an approve, a Keep as is or a reopen.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Manager opens the "Team" tab under Salary, or the Manager or Admin opens SCR-SMS-02 from the approvals inbox ("Open"); changes the sub-tab, a filter or the page; returns after an action |
| Pre-conditions | Signed in as Manager or Admin |
| Post-conditions | None – read only |

##### 3.2.4.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Manager | Read; starts SMS0050 (Approve), SMS0060 (Keep as is), SMS0070 (Reopen attendance) | Records of the current approvees (API-EIMS-25): direct reports, active and inactive; never the manager's own records (BR-CMN-08, FR-SMS-028) |
| Admin | Read; starts SMS0050 and SMS0060 (SMS0070 only for the top-level employee's records) | Records of the top-level employee (D-58, D-63) and, as an exception, only the records waiting for a decision (Generated, or Disputed) of employees whose manager is inactive or no longer a Manager – `exception` in API-EIMS-25; the employee's other records stay out of scope – for approve or Keep as is only (BR-SMS-14, FR-SMS-028, D-214, D-223) |
| Employee | None – route refused (SMS-ACC-002) | – |

##### 3.2.4.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-020, 021, 023, 027 to 029; RPT-SMS-03, 06, 07; NOT-SMS-01, 04, 06 |
| BRD business / validation rules | VR-SMS-03; BR-SMS-05, 06, 09, 10, 12, 13; BR-CMN-01, 06, 08, 16 |
| BRD NFRs | NFR-01, NFR-02, NFR-03, NFR-04 |
| UX | UJ-SMS-01, UJ-SMS-03; SCR-SMS-02 |
| Decisions | D-07, D-25, D-58, D-63, D-90, D-104, D-130, D-138, D-147, D-150, D-152, D-165, D-173, D-176 |
| Related functions – depends on | EIMS0180 (API-EIMS-25 my approvees), UM0060, UM0070, ADM0030, ADM0040 |
| Related functions – used by | SMS0050 (Approve), SMS0060 (Keep as is), SMS0070 (Reopen dialog with attendanceId and attendanceVersion), SH0040 inbox "Open" |

##### 3.2.4.4 Navigation & prototype reference

**Navigation:** Menu > Salary > Team (Needs action, All records); Approvals inbox > Salary > Open

**Prototype:** `docs/01-ux/mockups/html/scr-sms-02-team-review.html` · UX summary `docs/01-ux/ux-summary/scr-sms-02-team-review.md`

##### 3.2.4.5 Solution approach

###### 3.2.4.5.1 Design description

The [View team salary] function lets users work with the following sections / activities:

1. Needs action
2. All records with filters
3. Team totals in period

**Needs action**

1. Every Generated and Disputed record of the approvees, regardless of the date range (FR-SMS-020, BR-SMS-13): Disputed first, then newest work date, then the record id. The team-member filter applies; the date range and Show voided do not.
2. Data fetched via [API-SMS-04 : GET /api/sms/v1/team-salary (Purpose : Needs action or All records of the caller's approvees, paged, with the Needs action count and, for All records, the team totals)] with `view` = NEEDS_ACTION.
3. DB entity: [SALARY_RECORD], [ATTENDANCE_APPLIED_VERSION]
4. Rows (FR-SMS-021): employee name, Employee Id and Inactive mark (from the approvees response), date, from and to time, hours, rate, amount, status, the three notes as separate values (dispute remark, Keep as is explanation, void reason), Disputed Date, and `attendanceId` and `attendanceVersion` – the version SMS last applied for that attendance – for the SMS0070 dialog (D-152, D-173). Row actions: Approve and the checkbox only on Generated rows; Keep as is and Reopen attendance only on Disputed rows (FR-SMS-022, 025, 026); never a Reject (FR-SMS-023, D-07) – the screen states that generated records can only be approved and that a wrong wage is fixed at the attendance.

**All records with filters**

1. The same rows for every status in the date range (work date, default first day of the current month to today, From on or before To – VR-SMS-03), newest work date first, then the record id; team-member filter; Voided records only when Show voided is on, shown as in FR-SMS-005 (FR-SMS-020, 021).
2. Inactive reports are included and marked Inactive (BR-SMS-13, BR-CMN-06).

**Team totals in period**

1. Returned with `view` = ALL for the same filters (team member, date range); one row per approvee with at least one non-voided record in the period, inactive reports included and marked (D-176): approved hours and earned amount (sums over Manager Approved and Accepted records) and open items (count of Generated and Disputed records) (FR-SMS-027, BR-SMS-09). Voided records never count, whatever the toggle (BR-CMN-16). The totals ignore the page.
2. **Inactive owner (BR-SMS-15, D-225).** A Manager Approved record of an inactive owner is final: it keeps its status, counts in the team totals and the owner's earnings, and its row shows the note "Owner inactive" (from the active flag in the API-EIMS-25 response); the owner cannot sign in, so it is never accepted or disputed. No new status and no data change.

###### 3.2.4.5.2 Design notes

1. **One read per screen (D-176, D-163 and D-165 pattern).** One API serves both sub-tabs; the Needs action count (`needsActionCount`) is returned with every response, so the sub-tab label stays current after an action.
2. **Scope read on every call (D-147, D-150).** The approvees come from API-EIMS-25 with the relayed user token: a manager's direct reports, active and inactive, or the Admin's top-level employee; the caller is never among them. Names and the Inactive mark come from the same response, so no second EIMS read is needed. After a manager change only the new manager sees the employee's records, with their full history (XF-08, D-104). If EIMS cannot be read, the read is refused with 503 SMS-SYS-002: without the scope nothing may be shown.
3. **Attendance version for the reopen dialog (D-152, D-173).** `attendanceVersion` is read from ATTENDANCE_APPLIED_VERSION for each row's attendance in the same query. For a Disputed record whose attendance is still Approved it equals the current AMS version, because only a reopen changes an Approved entry's version; AMS0080 refuses a stale one with its own conflict code.
4. **Rate and amounts to the approver.** A manager sees the copied rate and amounts of the direct reports' records (FR-SMS-021); this is the salary record's own data within the scope (Part03 anchor §6), not the EIMS rate, which is never returned to a manager (BR-EIMS-10).
5. **Volumes.** About 22 records per report per month; a manager with 10 reports has some 220 records a month, so pages of 25 with the totals computed in one aggregate query stay well within NFR-01.

###### 3.2.4.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor M as Manager / Admin
  participant FE as Shell / SMS package
  participant GW as API gateway
  participant S as SMS service
  participant E as EIMS
  participant DB as sms database
  M->>FE: Open Team, change sub-tab, filter or page
  FE->>GW: GET /api/sms/v1/team-salary?view&employeeId&from&to&showVoided&page&size
  GW->>GW: Session valid, route allowed for Manager or Admin
  alt Employee role
    GW-->>FE: 403 SMS-ACC-002
  else Manager or Admin
    GW->>S: Same request (access token, X-Flow-Ref)
    S->>S: Validate view, filters and paging
    S->>E: API-EIMS-25 my approvees (user token relayed)
    alt EIMS not available
      E-->>S: No answer
      S-->>FE: 503 SMS-SYS-002
    else Approvees
      E-->>S: Employee ids, names, active flags
      S->>DB: Page of the view, Needs action count, totals for ALL, applied attendance versions
      DB-->>S: Rows, count, totals
      S-->>FE: 200 page, needsActionCount, totals
      FE-->>M: Rows with actions, totals table
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | SMS → EIMS | API-EIMS-25 (INT-04) | Read only; required |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Open Team, change the sub-tab, a filter or the page | – |
| 2 | Frontend → gateway | GET team-salary with view, filters and paging | Employee role: 403 SMS-ACC-002 |
| 3 | Gateway → SMS | Same request with access token and flow reference | – |
| 4 | SMS | Validate view, filters and paging | From after To: 400 SMS-VAL-002; other: 400 SMS-VAL-001; employeeId outside the approvees: 404 SMS-ACC-001 |
| 5 | SMS → EIMS | My approvees | Ids, names, active flags; failure: 503 SMS-SYS-002 |
| 6 | SMS → database | Page of the view, Needs action count, totals (ALL), applied attendance versions | Rows, count, totals |
| 7 | SMS → frontend → user | 200 with the page, the count and the totals | Rows with actions; totals table |

###### 3.2.4.5.4 Frontend

Only what is not already in the UX summary:

1. Sub-tab, filters and page are kept in the page URL query; a sub-tab or filter change goes back to page 1. The date range and Show voided are disabled on Needs action.
2. The team-member filter lists the approvees returned in `members[]` (name, Inactive mark).
3. Row actions and checkboxes come from `status`; the Reopen dialog takes `attendanceId` and `attendanceVersion` from the row (SMS0070). Reopen attendance is not offered for a row whose owner is inactive (Inactive mark, D-213).
4. After an approve, Keep as is or reopen the page is reloaded (anchor §6.5).
5. States per UX summary §7: skeleton; empty Needs action message (FR-SMS-029); system error alert with Retry and "Reference: <flow reference>".

###### 3.2.4.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-SMS-04 | Get team salary | GET /api/sms/v1/team-salary | Needs action or All records of the caller's approvees, paged, with the Needs action count and, for All records, the team totals | Query: `view` (NEEDS_ACTION, ALL), `employeeId` (optional), `from`, `to` (ALL; default first day of the current month and today), `showVoided` (ALL; default false), `page`, `size` | view, from, to; needsActionCount; members[]: employeeId, name, isActive; items[]: id, employeeId, employeeName, employeeActive, workDate, fromTime, toTime, hours, rate, amount, status, disputeRemark, resolutionExplanation, voidReason, disputedAt, approverId, approvedAt, attendanceId, attendanceVersion, version; totals[] (ALL): employeeId, employeeName, employeeActive, approvedHours, earnedAmount, openItems; page, size, totalItems | Manager, Admin |

1. Server-side validation: `view` code, dates and From ≤ To, `showVoided` boolean, paging (anchor §6.1); `employeeId` must be one of the approvees, otherwise the neutral SMS-ACC-001.
2. Read only: one read transaction for page, count and totals; no audit entry, no events.
3. Idempotent and safe; the EIMS call follows the resilience defaults (Part01 §8.5).

###### 3.2.4.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| SALARY_RECORD | R | Records of the approvees: Generated and Disputed (Needs action and its count); records in the date range (All records); per-employee sums and counts of non-voided records (totals) |
| ATTENDANCE_APPLIED_VERSION | R | Last applied version per attendance id of the page (attendanceVersion) |

No in-memory copy of other services' data (OI-P03-03, D-147). Index needs for the per-employee status and date-range reads are settled in PMS-HLD-Part03-M4-SMS.

###### 3.2.4.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – view, dates, toggle and paging | API | SMS-VAL-001 | 400 | Generic validation message |
| VR-SMS-03 – From on or before To | UI / API | SMS-VAL-002 | 400 | "From must be on or before To." |
| FR-SMS-028 – employee outside the approvees | API | SMS-ACC-001 | 404 | "You don't have access to this page." – neutral |
| BRD §4.2 – Employee has no access | Gateway / API | SMS-ACC-002 | 403 | "You don't have access to this page." |
| FR-SMS-029 – EIMS unavailable | API | SMS-SYS-002 | 503 | Alert with Retry and "Reference: <flow reference>" |
| – | API | SMS-SYS-001 | 500 | Generic message with "Reference: <flow reference>" |

###### 3.2.4.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-SMS-04: gateway route for Manager and Admin; service limits every query to the approvees read from EIMS for this call; the caller's own records are never among them |
| Sensitive fields | rate, amount, earnedAmount – Sensitive – pay (D-93); returned only within the approver's scope |
| Masking (UI / API response) | Not needed within the scope; nothing outside the scope is read |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage (Part03 anchor §6) |
| Logging rule | Caller, view, filters and counts; never rate, amounts, remarks or explanations (Part01 §10.8) |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie (ADR-004). I: pay data in transit – TLS and HSTS. D: reloads – rate limit (Part01 §9.8) |
| Threat review – TB-2 gateway → SMS | E: Employee calling the route – route per role (SMS-ACC-002). E / I: records of another team or the caller's own – scope from API-EIMS-25 on every call, employeeId checked against it (SMS-ACC-001). T: injected filter – contract validation, parameterised queries |
| Threat review – TB-3 SMS → EIMS | S: SMS impersonated – relayed user token, network policy (Part01 §9.9). I: EIMS returns only id, name and active flag (D-138) |
| Threat review – TB-5 SMS → database | I: pay data at rest – encrypted storage. No writes |

###### 3.2.4.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Team salary requested | None (C-05); NOT-SMS-01 and 04 are the Needs action rows (disputes first), NOT-SMS-06 the voided rows with Show voided | `process` API-SMS-04; steps `validated`, `approvees-read` (count), `listed` (item count); exit with result and duration | None – read only |
| Refused (Employee role or outside the scope) | None | Event type `refused` with the reason and user (FR-ADM-117) | None |

###### 3.2.4.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0040-S01 | Needs action order | Positive | FR-SMS-020 | 3 Generated and 2 Disputed records of reports, some outside the current month | All 5 listed, the 2 Disputed first, then newest date; needsActionCount 5 | API, E2E |
| SMS0040-S02 | All records default | Positive | FR-SMS-020, BR-SMS-13 | Opened 19 Nov 2026 | from 2026-11-01, to 2026-11-19; voided hidden | API |
| SMS0040-S03 | Inactive report | Positive | BR-SMS-13 | A report deactivated with records this month | Rows and totals row marked Inactive | API, E2E |
| SMS0040-S04 | Team totals | Positive | FR-SMS-027, BR-CMN-16 | Report with one Accepted 8.00 h record and one Voided 9.00 h record | approvedHours 8.00; voided not counted with Show voided on or off | API |
| SMS0040-S05 | Totals rows | Positive | D-176 | 4 reports, one with no records in the period | 3 totals rows | API |
| SMS0040-S06 | Own records not listed | Negative | FR-SMS-028, BR-CMN-08 | Manager with own records | None of the caller's records in items or totals | API |
| SMS0040-S07 | Admin scope | Positive | D-58, D-63, BR-SMS-14 | Admin; top-level employee, one employee whose manager is inactive (a Generated record, a Disputed record and a Manager Approved record), and others with Generated records | The top-level employee's records and only the Generated and Disputed records of the employee without an active approver; not that employee's Manager Approved or Accepted records; no others | API |
| SMS0040-S08 | Employee outside the approvees | Negative | FR-UM-015 | employeeId of another team | 404 SMS-ACC-001; refused entry in the activity log | API |
| SMS0040-S09 | Manager change | Edge | XF-08, D-104 | Report moved to another manager with a Generated record | Old manager no longer sees it; new manager sees it in Needs action | API |
| SMS0040-S10 | Reopen data | Positive | D-152 | Disputed record, attendance at version 3 | Row carries attendanceId and attendanceVersion 3 | API |
| SMS0040-S11 | No Reject | Positive | FR-SMS-023, D-07 | Generated row | Approve only; the explanation text is shown | E2E |
| SMS0040-S12 | Nothing to act on | Positive | FR-SMS-029 | No Generated or Disputed records | Empty Needs action message | E2E |
| SMS0040-S13 | EIMS unavailable | Failure | FR-SMS-029, NFR-02 | EIMS down | 503 SMS-SYS-002 with flow reference | API |
| SMS0040-S14 | Employee calls the API | Negative | BRD §4.2 | Employee session | 403 SMS-ACC-002 | API |
| SMS0040-S15 | Response time | Performance | NFR-01 | Manager with 10 reports, a year of records | Service p95 ≤ 500 ms at 25 users; page p95 ≤ 2 s | Performance |

##### 3.2.4.6 Notes, issues & assumptions

1. Note: whether a Generated record may still be approved (its attendance still Approved, VR-SMS-04) is decided at the approve itself (SMS0050, review R5); the list does not pre-check it.

#### 3.2.5 SMS0050 – Approve generated salary records (Module: SMS, Approved)

##### 3.2.5.1 Purpose, trigger and conditions

The approver approves one Generated salary record or several selected ones; each approved record goes to the employee to accept or dispute.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Manager or Admin clicks Approve on a Generated row or Approve selected on SCR-SMS-02 Needs action, or approves Salary items in the approvals inbox (SCR-SH-04, SH0040) |
| Pre-conditions | Each record belongs to one of the caller's current approvees, is Generated at the version shown, and its attendance is still Approved (VR-SMS-04) |
| Post-conditions | Each record that passed: Manager Approved, approver id and approved date set, version + 1, audited; visible in the employee's To review (NOT-SMS-02). Each record that failed: unchanged, with its own error (FR-SMS-024) |

##### 3.2.5.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Manager | Approve | Records of the current approvees (API-EIMS-25), active and inactive; never own records (BR-CMN-08) |
| Admin | Approve | Records of the top-level employee (D-58, D-63) and, as an exception, Generated records of employees whose manager is inactive or no longer a Manager – `exception` in API-EIMS-25 – with a justification (BR-SMS-14, VR-SMS-05, D-214) |
| Employee | None – route refused (SMS-ACC-002) | – |

##### 3.2.5.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-022 to 024; FR-CMN-014; NOT-SMS-01, 02 |
| BRD business / validation rules | VR-SMS-04, VR-SMS-05; BR-SMS-06, BR-SMS-14; BR-CMN-01, 02, 07, 08, 12 |
| BRD NFRs | NFR-01, NFR-03, NFR-05 |
| UX | UJ-SMS-01; SCR-SMS-02, SCR-SH-04 |
| Decisions | D-07, D-58, D-63, D-90, D-122, D-147, D-151, D-166, D-173, D-176, D-177, D-214 |
| Related functions – depends on | SMS0040 and SMS0120 (rows and versions), EIMS0180 (API-EIMS-25), UM0060, UM0070, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SH0040 (inbox approve), SMS0010 (To review), SMS0120 (items and counts) |

##### 3.2.5.4 Navigation & prototype reference

**Navigation:** Menu > Salary > Team > Needs action > Approve / Approve selected; Approvals inbox > Salary > Approve

**Prototype:** `docs/01-ux/mockups/html/scr-sms-02-team-review.html` · UX summaries `scr-sms-02-team-review.md`, `scr-sh-04-approvals.md`

##### 3.2.5.5 Solution approach

###### 3.2.5.5.1 Design description

The [Approve generated salary records] function lets users work with the following sections / activities:

1. Approve one row or the selected rows
2. Result per record

**Approve one row or the selected rows**

1. Saved via [API-SMS-05 : POST /api/sms/v1/salary-records/approve (Purpose : approve 1 to 100 Generated records of the caller's approvees, one transaction per record)]. Only Generated rows can be selected (FR-SMS-022); there is no reject (FR-SMS-023, BR-SMS-06, D-07).
2. DB entity: [SALARY_RECORD], [ATTENDANCE_APPLIED_VERSION], [AUDIT_ENTRY]
3. Once per request: the approvees from API-EIMS-25 (relayed user token); if EIMS cannot be read the whole request is refused with 503 SMS-SYS-002.
4. Per record, in its own local transaction: lock the row; check the owner is an approvee, status GENERATED and version; check the attendance is still Approved (D-177); set status MANAGER_APPROVED, approver id = the caller (Employee Id, or the Admin), approved date = now, version + 1; write the audit entries. For an exception record (owner marked `exception` in API-EIMS-25, BR-SMS-14) the request's justification is required (VR-SMS-05) and stored in `remarks` (D-214).

**Attendance still Approved (VR-SMS-04, D-177)**

1. SMS decides from its own data: the record's attendance version (stored at generation) must equal the last applied version of that attendance in ATTENDANCE_APPLIED_VERSION. A higher applied version means a reopened event (or a reconciliation finding) was applied after the record was generated; the item fails with SMS-BUS-002 "The attendance for this day is no longer approved. Refresh to see the latest." (FR-SMS-024).
2. In practice a Generated record's attendance cannot be reopened, because AMS reopens only a day whose salary record is Disputed (D-122); a reopen that reached AMS without SMS has been voided by SMS0090 or, if its event was lost, by the next reconciliation (SMS0100). No AMS call is made and the approval never depends on AMS.

**Result per record**

1. One result per item: done with the new version, or failed with its code; failed rows stay selected with their own message (FR-SMS-024, FR-CMN-014). Messages: "Approved. <name> can now review it." / "<n> salary record(s) approved. Employees can now review them." (FR-SMS-022).

###### 3.2.5.5.2 Design notes

1. **One transaction per record (D-151, D-166, D-177).** As AMS and LMS bulk approvals; the whole request returns 200 with the per-item results.
2. **Approvees read once per request.** The scope read is not repeated per item; a manager change in the middle of one request is accepted (the window of one request, as D-151).
3. **Voided meanwhile.** A void raises the version: the item fails with SMS-CON-001.
4. **Approver stored only with the decision (BR-CMN-02).** The approver id and approved date are set here and again by Keep as is (SMS0060); a Generated record holds no approver.

###### 3.2.5.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor M as Manager / Admin
  participant FE as SMS package or approvals inbox
  participant GW as API gateway
  participant S as SMS service
  participant E as EIMS
  participant DB as sms database
  M->>FE: Approve a row or the selected rows
  FE->>GW: POST /api/sms/v1/salary-records/approve (items with id and version)
  GW->>S: Same request (access token, X-Flow-Ref)
  S->>S: Validate items (1 to 100, no duplicates)
  S->>E: API-EIMS-25 my approvees (user token relayed)
  alt EIMS not available
    S-->>FE: 503 SMS-SYS-002
  else Approvees
    E-->>S: Employee ids and names
    loop Each item
      S->>DB: Lock the record, check owner, status, version and applied attendance version
      alt All checks pass
        S->>DB: Manager Approved, approver, approved date, version + 1, audit (one transaction)
      else A check fails
        S->>S: Item failed with its code, nothing changed
      end
    end
    S-->>FE: 200 results per item
    FE-->>M: Success message, failed rows stay selected
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call through the gateway | Frontend → SMS | API-SMS-05 | Local transaction per item, version check |
| 2 | Sync call, user token relayed | SMS → EIMS | API-EIMS-25 (INT-04) | Read only; required |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Approve one row or the selected rows | – |
| 2 | Frontend → gateway → SMS | POST approve with ids and versions | Employee role: 403 SMS-ACC-002 |
| 3 | SMS | Validate the item list | Invalid: 400 SMS-VAL-001 |
| 4 | SMS → EIMS | My approvees | Failure: 503 SMS-SYS-002 |
| 5 | SMS → database, per item | Lock, check owner, status, version and the applied attendance version | Not an approvee or missing: SMS-ACC-001; changed: SMS-CON-001; not Generated: SMS-BUS-001; attendance no longer Approved: SMS-BUS-002 |
| 6 | SMS → database, per item | Manager Approved, approver, approved date, version + 1, audit | Item done |
| 7 | SMS → frontend → user | 200 with a result per item | Message; failed rows stay selected |

###### 3.2.5.5.4 Frontend

Only what is not already in the UX summary:

1. Approve selected is enabled when at least one Generated row is checked; the inbox sends its selected Salary items through the same API (SH0040, one request per module, anchor XF-05).
2. After the response the list is reloaded; failed rows stay selected with their message; the button is disabled while the call runs.

###### 3.2.5.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-SMS-05 | Approve salary records | POST /api/sms/v1/salary-records/approve | Approve 1 to 100 Generated records of the caller's approvees, one transaction per record | items[]: id, version; justification (required when an item is an exception record, up to 500 characters, VR-SMS-05) | results[]: id, outcome (done, failed), status, approvedAt, employeeName, version, error (code, message) | Manager, Admin |

1. Server-side validation: 1 to 100 items, unique ids, integer versions (SMS-VAL-001).
2. Per item one local transaction with the row lock; audit in the same transaction; no events.
3. A repeated call fails per item with SMS-CON-001 and changes nothing.

###### 3.2.5.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| SALARY_RECORD | R, U | Lock and check; set status, approver id, approved date, changed_by, changed_at and version; `remarks` = justification for an exception record (BR-SMS-14) |
| ATTENDANCE_APPLIED_VERSION | R | Last applied version of the record's attendance (attendance still Approved, D-177) |
| AUDIT_ENTRY | C | `status` GENERATED → MANAGER_APPROVED |

The record's attendance version stored at generation is a requirement for PMS-HLD-Part03-M4-SMS (D-177).

###### 3.2.5.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – item list | API | SMS-VAL-001 | 400 | Generic validation message |
| VR-SMS-04 – approve only on Generated | API (per item) | SMS-BUS-001 | 422 (item) | "This action is not possible in the record's current status. Refresh to see the latest." |
| VR-SMS-04, FR-SMS-024 – attendance no longer Approved | API (per item) | SMS-BUS-002 | 422 (item) | "The attendance for this day is no longer approved. Refresh to see the latest." |
| FR-CMN-014 – changed meanwhile | API / DB (per item) | SMS-CON-001 | 409 (item) | Refresh message |
| BR-CMN-08, FR-SMS-028 – not an approvee's record or missing | API (per item) | SMS-ACC-001 | 404 (item) | Neutral, no record data |
| VR-SMS-05 – justification for an exception record (BR-SMS-14) | UI / API | SMS-VAL-006 | 400 | "Please give a justification (up to 500 characters)." |
| BRD §4.2 – Employee has no access | Gateway / API | SMS-ACC-002 | 403 | "You don't have access to this page." |
| EIMS unavailable | API | SMS-SYS-002 | 503 | Generic message with Retry and "Reference: <flow reference>" |

###### 3.2.5.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-SMS-05: route for Manager and Admin; every record's owner checked against the approvees read for this request; own records never included; the Admin's approvees include the exception employees (EIMS0180, D-214) |
| Sensitive fields | None returned (no rate or amount in the response) |
| Masking (UI / API response) | Not needed |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Ids, outcomes and codes; never amounts |
| Threat review – TB-1 browser → gateway | T: forged request – CSRF token (ADR-004). D: repeated submits – rate limit, button disabled |
| Threat review – TB-2 gateway → SMS | E: approving own or another team's record – scope from API-EIMS-25 per request (SMS-ACC-001). T: lost update – version per item. R: approver and time stored and audited |
| Threat review – TB-3 SMS → EIMS | S: relayed user token, network policy (Part01 §9.9) |
| Threat review – TB-5 SMS → database | R: audit in the same transaction, insert-only grant |

###### 3.2.5.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Records approved | None (C-05); NOT-SMS-02 is the employee's To review tile and dashboard to-do (SMS0010, SMS0120) | `process` API-SMS-05; steps `validated`, `approvees-read`, `item-approved` or `item-failed` (code) per item; exit with counts | `status` GENERATED → MANAGER_APPROVED; `remarks` (justification) for an exception record |

###### 3.2.5.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0050-S01 | Approve one | Positive | FR-SMS-022 | Generated record of a report | MANAGER_APPROVED, approver and date set; "Approved. <name> can now review it." | API, E2E |
| SMS0050-S02 | Approve 4 selected | Positive | FR-SMS-022 | 4 Generated records | All done; employees see them in To review | API, E2E |
| SMS0050-S03 | One voided meanwhile | Concurrency | FR-SMS-024 | 3 selected, one voided after the list loaded | 2 done; the voided one failed SMS-CON-001 and stays selected | API |
| SMS0050-S04 | Attendance no longer Approved | Negative | VR-SMS-04, D-177 | Generated record whose attendance has a higher applied version | Failed SMS-BUS-002 | API |
| SMS0050-S05 | Own record | Negative | BR-CMN-08 | Manager sends the id of an own record | Failed SMS-ACC-001 | API |
| SMS0050-S06 | Admin, top-level employee | Positive | D-58, D-63 | Admin approves the top-level employee's record | Done; approver = Admin | API |
| SMS0050-S07 | Disputed record | Negative | VR-SMS-04 | Item for a Disputed record | Failed SMS-BUS-001 | API |
| SMS0050-S08 | EIMS unavailable | Failure | NFR-02 | EIMS down | 503 SMS-SYS-002; nothing changed | API |
| SMS0050-S09 | Approve from the inbox | Positive | XF-05 | Salary items selected in SCR-SH-04 | Same results per item | E2E |
| SMS0050-S10 | Admin, record without an active approver | Positive | BR-SMS-14, VR-SMS-05, D-214 | Generated record of B; B's manager inactive (exception in API-EIMS-25) | Done with the justification in remarks; approver = Admin; audit holds the justification | API |
| SMS0050-S11 | Exception without justification | Negative | VR-SMS-05 | As S10, justification blank | 400 SMS-VAL-006; nothing changed | API |

##### 3.2.5.6 Notes, issues & assumptions

1. Requirement for PMS-HLD-Part03-M4-SMS: the salary record keeps the attendance version it was generated from (D-177).

#### 3.2.6 SMS0060 – Close a dispute with Keep as is (Module: SMS, Approved)

##### 3.2.6.1 Purpose, trigger and conditions

The approver closes a dispute without changing the attendance: the record goes back to Manager Approved with the approver's explanation, and the employee can accept it or dispute it again.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Manager or Admin clicks Keep as is on a Disputed row of SCR-SMS-02 or a Disputed Salary item of the approvals inbox and confirms the dialog with an explanation |
| Pre-conditions | Record of a current approvee, Disputed at the version shown (VR-SMS-04); explanation given (VR-SMS-02) |
| Post-conditions | Record Manager Approved with the latest explanation, approver id and approved date, dispute remark kept, version + 1, audited; back in the employee's To review (NOT-SMS-05) |

##### 3.2.6.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Manager | Approve (Keep as is) | Records of the current approvees; never own records (BR-CMN-08) |
| Admin | Approve (Keep as is) | Records of the top-level employee (D-58, D-63) and, as an exception, Disputed records of employees whose manager is inactive or no longer a Manager; the explanation is the justification (BR-SMS-14, D-214) |
| Employee | None – route refused (SMS-ACC-002) | – |

##### 3.2.6.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-010, 025; FR-CMN-014; NOT-SMS-05 |
| BRD business / validation rules | VR-SMS-02, VR-SMS-04, VR-SMS-05; BR-SMS-08, 12, 14; BR-CMN-02, 03, 07, 08, 15 |
| BRD NFRs | NFR-01, NFR-03, NFR-05 |
| UX | UJ-SMS-03; SCR-SMS-02, SCR-SH-04; XF-03 step 3a |
| Decisions | D-33, D-58, D-63, D-90, D-147, D-175, D-176, D-177, D-214 |
| Related functions – depends on | SMS0040, SMS0120 (row and version), EIMS0180 (API-EIMS-25), UM0060, UM0070, ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SMS0010 (record back in To review with the explanation), SMS0030 (dispute again) |

##### 3.2.6.4 Navigation & prototype reference

**Navigation:** Menu > Salary > Team > Needs action > Keep as is (dialog); Approvals inbox > Salary > Keep as is

**Prototype:** `docs/01-ux/mockups/html/scr-sms-02-team-review.html` · UX summaries `scr-sms-02-team-review.md`, `scr-sh-04-approvals.md`

##### 3.2.6.5 Solution approach

###### 3.2.6.5.1 Design description

The [Close a dispute with Keep as is] function lets users work with the following sections / activities:

1. Keep as is dialog
2. Save and confirmation

**Keep as is dialog**

1. The dialog shows employee, date, amount and the employee's dispute remark from the loaded row, the explanation of FR-SMS-025, and asks for an explanation: required, not blank, up to 500 characters (VR-SMS-02).

**Save and confirmation**

1. Saved via [API-SMS-06 : POST /api/sms/v1/salary-records/{id}/keep-as-is (Purpose : close the dispute of one record of the caller's approvees with an explanation)].
2. DB entity: [SALARY_RECORD], [AUDIT_ENTRY]
3. Approvees read from API-EIMS-25 (relayed user token); EIMS unavailable refuses with 503 SMS-SYS-002.
4. In one local transaction: lock the row; check owner is an approvee, status DISPUTED and version; set status MANAGER_APPROVED, resolution explanation = the new explanation (replacing the earlier one), approver id = the caller, approved date = now, version + 1; the dispute remark stays (D-90, D-175); write the audit entries with the explanation.
5. Message: "Dispute closed. <name> can accept the record." with the employee name from the approvees response (FR-SMS-025).

###### 3.2.6.5.2 Design notes

1. **One record at a time.** The dialog asks for an explanation per record, so there is no bulk Keep as is.
2. **Race with a reopen (anchor XF-03).** If another approver reopened the attendance through AMS just before, the record is still Disputed until the reopened event arrives; Keep as is may then succeed, and SMS0090 still voids the record because the attendance is no longer Approved (BR-CMN-15). The window is under one minute (NFR-01) and the outcome is correct.
3. **No AMS call.** Keep as is changes only the salary record.

###### 3.2.6.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor M as Manager / Admin
  participant FE as SMS package or approvals inbox
  participant GW as API gateway
  participant S as SMS service
  participant E as EIMS
  participant DB as sms database
  M->>FE: Keep as is, enter the explanation, confirm
  FE->>GW: POST /api/sms/v1/salary-records/{id}/keep-as-is (explanation, version)
  GW->>S: Same request (access token, X-Flow-Ref)
  S->>S: Validate the explanation
  S->>E: API-EIMS-25 my approvees (user token relayed)
  alt EIMS not available
    S-->>FE: 503 SMS-SYS-002
  else Approvees
    E-->>S: Employee ids and names
    S->>DB: Lock the record, check owner, status and version
    alt Approvee, Disputed, same version
      S->>DB: Manager Approved, explanation, approver, approved date, version + 1, audit (one transaction)
      S-->>FE: 200 record MANAGER_APPROVED, employeeName
      FE-->>M: Dispute closed message
    else Changed meanwhile or wrong status or not found
      S-->>FE: 409 SMS-CON-001, 422 SMS-BUS-001 or 404 SMS-ACC-001
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call through the gateway | Frontend → SMS | API-SMS-06 | Local transaction, version check |
| 2 | Sync call, user token relayed | SMS → EIMS | API-EIMS-25 (INT-04) | Read only; required |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Keep as is, explanation, confirm | Dialog checks the explanation |
| 2 | Frontend → gateway → SMS | POST keep-as-is with explanation and version | Employee role: 403 SMS-ACC-002 |
| 3 | SMS | Validate the explanation | Blank or too long: 400 SMS-VAL-004 |
| 4 | SMS → EIMS | My approvees | Failure: 503 SMS-SYS-002 |
| 5 | SMS → database | Lock, check owner, status and version | Not an approvee or missing: 404 SMS-ACC-001; changed: 409 SMS-CON-001; not Disputed: 422 SMS-BUS-001 |
| 6 | SMS → database | Manager Approved, explanation, approver, approved date, version + 1, audit | Saved |
| 7 | SMS → frontend → user | 200 with the record and the employee name | "Dispute closed. <name> can accept the record." |

###### 3.2.6.5.4 Frontend

Only what is not already in the UX summary:

1. The dialog is filled from the loaded row; counter for the 500-character limit; Confirm disabled while blank.
2. On 409 or 422 the dialog closes with the refresh message and the list reloads; on 400 the message is shown at the field.

###### 3.2.6.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-SMS-06 | Keep salary record as is | POST /api/sms/v1/salary-records/{id}/keep-as-is | Close the dispute of one record of the caller's approvees with an explanation | explanation, version | 200 id, status MANAGER_APPROVED, resolutionExplanation, disputeRemark, approvedAt, employeeName, version | Manager, Admin |

1. Server-side validation: explanation trimmed, not blank, at most 500 characters (VR-SMS-02, SMS-VAL-004); version as integer (SMS-VAL-001).
2. One local transaction with the row lock; audit in the same transaction; no events.

###### 3.2.6.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| SALARY_RECORD | R, U | Lock and check; set status, resolution explanation, approver id, approved date, changed_by, changed_at and version |
| AUDIT_ENTRY | C | `status` DISPUTED → MANAGER_APPROVED with the explanation; resolution explanation |

###### 3.2.6.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| VR-SMS-02, BR-CMN-03 – explanation required, up to 500 characters | UI / API | SMS-VAL-004 | 400 | "Please give an explanation (up to 500 characters)." |
| Anchor §6.1 – version | API | SMS-VAL-001 | 400 | Generic validation message |
| VR-SMS-04 – Keep as is only on Disputed | API | SMS-BUS-001 | 422 | Refresh message |
| FR-CMN-014 – changed meanwhile | API / DB | SMS-CON-001 | 409 | Refresh message |
| BR-CMN-08 – not an approvee's record or missing | API | SMS-ACC-001 | 404 | Neutral |
| BRD §4.2 – Employee has no access | Gateway / API | SMS-ACC-002 | 403 | "You don't have access to this page." |
| EIMS unavailable | API | SMS-SYS-002 | 503 | Generic message with Retry and the reference |

###### 3.2.6.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-SMS-06: route for Manager and Admin; owner checked against the approvees read for this request (for the Admin including the exception employees, D-214) |
| Sensitive fields | None returned beyond status, remark and explanation |
| Masking (UI / API response) | Not needed |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Id, outcome and code; never the explanation or remark (Part01 §10.8) |
| Threat review – TB-1 browser → gateway | T: forged request – CSRF token. D: rate limit |
| Threat review – TB-2 gateway → SMS | E: closing another team's dispute or one's own – scope from API-EIMS-25 (SMS-ACC-001). T: lost update – version; script in the explanation – stored as text, encoded on output. R: approver, time and explanation audited |
| Threat review – TB-3 SMS → EIMS | S: relayed user token, network policy |
| Threat review – TB-5 SMS → database | R: audit in the same transaction, insert-only grant |

###### 3.2.6.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Dispute kept as is | None (C-05); NOT-SMS-05 is the record back in the employee's To review with the explanation and the dashboard to-do | `process` API-SMS-06; steps `validated`, `approvees-read`, `kept`; exit with result | `status` DISPUTED → MANAGER_APPROVED with the explanation; resolution explanation |

###### 3.2.6.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0060-S01 | Keep as is | Positive | FR-SMS-025 | Disputed record of a report | MANAGER_APPROVED; explanation stored, remark kept; "Dispute closed. <name> can accept the record." | API, E2E |
| SMS0060-S02 | Employee sees both notes | Positive | FR-SMS-004, 010 | After S01 | SMS0010 row shows remark and explanation; Accept and Dispute offered | E2E |
| SMS0060-S03 | Second round | Positive | BR-SMS-08, D-90 | Disputed again after S01 | Keep as is again replaces the explanation; the first one is in the audit | API |
| SMS0060-S04 | Blank explanation | Negative | VR-SMS-02 | – | 400 SMS-VAL-004 | API, E2E |
| SMS0060-S05 | Not Disputed | Negative | VR-SMS-04 | Manager Approved record | 422 SMS-BUS-001 | API |
| SMS0060-S06 | Reopen race | Concurrency | XF-03, BR-CMN-15 | Another approver reopened the attendance a moment before | Keep as is succeeds; the reopened event then voids the record | API |
| SMS0060-S07 | Another team | Negative | BR-CMN-08 | Record of another manager's report | 404 SMS-ACC-001 | API |
| SMS0060-S08 | EIMS unavailable | Failure | NFR-02 | EIMS down | 503 SMS-SYS-002 | API |
| SMS0060-S09 | Admin, dispute without an active approver | Positive | BR-SMS-14, D-214 | Disputed record of B; B's manager inactive | MANAGER_APPROVED; the explanation is kept as the justification; approver = Admin | API |

##### 3.2.6.6 Notes, issues & assumptions

1. None.

#### 3.2.7 SMS0070 – Start a reopen from a disputed salary record (Module: SMS, Approved)

##### 3.2.7.1 Purpose, trigger and conditions

The approver decides that the attendance behind a disputed wage was wrong and reopens it from the salary screen; AMS sends the attendance back to the employee and SMS voids the record when the reopened event arrives.

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Manager or Admin clicks Reopen attendance on a Disputed row of SCR-SMS-02 or a Disputed Salary item of the approvals inbox and confirms the dialog with remarks |
| Pre-conditions | Record Disputed and of a current approvee; the row carries `attendanceId` and `attendanceVersion` (D-152, D-176); remarks given (BR-CMN-03) |
| Post-conditions | In AMS: attendance Rejected with the remarks, reopened flag, version + 1, outbox row (AMS0080). In SMS, once the reopened event is applied (SMS0090, normally under 1 minute): record Voided with the reopen remarks and date. SMS stores nothing in this function |

##### 3.2.7.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Manager | Approve (reopen) | Approvees' records as SMS0040; AMS0080 applies the same scope to the attendance |
| Admin | Approve (reopen) | The top-level employee only (D-58, D-63) |
| Employee | None | – |

##### 3.2.7.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-026, 042; FR-AMS-025, 031; FR-CMN-014; NOT-SMS-06, NOT-AMS-04 |
| BRD business / validation rules | BR-SMS-08, 10; BR-CMN-03, 15, 16 |
| BRD NFRs | NFR-01, NFR-05 |
| UX | UJ-SMS-03, UJ-AMS-04; SCR-SMS-02, SCR-SH-04; XF-03 step 3b |
| Decisions | D-07, D-25, D-33, D-122, D-152, D-173, D-176, D-177 |
| Related functions – depends on | SMS0040, SMS0120 (row with attendanceId and attendanceVersion), AMS0080 (API-AMS-10), SMS0110 (called by AMS0080 server-side), SMS0090 (void), UM0060 |
| Related functions – used by | – |

##### 3.2.7.4 Navigation & prototype reference

**Navigation:** Menu > Salary > Team > Needs action > Reopen attendance (dialog); Approvals inbox > Salary > Reopen attendance

**Prototype:** `docs/01-ux/mockups/html/scr-sms-02-team-review.html` · UX summaries `scr-sms-02-team-review.md`, `scr-sh-04-approvals.md`

##### 3.2.7.5 Solution approach

###### 3.2.7.5.1 Design description

The [Start a reopen from a disputed salary record] function lets users work with the following sections / activities:

1. Reopen dialog
2. Call to AMS and the result
3. The row until the void arrives

**Reopen dialog**

1. The dialog explains the effect – attendance back to the employee as Rejected, this salary record Voided, a new one generated when the corrected attendance is approved – and asks for remarks for the employee: required, not blank, up to 500 characters (FR-SMS-026, BR-CMN-03).

**Call to AMS and the result**

1. Saved via [API-AMS-10 : POST /api/ams/v1/attendance-entries/{id}/reopen (Purpose : reopen one approved entry of the caller's approvees whose salary record is disputed)], called by the SMS frontend package through the gateway with the shell's API client, `{id}` = the row's `attendanceId`, body remarks and `version` = the row's `attendanceVersion` (D-152, D-177). SMS has no API of its own for this function.
2. AMS checks scope, status and version, checks server-side through SMS0110 that the salary record is Disputed (D-122), and in one transaction rejects the attendance and writes the outbox row (PMS-HLD-Part02-M2-AMS §3.2.8).
3. On 200 the dialog closes with "Attendance reopened. Salary record voided." (FR-SMS-026) and the list reloads. AMS error responses are shown as returned: AMS-VAL-013 at the remarks field; AMS-BUS-004, AMS-BUS-001 and AMS-CON-001 with the refresh message; AMS-ACC-001 as the no-access message; AMS-SYS-004 and AMS-SYS-002 with Retry and the reference.

**The row until the void arrives**

1. SMS holds no "reopen pending" state (D-177). Until SMS0090 applies the reopened event the record is still Disputed; for the rest of that page session the frontend hides the row's actions and shows "Reopen sent – updating". The next reload after the void shows it Voided with the reason (hidden unless Show voided is on, FR-SMS-005).
2. If the event is delayed or lost, the record stays Disputed until SMS0090 applies a redelivery or the next reconciliation voids it (SMS0100, XF-04). A Keep as is in that window succeeds but does not prevent the void (anchor XF-03, BR-CMN-15).

###### 3.2.7.5.2 Design notes

1. **Direct call, no proxy (D-177).** The reopen belongs to AMS (AMS0080); the SMS screen only collects the remarks and passes the attendance id and version it already has. This keeps one writer of the attendance and avoids an SMS-to-AMS write call.
2. **Version.** `attendanceVersion` is the version SMS last applied; while the attendance is Approved it equals the AMS version, because only a reopen changes an Approved entry (D-152). A stale value is refused by AMS with AMS-CON-001.
3. **Inactive owner (D-213).** For a record of an inactive owner the SMS screen does not offer Reopen attendance, only Keep as is; AMS refuses a reopen with AMS-BUS-005 if it is called anyway and the dialog shows that message.

###### 3.2.7.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  actor M as Manager / Admin
  participant FE as SMS package or approvals inbox
  participant GW as API gateway
  participant A as AMS
  participant S as SMS
  participant B as Broker topic / SMS subscription
  M->>FE: Reopen attendance, enter remarks, confirm
  FE->>GW: POST /api/ams/v1/attendance-entries/{attendanceId}/reopen (remarks, attendanceVersion)
  GW->>A: Same request (access token, X-Flow-Ref)
  A->>S: INT-10 salary status of the attendance (user token relayed)
  S-->>A: DISPUTED
  A->>A: Rejected, version + 1, audit, outbox row (one transaction)
  A-->>FE: 200 attendance REJECTED
  FE-->>M: Attendance reopened message, row shows Reopen sent
  A->>B: Outbox relay publishes attendance-reopened
  B->>S: Deliver
  S->>S: SMS0090 voids the record
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call through the gateway | SMS frontend → AMS | API-AMS-10 | Version check on the attendance (AMS0080) |
| 2 | Sync call, user token relayed | AMS → SMS | INT-10 (SMS0110) | Read only; required by AMS (D-122) |
| 3 | Event | AMS → SMS | `ams.attendance.reopened` v1 | Transactional outbox; idempotent consumer (SMS0090) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | User → frontend | Reopen attendance, remarks, confirm | Dialog checks the remarks |
| 2 | Frontend → gateway → AMS | POST reopen with remarks and the attendance version | – |
| 3 | AMS → SMS | Salary status of the attendance (SMS0110) | DISPUTED; otherwise AMS refuses with AMS-BUS-004; no answer: AMS-SYS-004 |
| 4 | AMS | Rejected, version + 1, audit, outbox row | – |
| 5 | AMS → frontend → user | 200 | "Attendance reopened. Salary record voided."; row shows "Reopen sent – updating" |
| 6 | AMS → broker → SMS | Reopened event | SMS0090 voids the record (normally under 1 minute) |

###### 3.2.7.5.4 Frontend

Only what is not already in the UX summary:

1. The Reopen dialog is part of the SMS package and is also opened from the approvals inbox Salary items (SH0040); both pass `attendanceId` and `attendanceVersion` from the item.
2. The "Reopen sent – updating" mark is kept in the page state only and is cleared by the next reload.
3. Errors are mapped by the AMS code as listed in §3.2.7.5.1; the reference is always shown with SYS codes.

###### 3.2.7.5.5 Backend

No SMS API. The function uses [API-AMS-10] (PMS-HLD-Part02-M2-AMS §3.2.8) and is served on the SMS side by SMS0110 (status read) and SMS0090 (void).

###### 3.2.7.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| – | – | None in sms; SALARY_RECORD is changed by SMS0090 when the event is applied |

###### 3.2.7.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| BR-CMN-03 – remarks required, up to 500 characters | UI / AMS API | AMS-VAL-013 | 400 | Remarks required, at most 500 characters |
| BR-CMN-15, D-122 – salary record not Disputed | AMS API | AMS-BUS-004 | 422 | "This attendance can be reopened only while its salary record is disputed. Refresh to see the latest." (D-213) |
| FR-CMN-014 – attendance changed | AMS API | AMS-CON-001 | 409 | Refresh message |
| XF-03 – SMS status not available | AMS API | AMS-SYS-004 | 503 | Retry with "Reference: <flow reference>" |

###### 3.2.7.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-AMS-10: AMS checks route, approvees and the salary status with the relayed user token, so SMS0110 applies the same scope (D-122) |
| Sensitive fields | None sent; remarks are free text |
| Masking (UI / API response) | Not needed |
| Encryption (in transit / at rest / field-level) | TLS |
| Logging rule | Ids and result; never the remarks |
| Threat review – TB-1 browser → gateway | T: forged request – CSRF token (ADR-004) |
| Threat review – TB-2 gateway → AMS | E: reopening without a dispute or outside the scope – AMS0080 checks the approvees and the salary status server-side, never trusting the screen (D-122) |
| Threat review – TB-3 AMS → SMS, broker → SMS | As SMS0110 and SMS0090 |

###### 3.2.7.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Reopen confirmed | None (C-05); NOT-AMS-04 to the employee (AMS); NOT-SMS-06 when the record is voided (SMS0090) | In AMS: API-AMS-10 (AMS0080); in SMS: the INT-10 read (SMS0110) and the void (SMS0090), all with the same flow reference | In AMS (AMS0080); in SMS at the void (SMS0090) |

###### 3.2.7.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0070-S01 | Reopen from SCR-SMS-02 | Positive | FR-SMS-026, D-152 | Disputed record, attendanceVersion 3 | API-AMS-10 called with version 3; message shown; within 1 minute the record is VOIDED with the remarks and date | E2E |
| SMS0070-S02 | Blank remarks | Negative | BR-CMN-03 | – | AMS-VAL-013 at the field | E2E |
| SMS0070-S03 | Kept as is meanwhile | Concurrency | D-122 | Another approver closed the dispute first | AMS-BUS-004; refresh message | E2E |
| SMS0070-S04 | SMS status unavailable | Failure | XF-03 | SMS0110 not answering | AMS-SYS-004 with Retry and reference; nothing changed | API |
| SMS0070-S05 | Event delayed | Edge | XF-04 | Reopened event in the dead-letter queue | Record Disputed until the reconciliation voids it at 01:00 IST | API |
| SMS0070-S06 | Reopen from the inbox | Positive | XF-05 | Disputed Salary item in SCR-SH-04 | Same as S01 | E2E |
| SMS0070-S07 | Inactive owner | Negative | BR-CMN-06, D-213 | Disputed record of an inactive employee | Reopen not offered; if called, the AMS-BUS-005 message; Keep as is still offered | API, E2E |

##### 3.2.7.6 Notes, issues & assumptions

1. Decided (D-213, amends D-152; OI-P02M2-02 closed): reopen for an inactive owner is refused; only Keep as is is offered.

#### 3.2.8 SMS0080 – Generate a salary record on attendance approved (Module: SMS, Approved)

##### 3.2.8.1 Purpose, trigger and conditions

A backend consumer in the SMS service turns each `ams.attendance.approved` event into one Generated salary record at the employee's current hourly wage rate, exactly once per approval, within 1 minute of the approval (XF-02, INT-01, INT-05; ADR-006).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Delivery of an `ams.attendance.approved` v1 event on the SMS durable subscription of the attendance events topic (AMS0090) |
| Pre-conditions | Event valid against the v1 schema; event id not yet processed; subject version above the last applied version of the attendance (anchor §6.2, D-122) |
| Post-conditions | One Generated record with the copied values and rate, unless a non-voided record already exists for the attendance (FR-SMS-041); event id and applied version stored; audit with the event's actor; event acknowledged. On failure: not acknowledged, redelivered, dead-letter after 5 attempts |

##### 3.2.8.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (SMS service, consumer) | Consume on the SMS subscription with the SMS broker credentials; read-write on SALARY_RECORD, ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, AUDIT_ENTRY; API-EIMS-26 with the service token | The attendance and employee of the event |
| Employee, Manager, Admin | None – no user interface, no API | – |

##### 3.2.8.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-040, 041; FR-AMS-030 (producer); NOT-SMS-01 |
| BRD business / validation rules | BR-SMS-01 to 05; BR-CMN-12, 13, 17 |
| BRD NFRs | NFR-01 (within 1 minute), NFR-02, NFR-06 (one non-voided record per attendance), NFR-09 |
| UX | UJ-SYS-01; XF-02 steps 5 to 7 |
| Decisions | D-05, D-25, D-90, D-122, D-124, D-126, D-128, D-147, D-153, D-173, D-177, D-178; ADR-006 |
| Related functions – depends on | AMS0060 and AMS0090 (event), EIMS0190 (API-EIMS-26), ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SMS0040, SMS0050, SMS0120 (Generated record for the approver); SMS0100 (creates what this consumer missed) |

##### 3.2.8.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 3.2.8.5 Solution approach

###### 3.2.8.5.1 Design description

The [Generate a salary record on attendance approved] function covers these activities:

1. Receive and validate
2. Pre-check: duplicate and stale events
3. Rate read
4. Apply in one transaction
5. Acknowledge, redeliver or dead-letter

**Receive and validate**

1. SMS instances share the one subscription queue as competing consumers (anchor §6.2, AP-CP-11); each delivery is handled by one instance within the 30-second processing limit (Part01 §8.5).
2. The envelope and payload are checked against `contracts/events/ams.attendance.approved-v1.json` (PMS-HLD-Part02-M2-AMS §4.3, D-153): `eventVersion` 1, `eventType`, `subject.type` attendance, `subject.id` = `data.attendanceId`. An invalid event or an unknown `eventVersion` can never succeed: it is rejected without redelivery, so it goes straight to the dead-letter queue with an alert and the reason logged (D-178).
3. The flow reference and trace context of the envelope are taken over, so the salary record can be followed from the approval click (Part01 §10.5).

**Pre-check: duplicate and stale events**

1. Without a transaction: if the event id is in PROCESSED_EVENT, or the subject version is not above the last applied version in ATTENDANCE_APPLIED_VERSION, the event is acknowledged with no change and logged as `duplicate` or `stale` (anchor §6.2, D-173). This avoids a rate read for events that will change nothing.

**Rate read**

1. The current hourly wage rate of `data.employeeId` is read through [API-EIMS-26 : GET /api/eims/v1/internal/employees/{employeeId}/hourly-wage-rate (Purpose : current hourly wage rate for salary generation)] with the SMS service token, before any lock is taken (XF-02 step 6, BR-SMS-02, BR-CMN-13). The rate is used for this record only.

**Apply in one transaction**

1. Lock the attendance's ATTENDANCE_APPLIED_VERSION row, or insert it if none exists (the insert of a second instance waits on the key and then re-reads); this serialises two instances on one attendance (anchor §6.2).
2. Repeat both checks under the lock: event id not in PROCESSED_EVENT, subject version above the applied version. If either fails, write nothing and acknowledge (duplicate or stale).
3. If a non-voided record already exists for the attendance (created by the reconciliation, or a missed reopen), no new record is created (FR-SMS-041, BR-SMS-01); otherwise insert one SALARY_RECORD as Generated with: Employee Id, attendance id, work date, from and to time and hours copied from the event (D-173, OI-P03-02), the attendance version = subject version (D-177), rate = the rate read, amount = hours × rate rounded half up to 2 decimals, INR (BR-SMS-05), version 1; created_by = the event's actor.
4. Store the event id in PROCESSED_EVENT and set the applied version to the subject version; write the audit entries with the event's actor (anchor §6.2, FR-ADM-102). Commit.

**Acknowledge, redeliver or dead-letter**

1. After the commit the event is acknowledged. A failure before the commit – EIMS not answering or refusing the rate, database unavailable, the 30-second limit exceeded – leaves it unacknowledged: the broker redelivers up to 5 times with backoff from 1 second doubling, then moves it to the dead-letter queue and IT operations are alerted (Part01 §8.5, §10.7). The nightly reconciliation creates the missing record (XF-04); inspection and replay of the dead-letter queue stay with the standard (OI-P01a-07, reference only). A replay passes the same checks and never undoes a newer change.

###### 3.2.8.5.2 Design notes

1. **Why the pre-check and the re-check (D-173).** The pre-check spares EIMS for duplicates and stale events; the re-check under the row lock makes the outcome correct when two instances race or a reopened event for the same attendance is applied meanwhile.
2. **No lock across the remote call.** The rate is read before the transaction, so a slow EIMS never holds the attendance row; a reopened event arriving meanwhile is applied first and this event becomes stale at the re-check.
3. **Generated, not approved.** The record waits for the approver (BR-SMS-06); the approver is not stored with it (BR-CMN-02).
4. **Applied version without a record.** When a non-voided record already exists, the event id and the version are still stored, so a later duplicate is recognised.
5. **Volumes.** About 100 approvals a day with peaks at month-end approval catch-up (BRD §13); one instance handles them well within NFR-01; two instances give availability.

###### 3.2.8.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant B as Broker topic / SMS subscription
  participant S as SMS consumer
  participant E as EIMS
  participant DB as sms database
  B->>S: Deliver ams.attendance.approved v1
  S->>S: Validate against the v1 schema
  alt Invalid or unknown version
    S-->>B: Reject without redelivery (dead-letter, alert)
  else Valid
    S->>DB: Event id known? Version above last applied?
    alt Duplicate or stale
      S-->>B: Acknowledge, no change
    else Applies
      S->>E: API-EIMS-26 rate of the employee (service token)
      alt EIMS fails
        S-->>B: Not acknowledged (redelivery, dead-letter after 5)
      else Rate
        E-->>S: Hourly wage rate
        S->>DB: Lock or insert applied version, re-check, Generated record unless one exists, event id, version, audit (one transaction)
        S-->>B: Acknowledge
      end
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Event | AMS → SMS | `ams.attendance.approved` v1 (INT-01) | At least once; idempotent consumer, ordering rule (anchor §6.2) |
| 2 | Sync call, service token | SMS → EIMS | API-EIMS-26 (INT-05) | Read only; event not acknowledged until read |
| 3 | Internal | SMS | – | Local transaction: record, processed event, applied version, audit |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Broker → SMS | Approved event | – |
| 2 | SMS | Schema and version check | Invalid: rejected to the dead-letter queue, alert |
| 3 | SMS → database | Pre-check event id and version | Duplicate or stale: acknowledged, logged |
| 4 | SMS → EIMS | Current rate of the employee | Failure: not acknowledged, redelivered; dead-letter after 5 |
| 5 | SMS → database | Lock or insert the applied-version row, re-check, insert the Generated record unless a non-voided one exists, store event id and version, audit | Committed |
| 6 | SMS → broker | Acknowledge | Done |

###### 3.2.8.5.4 Frontend

None – backend process. The new record appears in the approver's Needs action, inbox and dashboard at their next load (SMS0040, SMS0120).

###### 3.2.8.5.5 Backend

No API. Consumer of `ams.attendance.approved` v1 on the SMS subscription (§4.3). Settings from the resilience defaults (Part01 §8.5): processing limit 30 seconds, 5 redeliveries with backoff from 1 second doubling, then the dead-letter queue; EIMS call timeout within the processing limit.

###### 3.2.8.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| PROCESSED_EVENT | R, C | Duplicate check; store the event id |
| ATTENDANCE_APPLIED_VERSION | R, C, U | Ordering rule; row lock per attendance; store the subject version |
| SALARY_RECORD | R, C | Non-voided record of the attendance; insert the Generated record with the copied values, attendance version and rate |
| AUDIT_ENTRY | C | SALARY_RECORD `created` with its initial values, actor from the event |

Requirements for PMS-HLD-Part03-M4-SMS: at most one non-voided record per attendance as a database rule (D-173); from and to time and the attendance version kept on the record (D-173, D-177).

###### 3.2.8.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.2 – v1 schema, known version | Consumer | – (log reason `invalid-event`) | – | Rejected to the dead-letter queue; alert (D-178) |
| Anchor §6.2 – duplicate or stale | Consumer / DB | – (log `duplicate` or `stale`) | – | Acknowledged, no change |
| BR-SMS-01, FR-SMS-041 – non-voided record exists | DB | – (log `exists`) | – | No new record; version and event id stored |
| INT-05 – rate not available | Consumer | – (log `rate-unavailable`) | – | Not acknowledged; redelivery; dead-letter and alert after 5 |
| – database or time limit | Consumer | – (log `failed`) | – | As above |

Consumer outcomes are not API errors; they are written to the activity log with the event id and flow reference (anchor §6.4).

###### 3.2.8.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API. Subscription consume right only for the SMS broker credentials (Part01 §9.10); API-EIMS-26 with the SMS service token |
| Sensitive fields | Rate and amount – Sensitive – pay (D-93) |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS to the broker and EIMS; encrypted storage |
| Logging rule | Event id, type, subject id and version, outcome and attempt; never the payload, rate or amount (Part03 anchor §6, Part01 §10.8) |
| Threat review – TB-3 broker → SMS | S: another component publishing as AMS – publish right on the topic for AMS only (Part01 §9.10). T: forged or replayed event – schema check, event id and subject-version rules (anchor §6.2). D: poison message – rejected to the dead-letter queue at once (D-178); redelivery limit and processing time limit |
| Threat review – TB-3 SMS → EIMS | S: SMS impersonated – service token, network policy (Part01 §9.9). I: the rate is returned only to the SMS service token (D-141) |
| Threat review – TB-5 SMS → database | R: audit in the same transaction with the event's actor; insert-only grant |

###### 3.2.8.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Approved event applied | None (C-05); NOT-SMS-01 is the Generated item in the approver's inbox, Needs action and dashboard (SMS0120, SMS0040) | `process` consumer SMS0080 with the event's flow reference; steps `validated`, `pre-checked`, `rate-read`, `generated` or `exists`; exit with outcome | SALARY_RECORD `created` with its initial values; actor from the event |
| Duplicate, stale or invalid event | None; alert for invalid and for the dead-letter queue (Part01 §10.7) | Outcome `duplicate`, `stale` or `invalid-event` with event id and version | None |

###### 3.2.8.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0080-S01 | Generate | Positive | FR-SMS-040 | Approved 09:00–17:30, 8.50 h; rate 250.00 | GENERATED, 8.50 × 250.00 = 2125.00, times and attendance version copied, within 1 minute | Integration |
| SMS0080-S02 | Rounding | Edge | BR-SMS-05 | 7.25 h × 333.33 | Amount 2416.64 (half up) | Unit |
| SMS0080-S03 | Same event twice | Positive | FR-SMS-041, NFR-06 | Event delivered again | One record; second delivery `duplicate` | Integration |
| SMS0080-S04 | Late approved after reopen | Edge | Anchor §6.2, D-122 | Reopened version 3 applied; approved version 2 arrives | `stale`; no record | Integration |
| SMS0080-S05 | Record already created by reconciliation | Edge | FR-SMS-041 | Non-voided record for the attendance exists | No new record; event id and version stored | Integration |
| SMS0080-S06 | Approved again after a reopen | Positive | FR-SMS-041, XF-03 | Earlier record Voided; approved version 4 | New GENERATED record at the current rate | Integration |
| SMS0080-S07 | Two instances, same attendance | Concurrency | Anchor §6.2 | Approved and reopened events of one attendance handled at once | Serialised by the applied-version row; the final state follows the higher version | Integration |
| SMS0080-S08 | EIMS unavailable | Failure | XF-02, Part01 §8.5 | EIMS down for 2 minutes | Redelivered; record generated after EIMS returns | Integration |
| SMS0080-S09 | EIMS down too long | Failure | Part01 §8.5 | 5 attempts fail | Dead-letter queue, alert; reconciliation creates the record at 01:00 IST | Integration |
| SMS0080-S10 | Invalid event | Negative | D-178 | Missing `data.hours` or eventVersion 2 | Rejected to the dead-letter queue at once; alert; no record | Integration |
| SMS0080-S11 | Rate changed later | Positive | BR-SMS-02 | Rate raised after generation | Record keeps the copied rate | Integration |
| SMS0080-S12 | Throughput | Performance | NFR-01 | 200 approvals in one minute | Every record generated within 1 minute of its approval | Performance |

##### 3.2.8.6 Notes, issues & assumptions

1. Reference: OI-P01a-07 (dead-letter inspection and replay) is closed by D-200 – docs/04-standards/PMS-STD-03-API-and-Integration.md (STD-API-25, 26).

#### 3.2.9 SMS0090 – Void the salary record on attendance reopened (Module: SMS, Approved)

##### 3.2.9.1 Purpose, trigger and conditions

A backend consumer in the SMS service applies each `ams.attendance.reopened` event: the non-voided salary record of the attendance becomes Voided with the reopen remarks and date (XF-03, INT-02; FR-SMS-042).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Delivery of an `ams.attendance.reopened` v1 event on the SMS subscription (AMS0080 via AMS0090) |
| Pre-conditions | Event valid against the v1 schema; event id not yet processed; subject version above the last applied version (anchor §6.2) |
| Post-conditions | The non-voided record of the attendance, if any and not Accepted, Voided with the void reason (reopen remarks) and void date (reopen time), version + 1; event id and applied version stored even without a record; audit with the event's actor; event acknowledged |

##### 3.2.9.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (SMS service, consumer) | Consume on the SMS subscription; read-write on SALARY_RECORD, ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, AUDIT_ENTRY | The attendance of the event |
| Employee, Manager, Admin | None – no user interface, no API | – |

##### 3.2.9.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-042; FR-AMS-031 (producer); NOT-SMS-06 |
| BRD business / validation rules | BR-SMS-10; BR-CMN-15, 16 |
| BRD NFRs | NFR-01, NFR-05 (void reason kept), NFR-06 |
| UX | UJ-SYS-03; XF-03 steps 6 and 7 |
| Decisions | D-25, D-90, D-122, D-152, D-153, D-173, D-177, D-178; ADR-006 |
| Related functions – depends on | AMS0080 and AMS0090 (event), ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SMS0010, SMS0040 (Voided rows with the reason), SMS0050 (applied version makes an approve fail), SMS0100 (voids what this consumer missed) |

##### 3.2.9.4 Navigation & prototype reference

**Navigation:** None – backend process

**Prototype:** None

##### 3.2.9.5 Solution approach

###### 3.2.9.5.1 Design description

The [Void the salary record on attendance reopened] function covers these activities:

1. Receive, validate and pre-check
2. Apply in one transaction
3. Acknowledge, redeliver or dead-letter

**Receive, validate and pre-check**

1. As SMS0080: competing consumers on the one subscription; check against `contracts/events/ams.attendance.reopened-v1.json` – an invalid event or unknown `eventVersion` goes straight to the dead-letter queue with an alert (D-178); pre-check event id and version without a transaction – duplicate or stale is acknowledged with no change (D-173). No remote call is needed.

**Apply in one transaction**

1. Lock or insert the attendance's ATTENDANCE_APPLIED_VERSION row; repeat both checks.
2. If a non-voided record exists for the attendance – Disputed after a reopen from SCR-SMS-02 or AMS0050, or Manager Approved if a Keep as is raced the reopen (BR-CMN-15, anchor XF-03) – set it to VOIDED with the void reason = the reopen remarks, the void date = `data.reopenedAt`, changed_by = the event's actor, version + 1 (FR-SMS-042, BR-SMS-10). A record already Voided is left as it is (the void is idempotent). An Accepted record is final and is never voided, also not when an accept raced the reopen (BR-SMS-11, D-223): it is left unchanged, logged as `accepted-kept`, and the next reconciliation logs it as mismatch ACCEPTED_NOT_APPROVED (SMS0100).
3. Without a non-voided record nothing is voided, but the version is still stored, so a late approved event with a lower version is ignored (anchor §6.2).
4. Store the event id and the applied version; write the audit entries with the event's actor. Commit and acknowledge.

**Acknowledge, redeliver or dead-letter**

1. As SMS0080: a database failure or the time limit leaves the event unacknowledged – 5 redeliveries, then the dead-letter queue and an alert; the nightly reconciliation voids the record if its attendance is no longer Approved (XF-04).

###### 3.2.9.5.2 Design notes

1. **The voided record is final (BR-SMS-10).** A new record follows only from a new approved event with a higher version (XF-03 step 8, SMS0080).
2. **Effect on open approver actions.** The version rises, so a Keep as is, approve or accept still carrying the old version fails with SMS-CON-001; a Generated record's later approve fails with SMS-BUS-002 because the applied version is now higher (D-177).
3. **Void reason.** Stored as the record's own values (remarks and date), shown in Notes (FR-SMS-004, 005); never logged.

###### 3.2.9.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant B as Broker topic / SMS subscription
  participant S as SMS consumer
  participant DB as sms database
  B->>S: Deliver ams.attendance.reopened v1
  S->>S: Validate against the v1 schema
  alt Invalid or unknown version
    S-->>B: Reject without redelivery (dead-letter, alert)
  else Valid
    S->>DB: Event id known? Version above last applied?
    alt Duplicate or stale
      S-->>B: Acknowledge, no change
    else Applies
      S->>DB: Lock or insert applied version, re-check, void the non-voided record if any, event id, version, audit (one transaction)
      S-->>B: Acknowledge
    end
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Event | AMS → SMS | `ams.attendance.reopened` v1 (INT-02) | At least once; idempotent consumer, ordering rule |
| 2 | Internal | SMS | – | Local transaction: void, processed event, applied version, audit |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Broker → SMS | Reopened event | – |
| 2 | SMS | Schema and version check | Invalid: dead-letter queue, alert |
| 3 | SMS → database | Pre-check event id and version | Duplicate or stale: acknowledged |
| 4 | SMS → database | Lock or insert the applied-version row, re-check, void the non-voided record if any, store event id and version, audit | Committed |
| 5 | SMS → broker | Acknowledge | Done |

###### 3.2.9.5.4 Frontend

None – backend process. The record shows as Voided with its reason at the next load when Show voided is on (SMS0010, SMS0040).

###### 3.2.9.5.5 Backend

No API. Consumer of `ams.attendance.reopened` v1 on the SMS subscription (§4.3), same settings as SMS0080.

###### 3.2.9.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| PROCESSED_EVENT | R, C | Duplicate check; store the event id |
| ATTENDANCE_APPLIED_VERSION | R, C, U | Ordering rule; row lock; store the subject version |
| SALARY_RECORD | R, U | Void the non-voided record: status, void reason, void date, changed_by, changed_at, version |
| AUDIT_ENTRY | C | `status` → VOIDED with the void reason; actor from the event |

###### 3.2.9.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.2 – v1 schema, known version | Consumer | – (log `invalid-event`) | – | Dead-letter queue, alert (D-178) |
| Anchor §6.2 – duplicate or stale | Consumer / DB | – (log `duplicate` or `stale`) | – | Acknowledged, no change |
| FR-SMS-042 – no non-voided record | DB | – (log `nothing-to-void`) | – | Version and event id stored |
| BR-SMS-11 – record Accepted | DB | – (log `accepted-kept`) | – | Record unchanged; version and event id stored; mismatch logged by SMS0100 |
| – database or time limit | Consumer | – (log `failed`) | – | Redelivery; dead-letter and alert after 5 |

###### 3.2.9.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API; consume right on the SMS subscription only (Part01 §9.10) |
| Sensitive fields | None read or written beyond status and the void reason |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS to the broker; encrypted storage |
| Logging rule | Event id, type, subject id and version, outcome; never the payload or remarks |
| Threat review – TB-3 broker → SMS | T: forged or replayed reopen – publish right for AMS only, schema check, event id and version rules; a replay never undoes a newer approval. D: poison message – dead-letter at once (D-178) |
| Threat review – TB-5 SMS → database | R: audit with the event's actor in the same transaction |

###### 3.2.9.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Reopened event applied | None (C-05); NOT-SMS-06 is the Voided row with its reason; the item leaves Needs action and the inbox | `process` consumer SMS0090 with the event's flow reference; steps `validated`, `pre-checked`, `voided`, `nothing-to-void` or `accepted-kept`; exit with outcome | `status` → VOIDED with the void reason; actor from the event |

###### 3.2.9.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0090-S01 | Void after a reopen | Positive | FR-SMS-042 | Disputed record; reopen with "Out time was 17:00" | VOIDED with those remarks and the reopen date, within 1 minute | Integration |
| SMS0090-S02 | Duplicate | Positive | Anchor §6.2 | Same event again | `duplicate`; nothing changed | Integration |
| SMS0090-S03 | Keep as is raced the reopen | Edge | BR-CMN-15, XF-03 | Record Manager Approved by Keep as is after the reopen | Voided anyway | Integration |
| SMS0090-S04 | No record yet | Edge | Anchor §6.2 | Reopened version 3 arrives before approved version 2 | `nothing-to-void`, version 3 stored; approved version 2 then `stale` | Integration |
| SMS0090-S05 | Then approved again | Positive | XF-03 step 8 | After S01, approved version 4 | New GENERATED record (SMS0080) | Integration |
| SMS0090-S06 | Pending approve fails | Positive | D-177 | Approver approves with the old version after the void | SMS-CON-001 | API |
| SMS0090-S07 | Database down | Failure | Part01 §8.5 | sms database unavailable | Redelivered; voided after recovery or by the reconciliation | Integration |
| SMS0090-S08 | Invalid event | Negative | D-178 | `data.attendanceId` differs from `subject.id` | Dead-letter queue at once, alert | Integration |
| SMS0090-S09 | Accept raced the reopen | Edge | BR-SMS-11, D-223 | Record Accepted by the owner after Keep as is, before the reopened event | Left Accepted, `accepted-kept`; next reconciliation logs ACCEPTED_NOT_APPROVED | Integration |

##### 3.2.9.6 Notes, issues & assumptions

1. Reference: OI-P01a-07 (dead-letter inspection and replay) – standard.

#### 3.2.10 SMS0100 – Nightly salary reconciliation (Module: SMS, Approved)

##### 3.2.10.1 Purpose, trigger and conditions

A scheduled job in the SMS service makes sure every morning that each approved attendance has exactly one non-voided salary record: it creates missing records, voids records whose attendance is no longer Approved – never an Accepted record, which is final and only logged (BR-SMS-11, D-223) – logs every other mismatch and records the run for the Admin dashboard (XF-04, JOB-CMN-01; FR-SMS-043 to 045; KPI-04).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | Schedule, daily at 01:00 IST (D-24); the scheduler runs in every SMS instance, the one that takes the job lock runs the job |
| Pre-conditions | No other run holds the JOB-CMN-01 lease in JOB_LOCK (sms) |
| Post-conditions | Missing records created (Generated, current rate), stale records voided with the reconciliation reason (never an Accepted record, which is logged as a mismatch instead), other mismatches logged unchanged; RECONCILIATION_RUN row with start, end, result and counts, RECONCILIATION_MISMATCH rows; processed event ids older than 90 days deleted; lease released |

##### 3.2.10.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| System (SMS service, job SYS-REC) | Read-write on SALARY_RECORD, ATTENDANCE_APPLIED_VERSION, PROCESSED_EVENT, RECONCILIATION_RUN, RECONCILIATION_MISMATCH, JOB_LOCK, AUDIT_ENTRY; API-AMS-11 and API-EIMS-26 with the SMS service token | All salary records and all active Approved attendance |
| Employee, Manager, Admin | None – no user interface; the Admin sees the last run through SMS0120 | – |

##### 3.2.10.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-040, 041, 043 to 045; FR-AMS-032 (producer of the read); FR-CMN-007; FR-ADM-112; NOT-SMS-06, 07 |
| BRD business / validation rules | BR-SMS-01, 02, 05, 10, 11; BR-CMN-13, 16 |
| BRD NFRs | NFR-01 (run under 5 minutes), NFR-02, NFR-06, NFR-09 |
| UX | UJ-SYS-02; SCR-SH-03 Admin last-run tile; XF-04 |
| Decisions | D-24, D-25, D-90, D-122, D-128, D-147, D-154, D-160, D-173, D-177, D-178, D-179; ADR-006 |
| Related functions – depends on | AMS0100 (API-AMS-11), EIMS0190 (API-EIMS-26), ADM0010, ADM0030, ADM0040 |
| Related functions – used by | SMS0120 (last-run tile), SMS0040 and SMS0010 (records created or voided) |

##### 3.2.10.4 Navigation & prototype reference

**Navigation:** None – backend job

**Prototype:** None

##### 3.2.10.5 Solution approach

###### 3.2.10.5.1 Design description

The [Nightly salary reconciliation] function covers these activities:

1. Job lease and run record
2. Read approved attendance and merge
3. Create missing records
4. Void stale records
5. Log other mismatches
6. Processed-event clean-up and run end

**Job lease and run record**

1. At 01:00 IST each SMS instance tries to take the JOB-CMN-01 row of [JOB_LOCK] by a conditional update on the database clock – free or expired – with its holder id and an expiry 15 minutes ahead, the layout and lease rule of JOB_LOCK (ams) (D-160, D-173). The winner renews the lease every minute while it runs; the others log `skipped – lease held` and stop. A run whose instance dies leaves a lease that expires; there is no retry of the night's run, the next night repairs.
2. The winner opens a new flow reference and inserts a [RECONCILIATION_RUN] row: start time, status RUNNING, flow reference.

**Read approved attendance and merge**

1. The job reads [API-AMS-11 : GET /api/ams/v1/internal/approved-attendance (Purpose : every active Approved entry with the event fields and version, in attendance-id order, keyset paged)] with the SMS service token, in pages of 100 (its maximum, D-154): `after` = the last attendance id of the previous page, until `nextAfter` is empty.
2. For each page it reads the non-voided SALARY_RECORD rows whose attendance id lies in the page's id range (after the previous page's last id up to this page's last id; after the last page, every id above it) and merges the two sorted lists by attendance id. Each attendance id falls into one case: Approved without a non-voided record (missing), a non-voided record without Approved attendance (stale), both (compare), or – for ids seen twice in sms – more than one non-voided record.
3. A page read that fails is retried 3 times with backoff from 2 seconds doubling; if it still fails the run ends FAILED (D-173).

**Create missing records**

1. For an Approved attendance without a non-voided record: the current rate through [API-EIMS-26] (service token, one read per record, D-173; 3 retries, then the run ends FAILED), then one local transaction under the attendance's ATTENDANCE_APPLIED_VERSION row lock, as SMS0080: re-check that no non-voided record exists and that the read version is above the applied version; insert a Generated record with the values of the API-AMS-11 row – Employee Id, work date, from and to time, hours, attendance version – the rate and the amount rounded half up (FR-SMS-043, BR-SMS-02, 05); store the version read as the applied version; audit with actor SYSTEM. If the re-check finds the record or a higher version (an event applied meanwhile), nothing is created.

**Void stale records**

1. For a non-voided record whose attendance is not in the Approved list: if the record is Accepted, it is final and is never voided (BR-SMS-11, FR-SMS-043, FR-SMS-044, D-223) – it is logged in [RECONCILIATION_MISMATCH] with kind ACCEPTED_NOT_APPROVED and left unchanged. Otherwise one local transaction under the applied-version row lock: re-read the record; it is voided only if it was created before the run started and its applied version has not changed since the run started (D-179) – otherwise an event was applied during the run and the record is left for the next night. Void: status VOIDED, void reason "Voided by the nightly reconciliation: attendance no longer approved", void date = now, version + 1; audit with actor SYSTEM (FR-SMS-043, BR-SMS-10). The applied version is left unchanged, because the job has no newer version to store; a later approved event with a higher version still generates a new record.

**Log other mismatches**

1. For an attendance with a non-voided record, compare: Employee Id and work date (kind OWNER_OR_DATE_DIFFER), hours (kind HOURS_DIFFER), and the record's attendance version against the version read (kind VERSION_DIFFERS – the record belongs to an earlier approval of the day, possible only when both the reopened and the new approved event were lost); for an attendance id with more than one non-voided record, kind MORE_THAN_ONE_NON_VOIDED. Each is inserted into [RECONCILIATION_MISMATCH] with the run, the kind, the attendance id and the salary record id(s); nothing is changed (FR-SMS-044, BR-SMS-11). Values are not copied into the mismatch row; the records hold them.

**Processed-event clean-up and run end**

1. Last step: delete PROCESSED_EVENT rows older than 90 days in batches (D-128, Part03 anchor §7). ATTENDANCE_APPLIED_VERSION rows are never deleted (the ordering rule needs them).
2. The run row is closed: end time, result SUCCEEDED or FAILED, records created, records voided, mismatches logged, processed events deleted, and for FAILED the failing step; the lease is released. A FAILED run raises an alert to IT operations with the flow reference (Part01 §10.7). What was created or voided before a failure stays – each change is its own transaction – and the next run repeats the comparison.

###### 3.2.10.5.2 Design notes

1. **Race guard for voids (D-179).** The Approved list is read page by page while events keep arriving. A record created by an approved event after the run started is not in the list read earlier and would look stale; voiding only records created before the start and whose applied version is unchanged since the start keeps the job from undoing a fresh approval. Missing records are safe without such a guard: the re-check under the lock sees an event applied meanwhile.
2. **One transaction per record.** A run that stops half-way leaves no partial record and can simply be repeated (XF-04).
3. **Run time (NFR-01, < 5 minutes).** Year 1 about 26,400 approved entries (265 pages), year 3 about 80,000 (800 pages); with one read per page and the sms range read per page the run stays well under 5 minutes; creates and voids are rare. Load-test case in Part01 §14.
4. **No in-memory copies (D-147).** The rate is read per record created; the API-AMS-11 page is held only while it is merged.
5. **Ordering with the consumers.** The job stores the version it read when it creates a record, so a late approved event with that version is stale; when it voids it stores nothing, which is safe because a stale approved event carries a version not above the one already applied.

###### 3.2.10.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant J as SMS reconciliation job
  participant DB as sms database
  participant A as AMS
  participant E as EIMS
  J->>DB: Take the JOB-CMN-01 lease (conditional update, 15 minutes)
  alt Lease held by another instance
    J->>J: Log skipped, stop
  else Lease taken
    J->>DB: Run row RUNNING, new flow reference
    loop Each page of 100
      J->>A: API-AMS-11 approved attendance after the last id (service token)
      A-->>J: Items and nextAfter
      J->>DB: Non-voided records in the id range
      J->>J: Merge by attendance id
      opt Missing record
        J->>E: API-EIMS-26 rate (service token)
        E-->>J: Rate
        J->>DB: Re-check under the applied-version lock, Generated record, version, audit
      end
      opt Stale record
        J->>DB: Re-check guard, Voided with the reconciliation reason, audit
      end
      opt Other mismatch
        J->>DB: Mismatch row
      end
    end
    J->>DB: Delete processed events older than 90 days
    J->>DB: Run row SUCCEEDED or FAILED with counts, release the lease
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Job, database lease | SMS | JOB-CMN-01 | One run at a time (D-160) |
| 2 | Sync paged call, service token | SMS → AMS | API-AMS-11 (AMS0100) | Read only; 3 retries per page |
| 3 | Sync call, service token | SMS → EIMS | API-EIMS-26 (INT-05) | Read only; 3 retries |
| 4 | Internal | SMS | – | Local transaction per created or voided record; version stored for creates |
| 5 | Internal | SMS | – | Run row and mismatch rows; read by SMS0120 |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Job → database | Take the JOB-CMN-01 lease | Held elsewhere: skipped |
| 2 | Job → database | Run row RUNNING with a new flow reference | – |
| 3 | Job → AMS, per page | Approved attendance after the last id | Items, nextAfter; failure after 3 retries: run FAILED |
| 4 | Job → database, per page | Non-voided records in the page's id range; merge | Missing, stale, compare, more than one |
| 5 | Job → EIMS → database | Rate, then create the Generated record under the lock | Created, or skipped if an event was applied meanwhile |
| 6 | Job → database | Void a stale record created before the run start with an unchanged applied version | Voided, or left for the next night |
| 7 | Job → database | Mismatch rows | Logged, nothing changed |
| 8 | Job → database | Delete processed events older than 90 days | Count |
| 9 | Job → database | Close the run with result and counts, release the lease | Last run for the Admin tile; alert on FAILED |

###### 3.2.10.5.4 Frontend

None – backend job. The Admin dashboard shows the last run (SMS0120).

###### 3.2.10.5.5 Backend

No API. Scheduled job JOB-CMN-01 (§4.4): daily 01:00 IST; lease 15 minutes renewed every minute; API-AMS-11 pages of 100; 3 retries with backoff for AMS and EIMS calls; processed-event retention 90 days.

###### 3.2.10.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| JOB_LOCK (sms) | R, U | JOB-CMN-01 lease: take, renew, release |
| RECONCILIATION_RUN | C, U | One row per run: start, end, status, counts, failing step, flow reference |
| RECONCILIATION_MISMATCH | C | One row per mismatch: run, kind, attendance id, salary record id(s) |
| SALARY_RECORD | R, C, U | Non-voided records per id range; create missing; void stale |
| ATTENDANCE_APPLIED_VERSION | R, C, U | Lock and ordering re-check; store the version read for creates |
| PROCESSED_EVENT | D | Delete rows older than 90 days (the only hard delete in sms, D-128) |
| AUDIT_ENTRY | C | `created` and `status` → VOIDED with actor SYSTEM |

Requirements for PMS-HLD-Part03-M4-SMS: JOB_LOCK (sms) row JOB-CMN-01 with the AMS layout; RECONCILIATION_RUN status codes RUNNING, SUCCEEDED, FAILED; mismatch kinds MORE_THAN_ONE_NON_VOIDED, HOURS_DIFFER, OWNER_OR_DATE_DIFFER, VERSION_DIFFERS, ACCEPTED_NOT_APPROVED (D-223); void reason and void date on the record; read by attendance id range over non-voided records (D-179).

###### 3.2.10.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Part01 §8.3 – one run at a time | Job | – (log `skipped`) | – | Instance stops |
| XF-04 – AMS or EIMS not reachable after 3 retries | Job | – (run FAILED, step named) | – | Alert to IT operations with the flow reference; Admin tile shows the failed run |
| D-179 – record changed during the run | Job | – (log `left-for-next-run`) | – | Not voided |
| FR-SMS-044 – other mismatch | Job | – (mismatch row) | – | Logged, not changed |

###### 3.2.10.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | No API; API-AMS-11 and API-EIMS-26 only with the SMS service token (Part01 §9.9) |
| Sensitive fields | Rate and amount of created records – Sensitive – pay |
| Masking (UI / API response) | Not applicable |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Run id, page count, counts, ids and kinds; never rate, amount or remarks |
| Threat review – TB-3 SMS → AMS, EIMS | S: SMS impersonated – service token, network policy per service pair; `/internal/` APIs not routed by the gateway (anchor §6.1). D: a slow or failing dependency – retries, then a FAILED run and an alert; the next night repairs |
| Threat review – TB-5 SMS → database | T / R: every change audited with actor SYSTEM in its transaction; run and mismatch rows are insert-then-close logs; the only hard delete is the 90-day processed-event clean-up |

###### 3.2.10.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Run finished | None (C-05); NOT-SMS-07 is the Admin last-run tile (SMS0120); NOT-SMS-06 the voided rows; alert on FAILED (Part01 §10.7) | `job` JOB-CMN-01 with the run's flow reference; steps `lease-taken`, `page-read` (per page), `created`, `voided`, `mismatch`, `cleanup` (count), `finished` (result, counts, duration) | Created records: `created` with initial values, actor SYSTEM; voided records: `status` → VOIDED with the reconciliation reason, actor SYSTEM |

###### 3.2.10.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0100-S01 | Missing record | Positive | FR-SMS-043 | Approved attendance whose event went to the dead-letter queue | GENERATED at the current rate; run created 1 | Integration |
| SMS0100-S02 | Stale record | Positive | FR-SMS-043 | Disputed record whose reopened event was lost | VOIDED with the reconciliation reason; run voided 1 | Integration |
| SMS0100-S03 | Hours differ | Positive | FR-SMS-044 | Record hours 8.00, attendance 7.50 | Mismatch HOURS_DIFFER; record unchanged | Integration |
| SMS0100-S04 | Two non-voided records | Positive | FR-SMS-044 | Two non-voided records for one attendance (data repair case) | Mismatch MORE_THAN_ONE_NON_VOIDED; nothing changed | Integration |
| SMS0100-S05 | Approved during the run | Concurrency | D-179 | Attendance approved after its page was read; event creates the record | Not voided; next night sees it Approved | Integration |
| SMS0100-S06 | Event applied during a create | Concurrency | Anchor §6.2 | Approved event applied between the page read and the create | Re-check finds the record; nothing created | Integration |
| SMS0100-S07 | Two instances | Concurrency | Part01 §8.3, D-160 | Both start at 01:00 | One runs, the other logs skipped | Integration |
| SMS0100-S08 | AMS unavailable | Failure | XF-04 | AMS down for the run | Run FAILED after 3 retries, alert; Admin tile shows the failed run | Integration |
| SMS0100-S09 | Instance stops mid-run | Failure | XF-04 | Instance killed after 100 pages | Records changed so far stay; lease expires; next night completes | Integration |
| SMS0100-S10 | Clean-up | Positive | D-128 | Processed events 91 and 89 days old | The 91-day rows deleted, count logged | Integration |
| SMS0100-S11 | Late approved event after a create | Edge | Anchor §6.2 | Job created the record with version 2; approved event version 2 arrives | `stale` in SMS0080; one record | Integration |
| SMS0100-S12 | Run time | Performance | NFR-01 | 80,000 approved entries | Run under 5 minutes | Performance |
| SMS0100-S13 | Accepted record, attendance no longer Approved | Edge | BR-SMS-11, FR-SMS-044, D-223 | Accepted record whose attendance is no longer in the Approved list | Mismatch ACCEPTED_NOT_APPROVED; record stays Accepted; run voided 0 | Integration |

##### 3.2.10.6 Notes, issues & assumptions

1. Note: there is no manual run in the POC; a failed run is repaired by the next night's run (BRD §11).
2. Note: the void guard (D-179) can leave a truly stale record for one more night when an event for the same attendance arrives during the run; the following run voids it.

#### 3.2.11 SMS0110 – Provide salary status for approved attendance (Module: SMS, Approved)

##### 3.2.11.1 Purpose, trigger and conditions

SMS tells AMS, for a batch of attendance ids, the status of each one's non-voided salary record, so the approver's attendance history shows "Salary disputed" with Reopen, and AMS can refuse a reopen server-side unless the salary record is Disputed (INT-10; FR-SMS-046; XF-03; D-122, D-150, D-152).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | AMS0050 loads a History page (the Approved rows of the page); AMS0080 checks one attendance before a reopen; EIMS0050 checks a manager's inactive reports before deactivating the manager, and EIMS0040 before changing a manager's role to Employee (INT-11, API-SMS-10) |
| Pre-conditions | API-SMS-07: called by AMS with the approver's relayed user token, 1 to 100 attendance ids; API-SMS-10: called by EIMS with its service token, 1 to 50 Employee Ids |
| Post-conditions | None – read only |

##### 3.2.11.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Manager (relayed by AMS) | Read | Salary records of the current approvees (API-EIMS-25); others answered NOT_IN_SCOPE |
| Admin (relayed by AMS) | Read | The top-level employee's records only |
| System – EIMS service token | Read | API-SMS-10 only: the Employee Ids in the query; the dates and status of their records waiting for approval or a decision |
| Employee | None – route refused (SMS-ACC-002) | – |

##### 3.2.11.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-046; FR-AMS-024, 025 (callers); FR-EIMS-018 (caller of API-SMS-10) |
| BRD business / validation rules | BR-CMN-01, 08, 14, 15 |
| BRD NFRs | NFR-01, NFR-02, NFR-03 |
| UX | UJ-AMS-04, UJ-SMS-03; SCR-AMS-03 History marker; XF-03 steps 2 and 4 |
| Decisions | D-122, D-138, D-147, D-150, D-152, D-173, D-176, D-180, D-213 |
| Related functions – depends on | EIMS0180 (API-EIMS-25), UM0060, ADM0030, ADM0040 |
| Related functions – used by | AMS0050 (History marker and Reopen), AMS0080 (server-side check), and through AMS0080 the SMS0070 dialog; EIMS0050 (API-SMS-10, EIMS-BUS-008) |

##### 3.2.11.4 Navigation & prototype reference

**Navigation:** None – API called by AMS

**Prototype:** None

##### 3.2.11.5 Solution approach

###### 3.2.11.5.1 Design description

The [Provide salary status for approved attendance] function covers these activities:

1. Status read for a batch of attendance ids
2. Scope check
3. Records waiting for a decision (INT-11)

**Status read for a batch of attendance ids**

1. Data fetched via [API-SMS-07 : GET /api/sms/v1/salary-status (Purpose : salary status of up to 100 attendance ids for the caller's approvees, INT-10)] with `attendanceIds` = 1 to 100 comma-separated attendance ids (D-150, D-173).
2. DB entity: [SALARY_RECORD], [ATTENDANCE_APPLIED_VERSION]
3. One result per requested id, in request order: `salaryStatus` = the status of the attendance's non-voided record (GENERATED, MANAGER_APPROVED, ACCEPTED, DISPUTED), NONE when there is no non-voided record (not generated yet, or voided), or NOT_IN_SCOPE; `salaryRecordId` and `attendanceVersion` (the version SMS last applied) when a record exists.
4. AMS shows "Salary disputed" and offers Reopen only for DISPUTED; AMS0080 refuses a reopen for any other answer (AMS-BUS-004) and when SMS does not answer (AMS-SYS-004) (D-122).

**Scope check**

1. SMS reads the caller's approvees through API-EIMS-25 with the relayed user token and answers only for records whose owner is among them; any other id with a record is answered NOT_IN_SCOPE, never with its status (D-173). Ids without a non-voided record are answered NONE; they reveal nothing about another team.
2. If EIMS cannot be read, the read is refused with 503 SMS-SYS-002; AMS then shows "status unknown" with Retry and offers no Reopen (anchor XF-03 step 2).

**Records waiting for a decision (INT-11)**

1. EIMS sends the Employee Ids of a manager's inactive reports (1 to 50); SMS returns the number of their non-voided salary records in status GENERATED (waiting for approval) or DISPUTED (waiting for Keep as is or Reopen) and up to 50 of them, oldest first (D-213).
2. Data fetched via [API-SMS-10 : GET /api/sms/v1/internal/waiting-decisions (Purpose : salary records of the given employees that wait for their approver's decision)].
3. DB entity: [SALARY_RECORD]
4. Called with the EIMS service token only, so no approvees read is made and no scope filter applies; the answer holds employee id, work date and status.

###### 3.2.11.5.2 Design notes

1. **One batched read (D-150).** AMS calls once per History page (its page size is at most 100) and once with one id before a reopen; SMS answers in one query.
2. **Never trusting the caller (D-173).** AMS has already limited the ids to the approvees, but SMS applies its own scope, so the read cannot be used to probe other teams' salary.
3. **Why the user token, not a service token.** The answer depends on who asks; relaying the user token lets SMS and EIMS apply the same scope (Part01 §9.9).
4. **GET with ids in the query.** 100 ids of 36 characters fit within the gateway's URL limit (about 3.8 KB); a POST is not needed for a read (anchor §6.1).

5. **Waiting salary records (D-213).** EIMS0050 refuses to deactivate a manager, and EIMS0040 refuses to change the role to Employee (D-223), while an inactive report has a GENERATED or DISPUTED record, because afterwards nobody could decide it (OI-P02M1-03 closed). A record can still be generated after the check for attendance approved earlier (event delay or reconciliation, XF-02, XF-04); that exception is closed by the Administrator, who may decide the record with a justification in the remarks (OI-P02M1-04 closed, PMS-HLD-Part02-M1-EIMS §5.2).

###### 3.2.11.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant A as AMS (AMS0050 or AMS0080)
  participant S as SMS service
  participant E as EIMS
  participant DB as sms database
  A->>S: GET /api/sms/v1/salary-status?attendanceIds (user token relayed, X-Flow-Ref)
  S->>S: Validate 1 to 100 ids
  S->>E: API-EIMS-25 my approvees (user token relayed)
  alt EIMS not available
    S-->>A: 503 SMS-SYS-002
  else Approvees
    E-->>S: Employee ids
    S->>DB: Non-voided records and applied versions for the ids
    DB-->>S: Records
    S-->>A: 200 status per id (NOT_IN_SCOPE outside the approvees)
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, user token relayed | AMS → SMS | API-SMS-07 (INT-10) | Read only |
| 2 | Sync call, user token relayed | SMS → EIMS | API-EIMS-25 (INT-04) | Read only; required |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | AMS → SMS | Salary status for up to 100 attendance ids | Employee role: 403 SMS-ACC-002 |
| 2 | SMS | Validate the ids | Invalid: 400 SMS-VAL-001 |
| 3 | SMS → EIMS | My approvees | Failure: 503 SMS-SYS-002 |
| 4 | SMS → database | Non-voided records and applied versions for the ids | Records |
| 5 | SMS → AMS | 200 with one result per id | Status, record id and attendance version, or NONE, or NOT_IN_SCOPE |

###### 3.2.11.5.3a Sequence – waiting decisions (INT-11)

```mermaid
sequenceDiagram
  participant E as EIMS (EIMS0050, EIMS0040)
  participant S as SMS service
  participant DB as sms database
  E->>S: GET internal/waiting-decisions?employeeIds (EIMS service token, X-Flow-Ref)
  S->>S: Check the service client and 1 to 50 ids
  S->>DB: Non-voided records in status GENERATED or DISPUTED for the given employees, oldest first
  DB-->>S: Count and the oldest 50
  S-->>E: 200 totalItems and items (empty if none)
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call, service token | EIMS → SMS | API-SMS-10 (INT-11) | Read only; EIMS refuses the deactivation or role change when the call fails (EIMS-SYS-003) |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | EIMS → SMS | Waiting decisions of up to 50 employees, with the flow reference | Wrong client: 403 SMS-ACC-002; bad ids: 400 SMS-VAL-005 |
| 2 | SMS → database | Non-voided records in status GENERATED or DISPUTED for the given employees, oldest first | Count and the oldest 50 |
| 3 | SMS → EIMS | 200 with totalItems and items (0 when none) | – |

###### 3.2.11.5.4 Frontend

None – called by AMS.

###### 3.2.11.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-SMS-07 | Get salary status | GET /api/sms/v1/salary-status | Salary status of up to 100 attendance ids for the caller's approvees (INT-10) | Query: `attendanceIds` (1 to 100, comma-separated) | items[]: attendanceId, salaryStatus (GENERATED, MANAGER_APPROVED, ACCEPTED, DISPUTED, NONE, NOT_IN_SCOPE), salaryRecordId, attendanceVersion | Manager, Admin (user token relayed by AMS) |
| API-SMS-10 | Salary records waiting for a decision (INT-11) | GET /api/sms/v1/internal/waiting-decisions | Count and up to 50 non-voided records of the given employees in status GENERATED or DISPUTED | Query: `employeeIds` (1 to 50, comma-separated) | totalItems; items[] (up to 50, oldest first): employeeId, workDate, status | EIMS service token only |
| API-SMS-11 | Mark voided-record notices seen | POST /api/sms/v1/my-salary/voided-notices/seen | Sets `void_seen_at` = now on the caller's VOIDED records that have none (NOT-SMS-06, D-223) | – | count | Employee, Manager (own records) |

1. Server-side validation: 1 to 100 ids, well-formed, no duplicates (SMS-VAL-001).
2. Read only, one query; no audit entry.
3. Idempotent and safe; AMS may retry (Part01 §8.5).

###### 3.2.11.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| SALARY_RECORD | R | Non-voided record per attendance id with owner and status |
| SALARY_RECORD | R | API-SMS-10: count and first 50 GENERATED or DISPUTED non-voided records of the given employees |
| ATTENDANCE_APPLIED_VERSION | R | Last applied version per attendance id |

Index need (lookup of non-voided records by attendance id) is covered by the rule of at most one non-voided record per attendance (PMS-HLD-Part03-M4-SMS).

###### 3.2.11.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – ids | API | SMS-VAL-001 | 400 | Generic validation message |
| Anchor §6.1 – `employeeIds` missing, over 50 or not unique ids | API | SMS-VAL-005 | 400 | Generic validation message |
| BRD §4.2 – Employee | Gateway / API | SMS-ACC-002 | 403 | Neutral |
| XF-03 – EIMS unavailable | API | SMS-SYS-002 | 503 | AMS shows status unknown with Retry; reopen refused |
| – | API | SMS-SYS-001 | 500 | As above |

###### 3.2.11.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-SMS-07: Manager and Admin with the relayed user token; scope from API-EIMS-25 applied per id. API-SMS-10: service token of the EIMS client only; user tokens refused; not routed by the gateway |
| Sensitive fields | None – status, record id and version only; no rate or amount |
| Masking (UI / API response) | NOT_IN_SCOPE instead of a status outside the scope |
| Encryption (in transit / at rest / field-level) | TLS between services |
| Logging rule | Caller, id count and status counts; no ids beyond the count |
| Threat review – TB-3 AMS → SMS | S: caller not AMS – relayed user token validated, network policy per service pair (Part01 §9.9). E / I: probing another team's salary – SMS scope check per id, NOT_IN_SCOPE (D-173). D: large batches – 100 ids at most |
| Threat review – TB-3 SMS → EIMS | S: relayed user token, network policy |
| Threat review – TB-5 SMS → database | No writes |

###### 3.2.11.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Status read | None | `process` API-SMS-07 with AMS's flow reference; steps `validated`, `approvees-read`, `answered` (counts per status) | None – read only |
| Waiting check requested | None | `process` API-SMS-10 with the caller's flow reference; steps `validated`, `listed` (count) | None – read only |

###### 3.2.11.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0110-S01 | Disputed marker | Positive | FR-SMS-046, FR-AMS-024 | One Disputed, one Accepted, one Generated record of reports | DISPUTED, ACCEPTED, GENERATED with versions | API |
| SMS0110-S02 | No record yet | Edge | XF-02 | Approved a moment ago, event not applied | NONE | API |
| SMS0110-S03 | Voided record only | Edge | BR-CMN-16 | Record voided after a reopen | NONE | API |
| SMS0110-S04 | Outside the scope | Negative | D-173 | Id of another manager's report | NOT_IN_SCOPE, no record id | API |
| SMS0110-S05 | Reopen check | Positive | D-122 | AMS0080 sends one id, record Disputed | DISPUTED; AMS proceeds | Integration |
| SMS0110-S06 | EIMS unavailable | Failure | XF-03 | EIMS down | 503 SMS-SYS-002; AMS shows status unknown, no Reopen | Integration |
| SMS0110-S07 | 101 ids | Negative | D-150 | – | 400 SMS-VAL-001 | API |
| SMS0110-S08 | Response time | Performance | NFR-01 | 100 ids | Service p95 ≤ 500 ms at 25 users | Performance |
| SMS0110-S09 | No waiting records | Positive | FR-EIMS-018, D-213 | Inactive reports with only Accepted and Voided records | API-SMS-10 → totalItems 0 | API |
| SMS0110-S10 | Generated and Disputed records | Edge | D-213 | One GENERATED and one DISPUTED record of an inactive report | totalItems 2 with work dates and status; EIMS refuses (EIMS-BUS-008) | API, E2E |
| SMS0110-S11 | 51 ids, or a user token | Negative | Anchor §6.1 | 51 ids; Manager token | 400 SMS-VAL-005; 403 SMS-ACC-002 | API |

##### 3.2.11.6 Notes, issues & assumptions

1. At close-out the anchor §7.1 INT-10 row gets API-SMS-07 and its endpoint (D-173).

#### 3.2.12 SMS0120 – Supply SMS dashboard card, approval items and last reconciliation run (Module: SMS, Approved)

##### 3.2.12.1 Purpose, trigger and conditions

SMS supplies the shell with its role-shaped Salary card – earnings this month, salary records to review, the approver's waiting count and the Admin's last reconciliation run – and with the Salary items of the approvals inbox (INT-07; XF-05; FR-CMN-002, 003, 006, 007, 010).

| Item | Detail |
| --- | --- |
| Delivery phase | POC |
| Trigger | The shell loads the dashboard (SH0020) or the approvals inbox Salary tab and the menu count (SH0030, SH0040); SMS0010 reads the Team tab count |
| Pre-conditions | Signed in |
| Post-conditions | None – read only |

##### 3.2.12.2 Actor & data scope

| Role | Access (Read / Read-write / Approve / None) | Data scope (row-level) |
| --- | --- | --- |
| Employee | Read – Salary card | Own records |
| Manager | Read – Salary card with the waiting count; approval items | Own records; Generated and Disputed records of the current approvees (API-EIMS-25) |
| Admin | Read – waiting count, last reconciliation run; approval items | The top-level employee's records and the BR-SMS-14 exception records; the run log (D-58, D-90, D-214) |

##### 3.2.12.3 Requirement traceability

| Source | References |
| --- | --- |
| BRD functional requirements | FR-SMS-012, 014, 045; FR-CMN-002, 003, 006 to 008, 010; RPT-SMS-01 to 04; NOT-SMS-01 to 07 |
| BRD business / validation rules | BR-SMS-07, 09; BR-CMN-01, 08, 16 |
| BRD NFRs | NFR-01, NFR-02 |
| UX | SCR-SH-03 (earnings tile, to-do items, last reconciliation tile), SCR-SH-04 (Salary tab: approve only, Keep as is, Reopen attendance); XF-05 |
| Decisions | D-24, D-33, D-58, D-90, D-147, D-152, D-155, D-163, D-168, D-174, D-176, D-177, D-179, D-180 |
| Related functions – depends on | EIMS0180 (API-EIMS-25), UM0060, ADM0030, ADM0040 |
| Related functions – used by | SH0020 to SH0040; SMS0010 (Team tab count); SMS0050 to SMS0070 (decisions on the items) |

##### 3.2.12.4 Navigation & prototype reference

**Navigation:** Home (dashboard); Approvals inbox > Salary

**Prototype:** `docs/01-ux/mockups/html/` dashboard and approvals mockups · UX summaries `scr-sh-03-dashboard.md`, `scr-sh-04-approvals.md`

##### 3.2.12.5 Solution approach

###### 3.2.12.5.1 Design description

The [Supply SMS dashboard card, approval items and last reconciliation run] function covers these activities:

1. Salary card
2. Approval items

**Salary card**

1. Data fetched via [API-SMS-08 : GET /api/sms/v1/dashboard-card (Purpose : the caller's role-shaped Salary card – earnings this month, records to review, waiting count, last reconciliation run)].
2. DB entity: [SALARY_RECORD], [RECONCILIATION_RUN]
3. Employee and Manager (RPT-SMS-01, 02): earnings this month – the sum of the amounts of the caller's Manager Approved and Accepted records with a work date in the current IST month up to today; Generated, Disputed and Voided excluded (FR-CMN-002, BR-SMS-09). To-do (NOT-SMS-02, 03, 05): one summary item when Manager Approved records wait – "<n> salary record(s) to review" with their amount, of any date, opening SCR-SMS-01 (FR-SMS-012: never accepted automatically, so it stays until acted on).
4. Manager also (RPT-SMS-03): the waiting count – Generated and Disputed records of the approvees (API-EIMS-25).
5. Employee and Manager, own records (NOT-SMS-06, D-223): a notice item "<n> salary record(s) voided – see My salary" while any of the caller's VOIDED records has no `void_seen_at` (the count is returned as `voidedUnseenCount` by API-SMS-08); it opens SCR-SMS-01 with Show voided on, and ends when SMS0010 marks the notices seen (API-SMS-11).
6. Admin (RPT-SMS-03, 04): the waiting count of the top-level employee's records and of the BR-SMS-14 exception records, and the last reconciliation run – start and end time, result, records created, voided and mismatches logged, from the newest closed RECONCILIATION_RUN row (FR-SMS-045, FR-CMN-007, NOT-SMS-07); no earnings tile or to-do, the Admin has no salary (D-24, D-58). A run still RUNNING is not shown; the tile shows the newest finished run.

**Approval items**

1. Data fetched via [API-SMS-09 : GET /api/sms/v1/approval-items (Purpose : one page of the Generated and Disputed records of the caller's approvees for the inbox; totalItems for the tab, menu and Team tab counts)].
2. Items: Disputed first, then Generated; within each, oldest first (Disputed Date, or creation time), then the record id (D-180) – disputes first as in Needs action (FR-SMS-020). Fields as SCR-SH-04: type (GENERATED or DISPUTED), employee, work date, hours, amount, the dispute remark and the earlier Keep as is explanation as separate notes (D-90), time, version, and `attendanceId` and `attendanceVersion` for the Reopen dialog (D-152, D-173).
3. Actions offered from the type: Approve only on Generated (no Reject, D-07); Keep as is and Reopen attendance on Disputed (Reopen not for an inactive owner, D-213); they call SMS0050, SMS0060 and the SMS0070 dialog (anchor XF-05 step 6).
4. `totalItems` feeds the inbox Salary tab, the menu count (`size=1`) and the Team tab count of SMS0010 (D-174).

###### 3.2.12.5.2 Design notes

1. **Employee card without EIMS (D-180).** The Employee's card reads only own records, so it never calls EIMS and never fails for EIMS.
2. **Scope at read time (D-147).** For Manager and Admin the approvees are read from EIMS on every call; after a manager change the waiting items appear at once for the new manager (XF-08, D-104). EIMS unavailable fails only this card or the Salary tab with 503 SMS-SYS-002; the shell shows "Couldn't load. Retry" on that card and leaves salary out of the menu count until SMS answers (FR-CMN-008, D-168 pattern).
3. **One read per card (D-155, D-168).** The card API returns all role parts in one response; inbox items are paged.

###### 3.2.12.5.3 Sequence & orchestration

```mermaid
sequenceDiagram
  participant SH as Shell (dashboard or inbox)
  participant GW as API gateway
  participant S as SMS service
  participant E as EIMS
  participant DB as sms database
  SH->>GW: GET /api/sms/v1/dashboard-card or approval-items
  GW->>S: Same request (access token, X-Flow-Ref)
  opt Manager or Admin
    S->>E: API-EIMS-25 my approvees (user token relayed)
    E-->>S: Employee ids and names, or no answer
  end
  alt EIMS needed and not available
    S-->>SH: 503 SMS-SYS-002
  else
    S->>DB: Own tiles and to-do, waiting count or items, last finished run (Admin)
    DB-->>S: Values
    S-->>SH: 200 card or page of items
  end
```

| Step | Type (sync call / event / job / workflow) | Producer → consumer | Event / API | Consistency (local tx / outbox / saga / compensation) |
| --- | --- | --- | --- | --- |
| 1 | Sync call through the gateway | Shell → SMS | API-SMS-08, API-SMS-09 (INT-07) | Read only |
| 2 | Sync call, user token relayed | SMS → EIMS | API-EIMS-25 (INT-04) | Read only; Manager and Admin only; failure fails only this card or tab |

**Text version of the diagram**

| Step | From → to | Message | Result |
| --- | --- | --- | --- |
| 1 | Shell → gateway → SMS | Card or approval items | Employee calling approval items: 403 SMS-ACC-002 |
| 2 | SMS → EIMS (Manager, Admin) | My approvees | Failure: 503 SMS-SYS-002, card or tab shows Retry |
| 3 | SMS → database | Own earnings and to-do; waiting count or one page of items; last finished run for the Admin | Values |
| 4 | SMS → shell | 200 card or page | Card, tab and counts |

###### 3.2.12.5.4 Frontend

Only what is not already in the UX summaries:

1. The shell renders the card from the role parts present in the response; amounts as returned with ₹.
2. The Salary tab of the inbox shows the notes and the three actions from `type`; the Reopen dialog is the SMS package's (SMS0070).
3. The last-run tile shows a FAILED run with its result and time; no reference is shown to the Admin beyond the result.

###### 3.2.12.5.5 Backend

| API id | API name | Method & endpoint | Purpose | Request (key fields) | Response (key fields) | Roles |
| --- | --- | --- | --- | --- | --- | --- |
| API-SMS-08 | Get SMS dashboard card | GET /api/sms/v1/dashboard-card | Role-shaped Salary card | – | role; earningsThisMonth, toDo (toReviewCount, toReviewAmount) and voidedUnseenCount (the caller's VOIDED records with no `void_seen_at`, NOT-SMS-06) for Employee and Manager; waitingCount for Manager and Admin; lastRun (startedAt, finishedAt, result, created, voided, mismatches) for Admin | Employee, Manager, Admin |
| API-SMS-09 | Get salary approval items | GET /api/sms/v1/approval-items | One page of the Generated and Disputed records of the approvees for the inbox | Query: `page`, `size` | items[]: id, type, employeeId, employeeName, workDate, hours, amount, disputeRemark, resolutionExplanation, itemTime, attendanceId, attendanceVersion, version; page, size, totalItems | Manager, Admin |

1. Server-side validation: paging (SMS-VAL-001).
2. Read only; no audit entry.
3. Idempotent and safe.

###### 3.2.12.5.6 Database

| Entity | Operation (C / R / U / soft-D) | Purpose in this function |
| --- | --- | --- |
| SALARY_RECORD | R | Own earnings and to-review; approvees' Generated and Disputed records (count and page) |
| ATTENDANCE_APPLIED_VERSION | R | attendanceVersion of the items |
| RECONCILIATION_RUN | R | Newest finished run (Admin) |

###### 3.2.12.5.7 Validation & error handling

| Rule ref (BRD VR / BR) | Layer (UI / API / DB) | Error code | HTTP status | Message |
| --- | --- | --- | --- | --- |
| Anchor §6.1 – paging | API | SMS-VAL-001 | 400 | Generic validation message |
| BRD §4.2 – Employee calling approval items | Gateway / API | SMS-ACC-002 | 403 | Neutral |
| FR-CMN-008 – EIMS unavailable (Manager, Admin) | API | SMS-SYS-002 | 503 | Card or tab: "Couldn't load. Retry" with the reference |
| – | API | SMS-SYS-001 | 500 | As above |

###### 3.2.12.5.8 Security & data privacy

| Item | Detail |
| --- | --- |
| Authorization check per API | API-SMS-08: any signed-in role, owner from the token, waiting count from API-EIMS-25; API-SMS-09: Manager and Admin, rows limited to the approvees; the caller's own records never among them (BR-CMN-08) |
| Sensitive fields | Earnings and item amounts – Sensitive – pay; own or within the scope only |
| Masking (UI / API response) | Not needed within the scope |
| Encryption (in transit / at rest / field-level) | TLS; encrypted storage |
| Logging rule | Role and counts; never amounts, remarks or explanations |
| Threat review – TB-1 browser → gateway | S: session theft – HttpOnly cookie. D: dashboard reloads – rate limit |
| Threat review – TB-2 gateway → SMS | E / I: items outside the team – scope from API-EIMS-25 in the query; Employee refused on approval items (SMS-ACC-002); run log only in the Admin part |
| Threat review – TB-3 SMS → EIMS | S: relayed user token, network policy; EIMS derives the approvees from the token (D-138) |
| Threat review – TB-5 SMS → database | No writes |

###### 3.2.12.5.9 Notifications, audit & activity log

| Trigger | Notification (NOT id) | Activity log entry | Audit fields captured |
| --- | --- | --- | --- |
| Card or items requested | None (C-05); this function is where NOT-SMS-01 to 05 and 07 appear in-app | `process` API-SMS-08 or 09; steps `approvees-read` (Manager, Admin), `composed` (counts) | None – read only |

###### 3.2.12.5.10 Scenarios

| Scenario id | Scenario | Type | Requirement ref | Pre-condition | Expected result | Test level |
| --- | --- | --- | --- | --- | --- | --- |
| SMS0120-S01 | Earnings this month | Positive | FR-CMN-002, BR-SMS-09 | This month: Accepted 2,000.00, Manager Approved 1,000.00, Disputed 500.00, Voided 800.00 | earningsThisMonth 3,000.00 | API |
| SMS0120-S02 | To review | Positive | FR-SMS-012 | 2 Manager Approved records, one from last month | toReviewCount 2 with their amount | API, E2E |
| SMS0120-S03 | Manager waiting count | Positive | RPT-SMS-03 | 3 Generated and 1 Disputed records of reports | waitingCount 4 | API |
| SMS0120-S04 | Admin card | Positive | FR-SMS-045, D-58 | Last run SUCCEEDED, 2 created | lastRun with result and "2 created"; waiting count of the top-level employee; no earnings | API, E2E |
| SMS0120-S05 | Run in progress | Edge | FR-SMS-045 | Run RUNNING at 01:02 | Tile shows the previous finished run | API |
| SMS0120-S06 | Inbox order | Positive | D-180 | 2 Generated, 1 Disputed | Disputed first, then the older Generated | API |
| SMS0120-S07 | Inbox fields | Positive | D-90, D-152 | Disputed after an earlier Keep as is | Remark and explanation as separate notes; attendanceId and attendanceVersion present | API |
| SMS0120-S08 | Employee card with EIMS down | Positive | D-180 | EIMS down, Employee | 200 card | API |
| SMS0120-S09 | Manager card with EIMS down | Failure | FR-CMN-008 | EIMS down, Manager | 503 SMS-SYS-002; only the Salary card shows Retry | API, E2E |
| SMS0120-S10 | Employee calls approval items | Negative | BRD §4.2 | Employee session | 403 SMS-ACC-002 | API |
| SMS0120-S11 | Manager change | Edge | XF-08, D-104 | Report moved to another manager with a Disputed record | Item appears for the new manager at once | API |
| SMS0120-S12 | Voided-record notice | Positive | NOT-SMS-06, D-223 | Employee's record voided by a reopen; employee then opens My salary | Notice shown on the dashboard until My salary is opened; then gone | API, E2E |

##### 3.2.12.6 Notes, issues & assumptions

1. None.

## 4. NFR summary & inventories

### 4.1 NFR summary

NFR detail is kept out of each function's design description; functions reference an NFR id, and the authoritative value lives in the BRD (anchor §8; PMS-BRD-M4-SMS §13 adds no module NFR) and PMS-HLD-Part01 §14 and §16.3.

| Seq | NFR id | Category | Requirement | Design approach | Applicable function(s) |
| --- | --- | --- | --- | --- | --- |
| 1 | NFR-01 | Performance | Page p95 ≤ 2 s, service p95 ≤ 500 ms at 25 users; salary record within 1 minute of approval; reconciliation run under 5 minutes | One read per screen or card (D-174, D-176, D-180); approvees read once per request; INT-10 batched per 100 ids (D-150); consumers on a durable subscription with competing instances, rate read before any lock (D-178); reconciliation in keyset pages of 100 with one sms range read per page (D-179) | SMS0010, SMS0040, SMS0080, SMS0100, SMS0110, SMS0120 |
| 2 | NFR-02 | Availability | 99 % in business hours; one module down does not stop the others | Salary screens never depend on AMS (values copied at generation, D-173); EIMS down only hides the rate on My salary (D-174), leaves the dispute standing (D-175), refuses team reads and decisions that need the scope, fails only the Manager or Admin Salary card (D-180); undelivered events redelivered, dead-lettered and repaired by the reconciliation (D-178, D-179) | All |
| 3 | NFR-03 | Security | Role and data scope on every request | Owner from the token for own records (D-174, D-175); approvees from EIMS for every team read and decision (D-176, D-177); INT-10 scope-checked by SMS, NOT_IN_SCOPE (D-173, D-180); neutral 404 for every miss; rate read with the service token only for the token's own Employee Id (D-174); consume right on the SMS subscription only; rate and amounts never logged | All |
| 4 | NFR-04 | Usability and accessibility | Consistent layout, WCAG 2.1 AA, desktop 1366 px | Shared design system and shell conventions (anchor §6.5); BRD and UX messages; per-item bulk results; notes as separate texts; voided rows marked by text as well as style | SMS0010 to SMS0070, SMS0120 |
| 5 | NFR-05 | Auditability | Who created, changed and approved every record; void reasons, remarks and explanations kept | Audit entry per changed field and status in the same transaction; event actor or SYSTEM for system changes (D-173); latest remark and explanation on the record, earlier rounds in the audit (D-175); void reason and date on the record (D-178, D-179); run and mismatch log (D-179) | SMS0020, SMS0030, SMS0050, SMS0060, SMS0080 to SMS0100 |
| 6 | NFR-06 | Data integrity | Exactly one non-voided salary record per approved attendance; amounts to 2 decimals; no lost updates | Version on every command; database rule of at most one non-voided record per attendance (handed to PMS-HLD-Part03-M4-SMS); event id and ordering rule under the per-attendance row lock (D-178); reconciliation with a race guard (D-179); amounts rounded half up once at generation (BR-SMS-05) | SMS0020 to SMS0060, SMS0080 to SMS0100 |
| 7 | NFR-07 | Scalability | Each module scales on its own | Stateless SMS service; competing consumers on one subscription; one reconciliation run under a lease (D-160, D-179); no in-memory copies (D-147) | All |
| 8 | NFR-08 | Maintainability | Technology-neutral, contract per module | OpenAPI contract `sms-v1` with API-SMS-01 to 09; event schemas v1 in `contracts/events`; gateway, broker and identity provider named by role | All |
| 9 | NFR-09 | Logging and observability | One flow reference per action across modules | Named activity-log steps per function; flow reference of the event or the run carried into every SMS log record; alerts for dead-lettered events and failed runs (Part01 §10.7) | All |

### 4.2 API inventory

Roll-up of the per-function API tables (§3.2.n.5.5); the API id is the key. Base path `/api/sms/v1`.

| API id | API name | Purpose | Method & endpoint | Request (key fields) | Roles | Idempotent | Function |
| --- | --- | --- | --- | --- | --- | --- | --- |
| API-SMS-01 | Get my salary | Tiles and total for a period and one page of own records, with the current rate | GET /my-salary | from, to, showVoided, page, size | Employee, Manager (own) | Yes (read) | SMS0010 |
| API-SMS-02 | Accept salary records | Accept 1 to 100 own Manager Approved records, one transaction per record | POST /salary-records/accept | items[]: id, version | Employee, Manager (own) | No (version check) | SMS0020 |
| API-SMS-03 | Dispute salary record | Dispute one own Manager Approved record with a remark | POST /salary-records/{id}/dispute | remark, version | Employee, Manager (own) | No (version check) | SMS0030 |
| API-SMS-04 | Get team salary | Needs action or All records of the approvees with the Needs action count and team totals | GET /team-salary | view, employeeId, from, to, showVoided, page, size | Manager, Admin | Yes (read) | SMS0040 |
| API-SMS-05 | Approve salary records | Approve 1 to 100 Generated records of the approvees, one transaction per record | POST /salary-records/approve | items[]: id, version; justification (exception records, VR-SMS-05) | Manager, Admin | No (version check) | SMS0050 |
| API-SMS-06 | Keep salary record as is | Close the dispute of one record with an explanation | POST /salary-records/{id}/keep-as-is | explanation, version | Manager, Admin | No (version check) | SMS0060 |
| API-SMS-07 | Get salary status (INT-10) | Status of up to 100 attendance ids for the caller's approvees | GET /salary-status | attendanceIds | Manager, Admin (user token relayed by AMS) | Yes (read) | SMS0110 |
| API-SMS-08 | Get SMS dashboard card (INT-07) | Role-shaped Salary card | GET /dashboard-card | – | Employee, Manager, Admin | Yes (read) | SMS0120 |
| API-SMS-09 | Get salary approval items (INT-07) | Generated and Disputed records of the approvees for the inbox | GET /approval-items | page, size | Manager, Admin | Yes (read) | SMS0120 |
| API-SMS-10 | Salary records waiting for a decision (INT-11) | Count and up to 50 GENERATED or DISPUTED, non-voided records of the given employees | GET /internal/waiting-decisions | employeeIds | EIMS service token | Yes (read) | SMS0110 |
| API-SMS-11 | Mark voided-record notices seen | Sets `void_seen_at` on the caller's unseen VOIDED records | POST /my-salary/voided-notices/seen | – | Employee, Manager | Yes (idempotent) | SMS0010 |

SMS0070 has no SMS API: the SMS frontend calls API-AMS-10 (D-177). Calls SMS makes: API-EIMS-24 and 25 (INT-04, relayed user token); API-EIMS-26 (INT-05, SMS service token – for generation and for the caller's own current rate, D-174); API-AMS-11 (reconciliation, service token, keyset pages of 100). Resilience defaults (timeouts, retries, circuit breaker) per Part01 §8.5.

### 4.3 Event inventory

SMS publishes no events. It consumes:

| Event (INT id), version | Producer | Subscription | Consumer function | Handling |
| --- | --- | --- | --- | --- |
| `ams.attendance.approved` (INT-01), v1 | AMS (AMS0060 via outbox, AMS0090) | SMS durable subscription on the attendance events topic; dead-letter queue | SMS0080 | Schema check (invalid to dead-letter at once), event id and ordering rule, rate read, one transaction; 5 redeliveries then dead-letter and alert (D-178) |
| `ams.attendance.reopened` (INT-02), v1 | AMS (AMS0080 via outbox, AMS0090) | As above | SMS0090 | As above without a remote call; void, version stored without a record (D-178) |

### 4.4 Scheduled job inventory

| Job id | Name | Schedule | Function | Lock | Steps |
| --- | --- | --- | --- | --- | --- |
| JOB-CMN-01 | Nightly salary reconciliation | Daily 01:00 IST | SMS0100 | JOB_LOCK (sms) row JOB-CMN-01, 15-minute lease renewed every minute (D-160, D-179) | Read API-AMS-11 in pages of 100; create missing, void stale (race guard), log mismatches; delete processed events older than 90 days; close the run; alert on FAILED |

### 4.5 Error code catalogue

Problem details per anchor §6.3; every VAL and BUS code names the BRD rule it enforces. Within bulk accept and approve (API-SMS-02, 05) the codes appear per item inside a 200 response. Consumer and job outcomes are activity-log outcomes, not error codes (§3.2.8 to §3.2.10).

| Error code | HTTP status | Meaning | Message |
| --- | --- | --- | --- |
| SMS-VAL-001 | 400 | Input format, paging, filter or item-list error (anchor §6.1) | Generic validation message |
| SMS-VAL-002 | 400 | From after To (VR-SMS-03) | "From must be on or before To." |
| SMS-VAL-003 | 400 | Dispute remark blank or over 500 characters (VR-SMS-01, BR-CMN-03) | "Please describe what is wrong (up to 500 characters)." |
| SMS-VAL-004 | 400 | Keep as is explanation blank or over 500 characters (VR-SMS-02, BR-CMN-03) | "Please give an explanation (up to 500 characters)." |
| SMS-VAL-005 | 400 | `employeeIds` missing, over 50 or not unique ids (API-SMS-10, anchor §6.1) | Generic validation message |
| SMS-VAL-006 | 400 | Justification blank or over 500 characters for an exception record (VR-SMS-05, BR-SMS-14, D-214; SMS0050, SMS0060) | "Please give a justification (up to 500 characters)." |
| SMS-BUS-001 | 422 | Status does not allow the action (VR-SMS-04, BR-SMS-06, 07) | "This action is not possible in the record's current status. Refresh to see the latest." |
| SMS-BUS-002 | 422 | Attendance no longer Approved at approve (VR-SMS-04, FR-SMS-024, D-177) | "The attendance for this day is no longer approved. Refresh to see the latest." (D-213) |
| SMS-CON-001 | 409 | Changed by someone else (FR-CMN-014) | "This item was changed by someone else. Refresh to see the latest." |
| SMS-ACC-001 | 404 | Record missing or outside the data scope (FR-UM-015, D-99) | "You don't have access to this page." |
| SMS-ACC-002 | 403 | Route not allowed for the role (BRD §4.2) | "You don't have access to this page." |
| SMS-SYS-001 | 500 | Unexpected error | Generic message with "Reference: <flow reference>" |
| SMS-SYS-002 | 503 | EIMS unavailable where the scope is needed | Generic message with Retry and "Reference: <flow reference>" |

## 5. Appendix

### 5.1 Future scope (not designed in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Payroll | PMS-BRD-M4-SMS §17.1 | Pay periods, payslips, deductions and payment runs |
| Rates | D-90, BR-CMN-13 | Rate history and retroactive rate changes |
| Reconciliation | BRD §11 | Manual run and repair of logged mismatches |
| Dead-letter | OI-P01a-07 | Inspection and replay procedure (docs/04-standards/PMS-STD-03-API-and-Integration.md; STD-API-25, 26, closed D-200) |
| Caching | OI-P03-03, D-147 | In-memory copies of EIMS data only if load tests miss NFR-01 (new decision) |
| Notifications | C-05, D-57 | Email notifications (NM, Phase 2); in-app items only in the POC |

### 5.2 Open items

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| OI-P02M4-01 | Message wording missing in the BRD and UX for: "Rate not available" (D-174), "Dispute sent to your manager." when the approver name cannot be read (D-175), SMS-BUS-002 attendance no longer approved (D-177), "Reopen sent – updating" (D-177) and the reconciliation void reason (D-179) | HR Manager / product owner – PMS-HLD-Open-Items-Note §1, option A, decided 9 Dec 2026 | Closed (D-213): texts approved as written |

### 5.3 Items brought forward

Not in the template; records how this document settled the items handed over by the prompt of this document (as in the EIMS, AMS and LMS documents).

| Item | Source | Outcome in this document |
| --- | --- | --- |
| (a) SMS0110 – INT-10 as one batched salary-status read | PMS-HLD-Part02-M2-AMS §5.3; D-122, D-150, D-152 | Settled (D-173, D-180): [API-SMS-07 : GET /api/sms/v1/salary-status], 1 to 100 attendance ids, relayed user token, status per id with record id and attendance version, NONE, NOT_IN_SCOPE from the SMS scope check; anchor §7.1 INT-10 row updated (rev 0.9) |
| (b) attendanceId and attendanceVersion in salary-record responses | PMS-HLD-Part02-M2-AMS §5.3; D-152 | Settled (D-173, D-176, D-180): API-SMS-04 rows and API-SMS-09 items carry both, the version from ATTENDANCE_APPLIED_VERSION; the SMS0070 dialog passes them to API-AMS-10 (D-177) |
| (c) SMS0080 and SMS0090 as idempotent competing consumers of the v1 events with the ordering rule; rate before acknowledging | PMS-HLD-Part02-M2-AMS §5.3; anchor §6.2; D-122, D-153 | Settled (D-173, D-178): schema check with invalid events to the dead-letter queue at once, pre-check, rate read before any lock, one transaction under the applied-version row lock with re-check; 5 redeliveries, dead-letter, alert |
| (d) SMS0100 – JOB-CMN-01 under the SMS JOB_LOCK reading API-AMS-11, processed-event clean-up, run log | PMS-HLD-Part02-M2-AMS §5.3; D-128, D-154, D-160 | Settled (D-173, D-179): 15-minute lease, pages of 100 (API-AMS-11 maximum), merge by id range, create and void with a race guard, four mismatch kinds, 3 retries then FAILED with an alert, 90-day clean-up |
| OI-P03-02 – attendance from and to time on salary screens (functional side) | Part03 anchor §9.1 | Settled (D-173), confirmed by the business (D-213): copied into the salary record at generation, from the approved event (D-147) or the API-AMS-11 row; never read from AMS at view time; columns in PMS-HLD-Part03-M4-SMS |
| OI-P01a-07 – dead-letter replay | Part01a §7 | Reference only; stays with the standard |
| OI-P02M2-02 – reopen for an inactive owner | PMS-HLD-Part02-M2-AMS §5.2 | Closed (D-213): reopen refused for an inactive owner; only Keep as is (SMS0070) |
| Requirements handed to other documents | This document | PMS-HLD-Part03-M4-SMS-Datamodel: at most one non-voided SALARY_RECORD per attendance as a database rule (D-173); from and to time and the attendance version kept on the record (D-173, D-177); latest dispute remark, Keep as is explanation, void reason and void date as separate values, Accepted and Disputed dates (D-175, D-178); ATTENDANCE_APPLIED_VERSION one row per attendance, never deleted; PROCESSED_EVENT unique event id, deleted after 90 days; JOB_LOCK (sms) row JOB-CMN-01 with the AMS layout and lease rule; RECONCILIATION_RUN status RUNNING, SUCCEEDED, FAILED with counts, failing step and flow reference; RECONCILIATION_MISMATCH kinds MORE_THAN_ONE_NON_VOIDED, HOURS_DIFFER, OWNER_OR_DATE_DIFFER, VERSION_DIFFERS (D-179); indexes for per-employee period reads, approvees' Generated and Disputed reads and attendance-id range reads; audit list as the AMS pattern (D-160). API-EIMS-26 also serves the caller's own rate on My salary (D-174) – EIMS0190 purpose aligned at the set consistency check (D-195) |
