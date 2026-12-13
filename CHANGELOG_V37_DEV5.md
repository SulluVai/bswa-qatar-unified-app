# Dev5

- Adds optional explicitly confirmed personal E-Library snapshot save/restore from the existing Advanced Settings category, restricted to authenticated local emulator sessions.
- Adds owner-only `v37LibraryPersonal/{uid}` Firestore rule, revision checks, server timestamps, maintenance lock and metadata/size limits. No existing rule edited; new match inserted before default deny.
- Adds client schema validation, no full books/covers or central management content uploaded. No cloud data overwritten automatically.
- Original library content and local settings preserved, no audio activation, no production deploy; update build label and shell cache namespace.
- New security test is supplied but unexecuted in this environment. See QA_V37_DEV5.md.
