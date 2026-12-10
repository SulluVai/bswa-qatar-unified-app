# BSWA Qatar Unified App V27 — Icon separator consistency

## Fixes
- Cleans leftover separators such as `=:` next to **Today** and `=-` next to **Programme Calendar** when an SVG icon is already present.
- Applies consistently to Home and both embedded apps: Student Personal Report and Unit Management.
- Checks icon-leading buttons, links, navigation controls, and heading labels (including dynamically inserted controls).
- Cleans repeating `+`, `×`, stray calendar emoji, and combinations of decorative colon, equal sign, hyphen, and dot markers only immediately after the leading icon.
- Reacts to interface translations/labels updated through text-node mutations and language changes.
- Does not touch user-entered descriptions, event titles, people names, receipt numbers, or ordinary text without a leading icon.
- Updates the Hosting shell cache key and re-embeds the exact developer module sources.

No changes to Firestore rules, data structures, users, report storage, or finance records.
