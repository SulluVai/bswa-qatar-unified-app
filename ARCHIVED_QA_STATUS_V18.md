# BSWA V18 — Local QA and Limitations

## Passed locally (23 Nov 2026)

- Node JavaScript syntax checks: app shell inline JavaScript, embedded Unit module JavaScript, cloud runtime `.mjs`, bridge.
- Browser Playwright smoke: Wakra-A synthetic roster of 26 persons (2 sathi, 12 kormi, 6 supporter, 6 friend) shows 26 listed / 20 formal grades.
- Member `active: false` saves, activity filter works, current page retained after save.
- Bengali/English member source fields remain unchanged through language selection.
- Legacy BSWA-prefixed receipt displays without prefix; English caption is `Receipt No.`.
- Cloud user/profile refresh and Firestore update do not replace receipt dialog or reset Finance to Dashboard.
- V18 receipt bridge/counter test: unchanged receipt does not requeue sync; new receipt has `2026-WAKRA-A-00002`; repeated viewing does not produce further writes; other units' counters preserved.
- Username transaction harness: available claim works and releases previous claim, unavailable claim rejected, malformed name rejected, missing registry readiness rejected.

## Not tested/confirmed live

- Actual Firebase Rules compile and permission behavior in `bswa-a739f` (must validate using CLI deploy/emulator or Firebase Rules Playground).
- Admin's one-time existing-name registration across the live account collection.
- Simultaneous rename attempts from two accounts and across several browser sessions on live Firestore.
- Actual cross-device member and receipt synchronization under deployed rules.
- 24-hour shared report expiration and comment subscriber functionality (carried over from V17).
- Concurrent receipt allocation; the current local counter is not a guaranteed global sequential issuer.

## Known data/security concerns to review independently

- Older app-version private roster copies may still be stored in publicly readable `siteData/default/items` documents; do not upload more sensitive member data to public document paths.
- The old finance/receipt counter can be subject to permission errors or excessive revisions. This release does not claim to solve all underlying receipt permissions.
- Past language/theme conflicts remain in `conflicts` until separately resolved.

No live Firebase data were modified during QA. No private backup is bundled.
