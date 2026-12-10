# BSWA Qatar Unified App V31 — QA & Limitations

## Tests performed
- JavaScript syntax: 10 inline scripts in Hosting HTML, 4 each in Personal and Unit sources, vendor/native PDF, PWA service worker and backup module.
- Deployed embedded module payloads decode exactly to V31 developer source files.
- Student and General `printReport` demo fixtures produced **two pages each, A4 portrait** in Chromium's PDF output.
- The prayer-target/commitment paragraph did not appear in either resulting Print DOM. General report included **শাখা:** on both pages.
- Dependency-free local PDF fallback created a valid A4 PDF with two pages, verified by `pdfinfo`.
- Isolated Share dialog harness: initial click prepared PDF; Download PDF saved a valid A4 PDF; simulated native `navigator.share` was invoked by the second tap; a repeat Share tap regenerates rather than uses a stale cached file.
- Calendar SVG bad path removed in all three source locations, replaced with bounded path.
- Firestore rules and Firebase Hosting configuration compared to V30 and retained unchanged.
- No private operational data included in ZIP.

## Limitations (do not overstate tests)
- No authenticated Firebase production integration test or live write performed.
- Native Share API simulated in headless Chromium; actual Android, iOS Safari/PWA need user acceptance testing.
- Local Canvas PDF fallback is **not pixel-identical** to the V23 HTML Print renderer; it preserves the two logical pages and data fields with simpler styles. Prefer online HTML renderer for closest layout, or Print → Save as PDF for exact print output.
- Second-device simultaneous order changes, cloud conflict resolution, and non-admin UI access have not been verified end-to-end in production. Firestore rules enforce admin writes to shared list-order record.
- No full app-login simulation possible without live Firebase credentials. Independent print fixture page logged expected errors about missing portal hub; those errors do not imply live app errors.
- User should take a new complete operational backup before production deployment; deployment is Hosting-only.
