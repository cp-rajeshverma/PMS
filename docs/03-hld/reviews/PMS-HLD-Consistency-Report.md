# PMS – HLD Set Consistency Report

Document ID: PMS-HLD-CR-v1.0
Scope: consistency check of the 14 PMS HLD documents before the Stage 3 gate
Project: Payroll Management System (PMS) – proof of concept (POC), Stage 3 Solution Design (Step 4 HLD)
Author: Rajesh Verma (Enterprise Architect)
Date: December 2026

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 09-Dec-2026 | Rajesh Verma | Consistency check of the HLD set; findings CC-01 to CC-29; editorial and content fixes applied; open-items inventory classified; OI-P03-01 closed (D-195) |

### 1.2 Review and approval

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Product owner | Rajesh Verma | 09-Dec-2026 | Findings reviewed in three groups; fixes approved, CC-08 approved as Deferred (D-195) |
| Business analyst | | | |
| Dev lead | | | |

## 2. Scope and method

### 2.1 Documents checked

| Document | Version checked | Version after fixes |
| --- | --- | --- |
| PMS-HLD-Part01-Architecture-and-Design | v1.0 rev 0.9 | v1.0 rev 0.10 |
| PMS-HLD-Part01a-Principles-Patterns-Decisions | v1.0 rev 0.8 | v1.0 rev 0.9 |
| PMS-HLD-Part02-Functional (anchor) | v1.0 rev 0.10 | v1.0 rev 0.11 |
| PMS-HLD-Part02-M1-EIMS-Functional | v1.0 rev 0.11 | v1.0 rev 0.12 |
| PMS-HLD-Part02-M2-AMS-Functional | v1.0 rev 0.11 | v1.0 rev 0.12 |
| PMS-HLD-Part02-M3-LMS-Functional | v1.0 rev 0.8 | v1.0 rev 0.9 |
| PMS-HLD-Part02-M4-SMS-Functional | v1.0 rev 0.10 | v1.0 rev 0.11 |
| PMS-HLD-Part02-M5-SUP-Functional | v1.0 rev 0.6 | v1.0 rev 0.7 |
| PMS-HLD-Part03-Datamodel (anchor) | v1.0 rev 0.10 | v1.0 rev 0.11 |
| PMS-HLD-Part03-M1-EIMS-Datamodel | v1.0 rev 0.5 | v1.0 rev 0.6 |
| PMS-HLD-Part03-M2-AMS-Datamodel | v1.0 rev 0.5 | v1.0 rev 0.6 |
| PMS-HLD-Part03-M3-LMS-Datamodel | v1.0 rev 0.3 | v1.0 rev 0.4 |
| PMS-HLD-Part03-M4-SMS-Datamodel | v1.0 rev 0.6 | v1.0 rev 0.7 |
| PMS-HLD-Part03-M5-SUP-Datamodel | v1.0 rev 0.3 | v1.0 rev 0.4 |

Checked against: the approved BRD set v1.0 (D-107), the UX Journey Index v1.1 (30 journeys, 17 screens, D-105), the decision log D-108 to D-194 and the ADR register ADR-001 to ADR-006. The 12 standards in docs/04-standards are a separate task; the folder is empty at this check.

### 2.2 Checks performed

| # | Check | Result |
| --- | --- | --- |
| a | Ids and counts: function, API, event, integration, flow, ADR, catalogue, trust-boundary and error-code ids unique and per the anchor rules; counts of the Part02 anchor §2 and §4 and the Part03 anchor §3 match the module documents | 77 functions (Shell 4, EIMS 20, AMS 13, LMS 9, SMS 12, SUP 19) match the module headings and sections; NM and DM stubs are Phase 2 and outside the index by design (D-57). 77 API ids, each with one method and endpoint (EIMS 28, AMS 15, LMS 12, SMS 9, UM 7, AUTH 6), all in the anchor §7.1. Error-code ranges of the anchor §6.3 match every module catalogue. All 330 catalogue ids cited exist; ADR-001 to 006 and XF-01 to 09 as defined; 14 entities in the entity index match the module documents. No duplicates |
| b | Cross-references: every cited id exists; no dangling or superseded reference | All cited ids exist; event names and versions (ams.attendance.approved and reopened, v1) agree between publisher and subscriber; stale references corrected (CC-02, CC-03, CC-14, CC-15, CC-18, CC-20, CC-21, CC-29) |
| c | Coverage: anchor §9 rows; every BRD requirement and every journey and screen covered | All 323 BRD ids (175 FR, 19 BR-CMN, module BR, VR, RPT, NFR, INT-01 to 10, JOB-CMN-01) and all 30 journeys and 17 screens are cited by at least one function, API or rule. Anchor §9 rows filled with the module sections and set to Designed (CC-17) |
| d | Decisions: every design rule traces to an approved decision; later amendments reflected everywhere | D-147 (no in-memory copies) now reflected in Part01, Part01a and PMS-HLD-Part02-M1-EIMS (CC-04, CC-08, CC-19); D-174 (API-EIMS-26 also for the caller's own rate) in PMS-HLD-Part02-M1-EIMS (CC-20); D-191 (OI-P02-01 closed) in the anchor flows (CC-14). No document contradicts an ADR |
| e | Terms and status lists: role names, status values, message and error codes, glossary terms; technology-neutral wording | Consistent. Glossary completed (CC-06); products named only where Part01 names them by role |
| f | Versions and references: revision rows, reference versions and open-item status current and the same wherever an item appears; D-130 boundary text | Reference versions and module status tables brought to the revisions after this check (CC-11, CC-12, CC-22 to CC-24, CC-27). Trust boundaries are defined in PMS-HLD-Part02-M1-EIMS §2 and widened for SUP in PMS-HLD-Part02-M5-SUP §2 (D-191); Part01 and the Part02 anchor define none; pointers added (CC-10) |
| g | Security and data: threat reviews name only TB-1 to TB-5; classification, retention, backup and audit volume agree | Every threat-review row names TB-1 to TB-5 (EIMS0030 is an internal step with its callers' boundaries). Classification, retention and backup agree. Audit volume now "about 40,000 a month (about 490,000 a year)" in Part01 §17, the Part03 anchor §7 and the SMS and SUP data models (CC-05, CC-26, CC-28) |
| h | Customer-facing rules: no software tool named as author, user or source; author line; abbreviations; text version for every diagram | Author line correct in all 14 documents; no software tool named. 90 diagrams; 13 tables below a diagram labelled as its text version (CC-07) |
| i | Open-items inventory | §6 |

### 2.3 Classification

| Class | Meaning | Handling |
| --- | --- | --- |
| Editorial | Wording, stale reference, revision, count, "(planned)" row | Fixed directly |
| Content | A design rule, an assessment or an interface changes | Proposed, fixed after product owner approval |
| Business question | Needs an answer from the HR Manager or the product owner | Recorded as an open item in the document concerned; prepared in PMS-HLD-Open-Items-Note |

## 3. Summary

| Document | Editorial | Content | Business question | Total |
| --- | --- | --- | --- | --- |
| PMS-HLD-Part01 | 7 | – | – | 7 |
| PMS-HLD-Part01a | 2 | 1 | – | 3 |
| PMS-HLD-Part02 (anchor) | 8 | – | – | 8 |
| PMS-HLD-Part02-M1-EIMS | 2 | – | – | 2 |
| PMS-HLD-Part02-M2-AMS | 1 | – | – | 1 |
| Part02 module documents (all five) | 2 | – | – | 2 |
| PMS-HLD-Part03 (anchor) | 4 | – | – | 4 |
| Part03 module documents (all five) | 1 | – | – | 1 |
| PMS-HLD-Part03-M4-SMS | 1 | – | – | 1 |
| **Total** | **28** | **1** | **0** | **29** |

All findings are fixed; every HLD document has one new revision row naming D-195. No diagram was changed. No new open item was raised; the business questions already recorded in the module documents are prepared in PMS-HLD-Open-Items-Note.

## 4. Findings

| Id | Document | Section | Item | Issue | Class | Fix / status |
| --- | --- | --- | --- | --- | --- | --- |
| CC-01 | PMS-HLD-Part01 | §3.1 | Checklist rows 7 to 10 | Part01a, Part02 and Part03 shown as "Not started" | Editorial | Part01a approved by section (D-117 to D-121); Part02 and Part03 "In review – all sections reviewed" with decision ranges; contracts written before build (D-16, D-18) – Fixed |
| CC-02 | PMS-HLD-Part01 | §8.2 row 11 | INT-10 caller | "AMS, shell" and "caller fixed in Part02" | Editorial | Caller AMS (AMS0050, AMS0080), Part02 anchor §3.2 (D-122) – Fixed |
| CC-03 | PMS-HLD-Part01 | §8.2 rows 6, 9 | INT-05, INT-08 | Row 9 said consistency "designed in Part02-SUP"; row 6 named only salary generation | Editorial | Row 9 states the settled rule (D-132 to D-134, D-187, D-189); row 6 adds the caller's own rate on My salary (D-174) – Fixed |
| CC-04 | PMS-HLD-Part01 | §6.1 row 7, §12 | Data architecture (OI-P03-01) | Short-lived in-memory copies allowed (superseded by D-147); entity lists older than the Part03 anchor | Editorial | No in-memory copies (D-147); entities per service from the Part03 anchor §3.2 – Fixed |
| CC-05 | PMS-HLD-Part01 | §17 | Volumetrics (OI-P03-01) | Outbox clean-up "decided in Part03"; reconciliation shown as a run log only; audit total without its breakdown | Editorial | Outbox and processed-event rows with the 90-day clean-up (D-128); applied-version and mismatch rows; audit about 40,000 a month with the breakdown in the Part03 anchor §7 (D-194) – Fixed; OI-P03-01 closed |
| CC-06 | PMS-HLD-Part01 | §20.2 | Glossary | HSTS, MFA, OWASP, problem details, STRIDE and WCAG used without explanation | Editorial | Six glossary rows – Fixed |
| CC-07 | PMS-HLD-Part01; Part02 anchor; Part03 anchor | §6.1 to §6.3; §5.1 to §5.9; §4 | Diagram text versions | 13 diagrams followed by an equivalent table not labelled as the text version | Editorial | Label "Text version of the diagram" added; diagrams unchanged – Fixed |
| CC-08 | PMS-HLD-Part01a | §4 AP-MS-34, AP-CP-06, AP-DATA-09, AP-PERF-03; §3; Part01 §4.1 | Caching rows | Realization described short-lived in-memory copies (superseded by D-147); three rows Partial with nothing realized | Content | AP-CP-06, AP-DATA-09, AP-PERF-03 Deferred (a copy or cache only after a load-test miss, as a new decision); AP-MS-34 text; totals 230 Applied, 32 Partial, 6 Deferred, 62 N/A in Part01a §3 and Part01 §4.1 – Fixed (approved) |
| CC-09 | PMS-HLD-Part01a | §2, §4 Ref | "Part02 (planned)", "Part03 module documents (planned)" | Documents now written | Editorial | Ref values name the written documents; reading rule keeps "(planned)" only for standards – Fixed |
| CC-10 | PMS-HLD-Part01a; PMS-HLD-Part02-M1-EIMS | §7 OI-P01a-08; §2 | Trust boundaries | TB-1 and TB-4 widened for SUP (D-191) not referenced where the boundaries are defined | Editorial | Pointer to PMS-HLD-Part02-M5-SUP §2 – Fixed |
| CC-11 | PMS-HLD-Part02 (anchor) | §2.1 rows 3 to 5 | Reference versions | Part01a rev 0.5; data-model documents "(planned)" | Editorial | Current revisions – Fixed |
| CC-12 | PMS-HLD-Part02 (anchor) | §2.2 | Module document versions | EIMS, AMS and SUP revisions out of date | Editorial | Current revisions – Fixed |
| CC-13 | PMS-HLD-Part02 (anchor) | §4 | SH0010 to SH0040 | Design status Draft although §5 and §6 are approved (D-123, D-124) | Editorial | Approved – Fixed |
| CC-14 | PMS-HLD-Part02 (anchor) | §5.1, §5.9 | XF-01, XF-09 failure handling | Order and recovery "designed in PMS-HLD-Part02-M5-SUP (OI-P02-01)"; closed (D-191) | Editorial | Settled rule stated (D-132 to D-134, D-187, D-189) – Fixed |
| CC-15 | PMS-HLD-Part02 (anchor) | §5 step tables | XF-01 to XF-07 | 21 rows "Module document (planned)" | Editorial | API ids and module sections – Fixed |
| CC-16 | PMS-HLD-Part02 (anchor) | §2, §7, §7.1 intros | Roll-up status | Roll-ups described as pending the module documents | Editorial | Complete roll-up of 77 APIs, 2 events, 2 jobs – Fixed |
| CC-17 | PMS-HLD-Part02 (anchor) | §9 | Requirement coverage | 170 rows Indexed with "(planned)" references, 16 Draft, INT-08 "open item" | Editorial | Module sections from §4; every row Designed; status rule updated – Fixed |
| CC-18 | PMS-HLD-Part02 (anchor) | §10.2 | OI-P01a-08, INT-10 caller | OI-P01a-08 "unchanged" (closed D-130); INT-10 "Part01 row 11 to be aligned" | Editorial | Closed and aligned – Fixed |
| CC-19 | PMS-HLD-Part02-M1-EIMS | §3.2.17 note 4; §5.3 (d) | In-memory copies; OI-P02-02 | Callers "may keep short-lived copies"; OI-P02-02 "stays open" | Editorial | No copies (D-147); OI-P02-02 settled (D-147) – Fixed |
| CC-20 | PMS-HLD-Part02-M1-EIMS; M4-SMS; anchor §7.1 | §3.2.19, §4.2; §2, SMS0010 note, §5.3 | API-EIMS-26 purpose | Purpose named salary generation only; SMS0010 also reads the caller's own rate (D-174) | Editorial | Purpose includes the caller's own rate on My salary; SMS notes aligned – Fixed |
| CC-21 | Part02 module documents | §2, reference rows, §3.1.3, design notes, related functions | Forward references | 30 references to written documents still "(planned)" | Editorial | Document names, sections and API ids (API-AMS-13, API-LMS-10) – Fixed |
| CC-22 | Part02 module documents | §2.1 | Reference versions | Revisions of Part01a, the Part02 anchor and the Part03 anchor out of date | Editorial | Current revisions – Fixed |
| CC-23 | PMS-HLD-Part03 (anchor) | §2, §2.1 rows 3 to 6 | Reference versions | Old revisions; functional documents and SUP data model "(planned)" | Editorial | Current revisions – Fixed |
| CC-24 | PMS-HLD-Part03 (anchor) | §3.1 | SMS data model version | rev 0.5 shown | Editorial | Current revision – Fixed |
| CC-25 | PMS-HLD-Part03 (anchor) | §3.2 | Entity index | AUDIT_ENTRY Draft with only the EIMS audit list; rows without decision references | Editorial | AUDIT_ENTRY Approved (D-126) with all audit-list sections; decision reference on every entity – Fixed |
| CC-26 | PMS-HLD-Part03 (anchor); M5-SUP | §6, §7; §2, §6 | Roll-up intros; audit figure | Intros "until module documents are written"; audit "about 41,000" against about 40,000 (D-194) | Editorial | Roll-up wording; about 40,000 a month (about 490,000 a year) – Fixed |
| CC-27 | Part03 module documents | §2 reference rows | Reference versions | Anchor and Part02 module revisions out of date | Editorial | Current revisions – Fixed |
| CC-28 | PMS-HLD-Part03-M4-SMS; anchor; M2 to M5 | §5 note; §9.1; open-item references | OI-P03M4-01 note; OI-P03-01 | Note promised a refresh already done (D-192); OI-P03-01 open after CC-04, CC-05 | Editorial | Note reworded; OI-P03-01 closed everywhere – Fixed |
| CC-29 | PMS-HLD-Part02-M2-AMS; M3-LMS | AMS0010 design, note, AMS0050, §4.2; §5.3 | INT-06 and INT-10 API ids | AMS text named only "API id in M3-LMS / M4-SMS"; D-167 left the alignment to this check | Editorial | API-LMS-09 and API-SMS-07 named – Fixed |

## 5. Items carried

Technical items that stay with the Enterprise Architect or the dev lead (no business answer needed):

| Item | Owner | Route |
| --- | --- | --- |
| OI-P01a-01, 02, 04, 05, 07, 09 to 17 (14 items) | Enterprise Architect | The standards in docs/04-standards (area named in each row of Part01a §7) |
| OI-P02M1-01 Restore procedure with the identity provider | Enterprise Architect | docs/04-standards/database-and-data, with PMS-HLD-Part02-M5-SUP |
| OI-P02M5-02 Identity-provider extension and back-channel logout through the admin interface | Dev lead | Build start |
| Part01 mind maps (D-146) | Enterprise Architect | Part01 revision before the Stage 3 gate |
| API and event contracts | Dev leads | Before implementation (D-16, D-18) |

## 6. Open-items inventory

All open items of the 14 documents, verified in each document:

| Id | Document | Status | Owner | Classification |
| --- | --- | --- | --- | --- |
| OI-P01-01 to 06 | Part01 §20.1 | Closed (D-114, D-115, D-117 to D-121) | – | Closed earlier |
| OI-P01a-03, 06, 08 | Part01a §7 | Closed (D-122, D-130) | – | Closed earlier |
| OI-P01a-01, 02, 04, 05, 07, 09 to 17 | Part01a §7 | Open | Enterprise Architect | Route to a standard |
| OI-P02-01, 02 | Part02 anchor §10.1 | Closed / settled (D-191, D-147) | – | Closed earlier |
| OI-P02M1-01 | PMS-HLD-Part02-M1-EIMS §5.2 | Open | Enterprise Architect | Route to a standard (database-and-data) |
| OI-P02M1-02 | PMS-HLD-Part02-M1-EIMS §5.2 | Open | Enterprise Architect – BRD confirmation | Business or product-owner question |
| OI-P02M1-03 | PMS-HLD-Part02-M1-EIMS §5.2 | Open | Product owner | Business or product-owner question |
| OI-P02M2-01, 02, 03 | PMS-HLD-Part02-M2-AMS §5.2 | Open | Product owner | Business or product-owner question |
| OI-P02M3-01 | PMS-HLD-Part02-M3-LMS §5.2 | Open | Product owner | Business or product-owner question |
| OI-P02M4-01 | PMS-HLD-Part02-M4-SMS §5.2 | Open | Product owner | Business or product-owner question |
| OI-P02M5-01 | PMS-HLD-Part02-M5-SUP §5.2 | Open (interim: generic system message) | Product owner | Business or product-owner question |
| OI-P02M5-02 | PMS-HLD-Part02-M5-SUP §5.2 | Open | Dev lead | Carry to build start |
| OI-P03-01 | Part03 anchor §9.1 | Closed (D-195) | – | Closed in this check (CC-04, CC-05, CC-28) |
| OI-P03-02 | Part03 anchor §9.1 | Settled (D-173, D-182) | – | Settled; visible effect confirmed with the business (open-items note) |
| OI-P03-03 | Part03 anchor §9.1 | Settled (D-147) | – | Closed earlier |
| OI-P03M1-01 | PMS-HLD-Part03-M1-EIMS §6 | Open | Enterprise Architect – BRD confirmation | Business or product-owner question |
| OI-P03M4-01 | PMS-HLD-Part03-M4-SMS §6.2 | Closed (D-192) | – | Closed earlier |

The Part03 M2 to M5 "items brought forward" rows only reference the items above. Business and product-owner questions are prepared in PMS-HLD-Open-Items-Note for the HR Manager and the product owner.

## 7. Open items raised

None. The check found no new question for the business or the product owner.
