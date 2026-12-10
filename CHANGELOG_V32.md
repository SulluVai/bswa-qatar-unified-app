# BSWA Qatar Unified App V32 — 7 December 2026

Built from the exact supplied V31 deployment archive. This is a complete Hosting package, locally tested; production acceptance is outstanding.

## Personal Report
- Dashboard monthly reporting calendar; Saturday–Friday, recorded/missing/future dates and current-date highlight. Select any date to open Daily Entry. Activity uses the V31 dayActive() calculation; a recorded date is not necessarily a complete report. Reporting rate counts recorded elapsed days / elapsed days, or no rate for a wholly future month.
- Personal synchronization status above content; Guest, checking, pending, offline, server-confirmed and error states. Cloud confirmation requires personal/conflict/issue server snapshots and no pending personal queue or known relevant error. Local storage failures are shown. Real Firebase integration still requires testing.
- Monthly Planning styling uses existing theme variables, larger input targets, and card spacing. Existing automatic prayer goals, commitments, custom fields, durations and autosave remain. No duplicate progress bars or new View/Edit modes; existing Dashboard achievement bars retained.
- V23 Classic Print functions and V31 Share preparation functions are unchanged byte-for-byte. Student and General print locally verified as two A4 pages each.

## Unit Management / BSWA Calendar
- Saturday-first month and printed calendar; month, week (within selected month), annual summary and agenda modes; Today and date navigation, type/search/status filters, existing authorized scope selector, and upcoming activity list.
- Five types: Programme, Announcement, Deadline, Special Day, Reminder. New optional entryType, endDate, allDay, calendarUrl and countdown fields on existing records. Missing entryType means Programme. No automatic reclassification, migration or data rewriting. To reclassify, open the existing entry and change its type manually. Existing IDs, attendance, guest information and other historical fields remain in storage; non-programmes do not offer attendance actions or contribute to programme counts/attendance totals. Existing organizational report values are not recalculated.
- Type-aware forms, default all-day for new non-programme entries, optional multi-day dates, link and deadline highlight. Existing audience permissions remain. Explicit warning that legacy all-units audience is public. Timed same-scope visible programme overlap warning, with override; not a cross-unit or multi-day scheduling engine.
- Calendar details include type, links, Share and Add to calendar (.ics). Share falls back to copy/prompt. Export uses Qatar time for timed entries, inclusive multi-day end date converted to exclusive end for all-day ICS; no attendees/guest names or internal notes exported by new share controls.
- Printed calendar includes entry types and date ranges, and suppresses attendance figures for other entry types. Existing organizational finance, receipt and report functions retained.

## Home Portal
- BSWA Calendar name, Month/Week/Year/Agenda, type and existing unit filters; mode-aware navigation and current-day button; legacy import ID deduplication, shared public/authorized programme projection with new optional entry metadata.
- Responsive desktop calendar/upcoming panel and mobile stacked layout with compact colour markers. Existing per-unit palette reused. Upcoming activity list with share, .ics, registration/info links, and optional deadline days-remaining display (not a live hour/minute timer).
- No new automatic public audience or access rights. Public summary accepts only existing all-units publications. New finer visibility categories and admin-only publishing are deferred pending server-side permission design; no rules changes.

## Admin Website Management
- Admin drawer: Website Management, Live / Maintenance Notice / Maintenance Mode (UI-only). Bilingual message, explicit Apply, cloud queue confirmation required; notice displayed in portal and module header, full-screen maintenance modal for normal visitors, administrator login path and admin bypass. Existing public portal content record stores optional maintenance settings; no new collection. No automatic write on deployment.
- Strict server-side write blocking is NOT included. Offline or old cached clients may still write; this is not a database lockdown. Before any major maintenance, wait for users to sync, verify Sync Center and test from another signed-out device. Strict rules need separate review/approval and emulator tests. No changes to Firestore rules in V32.

## Release safeguards
- Both developer HTML files renamed V32 and embedded byte-for-byte in public/index.html. PWA cache namespace updated to v32-shell-1. Original Firebase project/configuration, rules, backup implementation, PDF fallback and shared-report page retained.
- Uploaded 7 Dec operational backup used as read-only structural reference (555 document records, five personal report records, three public calendar entries with no entryType). Private backup NOT packaged. No production login, deploy, restoration, deletion, migration or reset performed.

See QA_V32.md and README_UPDATE_V32.md for exact tests and limitations.
