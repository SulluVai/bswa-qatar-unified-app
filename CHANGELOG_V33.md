# BSWA V33 — consolidated update register

8 December 2026 · corrected archive; Patch 2 emulator suites and user-reported production finance checks passed.

| Area | Implemented change |
|---|---|
| Holiday allowlist | Qatar National Day (18 Dec), National Sports Day (second Tuesday of February); Bangladesh: শহিদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস (21 Feb), স্বাধীনতা ও জাতীয় দিবস (26 Mar), বাংলা নববর্ষ (পহেলা বৈশাখ) (14 Apr), মে দিবস (1 May), জুলাই গণ-অভ্যুত্থান দিবস (5 Aug), জাতীয় বিপ্লব ও সংহতি দিবস (7 Nov), বিজয় দিবস (16 Dec). |
| Islamic events | No generated Shab-e-Meraj, Shab-e-Barat or other Islamic events; no estimated Eid holidays or duplicate built-in Eid entries. Admin can enter confirmed dates manually using Event / Holiday. Existing manually saved calendar records are not erased. |
| Holiday administration | Admin edit/delete for generated single-year holidays and whole annual series; public-readable protected override configuration, with existing custom entry editing retained. No separate holiday panel. |
| Calendar | Four entry types, legacy type mapping without migration, compact views/date/filter controls, category colours, Saturday-first, responsive, non-programme attendance/statistics exclusion, ICS. |
| Monthly reporting | Dynamic completed-programme rows, automatic count and attendance, manual supplemental entry, missing attendance distinction, reconciliation of pre-existing manual values; duplicate বৈঠকাদি removed from organization/training display; historical data retained. |
| Reporting periods | Monthly / Select Months / Annual, no redundant Quarterly Summary or additional month/year selector. |
| Planning | Removed redundant মাসশেষে সাংগঠনিক মানভিত্তিক মোট টার্গেট section, retained মানোন্নয়নের পরিকল্পনা; historical targets preserved and explicit report target edits supported. |
| Homepage | Simplified public banner and navigation, official logo, no login button in banner, existing language/theme/account icons, Facebook/Instagram desktop and footer, no social icons in mobile header. |
| Side menu | Digital Services first, Website second, Account third; social links, version V33 and connection status. |
| Notifications | Shared top bell, per-user read markers for finance notices, select all read, finance links open relevant record; in-app only. |
| Expense approval | Structured finance transactions; council registration by Admin, one approval, multi-select/all approvers, self-approval, authorized pending edit, reapproval after edits, rejection/resubmission, mark paid, protected history, admin-only soft deletion, recipient/requester notifications. Accepted Patch 2 Firestore rules included; both emulator suites passed in user environment. |
| Finance preservation | Explicit one-way cutover, legacy ledger read-only after activation, no historical retrospective approval, receipt floor and counters, new incomes also structured, existing quick contributions and transfer projection integrated, approval info on ledger/receipt/CSV. Cash and approved report treatment separated. |
| Personal Report | V32 Personal Report source, two-page Student/General classic print behaviour retained. |
| Backup | Existing export extended for structured ledger, audit and notification read markers after activation. No live restore, private backup not bundled; browser restore cannot restore structured financial audit records. |
| Release | Folder BSWA_Qatar_Unified_App_V33; version V33; cache version refreshed; isolated emulator test URL. |

## Not completed or not verified

- Firestore rule compilation and integration tests not run; local core and mock browser tests do not prove server security. Production deployment and finance activation blocked until staging validation.
- Custom manually-created annual recurrence and holiday-overlap scheduling warning not implemented. Built-in recurrence and custom manual multi-day entry are supported.
- Optional personalized member homepage, expanded featured images/announcement expiry and section-management enhancements remain deferred. Mobile push notifications not included. Maintenance remains UI-only; existing calendar access model retained.
- Full financial reports/export/receipt and authenticated cross-device testing, full bilingual and native mobile testing outstanding. Read README_UPDATE_V33.md, QA_V33.md, FINANCE_ACTIVATION_V33.md before testing.

## Archive correction (8 December 2026)

- Incorporated the exact Finance Rules Patch 2 rules and additional test script; original Hosting assets and application source remain unchanged. Earlier rules exceeded the expression limit; Patch 2 passed both emulator suites and user-reported production finance checks.
