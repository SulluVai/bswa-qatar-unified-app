if(!/^(127\.0\.0\.1|localhost):8080$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Use only the isolated demo emulator.');
await import('./run-v37-package-a-rules-tests.mjs');await import('./firebase-rules-v37-package-b.test.mjs');console.log('PASS V37 Package B inherited security and recovery integration suites');
