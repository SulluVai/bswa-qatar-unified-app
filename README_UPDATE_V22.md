# BSWA Qatar Unified App V22 — Deployment Notes

This release builds on V21. Changes: General audience programs (existing `audience=all`), guest-visible public calendar, Saturday–Friday week and year/month/week views, admin-only Firestore activity history, targeted EN translations, and duration numeric entry with 10/15/30/45 suggestions and mobile hour buttons.

## Deploy
1. Export a fresh backup and save the current Firestore rules.
2. Confirm Firebase CLI project is `bswa-a739f`.
3. Deploy **Firestore rules first**, followed by Hosting: `firebase deploy --only firestore:rules` and `firebase deploy --only hosting`. Audit logging requires the new rules.
4. Validate signed-out General program visibility, user-scoped private programs, Admin history, English translations, and minute/hour inputs on mobile.

## Important
- History begins with successful V22 online synchronized modifications; it is not retroactive. One audit record is stored per synchronized document update; array-record IDs are included up to 30 per operation.
- An audit record covers the affected record/document; it is not a field-by-field textual diff and does not yet cover every Authentication or local-only/offline action.
- General is the display label; existing stored audience `all` is preserved. Only public program summaries are exposed.
- Firebase live behavior and production access have not been validated in this environment.
