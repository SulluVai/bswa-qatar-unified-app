# V37 final integration checkpoint — LOCAL TEST ONLY

Apply this patch over the V37 Pre-RC1 Library/Help package only. It is cumulative with all earlier changes, not a standalone app or RC1. Preserve `.git`, dependencies and local private library. Do not merge or deploy. Keep the deployment guard in both Firebase configs.

## Changes and evidence
- Report menu: resolve the optional direct-PDF module URL inside the promise chain so synchronous invalid-base-URL errors take the existing fallback path. Browser print remains enabled. Developer Unit source and embedded hub module are identical.
- Browser regression now explicitly asserts that fallback message and enabled browser print action in an isolated about:blank harness.
- Uploaded V36 archive comparison: 166 original paths, 148 unchanged, 18 modified, zero removed. V37 rules unchanged from Library/Help baseline. All 23 grouped checks pass after correction. See `QA_V37_FINAL_INTEGRATION.md` for actual results and limitations.

## Install and verify locally
1. Stop the existing emulator with Ctrl+C. Extract the patch and copy its contents over the existing repository on `development/v37`. No private content is included.
2. Run `node tests/run-v37-pre-rc1-library-help-core-tests.cjs` once after installing. Expected 23 grouped checks, no failures.
3. Start `firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting`.
4. Open http://localhost:5000/?emulator=1 in a private window. Keep the emulator running. Use only synthetic accounts/data. If a fresh emulator has no accounts, use the existing guarded demo seeder in a second PowerShell window (same repository):

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9099'
node tools/seed-v34-emulator.mjs demo-bswa-v33
```

Requires `firebase-admin` (see `START_HERE_V34.md` if missing). This seed refuses existing accounts and nonlocal hosts. Do not clear existing emulator data just to run the seed. Demo logins: `admin-v34@example.test`, `council-v34@example.test`, `editor-v34@example.test`, `viewer-v34@example.test`. All use `V34-demo-only-2026!` for this local demo only. Never reuse a production password. Seed does not create verified receipt signer links; configure synthetic linked member identities through existing Access Manager workflow before receipt confirmation testing. No real production backup is required for this stage.

## Consolidated browser acceptance (record PASS / FAIL / NOT TESTED)

| ID | Acceptance task | Result |
|---|---|---|
| C01 | Login/logout; admin/editor/viewer and guest access; unauthorized page and unit denial | |
| C02 | Student and General Personal Report daily entry and Monthly Plan: save, clear, month switch, Comments & Prospects | |
| C03 | Two A4 Classic Personal Report pages, Print and Share; compare both categories with V36 | |
| C04 | Unit roster, committee, calendar, monthly plan, programmes, attendance, reports and approval workflow | |
| C05 | Finance income/expense, approval/exemption, receipt sequence, transfer and balance preservation | |
| C06 | Programme and Finance PDF preview/download/print, portrait/landscape, Bengali text, calendar, totals, multipage | |
| C07 | Current-version receipt confirmation by linked synthetic receiver and contributor; PDF/PNG; notification visibility; edit invalidates old confirmation | |
| C08 | Global search and unit scope; guest cannot see private records; logout clears results | |
| C09 | E-Library reader, bookmarks, favourites, reading position, syllabus drafts and Library Manager grant/revoke | |
| C10 | Help article publish/archive, ticket owner privacy, reply/status/filter and notice | |
| C11 | Admin export, restore preflight and existing permitted restore using synthetic data only; no protected-history replay | |
| C12 | Maintenance mode and return to live locally; desktop/mobile, Bengali/English, light/dark, PWA and separate navigation | |
| C13 | Two browser profiles on local demo project, same synthetic account; verify authorized personal/operational updates synchronize, conflicting revision rejected | |
| C14 | Native mobile sharing on an actual test device when safely connected to isolated demo hosting; if unavailable mark NOT TESTED | |

Do not treat this table as passed merely because the grouped source tests are green. On failures send ID, steps, expected/actual result and screenshot or console error (redact credentials/private data). Emulator localhost URLs on a phone do not automatically point to a PC; do not connect a test phone to production as a substitute.

## Release decisions still required
Full original V37 scope is not complete. Public book rights and secure delivery, reader-visible structured syllabus, Help attachments/history, protected administrative restoration, cross-scope/persistent receipt notifications and historical finance evidence remain open. Real authenticated/browser acceptance and full security regression for the final release candidate are required. Do not infer missing historical pledges or recreate historical signatures. If the owner wishes to release a smaller verified V37, obtain explicit approval of each deferred feature and safely disable unfinished production paths; this patch does not authorize that decision or provide production configuration. No production deployment, merge, or migration has been performed.
