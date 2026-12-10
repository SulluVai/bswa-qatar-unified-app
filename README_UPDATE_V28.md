# BSWA Qatar Unified App — V28 (installable PWA)

**Base:** V27. **Deployment:** Firebase Hosting only; Firestore rules and database content are unchanged.

## New

- Installable Progressive Web App metadata (`public/manifest.webmanifest`) and BSWA-emblem launch icons, including maskable, Android, and Apple touch variants.
- Theme-matched dark/light BSWA logos as favicons. The installed launcher icon is managed by the operating system and does not necessarily switch when changing theme within the app.
- Settings → **Install App** button, with native install prompt on supporting browsers and platform instructions otherwise. A small header install button is shown only when an install prompt is actually available.
- Registered service worker with network-first app-shell caching. The service worker does **not** cache Firebase user records, API responses or account credentials. The app may open offline from the cached shell, but synchronized editing and authentication still require testing/connection.
- Updated release title to V28.

## Deployment

1. Export a fresh operational backup from the live website.
2. Verify the Firebase project: `firebase.cmd use` (expected: `bswa-a739f`).
3. From this directory run `firebase.cmd deploy --only hosting`.
4. On Android Chrome, visit the site and use Settings → Install App or browser menu → Install app. On iOS Safari, choose Share → Add to Home Screen. On desktop Chrome/Edge, use the browser's install control.
5. Verify install icon, guest and signed-in sessions, theme switch, return visits, update to a newly deployed version, and sync status.

## Caveats

- Browser installation is a PWA, not a downloadable Android `.apk` or App Store build.
- The source includes a publicly cached app shell; account data remains managed by Firebase SDK and existing browser storage. Never treat the service worker as an offline sync mechanism.
- A preexisting installation may retain old icons until the user reinstalls or the OS refreshes them.
- Native mobile installation and multiple-device offline write conflict resolution have not been tested in this development environment.
