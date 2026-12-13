# BSWA Qatar Unified App — V37 Development 2

**Full source package, partial V37 development build. LOCAL TEST ONLY. Not v37.0.0. Do not merge or deploy.** The stable production baseline remains the user-reported V36 release. The supplied Dev1 ZIP is the baseline for this package; private GitHub main/development branches were not inspected. This build contains the user-supplied original book text and six embedded covers for private local testing only; the Tafheem cover is the original V1.6 SVG illustration. Rights, Arabic/text quality and completeness are not certified. `public/v37-local-library.html` is intentionally Git-ignored. Do not force-add it, publish it, or include live backups or credentials. A Firebase predeploy guard deliberately refuses deploy. Do not disable the guard.

## 1. Copy the complete package into the existing repository
1. Open GitHub Desktop; select `bswa-qatar-unified-app`, switch to `development/v37`, Fetch origin and Pull origin if needed. Check for uncommitted or collaborator changes before overwriting. Do not switch to production main.
2. Stop the existing emulator with Ctrl+C in the emulator window. Close local test tabs.
3. Extract ZIP outside the repository; copy all contents of `BSWA_Qatar_Unified_App_V37_Dev2` (including dotfiles) into the existing repository checkout. Keep `.git`. Do not delete user data, restore operational backups, or copy any credentials into the repository.
4. Review GitHub Desktop changes. `public/v37-local-library.html` should be ignored/untracked and must not be committed. Keep a local copy of it for testing. Commit code changes only after local acceptance; suggested summary `V37 Dev 2 - Native E-Library and agreed UI corrections`. Push development branch only if the local private book content is excluded. No PR merge or release.

## 2. Test from the repository root (PowerShell)
```powershell
git branch --show-current
Test-Path .\tests\v37-dev2-source-check.cjs
Test-Path .\public\v37-local-library.html
node tests/v37-source-check.cjs
node tests/v37-dev2-source-check.cjs
node --test tests/finance-v33-core.test.mjs tests/v34-maintenance-core.test.mjs tests/v35-finance-core.test.mjs
node tests/v24_access_regression.cjs
```
Expected branch `development/v37`, both paths True, source and core tests pass. Install previous test dependencies only if not already installed:
```powershell
npm.cmd install --no-save firebase @firebase/rules-unit-testing firebase-admin
firebase.cmd emulators:exec --project demo-bswa-v33 --only firestore "node tests/run-v36-rules-tests.mjs"
```
Expected `PASS all four V36 security suites`. This command stops the emulator after testing. Actual Firebase emulator tests were not executed by the package creator; the rules are byte-identical to Dev1.

## 3. Start local testing with two PowerShell windows
First window (keep it open until all tests finish):
```powershell
firebase.cmd emulators:start --project demo-bswa-v33 --only auth,firestore,hosting
```
When **All emulators ready!** appears, open a second window in the same repository. Confirm both ports before seeding:
```powershell
Test-NetConnection 127.0.0.1 -Port 8080
Test-NetConnection 127.0.0.1 -Port 9099
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9099'
node tools/seed-v34-emulator.mjs demo-bswa-v33
```
Expected `TcpTestSucceeded : True` for both checks. If false, check the first PowerShell window; do not seed yet. Open http://localhost:5000/?emulator=1 in an InPrivate/Incognito browser window. See START_HERE_V34.md for synthetic test accounts. Never restore or test against live data.

## 4. Dev2 acceptance checks
- Home has 3 service cards, no duplicate Digital Library placeholder; E-Library retains preview label until release acceptance.
- Library is within the existing BSWA top bar and contextual drawer, with 7 catalogue entries (6 original images, 1 original SVG). Desktop catalogue and mobile 2-column catalogue; mobile 4-item bottom navigation. No independent header.
- Search in Bengali, English and selected Banglish aliases. Category/language filters and book titles/authors in original language.
- Open supplied text reader, switch interface language while reading, compare original text, verify TOC, in-book search, bookmark/resume/favourites. Source gaps remain (including original Arabic restoration); the original Rāhe Āmal PDF and MP3s are not included. Tafheem opens original website; no embedded Tafsir text.
- Quick Settings subtitle E-Library; no separate Appearance, Light/Sepia/Dark (night internal key only); font/spacing sliders; width in Advanced Settings. Check all three themes, readable controls, retention after reload and returning to other modules without changing their appearance.
- Requests accessible from contextual sidebar/bottom nav. Guest must sign in; local account requests do not notify anyone or sync centrally.
- Guest/ordinary accounts do not see Library Management; synthetic admin can open Advanced Settings > E-Library > Library Management (local test). Add/edit/duplicate/archive syllabus; add/remove/reorder sections and items; track completion. Book edit, cover upload, text import, future audio URL (inactive). Local-only administrative edits/history, not secure cloud publishing. Do not put personal data in demo. All changes are scoped to local account/browser, not a secure data boundary; private reading records still require cloud rules.
- Repeat START_HERE_V37.md / TESTING_CHECKLIST.md for prior Daily Entry, Programme/Contribution PDF, reports, approval history, data access, maintenance and backups.

## 5. Remaining release blockers
See V37_SCOPE_STATUS.md and QA_V37_DEV2.md. Full V37 requires all 11 approved roadmap areas, including Unit Monthly Plan, Personal navigation, complete help/support/admin help, secure cloud library catalogue/role/syllabus/book request/backup, universal search/design, all PDF reports and secure digital receipt signatures. All need acceptance and real Firebase emulator verification. External audio activation/hosting, offline media and Personal Report study linkage remain deferred as agreed. No deployment, merge, cloud migration or tag yet.
