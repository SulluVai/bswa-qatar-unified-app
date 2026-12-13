> Current build: **V37 Dev3, local test only.** See START_HERE_V37_DEV3.md, V37_SCOPE_STATUS.md, QA_V37_DEV3.md. Do not use historic production deployment steps for V37 Dev3.

# V36 acceptance checklist

Mark only after actual verification. Use demo emulator and synthetic data first.
- [ ] All four V36 security suites pass, zero unexpected failures.
- [ ] Guest, viewer, editor, admin sign in; no unauthorized unit data or new controls visible or writable.
- [ ] Admin links active valid directory member; verify approval identity; correct recorded name/unit/responsibility/grade shown. Unlinked admin/editor, viewer, wrong scope, forged fields, stale identity denied. Multiple/self approvals work. Edit report invalidates snapshot, revocation preserves history. Prior approval readable without fabricated member fields.
- [ ] Maintenance custom message, expected reopening time, language/theme, social links, admin sign-in and reopen; write protections remain.
- [ ] Directory filters and grouping accurate; names on distinct lines, subtotals/serials, portrait/landscape, long names and columns; repeating headers, no clipped rows, footer/page labels; preview/print/download/share same prepared file.
- [ ] Student and General classic print remain two A4 pages, General branch label; Arabic correctly rendered, official logo, correct title. Test unit plan/report, finance report/receipt, programme reports, public shared report and PDF fallbacks.
- [ ] Personal daily/planning desktop and mobile, Saturday-first, date picker, week arrows, Friday highlight, no redundant day buttons, all existing criteria and inputs, autosave and real sync, print/share.
- [ ] Top bar at 320/360/390px and desktop; settings/bell/account usable, language and theme consistent across all modules; drawer remains usable.
- [ ] Quick Settings opens current module; shared settings, version/sharing, default authorized unit; advanced master categories and back navigation; permissions for Access Manager, backups, import and restore; sync status truthful.
- [ ] Help center guest and registered, bilingual search, accessible guide categories, contextual help. No restricted admin instructions exposed. Review actual content and screenshots; do not claim unimplemented support workflows work.
- [ ] Existing V35 finance exemption/approvals, receipt numbering, history, reports, member linking, backup/restore, maintenance mode and cross-device behavior remain intact. Do not test destructive operations in live data.
- [ ] Fresh backup, reviewed GitHub PR, user acceptance, deployed production rules/hosting, real-device smoke tests. Release tag only after successful deployment verification.

## V37 Dev 1 testing
Run START_HERE_V37.md steps; see QA_V37_DEV1.md and V37_SCOPE_STATUS.md. The production gate is NOT satisfied.
