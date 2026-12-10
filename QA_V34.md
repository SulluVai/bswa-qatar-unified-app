# V34 expanded test package — QA record

## Executed locally (no production connection)
- 40 public, embedded, test and tool JavaScript/MJS syntax checks passed in the latest check (additional test runner also checked at packaging).
- Embedded monthly and unit module bytes match developer source.
- `node tests/finance-v33-core.test.mjs`: PASS (existing approval transitions, deletion protections, receipts, transfers, notices).
- `node tests/v24_access_regression.cjs`: PASS (legacy and explicit per-unit access).
- `node tests/v34-maintenance-core.test.mjs`: PASS (lock prerequisites, generation changes, archive, deactivation, transfer, history and dependency blockers).
- `python tests/v34_browser_regression.py`: PASS (simulated V33 calendar/report/personal PDF/maintenance, V34 About, account shortcut, expense form, mobile directory and person editor).
- `python tests/v34_backup_preview.py`: PASS (tabs and preview validation; no real restore).
- `python tests/v33_finance_browser.py`: PASS (mocked expense workflow).
- ZIP integrity and release manifest hashes checked at packaging.

## Required, not yet executed
- All three security integration suites in real Firebase emulator; rules were changed and must compile and pass. The emulator download host could not be resolved in this environment. Previous V33 Patch 2 passes do not validate V34 rules or the new maintenance workflows.
- Synthetic seeder, end-to-end finance reset, backup server comparison, admin password, general/finance lock and unlock, archived records, old V33 client denial, stale offline roster queue, admin and regular user, all scope-specific exports, recovery dry-run/apply in emulator, concurrent sessions, actual receipts, mobile, English/Bengali and light/dark. Some new maintenance controls use mixed bilingual/English labels and need localization review.
- No full application security audit, physical-device or live production acceptance. No production data modification or reset performed. Private operational backup not included or restored.

## Acceptance checklist
1. Run `tests/run-v34-rules-tests.mjs` through isolated emulator. Require exit code 0 for all suites; stop on failure.
2. Seed synthetic accounts and log in with admin/editor/viewer/council; verify current data and separate permissions.
3. Test unified income, contribution, expense, self-approval, rejection/resubmission, upstream transfers, receipt printing/sharing, cross-device updates and reports before reset.
4. Verify directory Auto/Table/Cards, details, phone selection, editor cancel guard, account shortcuts, About editing, website notice/recovery, no Hijri changes.
5. Admin locks finance, exports complete backup, chooses it and archives finance. Verify no current working rows, unchanged receipt counters, earlier audit remains in backup. Verify old generation writes fail. Unlock and submit new expense through council, with next receipt sequence. General lock must block editor/viewer updates and allow admin recovery. Keep old V33 client out after reset.
6. In isolated test, use primary unit with no dependency blockers for bulk archive/deactivate/transfer; test blockers for linked accounts and affiliations, verify historical counts and other units remain. Check old queue cannot replay after reset. Verify legitimate new-generation roster edit after unlock.
7. Export all backup types and run trusted-workstation recovery dry-run and controlled missing-record test only in emulator. Never deploy a recovery tool in Hosting. Confirm backups cannot overwrite protected or stale generations through browser restore.
8. Test both languages, themes and physical phones. Obtain acceptance before production. If any step fails, keep V33 baseline until corrected.
