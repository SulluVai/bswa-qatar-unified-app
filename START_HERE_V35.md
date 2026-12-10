# BSWA Qatar Unified App — V35 release candidate

9 December 2026. Based on the user's accepted V34 Complete source. This is a full application archive (not a patch). All new server permissions must pass the isolated emulator before production deployment. It is not a claim of production readiness. No production data or real backup has been restored, embedded or changed.

## Required pre-deployment check (PowerShell)
Extract to a separate directory. Open PowerShell in the inner `BSWA_Qatar_Unified_App_V35` folder containing `firebase.json`.

```powershell
npm.cmd install --no-save firebase @firebase/rules-unit-testing firebase-admin
firebase.cmd emulators:exec --project demo-bswa-v33 --only firestore "node tests/run-v35-rules-tests.mjs"
```

Expected: `PASS all four V35 security suites` and script exit code 0. Permission-denied logs from negative assertions are intentional. Stop on an assertion failure or expression limit error. The new tests have not been run against a Firebase emulator by the author of this release.

Then launch locally:

```powershell
firebase.cmd emulators:start --project demo-bswa-v33 --only auth,firestore,hosting
```

In a second PowerShell in the same directory:

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9099'
node tools/seed-v34-emulator.mjs demo-bswa-v33
```

Open `http://localhost:5000/?emulator=1`. Synthetic credentials are in START_HERE_V34.md. Test the new workflows in QA_V35.md. Shared report links generated in this emulator carry `?emulator=1` and must never be opened on the production domain. Do not import the production backup.

## Production deployment — only after tests pass
Keep V34 Complete as the rollback source. Make a fresh operational backup on the live website immediately before deployment, close other editing sessions, stop the emulator and clear emulator environment variables. Deploy both Hosting and rules to the existing project; no restore, activation, or reset is required.

```powershell
Remove-Item Env:FIRESTORE_EMULATOR_HOST -ErrorAction SilentlyContinue
Remove-Item Env:FIREBASE_AUTH_EMULATOR_HOST -ErrorAction SilentlyContinue
firebase.cmd deploy --project bswa-a739f --only firestore:rules,hosting
```

Open `https://bswa-a739f.web.app/` and refresh (Ctrl+F5). Verify user access, finance permissions and report sharing with real authorized users before wider use. If rules fail to deploy, do not deploy Hosting alone. Do not restore V34 rules blindly after V35 creates new protected records or uses extended share links. Preserve all records and investigate a controlled rollback.

## New data and compatibility
- Finance continues using the existing V33 ledger and V34 epoch locks. Exact category ঊর্ধ্বতন এয়ানত is exempt on new submissions; no council identity is falsely attributed. Paired transfer receipts and paid/unpaid projection are unchanged. Existing historical approvals are not changed. Transfer topology cannot be edited from ordinary to mirrored or back.
- `reportShares` uses optional `commentsEnabled` (default true for existing links), expiry bounded by server rules, owner-only revocation and snapshot data. Revocation cannot erase a recipient's previously downloaded or copied report. Public comments are not rate-limited; avoid public posting of links.
- `unitReportApprovals` is append-only except authorized revocation. Registered editors of that unit and admins may attest a rendered monthly report snapshot without a request. Displayed approval depends on exact current printable content; changed content requires new approval. The record is internal authenticated attestation, not a legally certified digital signature. The client computes the snapshot/digest; the rules bind identity, scope and immutability, not independent recomputation of all report aggregates. A language/layout change may also require new approval. Combined/all-unit and annual reports do not support direct approval.
- Complete backup includes new approvals and shared report comments/links. They are export-only in the normal browser restore, to avoid replaying or forging protected audit records. Treat backup files as private because they may contain active share tokens. Controlled recovery of these collections needs separate administrator review.
- V34 reset, maintenance, historical records, calendars, user accounts and existing reporting criteria retained. No automatic import. Hijri remains deferred.
