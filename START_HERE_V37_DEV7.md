# V37 Dev7 — local testing only

1. Stop emulators; review and copy the Private Local Test contents into `development/v37`, retaining `.git` and checking for conflicts.
2. Run `node tests/v37-dev7-help.test.mjs` and `node tests/v37-source-check.cjs`.
3. Run each security suite separately, with running emulators stopped. These tests clear synthetic demo Firestore only:
   - `firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v36-rules-tests.mjs"`
   - `firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v37-library.test.mjs"`
   - `firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v37-library-admin.test.mjs"`
   - `firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v37-help.test.mjs"`
4. Start `firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting`. Keep window open; seed synthetic accounts in a second window with the prior Dev6 procedure. Open http://localhost:5000/?emulator=1.
5. In Help Center, signed-in test user submits a synthetic support/problem/suggestion. Admin opens Advanced Settings > Administration > Support request management, loads requests and replies, sets status. User reloads My requests and verifies response. Another account cannot see request. Guest cannot submit. In Administration > Help article management create a bilingual synthetic draft; verify guest cannot see it; publish and load published articles in Help Center; check search and language; archive then verify unavailable. Test maintenance, sign-out and cross-account behavior.
6. Verify private file exclusions (`git check-ignore private/v37-library-data.json public/v37-local-library.html`; `git ls-files -- private public/v37-local-library.html` must be empty); review all changes and commit/push development/v37 only after tests pass.

No merge or deployment. V36 remains live. Full V37 scope is incomplete. The new controls use text only, manual refresh, fixed help categories, current revisions, max 100 records per list. The current source does not provide notification delivery, attachments, dynamic categories or immutable revision history. See QA_V37_DEV7.md and V37_SCOPE_STATUS.md.
