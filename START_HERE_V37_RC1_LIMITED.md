> **SUPERSEDED — DO NOT DEPLOY.** The owner requested completion of the deferred scope before release. Prior approval is withdrawn; the alternate predeploy command now refuses deployment. This document is historical only.

# BSWA V37 RC1 Limited — release candidate, not yet authorized for live deployment

Basis: V37 Pre-RC1 Library/Help + Final Integration Patch, with the owner's decision to consider manual acceptance completed. This is an approval of acceptance, not evidence of completed real-account/device testing. This candidate proposes a **Hosting-only** release of the implemented non-emulator functionality. Full original V37 is not complete. The owner must explicitly accept the deferred production features before the live release. No deployment, merge or data migration has been performed.

## Scope and deferrals
- Release: existing V36-backed workflows, revised shared UI, compact Personal Report controls and plan comments, navigation search, updated Programme/Finance report UI and direct PDF export (where supported), operational backup preflight and static Help improvements. Existing production database rules are not changed. Actual production functionality has not been independently verified.
- Keep local/emulator-only: E-Library reader and original book content, cloud syllabus, library manager and its new access controls, cloud record search, new digital receipt confirmations/signatures/inbox, cloud support tickets/articles and book requests. The existing V36 Help and finance features remain; do not represent the new cloud features as live. Private source, original book files and media are excluded. Book rights and secure delivery remain unconfirmed.
- Defer: historical finance reconciliation using actual records (offline audit available in source), protected restoration, persistent/cross-device receipt notification read state, Help attachments/history and complete real-device verification. No reconstruction of missing historical pledges, signatures or records.
- No data migration, reset or rules change is part of this release. The current deployed rules have not been inspected through authenticated Firebase access. A production smoke test and rollback readiness are essential.

## Install the patch on development/v37
1. Stop the local emulator with Ctrl+C. Extract this ZIP and copy all files over the latest repository after the Final Integration Patch. Preserve .git and the private local library. Do not copy private source into GitHub.
2. In the repository root run:

```powershell
node tests/run-v37-pre-rc1-library-help-core-tests.cjs
node tests/v37-rc1-limited.test.mjs
node tools/v37-rc1-stage.cjs --stage
```

The last command creates `v37-release-stage/public` with exactly 61 reviewed public assets. It uses a SHA-256 allowlist, rejects unexpected staged files and does not copy the local library. It labels the staged homepage/About and cache as V37 RC1 Limited; source and local preview retain Pre-RC1 labels to preserve the existing test baseline. `--stage` is local-only and does not contact Firebase. `node tools/v37-rc1-stage.cjs --check` rechecks the stage. If any hash fails, stop and compare the actual source with the exact baseline (including line endings); do not edit the manifest to make a failed check pass. If a previously generated staging directory is outdated, remove only that generated directory after checking its contents, then restage. The generated directory is excluded from Git.

## Live release — only after explicit approval of limited scope
1. Commit and push `development/v37` (exclude private/, public/v37-local-library.html, backups, credentials, node_modules and v37-release-stage/). Confirm no automatic deployment integration will run when main changes.
2. In the current live app, enable Maintenance Mode if the authorized administrator can still take backups. Download and verify fresh operational and separate Personal Report backups, keep offline/private copies, and record current Hosting release in Firebase Console. If a backup fails, stop. Do not restore anything for a normal upgrade.
3. Merge `development/v37` into `main` in GitHub Desktop and push. Use a fresh PowerShell in the repository root; confirm the stage and project:

```powershell
firebase.cmd use
node tools/v37-rc1-stage.cjs --stage
node tools/v37-rc1-stage.cjs --check
```

4. Only if the owner has expressly accepted every deferral listed above, backups are verified and the correct branch/project are confirmed, set the temporary approval in that PowerShell and deploy only Hosting:

```powershell
$env:BSWA_V37_RELEASE_APPROVAL='APPROVE-V37-RC1-LIMITED-HOSTING-ONLY'
firebase.cmd deploy --config firebase.v37-rc1.json --project bswa-a739f --only hosting
Remove-Item Env:BSWA_V37_RELEASE_APPROVAL -ErrorAction SilentlyContinue
```

The alternate configuration contains only Hosting, checks project ID and exact staged file hashes, and refuses deployment without the temporary explicit approval. This is an operational safety check, not a security authorization mechanism. Do not run the previous `firestore:rules,hosting` command or disable the original guard. The default Firebase config and local config remain locked. No actual Firebase CLI deployment of the alternate config has been executed in this environment; Windows hook behavior must be observed.

5. Verify the live homepage, admin login, existing accounts and scopes, Personal Report history, member/programme records, finance balances and receipt sequence, backup creation, PDFs, maintenance return to Live Mode, and mobile access. If a critical issue occurs, stop writes and use the previous Hosting release rollback in Firebase Console after assessing any data written since release; do not blindly restore a backup or change rules. Release only when checks succeed.

## Evidence
23 inherited grouped tests rerun with private local source available; six original book/cover hashes passed. New backup scope tests and actual backup-function mock integration passed for simulated V36 production and local demo. Stage verification passed for 61 assets, rejected missing approval, wrong project, additional synthetic private file and tampered asset, and accepted the simulated correct project/approval. No live Firebase, authenticated production or Windows deployment test performed. Existing Firestore rule file is byte-identical to the previous package. The owner's manual acceptance is not independent test evidence. See the existing QA_V37_FINAL_INTEGRATION.md for earlier browser checks.
