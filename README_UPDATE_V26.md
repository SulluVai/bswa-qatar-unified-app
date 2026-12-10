# BSWA Qatar Unified App V26 — Ready for Hosting Deployment

## Change
The Monthly Report **Share PDF** button now builds its pages using the *same* `printReport()` renderer as the Print button. Both use the V25 A4 report markup; shared pages are encoded losslessly as PNG rather than JPEG. This update addresses mismatch and fuzziness in the shared PDF.

## Deploy
1. Keep a backup of the current site and an operational backup of BSWA data.
2. Unzip V26 and open PowerShell in the folder with `firebase.json`.
3. Check the selected project with `firebase.cmd use` (expected `bswa-a739f`).
4. Deploy `firebase.cmd deploy --only hosting`. No Firestore rules change.
5. After hard-refreshing the site, compare **Print** and **Share PDF** for the same month and report type. Confirm consistent page count, Bengali glyphs, totals, page breaks and comments. On mobile, test the system share sheet; unsupported browsers will download the PDF for manual attachment.

## Limitations
The generated share file uses the device's HTML-to-canvas renderer and may look slightly different from the browser's native vector PDF export; its report markup and A4 page dimensions are shared with Print. The PDF libraries are loaded on demand from CDN and require network access unless cached. No live Firebase test or native WhatsApp share test was carried out.
