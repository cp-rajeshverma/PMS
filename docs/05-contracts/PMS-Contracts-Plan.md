# PMS – API and event contracts: plan

Document ID: PMS-PLAN-CONTRACTS-v0.1
Project: Payroll Management System (PMS) – proof of concept (POC)
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026
Status: Approved 9 Dec 2026 (D-212)

## 1. Purpose

Plan for the design artifact "API and event contracts" (PMS-HLD-Part01 §3.1 row 10, mandatory before build). Every REST API gets an OpenAPI 3 contract and every event a versioned JSON schema, written from the approved Part02 documents and approved before implementation (STD-API-01, STD-API-02; D-16, D-18).

## 2. Timing

- Written after the Stage 3 gate (11 Dec 2026) and before build starts; the gate itself closes on the HLD set and the 12 standards.
- Contracts are approved one module at a time; a module is built only after its contract is approved.

## 3. Deliverables

| # | File (in `contracts/`) | Source | Content |
| --- | --- | --- | --- |
| 1 | `openapi/common/pms-common-v1.yaml` | Part02 anchor §6.1, §6.3 | Shared components: response envelope, paging, error object and error codes, security scheme, headers (flow reference), common parameters |
| 2 | `openapi/eims-v1.yaml` | Part02-M1-EIMS §4.2 | API-EIMS-01 to 28 (including the operations under `/internal`) |
| 3 | `openapi/ams-v1.yaml` | Part02-M2-AMS §4.2 | API-AMS-01 to 16 |
| 4 | `openapi/lms-v1.yaml` | Part02-M3-LMS §4.2 | API-LMS-01 to 13 |
| 5 | `openapi/sms-v1.yaml` | Part02-M4-SMS §4.2 | API-SMS-01 to 11 (API-SMS-11 added with HLD v1.2, D-227) |
| 6 | `openapi/sup-v1.yaml` | Part02-M5-SUP §4.2 | API-UM-01 to 07 and API-AUTH-01 to 06 |
| 7 | `events/ams.attendance.approved.v1.schema.json` | Part02-M2-AMS §3.2.9, §4.3 | Event INT-01 payload and common envelope |
| 8 | `events/ams.attendance.reopened.v1.schema.json` | Part02-M2-AMS §3.2.9, §4.3 | Event INT-02 payload and common envelope |

81 operations in total (28 + 16 + 13 + 11 + 13; API-SMS-11 added with HLD v1.2, D-227). One OpenAPI file per module and major version (STD-API-01, STD-API-08); the common components file is referenced by the five module files.

## 4. Method

- One working session per file, from a template plus prompt pair in `docs/00-prompt/05-contracts/` (as for the HLD documents, D-95), created and approved before the first contract.
- Order: common components, EIMS (called by the other modules), AMS with both events, LMS, SMS, SUP, then the cross-contract check.
- Each file is reviewed and approved by operation group, with questions in rounds of at most four; one decision per file in the decision log.
- Every operation carries its API id and function id (STD-API-01), its requirement ids, the roles and data scope, the error codes it can return and at least one request and response example (plan rule, so that the checks in section 5 can run).
- Paths, naming, payload formats and paging follow STD-API-03 to STD-API-07; operations only called by services stay under `/internal` and are not routed by the gateway to browsers (STD-API-04, D-124).

## 5. Checks

| Check | How | Pass |
| --- | --- | --- |
| Lint | OpenAPI linter with the project rule set | 0 errors |
| Schema validation | JSON schema validation of both events and of every example against its schema | 0 failures |
| Match with the HLD | Script matching each operation to its API id, path, method and function in Part02 (as for the API inventory) | 80 of 80, no extra operation |
| Error codes | Every error code returned by an operation exists in the Part02 error catalogue | 0 unknown |
| Compatibility | Contract compatibility check against the previous version (STD-API-09) | Not applicable for v1; runs in the pipeline from the first change |

The scripts are kept with the other checks and run in the pipeline from build start.

## 6. Approval and exit

- Approver: Rajesh Verma (Enterprise Architect); the dev lead of each module reviews its file.
- Exit: eight files approved, all checks pass, status recorded in Part01 §3.1 row 10 and in the SMD dashboard.

## 7. Open points

| Id | Point | Owner | Due |
| --- | --- | --- | --- |
| OI-CT-01 | Confirm that the SUP file holds only the gateway-facing UM and AUTH operations, not the identity-provider hosted pages and endpoints | Enterprise Architect | Before sup-v1 |
| OI-CT-02 | Choose the linter and its rule set (following STD-API and STD-TEST) | Enterprise Architect | Before common-v1 |
