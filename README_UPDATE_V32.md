# BSWA Qatar Unified App V32 — Deployment and acceptance

**Local-tested complete package; production acceptance required.** Firebase project remains `bswa-a739f`. This package has the unchanged V31 Firestore rules and supports Hosting-only deployment. No operational backup or private production data is included. Do not restore simply because of a Hosting update.

1. Keep your original V31 ZIP and fresh protected Complete Operational Backup. The supplied 7 Dec backup was used only for schema/metadata review; do not import it merely for V32.
2. Extract the ZIP. Open PowerShell in `BSWA_Qatar_Unified_App_V32` (the folder containing `firebase.json`). Verify Firebase CLI login and project. Use a separate staging/test project or emulator for writes; Firebase Hosting preview alone still uses the production Firebase configuration unless changed for testing.
3. After acceptance, deploy Hosting only:
   ```powershell
   firebase.cmd deploy --project bswa-a739f --only hosting
   ```
   Do not run unqualified `firebase deploy` or `--only firestore:rules`. No rules deployment or data migration is required for this version.
4. Reload the app and installed PWAs. Confirm V32 shell. Check your existing accounts, units, members, finance, balances, receipts and Personal Reports. Verify Student/General Print & Share, date calendar, entry-type filtering, manually reclassify a known announcement only if intended, and confirm non-programme entries do not inflate statistics. Check the two devices' Sync Centers. Try a test announcement only in a safe test scope.
5. Admin drawer → Website Management: test Notice first, confirm remote sync and a second signed-out device; then test Maintenance, admin bypass, and Live. Maintenance is UI-only; cannot prevent old/offline clients from writing. Do not rely on it as a server-side freeze. Wait for pending syncs before maintenance. Strict maintenance and finer visibility are separate future rules changes requiring approval.
6. If a serious issue occurs, redeploy the prior V31 Hosting package. Do not restore the backup without confirming genuine data loss. V31 does not understand new entry type fields, so if rolling back after creating typed entries, statistics may temporarily treat them as programmes; no automatic conversion is performed.

Read CHANGELOG_V32.md and QA_V32.md. The backup is private; never put it in `public/`. No live deployment has been performed by the developer.
