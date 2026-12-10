# BSWA Qatar Firebase Spark V17 — Receipt counter hotfix

- Fixes repetitive receipt-counter writes each time a receipt is opened or printed.
- Fixes object-vs-array handling in the Unit Management cloud bridge.
- Preserves receipt counters for units outside the editor’s permissions when writing permitted data.
- Rejects invalid counter values and suppresses no-op synchronization.
- Leaves existing receipt numbers, finance records, Authentication accounts, and Firestore Security Rules unchanged.
- Updates the visible release to V17 and refreshes the service worker cache.

**Important:** This prevents unnecessary writes; it cannot by itself confirm the reason a historical Firestore request returned PERMISSION_DENIED. The existing receipt allocation mechanism is not guaranteed unique across concurrent offline devices. Test live rules and concurrent receipt issuance before relying on production financial receipts.
