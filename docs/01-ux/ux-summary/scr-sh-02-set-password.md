# UX Summary – SCR-SH-02 Set password

| Field | Value |
| --- | --- |
| Screen Id | SCR-SH-02 |
| Document ID | PMS-UX-SCR-SH-02 |
| Module | Shell ("Update password" page of the identity provider, same style as SCR-SH-01) |
| Roles | All |
| User journeys | UJ-SH-02, UJ-SH-06 |
| Mockup | `docs/01-ux/mockups/html/scr-sh-02-set-password.html` |
| Version / status | 1.5 / Draft – approval pending (D-221); previous 1.3 / Approved (D-219; v1.1 D-105) |
| Revision | 0.1 |
| Last updated | 2026-12-13 |

## 1. Purpose

Lets a user replace a temporary password with their own (first login or after an Admin reset), or change their password at any time.

## 2. Description

A centred card in the login style. Two modes: **First login** (new + confirm password; no way to skip) and **Change password** (current + new + confirm; Cancel link back). A live checklist under the new password shows each rule turning green as it is met.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
| SCR-SH-01 | This screen (first-login mode) | Temporary password used |
| User menu → Change password | This screen (change mode) | Signed in |
| This screen | Dashboard (SCR-SH-03) | Password saved, or Cancel (change mode only) |

## 4. Fields

| Field | Type / control | Required | Validation | Data source | Editable by |
| --- | --- | --- | --- | --- | --- |
| Current password | Password | Y (change mode) | Must match (VR-AUTH-02) | Credential in the identity provider | User |
| New password | Password | Y | Password policy; differs from the current or temporary password (VR-AUTH-01) | Credential in the identity provider | User |
| Confirm new password | Password | Y | Equals New password (VR-AUTH-02) | – | User |

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
| Save password | All | Password updated; temporary flag cleared; opens Dashboard; in change mode the user's other open sessions end, this one continues (D-100) | – | "Password saved." |
| Cancel (change mode) | All | Back to Dashboard | – | – |

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
| BR-UM-01, BR-AUTH-03 (D-02) | Admin issues a temporary password at onboarding |
| BR-AUTH-03 (D-07) | Admin reset issues a new temporary password |
| VR-AUTH-01, VR-AUTH-02 (D-28, D-97, D-99) | Policy: at least 8 characters, upper and lower case, a number, a special character, not containing the Employee Id, different from the current or temporary password; no history or expiry in the POC |

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | Checklist all grey |
| Loading | Button disabled while saving |
| Validation error | "The new password does not meet all the rules below." / "Passwords do not match." / "Current password is incorrect." |
| System error | Alert: "Password could not be saved. Please try again." |

## 8. Accessibility

Checklist is linked to the field with `aria-describedby`; rule state is conveyed by text symbols (✓ / ○) as well as colour; correct `autocomplete` values.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
| UXQ-10 | Password policy as listed above? | Product owner | Accepted (D-28) |
