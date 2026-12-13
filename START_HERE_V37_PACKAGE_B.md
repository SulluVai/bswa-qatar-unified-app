# V37 Package B — recovery rehearsal and production review (not a release)
Apply over Package A, whose core and security suites passed in the user log. Stop the emulator, extract this patch at repository root and overwrite matching files. Keep `.git`, private library files and existing dependencies. No client runtime or Firestore rules have changed. Both deployment guards remain active. Do not merge main or deploy.

Run separately in PowerShell:

```powershell
node tests/run-v37-package-b-core-tests.cjs
firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v37-package-b-rules-tests.mjs"
node tools/v37-full-stage.cjs --stage
```

The second command clears disposable demo data, including the new synthetic recovery fixture. Preserve any local test data beforehand. It does not use production. It tests actual emulator transactions through the existing rules-unit-testing privileged fixture, not the workstation Admin SDK adapter. If required, restart the emulator with `firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting`.

## Protected recovery
The workstation planner compares trusted same-project complete operational backups. It reports eligible missing recorded Help Center article/ticket versions and original ticket screenshots, identical, conflicts, blocked and other protected records. It requires identical existing parent records, validated revision/owner/timestamps and screenshot shape. A plan binds the canonical input hashes; hashes do not authenticate the backup. Never use an untrusted backup. The plan is private and contains paths; keep all input/output under ignored `private/` or outside the repo. It does not reconstruct missing revisions or alter any existing record. Finance transactions, receipts/signatures, access grants, account data and all other protected records remain outside this recovery tool. Existing V34 trusted finance recovery tool is unchanged and not authorized for use by this patch.

Example (replace filenames with actual trusted backups):

```powershell
node tools/v37-protected-recovery.mjs plan "private/source-backup.json" "private/target-backup.json" "private/Recovery_Plan.json"
```

Offline planning can compare two production backups without contacting Firebase. Applying is **demo only** (both input project IDs must be demo-bswa-v33); both maintenance locks required. The target parent and absence of each record are rechecked in one transaction, with an audit record. Maximum 100 creates and 5 MiB of serialized source data per transaction; no automatic splitting. Conflicts or blocked records stop the entire rehearsal. Production credentials and production endpoint are not accepted. Optional workstation rehearsal requires existing `firebase-admin` dependencies (not bundled; see original V34 developer recovery tooling). With a running local emulator and reviewed plan from demo backups only:

```powershell
$env:FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"
node tools/v37-protected-recovery.mjs rehearse "private/demo-source-backup.json" "private/demo-target-backup.json" "private/Recovery_Plan.json" --confirm=DEMO-RECOVERY
Remove-Item Env:FIRESTORE_EMULATOR_HOST
```

This optional command changes only the explicitly selected demo database. The new synthetic integration test provides a simpler rehearsal; do not need to run the optional command to verify the package. Never run the old finance recovery tool in production as part of this checkpoint.

## Historical finance
A private multi-period manifest supplies explicit month-specific roster and ledger backup paths relative to that manifest. Each requested unit/month is evaluated independently using the existing historical audit; unknown targets remain unknown, missing evidence is reported, cross-project or reset-epoch evidence is blocked. No historical balances inferred from present-day records. Example private manifest:

```json
{"schema":1,"projectId":"bswa-a739f","periods":[{"unit":"main","month":"2026-11","roster":"november-roster-backup.json","ledger":"pre-reset-ledger-backup.json"},{"unit":"main","month":"2026-12"}]}
```

```powershell
node tools/v37-historical-finance-batch.mjs "private/Historical_Finance_Manifest.json" "private/Historical_Finance_Batch.json"
```

Results are provisional and require historical evidence. No real historical backups were available for this checkpoint. Non-atomic snapshots are not proof of completeness. Existing financial data is unchanged.

## Production review
65 explicitly hashed public assets and exact Firestore rules staged locally under ignored `v37-full-review-stage/`; no private library HTML, credentials, backups, or deployment configuration. Stage is for review only, not release. Extra or changed staged files are rejected. `--check` verifies; no deploy option exists. Current runtime still requires local emulator for new cloud workflows. The superseded limited release remains blocked. Do not deploy this review folder or remove the guards.

## Evidence and remaining blockers
Node 22.16.0: inherited Package A core runner, new recovery/finance synthetic tests, staged hash checks and tamper rejection passed. Firestore rules unchanged byte-for-byte. New actual emulator integration test is supplied and syntax checked, not executed in this environment. The real Admin SDK adapter is not tested here. Original book distribution rights and authorized source editions are still needed; PDF/audio/covers and full production cloud runtime activation remain incomplete. Real historical finance evidence and protected production recovery (including finance and historical receipt confirmations) are still needed. Full RC1 cannot yet be declared. No production changes made.
