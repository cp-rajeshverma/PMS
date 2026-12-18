---
smd:
  code: PMS-BRD-M3-LMS
  type: BRD
  stage: 2
  step: null
  module: LMS
  author: Rajesh Verma
  reviewers: [Product owner, Business analyst, Module SME]
  version: 1.0
  status: Draft
  planned: null
  completed: null
  depends_on: []
  origin: sia
  run: RUN-001
---

<!-- sia-chunk A rev 0.1 -->
# Payroll Management System – BRD-M3: Leave Management System (LMS)

Document ID: PMS-BRD-M3-LMS-v1.0
Module: Leave Management System (LMS)
Project: Payroll Management System (PMS) – Pilot / Phase 1
Author: Rajesh Verma
Date: December 2026

> Template guidance
> - One document per functional module. Glossary, role catalogue, cross-module rules (BR-CMN), end-to-end process and system-wide NFRs are in the anchor PMS-BRD; reference them, do not repeat.
> - Supporting functions (users, login, notifications engine, audit, master data, documents) are in PMS-BRD-M-SUP.
> - HLD documents refer to this document's §4.2 (access), §6 (status lifecycle), §7–§8 (requirements and rules), §9 (data), §10 (notifications) and §13 (NFRs).

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 17-Dec-2026 | Rajesh Verma | First draft from UX v0.2 |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Product owner | Rajesh Verma | | |
| Business analyst | | | |
| Module business owner / SME | | | |

## 2. Introduction

### 2.1 Purpose

This module BRD defines the business requirements, access rules, user journeys, and status lifecycle for the Leave Management System (LMS) module of the Payroll Management System (PMS), covering the confirmed leave approval and rejection capabilities for managers.

### 2.2 Reference documents

| # | Document | Version | Use |
| --- | --- | --- | --- |
| 1 | PMS-BRD (anchor) | (not available) | Glossary, roles, end-to-end process, cross-module rules, system-wide NFRs |
| 2 | UX Journey Index and UX Summaries for LMS | v0.2 | Journeys, screens, fields, actions |
| 3 | Decision log | D-01 to D-nn | Approved decisions |

## 3. Module overview and scope

### 3.1 Overview

The Leave Management System (LMS) module enables managers to review pending employee leave requests and either approve or reject them, including from a mobile phone. It supports the overall goal of eliminating manual leave registers.

### 3.2 Scope

| In scope (POC) | Phase 2 / Future | Out of scope (reason) |
| --- | --- | --- |
| Manager approval of a leave request (NT-0001) | | |
| Manager rejection of a leave request (NT-0002) | | |

### 3.3 Hand-overs with other modules

| Direction (in / out) | Other module | What is handed over | When | Anchor rule / process ref |
| --- | --- | --- | --- | --- |
| | | | | |

## 4. Users and access

### 4.1 Users of this module

| Role id (anchor §4.2) | What they do in this module |
| --- | --- |
| PER-02 (Manager) | Reviews pending leave requests and approves or rejects them (including from a mobile phone) |

### 4.2 Role × screen access matrix

R = read, R/W = read and write, A = approve, — = no access.

| Screen id | Screen | PER-01 (Employee) | PER-02 (Manager) | PER-03 (HR Admin) | Data scope |
| --- | --- | --- | --- | --- | --- |
| SCR-LMS-01 | Review leave request | — | A | — | Team leave requests (to be confirmed in review) |

## 5. User journeys and screens

| Journey id | Journey | Actor | Screens | Requirement ids |
| --- | --- | --- | --- | --- |
| UJ-LMS-01 | Approve or reject a leave request | Manager (PER-02) | SCR-LMS-01 | NT-0001, NT-0002 |

## 6. Status lifecycle

### 6.1 Leave request lifecycle

Pending → Approved
Pending → Rejected

| Status code | Status | Business meaning | Set by |
| --- | --- | --- | --- |
| PENDING | Pending | Leave request is awaiting manager review | (To be confirmed – see OI-01) |
| APPROVED | Approved | Leave request has been approved by the manager | Manager (PER-02) |
| REJECTED | Rejected | Leave request has been rejected by the manager | Manager (PER-02) |

| From | To | Action | Actor | Condition / rule |
| --- | --- | --- | --- | --- |
| Pending | Approved | Approve | Manager (PER-02) | Only a Manager can approve a leave request (NT-0001, SCR-LMS-01 R1) |
| Pending | Rejected | Reject | Manager (PER-02) | Only a Manager can reject a leave request (NT-0002, SCR-LMS-01 R1) |
<!-- /sia-chunk A -->

<!-- sia-chunk B rev 0.2 -->
## 7. Functional requirements

### 7.1 SCR-LMS-01 – Review leave request

| Req id | Requirement | Priority | Phase | UX ref | Acceptance criteria (Given / When / Then) |
| --- | --- | --- | --- | --- | --- |
| FR-LMS-001 | A Manager (PER-02) can approve a pending leave request from SCR-LMS-01, including on a mobile phone (NT-0001). | Must | POC | SCR-LMS-01 | Given a Manager is viewing a pending leave request on SCR-LMS-01, When the Manager selects Approve, Then the leave request status changes from Pending to Approved and the message "The leave request has been approved." is shown. |
| FR-LMS-002 | A Manager (PER-02) can reject a pending leave request from SCR-LMS-01, including on a mobile phone (NT-0002). | Must | POC | SCR-LMS-01 | Given a Manager is viewing a pending leave request on SCR-LMS-01, When the Manager selects Reject, Then the leave request status changes from Pending to Rejected and the message "The leave request has been rejected." is shown. |

**User stories**

| Id | As a | I want to | So that |
| --- | --- | --- | --- |
| US-LMS-001 | Manager (PER-02) | approve a pending leave request on SCR-LMS-01 (including from my mobile phone) | the employee's leave is approved without manual leave registers (NT-0001). |
| US-LMS-002 | Manager (PER-02) | reject a pending leave request on SCR-LMS-01 (including from my mobile phone) | the employee's leave decision is recorded without manual leave registers (NT-0002). |
<!-- /sia-chunk B -->

<!-- sia-chunk C rev 0.3 -->
## 8. Business and validation rules

| Rule id | Rule | Type (business / validation) | Applies to (screen / function) | Source (decision / UX) |
| --- | --- | --- | --- | --- |
| BR-LMS-001 | Only a Manager (PER-02) can approve or reject a leave request (NT-0001, NT-0002). | business | SCR-LMS-01 | UX summary SCR-LMS-01 R1 |
| BR-LMS-002 | The review leave request screen must support use on a mobile phone (NT-0001, NT-0002). | business | SCR-LMS-01 | UX summary SCR-LMS-01 R2 |

Cross-module rules that also apply: (anchor BRD not available – to be referenced once available)

## 9. Data requirements

### 9.1 Leave request

| Attribute | Description | Type / format | Mandatory | Validation (VR id) | Set by | Sensitive (Y / N) |
| --- | --- | --- | --- | --- | --- | --- |
| status | Current approval state of the leave request (Pending, Approved, Rejected) (NT-0001, NT-0002) | Status code / enum | Y | Must follow lifecycle transitions in §6.1 (BR-LMS-001) | Manager (PER-02) on Approve/Reject | N |
<!-- /sia-chunk C -->

<!-- sia-chunk D rev 0.4 -->
## 10. Notifications and alerts

| Id | Event / trigger | Recipient(s) | Channel (in-app / email) | Timing | Message summary |
| --- | --- | --- | --- | --- | --- |
| | | | | | None confirmed for this module yet – see OI-03 regarding notifying employees when a leave request is approved or rejected |

## 11. Scheduled jobs and integrations

| Id | Name | Type (event / API / scheduled) | Trigger / schedule | Source → target | Business outcome |
| --- | --- | --- | --- | --- | --- |
| | | | | | None confirmed for this module yet |

## 12. Reporting and dashboard

| Id | Report / widget | Audience | Content | Filters |
| --- | --- | --- | --- | --- |
| | | | | None confirmed for this module yet |

## 13. Module non-functional requirements and volumetrics

System-wide NFRs (anchor §8) apply; list only module-specific additions.

| NFR id | Category | Requirement | Measure / target |
| --- | --- | --- | --- |
| NFR-LMS-01 | Usability / device support | The review leave request screen (SCR-LMS-01) must support use on a mobile phone (NT-0001, NT-0002). | |

| Volume type | Year 1 | Growth % per year | Peak |
| --- | --- | --- | --- |
| Registered users (VOL-01) | 100 | 15% | |
| Concurrent users (VOL-02) | 50 | 15% | |
| Customer base served (VOL-03) | | 15% | |
| Products / services count (VOL-04) | | 15% | |
| Transactions per day (VOL-05) | 1000 | 15% | |
| Transactions per week (VOL-06) | 10000 | 15% | |
| Transactions per month (VOL-07) | 30000 | 15% | |

## 14. Assumptions, constraints and dependencies

| Type | Id | Statement |
| --- | --- | --- |
| Dependency | DEP-LMS-01 | Leave request submission must exist before a manager can approve or reject a request on SCR-LMS-01 (NT-0001, NT-0002). |

## 15. Traceability matrix

| Journey id | Screen id | Req id | Rule ids | Test ref (later) |
| --- | --- | --- | --- | --- |
| UJ-LMS-01 | SCR-LMS-01 | FR-LMS-001 | BR-LMS-001, BR-LMS-002 | |
| UJ-LMS-01 | SCR-LMS-01 | FR-LMS-002 | BR-LMS-001, BR-LMS-002 | |

## 16. Open items

| Id | Question | Owner | Due | Status / decision |
| --- | --- | --- | --- | --- |
| OI-01 | Which leave request details (such as employee name, leave type, start date, end date, and reason) should the manager see on SCR-LMS-01 before approving or rejecting? | Product owner | | Open |
| OI-02 | When rejecting a leave request, should the manager be asked to enter a comment or reason? | Product owner | | Open |
| OI-03 | Should the system notify the employee once their leave request is approved or rejected? | Product owner | | Open |
| OI-04 | Should the LMS module hand over approved leave records to other modules (such as attendance or payroll)? | Product owner | | Open |
| OI-05 | What specific mobile device support targets apply for SCR-LMS-01 (NFR-LMS-01)? | Product owner | | Open |

## 17. Appendix

### 17.1 Future scope (not in this phase)

| Area | Requirement ref | Note |
| --- | --- | --- |
| Leave balance report | FEAT-05 | Listed as nice to have / Phase 2 in the Vision document |
<!-- /sia-chunk D -->
