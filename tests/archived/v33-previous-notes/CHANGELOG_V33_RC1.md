# BSWA Qatar Unified App V33 RC1 — Update register

**Release date: 7 December 2026. Status: local-tested partial release candidate; NOT approved for live deployment.** V32 remains the production baseline. The mandatory expense approval feature is not implemented. The candidate is provided for isolated review, not as a completed V33.

## Implemented changes

| Area | Changes |
|---|---|
| Calendar navigation | Compact month/year heading and selector; month/week/year/agenda tabs; type, unit and holiday-category filters; reset; responsive controls. |
| Calendar entry types | Programme, Announcement, Event / Holiday, Reminder. Legacy Special Day and Deadline map to Holiday and Announcement at read time; original records preserved. |
| Holidays | Built-in recurring fixed-date Bangladesh and Qatar holidays; Qatar Sports Day second Tuesday of February; estimated Islamic dates; estimated Qatar Eid public-sector leave periods; labels, colors and category filter; no separate panel. |
| Holiday editing | Custom entries through existing calendar form; Bengali/English titles, category, tentative status, optional link to built-in occurrence for replacement; public overrides use existing publication access. Built-ins generated dynamically, no bulk data seeding. |
| Calendar statistics | Non-programmes excluded from programme statistics and attendance actions; existing attendance/records retained. |
| Monthly Report | Dynamic বৈঠকাদি ও প্রোগ্রাম rows; completed programmes automatically aggregated by month and unit; manual additions; missing attendance distinguished from zero; no unnecessary empty rows. |
| Historical report protection | Existing nonzero legacy category totals take precedence until explicit reconciliation; existing legacy fields retained; manual supplemental entries stored separately. |
| Duplicate meeting section | Removed duplicate বৈঠকাদি display from সংগঠন ও প্রশিক্ষণ; meeting statistics consolidated in report, selected-month/annual summaries and relevant exports. |
| Report header | Monthly / Select Months / Annual tabs; no Quarterly option, no redundant month/year selectors; uses global selection. |
| Planning | Removed the redundant five month-end grade total target inputs, preserved historical values and মানোন্নয়নের পরিকল্পনা. |
| Homepage | Simplified banner, retained About action, no banner login button; streamlined service cards, notice banner from published notices, compact events archive, calendar and social links. |
| Header | Existing official logo retained and clickable; language, theme and account controls retained; Facebook and Instagram icons on desktop home, hidden at mobile width; notification bell for signed-in accounts. |
| Side menu | Digital Services first; Website second; Account third; flatter navigation, active state, permission checks, social links and connectivity status, version RC1. |
| Social links | https://www.facebook.com/bswa.qa and https://www.instagram.com/bswa.qa; editable through existing Content Studio; blank configured link hides account. |
| Notifications | Existing cloud notification records exposed in shared bell/drawer, individual and all-read actions; cloud mark-read wiring added. Local simulated tests only; ordinary unit notices remain local. No expense approval notifications. |
| Personal Report | Existing V32 source and PDF behavior retained. |
| Release | Cache version updated to V33 RC1; same Firebase project and unchanged Firestore rules/configuration. |

## Selected Bangladesh holidays

- শহিদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস — 21 February
- স্বাধীনতা ও জাতীয় দিবস — 26 March
- বাংলা নববর্ষ (পহেলা বৈশাখ) — 14 April
- মে দিবস — 1 May
- জুলাই গণ-অভ্যুত্থান দিবস — 5 August
- জাতীয় বিপ্লব ও সংহতি দিবস — 7 November
- বিজয় দিবস — 16 December

শবে মেরাজ is included under Islamic Events, not as a fixed Gregorian recurrence. Islamic dates are estimated using the browser's Umm al-Qura calendar, not confirmed Qatar dates. Qatar government leave estimates are distinct from actual Islamic festival dates. Fixed recurrence is generated for 2026–2100; annual official changes can require overrides. Qatar official reference: https://www.cm.gov.qa/en/Pages/official_holidays.aspx. Bangladesh list is the user's selected dates, not a complete holiday list. No official live holiday feed.

## Outstanding before complete V33

- Mandatory expense approvals and all related finance workflow, server-side authorization, approver identity, multi-recipient requests, requester notifications, transactional audit history, admin-only deletion and safe legacy migration. Current finance behavior remains V32; no false approval claims or cosmetic security controls.
- Custom recurrence editor for user-created entries, holiday overlap warnings, fully verified holiday overrides, and confirmed Qatar lunar dates.
- Notification deep links, full cross-device production tests, expense notifications and push delivery (push was not required for initial release).
- Personalized member homepage widgets, dedicated announcement pin/expiry fields, featured-image management improvements, homepage section ordering/visibility controls and PWA prompt improvements beyond existing V32 functionality.
- Full bilingual/dark-mode, mobile, report export/pagination and live Firebase regression. Existing maintenance remains UI-only; fine-grained calendar permissions remain unchanged.

## Backup and deployment

The uploaded 7 December backup was inspected read-only: 606 document records, five personal-report records (four containing data), eight unit scopes. No raw backup, names, account identifiers or production records copied into the release. The backup is not a source-code replacement and does not include Firebase Auth passwords. No restoration, live write, deployment, or rules modification performed. Do not restore it just to update Hosting.
