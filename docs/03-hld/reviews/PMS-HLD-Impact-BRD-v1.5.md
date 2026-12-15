# PMS – HLD impact of the BRD changes v1.1 to v1.5

Document ID: PMS-HLD-IMP-v1.0
From: Rajesh Verma (Enterprise Architect)
Date: 15 December 2026
Status: **Draft – input to the HLD v1.2 change request (D-226, step A)**

## 1. Purpose and method

The HLD set v1.1 (D-218) was aligned with the BRD set v1.1 (D-217). The BRD was then re-baselined four times – v1.2 (D-222), v1.3 (D-223), v1.4 (D-224) and v1.5 (D-225). Under the quality closure rule (D-226) the HLD is not re-read in full; this note lists only what the BRD changes mean for it.

Method: every requirement, rule, integration, job, notification, report and NFR row that is new or changed between BRD v1.1 and v1.5 was listed (77 ids: 21 new, 56 changed). Each was searched in the 14 HLD documents, and the matching HLD sections were read to decide whether the design already does what the BRD now says.

| Result | Items | Meaning |
| --- | --- | --- |
| A – change needed | 8 items | The HLD designs a different behaviour, or none; HLD v1.2 must change it |
| B – alignment | 7 items | The behaviour is designed; a message, a value, a rule statement or a mapping must be aligned |
| C – covered | rest of the 77 ids (§4) | The design already does what the BRD says; only the BRD id is added to the HLD traceability |
| D – no HLD impact | listed in §5 | Business procedure, wording, examples or references only |

## 2. A – changes needed in HLD v1.2

| # | BRD item (decision) | HLD v1.1 today | Change in HLD v1.2 | HLD documents |
| --- | --- | --- | --- | --- |
| A1 | Locked account gets the generic sign-in message; standing help text; the failed count resets on success, on lock expiry and on an Admin reset; attempts while locked are not counted (BR-AUTH-01, BR-AUTH-02, FR-AUTH-005, NFR-SUP-03; D-223 (b), (c)) | Locked account shown "Too many failed attempts. Your account is locked for 15 minutes." even with the correct password | Generic message for locked, wrong password and unknown Employee Id; help text on the sign-in page; count and lock rules as the BRD; identity-provider configuration noted | Part02-M5-SUP (AUTH0010, message table), Part01 §9 security table |
| A2 | Sign-in to a Disabled account: generic message, inactive-account message only after the correct password; attempts not counted, never locked; disabling clears any lock and the count (BR-AUTH-05; D-224 (b)) | Disabled account cannot sign in; message order, counting and lock clearing not designed | Add to AUTH0010 order of checks and to UM0040 (clear lock and count on disable) | Part02-M5-SUP |
| A3 | A manager's role cannot change to Employee while decisions of inactive direct reports still wait – same check as deactivation (BR-EIMS-06, BR-CMN-14, FR-EIMS-016, INT-11 with FR-AMS-034, FR-LMS-029, FR-SMS-047; D-223 (g)) | EIMS0040 refuses Manager → Employee only while active reports exist (EIMS-BUS-002); the INT-11 calls run only for deactivation | EIMS0040 makes the INT-11 calls (API-AMS-16, API-LMS-13, API-SMS-10) for Manager → Employee and refuses with EIMS-BUS-008 listing the waiting items; scenarios added | Part02-M1-EIMS, Part02 anchor (INT-11 flow) |
| A4 | Joining-date check counts only Submitted and Approved leave; Rejected leave no longer blocks (BR-LMS-11, BR-EIMS-05, FR-LMS-029, INT-09; D-225 (b)) | LMS0080 / API-LMS-10 report every status except Cancelled, Rejected included (D-162, D-167) | LMS0080 reports Submitted and Approved only; scenario and API description updated; supersedes D-162 on this point | Part02-M3-LMS, Part02-M1-EIMS (INT-09 note) |
| A5 | An Accepted salary record is final and never voided, also not by the reconciliation; the mismatch is only logged (BR-SMS-11, FR-SMS-043, FR-SMS-044; D-223 (i)) | SMS0100 voids every stale record whose attendance is no longer Approved | SMS0100 skips Accepted records and logs them as mismatches; scenario added; Part03-M4 sample data checked | Part02-M4-SMS, Part03-M4-SMS |
| A6 | Admin exception applies when the owner's manager is inactive **or no longer a Manager**, whatever the order of events (BR-SMS-14; D-223 (a), D-224 (a)) | EIMS0180 / API-EIMS-25 mark the exception only for an inactive manager | Exception flag also for an employee whose manager's role is now Employee; scenario EIMS0180-S07 | Part02-M1-EIMS, Part02-M4-SMS (SMS0050, SMS0060 notes) |
| A7 | A Manager Approved record of an inactive owner is final, counts in totals and shows "Owner inactive" (BR-SMS-15; D-225 (c)) | Inactive reports are marked "Inactive" in team views (D-176); the final state is not stated | State the rule in SMS0040 and SMS0050; the note text "Owner inactive" on the record row; no new status, no data-model change | Part02-M4-SMS |
| A8 | The employee's home dashboard shows a notice of a voided salary record until the employee opens it in My salary (NOT-SMS-06; D-223 (m)) | Not designed | Dashboard item in SMS0120 (RPT / to-do) with the "seen" rule; scenario added; data element for "seen" in Part03-M4 if needed | Part02-M4-SMS, Part03-M4-SMS |

## 3. B – alignments

| # | BRD item (decision) | HLD v1.1 today | Alignment in HLD v1.2 |
| --- | --- | --- | --- |
| B1 | Admin account action refused when the identity provider cannot be reached: "Account service unavailable – try again" (BR-AUTH-06; D-225 (g)) | Already all-or-nothing: rollback, EIMS-SYS-002 (EIMS0020, EIMS0040, UM0030, UM0040) | Message text of EIMS-SYS-002 for these actions; activity-log entry named |
| B2 | Submission refused when the attendance–leave check cannot run (FR-AMS-036, FR-LMS-031, INT-06; D-225 (f)) | Already refused, nothing saved (AMS-SYS-003, LMS-SYS-003) | Message texts as the BRD: "Leave data unavailable – your entry was not submitted. Try again later." and "Attendance data unavailable – your request was not submitted. Try again later." |
| B3 | Availability Monday to Sunday (NFR-02; D-223 (l)) | 99 % 08:00–20:00 IST Mon–Sat | Mon–Sun in Part01 NFR and SLO tables |
| B4 | Retention: business records and their audit entries for the life of the system; statutory period OI-13 (NFR-10; D-222 (c), D-223 (j)) | Activity and log retention 90 days stated; business-record retention not stated | Retention statement in Part01 and the Part03 anchor |
| B5 | Activity-log purge JOB-SUP-01, daily 02:00 IST (FR-ADM-116; D-223) | 90-day retention by the log store's retention policy | Map JOB-SUP-01 to the log-store retention (no separate job), or add the job; one line in Part02-M5-SUP §8 |
| B6 | Age rule when no date of birth is entered yet: checked when it is entered or the profile is submitted (VR-EIMS-01, BR-EIMS-05, FR-EIMS-015; D-223) | EIMS0040 checks VR-EIMS-01 against the date of birth on a joining-date change; the case without a date of birth is not stated | Rule statement and scenario in EIMS0040 |
| B7 | NFR-04 test: keyboard-only walk through every screen and an automated accessibility check with no serious issues (D-225) | Automated accessibility checks in end-to-end tests; manual review | Add the keyboard-only walk and the "no serious issues" criterion to the Part01 NFR test table |

## 4. C – covered (BRD id added to the HLD traceability only)

| BRD ids | Designed in |
| --- | --- |
| FR-AMS-033 (attendance before a new joining date, discarded entries excluded) | AMS0120, "any active entry" (D-154) |
| FR-AMS-034, FR-LMS-029 (inactive-reports part), FR-SMS-047, INT-11, BR-CMN-14 (deactivation) | EIMS0050 with AMS0120, LMS0080, SMS0110 (D-213) |
| FR-AMS-035, FR-LMS-030, FR-SMS-048, INT-04 | Approvers read from EIMS at request time; a manager change moves waiting items at once (XF-08, D-104, D-147) |
| FR-AUTH-025, FR-EIMS-019, FR-UM-011, FR-AUTH-022, BR-AUTH-04, INT-08 | Role change ends all sessions (EIMS0040, UM0050, XF-09) |
| FR-AMS-024, FR-AMS-025, FR-SMS-026, FR-SMS-046 (no reopen for an inactive owner) | AMS-BUS-005 (D-213) |
| BR-CMN-16, FR-CMN-002 (earnings) | SMS0010, SMS0040, SMS0120 – Manager Approved and Accepted only |
| BR-LMS-09, FR-LMS-022 (inactive reports not in "Also away") | LMS0040 – active reports only |
| BR-LMS-10, BR-EIMS-03 (items of a deactivated employee) | BR-CMN-06 handling; an inactive employee cannot sign in |
| BR-SMS-14 trigger, FR-SMS-028, FR-CMN-007, FR-CMN-010, FR-CMN-011, NOT-SMS-01, NOT-SMS-04, RPT-EIMS-04 (Admin exception) | EIMS0180, SMS0050, SMS0060 (D-218), apart from A6 |
| FR-EIMS-013 (rate in force at generation, also on regeneration) | SMS0080, Part03-M4 sample "regenerate at a new rate" |
| FR-EIMS-001 ("Show inactive") | EIMS0010 |
| FR-AMS-014, FR-LMS-014 (date before joining messages) | AMS-VAL-004, LMS-VAL-005 (D-213) – see §6 |
| FR-AUTH-030, FR-AUTH-024 (identity-provider events 90 days; UX reference) | Part01 logging table; SUP |
| FR-EIMS-016, FR-EIMS-018 (deactivation checks) | EIMS0050, apart from A3 |
| NFR-01 (month-end peak) | Part01 performance tests PT-05 and the spike test |
| NFR-08, NFR-EIMS-02, NFR-EIMS-03, BR-UM-02 | Pipelines per service; one-time password panel; directory under NFR-01; Admin password outside PMS (A-SUP-02) |
| BR-CMN-20, BR-SMS-05, BR-AUTH-06 (all-or-nothing as such), JOB-CMN-01, INT-06, INT-07, INT-09 (as such) | Existing designs; detail differences are listed in §2 and §3 |

## 5. D – no HLD impact

BR-CMN-06 (deactivate after attendance is submitted – an Admin procedure, D-222 (a), D-225 (d)); DEP-05 and OI-14 (D-225 (i)); BR-SMS-05 worked examples; anchor alternative paths, glossary and id prefixes; traceability tables (NOT, RPT, US ids); reference, decision and UX version columns; FR-EIMS-022 rule-id correction (VR-EIMS-10).

## 6. Proposed scope of the HLD v1.2 change request

1. The eight changes A1 to A8 and the seven alignments B1 to B7.
2. The BRD ids of §4 added to the traceability of the HLD module documents; references to BRD v1.5 (D-225) and the decision log up to the HLD change decision.
3. Version 1.2 revision 0.1 for the HLD documents touched; the others get a reference-only revision, which under D-226 (3) needs no re-review.
4. Not in scope: UX changes (the UX follow-ups of D-223 and D-225 go to the Stage 4 UX specification, D-226); the 12 standards.

Noted difference, deferred under D-226 (2): BRD FR-LMS-014 (v1.5) words the date-before-joining message "Leave can't start before your date of joining (<date>)", while the approved HLD and UX use "The from date can't be before your date of joining (<date>)" (D-213). The HLD text stays; the BRD wording is aligned with the next BRD change (status Deferred-to-CR).

Closing check after approval of HLD v1.2: one gate-grade BRD→HLD Gap Score (GAP-BRD-HLD --gate), applying the closure rule D-226.
