# V16 Quality Assurance — local

- Passed `node --check` on hosted scripts, embedded Unit/Monthly inline JS, app host inline scripts, and service worker.
- Passed previous V15 unit bridge regression (four types, preferences, unit permission scoping, failed-save rollback, snapshot sanitization).
- Passed updated Guest/registered-profile browser smoke test: account profile has 20 fields and no First Name/Last Name, body loads without JS errors.
- Passed interactive synthetic browser test: member edits save and close popup while retaining current section; committee displays current linked member name; English/Bengali switching does not change stored names; source no longer calls account switcher on cloud reload.
- Shared-comment listening was reviewed and syntax-checked, but **not** exercised against live Firestore/real public links.
- Backed up current user-provided data was inspected **read-only**; no live project changed.

## Not verified
- Actual live Firebase Authentication and Firestore read/write authorization, conflict handling across multiple devices, live report-link notification latency, and data after backup timestamp.
- Automatic reconstruction of historic V1 roster records: intentionally not done.

## Release tests after deployment
1. Check 0 pending edits before upgrade and take a fresh backup.
2. Test edits to a fictional member with a linked committee appointment. Confirm name in both areas after refresh on second device.
3. Switch language in both directions, confirm `fullName` and `englishName` are untouched.
4. Save member, committee, program and finance forms, check active page remains and Sync Center reports no pending edits/issues.
5. Share a fictional monthly report and submit a comment from an incognito browser; verify the owner sees it without clicking manual import. Check duplicate imports are not created.
6. Check account profile is minimized by default.
