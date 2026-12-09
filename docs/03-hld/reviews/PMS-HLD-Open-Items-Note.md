# PMS – HLD Open Items: Decision Note

Document ID: PMS-HLD-OIN-v1.0
To: HR Manager (business owner, all modules); product owner
From: Rajesh Verma (Enterprise Architect)
Date: 9 December 2026
Status: **Decided 9 December 2026 – option A for all seven items (D-213)**; sign-off on 11 December 2026

## Purpose

The PMS high-level design (14 documents) is complete and has passed its consistency check (PMS-HLD-Consistency-Report, D-195). Nine questions came up during the design where the approved requirements are silent or leave a gap that users will notice. Each section below gives the question, why it matters, the options with their effect on users, and my recommendation (option A in every case). One further item is listed for confirmation only. Nothing is changed in the design until you decide; technical items stay with the architecture and development team and are listed in the consistency report.

## Summary

| # | Id | Question | Recommendation (A) | Decision needed by |
| --- | --- | --- | --- | --- |
| 1 | OI-P02M2-01, OI-P02M3-01, OI-P02M4-01, OI-P02M5-01 | Screen messages that the requirements and screen designs do not word | Approve the texts in section 1 | 10 Dec 2026 |
| 2 | OI-P02M1-02 | Can an inactive employee's record still be edited? | No – read only | 10 Dec 2026 |
| 3 | OI-P02M1-03 | Deactivating a manager while decisions are still waiting | Refuse until the manager has decided them | 10 Dec 2026 |
| 4 | OI-P02M2-02 | Reopening the attendance of an employee who has left | Not allowed – only "Keep as is" | 10 Dec 2026 |
| 5 | OI-P02M2-03 | How far back the dashboard counts missing attendance days | Current and previous month | 10 Dec 2026 |
| 6 | OI-P03M1-01 | Maximum length of an email address | 254 characters | 10 Dec 2026 |
| 7 | OI-P03-02 | Times shown on salary records | For confirmation only | 10 Dec 2026 |

## 1. Screen messages not yet worded

**Question.** In a few situations the system must show a message that the approved requirements and screen designs do not word. Until you approve texts, the system shows a general message, which tells the user less about what to do.

**Why it matters.** These are the texts employees and managers will read. Affects attendance entry and reopen (AMS0020, AMS0030, AMS0080), leave request (LMS0020), salary screens and the nightly check (SMS0010, SMS0030, SMS0050, SMS0070, SMS0100), and every screen for the general cases (ADM0050 and the gateway).

| Area | Situation | Proposed text |
| --- | --- | --- |
| Attendance | Date before the date of joining | "The date can't be before your date of joining (<date>)." |
| Attendance | Times not in 15-minute steps | "Use times in 15-minute steps, e.g. 09:00 or 09:15; the minimum is 15 minutes." |
| Attendance | Reopen when the salary record is no longer disputed | "This attendance can be reopened only while its salary record is disputed. Refresh to see the latest." |
| Leave | From date before the date of joining | "The from date can't be before your date of joining (<date>)." |
| Leave | Profile not yet approved | "Your profile must be approved before you can apply for leave." |
| Salary | Hourly rate cannot be shown at the moment | "Rate not available" |
| Salary | Dispute sent, manager's name cannot be shown | "Dispute sent to your manager." |
| Salary | Approving a day whose attendance was meanwhile reopened | "The attendance for this day is no longer approved. Refresh to see the latest." |
| Salary | Short mark after a reopen, until the page refreshes | "Reopen sent – updating" |
| Salary | Reason shown on a record cancelled by the nightly check | "Voided by the nightly check – attendance no longer approved." |
| All screens | System error where no reference could be produced | "Something went wrong. Please try again." |
| All screens | Too many requests in a short time | "Too many requests. Please wait a minute and try again." |
| All screens | Request too large to send | "This is too large to send. Shorten the longer text fields and try again." |

| Option | Effect on users |
| --- | --- |
| **A (recommended)** – Approve the texts above; they are added to the requirement documents | Clear, specific guidance in the same style as the approved messages |
| B – Show the general system message in all these cases | Users know something failed but not what to correct; more questions to managers and IT |
| C – HR Manager provides own texts | Same effect as A once written; the texts are needed before build starts |

## 2. Can an inactive employee's record still be edited?

**Question.** Once an employee is deactivated, may the Administrator still change their date of joining, role, manager or hourly rate? The design makes the record read only; the requirements do not say.

**Why it matters.** It protects the history of people who have left and their salary records. Affects the employee form (EIMS0040) and requirement FR-EIMS-012.

| Option | Effect on users |
| --- | --- |
| **A (recommended)** – Read only; one sentence added to the requirements | The leaver's record stays exactly as it was; a correction would need reactivation, which is not part of the POC |
| B – Administrator may still edit | Corrections remain possible, but past salary and approval history can drift from the employee record; design change to the employee form |

## 3. Deactivating a manager while decisions are still waiting

**Question.** A manager can be deactivated once none of their team members is active. But an inactive team member may still have attendance, leave or a salary dispute waiting for that manager's decision. After the deactivation nobody can decide those items. What should happen?

**Why it matters.** Waiting items would stay undecided, and pay for approved work could be held up. Affects deactivation (EIMS0050) and rules BR-CMN-06 and BR-CMN-14.

| Option | Effect on users |
| --- | --- |
| **A (recommended)** – Deactivation is refused while the manager still has waiting decisions; the message lists them | The manager decides them first, as with the existing rule for active team members; nothing is left without an approver |
| B – Deactivation allowed; waiting items move to the Administrator | No delay for HR; the Administrator decides for teams they do not manage |
| C – Deactivation allowed; items stay undecided | Simplest, but the items remain open for good |

## 4. Reopening the attendance of an employee who has left

**Question.** A manager may reopen an approved attendance day to settle a salary dispute. The day goes back to the employee for correction and the salary record for it is cancelled. If the employee has left, they can no longer sign in to correct and resubmit, so the day ends up unpaid. Should reopen be allowed for employees who have left?

**Why it matters.** It can remove pay that was already approved. Affects the reopen and "Keep as is" actions (AMS0080, SMS0060, SMS0070) and rules BR-CMN-06 and BR-CMN-15.

| Option | Effect on users |
| --- | --- |
| **A (recommended)** – For an employee who has left, only "Keep as is" is offered; reopen is refused with a message | The approved pay stays; the manager closes the dispute with an explanation |
| B – Reopen stays allowed (current design); the screen warns that the employee is inactive and the day will stay unpaid | The manager can still cancel pay that turns out to be wrong |

## 5. How far back the dashboard counts missing attendance days

**Question.** The requirement counts missing weekdays from the date of joining. The dashboard reminder counts only the current and the previous month; older gaps are still shown in the employee's own attendance calendar.

**Why it matters.** It decides what the reminder on the dashboard shows each morning and how quickly the dashboard loads. Affects the dashboard card (AMS0130) and requirement FR-CMN-004.

| Option | Effect on users |
| --- | --- |
| **A (recommended)** – Current and previous month on the dashboard; requirement FR-CMN-004 states this window | A short, actionable reminder; older gaps remain visible in My attendance |
| B – All gaps since the date of joining | A long-serving employee may see a large, stale count; more work for every dashboard load |

## 6. Maximum length of an email address

**Question.** The requirements ask for a valid, unique email address but give no maximum length. The design uses 254 characters, the generally accepted maximum for an email address.

**Why it matters.** The screen and the stored data need a limit. Affects the employee and profile forms (EIMS0020, EIMS0080) and VR-EIMS-02.

| Option | Effect on users |
| --- | --- |
| **A (recommended)** – Up to 254 characters, added to VR-EIMS-02 | Every valid email address fits; no design change |
| B – Up to 100 characters, as other long text fields | Very long addresses would be refused; screen and data limits change |

## 7. For confirmation: times shown on salary records

The from and to times shown on a salary record are copied from the approved attendance when the record is created. They therefore always match the attendance the pay was based on. If that attendance is later reopened and approved again, a new salary record shows the new times. No decision is needed unless you see a problem with this (settled in the design, OI-P03-02).

## Next steps

Please reply with A, B or C for items 1 to 6 and confirm item 7 by 10 December 2026. The decisions are then recorded in the decision log and added to the requirement documents. Where a choice changes the design – item 2 B, item 3 A or B, item 4 A, item 5 B or item 6 B – the HLD documents are updated before the Stage 3 sign-off on 11 December 2026. The remaining technical items (standards, build-start checks) are listed in the consistency report and do not need your decision.
