# BSWA Qatar V39 — Complete GitHub source snapshot

This folder contains the full V39 application source, not a V38-to-V39 patch. It includes the cumulative V38 changes and V39 Preparation Fix 01. The 77 public assets, security rules, locked source files and development/deployment guards are preserved exactly. The source uses the safe demo configuration by default; production configuration and rules are assembled only by the guarded release tools.

## Release status (29 December 2026)

The supplied Windows PowerShell output reports successful mandatory emulator and real-browser tests, successful V39 preparation (852 operational and 5 matching personal backup records, exact prior V38 rules), and successful production deployment of Firestore rules and 77 Hosting files to bswa-a739f. The original locked candidate documents remain unchanged; their pre-deployment status describes the original preparation, not the subsequent user-reported deployment. This GitHub archive does not independently verify live UI behavior, production records, or a new deployment.

## Replace the contents of the existing GitHub clone

1. In GitHub Desktop, clone the existing repository again to a permanent location. Verify the correct repo and branch and that GitHub Desktop shows no unexpected changes.
2. Extract this downloaded ZIP to a separate folder. Keep a separate local backup of the existing clone before doing any replacement.
3. Open the cloned repository folder in Explorer (GitHub Desktop: Repository > Show in Explorer). Show hidden files. Check for .github/workflows and existing automation on GitHub; stop before pushing if any workflow or external integration could deploy automatically. Review/disable deployment automation before proceeding.
4. Move old working-tree contents to a backup folder outside the repository, **except the .git directory/file**. Do not delete or replace .git — it contains repository identity and history. This clean replacement avoids obsolete V37 files remaining alongside V39. Do not purge Git history, use force push, or replace the repo with a nested copy of this folder.
5. Select the contents INSIDE this extracted folder (including .gitignore and .gitattributes) and paste into the cloned repository root. The root should contain public/, developer/, reference/, tests/, tools/, firebase.json and firestore.rules alongside .git.
6. Open PowerShell in that repository folder. Run:
   node tools/v39-check.cjs
   Stop if it fails. Confirm the 77 exact public assets and unchanged rules checks pass.
7. In GitHub Desktop inspect all additions/modifications/deletions and ensure no private backups, credentials, generated stages or real book payloads are included. Use a commit message such as "Release V39 - complete application source". Commit to your intended branch, then Push origin only after checking any deployment automation. Ordinary Git upload is not a request to deploy Firebase.
8. Keep the original deployed V39 folder and private release evidence offline. Do not run Go-Live-V39.ps1 or restore backup data just to publish source. That historical V38-to-V39 launch flow was used already. A future deployment must have its own review of the currently published rules and release gates.

## What is deliberately not included

- Personal, operational, library and other private backups or original book content/PDF files.
- User credentials, service-account keys, local environment settings, QA/approval receipts, private release evidence.
- Generated production stage, dependency folders, debug logs, local Git history.

Live Firebase Authentication, Firestore data and uploaded library content are not stored by a source-code Git push. Preserve data and authorized original book files separately. The locked Firebase web client configuration is not a service-account credential. The legacy code filenames are intentionally retained for compatibility. No V38-specific commit is required for V39 source completeness; older history that was never committed will not be recreated.

QA / static checks: run node tools/v39-check.cjs in the extracted folder. See START_HERE_V39.md for the original isolated emulator workflow. Do not import production backups into the emulator for ordinary testing.
