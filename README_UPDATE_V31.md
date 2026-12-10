# BSWA Qatar Unified App V31 — Deployment Guide

## Production precautions
1. **Before deploying:** In live V30, sign in as Admin and download a fresh **Complete Operational Backup**. Keep a second protected copy. Verify it includes Personal Report records, accounts and unit ledgers.
2. Keep the V30 deployment ZIP and backup as a rollback/recovery reference. **Never copy backup JSON into the `public/` directory**; it contains private information.
3. Extract the **V31 Ready for Deployment ZIP**, open PowerShell **inside `BSWA_Qatar_Unified_App_V31`**, the folder containing `firebase.json`.
4. Confirm the Firebase CLI is installed/logged in, then confirm active project:
   ```powershell
   firebase.cmd projects:list
   firebase.cmd use
   ```
   Verify **`bswa-a739f`** is selected. If unsure, explicitly use:
   ```powershell
   firebase.cmd deploy --project bswa-a739f --only hosting
   ```
5. Otherwise deploy with:
   ```powershell
   firebase.cmd deploy --only hosting
   ```
   **V31 does not require Firestore rules redeployment or a database migration.**
6. Open `https://bswa-a739f.web.app/` and reload. On installed PWA, close and reopen the app (or refresh) so the V31 service worker replaces the V30 shell.
7. **Do not restore your backup merely because you deployed V31.** Firestore and Auth data are not deleted by a Hosting-only deployment. Restore only after verifying a genuine loss and reviewing the backup/restore options.

## Confirm V31
- Student Print: two A4 pages; no prayer-target/commitment explanation above the daily table; daily and monthly indicators intact.
- General Print: same format, now with **শাখা:** on the first and second pages.
- On Personal Report, tap Share → wait for PDF preparation → tap **Share PDF** (native-supported devices) or **Download PDF** (all supported browsers). Downloaded PDF should have A4 pages. Test both Student/General.
- Calendar icon: no extra `=-`, `=:` marks. Check Home navigation and Student Today control, both languages and themes.
- Admin → Unit Management → Layout Editor → List Positions: move one item, reload, check order. Test a second authorized device and verify normal users cannot edit order. Check Sync Center for pending/conflicts.
- Backup/Restore: no need to run again. If run in staging, existing notifications should be classified **Already Exists** and protected newer revisions **Protected**.
- Confirm member count, finance, receipts, Personal Reports, and account access; the release must not automatically add committee/member demo data.

## Share PDF notes
The app prefers the original HTML-to-canvas PDF implementation when the browser can load the renderer from the existing CDN. If it cannot, `/vendor/bswa-native-pdf.js` creates a locally rendered A4 PDF (the same report data and two logical pages, but with simplified visual styles). Native mobile sharing requires a second user tap after PDF preparation. Browsers without file-sharing support can always download the PDF. Test on your actual Android/iOS phone before relying on it for official distribution.

## V32 handover
Use **`HANDOVER_FOR_V32.md`** in this package and upload the full V31 ZIP in your new chat. Do not upload private operational backups unless they are needed for a specific data/restore problem.
