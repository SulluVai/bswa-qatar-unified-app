# Dev16 — local test only
Stop local emulators; back up the existing development checkout. Extract into a separate folder and copy contents over the development/v37 checkout, preserving .git and local dependencies. Never commit private/ or public/v37-local-library.html, and do not copy any operational backup into the repository. Use the Private Local Test package for full library preview; the GitHub Source package excludes the two private files.

Run individually:
```
node tests/run-v37-dev16-core-tests.cjs
firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v37-dev16-rules-tests.mjs"
firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting
```
Open http://localhost:5000/?emulator=1. Verify all three module headers and individual sidebars; main hamburger remains independent. Test collapse/expand on desktop and drawer on mobile, library reader hides individual menu; test light/dark, Bengali/English. Check Student/General Monthly Plan on desktop/mobile, blank numeric inputs, clock selector, achieved labels, fixed jamaat/pledge, no lost fields. Add comments & prospects to one month in Student; navigate month, switch General, reload, return to Student and original month; confirm isolation and preservation. Clear note and confirm persistence. Export and restore only synthetic demo backup; verify private note retained and no note in public share snapshot. Test viewer denial. Do not restore real backup to production or deploy. See QA_V37_DEV16.md; this is not RC1.
