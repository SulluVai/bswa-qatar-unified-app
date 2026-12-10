# BSWA Qatar Unified App — V16

**Target project:** `bswa-a739f` — Firebase Spark Hosting/Firestore/Auth.

## Changes
1. Linked committee appointments now display the canonical member record’s current name, including English fallback. An existing member ID—not name text—is the connection. Committee role and organizational grade remain separate. Orphan/missing links display a warning rather than silently assigning another person.
2. Report-share comments are subscribed to automatically while the signed-in owner views the relevant monthly report. Comments are imported once by stable comment ID without a new notification. Manual sync remains as a fallback. This uses V15’s existing Firestore permission rules.
3. Bengali and English names are protected against interface auto-translation and stored as distinct fields (`fullName`, `englishName`).
4. Removed unnecessary First/Last name **inputs** from the account/profile UI. Legacy stored properties remain for backup compatibility.
5. Unit-module cloud reload no longer invokes the account switcher that navigates to Dashboard. Member editing keeps the member page active and closes only the dialog on save.
6. The Membership Profile details element is collapsed by default.
7. Visible app release labels show V16. Historic internal module tags, Firestore document keys, and data schema IDs are intentionally NOT renamed.
8. Refreshed service worker cache to V16 and fixed stale cache cleanup.

## Safe deployment

1. Save a fresh operational backup, ensure Sync Center has no pending changes (or protect any unsent drafts), and keep the V15 package.
2. Extract this ZIP and open PowerShell in this folder. Run `Test-Path firebase.json` (should be True), then `firebase.cmd use` (must show `bswa-a739f`).
3. Run **only** `firebase.cmd deploy --only hosting`.
4. Reload your site (Ctrl+Shift+R), sign in with existing account, test a **fictional** linked member and report share feedback in two browsers.

**Do not** run `firebase init`, import the JSON backup, rename Firestore collections, or delete old records for this update. The Firestore rules file is unchanged from V15. Hosting-only deploy does not delete Firebase data.

## Notes

The included offline operational backup, if any, is NOT here: user data is never bundled with deployments. Real-time Firestore permission/race behavior and expired-link feedback still need testing on your live project. When updating a member name through committee management, edit the member in জনশক্তি তালিকা instead of overwriting the committee's archived source name. Report-link comments are visible only to the owner and someone with the valid link under existing rules.
