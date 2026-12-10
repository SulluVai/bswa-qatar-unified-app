# V33 finance architecture, acceptance and activation reference

**Existing production status (8 December 2026): already activated and operational per user tests.** The cutover steps below are historical guidance for a new environment only; do not repeat them on the live project.

## Architecture and important decisions

The old `FINANCE` and `RECEIPT_COUNTERS` JSON payloads cannot enforce individual approvals securely. V33 adds separate `financeV33Transactions`, `financeV33Counters`, `financeV33NotificationReads`, and protected configuration documents. The Admin explicitly registers actual কর্মপরিষদ সদস্য accounts in the finance approval screen; a self-editable membership grade is not trusted as authorization. Registration does not automatically follow grade changes: Admin must maintain the list. At least one verified account is required. Admin role alone does not confer approval power. Any registered council member may approve or edit pending expense requests; selected recipients receive notifications, and one approval resolves all pending requests. Self-approval is permitted. An approved expense edited by a council member returns to pending. Admin alone can soft-delete expenses with an audit reason; history stays in the record. The structured document contains its immutable audit entries, validated by the accepted Patch 2 server rules. Revision limit is 80 changes per record; no silent history pruning.

Cash accounting includes paid expenses even while pending/rejected, but approved-expense report totals include approved paid items (plus applicable historical data). Unpaid approved expenses can be marked paid without changing approver. Soft deletion removes the transaction from active totals; confirm any cash reversal separately before deleting a real paid expense. Internal transfers are derived from the source transaction; no duplicate mirror write is required. Receipt sequence counters are allocated atomically; historical receipt floors are read before cutover. Historical data is not automatically migrated, re-approved or deleted. A malformed/duplicate/unnumbered legacy receipt blocks activation. Backdated new entries and historical manually compiled reports should be reconciled before relying on historical totals.

New signed-in finance writes are blocked before activation; guest local demo is not the live ledger. After activation, old clients cannot write to the original finance ledger/counters. Activation cannot be reversed through the application. The existing backup exports new structured collections and audit records after activation, but its browser restore intentionally skips them; restoring them requires a controlled administrator recovery procedure. Keep secure backups. No claim of full disaster-recovery support.

## Required staging acceptance

Use synthetic data and a separate demo/staging Firebase project. Do not point testing to production.

- Compile rules and run `tests/firebase-rules-v33.test.mjs`. Verify authenticated requester, council and admin paths and deny unauthorized direct writes, forged actor IDs, audit modification, counter bypass and hard deletion.
- Test actual live-style app sign-in, registry creation, activation, two-device synchronization and notification read markers. Verify selected recipients receive approval requests and other council accounts can act when authorized. Test simultaneous approvals and duplicate submissions. Test registry removal, requester/approver deletion/rejection, pending edits, resubmission, self-approval, approval after editing and mark-paid.
- Test old finance clients/legacy write rejection, all units' permissions, malformed counters, normal receipts, upstream transfers, quick contributions, totals, report CSV and PDF. Compare before/after historical balances and receipt sequences using a synthetic copy. Check historical reporting after activation and cross-device behavior. Test backup export and document the recovery procedure. Check notification deep links and guest isolation.
- Verify admin holiday override permissions and actual cloud synchronization; test delete one year, delete series, edit titles/date, other users cannot write overrides.

## Cutover (only after successful acceptance)

1. Take a fresh complete backup and keep V32 and existing rules securely. Confirm all units and devices synced; stop concurrent edits during cutover. Resolve any open finance conflicts or counter irregularities. Review unit registry and unknown historical scopes.
2. Deploy the tested rules and Hosting together under an agreed maintenance window. Deployment is not performed by this package. Do not use Hosting-only update for full finance functionality.
3. Admin opens Unit Management → Finance → Expense approvals → Setup. Explicitly register each eligible signed-in council account and its display name, verify the selection, and save it. Check all users have the intended unit access. No automatic promotion based on backup names.
4. After verification, click Activate finance approvals. The server transaction records receipt floors and activation time. Compare all balances and receipts, test low-risk synthetic workflow in staging first, and reopen devices on V33.
5. Do not deploy V32 rules or simply restore the old backup after activation; that would undermine the approval system. A rollback after activation requires a controlled finance reconciliation/migration plan, not a Hosting rollback alone.

## Verification status

Core JavaScript and mocked browser tests passed in the original development work. Both Firestore emulator suites passed with Patch 2 on 7 December 2026 in the user environment; the user subsequently confirmed synchronization and all 11 live finance acceptance checks on 8 December. The broader staging checklist above is not certified complete; concurrency, disaster recovery and all-role/all-unit coverage remain unverified. No exhaustive security or persistence guarantee is made.
