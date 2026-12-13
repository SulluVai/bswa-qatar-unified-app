# V37 Dev10 — combined Dev9/10

See CHANGELOG_V37_DEV10.md and QA_V37_DEV10.md. Development only.

# V37 Dev7 — emulator-only support and help administration

See CHANGELOG_V37_DEV7.md. Existing production deployment guards retained.

# V37 Dev5 update

Explicit per-account personal library snapshot save/restore for local-emulator testing only. See CHANGELOG_V37_DEV5.md. Existing V36 production unchanged.

# V37 Dev4 — development only

- Unit Monthly Plan: compact responsive section/target cards, labeled mobile programme cards with the existing input paths and existing Add to programmes behavior; preserve original plan data and PDF template. Disable programme actions for read-only and consolidated views.
- Personal Reporting: native compact embedded header and period toolbar, remove duplicated hero branding, responsive desktop sidebar and mobile navigation, light/dark theme tokens. Keep all existing report fields, versions, period controls and original print layouts.
- Help: seven new bilingual guide articles for implemented workflows. Local library guides reflect local-only limits. Fix page layering for Help and Advanced Settings, preventing the covered iframe from intercepting pointer and keyboard interactions.
- Updated regression tests, cache namespace and release documentation. No changes to financial calculations, cloud schema, Firestore rules, private library text, or production guards. No new paid service.

# V37 Dev3 — development only

- Library source template separated from private local book data; separate local emulator configuration and production hosting exclusion.
- Approximate Banglish romanization, transposition matching, ranking and top-bar navigation search.
- Programme week/year/custom periods, orientation and black-and-white option; monthly outstanding contributions filter.
- No Firestore rules or live data changes. All production guards remain.

# V37 Dev2

See CHANGELOG_V37_DEV2.md: native library, source covers/reader, independent themes, unified navigation and local management corrections; not production ready.

# V36 RC1 change register

| Reference | Changes in this candidate | Remaining verification or limitation |
|---|---|---|
| V36-01 | Centered maintenance landing, original logo, bilingual toggle, theme, optional reopening time, social shortcuts and preserved admin login | Verify actual maintenance locks/reopening and mobile |
| V36-02 | Directory PDF grouping, human-readable filters, statistics, group totals, serials, bilingual name lines, conditional landscape, repeated table headings, footer, one generated PDF for preview/print/download/share | Inspect real-device rendering, long fields, wide landscape and print viewer |
| V36-03 | Bismillah and standardized organization heading in personal and unit prints, directory/native PDFs, receipts and shared-report page | Verify Arabic shaping and every output type on actual devices; complete print/share parity not certified |
| V36-04 | Member-linked approval snapshot and Firestore rule extension; canonical member checks, authorized unit edits, historical identity handling, immutable records and existing invalidation/revocation | Admin must verify linked member identity; roster is legacy JSON and rules cannot parse it. Verification uses trusted administrator projection bound to source revisions. New rules require emulator compilation and tests. |
| V36-05 | Desktop daily and plan two-column layout, preserved existing fields, compact date picker, weekly date navigation, removal of duplicated day controls, mobile layout retained | User acceptance on real mobile/desktop |
| V36-08 | Shared hub header design, real logo, mobile Settings and notifications, desktop shortcuts, social icons moved out of header | Device testing |
| V36-09 | Context-specific quick settings and full-page-style master settings, Advanced Settings sidebar shortcut, shared common settings, default authorized unit preference | Some advanced categories open original controls rather than rewrite them; role and sync checks required |
| V36-10 | Sidebar Help Center, bilingual searchable guide topics, contextual help, permission-aware display | Context help opens module topic; real screenshot tutorials and exhaustive instructions not complete; official support contact, feedback submission and admin article publishing pending separate specification |

V36-06 and V36-07 deferred to V37. No new full unit monthly plan or full personal navigation redesign. No live data migration, finance reset, authentication change or deployment performed.

## V37 Development 1
See CHANGELOG_V37_DEV1.md. V36 remains live.

## Dev16 checkpoint
Shared navigation design and compact Monthly Plan controls with private note added; inherited and new core/source checks passed. Browser/emulator acceptance and all previously outstanding feature requirements remain open. See QA_V37_DEV16.md.
