# BSWA Qatar Unified App V20 — Icon and Direction Audit

This release builds on V19 without changing Firestore data, account records, finances or member IDs.

## Changes
- Prevents icon decoration from adding a second graduation/briefcase SVG to existing version labels.
- Normalizes button action decorations and removes repeated legacy glyphs where an SVG icon is present.
- Preserves previous/next-day text arrows without inserting a conflicting right-facing icon.
- Stops decorative arrows being attached to hidden month-navigation controls.
- Removes an explicit + prefix on the Create & Link button, letting the icon enhancer supply one icon.
- Re-embeds both updated modules in public/index.html so live Hosting reflects the change.

## Deployment
From this folder, confirm the Firebase project and deploy Hosting only (no database migration is needed):

```sh
firebase use
firebase deploy --only hosting
```

Before deployment, retain a copy of the V19 ZIP and back up your live data. Test both Bangla and English modes, mobile and desktop, and all major modules.

**Note**: Live Firestore permissions, data access and browser rendering for authenticated production accounts are not validated by this static-code audit.
