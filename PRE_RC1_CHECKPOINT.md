# V37 pre-RC1 startup fixes — 13 December 2026
Not a release candidate. Based on the 298-file Dev16 private test package, all files byte-identical to the supplied extracted checkout. Apply to `development/v37` only. Existing V36 production is not changed.

## Changes
- Personal Report and Unit Management: removed each obsolete `bswa-shared-auth.js` script tag; unchanged parent BSWAHub adapter remains responsible for identity, storage, login/register and logout. Both developer sources re-embedded with byte parity.
- Added `public/site-content.json` from the exact existing embedded defaults, not from production or private records. Existing local/cloud overrides unchanged. If a custom hosted site-content.json exists in another checkout, preserve and review that file instead of overwriting it.
- Incremented shell cache revision from 1 to 2. Updated two inherited cache-marker assertions to recognize the new revision. Fixed outdated Dev15 wording in the still-blocking deployment guard.
- Added startup regression test (default content equality, parent authentication routing with mocks, cache marker, guard exits nonzero) and isolated inline browser smoke test (synthetic account, external networking disabled, no Firebase).
- No Firestore rules, financial calculations, library text or covers, or permissions changed. No production deploy, remote GitHub action, data migration, or restoration.

## Evidence
- All 18 inherited core/source checks passed on the revised private tree. All six book and cover pairs passed the inherited hashes check.
- New startup regression test passed.
- Inline Chromium smoke: homepage initialized with zero uncaught errors; Personal Report and Unit Management module loaded and exposed the parent authentication adapter; no uncaught page errors. Mocked storage and synthetic identity, not actual authentication. Browser navigation to localhost failed with ERR_BLOCKED_BY_ADMINISTRATOR; real HTTP/emulator acceptance not confirmed.
- User's Dev16 emulator security run completed with code 0 before these edits. Rules unchanged, but no fresh emulator run performed here.

## Install patch
Stop emulator (Ctrl+C). Back up checkout. Extract the patch and copy its folder contents over the existing development/v37 checkout; preserve .git, private/, local library HTML, dependencies and operational data. No deletion necessary. No private data included in patch.

Run:
```
node tests/run-v37-dev16-core-tests.cjs
node tests/v37-pre-rc1-startup.test.cjs
firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting
```
Open http://localhost:5000/?emulator=1. Hard refresh if necessary. Test sign-in/sign-out and opening each module; verify both old 404s absent in PowerShell and browser network log. Use only test accounts. Continue Dev16 acceptance checklist (see START_HERE_V37_DEV16.md). For optional mocked browser test, Python dependencies include beautifulsoup4 and playwright; executable Chromium path may need local adjustment. Do not claim authentication verified on basis of mock test.

## RC1 gates still open
1. E-Library: verified publication rights, structured cloud syllabus and full catalogue/reader, real cross-device personal synchronization, library manager integration into Access Manager, lifecycle/backup, notifications.
2. Authorized global record search beyond page links; comprehensive privacy checks.
3. Programme/finance PDF coverage and preview/download/share parity; historical roster/pledge reconciliation based only on verified historical evidence; receipt signature workflow and notifications.
4. Administrative restore, historical receipt exports and safe dry-run/rollback testing.
5. Complete Help Center and Support workflows (reviewed bilingual guides/screenshots, categories/revisions, attachments and retention).
6. Shared design and responsive accessibility, Student/General note save/reload/sync/backup and both independent sidebars, end-to-end account/permission checks, real device and full acceptance.
7. Final regression and security reruns; no production deployment before explicit approval.
These gates are carried forward from V37_SCOPE_STATUS.md and QA_V37_DEV16.md. This checkpoint resolves source-level startup errors only and does not reduce the approved roadmap. Do not label this RC1.
