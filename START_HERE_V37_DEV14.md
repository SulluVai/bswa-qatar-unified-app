# V37 Dev14 combined development package — local testing only
1. Stop emulators. Copy contents into existing development/v37 checkout, preserving .git. Use private package for local testing. Do not commit private/v37-library-data.json or public/v37-local-library.html, operational backups or credentials.
2. node tests/run-v37-dev14-core-tests.cjs
3. firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v37-dev14-rules-tests.mjs"
4. Start emulators with firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting. Seed isolated demo project using tools/seed-v34-emulator.mjs as in previous versions. Use http://localhost:5000/?emulator=1.
5. Registered reader: E-Library > Book Requests. Submit synthetic request and reload history; admin reviews it via support request management; reader reloads; notification appears after refresh. Prior local requests remain separate. Guest cannot submit.
6. Published metadata: E-Library All Books or Syllabus; load central list and search. Exact local title/author match may open local preview, not a published cloud full text. Syllabus metadata only.
7. In receipt confirmation popup, select PNG / PDF / Share options, select A5/A4, click Prepare unified receipt, then PNG, PDF, Print unified receipt or Share PDF (where native file sharing supports it). Existing print and legacy receipt remain separate. Verify both languages and actual mobile share.
8. Commit only after tests pass and exclusions verified. No production deploy. This package does not complete the original roadmap; see QA_V37_DEV14.md and V37_SCOPE_STATUS.md.
