# BSWA Qatar Unified App V28 — QA and Improvement Review

## Verification completed

- Node JavaScript syntax passed: PWA install client, service worker, and 10 existing inline application scripts.
- Manifest schema checked, including standalone display, app name, maskable and standard icons, and local file existence.
- PNG dimensions confirmed: 192x192, 512x512, maskable 512x512, Apple 180x180, themed 64x64.
- Browser DOM test passed: Bengali/English UI labels, dark/light favicon and theme color, installation prompt event, installed status and button behavior.
- Release ZIP integrity and SHA-256 release-manifest verification passed.
- Live phone installation, Firebase signed-in session flow, service worker registration under HTTPS, and cross-device sync were **not verified**. Local URL navigation was blocked by the browser test environment.

## Backup review — provided 4 December 2026 operational JSON

- Export timestamp: 2026-12-04T09:03:39.175Z; Firebase project: bswa-a739f.
- 111 document snapshots, 26 collections scanned, 8 unit scopes, 5 accounts, 5 personalData documents, 50 conflict records.
- Conflicts: 27 open, 23 resolved. Open conflicts include 15 language-state, 5 interface META, 6 committee import-summary, and 1 storage test conflict.
- Backup scope explicitly excludes Firebase Authentication users/passwords and historical unit IDs not declared in the app. Do not assume this is a full disaster-recovery backup.

## Priority suggestions (not implemented in V28)

1. Stop syncing personal appearance and language as organization-wide records. Investigate repeated conflicts and reconcile before archiving them.
2. Add scheduled backup/export with retention and a documented restore dry-run; include separate Authentication-user export and off-site storage if approved.
3. Stress-test multi-device editing, finance receipt generation, and per-unit view/edit permissions against Firestore rules.
4. Validate Arabic/Bengali/English accessibility, mobile layouts, and PDF sharing from installed-PWA mode.
5. Create a release checklist to ensure the version label, manifest, service worker, embedded sources, and deployed Hosting version all match.

The operational backup is **not** included in the deployment ZIP.
