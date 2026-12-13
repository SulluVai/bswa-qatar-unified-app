# QA — V37 Dev2

## Tests actually executed
- `node tests/v37-source-check.cjs`: PASS (embedded source byte parity, search checks, off-host preview gate).
- `node tests/v37-dev2-source-check.cjs`: PASS (six original book text and image hashes; unchanged source titles/authors; no enabled audio or unavailable PDFs; git-ignore/deploy guard).
- All inline JS scripts and bridge Node syntax: PASS.
- `node --test tests/finance-v33-core.test.mjs tests/v34-maintenance-core.test.mjs tests/v35-finance-core.test.mjs`: PASS all three suites.
- `node tests/v24_access_regression.cjs`: PASS.
- `python tests/v37_browser_regression.py`: PASS existing synthetic browser scenarios, V23 two-page PDFs, daily centered date strip, programme seven-column landscape calendar, 35-member finance report, permission/approval/history workflows and V36 Help/Advanced Settings. Mock cloud only; external network blocked.
- `python tests/v37_dev2_library_browser.py`: PASS isolated Chromium: 3 home cards; 7 book cover elements; actual cover renders; legacy frame hidden; catalogue search; independent themes; bilingual interface, unchanged original displayed reader text on switching; bookmark; sidebar request navigation and guest restriction; native Advanced Settings; mobile two-column layout; synthetic admin local syllabus add and completion. Simulated localhost gate/storage with srcdoc because this execution environment blocks localhost navigation. These are not actual Firebase emulator tests.
- Verified Dev1 Firestore rules, both embedded module source HTMLs, finance core and cloud runtime byte-for-byte unchanged.

## Not confirmed
Actual localhost Firebase Auth/Firestore/Hosting connectivity; real users/permissions; real device/PWA rendering; full source-language translation coverage of every label; every reading control and local restore path; rights to publish user-supplied original text/covers; verified book contents or syllabus completeness; full V37 roadmap and real cloud sync; secure library manager role and document rules; secure receipt signatures. Browser local data is not a security boundary. No release approval. Do not deploy.
