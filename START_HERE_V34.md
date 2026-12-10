# BSWA Qatar Unified App — V34 expanded implementation

8 December 2026 · Baseline: V33 Corrected / accepted Patch 2, then original V34 UI build.

**Test release, not yet approved for production.** This package implements the remaining major administration workflows with a new security-rule extension. It is not a claim that every proposed UI detail or full Firebase security integration has passed. No production database changes have been made. Do not deploy or reset live records before completing the isolated tests below.

## 1. Security checks (Windows PowerShell)

Extract to a new directory. In PowerShell change to the inner `BSWA_Qatar_Unified_App_V34` directory containing `firebase.json`.

```powershell
Test-Path .\firebase.json
npm.cmd install --no-save firebase @firebase/rules-unit-testing firebase-admin
firebase.cmd emulators:exec --project demo-bswa-v33 --only firestore "node tests/run-v34-rules-tests.mjs"
```

Stop on any failed assertion, expression limit, compile or permissions error. The three suites clear the **isolated emulator**. They must never be directed to the production project. Expected final output: `PASS all three V34 security suites` and exit code 0. Intentional denied writes in negative tests are expected. Java 21 and Firebase CLI from your previous setup can be reused.

## 2. Real local app with synthetic accounts and members

```powershell
firebase.cmd emulators:start --project demo-bswa-v33 --only auth,firestore,hosting
```

Keep the above window open. In a second PowerShell window in the same app directory:

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9099'
node tools/seed-v34-emulator.mjs demo-bswa-v33
```

Open `http://localhost:5000/?emulator=1` in a private browser window. Log in using `admin-v34@example.test` or `council-v34@example.test`, `editor-v34@example.test`, `viewer-v34@example.test`. All four synthetic accounts use password `V34-demo-only-2026!`. These are demo credentials, never production credentials. The seeder refuses non-loopback hosts, production projects and overwriting existing accounts. It has not been executed in this environment. Do not import the real backup into the emulator. `Ctrl+C` stops the emulator. See QA_V34.md for test steps.

## 3. New admin workflow

Account icon → System Management. Re-enter admin password to apply system or finance write lock. Export a fresh complete operational backup **after locking**, and select that file in System Management before a protected operation. The app compares backup contents against server finance, configuration and roster documents. Finance reset uses `RESET FINANCE`; bulk member operation uses `MANAGE <unit-id>`. Confirmation is required. The system logs the operation and switches generation atomically. Review in the emulator before touching production. All finance writes, including admin, are blocked while finance lock is active; general maintenance blocks non-admin operational writes, not administrator recovery writes. The existing Website Management notice/access screen is separate.

Finance reset archives previous transactions and read histories by generation, including old legacy ledger entries in the V34 working view. It does **not** physically delete them or restart receipt numbers. Existing manual report figures are not automatically cleared. Do not use V33 after a reset: it will show archived rows and cannot post in the new finance generation. Membership clear archives primary members (optional well-wishers) out of active directories while preserving IDs and prior history; account and committee records remain. Bulk transfer blocks linked accounts, current committee appointments, active affiliations and duplicate IDs; resolve these individually first. Operations never run automatically.

## 4. Finance recovery

Read FINANCE_RECOVERY_V34.md. Trusted administrator workstation recovery is distinct from browser restoration. Normal browser restore excludes protected structured finance and maintenance records; scoped exports are available. Recovery is dry-run first and requires explicit privileged credentials and both maintenance locks. Do not attempt on production without successful emulator verification and a reviewed recovery plan.

## 5. Production gate

Only after all security suites and functional emulator acceptance pass, create a fresh production backup and use controlled deployment of both rules and Hosting (unlike the first UI-only V34 package). Proposed commands, **not to run yet**:

```powershell
firebase.cmd deploy --project bswa-a739f --only firestore:rules
firebase.cmd deploy --project bswa-a739f --only hosting
```

Do not restore a backup merely to deploy. No live reset is required. Before any reset, verify all clients have V34; after a reset, V33 hosting rollback is not compatible with the new generation. Keep the original V33 archive separately.
