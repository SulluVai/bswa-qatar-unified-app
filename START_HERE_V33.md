# BSWA Qatar Unified App V33 — corrected archive

Archive date: 8 December 2026. Production project: `bswa-a739f`. Website: https://bswa-a739f.web.app/.

This is the original V33 application with the accepted **Finance Rules Patch 2** incorporated directly. Both emulator security suites passed in the user's environment on 7 December; the live finance state subsequently showed active=true, ready=true, councilReady=true and no error. The user reported all 11 finance production checks passed on 8 December. No new application features or Hosting assets were changed in this consolidation. This is the accepted finance baseline, not an exhaustive independent security audit.

## Archive / future deployment
- Retain this ZIP and a fresh private operational backup separately. No production data, private backup, emulator data, or credentials exported from Firebase Auth are bundled. Firebase client configuration is the original application configuration.
- Extract the ZIP and enter the folder containing `firebase.json`. Do not deploy simply to archive. The live finance system is already activated: do not reactivate, reset, restore an old backup, or roll back to V32 rules without a controlled recovery plan.
- For any future deployment, first verify the target project, save a fresh backup, and rerun relevant isolated tests. To reproduce the accepted finance rules deployment, use `firebase.cmd deploy --project bswa-a739f --only firestore:rules`. A Hosting deployment is unnecessary for this rules-only correction. If deliberately redeploying the full accepted baseline, use `firebase.cmd deploy --project bswa-a739f --only hosting,firestore:rules` after checks. Neither command is executed by this archive.
- See `README_UPDATE_V33.md` for emulator commands, `QA_V33.md` for verification scope, `FINANCE_ACTIVATION_V33.md` for cutover/recovery limitations, `CHANGELOG_V33.md` for feature history and `HANDOVER_FOR_V34.md` for the next version.
- `RELEASE_MANIFEST_V33.json` contains SHA-256 hashes of all other archive files. Older version documents and archived RC1 notes are historical, not current deployment instructions.
