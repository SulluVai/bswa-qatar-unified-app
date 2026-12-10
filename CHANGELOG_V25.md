# BSWA Unified App V25 — A4 Monthly Report PDF Redesign

- Rebuilt PDF-sharing output with a readable A4 portrait layout.
- Page 1: organized monthly summary with one row per indicator.
- Following pages: daily activity detail in groups of four indicators, preserving all recorded dates.
- Comment pages: separate legible note cards, with long entries split across cards without truncation.
- Headers contain the BSWA emblem, report version, month and member details. Footers have page numbering.
- PDF export renders each page independently instead of cutting up one narrow HTML table, addressing clipped pages and tiny Bengali text.
- Browser Print uses the same report template, so downloaded and printed versions match.
- No changes to Firestore records, access controls, authentication, or backup format.
