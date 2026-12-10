# BSWA Qatar V30 — Local QA Status

## Confirmed
- **26 JavaScript/module syntax checks passed** (Home inline scripts, Student/General and Unit sources, and separate Hosting scripts).
- V30 app module payloads decode byte-for-byte to current developer source files.
- One-time committee-to-member insertion is disabled and the hard-coded 2026 committee seed is removed.
- Admin-only list-position logic passes a source regression test: default order, move-up, persistence call and non-admin denial.
- Legacy V1 roster/committee and legacy import-marker exclusions pass regression checks.
- Personal Report-only backup presence and summary tests pass.
- App PWA cache version is updated to V30.
- Firestore rules permit signed-in viewing and Admin-only editing of the list-order setting.
- No operational backup JSON is embedded or packaged in public Hosting.

## Not fully verified
- The browser environment blocked local HTTP navigation, so the complete authenticated UI and mobile PWA were not tested end-to-end. Manual UI acceptance remains necessary.
- Firebase production restore, remote multi-device list sorting, report account linking, and application Firestore rule behavior are unverified until an authenticated test.
- The one-time Admin prompt is an opt-in to *choose* a backup, not an automatic restore.
- The restore function is merge/upsert-based; pre-existing live records remain, absent entries are not deleted. Newer record revisions are skipped unless Admin explicitly allows rollback.

## Recommended post-deploy checks
1. Confirm **Guest** shows no newly seeded committee or member records in a fresh browser profile. Existing old Guest browser storage remains unless cleaned separately.
2. Sign in as Admin. Verify first-launch restore offer, backup preview and three category selectors. Cancel and verify no cloud records change.
3. Use a staging copy of the project to test V13 JSON import, account UID matching, V1 exclusions and report recovery before production restore.
4. Open Admin Unit Management > Layout Editor > List Positions and reorder Members, Committee, Programmes and Finance. Verify a non-admin cannot change or open order controls.
5. Export the Personal Reports-only JSON. Check its `personalData/{uid}/items` records include the complete `versions` branches.
6. Verify V23 Classic Print/Share and V28 PWA behavior remain intact.
