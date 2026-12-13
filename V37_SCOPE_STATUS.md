# V37 scope and completion status — Development 4

All 11 roadmap items remain the target. This is a **partial implementation**, not approval of reduced final scope. No production release.

| Reference | Status | Delivered / remaining |
|---|---|---|
| V37-01 Unit Monthly Plan | Responsive layout implemented for local testing | Compact target/name cards, section navigation and responsive programme table/cards, accessible input labels, disabled write actions for read-only/consolidated view. Original fields, period selection and data paths retained. Full bilingual/real-device acceptance and final period-navigation review pending. |
| V37-02 Personal Report navigation | Responsive header/navigation implemented for local testing | Native embedded period toolbar, no redundant hero logo/branding, compact desktop sidebar, accessible mobile navigation; existing period selectors, report version and data functions retained. Real-device and permission/layout acceptance pending. |
| V37-03 Help tutorials | Partial | Seven additional bilingual guides covering current search, planning, print reports and local library. Library topics visible only with local library bridge. Verified screenshots and exhaustive help coverage pending. |
| V37-04 Support and feedback | Pending | No dummy support endpoint or upload workflow. Contact, handling, notification and storage decisions pending. |
| V37-05 Admin Help | Pending | Secure article/category editing, publishing and revisions pending. |
| V37-06 Daily Entry | Implemented for local testing | Compact numerical and check rows; no Amount placeholder; rolling seven dates centered, Friday and record markers; SVG date icon. Mobile and real device verification pending. |
| V37-07 E-Library | Improved local development implementation | Original V1.6 covers/text/reader, shared app shell, native sidebar, mobile navigation, local bookmarks/progress/favourites, independent persistent reading preferences, bilingual UI, admin-only local book/syllabus editor, local requests. Real cloud catalogue, Library Manager permission, centralized syllabus/publishing/request notifications, secure backup and rule tests, authorized content verification remain pending. Audio inactive. |
| V37-08 Universal Smart Search | Partial | Shared JavaScript matcher, predefined BN/EN/Banglish aliases, digit normalization, partial matches, limited one-edit Latin typo tolerance; applied to library and selected roster/finance/member picker/program/Access Manager/help/history search paths. Dev3 adds approximate Bengali romanization, bounded typo/transposition matching and relevance ranking. Global navigation search via top bar/Ctrl+K covers authorized pages and services only. Full cross-record global search, private recent searches, comprehensive coverage and privacy audit remain pending. |
| V37-09 Design consistency | Partial | Help/Advanced Settings non-modal panels under existing global top bar, removed duplicate branded header; compact Daily Entry styling. Dev2 native library, theme contrast and modal context corrections added. Dev4 corrects Help/Advanced page stacking above module frame and makes covered iframes inert. Full common design system, mobile/keyboard accessibility audit, all other pages, icon standardization and final theme parity pending. |
| V37-10 Programme Print | Partial | Current selected month and current filters; Calendar only, List only, Both; landscape seven-column calendar, Friday shading, attendance columns, missing vs explicit 0, notes. Dev3 adds week/year/custom date filters (up to 366 days), monthly grids within selected range, orientation and grayscale options. Dedicated weekly layout, guest fields, status localization, unit color legend, individual programme and attendance sheets, advanced filters/orientation, Preview/Download/Share parity, full multi-page QA pending. |
| V37-11 Finance Print & digital receipts | Partial | Dedicated monthly collection and monthly cash ledger from authorized scope, all matching current-roster members, assigned/collected/due/excess values, sync/readiness guard. Browser print/PDF only. Dev3 adds monthly outstanding filter based on current roster and disclosed fallback pledges. Historical roster and pledge reconciliation, annual/individual/upper-level/summary reports, date and grouping filters, new A5/PNG/PDF receipt, complete shared PDF engine, account-confirmed signatures, signature pad, QR verification, notification/history/backups, security tests pending. |

## Explicit deferrals retained
External media hosting, audio streaming/upload/download, offline media and Personal Report study integration are not activated. Keep future audio URL field in the developer preview. No paid services, no storage subscription, no new Firestore rules or migrations. Public book distribution requires verified rights and reliable source text. No fabricated approvals or signatures.

## Next implementation order
1. Finish shared UI/accessibility and cross-record authorized global search.
2. Validate Dev4 Unit Monthly Plan and Personal Report navigation on real devices; finish remaining period-navigation/bilingual details.
3. Design authenticated E-Library schema and rules; verify source materials, implement catalogue, syllabus, bookmarks/progress, notifications and backups with rule tests. Use actual accounts and server timestamps for permissions; do not trust preview local data.
4. Finish Programme/Finance PDF parity and digital receipt confirmation workflow with immutable version-bound identities and security tests.
5. Finish Help/Support workflows and verified guides.
6. Full regression, emulator security, data safety, desktop/mobile and production acceptance gates.

## Dev2 corrections
See CHANGELOG_V37_DEV2.md, QA_V37_DEV2.md and START_HERE_V37_DEV2.md. The 13 approved standards are binding acceptance requirements, not all passed. All 13 Dev2 UI corrections addressed at local implementation level; exhaustive real-device and production QA pending. Never declare V37 complete while roadmap items remain pending.
