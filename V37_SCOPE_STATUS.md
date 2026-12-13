# V37 scope and completion status — Development 1

All 11 roadmap items remain the target. This is a **partial implementation**, not approval of reduced final scope. No production release.

| Reference | Status | Delivered / remaining |
|---|---|---|
| V37-01 Unit Monthly Plan | Pending | Existing V36 layout retained. Full redesign pending. |
| V37-02 Personal Report navigation | Pending | Existing V36 navigation retained. Responsive redesign pending. |
| V37-03 Help tutorials | Pending | Existing guides preserved; smart keyword search improved. Verified screenshots, complete bilingual articles pending. |
| V37-04 Support and feedback | Pending | No dummy support endpoint or upload workflow. Contact, handling, notification and storage decisions pending. |
| V37-05 Admin Help | Pending | Secure article/category editing, publishing and revisions pending. |
| V37-06 Daily Entry | Implemented for local testing | Compact numerical and check rows; no Amount placeholder; rolling seven dates centered, Friday and record markers; SVG date icon. Mobile and real device verification pending. |
| V37-07 E-Library | Development preview only | Local emulator Home/drawer entry, seven titles metadata, local search/saved titles, theme, demo book/section/item/syllabus add/edit, personal completion and demo requests. No licensed book text, cover, media or external resource hosted. No cloud account/library role integration, central catalogue, secure publish, revision history, real book reader/import, bookmark/resume or backup. Preview changes in memory only. No audio activation. |
| V37-08 Universal Smart Search | Partial | Shared JavaScript matcher, predefined BN/EN/Banglish aliases, digit normalization, partial matches, limited one-edit Latin typo tolerance; applied to selected roster/finance/member picker/program/Access Manager/help/history search paths. Full phonetic transliteration, ranking, instant suggestions, recent searches, global search, every search field and exhaustive privacy audit pending. |
| V37-09 Design consistency | Partial | Help/Advanced Settings non-modal panels under existing global top bar, removed duplicate branded header; compact Daily Entry styling. Full common design system, mobile/keyboard accessibility audit, all other pages, icon standardization and final theme parity pending. |
| V37-10 Programme Print | Partial | Current selected month and current filters; Calendar only, List only, Both; landscape seven-column calendar, Friday shading, attendance columns, missing vs explicit 0, notes. Weekly/year/custom periods, guest fields, status localization, unit color legend, individual programme and attendance sheets, advanced filters/orientation, Preview/Download/Share parity, full multi-page QA pending. |
| V37-11 Finance Print & digital receipts | Partial | Dedicated monthly collection and monthly cash ledger from authorized scope, all matching current-roster members, assigned/collected/due/excess values, sync/readiness guard. Browser print/PDF only. Historical roster and pledge reconciliation, annual/outstanding/individual/upper-level/summary reports, date and grouping filters, new A5/PNG/PDF receipt, complete shared PDF engine, account-confirmed signatures, signature pad, QR verification, notification/history/backups, security tests pending. |

## Explicit deferrals retained
External media hosting, audio streaming/upload/download, offline media and Personal Report study integration are not activated. Keep future audio URL field in the developer preview. No paid services, no storage subscription, no new Firestore rules or migrations. Public book distribution requires verified rights and reliable source text. No fabricated approvals or signatures.

## Next implementation order
1. Complete shared UI/accessibility and navigation; extend matcher and authorized global search.
2. Complete Unit Monthly Plan and Personal Report navigation.
3. Design authenticated E-Library schema and rules; verify source materials, implement catalogue, syllabus, bookmarks/progress, notifications and backups with rule tests. Use actual accounts and server timestamps for permissions; do not trust preview local data.
4. Finish Programme/Finance PDF parity and digital receipt confirmation workflow with immutable version-bound identities and security tests.
5. Finish Help/Support workflows and verified guides.
6. Full regression, emulator security, data safety, desktop/mobile and production acceptance gates.
