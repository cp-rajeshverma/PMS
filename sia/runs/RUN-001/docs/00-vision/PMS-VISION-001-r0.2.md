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
| 1.0 | 0.2 | 17-Dec-2026 | Rajesh Verma | Draft from vision canvas |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Sponsor | To be confirmed | | |
| Product owner | Rajesh Verma | | |
| Enterprise architect | To be confirmed | | |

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
| OBJ-01 | Reduce the time required to process monthly payroll | Number of days
