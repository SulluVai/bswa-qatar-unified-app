# BSWA Qatar Unified App V23 — English Translation and UI Audit

## Scope
V22 deployment source reviewed: Portal Home, Student/General Personal Report, Unit Management, modal windows, button labels, ARIA labels, tooltips, placeholders and report/print wording.

## Root causes
1. Individual Bengali words were replaced within longer phrases; Bengali grammar remained attached to English words (`Monthের`, `Studentর`, `উপbranch`).
2. Multiple independent translation passes in a module could alter each other's output.
3. Several dynamic hints, form placeholders, button labels and ARIA labels were absent from exact-phrase dictionaries.
4. A limited fallback dictionary translated partial sentences, including the comments/export instructions.

## Corrections
- Added complete English phrase mappings, prioritized before generic phrase replacement.
- When no complete translation is available, a phrase stays in coherent Bengali; it is no longer displayed as a machine-spliced Bengali/English hybrid.
- Protected proper names and entered comments from automatic translation.
- Corrected shared Home labels, calendar month/year caption, permission-management text and username/password controls.
- Corrected Personal Report month-planning hints, comment help, share and PDF guidance, placeholders, calendar accessibility hints and export/import actions.
- Corrected Unit Management summaries, finance instructions, program/member dialogs and assistive-label text.
- Kept existing Firestore data, history, permissions, event audience and stored values unchanged.

## Limitations
- The app contains extensive dynamically generated UI, including custom data and admin-modified layout strings; no automated translator should alter members' names or custom text.
- Translation coverage was tested in headless rendered English mode with a stubbed local Hub object, not on the signed-in production Firebase website.
- Existing historical translations are not automatically overwritten in persisted user-defined content.

## Additional rendered-English regressions
- The Personal Report planning message, indicator administration and field visibility guidance now use full-sentence translations.
- Calendar accessibility titles now translate the complete quantity (`0টি সূচকে এন্ট্রি` → `0 indicator entries`).
- Home now translates ARIA labels, tooltips and placeholders, including Search Users and notification controls.
- The Bengali language toggle, branch names, organizational proper names, and religious text are intentionally retained in Bengali.

- Addressed cached English strings calculated while the app was still in Bengali mode; complete-phrase validation now always runs when building both language representations.

## Final rendered-language audit
Headless local rendering of V23 with mock Hub state found no unintended Bengali text nodes in the visible Personal Report and Unit Management UI. Remaining Bengali labels are intentionally retained for the language-switch control, member/unit proper names, Bismillah, and organizational title. Home navigation also retains member-defined unit names in their original form. This is not equivalent to a logged-in production regression test.

- Checked complete prose across inline bold Share/Print controls, and corrected spacing/punctuation at markup boundaries.
