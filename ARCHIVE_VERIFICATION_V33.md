# Archive verification — 8 December 2026

- Original ZIP and Patch 2 ZIP integrity passed; original manifest file hashes matched.
- Accepted patch files copied byte-for-byte. SHA-256 rules: `680a560d2d950d87d8c84d49c7dafd913e328c1b7ff46148dc5e5b22a708db24`.
- Additional test SHA-256: `8a839b25e4a73028728643bac1d0e31a846a4387f73d25023bff93fb624eca4a`.
- All public and developer files unchanged; original test suite unchanged. No private operational backups or node_modules bundled.
- Standalone JavaScript syntax checks: 20 passed.
- Local regression tests rerun:

```text
tests/finance-v33-core.test.mjs: PASS
PASS finance core: multi-approver, self-approval, role denial, edits, approval identity, rejection/resubmission, payment, deletion history, notifications, transfer projection, receipt floors
tests/v24_access_regression.cjs: PASS
PASS: legacy, mixed View/Edit/None, per-unit storage and Viewer enforcement
```

Firebase emulator and live checks were not repeated in this archive operation. Prior user-reported results are documented in QA_V33.md.
