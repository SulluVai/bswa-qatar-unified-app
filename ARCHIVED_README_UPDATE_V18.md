# BSWA Qatar Unified App — V18 Release / Safe Update

Target Firebase project: `bswa-a739f` (existing Spark project). This is a source-code update; do **not** import a historical backup for routine deployment.

## V18 updates

1. Unit Dashboard: total listed members now includes all organizational categories, including `বন্ধু`. The distinct formal organizational-strength count is still available. In the supplied 23 November backup, Wakra-A has **26 listed people** and **20 in the non-friend grades**.
2. Username changes: signed-in users can change their **display username** in the account dialog. Usernames are normalized to lowercase, must have 3–32 permitted characters, and are reserved by Firestore transactions in `usernameClaims`. The authentication email does **not** change. On first sign-in after V18, an Admin must initialize reservations for preexisting accounts.
3. Member Active/Inactive: `active: false` marks inactive, while missing `active` means Active for backward compatibility. Filters and dashboard counts now distinguish activity status from membership grade.
4. Languages: member `fullName` (Bengali) and `englishName` (English) remain unchanged by switching language; translation is UI-only. English receipts show `Receipt No.`.
5. Save/navigation: avoid reinitializing the iframe on routine account snapshots and Firestore changes; refresh Unit data in place and defer while an editor or receipt is visible.
6. Receipt numbering: new numbers omit the leading `BSWA-`. Existing receipt values remain stored unchanged but are **displayed** without this prefix. No receipt number should be manually erased or renumbered.

## Deployment in Windows PowerShell

**Before deploying**, download an operational backup in your current live app, keep the V17 package, wait for pending Sync Center edits, and save any manually edited live Firestore rules. Do not clear your browser storage while unsynchronized work exists.

1. Extract ZIP and open `BSWA_Qatar_Firebase_Spark_V18` in File Explorer.
2. Click its address bar, type `powershell`, press Enter.
3. Verify the folder and target project:
   ```powershell
   Test-Path firebase.json
   firebase.cmd use
   ```
   Expect `True` and `bswa-a739f`.
4. **V18 changes the Firestore Security Rules**, so deploy rules first:
   ```powershell
   firebase.cmd deploy --only firestore:rules
   ```
   STOP and investigate any rules error or discrepancy against custom live rules before deploying Hosting.
5. Deploy the website:
   ```powershell
   firebase.cmd deploy --only hosting
   ```
6. Open the same Hosting URL, hard refresh with `Ctrl+Shift+R`, sign in as the existing Admin. Admin login initiates the one-time registration of existing usernames. Check Sync Center for errors before allowing user renames.
7. On a test account, open **Account → Change username**, enter an unused value. Test that another account cannot claim it. For receipts, test with fictional financial data only.

## Protecting data

- The ZIP does not include your backup or historical private member records.
- Deployment does not intentionally import, delete, or rename existing Firestore documents.
- Deploying rules **replaces** your project's current rules; if those differ from this release, reconcile before deploying.
- Existing receipt identifiers are *display-normalized* only. New receipt numbers are generated without `BSWA-`. Re-check the last counter in Firestore before new production receipts.
- **Important limitation:** V18 still does not guarantee transactionally unique receipt sequence numbers across simultaneous independent devices. Production-grade uniqueness requires a server-authoritative atomic counter/transaction design and additional testing.
- **Security review:** Existing `siteData/default/items` rules permit public document reads; some legacy historical roster records have been stored under that area. Do not assume these historic records are private. Audit and migrate sensitive records with developer assistance.

## Recommended live acceptance tests

1. Wakra-A Dashboard: 26 total listed, 20 formal-grade count (while using the backed-up data state).
2. Member edit: mark a fictional record Inactive; ensure it appears in the Inactive filter and the current page is retained.
3. Languages: switch Bengali to English and back; confirm `fullName` and `englishName` themselves do not change.
4. Username change: a user can claim available username, another user cannot; original email login remains.
5. Finance: create a fictional contribution, retain Finance page/receipt dialog during cloud updates, check stored receipt numbering, and avoid issuing official receipts until counter synchronization is verified.

## Source/code pointers

- `public/index.html` — app shell, embedded modules, user account form and iframe refresh rules.
- `developer/BSWA_Unit_Module_Source_V18.html` — independently editable Unit Management module source.
- `developer/BSWA_Personal_Report_Module_Source_V18.html` — independently editable Personal Report module (retained from V17).
- `public/cloud-runtime.mjs` — Firebase Auth, Firestore sync, username claims.
- `public/hub-cloud-bridge.js` — storage and access bridge.
- `firestore.rules` — permissions and username claim validation.
- `tests/regression_v18_browser.py`, `tests/receipt_sequence_v18.cjs`, `tests/username_v18.cjs` — local regression tests.

This package has not been deployed to or verified on the user's live Firebase project.
