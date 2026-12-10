/* Each suite clears the isolated emulator. Never use a production project. */
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Use the isolated demo Firestore emulator.');
for(const suite of ['./firebase-rules-v33.test.mjs','./firebase-rules-v33-extra.test.mjs','./firebase-rules-v34-maintenance.test.mjs']){console.log('\nRunning '+suite);await import(suite)}
console.log('\nPASS all three V34 security suites');
