# Mandatory expense approval — remaining release blocker

The current unit finance ledger is an opaque JSON array in a unitData item payload. Existing Firestore rules authorize editors to write that entire document. A button or an approval field in that JSON cannot enforce approval per expense, and old clients could bypass it. Member profile category alone is not an authoritative approval role (user-editable profile fields and inconsistent account/profile grade data). No finance approval functionality has been enabled in RC1.

Required implementation:
1. Admin-controlled, verified council-member UID registry (do not infer authority from mutable profile text or seed real account IDs from the backup).
2. Structured expense documents and protected transactional transitions; one authorized council approval, self-approval allowed, selection of multiple/all eligible notification recipients, any authorized council member may approve/edit pending, notify requester. Rejection with reason, correction and resubmit. Approved edits require reapproval as proposed. Admin-only soft deletion with retained history. Actor UID, display name snapshot and server time captured, audit previous and new values, protected against ordinary edits. Resolve remaining requests after first approval.
3. Explicit treatment of paid versus approval status, approved vs pending totals, actual cash movement, internal transfers, receipt numbering, finance report manual rows, exports and existing audit records. Legacy expenses preserved without fabricated approval. Disable bypass through older clients or direct writes to legacy payload; migrate only after backup and staging validation; transactional/atomic operations and race handling.
4. In-app per-recipient notification and read state with appropriate server-side access; request/reject/approve/edit/resubmit/delete notifications, linking record ID. No push dependency initially.
5. Update backup/restore and recovery coverage, security rules and compatibility strategy. Exercise authorized and unauthorized cases in Firebase emulator, two-user races, self-approval, multi-recipient notifications, admin deletion and restoration. Production rollout requires explicit migration and rules plan, unlike Hosting-only V32.

This file is a technical handover, not implemented functionality. Existing finance/rules are unchanged.
