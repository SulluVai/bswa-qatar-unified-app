# QA — V37 Dev 1

Baseline: supplied V36 RC1 package, accepted V36 status reported by user. Source and live GitHub main may differ; no direct repository or production inspection.

## Local checks
- Node syntax of 21 inline JS scripts; both embedded module source byte parity. External new JS syntax checked. Exact source checks available in tests/v37-source-check.cjs.
- Three core suites (finance-v33-core, v34-maintenance-core, v35-finance-core) passed; v24 access regression passed.
- `tests/v37_browser_regression.py` passed with network blocked and mock cloud, including existing V36 scenarios, Student/General classic two-page A4, new centered date strip and icon, programme seven columns and A4 landscape rendering (isolated print markup), detailed list and missing attendance, 35 synthetic collection rows including excess amount, bilingual aliases and digits, no uncaught errors. A final explicit finance guard was added after this run; source checked, not independently emulator-tested.
- `tests/v37_library_preview.py` passed synthetic catalogue, alias search, Sepia, syllabus section/item editing, completion. Browser policy prevents real localhost navigation in this environment; test-only gate and random ID generator were substituted. VM test confirms preview exits on nonlocal hosts and no-emulator localhost URLs. Actual local emulator preview not tested here.
- `firestore.rules` byte-identical to V36. No new cloud writes, security schema, migration or restore.

## Limitations / release blockers
- Dev 1 is not a complete V37 release. See V37_SCOPE_STATUS.md. Do not deploy or merge to main. No production credentials or records were used.
- Firebase CLI/emulator security tests and actual account, sync, finance freshness, roles, real PDF print/share and end-to-end browser acceptance must run locally. Tests used synthetic/mocked data; backend not proven. Final guard blocks if authenticated finance runtime absent/inactive/not ready/locked/offline; does not itself prove server freshness.
- New collection report uses current roster and existing pledge lookup (including V36 fallback to current pledge if historical commitments missing). It is not a certified historical statement. Verify totals, transfers, historical records and access with controlled synthetic data. No changes to receipt numbering or approval data.
- New print options use browser print/save PDF, not a unified download/share pipeline. The new calendar can span pages with long entries; stress testing and bilingual typography required.
- Help/Settings page overlay uses existing top bar, but full native routing/accessibility review pending. Library preview local-only and memory-only, no real content or roles, not a production feature. Book rights and full text quality are unverified. Audio held.
- Shared search relies on limited dictionary + single-edit Latin matching, not comprehensive Banglish transliteration; false-positive/negative and large dataset testing required. No global private index.
