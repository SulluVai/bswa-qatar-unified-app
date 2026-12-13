if(!/^(127\.0\.0\.1|localhost):\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Use only the isolated local demo emulator.');
await import('./run-v37-dev16-rules-tests.mjs');await import('./firebase-rules-v37-record-search.test.mjs');
