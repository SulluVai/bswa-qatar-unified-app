# V37 Package A — development only
Apply over the Full Scope Completion Patch (the user's latest security run passed). Stop emulators, extract at repository root, overwrite matching files, preserve private files and .git. Do not deploy or merge main. Both production guards are unchanged.

Run separately in PowerShell:

```powershell
node tests/run-v37-package-a-core-tests.cjs
firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v37-package-a-rules-tests.mjs"
firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting
```

Rules suites clear disposable demo data. Preserve needed demo data before running. Never target production. Open http://localhost:5000/?emulator=1. Commit only changed source to development/v37 after tests pass.

## Implemented and limits
- Book text: Administrator saves and publishes metadata through existing rights workflow, selects the current published book and explicitly confirms distribution rights for the exact UTF-8 TXT file. Immutable edition manifest and indexed text pages are written in a single transaction. Maximum 32 pages, each 30,000 UTF-16 code units, and a 2.4 MB input limit (whichever limit is reached first). Plain text rendered with textContent. A registered emulator account can request current publication pages from server; guest/unregistered accounts cannot. Withdrawal or revision replacement prevents later server reads, not recall of previously read/copied material. No DRM, covers, PDF/audio ingestion or original reader bookmarks for cloud pages. No original book files or rights approvals are included. Old editions are not exported by the ordinary browser backup. Keep licensed source files separately. The client creates all pages atomically; rules enforce first page and per-page validity, not existence of every declared page against a malicious admin. Missing pages fail closed in reader. New cloud paths still gated to local emulator.
- Help Center: optional one PNG/JPEG screenshot up to 180,000 bytes at ticket creation. Atomic with ticket and revision; immutable; owner/admin download, no public listing or inline HTML. Browser validates format prefix and size; neither prefix nor MIME validation constitutes malware scanning or complete image decoding. No arbitrary files, PDFs or admin reply attachments. Do not attach confidential data. Screenshots included in extended emulator operational export as export-only; production backup remains V36 compatible. No protected recovery implemented.
- Notifications: support and current receipt inboxes store hashed notice ID + server timestamp under each signed-in account. Cross-account reads/writes including admin override prohibited. Only active notice IDs queried in batches, max 2,000, and writes blocked in maintenance. Failed writes revert optimistic state. Refresh (up to two minutes) retrieves current state; no push or real-time read sync. Old session-only read marks not migrated. Owner markers intentionally excluded from ordinary operational backup.

## Evidence
Ran combined inherited and new isolated tests successfully with Node 22.16.0; ran previous mocked syllabus and help-history browser regression successfully with Chromium. New Firestore rules test authored, syntax checked, not executed here (Firebase emulator dependencies unavailable). New actual multi-account browser workflows and max 32-page atomic write must pass before release. User must confirm rights and supply authorized content. No production data touched. Package B remains protected historical recovery/reconciliation and production cloud setup; full release remains blocked.
