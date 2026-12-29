# BSWA Qatar V39 RC1 — prepare before launch

This is a complete source-tree **release candidate**, not a production deployment or certified release. The current live project is `bswa-a739f`. Do not deploy using the normal Firebase configuration. No real backup, real book payload, account data or approval receipt is included. Do not restore backups for an ordinary upgrade.

## 1. Local review
Extract the ZIP into a **new** folder. Open PowerShell in the extracted `BSWA_Qatar_Unified_App_V39` folder (where Prepare-V39.ps1 is located). Do not overwrite your V38 installation.

Run the optional local server:
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Review-V39-Local.ps1
```
Visit http://127.0.0.1:5000/?emulator=1#app=library and http://127.0.0.1:4000/. Only use synthetic/demo accounts and documents. An empty emulator is intentional. The automated browser/emulator tests independently seed and verify synthetic accounts, books, drafts and syllabuses. Do not import production backups into a hosted emulator. Stop with Ctrl+C before preparing.

Check the actual UI in both desktop and phone-sized viewports; both Bengali and English; Light/Dark/Sepia. Check reader toolbar, scrolling after settings close, Back navigation, bookmark icon, word search, note/highlight, per-book reset; edit as manager/admin and no manager controls for members; PDF/cover replacement and removal; duplicate review; order/hide/show/trash; overall/library help, YouTube and role visibility; syllabus manual/automatic/OR controls. Also check existing account, personal reports, member, committee, finance, receipts, calendar and notice navigation. Do not confirm visual approval if any problem remains.

## 2. Prepare
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Prepare-V39.ps1
```
This checks exact source, regression tests, demo security rules and actual Chromium SDK/Firestore/Hosting. It must create its own QA receipt. Never copy a V38 receipt. The script asks for visual approval only when tests pass. It then asks for private backups, current published Firestore rules and Hosting release reference. If any error appears, stop and send the exact output.

The supplied Dec 29 backups were structurally checked: 852 operational records and 5 matching personal reports, both maintenance locks true. These are **not embedded**. Use fresh exports (maximum 24 hours) while full maintenance remains enabled; re-export if changed or stale. The operational export includes catalogue metadata but not the immutable book asset chunks; retain the original authorized source JSON/PDFs and a separate Library Management backup when available. Do not restore anything for this upgrade.

Copy currently published V38 rules from Firebase Console > Firestore > Rules into a UTF-8 .rules file (not the local V39 file). The preflight checks exact prior V38 rules. Record the current Hosting release reference from the Console. If the published rules differ, stop for review. The script sets the release evidence privately; keep it out of Git and Hosting.

## 3. Go live only after all gates pass
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Go-Live-V39.ps1
```
Type GO-LIVE-V39 only if ready. Rules deploy first, then Hosting; receipt binds the exact source and prior rules. No migration or restoration is executed. Do not deploy if preparation failed, or skip any gates. Keep maintenance enabled during live checks; unlock manually only after success. If failure occurs after rules deployment, stop and review prior release/rules instead of blindly rolling back.

## 4. Library setup after launch
- Existing published books, cloud records, drafts, permissions and per-user storage remain in place.
- Tafheemul Quran previously was a hard-coded external tile. To manage it as a real editable book, use Library Management > Books > Add Tafheemul Quran, review the title/author/link and publication rights, and publish. If an equivalent existing catalogue entry exists, use it instead. The hard-coded tile is removed to avoid a hidden/deleted book reappearing. No automatic seeding.
- The সাথী সিলেবাস and কর্মী সিলেবাস buttons create editable draft presets with section headings only. Existing syllabuses are not overwritten. Add and verify actual syllabus items, link books or add alternate editions and publish. No official syllabus content was supplied/verified for automatic publication.
- Enhanced Help Centre articles use a new role-scoped collection. Old help and support records are retained. Administrators manage new bilingual articles, order, status, audience and links in Advanced Settings > Administration. Preview and archive; YouTube plays on request where allowed.
- The reader's text identity stays stable for media-only file changes; changed text can invalidate prior reading progress, and annotations are retained for review.
- A purge is an irreversible catalogue/draft tombstone, not physical deletion of immutable historical assets. It prevents ID reuse; original storage remains for preservation/recovery.

## Status
The release is blocked until mandatory local emulator/browser tests and manual visual verification succeed. Do not describe this zip as production-verified. No production Firebase contacted in preparation.
