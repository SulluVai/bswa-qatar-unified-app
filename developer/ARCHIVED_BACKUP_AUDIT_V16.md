# V16 — Backup-based structure review (read-only)

This review uses the **21 November 2026** backup uploaded by the project owner. It was not restored or modified.

- Project: `bswa-a739f`; backup document count: **84**; open conflicts at export: **23**.
- Current unit-scoped `BSWA_UNIT_V2` member rows: **22**.
- Current unit-scoped committee appointments: **29**; appointments linked to an existing current member ID: **29**; unresolved current member IDs: **0**.
- Older `BSWA_UNIT_V1` site-wide roster and committee snapshots also exist in the backup; they are preserved, **not imported into or overwritten** by V16.
- Historical `BSWA_UNIT_V1` snapshot counts (read-only): **25** people / **31** committee positions. These cannot safely replace the newer scoped records automatically.
- V16 committee pages resolve linked names from the current member ID. Committee appointment roles and member organizational grade are separate concepts.
- User-entered Bengali and English names remain in the separate `fullName` and `englishName` fields. Changing UI language is never a data-edit operation.
- The exported backup contains private records and is **not packaged** with V16.

## Verification boundary
A backup is a point-in-time snapshot, not proof of current live Firestore state. The online database may have changed after export. The V16 app does not auto-merge V1 and V2 historical records, and it does not automatically resolve historical Sync Center conflicts.
