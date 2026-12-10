# V34 controlled finance recovery (trusted administrator workstation)

Ordinary browser restore cannot safely replay immutable approvals or counters. The new `tools/recover-finance-v34.mjs` script is a narrowly scoped missing-document recovery path, not a general restore-over-existing-ledger tool. It requires the same activation configuration and archive generation already installed in the target; it refuses to reactivate finance or restore a reset generation. It will not overwrite existing transactions, lower counters, recreate authentication accounts, restore legacy ledger/configuration, or erase records. It validates amounts, dates, categories, audit history continuity and receipt uniqueness against the live and saved rows, and recovers missing transactions, missing read markers and safe counter advances in one transaction (maximum 400 writes plus log). Existing differing transactions are reported and skipped. Complex recovery, cross-generation restore, full database disaster recovery or larger batches require separate review.

The backup must be trusted and privately retained. The script uses Firebase Admin SDK, which bypasses security rules, and therefore must never be placed under `public/` or run by regular users. No service-account credentials are bundled. Use appropriately authorized Application Default Credentials on a trusted workstation for production only after isolated tests and explicit approval. Do not paste secrets into chat. Both V34 server maintenance locks must be enabled; all other administrators should stop writes. Save an additional full backup before any repair.

Local emulator dry-run (after seed, test transactions, both locks and export of a trusted emulator finance-only or complete backup):

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
node tools/recover-finance-v34.mjs "C:\path\to\demo-backup.json" demo-bswa-v33
```

A dry run does not write. After reviewing counts and verifying the backup, an explicit emulator-only repair test can use `--apply --confirm=RECOVER-demo-bswa-v33`. Confirm recovery result, retained receipt sequence, approval history and cross-device readback before releasing maintenance. Do not alter production data to simulate missing records. The script has been syntax-checked but no Admin SDK integration test was executed here. It is not production approved.
