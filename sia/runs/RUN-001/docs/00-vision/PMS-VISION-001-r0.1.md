---
smd:
  code: PMS-VISION-001
  type: Vision
  stage: 0
  step: null
  module: ALL
  author: Rajesh Verma
  reviewers: [Sponsor, Product owner, Enterprise architect]
  version: 1.0
  status: Draft
  planned: null
  completed: null
  depends_on: []
  origin: sia
  run: RUN-001
---

# Payroll Management System (PMS) – Vision & Objective

Document ID: PMS-VISION-v1.0
Stage: 0 – Initiation & Governance
Project: Payroll Management System (PMS) – Pilot / Phase 1
Author: Rajesh Verma
Date: December 2026

> Template guidance
> - One document per application. It is the first artifact of Stage 0 and the source for the BRD anchor (§3 business overview, §4 stakeholders and roles, §8.1 business volumetrics) and for the UX journey index (personas × key features).
> - Write in plain business language. A non-technical sponsor or entrepreneur must be able to read and approve every section.
> - Technical statements given by the user (preferred cloud, technology, integrations with named systems) are recorded only in §12.2 and are carried to the HLD by SIA; they are not discussed elsewhere in this document.
> - Sections marked "(if applicable)" may be written as "Not applicable – <reason>".
> - IDs defined here (OBJ, PER, FEAT, VOL, EXP) are referenced by later artifacts; never renumber them.
> - Customer-facing rule (PR-03) applies: the author is the accountable person; no mention of tools or agents.

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 17-Dec-2026 | Rajesh Verma | Draft from vision canvas |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Sponsor | | | |
| Product owner | | | |
| Enterprise architect | | | |

## 2. Introduction

### 2.1 Purpose

This document sets out why the Payroll Management System (PMS) is being built, who it serves, what it must achieve, and at what scale. It captures the business vision, user needs, key features, constraints, and expected growth volumes for an internal application that allows employees to manage their profile, attendance, leave, and salary slips, while enabling managers to approve leave and HR administrators to process monthly payroll accurately and quickly.

### 2.2 Reference documents

| # | Document | Version | Use |
| --- | --- | --- | --- |
| 1 | Project charter | v1.0 | Sponsor, budget, timeline |
| 2 | Decision log | D-01 to D-nn | Approved decisions |

## 3. Vision statement

For employees, managers, and HR administrators in our IT services company who need a reliable way to manage attendance, leave, and monthly payroll, the Payroll Management System (PMS) is an internal application that lets employees maintain their profile, record attendance, apply for leave, and receive salary slips while HR processes payroll in one day instead of four. Unlike our current manual Excel-based process that leads to salary errors every month-end, it eliminates manual leave registers and sends salary generation notifications by email.

## 4. Business domain and context

### 4.1 Business domain

| Item | Value |
| --- | --- |
| Industry / domain | Human resources and payroll for an IT services company |
| Sub-domain(s) | Employee profile, attendance tracking, leave management, salary slips and payroll processing |
| Organisation type | IT services company (internal tool; potential future go-to-market) |
| Geography | India – Noida and Pune offices |
| Regulatory context | Indian labour law for leave; salary tax deductions; employee data must stay private |

### 4.2 Current situation and problem

Today, HR keeps attendance in Excel spreadsheets and uses manual leave registers. Because the process is manual, salary errors happen every month-end, and processing payroll takes 4 days. This affects employees (who risk incorrect pay and lack self-service access), managers, and the HR team managing month-end payroll.

### 4.3 Why now

The company is growing from 300 to 500 employees this year across the Noida and Pune offices. Continuing with manual Excel tracking and registers at this larger scale is unsustainable and increases the risk of month-end salary errors.

## 5. Objectives

| Id | Objective | Measure of success | Target (value and date) | Priority (Must / Should / Could) |
| --- | --- | --- | --- | --- |
| OBJ-01 | Reduce the time required to process monthly payroll | Number of days taken to complete salary processing | 1 day instead of 4 days (by pilot / go-live) | Must |
| OBJ-02 | Eliminate manual leave tracking | Number of manual leave registers maintained | Zero manual leave registers | Must |
| OBJ-03 | Keep employees informed when salary is generated | Delivery of email notification upon salary generation | Salary generation notification sent via email | Must |
| OBJ-04 | Deliver an initial pilot within the required timeline and without purchasing new hardware | Pilot launch readiness and hardware spend | Pilot by March; no new hardware | Must |

## 6. Products and services (if applicable)

Not applicable – this is an internal tool for HR and payroll administration rather than a commercial product or service sold externally.

## 7. Product market (if applicable)

Not applicable – currently for internal use only; the organisation may consider taking it to market later.

## 8. Users of the application (personas)

### 8.1 Persona catalogue

| Id | Persona | Who they are | Main goals | Pain points today | Comfort with technology (low / medium / high) | How often they use it | Device(s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PER-01 | Employee | Staff across Noida and Pune offices (300 today, growing to 500 this year) | Create profile, mark attendance, apply for leave, receive salary slips | Manual processes; salary errors every month-end | Medium | Daily (attendance), weekly (leave), monthly (payslips) | Mostly mobile |
| PER-02 | Manager | People managers overseeing teams (30 today) | Approve employee leave requests, including from phone | Manual leave registers and delayed approvals | Medium (assumed) | Weekly / as leave requests arrive | Mobile / phone |
| PER-03 | HR Admin | Human resources and payroll administrators (3 today) | Manage attendance, run payroll in 1 day, ensure tax deductions and privacy compliance | Keeping attendance in Excel; month-end salary errors; 4-day payroll cycle | High | Daily / intensive at month-end | Laptop |

### 8.2 Persona × key feature map

✔ = uses the feature, A = approves, — = not involved.

| Feature id | Feature | PER-01 | PER-02 | PER-03 |
| --- | --- | --- | --- | --- |
| FEAT-01 | Employee profile creation | ✔ | — | ✔ |
| FEAT-02 | Attendance recording | ✔ | — | ✔ |
| FEAT-03 | Leave application | ✔ | — | — |
| FEAT-04 | Leave approval from phone | — | A | — |
| FEAT-05 | Leave balance report | ✔ | ✔ | ✔ |
| FEAT-06 | Payroll processing and salary slips | ✔ | — | ✔ |
| FEAT-07 | Salary generation email notification | ✔ | — | ✔ |

## 9. Key features

| Id | Feature | Described in plain words | For persona(s) | Objective(s) supported | Priority (Must / Should / Could) | Phase (POC / Phase 2 / Future) |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-01 | Employee profile creation | Employees create and maintain their own profile information | PER-01, PER-03 | OBJ-01 | Must | POC |
| FEAT-02 | Attendance recording | Employees record their daily attendance, replacing Excel tracking | PER-01, PER-03 | OBJ-01 | Must | POC |
| FEAT-03 | Leave application | Employees submit leave requests digitally | PER-01 | OBJ-02 | Must | POC |
| FEAT-04 | Leave approval from phone | Managers review and approve leave requests directly from their mobile phone | PER-02 | OBJ-02 | Must | POC |
| FEAT-05 | Leave balance report | View remaining leave balances without manual registers | PER-01, PER-02, PER-03 | OBJ-02 | Could | Phase 2 |
| FEAT-06 | Payroll processing and salary slips | HR runs monthly payroll (including salary tax deductions) and employees receive their salary slips | PER-01, PER-03 | OBJ-01 | Must | POC |
| FEAT-07 | Salary generation email notification | Automated email sent to notify employees when salary has been generated | PER-01, PER-03 | OBJ-03 | Must | POC |

## 10. Volumes and growth

> Volumes are given for Year 1 (go-live year). Unless the user states otherwise, growth is 15% per year (year-on-year). Projection formula: Year n = Year 1 × (1 + growth)^(n − 1).

### 10.1 Baseline volumes (Year 1)

| Id | Volume type | Persona / product (if applicable) | Year 1 – normal | Year 1 – peak | Peak period / reason | Source (user / assumed) |
| --- | --- | --- | --- | --- | --- | --- |
| VOL-01 | Registered users |  | 100 |  |  | user |
| VOL-02 | Concurrent users |  | 50 |  |  | user |
| VOL-03 | Customer base served |  |  |  |  | user |
| VOL-04 | Products / services count |  |  |  |  | user |
| VOL-05 | Transactions per day |  | 1000 |  |  | user |
| VOL-06 | Transactions per week |  | 10000 |  |  | user |
| VOL-07 | Transactions per month |  | 30000 |  |  | user |

### 10.2 Five-year projection

Growth rate used: 15% per year.

| Id | Volume type | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 | Year 5 peak |
| --- | --- | --- | --- | --- | --- | --- | --- |
| VOL-01 | Registered users | 100 | 115 | 132 | 152 | 175 |  |
| VOL-02 | Concurrent users | 50 | 57 | 66 | 76 | 87 |  |
| VOL-03 | Customer base served |  |  |  |  |  |  |
| VOL-04 | Products / services count |  |  |  |  |  |  |
| VOL-05 | Transactions per day | 1000 | 1150 | 1322 | 1521 | 1749 |  |
| VOL-06 | Transactions per week | 10000 | 11500 | 13225 | 15209 | 17490 |  |
| VOL-07 | Transactions per month | 30000 | 34500 | 39675 | 45626 | 52470 |  |

### 10.3 Volume notes

- The business is growing from 300 to 500 employees this year across Noida and Pune offices, with 30 managers and 3 HR admins currently reported.
- Stated peak activity is about 200 concurrent users between 9 and 10 am on the last working day of the month.
- Stated operational volumes are 300 attendance entries a day, 60 leave requests a week, and 300 payslips a month (all generated on the last day of the month).
- Note: There is a discrepancy between the computed baseline table in §10.1/§10.2 (e.g., 100 registered users, 50 concurrent users) and the user's canvas answers (300 employees/30 managers/3 HR admins, ~200 concurrent users at month-end). This is tracked in §16 Open items (OI-01).

## 11. Key expectations (summary)

The full register of user expectations, with their translation, is kept in the SIA requirement packs. This table lists the expectations that shape the product.

| Id | Expectation (user's own words) | Raised by (persona / stakeholder) | Classified as (non-tech / tech / mixed) | Carried to |
| --- | --- | --- | --- | --- |
| EXP-001 | "Salary processed in 1 day instead of 4; zero manual leave registers." | HR Admin / Sponsor | non-tech | BRD, UX |
| EXP-002 | "Salary generation notification via email" | HR Admin / Employee | mixed | BRD, HLD |
| EXP-003 | "Apply leave (must); approve leave from phone (must); leave balance report (nice to have)." | Employee / Manager | non-tech | BRD, UX |
| EXP-004 | "employee data must stay private" | Sponsor / HR Admin | non-tech | BRD, HLD |
| EXP-005 | "Pilot by March; no new hardware." | Sponsor | non-tech | Project plan, HLD |
| EXP-006 | "Must run on Azure; must use our company login." | Sponsor / IT | tech | HLD (§12.2) |

## 12. Constraints and givens

### 12.1 Business constraints

| Id | Type (budget / timeline / regulatory / organisational) | Statement |
| --- | --- | --- |
| CON-01 | Timeline | Pilot must be ready by March. |
| CON-02 | Budget | No new hardware may be purchased for this project. |
| CON-03 | Regulatory | Must comply with Indian labour law for leave, handle salary tax deductions, and keep employee data private. |
| CON-04 | Organisational | Internal use only for now; future go-to-market option may be considered later. |

### 12.2 Technical givens stated by the user (carried to HLD)

| Id | Statement (user's own words) | Area (cloud / technology / integration / security / other) | HLD reference (later) |
| --- | --- | --- | --- |
| TG-01 | "Must run on Azure" | cloud | |
| TG-02 | "must use our company login" | security | |

## 13. Scope boundaries

| In scope (POC) | Phase 2 / Future | Out of scope (reason) |
| --- | --- | --- |
| Employee profile creation (FEAT-01) | Leave balance report (FEAT-05 – nice to have) | Performance appraisal (deferred to future phase) |
| Attendance recording (FEAT-02) | External go-to-market commercialisation (potential future) | Travel claims (deferred to future phase) |
| Leave application (FEAT-03) | | New hardware procurement (explicitly excluded by constraint CON-02) |
| Leave approval from phone (FEAT-04) | | |
| Payroll processing and salary slips (FEAT-06) | | |
| Salary generation email notification (FEAT-07) | | |

## 14. Assumptions, risks and dependencies

| Type (assumption / risk / dependency) | Id | Statement | Impact | Owner |
| --- | --- | --- | --- | --- |
| Assumption | A-01 | Managers have medium comfort with technology and use mobile phones for leave approvals (assumed). | Medium – drives mobile-first UX simplicity for approvals. | Product owner |
| Risk | R-01 | Baseline figures in §10.1/§10.2 differ from canvas figures (300–500 employees, ~200 month-end peak users), which may cause under-sizing. | High – potential performance issues on month-end payroll day (9–10 am). | Enterprise architect |
| Dependency | D-01 | Company login availability for user access and pilot launch by March. | High – blocks pilot rollout if delayed. | Sponsor / IT |

## 15. Forward traceability

Filled as later artifacts are produced.

| Objective | Feature | Journey (UX) | Requirement ids (BRD) |
| --- | --- | --- | --- |
| OBJ-01 | FEAT-01 | | |
| OBJ-01 | FEAT-02 | | |
| OBJ-02 | FEAT-03 | | |
| OBJ-02 | FEAT-04 | | |
| OBJ-02 | FEAT-05 | | |
| OBJ-01 | FEAT-06 | | |
| OBJ-03 | FEAT-07 | | |

## 16. Open items

| Id | Question | Owner | Due | Status / decision |
| --- | --- | --- | --- | --- |
| OI-01 | Should §10.1 and §10.2 volumes be updated to match the canvas answers (300–500 employees, 30 managers, 3 HR admins, ~200 concurrent peak users on the last working day between 9 and 10 am, 300 daily attendance entries, 60 weekly leave requests, 300 monthly payslips)? | Rajesh Verma | | Open |
| OI-02 | Who are the named reviewers for §1.2 (Sponsor, Product owner, Enterprise architect)? | Rajesh Verma | | Open |
| OI-03 | Which specific year is the March pilot target (e.g., March 2027)? | Rajesh Verma | | Open |
