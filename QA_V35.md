# V35 verification and acceptance

## Executed in the build environment
- 46 JavaScript syntax checks (public, embedded, tests/tools) passed; embedded source bytes match both developer HTML files.
- V35 finance-core test passed (exact exemption, denial without ordinary approver, category correction, paired ledger, no council approval notification).
- Existing V33 finance-core, V34 maintenance-core and V24 access regression passed.
- V34 browser regression passed against V35 (simulated application, both classic two-page A4 reports, calendar, maintenance, finance, members).
- V35 browser regression passed for exempt form, local directory PDF, private fields off by default, mobile daily/plan controls, registered identity collapse, Friday shading, unified share and relocated readable audit. Exact report snapshot approval invalidation also passed with a mocked approval. These use mock cloud APIs with external network blocked.
- V34 backup-preview tests passed; no actual restore executed.
- The actual uploaded backup was parsed (679 documents, 5 accounts) and not embedded. No production account identifiers found in public source files.

## Required before launch
Run `node tests/run-v35-rules-tests.mjs` using the isolated Firestore emulator as described in START_HERE_V35.md. Firebase CLI and emulator binaries are unavailable in the build container. All four suites must pass, including V33/V34 regression with V35 rules. A successful V34 test result does not validate changed V35 rules. Do not bypass or relax rules on failure.

Functional emulator acceptance (synthetic only):
- Non-council editor posts paid and unpaid ঊর্ধ্বতন এয়ানত in main and subunit, check receipts and mirrored ledger. Ordinary expense requires council approval; category changes require reapproval. Check stale finance epoch denial.
- Filter membership/supporters by unit/grade/status/search and export all matched rows, check group totals and privacy defaults, mobile native share or fallback, print/read Bangla.
- Registered and guest identity; both report variants; selected day/week across months; +/- and manual entry; pledge fields and duration; both PDF pages and Friday shading.
- Share link 1/12/24/48 hours or 7 days, QR scan, anonymous recipient, comments enabled/disabled, owner-only revocation, past comments still visible to owner, expired/revoked links denied by rules. Verify real cloud sync across devices; the browser preview alone does not validate these flows.
- Approve a single unit report as unit editor; unrelated unit and view-only user denied; multiple approvers, revoke own/admin, updated report removes approval until reapproved, printed approval. Confirm actual content, no stale cache, compare language versions and concurrent edit behavior. Test maintenance lock.
- Account list all five synthetic/actual account documents as applicable (seeder creates four demo accounts; live backup has five). Search by username/email, no auto-filled filter. Verify relocated history and admin access.
- Complete backup includes new approval/share docs; preview accepts paths, normal restore excludes protected records. Ensure no data is lost; never test destructive recovery on production.
- Physical mobile devices, full language and dark/light checks, controlled production acceptance.
