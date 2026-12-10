# BSWA V17 — Receipt Counter Hotfix

1. Download a current operational backup; keep this and the V16 deployment ZIP separately. Do not import the backup just to update the app.
2. Confirm pending edits are backed up. Avoid printing more official receipts until counter sync has been tested.
3. Extract this ZIP, open PowerShell in the `BSWA_Qatar_Firebase_Spark_V17` directory, check `Test-Path firebase.json` gives `True` and `firebase.cmd use` shows `bswa-a739f`.
4. Run only `firebase.cmd deploy --only hosting`. Firestore rules and stored data are not changed by this hotfix.
5. Hard-refresh the application, open Finance > the existing contribution receipt, close the receipt and reopen it repeatedly. The receipt counter should not create pending changes each time; its number should stay unchanged.
6. Check Sync Center: any earlier blocked queue item must be assessed separately. Marking a sync issue resolved only hides that issue; it does not send the failed change. Cross-check the current receipt number in Firestore, especially for the unit printed.
7. If a fresh permission-denied error occurs, inspect the deployed Firestore Rules and permissions for the actual signed-in account. Test the specific `unitData/{unit}/items/{id}` path with Firebase Rules Playground. Do not grant public write access.

**Limitations:** Live Firebase rules and multi-device uniqueness have not been verified in this local package. Restrict financial receipt issuance until tests are complete.
