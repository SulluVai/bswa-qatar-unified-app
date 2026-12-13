# V37 Dev6 — central library drafts (emulator only)

This is not RC1. V36 remains live; production deployment guard is unchanged. Do not use real data for these tests. The Dev5 local sync remains manual; automatic sync is not implemented.

1. Stop emulators. On development/v37, review and copy the private local package contents, retaining .git.
2. Run `node tests/v37-dev6-admin.test.mjs`, `node tests/v37-dev5-sync.test.mjs`, `node tests/v37-source-check.cjs`.
3. With emulators stopped, run the following independently (each suite clears demo Firestore):
   - `firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v36-rules-tests.mjs"`
   - `firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v37-library.test.mjs"`
   - `firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v37-library-admin.test.mjs"`
4. Start `firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting`. Leave running. Seed fresh demo data using the Dev5 instructions in a separate window. Open http://localhost:5000/?emulator=1 .
5. Open E-Library > Advanced Settings. With synthetic admin account, load accounts, grant Library Manager to a synthetic nonadmin account. Log in as that account in a separate browser; create a synthetic book draft and syllabus draft, edit, archive; verify persistence on another device/browser with the same emulator. Revoke permission in admin browser; verify the manager can no longer read/write on refresh or when trying to save. Sign out and check the panel disappears. Confirm the manager cannot grant roles or acquire additional unit/finance permissions. Guest and ordinary accounts must not see draft records. No actual original book text or cover should be entered in the cloud fields.
6. Existing tests plus new rule tests must pass before committing. Verify git check-ignore and git ls-files as in Dev5. Commit only to development/v37. Do not merge or deploy.

## Known limitations

This is a separate draft editor, not a published cloud catalogue. Draft status only (draft/archive), simple syllabus requirements field, latest revision and last actor/time only, no immutable revision history yet. Draft list limited to 100 latest; admin account selector limited to 200. Permissions live in a separate Firestore collection; granted via Advanced Settings, not yet the agreed Access Manager. The reader/catalogue and completion tracker are unchanged, and do not consume cloud drafts. No automatic sync, requests, notifications, backup/restore or public book publication. Role revocation enforced by rules on subsequent server reads/writes; already loaded metadata can remain visible until refresh/account change. No audio activation. Content rights and privacy lifecycle are unresolved. Actual emulator security test execution pending; synthetic browser mock tests do not prove cloud security.
