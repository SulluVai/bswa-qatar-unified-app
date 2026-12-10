# BSWA Qatar Unified App V24 — Deployment Guide

Project: `bswa-a739f` · Based on V23 · Date: December 4, 2026

## What changed
1. Personal Report share: creates an A4 PDF file using html2pdf.js from Cloudflare CDN at first use. If the browser supports sharing PDF files, opens the native share sheet; otherwise downloads the PDF. Existing Print -> Save as PDF remains fallback. **Needs internet to load the PDF library.** Please verify Bengali font rendering and A4 page breaks on actual devices.
2. Daily Entry has a dated comment field linked to the existing Comments and Suggestions entries in Monthly Report. It auto-saves. Notes are stored with the current user report and date; deletes/edits update the same comment records. Monthly comment capacity remains 100 per month.
3. Storage explanation distinguishes local Guest reports from signed-in account data that are cached locally and synchronized to Firestore, subject to permission/network connectivity. Sync completion is not guaranteed until confirmed in Sync Center.
4. Membership Directory supports up to five phone numbers per member. Numbers are stored in the existing `phone` property, comma-separated to preserve compatibility with previous versions and backups.
5. User Access & Member Linking lets Admin assign No access, View only or View & edit per unit, including Main. New `access.unitPermissions` map overrides legacy `access.units` and `access.unit` for accounts where it is present. Older accounts retain their permissions until Admin saves new settings.
6. Firebase Security Rules enforce per-unit access. This release changes client and Firestore rules; **Hosting-only deployment is insufficient**.
7. Username changes already use an atomic Firestore transaction to update `accounts` and `usernameClaims`; this workflow was not modified.

## Deployment: required steps
1. Export a fresh operational backup from the live site; keep it in a secure location. The attached December 4 backup is **not** bundled into this release.
2. Review the live project's customized Firestore rules against the included `firestore.rules` before deploying; never overwrite unmerged security changes.
3. Unzip. Open PowerShell in the extracted folder with `firebase.json`. Verify project via `firebase.cmd use`. The project should be `bswa-a739f`.
4. Deploy security rules first: `firebase.cmd deploy --only firestore:rules`
5. Deploy hosting: `firebase.cmd deploy --only hosting`
6. Refresh the live site. On desktop/mobile, sign in as test editor with View on `main` and Edit on `wakra-a`; verify main records cannot be changed while Wakra A records can.
7. Verify A4 PDF sharing on Android/iPhone/Windows; if Web Share files are unavailable, confirm the PDF downloads and is attachable to WhatsApp/email. Turn off connectivity before first PDF share to observe the Print to PDF fallback.
8. Verify separate users' Daily Notes, monthly comment links, Guest local retention and signed-in sync on two browsers.
9. Verify bulk imported records, historic phone numbers and access settings remain correct. Confirm no stale service-worker cache.

## Limitations
- Live Firebase authenticated multi-device tests and PDF share-sheet tests cannot be completed using this ZIP alone. Browser simulations do not constitute production verification.
- The PDF renderer loads an external library when first needed; if unavailable it falls back to browser printing to an A4 PDF. Do not describe its file sharing as working offline.
- Phone numbers use one legacy text field (`phone`); the multiple-field UI is a presentation improvement rather than a new separate Firestore collection.
- The backup does not include Firebase Authentication password records. Restore requires careful review.
