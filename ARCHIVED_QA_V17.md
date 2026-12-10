# BSWA V17 receipt hotfix — QA

## Source and backup findings
- Snapshot dated 2026-11-23: `unitData/wakra-a/.../RECEIPT_COUNTERS` had revision 183 with payload `{"2026|wakra-a":1}`.
- One corresponding Wakra-A income transaction in the finance record has receipt number `BSWA-2026-WAKRA-A-00001`.
- Open sync issue for a registered editor is `Missing or insufficient permissions.`. No live Firestore logs or deployed rules were provided, so the exact authorization failure cannot be confirmed from the backup.
- Root of repeated writes confirmed in V16 code: `ensureReceiptNumbers()` unconditionally saved counts, while bridge's `old=arr(key)` read a counter object as `[]`.

## Local tests
- `node --check` passed for bridge/runtime/service worker.
- `node tests/receipt_hotfix_v17.cjs` PASS: unchanged read/print causes no writes; new receipt causes one write; limited-unit editor retains other units and cannot modify unauthorized ones.
- Existing `tests/regression_v16_browser.py` PASS after patch: module navigation, member and committee behaviors and no browser JS errors.
- Embedded Base64 unit module matches `developer/BSWA_Unit_Module_Source_V16.html`; monthly module remains unchanged.
- Firestore Security Rules are byte-identical to V16.

## Not verified
- The deployed Firestore Rules, actual account permissions at the moment of denial and the pending browser-local queue.
- Multi-device simultaneous receipt numbering; V17 is a no-op-write hotfix, not a centrally sequenced receipt issuance system.
- Restoration of backups and live receipt issuance are intentionally not performed.
