# BSWA Qatar Unified App V33 — start here

**Status: V33 corrected archive, Finance Rules Patch 2 accepted.** Both emulator suites passed on 7 December 2026 and all 11 user-reported live finance checks passed on 8 December 2026. The live project is already activated. See START_HERE_V33.md. Do not roll back to V32 rules after activation without controlled reconciliation.

## What is new

- Nine built-in recurring holidays only (two Qatar, seven selected Bangladesh occasions). No automatically generated Islamic occasions, estimated Eid dates, or Shab-e-Meraj. Admin enters confirmed Eid holidays manually through Event / Holiday. Admin can edit/delete a built-in occurrence or recurring series through either calendar, without a separate panel. The cloud stores overrides; no bulk holiday records are seeded.
- Existing four entry types, calendar/navigation improvements, dynamic programme reporting, manual supplementary entries, report header and planning cleanup from the previous V33 work. Historical report data remains separate; review overlap rather than silently double-count it. Historical planning targets retain their original fallback until an explicit report target edit.
- Shared expense-approval workflow with a structured Firestore transaction ledger, multiple selected approvers, one required council approval, self-approval, status and audit history, rejection/resubmission, payment confirmation, protected soft deletion, and in-app notifications. Existing finance remains in its original documents until explicit Admin activation. Activation freezes that legacy ledger and counters, preserving the history. New income transactions also use structured storage so receipt numbers cannot collide with the frozen ledger.
- Original logo, social links, services-first menu, notification bell, existing Personal Report and V23 PDF layouts.

## Test instructions (not production)

1. Extract this folder and retain V32 and your private backup separately. Do not restore a backup simply to update the app.
2. Local isolated tests: `node tests/finance-v33-core.test.mjs`, `node tests/v24_access_regression.cjs`. Browser tests require Python, Playwright, BeautifulSoup4, PyMuPDF and Chromium (scripts use `/usr/bin/chromium`; change the executable path on Windows). Run `python tests/v33_browser_regression.py` and `python tests/v33_finance_browser.py`.
3. Run the Firestore integration test using an emulator, not the live project. From this directory install compatible test dependencies with `npm install --no-save firebase @firebase/rules-unit-testing`. With Firebase CLI and its supported Java runtime installed, run:

   ```powershell
   firebase.cmd emulators:exec --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v33.test.mjs"
   ```

   Run the additional accepted security suite too:

   ```powershell
   firebase.cmd emulators:exec --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v33-extra.test.mjs"
   ```

   Both suites passed in the user's environment with Patch 2. They have not been rerun against an emulator during archive consolidation. Resolve any future failure before deployment.
4. Full app local emulator: `firebase.cmd emulators:start --project demo-bswa-v33 --only auth,firestore,hosting`. Open `http://localhost:5000/?emulator=1` in a fresh browser profile. The explicit query parameter redirects the app to the demo project and local Auth/Firestore emulators. Do not omit it. Seed synthetic test accounts, including Admin, council and requester, in the emulator. No real data is needed. Alternatively configure a separate staging Firebase project and use that project's Hosting and rules; a Hosting preview on the production project does NOT isolate the database.
5. See FINANCE_ACTIVATION_V33.md for acceptance and cutover safeguards. Do not run production deploy commands until the tests are completed. Older release readmes are historical, not deployment instructions for V33.

## Limits

Both Firebase emulator suites passed and the user confirmed live finance cross-device synchronization, receipts and report accuracy. Exhaustive concurrency, recovery, all-role/all-unit, full export/print and all-device testing remain unverified. Custom user-created annual recurrence and calendar overlap warnings are not implemented; built-in recurrence and manual multi-day holidays are supported. Previously proposed optional personalized home widgets, announcement expiry and expanded content-management controls have not been added. Maintenance protection remains the existing UI-only feature. No estimated holiday dates are inserted.
