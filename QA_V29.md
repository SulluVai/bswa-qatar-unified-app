# BSWA Qatar Unified App V29 — Quality Assurance

## Basis
- **Source release:** V28, with all non-report source files retained byte-for-byte except the service worker cache-version bump.
- **Requested layout:** Original V23 classic compact two-page A4 reports, for Student and General versions.

## Verification completed
1. The original V23 print functions were confirmed to be present unchanged within V28, but bypassed by V25's newer renderer. V29 re-enables those original functions.
2. Chromium rendered demo-data Student and General A4 Print reports in **two pages each**.
3. For identical demonstration records, rasterized V29 Print pages compared pixel-for-pixel against the original V23 preview PDFs: **mean absolute pixel difference 0.0** on each of all four pages at 72 dpi (verified using PyMuPDF).
4. Both Share flows use the same `printReport({autoPrint:false})` output for the first page (daily table/comments) and second page (plan/actual/remaining summary).
5. Share-PDF construction passed mocked html2canvas/jsPDF tests: one PDF object, two rendered page images, one intervening addPage, A4 portrait and a valid `.pdf` filename in Student and General modes.
6. All Personal Report inline JavaScript syntax checks passed; ZIP and current manifest checks passed.
7. Compared unchanged files against V28 SHA-256 hashes. `firestore.rules`, `firebase.json`, PWA manifest, install script, Firebase/auth/backup scripts and Unit module are identical to V28.
8. Service worker cache name changed to V29 to trigger fresh asset loading after a Hosting deploy.

## Not fully tested
- Real canvas capture using the CDN scripts could not be tested offline; a mock validated the rendering flow instead. Screenshots can differ from browser-native text-based Print PDFs in sharpness.
- Android/iPhone share-sheet behavior, browser-to-WhatsApp sending, and Firebase authenticated sync were not tested against the live project.
- Extremely long comments might extend beyond two pages and need a deployed browser acceptance test; the share flow slices content onto extra A4 pages instead of truncating it.

## Acceptance checks after deploying
- Print and Share a filled Student report; compare the heading, first-page daily grid and comments, and second-page summary.
- Repeat for General reports, both language modes, and on at least one mobile phone.
- Verify installed-PWA update, offline shell, sign-in, and existing data/role settings without migrating Firebase data.
