# Dev5 QA — verified in isolated development environment

PASS: new personal state validation, allowed fields, roundtrip, revision comparison, UTF-8 size bounds (`tests/v37-dev5-sync.test.mjs`).
PASS: original Dev1–4 source checks, book text/cover SHA-256 parity, deployment guards and GitHub exclusions.
PASS: existing finance core, maintenance core, and legacy access regression tests.
PASS: isolated Chromium library regression: 3 home cards, 7 cover images, Banglish search, language independence, themes, bookmarks, guest restriction, mobile grid, local syllabus add and completion; new save/restore using **mocked** revisioned cloud transport and actual client state validator (`tests/v37-dev5-library-browser.py`).
PASS: JavaScript syntax checks for new modules and rule test script.
PENDING: Firestore rule compilation and execution, existing four emulator suites with new rules, live auth and actual cross-browser emulator sync. Firebase CLI/dependencies not available in this environment. New test file supplied. No claim of real cloud connection or production readiness. No new comprehensive app regression or actual hardware checks.
PENDING: Central library and admin roles, catalogue publication rights, automatic sync/conflict handling, backup and deletion/privacy lifecycle, support/help admin, full search and PDF scope, receipt signatures.
