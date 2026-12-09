# PMS – Standard: Security

Document ID: PMS-STD-05-SEC-v1.0
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | First draft: 30 rules; token key rotation, gateway rate limits and finding fix times set (the values Part01 §9.5 and §9.8 left to this standard) |
| 1.0 | 1.0 | 09-Dec-2026 | Rajesh Verma | Approved baseline v1.0 at the Stage 3 sign-off (D-216); later changes only through change requests |

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Architect | Rajesh Verma (Enterprise Architect) | 09-Dec-2026 | Reviewed and approved (D-202); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |
| Product owner | Rajesh Verma | 09-Dec-2026 | Reviewed and approved (D-202); approved with the HLD set at the Stage 3 sign-off on 9 Dec 2026 (D-216) |

## 2. Purpose and scope

This standard sets the security rules for PMS: identity and sessions, tokens, authorisation and data scope, API protection, transport and storage, secrets, safe coding and delivery, vulnerability handling, threat review and security logging. It serves OBJ-06 (D-61) and is followed by the architect, dev leads, developers, testers and IT operations. Data privacy rules for stored data are in PMS-STD-04-Database-and-Data (§3.6).

**Inputs.** PMS-HLD-Part01 §9 (authentication and authorisation), §16 (security and the OWASP mapping), §10.2 and §10.8, PMS-HLD-Part01a group SEC, ADR-003 and ADR-004, decisions D-26, D-28, D-58, D-97, D-109, D-110, D-111, D-112, D-130, and the trust boundaries TB-1 to TB-5 of PMS-HLD-Part02-M1-EIMS §2. Rules never contradict an approved decision.

**Technology neutrality.** Rules state what must hold, not which product provides it, unless Part01 names the product by role (D-12).

## 3. Rules

**must** = mandatory; **should** = expected, a deviation needs a reason in the review record; **may** = allowed. Check values: **Review**, **Pipeline**, **Test**, **Runtime**.

### 3.1 Identity, sessions and tokens

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-SEC-01 | Accounts, passwords, sessions and security events must be held by the identity provider only; PMS must never store or show a password in readable form. | AP-SEC-05; ADR-003 | Review, Test | all |
| STD-SEC-02 | The password policy must lock an account for 15 minutes after 5 consecutive failures; an Admin reset must clear the lock; an unknown Employee Id must get the generic message and never be locked. | AP-SEC-09; Part01 §9.6; D-26, D-97 | Test | backend |
| STD-SEC-03 | Sessions must end after 30 minutes idle and 10 hours absolute, enforced by the identity provider and the gateway with the same setting. | AP-SEC-09; D-26 | Test, Runtime | backend, operations |
| STD-SEC-04 | The browser must hold no token; it must hold only the gateway session cookie (HttpOnly, Secure, SameSite=Lax) and send the CSRF token on every POST and PUT. | Part01 §9.5; ADR-004 | Test | frontend, backend |
| STD-SEC-05 | Access tokens must be signed (RS256) with a 5-minute lifetime; the identity provider must rotate its signing keys at least every 90 days and keep the previous key valid until the tokens signed with it have expired. | Part01 §9.5; AP-SEC-06 | Runtime, Review | operations |
| STD-SEC-06 | A deactivation, password reset or role change must end all of the user's sessions at the identity provider and send the back-channel logout to the gateway. | Part01 §9.5; XF-09 | Test | backend |
| STD-SEC-07 | Multi-factor authentication is not used in the POC; it may be enabled by configuration later, starting with the PMS Administrator, without a change of code. | AP-SEC-08; D-109 | Review | operations |

### 3.2 Authorisation and data scope

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-SEC-08 | Every request must carry a token validated for signature, issuer, own audience, expiry and not-before (clock skew at most 30 s) at the gateway and again in every service. | AP-SEC-06; Part01 §9.8 | Test | backend |
| STD-SEC-09 | A service must accept only tokens with its own audience; a service token must carry only the audiences and roles its calls need. | Part01 §9.5, §9.9; AP-SEC-02 | Test | backend |
| STD-SEC-10 | Routes must be denied by default and opened by role at the gateway; each API operation must check the role from the token in the service; a request must never trust the screen check. | AP-SEC-04, AP-SEC-07; Part01 §9.7 | Test | backend, frontend |
| STD-SEC-11 | Data scope (own, reportees, all) must be applied in the query so out-of-scope data is never read; reportees must be resolved from the current Manager Id in EIMS. | Part01 §9.7; D-58; INT-04 | Test | backend |
| STD-SEC-12 | A refused request must return the same neutral response whether or not the record exists and must be written to the activity log with user, reason and flow reference. | Part01 §9.7; FR-UM-015 | Test | backend |
| STD-SEC-13 | A user must never approve their own request. | BR-CMN-08 | Test | backend |
| STD-SEC-14 | A call made on behalf of a user must relay the user's token; a call made as the system must use the service's own client-credentials token. | Part01 §9.9; AP-INT-04 | Review, Test | backend |

### 3.3 API protection, transport and storage

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-SEC-15 | The gateway must limit requests to 120 per minute per user and route; the edge must limit the sign-in path to 10 per minute per client address, in addition to the lockout. | AP-SEC-14; Part01 §9.8 | Test, Runtime | operations |
| STD-SEC-16 | The static web, `/api` and `/auth` must be served from one host name; cross-origin requests must be refused. | AP-SEC-14; Part01 §9.8 | Test | operations |
| STD-SEC-17 | The edge must send HSTS, a Content-Security-Policy of self only, `X-Content-Type-Options: nosniff`, `frame-ancestors none` and `Referrer-Policy: same-origin`, and API responses must not be cached. | AP-SEC-14; Part01 §9.8 | Test | operations, frontend |
| STD-SEC-18 | Only static assets, the identity provider's sign-in pages and OIDC endpoints may be public; health and metrics endpoints and the identity-provider console must be reachable inside the cluster only. | Part01 §9.8, §16.1 | Test, Runtime | operations |
| STD-SEC-19 | Browser traffic must use TLS 1.2 or higher (1.3 preferred) at the edge; on AWS the database connection must use TLS. Network policies must deny all flows except those of Part01 §6.3. | AP-SEC-11, AP-SEC-03; Part01 §16.1 | Runtime, Review | operations |
| STD-SEC-20 | Database files, backups and volumes must be encrypted (operating-system encryption locally, managed encryption on AWS). | AP-SEC-12; D-114 | Runtime, Review | operations |

### 3.4 Secrets, safe coding and delivery

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-SEC-21 | Secrets must be kept as platform secrets created by the pipeline from protected environment secrets, one set per environment and service, readable only by the service that uses them, and rotated with each release; on AWS they must come from the cloud secret store. | AP-SEC-10; Part01 §9.10 | Pipeline, Review | all |
| STD-SEC-22 | No secret may be in code, container images, deployment values files, logs or tests. | Part01 §9.10; STD-COD-14 | Pipeline | all |
| STD-SEC-23 | Every service must use parameterised queries only and validate input against the contract and BRD rules; output encoding must be left to the UI library. | AP-SEC-13; Part01 §16.2 A03 | Review, Test | backend, frontend |
| STD-SEC-24 | Containers must run as non-root with a read-only file system, from signed, immutable image tags. | Part01 §16.1 | Pipeline, Review | operations |
| STD-SEC-25 | The pipeline must run dependency, code, image and secret scans and must fail on any high or critical finding. | AP-SEC-17, AP-SEC-18; Part01 §16.1 | Pipeline | all |
| STD-SEC-26 | A new finding in a deployed image or dependency must be fixed within 7 days when critical and within 30 days when high, by an out-of-cycle release or the monthly patch; medium findings must be fixed at the next monthly patch. A finding that is not fixed in time needs an accepted-risk ADR. | AP-SEC-17; D-112 | Runtime, Review | all |
| STD-SEC-27 | Production and the AWS simulation must have no developer database access and no debug logging; deployment must only go through the pipeline. | Part01 §16.1 | Runtime, Review | operations |

### 3.5 Threat review and security logging

| Id | Rule | Reason (source) | Check | Applies to |
| --- | --- | --- | --- | --- |
| STD-SEC-28 | Every function design must carry a threat review by STRIDE at the trust boundaries (TB-1 to TB-5) the function crosses; a new boundary or a changed one needs an ADR (STD-ARCH-03 b). | AP-SEC-16; D-130 | Review | design |
| STD-SEC-29 | Identity-provider security events, refused requests and Admin account actions must be written to the security log (retained 90 days in Production); audit entries must not be changeable or deletable. | AP-SEC-19; Part01 §10.2, §10.8; FR-AUTH-030 | Runtime, Test | backend, operations |
| STD-SEC-30 | Each OWASP Top 10 category must stay mapped to a control in Part01 §16.2; a change that removes a control must update the mapping in the same pull request. | AP-SEC-15; Part01 §16.2 | Review | all |

## 4. Open items closed by this standard

| Open item | Question (short) | Resolution | Rule id | Decision |
| --- | --- | --- | --- | --- |
| (Part01 §9.5) | Token signing key rotation interval | At least every 90 days | STD-SEC-05 | D-202 |
| (Part01 §9.8) | Gateway rate limits | 120 per minute per user and route; 10 per minute per address on sign-in | STD-SEC-15 | D-202 |
| OI-P01a-08 | Threat-modelling method | Closed by D-130; method kept as a rule | STD-SEC-28 | D-130 |

OI-P01a-09 (software bill of materials) is resolved in PMS-STD-10-DevOps-CICD-and-Deployment and OI-P01a-10 (dynamic scanning) in PMS-STD-09-Testing-and-Quality.

## 5. Deviations and exceptions

A deviation from a **must** rule needs an architecture decision record (Part01a §6, AP-GOV-05, STD-ARCH-03 e) with the rule id, the reason, the scope, the compensating control and an end date. A deviation from a **should** rule is written in the review record of the change.

## 6. Related documents

| Document | Why it matters here |
| --- | --- |
| PMS-HLD-Part01 §9, §16 | The authentication, authorisation and security design |
| PMS-HLD-Part02-M1-EIMS §2 | Trust boundaries TB-1 to TB-5 and threat-review format |
| PMS-STD-04-Database-and-Data | Data classification, masking and test data |
| PMS-STD-09-Testing-and-Quality | Security tests and dynamic scanning |
| PMS-STD-10-DevOps-CICD-and-Deployment | Scans in the pipeline and the software bill of materials |

## 7. Open items

| Id | Open item | Related rule | Owner | Resolution / due |
| --- | --- | --- | --- | --- |
| OI-STD-SEC-01 | Choice of the scanners for dependencies, code, images and secrets | STD-SEC-25 | Dev lead | Build start |
