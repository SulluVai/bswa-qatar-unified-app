# BSWA Qatar Unified App — V38 Dev1
This is the first retained integration checkpoint. Do not replace your live V37 folder or deploy it. No user action is required at this point.
 
To reproduce the dependency-free automated checks, open PowerShell inside this extracted folder and run:
 
    node tools/v38-check.cjs
 
For developers only: the remaining security tests require Firebase CLI, Java, and locally installed Firebase test libraries. Install the dependencies in a disposable development directory if needed, then use the following **synthetic demo only** commands (each test clears the demo Firestore database):
 
    npm install --save-dev firebase @firebase/rules-unit-testing
    firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v38-personal.test.mjs"
    firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v37-library.test.mjs"
    firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only firestore "node tests/firebase-rules-v37-library-admin.test.mjs"
 
These emulator tests have not been executed here. They are provided for subsequent automated QA, not a request for you to run a new manual testing phase. The app is configured with a demo project only. Both Firebase configurations have explicit deployment-blocking predeploy scripts. Do not remove them.
 
See CURRENT_STATUS.md, ROADMAP.md, and QA_V38_DEV1.txt for evidence and outstanding work.
