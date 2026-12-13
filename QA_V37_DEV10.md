# V37 Dev10 combined Dev9 + Dev10 — test evidence

Development only, not RC1 or production-approved. Baseline: supplied Dev8 private local archive. User's Dev8 logs showed two source checks and four emulator commands passed. This does not verify new Dev10 Firestore rules.

## Executed in isolated development environment
- `node tests/run-v37-dev10-core-tests.cjs`: PASS all 13 individual checks (source parity; six book text and cover hashes; exclusions; search; prior plan/navigation checks; personal state, draft, support, and report source checks; receipt snapshot/amount/reference and three-way sync decisions; finance core, maintenance, access). Old source checks validate markers, not every functional requirement. Prior version regexes accept Dev10 while preserving checks.
- `python tests/v37-dev8-reports-browser.py`: PASS existing focused synthetic programme and finance reports and four sample PDF sizes.
- `python tests/v37-dev5-library-browser.py`: PASS existing library shell, covers, language, bookmark and manual cloud simulation.
- `python tests/v37-dev10-receipt-browser.py`: PASS simulated receiver/contributor UI, actual QR image, single-page synthetic A5/A4 confirmation receipt; PDF sample visually inspected. Not a certified signature, actual Firestore test, or full pagination audit.
- `python tests/v37-dev10-library-browser.py`: PASS simulated automatic sync push, pull, two-device conflict stop and metadata listing, plus prior library browser checks.
- `python tests/v37-dev10-publication-browser.py`: PASS simulated rights checkbox, publish/unpublish, manager-only restrictions and previous draft controls.
- `node --check` new JavaScript/ES modules and rules test script: PASS JavaScript syntax. Does not compile Firestore rules.

## Pending / release blockers
Actual Firestore compilation and rule tests not run here; Firebase CLI/emulator unavailable. Run the combined security suite against demo-bswa-v33. Full integrated browser regression and two-account/two-device real emulator acceptance are pending. No production data or repository was accessed. No live deployment. Production guard remains active. Do not remove guard.

## Known limitations and decisions
- Confirmation records are separate immutable-per-event snapshots; existing finance transactions are not changed. Only current posted V33 member/supporter contributions; receiver is the original recording account and must have verified member-linked identity and unit edit access. Contributor must have a linked verified identity. No public verification/list access. Old versions become unavailable for verification after edit/delete/reset; historical records retained in Firestore, no historical UI/export/backup. No handwritten signature capture, notifications, receipt inbox or integration with existing PNG/download/share templates yet. New confirmation PDF is separate; QR encodes reference code, not public URL. A5/A4 browser print; realistic long-name/pagination tests remain pending. No certified PDF signing.
- Metadata publication only (title, author, category, kind), admin explicitly attests rights; manager may edit drafts, cannot publish. Draft descriptions/content, original texts/covers/PDF/audio remain excluded. Separate published list, not integrated into original reader/search/syllabus completion; no full book publication or full cloud syllabus editing. Published metadata unpublication is a separate deliberate action; archiving a draft does not automatically unpublish. No legal rights verified here.
- Automatic sync is opt-in for current library session only; initial manual save/restore must match both copies. Polls every 60 seconds when library open and visible, no sync while reading; conflict stops without overwriting either copy. Real cloud/two-device testing pending. Stop on account change/leave, manual operation, or error; no persisted auto-start. No media upload.
- Existing Dev8 financial reconciliation, PDF parity, full global record search, full design system, backup/restore and help/support requirements remain open. See V37_SCOPE_STATUS.md. No paid services. No production schema migration or data reset.
