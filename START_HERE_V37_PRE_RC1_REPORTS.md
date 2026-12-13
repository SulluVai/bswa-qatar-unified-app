# V37 Pre-RC1 report export checkpoint — local testing only
This build continues the Functional Pre-RC1 checkpoint. The user's 13 December 2026 log confirmed the previous 20 checks and all Firestore suites, including the new scoped search permission test. No new production rules or deployment configuration are included. NOT RC1; the original full scope is not waived.

## Changes
- Existing Programme (calendar/list/both/individual/attendance) and Finance (collection/outstanding/ledger/annual/individual/upstream/summary) report builders and calculations remain unchanged. Both options dialogs now offer Prepare PDF, Preview, Print prepared PDF (open the very same PDF in the device viewer, select Print there), Download PDF, and native file Share when supported. The original HTML browser print/PDF remains a distinct fallback and is not guaranteed pixel-identical to the new canvas output. The new preview uses the JPEG pages embedded in the PDF; there is no upload or external PDF service.
- Shared local renderer handles report header, all report tables, horizontal merged totals, seven-column calendar weeks including Friday shading, text, explicit page breaks, repeated table headings, and portrait/landscape selection. The output is image-based (not searchable/selectable), with 24-page and 10,000-row limits; oversized rows fail explicitly instead of being silently clipped. Detailed visual/Arabic/Bengali and long-content acceptance still required. Calendar retains the existing range logic, no new filters or grouping.
- Prepared content is transient. Options changes clear it; report markup, selected scope and account/access fingerprint are rechecked before each file action and after asynchronous preparation. Dialog close/logout releases preview URLs. Exported/downloaded/shared files cannot be recalled. Existing guest-local programme print remains available; finance continues to use the existing authenticated sync/readiness guard. No new Firestore reads/writes or permission rules.
- Service worker cache bumped to shell-4; embedded Unit source regenerated.

## Verification
- `node tests/run-v37-pre-rc1-reports-core-tests.cjs`: all 21 grouped checks PASS in packaging environment, including inherited 20, PDF page count/orientation/xref/bounds checks, and mocked action-controller tests for shared pages, stale data, option changes, account changes during preparation and URL cleanup.
- A synthetic JPEG fixture was wrapped using the actual PDF envelope builder; both two-page portrait and landscape PDFs decoded and rasterized with PyMuPDF. This is not a test of real browser report layouts.
- Chromium failed to initialize / timed out in packaging environment; actual canvas text layout, preview, PDF viewer, download and native share are NOT end-to-end verified. A synthetic browser harness is supplied in tests/v37-pre-rc1-report-pdf-browser.py for an environment with Chromium, Python Playwright and PyMuPDF. User manual verification is the primary gate.
- Existing private book hashes passed inherited tests. Firestore rules byte-identical to last functional checkpoint. The previous user log passed Firestore tests; they have not been rerun for this new UI-only change.

## Installation and manual test
Stop local emulator; copy the contents of this complete private ZIP into the development/v37 checkout, preserving .git, dependencies and private content. Keep local data private. Run:
```
node tests/run-v37-pre-rc1-reports-core-tests.cjs
firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting
```
Open http://localhost:5000/?emulator=1, hard refresh; use synthetic emulator accounts. Programme and Finance > Print, select the desired report type, Prepare PDF, Preview, Download PDF, Print prepared PDF (PDF viewer), Share PDF on supported devices. Check every report type, both languages and orientations, totals, missing vs zero, multiple tables, dense calendar weeks, no clipping, page numbers, role scope, filter changes and logout. Browser print is still offered if direct PDF is unsupported. Do not use live accounts for this acceptance test.

## Remaining scope
Existing receipt confirmation PNG/PDF options are unchanged; original PNG receipt parity, receipt/signature notifications and history remain partial. Cloud library/structured syllabus/content rights/Access Manager, administrative restoration, help completion, historical evidence reconciliation and comprehensive acceptance remain open. No deployment guard change, no production release, no scope reduction. Keep V36 live; do not merge to main or deploy.
