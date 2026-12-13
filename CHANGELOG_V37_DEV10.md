# V37 Dev10 — combined Dev9 and Dev10

- Adds local-emulator-only, authenticated receiver/contributor confirmation records tied to live V33 contribution event/version and verified member identity. Rules compare snapshot against actual financial transaction, reject stale/forged signatures and mutation/deletion, and protect receipt access.
- Adds reference-code workflow, separate A5/A4 browser print confirmation with official logo, Arabic header, bilingual labels/amount words, server timestamps and QR reference. Existing manual receipts, numbering, PNG and financial records unchanged.
- Adds separate admin-approved metadata publication/unpublication from saved central drafts with explicit rights checkbox, revision guards, published-only public queries, read-only list in E-Library. No private draft details, book texts, media, or copyrighted publication.
- Adds opt-in, conflict-safe personal library polling after manual pairing. One-sided changes can sync; divergent changes stop, with no silent merge. Only while visible library is open outside active reader, no automatic restart or paid service.
- Adds core checks, synthetic browser checks, one combined emulator command including new receipt/publication rules suite. New rules require actual emulator testing before release. No production deploy, no live records modified. Existing functionality and private data exclusions retained.
