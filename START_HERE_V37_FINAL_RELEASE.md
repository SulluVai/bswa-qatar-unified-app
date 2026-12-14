# V37 final release preparation — explicit approval and production evidence required
Apply over the full RC1 candidate patch. No public runtime or Firestore rules are changed. A separate stage contains the exact 66 accepted RC1 public assets and rules; the existing candidate and development deploy guards remain active. The original limited release remains superseded. Do not deploy yet; the owner must approve the final scope and complete the production checks below. No production recovery, import, reset, migration or automatic publishing is authorized.

## 1. Local preparation
Stop local emulators, use a fresh PowerShell at the repository root, extract the patch and overwrite the matching files. Preserve .git and the original private library. Run:

```powershell
node tests/v37-final-release.test.cjs
node tools/v37-final-release.cjs --prepare
```

The tests are local and synthetic, with no Firebase contact. Preparation creates `v37-final-release-stage/` separately from the candidate and rejects unexpected or changed staged files. Both directories and `firebase.rc1-local.json` are ignored. If a generated directory has extra files, inspect it and rename it before preparing again; do not delete backups or alter hash references to bypass checks. Commit/push the patch to development/v37 only. Confirm no automatic deployment workflow or external integration before merging main.

## 2. Scope and actual production evidence
The RC1 includes cloud UI, secure text delivery, help screenshots, receipt confirmations and persistent read state. Initial cloud library is empty; no original text, covers, audio or PDF are published. Authorized UTF-8 editions are published separately after rights verification. Real historical finance evidence is still missing and production protected restoration is not implemented; historical records are preserved in place, not restored. Local functional acceptance was reported by the owner; production integration, index availability, quota and live-account workflows remain unverified. Prefer production-style tests in a dedicated non-production Firebase project before live rollout. Do not assert that full production cloud behaviour has been tested. Owner must explicitly accept these limitations and residual risk before proceeding. If any original scope cannot be deferred, stop.

Create the private evidence folder in the repository (never commit/upload it):

```powershell
New-Item -ItemType Directory -Force .\private\v37-release
Copy-Item .\developer\v37-release-approval-template.json .\private\v37-release\approval.json
```

In the V36 live app, arrange a short maintenance window and freeze writes with the existing maintenance controls. Ensure the admin can still export; if not, stop and arrange a safe quiescent export before proceeding. Download fresh complete operational and separate administrator Personal Reports backups from the existing backup menu, with browser storage inclusion off. Keep a secure offline copy of each; copy the files into `private/v37-release/operational.json` and `private/v37-release/personal.json` (rename the copies, not the originals). Review unit/member/account counts, finances including balances and sequence, and personal history; record aggregate baselines privately. Exports are non-atomic and do not include Auth credentials or every protected record. They are not a complete disaster-recovery system. The script checks age (24 hours), format, project, nonempty records, duplicate paths and matching Personal Report record paths; it cannot prove completeness, authenticity or equivalence of record values. If counts differ or missing records are suspected, stop and investigate, not restore.

In Firebase Console for project `bswa-a739f`, Hosting release history: record the exact currently live V36 version/release and confirm a previous version can be selected for rollback. In Firestore Database > Rules copy the actual currently published rules into `private/v37-release/prior-live.rules` (plain UTF-8). The preflight compares this copy to the included V36 archive reference, ignoring BOM, CRLF and trailing newline only. If it differs, do not replace it with the reference: stop and review actual changes before deploying. Save actual live rules securely for rollback. Review existing Firestore indexes, Authentication authorized domains, quotas and production site/project. Confirm no production recovery is needed for the upgrade.

Open `private/v37-release/approval.json` and enter the actual prior Hosting release ID. Set each checklist field true only after personally checking it; explicit approval is required, including acceptance of empty library, authorized-text-only delivery, deferred historical reconciliation, no recovery, and remaining production cloud integration risk. Only then set `approval` to `APPROVE-V37-EMPTY-CATALOG-PRESERVE-HISTORY`. This is a manual attestation, not independent proof or authentication. Run:

```powershell
node tools/v37-final-release.cjs --preflight
```

If any gate fails, stop. Keep all evidence private. Share only PASS/blocked output (no backups, no credentials). Do not use the following commands until owner explicitly authorizes production deployment and this gate passes.

## 3. Controlled production deployment (after authorization)
Commit/push development/v37; after confirming no automatic deployment, merge into main using GitHub Desktop and push. Do not merge before final approval. Use the verified release-stage files only. Confirm active CLI account/project with `firebase.cmd use` and `firebase.cmd projects:list`. Use fresh PowerShell without emulator environment variables. Rules and Hosting are separate deployments; never use the ordinary `firebase deploy` command or alter development guards. Firebase CLI official reference: https://firebase.google.com/docs/cli . Security rules CLI deployment overwrites the currently published rules; retaining the actual previous copy is critical: https://firebase.google.com/docs/rules/manage-deploy .

```powershell
$env:BSWA_V37_RELEASE_PHASE='rules'
try {
  firebase.cmd deploy --config firebase.v37-final-rules.json --project bswa-a739f --only firestore:rules
  if ($LASTEXITCODE -ne 0) { throw 'Rules deploy failed; stop' }
} finally { Remove-Item Env:BSWA_V37_RELEASE_PHASE -ErrorAction SilentlyContinue }
```

Verify in Firebase Console that the newly published rules match the staged rules. Copy the *actual published console rules* into `private/v37-release/published-v37.rules` (UTF-8). Do not simply copy the staged file. Confirm V36 remains usable with new rules, assess any unexpected denial. Only after success:

```powershell
$env:BSWA_V37_RELEASE_PHASE='hosting'
try {
  firebase.cmd deploy --config firebase.v37-final-hosting.json --project bswa-a739f --only hosting
  if ($LASTEXITCODE -ne 0) { throw 'Hosting deploy failed; stop' }
} finally { Remove-Item Env:BSWA_V37_RELEASE_PHASE -ErrorAction SilentlyContinue }
```

Hooks check exact generated public assets/rules, project, root directory, Hosting resource directory, phase, no emulator variables, local approval, backup structure/freshness, prior rule hash and (Hosting) published-rule hash. These are safeguards, not an independent cloud authorization or guarantee. Rules and Hosting are the only configured targets, no database data, Authentication or indexes deployment. Stage has the unchanged RC1 Candidate UI label/cache, intentionally preserving tested bytes. Actual Windows Firebase deploy hook execution was not exercised by author.

## 4. Verification and rollback
Keep writes frozen as far as the maintenance workflow permits while checking homepage, registered login, current role permissions, existing report/member/committee/calendar/finance totals, receipt sequence, backup export and PDF workflows. Check the new features with controlled authorized test accounts and non-sensitive test records after unlocking only as needed; no historical writes/recovery. If errors occur, freeze writes, record symptoms, and do not delete new records. Firebase Console > Hosting release history > previous known V36 release > Rollback. See https://firebase.google.com/docs/hosting/manage-hosting-resources . Hosting rollback does NOT restore Firestore data or rules. Firebase CLI docs state security rules releases cannot be rolled back automatically; any necessary rule change requires a reviewed re-publication of the saved prior rules, only after assessing any V37 writes and compatibility. Do not blindly restore JSON backups or overwrite financial records. Return to normal Live Mode only once authorized verification passes, record deployed release and rules version privately. Leave original book content unpublished until rights are verified.

## Verification performed for this patch
Reconstructed cumulative source from supplied Library/Help archive plus Final Integration, Limited RC1, Full Scope, A, B and RC1 full candidate patches. Existing candidate gate matrix and exact stage checks pass. New synthetic tests pass for correct/missing approvals, stale/wrong project/duplicate backups, personal path mismatch, prior and published rules mismatch, wrong project/phase/paths and unexpected public assets. No production evidence or live deployment verified. The V36 reference is the user's supplied archived source, not evidence of actual current live rules.
