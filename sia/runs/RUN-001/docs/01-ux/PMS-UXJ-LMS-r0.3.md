---
smd:
  code: PMS-UXJ-LMS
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

# PMS – UX Journey Index (LMS)

| Field | Value |
| --- | --- |
| Version | 0.3 |
| Status | Draft |
| Owner | Rajesh Verma |
| Last updated | 2026-12-18 |

Every user journey for LMS, including journeys run by backend scheduled jobs, with the screens that make up each.

## Journeys

| Journey Id | Journey name | Module | Actor (role or system job) | Trigger | Screens (in order) | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| UJ-LMS-01 | View leave summary and request history | LMS | Employee | Employee opens their leave page | SCR-LMS-01 | Employee sees approved days by type, waiting requests with approver name, balance note, and filtered list of all leave requests |
| UJ-LMS-02 | Apply for leave | LMS | Employee | Employee needs time off | SCR-LMS-01 → SCR-LMS-02 | Leave request is submitted directly to the approver and an in-app notification is sent |
| UJ-LMS-03 | Cancel a waiting leave request | LMS | Employee | Employee no longer needs a waiting leave request | SCR-LMS-01 | Waiting leave request is cancelled, stays permanently in the list dimmed, and the manager is notified in-app |
| UJ-LMS-04 | Edit and resubmit a rejected leave request | LMS | Employee | Employee wants to fix and resubmit a rejected leave request | SCR-LMS-01 → SCR-LMS-02 | Updated request is resubmitted directly to the manager with original request date preserved and new submission date recorded |
| UJ-LMS-05 | Review and decide team leave requests | LMS | Manager | Manager opens the pending leave approvals page | SCR-LMS-03 | Selected requests are approved and locked, or a single request is rejected with remarks, and employees receive in-app notifications |
| UJ-LMS-06 | View leave decision history | LMS | Manager | Manager wants to review past leave decisions for their team | SCR-LMS-04 | Manager sees filtered history of decided requests including inactive team members marked as inactive |
| UJ-LMS-07 | Decide top-level employee leave requests | LMS | HR Admin | Top-level employee with no manager submits a leave request | SCR-LMS-03 | Request is approved and locked or rejected with remarks by Admin |
| UJ-LMS-08 | View leave summary and to-dos on dashboard | LMS | Employee | User opens the dashboard | SCR-LMS-05 | User sees monthly approved leave days, waiting requests with approver name, to-do items, and (for approvers) count of pending approvals |

## Screen catalogue

| Screen Id | Screen name | Module | Roles | Mockup file | UX summary file |
| --- | --- | --- | --- | --- | --- |
| SCR-LMS-01 | My Leave | LMS | Employee | (not yet produced) | PMS-UXS-LMS-r0.3.md |
| SCR-LMS-02 | Apply / Resubmit Leave | LMS | Employee | (not yet produced) | PMS-UXS-LMS-r0.3.md |
| SCR-LMS-03 | Team Leave Approvals | LMS | Manager, HR Admin | (not yet produced) | PMS-UXS-LMS-r0.3.md |
| SCR-LMS-04 | Leave Decision History | LMS | Manager | (not yet produced) | PMS-UXS-LMS-r0.3.md |
| SCR-LMS-05 | Leave Dashboard Widgets | LMS | Employee, Manager, HR Admin | (not yet produced) | PMS-UXS-LMS-r0.3.md |

## Navigation map

- UJ-LMS-01 View leave summary and request history: SCR-LMS-01
- UJ-LMS-02 Apply for leave: SCR-LMS-01 → SCR-LMS-02
- UJ-LMS-03 Cancel a waiting leave request: SCR-LMS-01
- UJ-LMS-04 Edit and resubmit a rejected leave request: SCR-LMS-01 → SCR-LMS-02
- UJ-LMS-05 Review and decide team leave requests: SCR-LMS-03
- UJ-LMS-06 View leave decision history: SCR-LMS-04
- UJ-LMS-07 Decide top-level employee leave requests: SCR-LMS-03
- UJ-LMS-08 View leave summary and to-dos on dashboard: SCR-LMS-05

## Traceability to confirmed requirements

| Id | Covers |
| --- | --- |
| UJ-LMS-01 | NT-0014, NT-0015, NT-0016, NT-0017, NT-0018, NT-0019, NT-0022, NT-0026, NT-0050, NT-0051, NT-0052 |
| UJ-LMS-02 | NT-0003, NT-0004, NT-0005, NT-0006, NT-0007, NT-0008, NT-0009, NT-0010, NT-0011, NT-0012, NT-0013, NT-0038, NT-0048, NT-0050, NT-0051, NT-0052 |
| UJ-LMS-03 | NT-0020, NT-0021, NT-0024, NT-0025, NT-0026, NT-0038 |
| UJ-LMS-04 | NT-0003, NT-0004, NT-0005, NT-0006, NT-0007, NT-0008, NT-0009, NT-0010, NT-0012, NT-0022, NT-0023, NT-0038, NT-0048 |
| UJ-LMS-05 | NT-0027, NT-0028, NT-0029, NT-0030, NT-0031, NT-0035, NT-0036, NT-0037, NT-0039, NT-0043, NT-0046, NT-0050, NT-0051, NT-0052 |
| UJ-LMS-06 | NT-0031, NT-0033, NT-0034, NT-0050, NT-0051, NT-0052 |
| UJ-LMS-07 | NT-0032, NT-0039, NT-0042, NT-0044 |
| UJ-LMS-08 | NT-0040, NT-0041, NT-0042, NT-0050, NT-0051, NT-0052 |
| SCR-LMS-01 | NT-0014, NT-0015, NT-0016, NT-0017, NT-0018, NT-0019, NT-0020, NT-0021, NT-0022, NT-0024, NT-0025, NT-0026, NT-0038, NT-0050, NT-0051, NT-0052 |
| SCR-LMS-02 | NT-0003, NT-0004, NT-0005, NT-0006, NT-0007, NT-0008, NT-0009, NT-0010, NT-0011, NT-0012, NT-0013, NT-0023, NT-0038, NT-0048, NT-0050, NT-0051, NT-0052 |
| SCR-LMS-03 | NT-0027, NT-0028, NT-0029, NT-0030, NT-0031, NT-0032, NT-0035, NT-0036, NT-0037, NT-0039, NT-0043, NT-0046, NT-0050, NT-0051, NT-0052 |
| SCR-LMS-04 | NT-0031, NT-0033, NT-0034, NT-0050, NT-0051, NT-0052 |
| SCR-LMS-05 | NT-0040, NT-0041, NT-0042, NT-0050, NT-0051, NT-0052 |

## Sign-off

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Product owner | | | |
| Business stakeholder | | | |
