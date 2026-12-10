# BSWA Qatar V27 — Icon Separator Audit

## Confirmed visible defects
Two live-app examples supplied by the user show characters immediately following the calendar SVG icon:

| Screen / label | Visible defect in screenshot | Desired label |
|---|---|---|
| Student Personal Report — date button | Calendar icon followed by `=:` and **Today** | Calendar icon · **Today** |
| Calendar navigation / Programme Calendar | Calendar icon followed by `=-` and **Programme Calendar** | Calendar icon · **Programme Calendar** |

These stray glyphs are **presentation artifacts**, not calendar records or event data. The exact point where they are first introduced in the authenticated live app was not reproduced in the offline test environment; the shared icon-control renderer now removes the residues when they occur.

## Similar patterns audited and covered by the correction

- Leading `=:` / `=-` / `:=` / `:-` / duplicate colon, equal sign, pipe or semicolon after an icon
- Duplicated decorative hyphens, en-dashes, em-dashes, bullets, and two or more dots after an icon
- Duplicated `+` / fullwidth plus and `×` / close symbols before action labels when an SVG icon is already present
- Leftover calendar emoji after an already-rendered calendar SVG
- The same patterns generated after toggling Bengali/English, changing an active tab, or inserting navigation controls dynamically

### Screens and components covered by the shared handler
- Home: portal navigation, drawer links, calendar controls, heading labels, dynamically created icon-bearing buttons
- Student Personal Report: **Today**, Daily Entry, Monthly Plan / Report actions, sidebar controls
- Unit Management: Program Calendar, buttons, links, unit controls, and icon-leading headings

Only the first visible label immediately after a leading UI icon is normalized. Member names, comments, calendar descriptions, receipts, financial details, and ordinary text without a leading icon are protected.

## Verification performed
1. JavaScript syntax validation of all 18 inline application scripts: **passed**.
2. Browser DOM regression fixture in Home, Student Personal Report, Unit Management: **passed** (all 3).
3. Regression cases: `=:Today`, `=- Programme Calendar`, `... Schedule`, `+ New Transaction`, `× Close`, `:- Monthly Report`: **passed**.
4. Dynamic updates and Bengali labels after language switching: **passed**.
5. Ordinary prose and controls without a leading icon remained unchanged: **passed**.
6. Hosting ZIP CRC integrity and hashed release manifest: **passed**.
7. Full authenticated live-site audit, including all role-specific pages and devices: **not tested**.

## Deployment
Hosting only, from the directory containing `firebase.json`:

```powershell
firebase.cmd use
firebase.cmd deploy --only hosting
```

Confirm the selected project is `bswa-a739f`; preserve a copy of V26 and perform a hard refresh after deployment. No Firestore rules or data migration is needed.
