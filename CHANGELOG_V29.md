# BSWA Qatar Unified App V29 — Restore V23 Classic Reports

## Changes
- **Print:** Re-enabled the original V23 classic template for both Student and General Personal Reports. Page 1 presents the compact full-month daily entries and comments; Page 2 presents Plan/Achieved/Remaining totals. The original V23 formatting and 13 mm A4 page margins are preserved.
- **Share PDF:** Shares a PDF file generated from the **same printReport() HTML** as Print, split into the original V23 daily and monthly-summary sections. Uses high-resolution PNG page capture to preserve Bengali text as well as possible. Long notes spill onto additional PDF pages rather than being cut off.
- **No rollbacks:** Preserves V28 Firebase, per-unit permissions, calendar, member contacts, comments, PWA install, logo, language and sync handling, and all underlying storage schemas.
- Updates PWA service worker cache from v28 to v29 so installed users fetch the new code.

## Caveats
- Native Print PDF uses browser typesetting, while Share PDF uses a raster image of the same markup; PDFs therefore cannot be guaranteed pixel-for-pixel identical across devices. A4 sizes, visual styles, source data, and section order are aligned.
- Very long comments may increase the page count; standard-length reports use the compact classic layout.
- Share PDF loads html2canvas and jsPDF from CDN when needed and requires internet access for first use unless the libraries are already cached.
- Hosting-only deployment; does not alter Firebase database or Firestore rules.
