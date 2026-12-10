# V33 RC1 QA — 7 December 2026

Passed 26 JavaScript syntax checks, exact embedded source equality for both modules, unchanged Personal Report source, Firebase rules/configuration, backup module and shared-report page comparison with V32. ZIP integrity checked on packaging.

Passed `node tests/v24_access_regression.cjs` (legacy, mixed View/Edit/None, per-unit storage and viewer enforcement).

Passed `python tests/v33_browser_regression.py` in headless Chromium (isolated synthetic fixtures; external requests blocked; no uncaught errors):
- Home calendar four views, type filter, legacy fallback, private filtering, ICS all-day and Qatar timed conversion.
- Fixed/tentative holidays, second Tuesday Qatar Sports Day 2027, seven Bangladesh days, holiday filter, default social links, guest bell hidden.
- Maintenance notice, visitor overlay, trusted admin login route, bypass and Live reopening simulation.
- Signed-in bell, local read actions and services-first drawer.
- Student and General classic print DOM rendered as two A4 pages each; Personal Report calendar and input updates, planning and progress.
- Programme aggregate, missing attendance, manual additions, selected/annual months, historical reconciliation, print source and planning cleanup.
- Unit calendar Saturday-first, four views, announcement save, attendance/programme exclusion, filter, mobile-width rendering.

Not tested: real Firebase authentication/writes, server-enforced expense approval (not implemented), cross-device cloud notification delivery, full live deployment, native mobile PDF sharing, dense unit report pagination, all language and theme combinations, every holiday override or every export. Do not interpret isolated tests as production acceptance. Prior V32 receipt-sequence historical test mismatch remains outside current scope; old tests and readmes retained for reference.
