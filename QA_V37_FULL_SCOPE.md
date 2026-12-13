# QA — V37 full-scope completion checkpoint

Baseline: exact latest private Library/Help archive with Final Integration and Limited RC1 patches applied. This is a local development patch, not a release candidate. Prior user acceptance covered the previous build, not newly changed security rules.

## Executed successfully in this environment
- `node tests/run-v37-full-scope-core-tests.cjs`: 23 inherited grouped core/source/synthetic checks, both V36-compatible backup tests, and the new full-scope isolated/source test passed. Includes six original book/cover hashes. No new core test failure remains after cache revision assertions were extended for the new cache version.
- `python tests/v37-full-scope-browser.py`: two isolated Chromium browser scenarios passed, using synthetic records and mocked cloud transport with network requests blocked. Tested explicit rights-checkbox denial, structured draft save and publication, reader rendering as plain text, unpublication on refresh, ticket history including missing earlier versions, administrator article version history, and inert HTML-like text. The mock tests do not prove Firebase writes or authorization.
- JavaScript syntax checks for changed client modules, test runners and updated rules-test scripts.
- V36 rules prefix up to its final catch-all is byte-for-byte unchanged compared to the uploaded V36 RC1 archive. V37 rule blocks changed; do not describe these as unchanged rules or independently verified server authorization.
- Limited approval token cannot enable `--predeploy`; new isolated test confirms intentional rejection. Default guard still exits 1.

## Not executed / gates
The Firebase CLI and Firestore emulator JAR are not installed in this environment. The updated rules suites are supplied but have not been compiled or executed here. They must be run in the user's demo emulator, including V36 regression, exact scoped record queries, new receipt-index read/write restrictions, syllabus rights/source binding, atomic Help Center history and owner/admin privacy. Full authenticated browser acceptance, cross-device synchronization, actual rule deployment and production behavior remain unverified. No production access, publish, backup restore, merge or deployment performed.

No full cloud book delivery, attachment support, persistent receipt-notification read state or protected historical restore was implemented in this checkpoint. Cloud features remain emulator-only. See START_HERE_V37_FULL_SCOPE.md for release blockers. Original rights or historical records were not inferred.
