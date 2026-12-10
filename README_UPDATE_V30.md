# BSWA Qatar Unified App V30 — Deployment and Restore Guide

## What changed
- Removed all 31 hard-coded 2026 committee appointments from the runtime seed; a new site or Guest session starts with an empty committee and an empty member directory.
- Disabled the one-time committee-to-member insertion pathway (including the legacy initialization and signup calls).
- Built-in unit definitions, report field definitions, role suggestions, calendars, PWA, V23 Classic A4 Print/Share, Firebase configuration and account controls are preserved.
- Restoring a V13 backup **excludes** legacy V1 ROSTER/COMMITTEE data and `COMMITTEE_ROSTER_V8` import markers; excludes historical guest demo ROSTER/COMMITTEE browser keys when browser restore is chosen.
- Added Admin-only, shared List Positions panel (Membership Directory, Committee, Programmes, Finance). These are display positions only; IDs, dates, money amounts, receipt numbers and stored record chronology are unchanged.
- Added one-time Admin launch offer to open the Restore wizard; Admin Settings also links to Backup & Restore.
- Added Personal Reports-only export for every discovered account. Complete operational backup now also includes activityHistory in the archive, though the activity log remains non-restorable.
- Restore wizard supports Personal, Unit and Shared data groups and previews report account counts; personal records restore only when the original Firebase account exists.

## When to restore (IMPORTANT)
1. **Do not put your operational backup JSON into the `public` Hosting directory or into this ZIP.** It contains personal and finance information.
2. While V29 remains live, **export a NEW operational backup** and save a second secure copy. Confirm the report data, members and receipts.
3. Deploy V30 using `firebase.cmd use` (confirm `bswa-a739f`), then `firebase.cmd deploy --only firestore:rules,hosting`. The rules change only adds signed-in read access for the admin-controlled list-order key.
4. Open V30 online, sign in with an Admin account, and select **Choose backup & restore** from the first-launch prompt or Admin Settings > Backup & Restore.
5. Choose the *latest* backup JSON on your device. Review the summary and select Personal Report, Unit Management, and Shared configuration. Existing data is not automatically erased. Newer Firestore revisions are skipped unless the separate **Allow overwriting newer revisions** checkbox is deliberately enabled. To restore, type `RESTORE bswa-a739f`, then confirm.
6. **STOP before restoring to the existing populated production Firebase project unless replacement is actually intended.** Restore upserts records, may overwrite later edits, and does not remove records absent from the file. V30 code removal prevents new demo entries; it does not delete old Firebase demo/legacy data.
7. Save the JSON restore log. Confirm no failures. Verify each user can open the correct Personal Report months, Unit directory counts, committee links and finance receipts. Check Sync Center before new edits.
8. Do not automatically restore local browser data; it can include obsolete drafts/queues and is only for the device that created it. Keep that option off except for a conscious Guest recovery.

## Backup scope and limitations
The complete operational backup exports app-accessible Firestore collections: accounts, configuration, usernameClaims, siteData, unitData for known units, personalData for account IDs, memberProfiles, publicCalendar, notifications, conflicts, syncIssues and now activityHistory (Admin-readable). It optionally includes the launching browser's local data. The browser tool **cannot** export Firebase Authentication passwords, unlisted historical unit IDs, or unsynchronized local changes on another device. This is not scheduled disaster recovery.

The extra **Personal Reports only** download is a V13-compatible JSON snapshot with only the `personalData/{uid}/items` documents for discovered accounts. Admin may restore it using the same wizard; the wizard disables the Unit and Shared categories by default for this file.

## Security & access
Only Admin can open the restore wizard and adjust persistent list positions. The list-position record is written only by Admin and read by signed-in users. No operational backup is bundled into Hosting.

## Tests after deployment
- First install Guest: no inserted committee names or member records.
- Admin: V30 first-launch restore prompt, browse JSON, verify preview, cancel without side effects, reopen from Settings.
- Restore a known backup to a *separate staging project* first where possible. Confirm legacy V1 exclusions and each user’s report UID association.
- Admin List Positions: move member/committee/programme/finance rows; confirm after refresh and on another signed-in device; non-Admin must not access controls.
- Confirm Programmes, Receipts, Personal Report V23 Print/Share, Bangla/English and mobile PWA continue to work.

## Limits not resolved by V30
- Firestore conflicts arising from concurrent edits can still occur; the restore wizard does not resolve those conflicts.
- Restoring on production can still overwrite newer values for matching documents.
- Same backup cannot recreate Firebase Auth accounts/passwords.
- Legacy V1 documents already present on production are not deleted automatically.
- Browser-local Guest data must be exported individually on each device if needed.
- The native phone installation, live Firestore restore, and multi-device ordering cannot be fully certified from local source checks alone.
