# V37 Dev12 — local development, not RC1
Stop local emulators, extract Private Local Test ZIP, copy contents into the existing repository preserving `.git` and development/v37 branch. Keep operational backup and private content outside GitHub. Do not deploy.

```powershell
node tests/run-v37-dev12-core-tests.cjs
firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v37-dev12-rules-tests.mjs"
```
Expected final lines: PASS V37 Dev12 combined core and source checks; PASS all V36 and V37 Dev12 security suites. These are output, not commands.

For integrated testing start local emulators with firebase.local.json and seed using the existing Dev10 instructions. Sign in as a test member, submit a support request, switch to a test administrator and open Notifications, review the request, then sign back in as its owner. Verify notification appears, mark read, revise status again, verify new unread notice. Sign into another account and verify the original notice is absent. Read markers are session-only; no external push. Use synthetic data only. Verify Git exclusions and commit to development/v37 after testing. Do not include any production backup in GitHub.
