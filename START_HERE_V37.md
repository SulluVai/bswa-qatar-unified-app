> Historical Dev1 instructions. For current Dev2 use START_HERE_V37_DEV2.md. Do not deploy either build.

# BSWA Qatar Unified App — V37 Development 1

**Partial development build — NOT a release candidate or production-ready release.** V36 v36.0.0 remains production. This package is based on the supplied V36 RC1 ZIP which the user reported accepted/deployed; the current private repository was not fetched. Reconcile any differences against main before copying files. No live deployment, cloud changes, data migration or restoration was carried out.

## 1. GitHub Desktop
- Fetch origin in the existing `bswa-qatar-unified-app` repository, switch to main and pull. Confirm clean status and the V36 stable release.
- Create `development/v37` from updated main, or switch to the existing development/v37 only after reconciling changes. Publish branch if new.
- Extract ZIP outside the checkout. Copy contents of `BSWA_Qatar_Unified_App_V37_Dev1` into checkout. Retain `.git`, do not overwrite collaborator changes. Review changed files. Do not copy private backups, credentials, dependencies or emulator data.
- Commit `V37 Dev 1 - Daily Entry, search and print foundations` and push the development branch. **Do not merge or deploy this build.**

## 2. Test in PowerShell (repository root)
```
Test-Path .\firebase.json
node tests/v37-source-check.cjs
node --test tests/finance-v33-core.test.mjs tests/v34-maintenance-core.test.mjs tests/v35-finance-core.test.mjs
node tests/v24_access_regression.cjs
npm.cmd install --no-save firebase @firebase/rules-unit-testing firebase-admin
firebase.cmd emulators:exec --project demo-bswa-v33 --only firestore "node tests/run-v36-rules-tests.mjs"
```
Expected: source checks, 3 core suites and access regression pass; existing security runner prints `PASS all four V36 security suites`. Security rules are unchanged; emulator security tests have not been run in the current build environment. Never use production project for tests.

## 3. Local functional testing
```
firebase.cmd emulators:start --project demo-bswa-v33 --only auth,firestore,hosting
```
In a second PowerShell window in the repository root:
```
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9099'
node tools/seed-v34-emulator.mjs demo-bswa-v33
```
Open http://localhost:5000/?emulator=1 in a private browser (see START_HERE_V34.md for synthetic accounts). Do not restore live data into the emulator. Use only demo records.
- Daily Entry Student and General: 7 days, selected middle; date icon, +/- controls, touch layout, cross-month navigation, auto-save.
- Help Center and Advanced Settings: shared top bar visible; settings links still work; inspect keyboard, mobile, themes, close and navigation behavior.
- Search: try Bangla, English, `rahman`, `boithok`, Bengali numerals in member, finance, program, access and help search with synthetic records. No full phonetic engine yet.
- Programme print: selected month, Calendar only/List only/Both, expected vs actual and missing vs zero, landscape, filters. Print to PDF from browser and check every page.
- Contributions print: sign in to an authorized unit and make sure demo finance is activated/synced per previous test procedure. Test monthly collection and monthly ledger; confirm full roster and authorized scope. Verify totals against ledger, historical pledge caveat, overpayments. Check with viewer and offline/incomplete data. Do not use real records.
- E-Library preview: open Home or drawer E-Library preview (local emulator URL only). Metadata is drawn from the supplied standalone HTML, not licensed book content. Try search, saved books, Light/Sepia/Dark, demo add/edit books/syllabuses/sections/items, mark study completion and local request. Data resets on reload, no actual account data or cloud sync; audio inactive. Do not paste copyrighted books or personal information into demo.
- Existing V36 workflows: repeat TESTING_CHECKLIST.md, including approvals, PDFs, backup and maintenance. Stop emulators Ctrl+C.

## 4. Next gate (not done)
See V37_SCOPE_STATUS.md and QA_V37_DEV1.md. Finish remaining roadmap work and run security/acceptance tests on a subsequent complete candidate. Only then review PR to main, download a fresh private operational backup, deploy from reviewed main to bswa-a739f, verify live and tag v37.0.0. No production deployment or release for Dev 1.
