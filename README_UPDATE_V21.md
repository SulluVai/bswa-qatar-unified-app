# BSWA Qatar Unified App V21 — English language and icon corrections

Based on V20. This is a Hosting-only update; no Firestore data migration is included.

## Fixes
- Prevent action icons from being duplicated by leading `+`, `＋`, `X` or legacy action symbols after switching languages, including previously decorated buttons.
- Update translation mappings for New Transaction, Collect, monthly contributions, print/PDF and common reporting labels.
- Prevent the legacy fallback translator from producing partly English/Bengali text (such as `Mayটি`). Unrecognized phrases stay in Bengali rather than displaying corrupted bilingual strings.
- Preserve personal names and authored content without machine transliteration.
- Re-embed the updated Unit and Personal Report module source within Hosting `public/index.html`.

## Deployment
Run `firebase use` and confirm `bswa-a739f`, then `firebase deploy --only hosting`.

## Testing note
Verify labels and icons in both languages including finance transactions and receipts on logged-in accounts. No live Firebase records were altered. Unsupported Bengali phrases may remain untranslated and need individual dictionary entries; this release does not claim universal full translation.
