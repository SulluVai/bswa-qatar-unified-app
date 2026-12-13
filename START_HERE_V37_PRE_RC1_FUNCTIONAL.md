# V37 pre-RC1 functional completion checkpoint — 13 December 2026
**Local testing only; NOT RC1 and NOT production-approved.** This complete package incorporates Dev16, the verified startup patch, and two additional functional work items. No reduced production scope has been approved. Keep V36 live. No remote repository or Firebase production change performed.

## New functionality
1. Global search now includes an explicit **Search authorized records** action in local emulator mode. It reads the server, only the current registered account's allowed unit collections, and (where active) current-epoch finance receipt references. It includes member names, programmes, committee entries, published library metadata and published Help article titles. No member phone, email, financial amount, ticket body, private library reading state or personal report is indexed. Results are transient, capped at 50 displayed results, clear on session/permission change and on dialog close, and open a relevant section rather than the exact record. A failed read or overflow fails closed. Actual Firestore/browser acceptance and finer-grained navigation/coverage remain pending.
2. An offline historical contribution audit CLI compares a historical same-month roster snapshot with a later same-project operational backup. It uses only explicit month-specific targets, counts observed contribution receipts by stable person ID, marks missing targets as unknown (not zero), lists unmatched receipts, blocks duplicate receipt numbers and refuses finance-epoch resets rather than guessing historical balances. It records input SHA-256 hashes, performs no Firebase calls and never writes source files. This is a provisional evidence review, not a historical ledger migration or authoritative final balance. Actual historical backups are needed and were not processed for this checkpoint. It deliberately rejects absent legacy evidence and epoch resets.

## Installation (private ZIP)
Stop the emulator. Keep a local copy of your checkout, including .git, private data and local dependencies. Extract the private ZIP and copy the contents of its top-level folder over the existing development/v37 checkout. Do not copy the private ZIP or its two excluded files to GitHub. Do not restore production backup records to the production project for testing.

Run individually:
```
node tests/run-v37-pre-rc1-core-tests.cjs
firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v37-pre-rc1-rules-tests.mjs"
firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting
```
Open http://localhost:5000/?emulator=1. Hard refresh. Sign in with synthetic local test accounts. Search from Ctrl+K using at least two characters; verify permitted member/programme/receipt results, no cross-unit results, account change clears results, and navigation opens relevant sections. Test with different access levels. The new emulator security test is supplied but was not run in the packaging environment (Firebase CLI/dependencies unavailable). The core suite ran with Node 22.16.0; 20 checks passed including new synthetic tests, original book hashes and previous startup tests. Full end-to-end testing not performed. No Firestore rules changed.

## Offline finance audit (optional; do not use live credentials)
Use complete backup JSON files, not partial or selected-unit backups. The historical roster snapshot must be dated in the audited month and the ledger snapshot must be at least as recent. Example (substitute your actual local filenames and month, and keep output outside repository):
```
node tools/v37-historical-finance-audit.mjs "C:\Private\historical-roster-backup.json" "C:\Private\ledger-backup.json" main 2026-11 "C:\Private\Historical_Contribution_Audit_2026-11.json"
```
Amounts are integer QAR minor units. Divide by 100 for QAR. Output is private and refuses to overwrite an existing file. Unknown targets, unmatched receipts and provisional dues require administrator review. A roster snapshot is not proof of membership for the entire month. The tool does not resolve missing evidence, modify the finance ledger, reconstruct reset epochs or restore data.

## GitHub
Use development/v37. Source ZIP excludes private/v37-library-data.json and public/v37-local-library.html. Preserve .git; review all changed files before committing, including local output exclusions. Do not merge or deploy. Guard still exits nonzero. Never commit audit outputs, backups, credentials or private books. The source-only core suite intentionally skips private-content hash validation if those files are absent.

## Outstanding gates
See V37_SCOPE_STATUS.md and PRE_RC1_CHECKPOINT.md. The full cloud library/structured syllabus/reader, content rights, Access Manager integration, real multi-device sync, complete record search and record navigation, programme and finance export parity, signature/receipt notifications, historical reconciliation with verified original evidence, administrator restoration, help category/revision/attachment workflows, full real-device accessibility and acceptance remain incomplete. No production deployment configuration released. Do not label this package RC1.
