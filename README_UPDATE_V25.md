# BSWA Qatar Unified App V25 — Deployment & QA

**Scope:** A4 Monthly Report PDF share/print template only, based on V24. No database or rules changes.

## PDF layout
- First page: overall monthly activity summary with target, achieved, remaining and units.
- Next pages: daily records grouped into four indicators per page to retain readable Bengali labels and numbers.
- Comments and daily notes linked to monthly comments are included in separate pages, without arbitrary truncation.
- BSWA logo, user, reporting month, report version and page count on each page.
- Loads `html2canvas` and `jsPDF` separately from Cloudflare on the first share action. Requires internet for first load, as in V24. If unavailable, Print -> Save as PDF (A4) is the fallback.
- Pages are rendered separately, so the PDF may have more than two A4 pages. This is intentional: readability takes priority over squeezing 16 activities into a single page.

## Deployment
1. Make a fresh operational backup and keep the current V24 ZIP for rollback.
2. Extract the V25 ZIP and open a terminal in the folder containing `firebase.json`.
3. Confirm `firebase.cmd use` selects `bswa-a739f`.
4. Run `firebase.cmd deploy --only hosting`. No Firestore rules update required.
5. Test Student/General reports, months with 28/30/31 days, comments with long Bengali paragraphs, and PDF sharing on an Android/iPhone as well as desktop browsers.
6. Check all pages in a PDF viewer: no clipped footer, text, tables or missing glyphs.

**Not tested:** Native mobile WhatsApp PDF share sheets and authenticated production Firebase reads.
