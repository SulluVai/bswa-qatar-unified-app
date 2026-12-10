# BSWA Qatar Unified App V23 — Deployment Guide

This V23 update builds on V22 and corrects mixed Bengali/English interface strings in Home, Personal Report, and Unit Management. Core data schemas and security rules are not changed.

## Deployment (Hosting only)
1. Make a fresh operational backup and retain the deployed V22 ZIP.
2. Extract the V23 archive. Open a terminal inside the extracted `BSWA_Qatar_Unified_App_V23` folder (containing `firebase.json`).
3. Verify the Firebase CLI project: `firebase use` (expect `bswa-a739f`).
4. Run `firebase deploy --only hosting`.
5. Refresh the app and, if necessary, close/reopen it or clear its previous service-worker cache. V23 uses a fresh shell-cache identifier.

## Acceptance checks
- Switch between English and Bengali in Home, Student and Unit modes; test both directions.
- Check Comments and Suggestions and Member Details placeholders.
- Verify comments-only-month, Share, Print/PDF, backup, Excel/CSV and planning descriptions in English.
- Check member/finance/program dialogs, Receipt, tooltips and keyboard screen-reader labels.
- Check dynamic branch names remain unchanged and that user-entered names/comments retain their original language.
- Confirm user access, data sync and public calendar still operate on the live project.

No production data is included in this ZIP. This is a hosting-only update; do not deploy rules or restore any backup for this change.
