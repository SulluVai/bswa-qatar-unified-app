# Changelog: BSWA Unified App V18

## Dashboard and membership
- Count all Member Directory entries for Total Listed Members, instead of silently excluding `বন্ধু`.
- Separate organizational grade total from listed total and display Active and Inactive counts.
- Add Active/Inactive field to people editor and filter; old records default Active.

## Account and Firebase
- Enable user self-service username changes with case-insensitive uniqueness through `usernameClaims` Firestore collection and Security Rules.
- Add initial reservation of existing usernames by Admin, without rewriting existing IDs, data or login emails.
- Handle registration email local-parts too short to be usernames by generating a valid fallback.

## Localization
- Do not translate or modify people names in either `fullName` or `englishName`.
- English receipt label standardized to “Receipt No.”

## Navigation and receipts
- Preserve currently selected Unit page and open dialogs on routine Firebase account/data changes.
- Keep open contribution receipt visible after saving and while syncing.
- Generate new receipts without `BSWA-`; display existing receipts without prefix while retaining their original stored IDs.
- Retain V17 receipt-counter no-op-write optimization.

## Compatibility
- Keep `BSWA_UNIT_V2` and other old storage identifiers for compatibility. Visible application release becomes V18.
- Existing Firestore data are not migrated or restored by the deployment package.
