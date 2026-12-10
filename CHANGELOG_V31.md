# BSWA Qatar Unified App — V31 Changelog

**Base:** V30 | **Firebase project:** `bswa-a739f` | **Release type:** application/Hosting code update.

## 1. V23 Classic Print report
- Student and General Personal Reports retain the compact two-page A4 layout: daily table and comments on page 1; monthly plan/actual/remaining on page 2.
- Removed the entire supplementary prayer-target/commitment paragraph shown in the user's screenshots from both Student and General Print reports.
- Removed the additional prayer-target footnote on the second page (replaced with neutral calculation guidance). Prayer indicators and their data/targets remain in the actual report tables and calculation functions.
- Added **শাখা:** (unit/branch name) to both pages of the General Personal Report, using the same `reportBranch()` resolver already used in Student Reports.

## 2. Share-PDF reliability
- Share is now a **two-step flow**: first tap prepares the PDF; dialog presents **Share PDF**, **Download PDF**, **Prepare again** and **Close**.
- The second Share tap invokes `navigator.share({files:[pdf]})` synchronously inside that click event; no asynchronous PDF rendering occurs before the native API call.
- Exact V23 HTML raster PDF is preferred when the existing online `html2canvas`/`jsPDF` renderer is available.
- Added a small **locally hosted, dependency-free Canvas-to-A4-PDF fallback** at `/vendor/bswa-native-pdf.js` for cases where the online renderer fails/times out. This fallback draws report contents into the same two logical pages, but its visual styling can differ from the print-perfect HTML renderer.
- PDF Download remains available even if the browser cannot open native file sharing.
- Improved ready/error feedback; Share no longer automatically launches Print on error. Always regenerates on a new Share tap to avoid stale report PDFs.

## 3. Calendar icons
- Corrected malformed `calendar` SVG path in Home Portal and both source modules; removes excess lines extending outside 24×24 icon viewport.
- Updated PWA service-worker cache namespace to `bswa-qatar-v31-shell-1` and added locally hosted PDF renderer to the public shell resource cache.

## 4. Admin List Positions
- Preserved the Admin-only order editor for Membership Directory, Committee, Programmes and Finance.
- Added explicit key recognition for list positions in the module's legacy synchronization-key mapping (the primary Hub cloud bridge already synchronizes this global setting).
- Added clearer save/reset feedback and error handling and identifies Sync Center as the place to inspect pending updates/conflicts.
- Display order only. No member, financial, receipt or committee records are rewritten by an order action.

## 5. Backup/Restore status improvements
- If a historical notification already exists, the restore safely counts it as **Already Exists** rather than triggering a prohibited update.
- Newer server revisions rejected for protection are counted as **Protected** instead of **Failed**.
- Restore summary now distinguishes Restored, Already Exists, Protected, Excluded and Failed.
- No automatic restore, no data deletion or migration, and original V30 legacy V1 exclusions remain.

## Data preservation
- `firestore.rules`, `firebase.json`, Firebase Auth/project settings, members, financial records and personal report storage schema are **unchanged from V30**.
- This ZIP **does not contain any operational user-data backup JSON**. Data remains in Firebase; deployment of the Hosting directory does not purge Firestore.

## Limitations
- Local Chromium tests cover sample Print PDFs and a simulated native Share API; real Android/iPhone file-sharing and live authenticated Firebase multi-device list sync remain to be verified.
- Online Share renderer is still from the existing CDN, but there is now a local fallback that does not require that CDN. The fallback has consistent data/pages, not pixel-identical styling.
- No Firestore production deployment or live data changes were performed as part of preparing V31.
