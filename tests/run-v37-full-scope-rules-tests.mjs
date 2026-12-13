// Run against disposable demo only. These tests clear demo Firestore, not production.
if(!/^(127\.0\.0\.1|localhost):\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Use only the isolated demo emulator.');
await import('./run-v37-pre-rc1-rules-tests.mjs');
console.log('PASS full-scope security suites including atomic help history, syllabus publication and owner-scoped receipt index');
