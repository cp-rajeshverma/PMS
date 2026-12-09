# PMS – Standard: DevOps, CI/CD and Deployment

Document ID: PMS-STD-10-DEVOPS-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 24 rules; OI-P01a-09 (software bill of materials), OI-P01a-14 (rollout and rollback) and OI-P01a-15 (no feature toggles) resolved |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-207); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-207); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the rules for how PMS is built, versioned, released and run: repository and branches, the pipeline and its gates, images and infrastructure as code, environments, rollout and rollback, upgrades and patching. It serves OBJ-06 (D-61) and is followed by dev leads, developers, QA and IT operations.

**Inputs.** PMS-HLD-Part01 §7, §11 (stack, version policy), §15 (environment strategy and CI/CD), §16.1, PMS-HLD-Part01a group DEV and open items OI-P01a-09, OI-P01a-14 and OI-P01a-15, decisions D-11, D-18, D-109, D-110, D-112, D-115.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Repository and branches

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DEVOPS-01 | The code must live in the single repository with one independently built folder per service and per platform component. | AP-TF-01; D-18 | Review | all |
| STD-DEVOPS-02 | Work must be trunk-based: short-lived branches merged to `main` by a reviewed pull request; `main` must be protected (STD-COD-19, 20). | AP-DEV-02; D-112 | Review | all |
| STD-DEVOPS-03 | Unfinished work must not be merged to `main` or tagged for release; feature toggles must not be used in the POC. | AP-DEV-08; OI-P01a-15 | Review | all |

### 3.2 Pipeline and gates

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DEVOPS-04 | Each service and platform component must have its own path-filtered pipeline that builds, tests, scans and deploys it. | AP-DEV-01; D-18 | Pipeline | all |
| STD-DEVOPS-05 | The pipeline stages must run in this order: build, unit and component tests (coverage at least 80 %), contract tests, code, dependency, image and secret scans (no high or critical finding), image push, deploy to Dev on merge, deploy to QA on a release tag, end-to-end tests and load-test smoke run in QA, deploy to Production after the product owner's approval. | AP-DEV-06; Part01 §15; D-112 | Pipeline | all |
| STD-DEVOPS-06 | A failed stage must stop the pipeline; no one may push an image or deploy by hand around a gate. | AP-DEV-06; Part01 §16.1 | Pipeline, Review | all |
| STD-DEVOPS-07 | The pipeline must produce a software bill of materials in a standard format for every image and keep it with the release record. | AP-SEC-17; OI-P01a-09 | Pipeline | all |
| STD-DEVOPS-08 | Pipeline secrets must be protected environment secrets, never in the repository; the pipeline must scan for secrets on every change. | AP-DEV-11; STD-SEC-21, 22 | Pipeline | all |

### 3.3 Images, versions and infrastructure

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DEVOPS-09 | Each component must be one container image, built once with an immutable tag and promoted unchanged from Dev to QA to Production and to the AWS simulation; environment differences must be deployment values only. | AP-DEV-04, AP-DEV-05, AP-TF-05; Part01 §15 | Pipeline | all |
| STD-DEVOPS-10 | A release tag must carry the service version `MAJOR.MINOR.PATCH` of STD-API-12; the tag must drive the deployment to QA and Production. | AP-DEV-09; OI-P01a-11 | Pipeline | all |
| STD-DEVOPS-11 | All environments must be created from code: deployment charts for every component and infrastructure code for the AWS simulation; no manual change to an environment. | AP-DEV-03; Part01 §11.2; D-110 | Review, Runtime | operations |
| STD-DEVOPS-12 | Dev, QA, Production and the AWS simulation must use the same images, charts and database version; differences must be listed per environment. | AP-TF-10; D-115 | Review | operations |
| STD-DEVOPS-13 | Each environment must have its own identity-provider realm, database credentials and secrets. | Part01 §15 | Review, Runtime | operations |
| STD-DEVOPS-14 | Deployment into an environment must use a namespace-scoped account that can change that namespace only. | AP-SEC-02; Part01 §7.3 | Review, Runtime | operations |

### 3.4 Rollout and rollback (OI-P01a-14)

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DEVOPS-15 | A release must be rolled out as a rolling update, replacing replicas one at a time, each checked for readiness before the next is replaced. | AP-DEV-07; OI-P01a-14 | Pipeline, Runtime | operations |
| STD-DEVOPS-16 | A rollout whose new replica does not become ready must stop and keep the old replicas serving. | AP-DEV-07; STD-RES-12 | Pipeline, Runtime | operations |
| STD-DEVOPS-17 | A release must be rolled back by redeploying the previous immutable image tag; this is safe because migrations are backward compatible (STD-DB-19). A database restore is the last resort (STD-DB-20). | AP-DEV-07, AP-DEV-10; STD-DB-19, 20 | Review, Runtime | operations |
| STD-DEVOPS-18 | A backup must be taken and confirmed before every Production release (STD-DB-20); the pipeline must not deploy to Production without it. | AP-DEV-10; STD-DB-20 | Pipeline | operations |
| STD-DEVOPS-19 | After every Production deployment IT operations must run the smoke test and record the result in the release record. | Part01 §15 | Review | operations |

### 3.5 Upgrades and operations

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-DEVOPS-20 | Versions must be pinned at build start (exact patch in the build files and charts) and patched monthly; a patch must pass the pipeline before it is deployed. | Part01 §11; D-112 | Pipeline | all |
| STD-DEVOPS-21 | A minor upgrade of a framework, runtime or tool must go through the normal pipeline in the monthly patch; a major upgrade needs an ADR (STD-ARCH-03 a). | Part01 §11; D-112 | Review | all |
| STD-DEVOPS-22 | Operations jobs (seed, performance-test data, backup, clean-up) must run as separate jobs, not inside a service's request path. | AP-TF-12; Part01 §6.2 | Review | operations |
| STD-DEVOPS-23 | Prod and the AWS simulation must have no developer database access and no debug logging; Dev and QA may use debug logging. | Part01 §15; STD-SEC-27 | Review, Runtime | operations |
| STD-DEVOPS-24 | Every release must have a release record with the version, the image tags, the bill of materials, the test results (STD-TEST-23), the backup confirmation and the approvals. | AP-GOV-06; STD-TEST-23 | Review | all |

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| OI-P01a-09 | Software bill of materials | One per image, produced in the pipeline and kept with the release record | STD-DEVOPS-07 | D-207 |
| OI-P01a-14 | Rollout and rollback | Rolling update with readiness checks; rollback by redeploying the previous tag | STD-DEVOPS-15 to 17 | D-207 |
| OI-P01a-15 | Feature toggles | Not used; unfinished work stays out of `main` and of release tags | STD-DEVOPS-03 | D-207 |

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part01 §11, §15 | Stack, version policy, environments, CI/CD stages |
| PMS-STD-04-Database-and-Data | Migrations, backup before release, restore |
| PMS-STD-05-Security | Scans, secrets, fix times |
| PMS-STD-09-Testing-and-Quality | Tests at each stage, release test results |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-DEVOPS-01 | Choice of the CI/CD service, the registry, the chart format and the bill-of-materials format and tool (Part01 §11 names them by role) | STD-DEVOPS-04, 07, 09, 11 | Dev lead | Build start |
