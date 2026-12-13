# V37 final integration evidence — local only

Inputs: supplied BSWA_Qatar_Unified_App_V36_RC1(2).zip and BSWA_Qatar_Unified_App_V37_Pre_RC1_Library_Help_Private_Local_Test.zip. Compared original V36 paths: 148 byte-identical, 18 modified, 0 removed (166 total). V37 Firebase configuration, Firestore rules, guard, library template/private source and financial core are unchanged by this patch.

## Executed in this environment
- `node tests/run-v37-pre-rc1-library-help-core-tests.cjs`: exit 0; 23 grouped checks after fallback fix, including synthetic and source-only checks.
- `python tests/v37-pre-rc1-inline-browser.py`: exit 0; homepage no uncaught errors, embedded Personal Report and Unit modules load (mock storage/auth).
- `python tests/v37-pre-rc1-report-pdf-browser.py`: exit 0; synthetic report with 85 rows, calendar and multiple tables rendered, portrait and landscape PDF bytes decoded and rasterized, mocked print host, stale-data/account-change invalidation.
- `python tests/v37-dev4-targeted-browser.py`: exit 0; dark toolbar contrast, mobile plan cards, bilingual guide search.
- `python tests/v37-dev8-reports-browser.py`: initially failed in isolated about:blank harness because URL constructor threw synchronously; fixed promise chain and added explicit fallback assertion. Re-run exit 0, no uncaught errors; actual report markup with synthetic 35-member dataset; totals, exclusions, date basis, attendance, four legacy PDFs with text and orientation.
- `python tests/v36_browser_regression.py`: timed out (exit 124). Before timeout, homepage calendar filters, holidays, mocked maintenance, local notices, Student/General two-page Classic A4 print and Personal Report calendar/planning assertions passed. Remaining suite is NOT passed.
- `python tests/v37-dev15-library-ui-browser.py`: printed all navigation assertions PASS, but process did not exit before timeout (124). Treat as incomplete suite, not clean pass.

All browser checks above are isolated/synthetic, not authenticated Firebase end-to-end tests or production acceptance. Security suites passed in the user's earlier emulator log; not re-executed in this checkpoint. Real mobile sharing, production migration and all outstanding functionality still require release approval.
