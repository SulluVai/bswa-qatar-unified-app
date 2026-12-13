# Dev8 — Programme and Finance reporting extension

- Programme individual details and recorded attendance print options, authorized current-month programme picker, optional guest names in detailed report and localized status labels.
- Monthly contributor category and collection status filters. Existing all-roster print retained; report blocked at ledger truncation threshold.
- Annual recorded member/supporter collections matrix by unit and contribution month; individual contribution history with transaction-date or contribution-month basis; custom date ranges in cash ledger, upper-level contributions and financial summary. New cash reports use integer minor-unit summation, exclude unpaid/unapproved managed expenses and deleted records; consolidated ordinary reports exclude existing paired internal transfer categories. Upper-level report keeps receipt/payment sides separate. No inferred historical commitments or account opening/closing balance.
- A4 orientation selection for finance, browser print/save as PDF. Print markup cleared after print. No change to receipt numbering, transactions or Firestore rules.
- Updated cache/version and retained local-only production guard.

Not a complete V37-10/11 implementation. Remaining: dedicated weekly layout, full optional print fields, full filters/grouping, historical roster/pledge reconciliation, uniform direct PDF download/share, redesigned A5/PNG receipts, digital confirmations and related security, final pagination/device/production QA. Other V37 roadmap items remain open.
