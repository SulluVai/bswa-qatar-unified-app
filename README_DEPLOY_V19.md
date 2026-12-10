# BSWA Qatar Unified App — V19 (Firebase Spark)

Target existing Firebase project: **bswa-a739f**. This package upgrades existing V18 source without reimporting data. It preserves Firestore document paths, authentication settings, member IDs, finance entries, receipt identifiers, committee records, and module navigation.

## V19 changes

1. **Access & Member Linking:** search accounts and select one for role, personal-report permissions, unit permissions, authorized units, and member linking. Other users remain collapsed. Existing Firebase ACL operations and Firestore enforcement remain.
2. **Month navigation:** redundant previous/next buttons are hidden in Unit Management and Personal Report; year and month selectors remain. The Home calendar has a new month/year picker in place of its redundant previous/next buttons.
3. **Supporters:** well-wisher forms do not ask for organizational responsibility. Adds `monthlyPromisedAmount` in QAR (nonnegative, two decimals). Ordinary contribution receipts and one-off contributions remain separate. Monthly finance pledge defaults to the promise only for the member's own unit, unless an existing monthly pledge override is present. No existing finance transactions are changed.
4. **Excel import:** V19 template includes Monthly Promised Amount and excludes Active/Inactive; imported new people still default Active. Existing historical templates with Active status remain accepted. Responsibility can remain in a general membership template, but is disregarded for well-wishers.
5. **Icon cleanup:** removes duplicate leading legacy glyphs when modern SVG icons are inserted. Original action labels remain.
6. **Sync Center:** floating Sync Center is for admins; other signed-in users can access their own sync details in Global Settings. New preference/committee-import metadata revision conflicts are not created by the V19 client; identical payload conflicts are bypassed. Real member/finance conflicts are still preserved for review. Existing historical open conflicts are **not** silently deleted.
7. **Backup:** exports `usernameClaims` alongside prior accessible Firestore records and checks duplicate paths during restore. Username claims are intentionally NOT blindly restored (they must match live Auth/account identities), and conflict/sync-issue historical records are also not restored. This is still NOT a full Firebase Auth/Firestore disaster recovery backup.
8. **Security:** nonpublic legacy `siteData` records (including historical rosters) are no longer anonymously readable. Five known public portal/configuration keys remain readable by the public. Admin access remains.

## Before deployment

- Download a **fresh operational backup from the currently deployed application** and copy it to secure storage. This source package intentionally does not contain the uploaded operational backup. Do not clear local browser data while offline edits remain.
- Verify **Admin Sync Center has no unresolved operational edits**. Existing old preference conflicts can be reviewed through its old-settings section.
- Save a copy of the current live Firestore rules; manually reconcile any live customizations against the bundled V19 rules. V19 intentionally changes public reads for legacy `siteData`.
- Keep the prior deployment ZIP for rollback of website code. Do not restore historical backup as part of routine upgrade.

## Deploy with Windows PowerShell

Extract this ZIP and open the folder containing `firebase.json`. Run:

```powershell
Test-Path firebase.json
firebase.cmd use
firebase.cmd deploy --only firestore:rules
firebase.cmd deploy --only hosting
```

Expected Firebase target: **bswa-a739f**. Abort if the project differs or rules deployment fails. Use `Ctrl+Shift+R` to reload the site after deployment. Firestore data is not reset by these commands.

## Acceptance tests after deployment

1. Admin → Account → Access & Member Linking: search a known account, change a test account permission, save and sign in again to verify. Test non-admin denied for unauthorized units.
2. Home / Personal Report / Unit: verify the Home month/year picker and module month selectors change the reporting period; redundant month arrows are hidden.
3. Create a fictional well-wisher with a monthly promised amount of QAR 125.50; verify save, finance pledge and independent special-event contribution. Reopen and edit.
4. Download the V19 Excel template, import a test row, verify the default Active state and supporter pledge.
5. Admin Sync Center: resolve a real test conflict carefully; non-admin Sync status is in Settings.
6. Export a new backup; check `usernameClaims` entries where present. Validate restores **only in a separate staging project**; production restores overwrite matched records.
7. Check legacy public roster documents cannot be read by an unauthenticated browser, while public portal calendar and site content remain available.
8. Confirm existing receipts can be printed and no receipt numbers changed.

## Limitations / not confirmed

Local static/browser tests and JavaScript syntax checks have been performed. **No live Firebase authentication, multi-device synchronization, Firestore Rules deployment, receipt-number concurrency, or backup restoration against `bswa-a739f` has been performed.** Concurrent receipt numbering is inherited from V18; do not treat it as transactionally guaranteed. The package is intended to deploy with the checks above; test the live system before operational reliance.
