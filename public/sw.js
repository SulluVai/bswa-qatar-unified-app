/* BSWA Qatar Unified App V37 development — cache only public app shell; personal Firebase records are never put in Cache Storage. */
const VERSION='bswa-qatar-v39-rc1';
const SHELL=['/','/index.html','/v37-search.js','/v37-report-pdf.mjs','/v37-report-actions.mjs','/v37-global-search.js','/v37-record-search.mjs','/v37-record-search-core.mjs','/v37-library.css','/hub-cloud-bridge.js','/firebase-config.js','/cloud-runtime.mjs','/finance-v33-core.mjs','/finance-v33-runtime.mjs','/finance-v33-ui.js','/admin-backup.mjs','/v34-maintenance.mjs','/v34-maintenance-core.mjs','/v35-history.js','/shared-report.html','/pwa-install.js','/vendor/bswa-native-pdf.js','/vendor/bswa-qr.js','/manifest.webmanifest','/icons/bswa-192.png','/icons/bswa-512.png','/icons/bswa-maskable-512.png','/icons/apple-touch-icon.png','/icons/bswa-light-64.png','/icons/bswa-dark-64.png','/icons/favicon-32.png'];
self.addEventListener('install', event=>{
 event.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event=>{
 event.waitUntil(Promise.all([
  caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('bswa-qatar-v')&&key!==VERSION).map(key=>caches.delete(key)))),
  self.clients.claim()
 ]));
});
self.addEventListener('fetch', event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 // Firestore / Authentication network requests and SDK traffic must never be intercepted.
 if(['/v37-local-library.html','/v37-library.html'].includes(url.pathname))return;
 if(url.pathname.startsWith('/__/')||url.pathname.startsWith('/api/'))return;
 const shellAsset=url.pathname==='/'||SHELL.includes(url.pathname);
 if(!shellAsset && request.mode!=='navigate')return;
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  // Always attempt network first so users get updated app code promptly.
  try{
    const response=await fetch(request);
    if(response.ok && shellAsset)await cache.put(request,response.clone());
    return response;
  }catch(error){
    const stored=await cache.match(request,{ignoreSearch:request.mode==='navigate'});
    if(stored)return stored;
    if(request.mode==='navigate')return (await cache.match('/index.html'))||Response.error();
    return Response.error();
  }
 })());
});
