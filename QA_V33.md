# V33 QA and acceptance — updated 8 December 2026

## Original development verification (7 December)

- 32 JavaScript syntax checks for standalone files, inline scripts and new JS test files; embedded Personal Report and Unit HTML byte equivalence checked.
- `node tests/finance-v33-core.test.mjs`: passed pure transitions, recipient validation, self-approval, denied unauthorized actions, edit/reject/resubmit/approve, actual approver, paid flag, protected history projection, notifications, transfer and receipt floor logic.
- `node tests/v24_access_regression.cjs`: passed existing legacy, mixed View/Edit/None, per-unit storage and Viewer enforcement tests.
- `python tests/v33_browser_regression.py`: passed Home calendar/filter/privacy/ICS; exactly nine built-in holidays, Qatar sports rule; mock overrides (annual deletion, series edit, single sports date); guest notification visibility, social links, simulated maintenance recovery, service-first menu, Personal Report daily navigation and planning, Student and General two-page A4 print DOM, monthly programme totals/manual/historical reconciliation, planning cleanup, unit calendar four views/announcement and statistics, mobile-width rendering; no uncaught errors in tested scenarios. All external requests blocked.
- `python tests/v33_finance_browser.py`: passed mocked form select-all, submission, council approval, approver display, mark-paid and admin-only deletion controls. Not a server security test.

## Patch 2 acceptance — user environment

The original rules and Patch 1 exceeded the Firestore 1,000-expression evaluation limit. Patch 2 was applied to the V33 folder and both emulator suites completed successfully on 7 December 2026, as evidenced by the supplied PowerShell transcript:

- `PASS emulator finance and holiday permission tests` — exit code 0.
- `PASS extra income, counters, transfer, query and approval tests` — exit code 0.

The permission-denied output during the successful runs occurred in negative test cases. This is not an exhaustive security audit. The user then supplied a production diagnostic showing `active: true`, `ready: true`, `error: ''`, `councilReady: true`, `activatedMonth: '2026-12'`.

## Production finance acceptance — user reported 8 December 2026

All 11 checks passed:

1. Income collection
2. Contribution collection
3. Expense submission
4. Approval notification to কর্মপরিষদ সদস্য
5. Expense approval
6. Self-approval by কর্মপরিষদ সদস্য
7. Expense rejection and resubmission
8. Internal financial transfer
9. Receipt printing and sharing
10. Cross-device synchronization
11. Financial report accuracy

Acceptance is for the tested finance workflows. No independent live environment access or exhaustive security review was performed. Full disaster recovery, concurrent edge cases, all roles and units, full bilingual/dark-mode and unrelated end-to-end functionality remain unverified. The original development backup review was read-only; no production backup contents are included.

## Archive consolidation

Exact Patch 2 files incorporated without alteration; all public and developer application files unchanged. Manifest hashes regenerated and verified. Original core and access tests and JavaScript syntax checks rerun as recorded in ARCHIVE_VERIFICATION_V33.md. The Firebase emulator was not rerun during this archive operation; the recorded passes are from the user's prior test output. No production writes, deployment or restore performed during consolidation.
