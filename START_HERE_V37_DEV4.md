# V37 Development 4 — development branch only

**Not the complete V37 release. Do not merge to main or deploy.** Based on the supplied Dev3 Private Local Test ZIP; no live repository or Firebase access. V36 is the user-reported stable version. The 11 areas and 13 agreed acceptance rules remain binding. See V37_SCOPE_STATUS.md and QA_V37_DEV4.md.

## GitHub (private development branch)
- GitHub Desktop: Fetch/Pull existing `development/v37`; check local and collaborator changes before copying. Keep `.git`.
- Copy files from this package to that checkout. No operational backups, credentials, private book data or generated book HTML should be committed.
- The library code is now tracked separately as `developer/v37-library-template.html`. The private data (`private/v37-library-data.json`) and generated file (`public/v37-local-library.html`) are intentionally ignored. Keep the private package locally. The code-only ZIP has neither.
- Run `git check-ignore private/v37-library-data.json public/v37-local-library.html` and verify both paths are printed. Also run `git ls-files -- private public/v37-local-library.html`; expected no output. If already tracked, do not push; review and remove from tracking before committing. Ignore rules do not erase prior Git history.
- Commit summary: `V37 Dev4 - Responsive planning, navigation and help`. Push development branch only. Do not create a release or merge PR yet.

## Tests (PowerShell, repository root)
```
node tests/v37-source-check.cjs
node tests/v37-dev3-search.test.cjs
node tests/v37-dev3-package-check.cjs
node tests/v37-dev4-source-check.cjs
node --test tests/finance-v33-core.test.mjs tests/v34-maintenance-core.test.mjs tests/v35-finance-core.test.mjs
node tests/v24_access_regression.cjs
```
All should pass on code-only checkout. The optional isolated browser scripts are `tests/v37-dev4-targeted-browser.py` and `tests/v37-dev4-browser-regression.py` (Python, Playwright/Chromium, BeautifulSoup and PyMuPDF; Linux executable paths need adjustment on Windows). The extended browser run did not finish within the execution limit; see QA_V37_DEV4.md. With the private local package, run:
```
node tools/build-v37-local-library.cjs
node tests/v37-dev2-source-check.cjs
```
The Firebase CLI was unavailable in the build environment; run actual security suite locally:
```
firebase.cmd emulators:exec --project demo-bswa-v33 --only firestore "node tests/run-v36-rules-tests.mjs"
```
For local testing, STOP any old emulator (Ctrl+C) and use the explicit local config; the main firebase.json excludes private content from hosting:
```
firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting
```
Keep first window open. In another window, verify Firestore and Auth ports both succeed, then seed demo project:
```
Test-NetConnection 127.0.0.1 -Port 8080
Test-NetConnection 127.0.0.1 -Port 9099
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9099'
node tools/seed-v34-emulator.mjs demo-bswa-v33
```
Open http://localhost:5000/?emulator=1 in InPrivate. The library remains local-only; source rights and cloud permissions are not cleared. Never seed the real project.

## Go-live gates
All 11 agreed areas (except explicit deferrals) must be implemented and accepted. Secure library cloud catalogue, account isolation, publishing rights, full PDF report coverage, version-bound digital receipt confirmations and support workflow remain incomplete. Actual emulator security tests, full device acceptance, backup/restore and live rollout verification remain outstanding. Both Firebase configs retain a failing predeploy hook. Do not bypass it. After a genuinely complete release candidate passes, follow the prior GitHub PR/merge, fresh operational backup and production deployment process on main. No production migration or release is authorized by this development package.
