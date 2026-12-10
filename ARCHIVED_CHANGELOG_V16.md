# V16 Change Log

| # | Change | Files |
|---|---|---|
| 1 | Committee member-name lookup via `personId`; current member names shown in committee; linked committee form names protected; CSV exports current Bengali names | `public/index.html` (embedded Unit module) |
| 2 | Automatic Firestore listener for monthly share-link comments, with deduplication and manual retry | `public/cloud-runtime.mjs`, embedded Monthly module |
| 3 | Prevent translation of stored member names in all Unit module translation passes; store separate English and Bengali fields unchanged | embedded Unit module |
| 4 | Remove First Name/Last Name profile fields from shared account popup and local Unit signup | `public/index.html` and embedded Unit module |
| 5 | Preserve page after cloud update and member-save popup closure | embedded Unit module |
| 6 | Membership Profile defaults collapsed | `public/index.html` |
| 7 | V16 UI labels, keep legacy storage version IDs | embedded modules, `public/index.html` |
| 8 | Bump service-worker cache to V16, clean older caches | `public/sw.js` |

No Firestore rules/schema migration and no imported backup data. Hosting-only deployment.
