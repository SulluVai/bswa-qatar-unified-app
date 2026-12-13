if(!/^(127\.0\.0\.1|localhost):\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Use only the isolated demo emulator.');
await import('./run-v37-full-scope-rules-tests.mjs');await import('./firebase-rules-v37-package-a.test.mjs');console.log('PASS V37 Package A security suites');
