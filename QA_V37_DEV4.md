# QA — V37 Development 4

Baseline: supplied Dev3 Private Local Test ZIP, not a live GitHub checkout. All tests used synthetic records and no external network. No production changes. Firebase CLI unavailable, so actual emulator security and real-device testing remain required.

## Passed in this session
- Exact source/embedded module parity; inline JavaScript syntax for the main HTML and both module HTML files.
- Existing shared search unit assertions; finance and maintenance core (3 Node test suites); legacy/mixed access and per-unit viewer regression; package guards and Git exclusions; six original book text and cover hashes and original titles/authors.
- Expanded browser regression reached and passed home/calendar/holidays, simulated maintenance and notifications, two A4 personal PDF layouts (Student and General), compact native personal header with period selectors and desktop/mobile navigation, responsive unit plan table/card transition with accessible labels and a preserved input value, programme aggregation/calendar PDF, synthetic finance expense and exemption controls, directory PDF and approval snapshot invalidation, centered daily dates and personal share menu, activity history. **The run exceeded its 120-second execution limit after Activity History. The entire regression suite is NOT recorded as passed.** Subsequent testing was targeted only.
- Targeted browser run initially exposed a genuine stacking bug in Dev3: the open nonmodal Help page was below the integrated app iframe. Dev4 raises shared Help/Advanced pages above the shell without covering the top bar; the covered iframes are inert while either page is open. Rerun passed the actual Help close-button click, new English-query guide search, mobile plan cards, and the dark-mode Today button contrast measurement (10.63:1 in the isolated browser). This measurement is for that button, not an application-wide accessibility certification.

## Pending
- Full final regression on the packaged Dev4 tree, actual Firebase emulator security tests, exhaustive device/language/theme/access tests. Dev4 introduces no Firestore rules or schema changes.
- All V37 scope items listed as partial/pending; verified help screenshots, cloud workflows and receipt signatures are not implemented. No release readiness claim. No production deployment, merge or rights clearance. Retain both deployment guards and local-only private library.
