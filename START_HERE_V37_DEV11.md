# V37 Dev11 — release preparation, not RC1
Use the Private Local Test ZIP if testing original library materials. Stop local emulators, extract, copy contents into the existing repository preserving `.git`; stay on development/v37. Do not merge or deploy. The GitHub package intentionally omits private book source and generated local HTML.

Run from repository root:

```powershell
node tests/run-v37-dev11-core-tests.cjs
firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v37-dev11-rules-tests.mjs"
```
The expected final messages are `PASS V37 Dev11 combined core and source checks` and `PASS all V36 and V37 Dev11 security suites`. These are output messages, not commands. Do not type them into PowerShell.

For local browser checks, start emulators and seed the separate demo project as in Dev10. Open http://localhost:5000/?emulator=1. Under E-Library Advanced Settings > personal cloud sync, download personal reading backup, change preference, restore same file, verify local data restored and cloud unchanged. Test a wrong-account file rejection. In administrator operational backup, verify V37 collections/current receipts exported and protected on restore preview; never restore production data to this test app. Do not submit actual private financial records for testing.

Check ignored private files before committing. If git isn't recognized in a new PowerShell session, re-enable GitHub Desktop's bundled git as previously instructed. Run `git check-ignore private/v37-library-data.json public/v37-local-library.html BSWA_Personal_Library_Backup_test.json` and `git ls-files -- private public/v37-local-library.html`; first should list all three and second should return nothing. Do not enter output paths as commands. Review changed files for secrets. Commit `V37 Dev11 - Protected backups and complete bounded reads` to development/v37 and push only after tests pass. See QA_V37_DEV11.md for incomplete requirements and test limitations.
