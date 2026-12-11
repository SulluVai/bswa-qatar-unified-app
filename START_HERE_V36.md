# BSWA Qatar Unified App — V36 RC1

**Release candidate — do not deploy before the security and acceptance gates pass.** Built on the supplied V35 source package. No GitHub or production Firebase changes were performed by the assistant.

## 1. GitHub first
1. Open the existing `bswa-qatar-unified-app` repository in GitHub Desktop. Fetch origin. Ensure the V35 `main` working tree is clean and the `v35.0.0` release is preserved.
2. Switch to `development/v36` (create it from `main` and publish if it does not exist). Do not overwrite unreviewed collaborator changes.
3. Extract this ZIP outside the repository. Copy the contents of the inner `BSWA_Qatar_Unified_App_V36` folder into the existing checkout. Retain the repository's `.git` directory and reconcile any custom `.gitignore` entries. Do not copy real backups, credentials, dependencies or emulator data.
4. Review the Changes tab. Commit `V36 RC1 - Approved updates and settings/help redesign` and Push origin. Do not merge yet.

## 2. Security tests (PowerShell in the repository root)
```powershell
Test-Path .\firebase.json
npm.cmd install --no-save firebase @firebase/rules-unit-testing firebase-admin
firebase.cmd emulators:exec --project demo-bswa-v33 --only firestore "node tests/run-v36-rules-tests.mjs"
```
Expected: `PASS all four V36 security suites` and exit code 0. Negative-test permission denials are expected; failed assertions, compile errors or unexpected denials are blockers. The V36 runner supersedes the V35 runner for this release because new approval writes require identity snapshots. The new tests were authored and syntax-checked but not run in Firebase emulator here. Never point them at live data.

## 3. Functional local test
```powershell
firebase.cmd emulators:start --project demo-bswa-v33 --only auth,firestore,hosting
```
Keep it running; in a second PowerShell in the same repository:
```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9099'
node tools/seed-v34-emulator.mjs demo-bswa-v33
```
Open `http://localhost:5000/?emulator=1` in a private browser. The synthetic accounts and password are documented in START_HERE_V34.md. Link the demo editor and admin to valid synthetic directory members using Access Manager, then use **Verify approval identity** there. Ensure the account and member match; verify the actual name, unit, responsibility and grade. A changed canonical profile or roster revision invalidates the verification for NEW approvals; reverify after the change. Old approvals remain historical records. Do not import live backup files into the demo environment. See TESTING_CHECKLIST.md. Stop the emulators with Ctrl+C.

## 4. Only after successful tests
Review diffs and the remaining limitations in QA_V36.md. Obtain acceptance of release scope. Create a pull request from `development/v36` to `main`; review and merge. Switch Desktop to main and pull. Take and validate a fresh production operational backup and keep it private. Deploy only from the reviewed main checkout, after confirming the project ID. Use a fresh PowerShell with no emulator environment variables. See DEPLOYMENT.md. No data restore/reset or finance activation is part of this update. Verify the live website and actual devices before tagging `v36.0.0`. Do not assume V35 rules rollback is safe after new approval writes.
