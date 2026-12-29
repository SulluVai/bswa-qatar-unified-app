/* Firebase Web App configuration for BSWA Qatar. Client-side identifiers, not private service credentials. */
window.BSWA_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBYwuOIC10S6w_oOjLRcV9bcgz39t-XOPQ',
  authDomain: 'bswa-a739f.firebaseapp.com',
  projectId: 'bswa-a739f',
  storageBucket: 'bswa-a739f.firebasestorage.app',
  messagingSenderId: '71243610550',
  appId: '1:71243610550:web:f1c7589970bf7412d82917',
  measurementId: 'G-P7P7SN92T5'
};
window.BSWA_USE_EMULATORS = false;
// Explicit isolated local test URL only; normal Hosting keeps the existing project.
if (['localhost','127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('emulator') === '1') {
  window.BSWA_USE_EMULATORS = true;
  window.BSWA_FIREBASE_CONFIG = {...window.BSWA_FIREBASE_CONFIG, projectId:'demo-bswa-v33',authDomain:'demo-bswa-v33.firebaseapp.com',storageBucket:'demo-bswa-v33.appspot.com'};
}

// RC1 candidate only. Production eligibility is not authorization; Firestore rules remain authoritative.
window.BSWA37CloudEnabled=function(){const l=location,c=window.BSWA_FIREBASE_CONFIG;const requested=new URLSearchParams(l.search).get('emulator');return (['localhost','127.0.0.1'].includes(l.hostname)&&requested==='1'&&window.BSWA_USE_EMULATORS===true&&c?.projectId==='demo-bswa-v33')||(l.protocol==='https:'&&['bswa-a739f.web.app','bswa-a739f.firebaseapp.com'].includes(l.hostname)&&l.port===''&&requested===null&&window.BSWA_USE_EMULATORS===false&&c?.projectId==='bswa-a739f');};
