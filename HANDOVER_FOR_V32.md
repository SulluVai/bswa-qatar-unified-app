# BSWA Qatar Unified App — V32 Development Handover

**Copy this file into a new ChatGPT conversation within the user's Sulaiman Project. Attach `BSWA_Qatar_Unified_App_V31_Ready_for_Deployment.zip` to that new conversation.**

## Project identity
- Name: BSWA Qatar Unified App (Bangladesh Student Welfare Association, Qatar).
- Target web app: https://bswa-a739f.web.app/
- Firebase project ID: `bswa-a739f`.
- Base for future work: **V31 deployment source ZIP**, not an older version, previous-chat code snippets or a backup JSON.
- Tech: HTML/CSS/JS, Firebase Hosting, Authentication, Cloud Firestore, PWA, bilingual Bengali/English.
- Main screens: Home Portal, Personal Reports (Student and General), Unit Management (Members, Committees, Programmes, Finance, Receipts, Calendar), Digital Library tile, Admin, Settings, Backup & Restore.
- Packaging: `public/index.html` embeds Personal Report and Unit Management source HTML as base64 `const MODULES={monthly:'...',unit:'...'}`. On edits to developer source files, **regenerate the embedded base64**, check JavaScript syntax, and compare exact decoded bytes. Firebase config and rules live in the package root and `public/`.

## Mandatory retained choices
1. **V23 Classic A4 Print layout**: page 1 detailed daily table and comments; page 2 monthly summary. Same content in Share. **Never reintroduce the supplementary prayer-target and commitment paragraph shown in the user's 2026-12-04 screenshots**. Prayer indicator rows/values remain.
2. **General Print includes `শাখা:`** on both A4 pages, as does Student.
3. Share button: **prepare PDF then Share PDF or Download PDF**. Native share must begin synchronously from the second tap. Online HTML raster renderer gives closest styling to Print; local Canvas PDF renderer is available if unavailable. Test on real devices before certifying.
4. V30 removed 31 default 2026 committee appointments, one-time committee-to-member auto insertion, Guest demo inserts, and legacy V1 roster/committee records during restore. Keep these removals.
5. Do not erase Firestore data or Auth accounts, reset finances/receipts, change member IDs, change personal report storage keys or auto-restore JSON during deployment. Preserve existing Guest data when possible. Never put operational data backups in Hosting.
6. Admin-only list-order panel controls Members, Committee, Programmes and Finance display order. Global key `BSWA_UNIT_V2::list-positions` is an admin-controlled Firestore `siteData` record; normal signed-in users may view, not edit. V31 has explicit legacy mapping and Hub's cloud subscription. Actual multi-device cloud sync remains to be verified.
7. Calendar icon shared path was malformed in V30; V31 fixed it in the hub and both modules. Protect against overflow. Update service worker/cache namespace with future releases.
8. Application supports bilingual UI, light/dark modes, PWA install with official logo, personal reports and Unit Management permissions, finance/receipt consistency, cloud backup and restore.

## Backup and restore
- Complete operational backup covers app-accessible Firestore records, including Personal Reports for discovered accounts and Unit Management; separate Personal Reports-only export is optional.
- Original backup is private. It does not contain Firebase Authentication passwords/accounts or unsynced Guest data on other devices.
- In V30, a restore log from 2026-12-04 reported 47 records restored, 77 excluded, 6 failures: five existing historical notifications failed to overwrite due to Firestore rules, and one newer deleted storage-test record was protected. V31 classifies existing notifications as Already Exists and newer revisions as Protected. This does **not** justify running a new restore after V31 deployment.
- Firebase project remains `bswa-a739f`, so routine V31→V32 deployments should be Hosting-only unless a specific data/rules change is approved. Take fresh backup before every deployment.

## V31 implementation and test status
- V31 source: `developer/BSWA_Personal_Report_Module_Source_V31.html`, `developer/BSWA_Unit_Module_Source_V31.html`, `public/index.html`, `public/admin-backup.mjs`, `public/vendor/bswa-native-pdf.js`, `public/sw.js`.
- Both Student and General Print produced two-page A4 PDFs with demo data; removal of supplementary paragraph and General `শাখা:` verified.
- Browser harness generated and downloaded a valid two-page A4 PDF using local renderer, then simulated a native-share API call from second tap. **Actual real-device sharing, authenticated production usage and cross-device admin ordering are unverified.**
- No production Firebase write/deploy was performed in making V31.

## Development methodology for V32+
1. Examine uploaded V31 source as canonical, then describe required changes and affected data/access paths.
2. Implement all agreed changes in both developer module files and re-embed into `public/index.html`.
3. Preserve previous features; do not overwrite live data, disable privileges, or silently migrate Firestore records.
4. Run syntax/source tests and representative browser tests; inspect generated sample PDFs, account/role permission handling, synchronization, backups, receipts and PWA cache changes.
5. Package a **complete ready-for-deployment ZIP** named `BSWA_Qatar_Unified_App_V32_Ready_for_Deployment.zip` with clear README/CHANGELOG/QA limitations.
6. User deploys separately. Never state deployment occurred unless verifiably done.

## Handover request to paste in the next chat
> Continue BSWA Qatar Unified App development from **V31**. Use my uploaded V31 deployment ZIP as the authoritative source. Please read `HANDOVER_FOR_V32.md`, `README_UPDATE_V31.md`, `CHANGELOG_V31.md` and `QA_V31.md` in that ZIP. For each new change, preserve all working V31 features and Firebase data, update both module source files and the base64-embedded deployment HTML, run available tests, and provide a full tested V32 deployment ZIP. Do not automatically migrate/restore/delete production data. Distinguish verified local tests from live-device and Firebase tests.
