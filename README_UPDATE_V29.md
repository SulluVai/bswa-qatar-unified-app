# BSWA Qatar Unified App V29 — Deployment and Acceptance Guide

## Overview
Based on V28. Restores the user-selected V23 two-page classic print template for **Student and General** Personal Reports and uses the identical report HTML for PDF Share.

## Deploy (Hosting only)
1. Take a fresh operational JSON backup from the live website and retain the prior V28 ZIP.
2. Extract the V29 archive. In the directory with `firebase.json`, run `firebase.cmd use` and verify it shows `bswa-a739f`.
3. Run `firebase.cmd deploy --only hosting`.
4. On a browser/installed PWA, refresh completely and close/reopen the app to let the new service worker activate.

## Acceptance tests
- For **Student**, open a filled month. Print should show the V23 compact 16-indicator daily grid followed by comments on page one, then the activity summary on page two.
- Repeat with **General**; verify its compact grid, comments, and summary.
- Use Share for the same month. Compare A4 paper dimensions, headings, emblem, daily values, comments, and summary with Print. Verify that both show the same records and totals.
- Test Share as an actual PDF attachment on Android/iOS; a browser without file sharing should download a PDF. The Share PDF depends on a CDN-hosted PDF library.
- Test a month containing long notes; check for clipping or split text.
- Confirm V28 PWA install, theme icons, Home/calendar, unit permissions, multilingual switching, and Firebase sync continue to function.

## Limitations
Chromium print PDF comparison and source-level Share tests passed. See QA_V29.md. Actual mobile native sharing and authenticated Firestore behavior must be checked after deployment. No private operational backup is included.
