if(!/^127\.0\.0\.1:|^localhost:/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Use only the isolated local demo emulator.');
for(const suite of ['./firebase-rules-v33.test.mjs','./firebase-rules-v33-extra.test.mjs','./firebase-rules-v34-maintenance.test.mjs','./firebase-rules-v35.test.mjs']){console.log('\nRunning '+suite);await import(suite)}
console.log('PASS all four V35 security suites');
