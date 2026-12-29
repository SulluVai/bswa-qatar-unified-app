/* V38 development build — demo project only. Production deployment prohibited. */
window.BSWA_FIREBASE_CONFIG={apiKey:'demo-key',authDomain:'demo-bswa-v33.firebaseapp.com',projectId:'demo-bswa-v33',storageBucket:'demo-bswa-v33.appspot.com',appId:'1:1:web:demo'};
window.BSWA_USE_EMULATORS=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('emulator')==='1';
window.BSWA37CloudEnabled=()=>window.BSWA_USE_EMULATORS===true&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('emulator')==='1'&&window.BSWA_FIREBASE_CONFIG?.projectId==='demo-bswa-v33';
