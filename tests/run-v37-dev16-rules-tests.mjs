// Each suite clears the same isolated local demo emulator. Never use against production.
if(!/^(127\.0\.0\.1|localhost):\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Use only the isolated local demo emulator.');
for(const suite of ['./run-v36-rules-tests.mjs','./firebase-rules-v37-library.test.mjs','./firebase-rules-v37-library-admin.test.mjs','./firebase-rules-v37-help.test.mjs','./firebase-rules-v37-receipt-publication.test.mjs','./firebase-rules-v37-paging-backup.test.mjs']){console.log('\nRunning '+suite);await import(suite);}
console.log('PASS all V36 and V37 security suites (including revised help and publication tests)');
