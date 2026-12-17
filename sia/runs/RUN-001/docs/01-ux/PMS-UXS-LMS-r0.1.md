---
smd:
  code: PMS-UXS-LMS
  type: Other
  stage: 1
  step: null
  module: LMS
  author: Rajesh Verma
  reviewers: [Product owner, Business stakeholder]
  version: 1.0
  status: Draft
  planned: null
  completed: null
  depends_on: []
  origin: sia
  run: RUN-001
---

# PMS – UX summaries (LMS)

One summary per screen. Version 0.1, draft, 2026-12-17.

# UX Summary – SCR-LMS-01 Review leave request

| Field | Value |
| --- | --- |
| Screen Id | SCR-LMS-01 |
| Module | LMS |
| Roles | Manager |
| User journeys | UJ-LMS-01 |
| Mockup | (not yet produced) |
| Version / status | 0.1 / Draft |
| Last updated | 2026-12-17 |

## 1. Purpose

Lets a manager view a pending leave request and either approve or reject it, including from a mobile phone.

## 2. Description

To be completed in review.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| Menu or link | (end of journey) | Step in UJ-LMS-01 |

## 4. Fields

| Field | Type / control | Required | Validation | Data source (entity.attribute) | Editable by |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Approve | Manager | Leave request is approved | Pending → Approved | The leave request has been approved. |
| Reject | Manager | Leave request is rejected | Pending → Rejected | The leave request has been rejected. |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| R1 | Only a Manager can approve or reject a leave request. |
| R2 | The screen must support use on a mobile phone. |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | To be completed in review |
| Loading | To be completed in review |
| Validation error | To be completed in review |
| System error | To be completed in review |
| Read-only (e.g. approved) | To be completed in review |

## 8. Accessibility

To be completed in review.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| Q1 | Which leave request details (such as employee name, leave type, start date, end date, and reason) should the manager see on this screen before approving or rejecting? (suggested: Show the employee's name, leave type, from/to dates, number of days, and the reason provided by the employee.) | Product owner | Open |
| Q2 | When rejecting a leave request, should the manager be asked to enter a comment or reason? (suggested: Yes, provide a text box for the manager to enter a reason when rejecting a leave request.) | Product owner | Open |
| Q4 | Should the system notify the employee once their leave request is approved or rejected? (suggested: Yes, send a notification (such as email or an in-app message) to the employee when the manager approves or rejects the request.) | Product owner | Open |

Requirements covered: NT-0001, NT-0002
