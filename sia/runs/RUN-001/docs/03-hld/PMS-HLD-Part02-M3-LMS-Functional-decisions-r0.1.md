---
type: HLD decision log
module: LMS
document: PMS-HLD-Part02-M3-LMS-Functional
applies_to: r0.13
date: 2026-12-19
author: Rajesh Verma (Enterprise Architect)
---

# LMS HLD Part02: closure of design open items OI-D01 to OI-D09

**Document:** PMS-HLD-Part02-M3-LMS-Functional, revision r0.13 (chunks F-A, F-B and F-C validated).
**Date:** 19-Dec-2026
**Author:** Rajesh Verma (Enterprise Architect)

The design open items OI-D01 to OI-D09 were reviewed and closed on 19-Dec-2026 with the decisions below, taken for the Product owner and the Enterprise architect as a proof-of-concept scope. OI-D10 to OI-D15 were closed earlier (section 3.2.1.6 of the document). The chapters of r0.13 are not edited: where a chapter says "remains open" for one of these items, this log is the later and binding decision. The next revision of the document carries the decisions into the text.

| Item | Decision (POC) | Effect on the design | Owner |
| --- | --- | --- | --- |
| OI-D01 Notification consumer | The five leave notices (NOT-LMS-01 to 05) are shown as an in-app list by the LMS front end. The LMS service stores them as rows and reads them through its own API. There is no separate notification service in the POC. | The `lms.leave-request.*` events stay as designed; their consumer is the LMS notice store. A notice table and read API are added at the next revision. | Enterprise architect |
| OI-D02 Id reconciliation | The LMS ids of this design (function, API, error codes) replace the earlier LMS rows in the Part02 anchor when the anchor is next revised. | Anchor change; no change to the LMS chapters. | Enterprise architect |
| OI-D03 Response-time target | The system-wide target of the BRD anchor (NFR-01) applies to the leave pages. LMS has no target of its own. | None. Includes the EIMS lookups (see OI-D13). | Product owner |
| OI-D04 Volumes | The design is sized for the BRD volume table: 50 concurrent users and 1,000 transactions per day. | None; the chapters already use these figures. | Product owner |
| OI-D05 Editing status | No Editing status is stored. A request stays REJECTED until the resubmit succeeds. | None; this is the design as written. | Business analyst |
| OI-D06 Mockups | Accepted for the POC: the prototype reference of each function stays empty until the UX mockups exist. | None. | Product owner |
| OI-D07 JOB-LMS-02 | The live EIMS lookup of the anchor flow (section 5.8, XF-08) satisfies JOB-LMS-02, with no EIMS to LMS event. LMS also provides AMS with a lookup of leave on a given date. | A read API for leave on a date is added at the next revision. | Enterprise architect |
| OI-D08 Stored or derived | Only the employee id, the approver id and the decision are stored. Names, date ranges and team overlap are derived when read, as decided in OI-D10. | None; this is the design as written. | DBA |
| OI-D09 BRD OI-01 to OI-03 | (1) Cancel uses a confirmation dialog with "Confirm Cancel" and "Keep Request". (2) Reject asks for remarks in a dialog. (3) HR Admin can read the decision history. | (1) and (2) match LMS0020 and LMS0070 as written. (3) changes LMS0080: HR Admin is added to the Roles and the data scope at the next revision. The BRD needs the same change (BRD OI-03). | Product owner |

## Follow-ups for the next revision

1. LMS0080: add HR Admin (OI-D09, part 3), with the BRD change.
2. Add the leave-notice store and read API (OI-D01) and the leave-on-date lookup for AMS (OI-D07).
3. Replace the "remains open" lines of the chapters by a reference to this log.
4. Apply the Part02 anchor changes listed in the sources file (OI-D02 and the event, status and naming rows).
