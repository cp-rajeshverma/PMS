# PMS – BRD Set Stakeholder Review Record

Document ID: PMS-BRD-SR-v1.0
Scope: stakeholder review of the PMS BRD set (Stage 2 gate)
Project: Payroll Management System (PMS) – proof of concept (POC), Step 3 BRD
Author: Rajesh Verma (Enterprise Architect)
Date: 21 November 2026

## 1. Document control

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 21-Nov-2026 | Rajesh Verma | Stakeholder review held; verdict approved, no comments (D-106) |
| 1.1 | 0.1 | 13-Dec-2026 | Rajesh Verma | §7 added: re-review of the changes in BRD baselines v1.1 to v1.4 (D-217, D-222, D-223, D-224) – checklist prepared, review pending (D-224) |
| 1.1 | 1.0 | 13-Dec-2026 | Rajesh Verma | §7 re-review held; verdict approved by every role, no comments (D-106, D-224) |

## 2. Review set-up

For the POC, the reviewer names are sample names. Each role's review decision was confirmed by Rajesh Verma (product owner) on behalf of that role. Real names replace the sample names if the customer shares them.

| Role | Reviewer | Focus of the review |
| --- | --- | --- |
| Business analyst | Ananya Desai (sample reviewer, POC – confirmed by Rajesh Verma) | Completeness and testability: every journey and screen covered, acceptance criteria in Given / When / Then form, rules and data traceable |
| HR Manager (business owner, all modules) | Sunil Bhatt (sample reviewer, POC – confirmed by Rajesh Verma) | Employee, attendance and leave rules; approval flow; confirmation of the business decisions of D-104 |
| Finance Manager (business owner, all modules) | Meenakshi Pillai (sample reviewer, POC – confirmed by Rajesh Verma) | Wage calculation, salary statuses, dispute and reconciliation rules, earnings figures |
| Security / IT owner | Arvind Kulkarni (sample reviewer, POC – confirmed by Rajesh Verma) | Supporting functions: user accounts, sign-in, passwords, session, data scope, audit and activity log, sensitive data |

## 3. Documents reviewed

| Document | Version reviewed |
| --- | --- |
| PMS-BRD (anchor) | v1.0 rev 0.16 |
| PMS-BRD-M1-EIMS, M2-AMS, M3-LMS, M4-SMS, M5-SUP | v1.0 rev 0.4 |
| Supporting: BRD set consistency report (PMS-BRD-CR), open-items decision note (PMS-BRD-OIN), UX set v1.1 | As approved (D-103 to D-105) |

## 4. Entry criteria

| Criterion | Status |
| --- | --- |
| All six BRD documents drafted and reviewed section by section | Met (D-62 to D-102) |
| Consistency check of the set completed | Met (D-103) |
| Business open items decided | Met (D-104) |
| UX aligned with the BRD (UX v1.1) | Met (D-105) |

## 5. Results

| Role | Decision | Comments |
| --- | --- | --- |
| Business analyst | Approved | None |
| HR Manager | Approved; the six business decisions of D-104 (OI-02, OI-03, OI-04, OI-12, OI-EIMS-01, OI-EIMS-02) are confirmed | None |
| Finance Manager | Approved | None |
| Security / IT owner | Approved | None |

Findings raised: none. Open items remaining in the BRD set: none (OI-01 to OI-12 and OI-EIMS-01, OI-EIMS-02 closed; OI-SUP-01 closed).

## 6. Outcome

The BRD set is accepted by the stakeholder review and was signed off by the product owner on 21 November 2026 as the approved baseline v1.0 (D-107); the Stage 2 gate is passed.

## 7. Re-review of the changes in baselines v1.1 to v1.4 (D-224)

Status: **held on 13-Dec-2026, approved by every role, no comments** – the review was held as in §2 (each role's decision confirmed by Rajesh Verma, product owner, on behalf of the role, D-106). Scope: only what changed after the approved baseline v1.0 (D-107). Source of each item: the decision log and the §1.1 revision history of each BRD document.

### 7.1 Checklist

| # | Change (BRD set v1.1 to v1.4) | Decisions | Documents | Business analyst | HR Manager | Finance Manager | Security / IT owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | A manager is not deactivated, and a manager's role is not changed to Employee, while decisions of inactive direct reports wait (attendance, leave, profile changes, salary records); answered by FR-AMS-034, FR-LMS-029, FR-SMS-047 (INT-11, BR-CMN-14, BR-EIMS-06, FR-EIMS-016, FR-EIMS-018) | D-213, D-223, D-224 | Anchor, EIMS, AMS, LMS, SMS | ✔ | ✔ | ✔ | – |
| 2 | Deactivation and role change by item status (BR-CMN-20, anchor §6.1); reopen only for an active owner, otherwise Keep as is (BR-CMN-15, BR-LMS-10, BR-SMS-15) | D-213, D-223 | Anchor, AMS, LMS, SMS | ✔ | ✔ | ✔ | – |
| 3 | Admin exception for a salary record left without an active approver, with a justification (BR-SMS-14, VR-SMS-05, FR-SMS-028); arises only for a record that starts waiting after the manager change | D-214, D-223, D-224(a) | Anchor, SMS, SUP | ✔ | – | ✔ | ✔ |
| 4 | Waiting attendance and leave move to the new manager on a manager change (FR-AMS-035, FR-LMS-030, FR-EIMS-017) | D-104, D-224 | AMS, LMS | ✔ | ✔ | – | – |
| 5 | Joining-date change refused while attendance or leave before the new date exists (INT-09, FR-AMS-033, BR-LMS-11, FR-LMS-029); age check without a date of birth | D-223 | EIMS, AMS, LMS | ✔ | ✔ | – | – |
| 6 | Salary: regenerated record uses the rate in force when generated (FR-EIMS-013); an Accepted record is final and never voided, mismatch only logged (FR-SMS-043, FR-SMS-044, JOB-CMN-01); home-dashboard notice of a voided record (NOT-SMS-06) | D-223 | Anchor, EIMS, SMS | ✔ | – | ✔ | – |
| 7 | Reconciliation job failure handling (logged, shown on the Admin tile, next run catches up, restart after two failed runs) and JOB-SUP-01 activity-log purge in the anchor job catalogue | D-223, D-224 | Anchor, SMS, SUP | ✔ | – | ✔ | ✔ |
| 8 | Sign-in: one generic message for an unknown Employee Id, a wrong password and a locked account; failed-count resets; Disabled account (BR-AUTH-05: attempts not counted, disabling clears the lock); a role change ends open sessions (FR-EIMS-019, FR-AUTH-025); Admin account scope (BR-UM-02) | D-223, D-224(b) | EIMS, SUP | ✔ | – | – | ✔ |
| 9 | Data scope and access: Administrator exception in §4.2 and §4.3 access tables, approvals inbox and notifications; data scope per role (FR-UM-013) | D-214, D-217, D-222 | Anchor, SMS, SUP | ✔ | ✔ | ✔ | ✔ |
| 10 | Retention: records kept for the life of the system, statutory period open (OI-13, Finance Manager); identity-provider security events 90 days; activity log 90 days | D-222, D-223 | All | ✔ | – | ✔ | ✔ |
| 11 | NFRs and volumes: NFR-02 availability Monday to Sunday; module NFR mapping tables (AMS, LMS, SMS); audit and activity-log volumes and month-end peaks (planning assumptions) | D-222, D-223, D-224 | All | ✔ | – | ✔ | ✔ |
| 12 | Edge-case tables with Given / When / Then examples in every module (§8.1; SUP §10.1) | D-223, D-224 | All modules | ✔ | ✔ | ✔ | ✔ |

### 7.2 Results

| Role | Decision | Comments |
| --- | --- | --- |
| Business analyst | Approved | None |
| HR Manager | Approved | None |
| Finance Manager | Approved | None |
| Security / IT owner | Approved | None |

Outcome: the changes in baselines v1.1 to v1.4 are accepted by the stakeholder review (D-224(c)); the BRD set v1.4 goes to the product owner for baseline approval. Named stakeholder sign-off before live use is tracked as OI-14 (anchor §12).
