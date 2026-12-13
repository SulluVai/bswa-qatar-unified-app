# V37 full-scope completion checkpoint — development only

The owner superseded the earlier limited-release approval and requested completion of the six deferred work packages. This checkpoint does not release V37. Keep V36 running. Do not deploy using `firebase.v37-rc1.json`, the former approval token, or the default Firebase configuration. Both deployment guards refuse production deployment. A previously generated `v37-release-stage/` directory is historical, not an approved release.

## Apply the patch
Use the repository on `development/v37` after the Library/Help, Final Integration and RC1 Limited patches. Stop the emulator (Ctrl+C), extract this patch into the repository root and overwrite the corresponding files. Do not remove `.git`, local dependencies or private library data. No private book files, operational data or credentials are included.

Run the following separately in PowerShell:

```powershell
node tests/run-v37-full-scope-core-tests.cjs
firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/run-v37-full-scope-rules-tests.mjs"
firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting
```

The rules tests clear the disposable demo Firestore. Do not point them at production or a demo containing irreplaceable test data. Preserve any desired local emulator data before running them. The third command is for local browser checks at `http://localhost:5000/?emulator=1`. Commit/push only `development/v37`, excluding private and generated files. Do not merge to `main`.

## Implemented in this checkpoint

1. **Reader-visible structured syllabus publication.** A Library Manager prepares and saves a structured draft; an administrator separately reviews the exact saved study requirements, explicitly attests rights, and publishes them. Metadata-only publication still excludes private draft details. Rules bind the optional structured syllabus string to the exact saved revision and permit it only for syllabus records, not books. The UI validates and renders it as text; the rules check a bounded prefix and source equality, not a full JSON parser. Readers refresh the published list to see a publication or withdrawal. Cached/downloaded copies cannot be recalled. Existing metadata and local syllabus records are not overwritten. Full original book text remains private.
2. **Contributor receipt discovery without unit-ledger access.** When a receiver confirms a current eligible contribution, the same client transaction writes an immutable index entry with person ID, transaction ID, version/event ID and server timestamp only. The proposed rules bind creation to the live receiver confirmation, allow only the linked contributor or administrator to read the index, and prohibit edits/deletion. The contributor inbox loads current authorized receipt records through the existing live-version checks, ignores missing/stale/wrong-person/old-epoch entries, and keeps amounts/names out of notification summaries. Up to 60 local ledger candidates plus 60 incoming candidates per refresh, deduplicated; paged discovery still has a bounded 2,000-record ceiling. Previously confirmed receipts without an index are not silently backfilled. Read state remains session-only. No financial transaction, receipt sequence, or signature is fabricated or replayed.
3. **Help Center version history.** Ticket creation/response and article creation/edit now atomically write the current document and an immutable snapshot keyed by revision. Proposed rules require both writes, enforce exact snapshot/actor binding and prohibit later history edits/deletes. A ticket's history is visible only to its owner/admin; article history only to admin, even if the current article is public. Old records can be edited normally with a new version, but missing earlier revisions are not fabricated. Support owners and administrators can load history; no attachment support is added here.
4. **Backup coverage.** Demo operational export includes new receipt indexes and recorded help revision subcollections, marked export-only. The V36-compatible production backup restriction is retained, and protected history remains excluded from ordinary browser restore.
5. **Release freeze.** The limited candidate is superseded. Both default and alternate predeploy commands intentionally fail. No staging or approval token is valid for live release.

## Remaining before full V37 release
- E-Library: confirm permission to distribute each book text and cover; secure full-text cloud delivery and production reader/catalogue, real account sync, and source syllabus approval. No original texts or images have been made public by this patch.
- Library Manager / Access Manager: role controls exist in demo; production connection and actual permission/revocation workflows need verification. Cloud record search similarly remains demo-only until a reviewed full production configuration and security acceptance.
- Receipt confirmations and notifications: run amended security tests, real multi-account current-version workflows, cross-device read state and historical coverage review. Do not reconstruct historical signers.
- Help Center: run amended security tests, real user/admin workflow and attachment/storage policy; retention/restore and complete help content remain open.
- Protected restoration: existing trusted V34 finance recovery tool is separate; current backup preflight/exports do not replay protected records. Genuine historical backups and target-state reconciliation are prerequisites to validated recovery. Do not perform a production restore as part of an ordinary release.
- Full production configuration: approve and verify rules and data compatibility, private/public staging, V36 regression and rollback. No production activation is part of this patch.

See QA_V37_FULL_SCOPE.md for evidence. No actual production requests or GitHub changes have been made.
