# BSWA Qatar Unified App V27 — Icon punctuation cleanup

V27 fixes stray `=:` and `=-` characters displayed immediately after calendar and other UI icons. The fix is shared by Home, Student Personal Report, and Unit Management, including after switching Bangla/English and rebuilding UI controls.

## Installation
1. Preserve the current V26 ZIP and an operational backup.
2. Extract V27 and open PowerShell in the directory containing `firebase.json`.
3. Run `firebase.cmd use` and verify **bswa-a739f**.
4. Run `firebase.cmd deploy --only hosting`.
5. Hard refresh or reopen the application, then verify Today, Programme Calendar, the sidebar/drawer, month navigation and the form actions in both languages. Test desktop and mobile widths.

Hosting-only update; no Firestore rule changes or data migration.

## Verification scope
Tests cover source integrity, syntactic validity, controlled DOM regression fixtures and module embedding. A fully authenticated production browser visual audit is not available in this build environment; controls generated from live account-specific data should be visually checked after deploying.
