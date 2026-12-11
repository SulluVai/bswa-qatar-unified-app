# V36 RC1 quality report

## Verified locally
- JavaScript syntax and byte-for-byte embedding of both developer module sources in public/index.html.
- Four local core/regression scripts: finance-v33-core, v35-finance-core, v34-maintenance-core, v24_access_regression.
- Chromium browser regression (`tests/v36_browser_regression.py`) with mock cloud and blocked external network: home/calendar, holidays, maintenance, notifications, two-page A4 Student and General classic print DOM, personal entries/plans, unit reports, programmes, mobile membership, finance UI, actual directory PDF generation, mocked approval invalidation, master settings, help search, responsive mobile header, date navigation, report version/share, default unit, no uncaught JS errors in tested scenario.
- New rules-test scripts syntax checked. Final small changes to directory print launcher and canonical main-unit name were syntax checked; the full browser suite was run before those two changes.

## Not verified / release blockers
- Firestore rules compilation and actual V36 security suite execution: no Firebase emulator/CLI dependencies in this build environment. Do not deploy until all four suites pass, including new identity binding, forged and stale identity denial, legacy-write denial and revocation.
- Actual Firebase authenticated workflow, end-to-end role enforcement, source revision verification and cross-device sync. Browser mock cannot establish backend security.
- Device-native PDF share, Arabic/Bengali fonts, every PDF type and complete print/share parity; wide directory output and long-text overflow need manual review.
- Actual Help Center screenshots and exhaustive reviewed bilingual guides remain incomplete. Context help currently links to the module guide category. Support contact, problem-report/suggestion submission, and secure admin article management remain unspecified; no dummy support address or backend added.
- Default unit is a per-account preference on the local device, not a new cloud preference. Advanced settings reuse existing handlers, and some options are links to existing panels. Check permissions and all import/restore paths manually.
- User acceptance and production deployment have not occurred. V35 stays live until release gates pass.

## Design decisions
Canonical memberProfiles contains full name, unit and grade, but the legacy directory holds responsibility in a serialized JSON roster. Firestore rules cannot independently parse that JSON. This candidate uses an explicit administrator attestation bound to both revisions. Administrator must review the identity, even for their own account, and reverify when a relevant source revision changes. The rule does not independently derive responsibility from JSON. The exact account, canonical profile, verified identity, actor and authorized report unit are checked. This is a conservative workflow with administrative overhead, not a claim of fully automatic verification. Existing historical approval records are retained and never given fabricated identities.
