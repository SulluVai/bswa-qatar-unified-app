# V30 Changes

- Removed hard-coded 2026 committee seed and committee-to-member auto-import.
- Disabled Guest demo seeding in newly initialized storage.
- Excluded legacy V1 roster/committee data and import markers during operational restore.
- Added explicit opt-in Admin launch restore and three-category selection.
- Added additional Personal Reports-only backup and report record summary.
- Protects newer Firestore record revisions during restore by default (explicit overwrite option).
- Added Admin-only List Positions for Member Directory, Committee, Programmes, Finance (display order).
- Included Admin activityHistory in backups as export-only historical evidence.
- PWA cache bumped; main source embedding regenerated.
