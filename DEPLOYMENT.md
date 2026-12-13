> Current build: **V37 Dev16 — partial local UI checkpoint, NOT RC1.** See START_HERE_V37_DEV16.md, QA_V37_DEV16.md and V37_SCOPE_STATUS.md. No production deployment. Prior unfinished scope remains open.

> Current build: **V37 Dev15 — partial local UI checkpoint, NOT RC1.** See START_HERE_V37_DEV15.md and QA_V37_DEV15.md. No deployment. All unfinished Dev14 scope remains open.

> Current build: **V37 Dev10, local test only.** Read START_HERE_V37_DEV10.md. Production deploy guard remains active; historic deployment commands below do not apply.

> Current build: **V37 Dev4, local test only.** See START_HERE_V37_DEV4.md, V37_SCOPE_STATUS.md, QA_V37_DEV4.md. Do not use historic production deployment steps for V37 Dev4.

# Deployment gate

Follow START_HERE_V36.md first. The archive is a release candidate and not production-approved. Only after successful local security and functional testing, review and merge the development branch, pull main, take a fresh private operational backup, and confirm project ID. Start a fresh PowerShell without emulator environment variables. Then:

```powershell
firebase.cmd deploy --project bswa-a739f --only firestore:rules,hosting
```

Review rule compilation/release and hosting output; smoke-test live with authorized accounts, including member identity verification and reports. No database restore or reset is required. Preserve V35 tag and archive. A hosting rollback alone does not revert rules/data; a blind rules rollback would reallow old approval schema and must not be done after V36 writes without a reviewed recovery plan. If production fails, stop changes, use authorized maintenance as necessary and assess before reverting. Keep backups and secrets off GitHub. Release v36.0.0 after acceptance only.

## V37 Dev 1 deployment gate
Do not deploy this partial development package. Retain V36 production. See START_HERE_V37.md and V37_SCOPE_STATUS.md.
