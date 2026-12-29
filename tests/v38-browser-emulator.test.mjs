// Real browser + demo Auth, Firestore, Hosting. No live Firebase access.
import {chromium} from 'playwright';
import {initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {doc,setDoc} from 'firebase/firestore';
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8080'||process.env.FIREBASE_AUTH_EMULATOR_HOST!=='127.0.0.1:9099')throw Error('Only exact loopback demo emulators permitted');
const project='demo-bswa-v33',origin='http://127.0.0.1:5000',email='v38-'+Date.now()+'@example.test',password='Synthetic-QA-Only-38!';
if(process.env.GCLOUD_PROJECT&&process.env.GCLOUD_PROJECT!==project)throw Error('Only the demo project is permitted');
const {exact}=createRequire(import.meta.url)('../tools/v39-check.cjs');exact();
const harnessName='__v38_qa_'+randomUUID()+'.html',harnessPath=new URL('../public/'+harnessName,import.meta.url);let harnessCreated=false;

const auth=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});if(!auth.ok)throw Error('Demo Auth fixture creation failed');const {localId:uid}=await auth.json();
const env=await initializeTestEnvironment({projectId:project,firestore:{rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});let browser;const network=[];
try{await env.clearFirestore();await env.withSecurityRulesDisabled(async c=>{await setDoc(doc(c.firestore(),'accounts',uid),{uid,role:'admin',access:{monthly:'none',unit:'none',units:[]},username:'synthetic-v38'});await setDoc(doc(c.firestore(),'configuration','v34Maintenance'),{allLocked:false,financeLocked:false});});
const harness=`<!doctype html><html lang="en"><head><meta charset="UTF-8"></head><body><script src="/v37-search.js"></script><script type="module">
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,connectAuthEmulator,signInWithEmailAndPassword} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore,connectFirestoreEmulator} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
window.BSWA_FIREBASE_CONFIG={apiKey:'demo-key',projectId:'demo-bswa-v33',authDomain:'demo-bswa-v33.firebaseapp.com',appId:'1:1:web:demo'};window.BSWA_USE_EMULATORS=true;window.BSWA37CloudEnabled=()=>location.hostname==='127.0.0.1'&&window.BSWA_FIREBASE_CONFIG.projectId==='demo-bswa-v33';
try{window.qaNetworkPermission={};for(const name of ['loopback-network','local-network']){try{window.qaNetworkPermission[name]=(await navigator.permissions.query({name})).state;}catch{window.qaNetworkPermission[name]='unsupported';}}const app=initializeApp(window.BSWA_FIREBASE_CONFIG),auth=getAuth(app),db=getFirestore(app);connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8080);// Probe the same real Auth emulator from Chromium independently of SDK configuration.
try{const probe=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:${JSON.stringify(email)},password:${JSON.stringify(password)},returnSecureToken:true}),credentials:'omit',redirect:'error'});const result=await probe.json();window.qaAuthProbe={status:probe.status,identityMatches:result.localId===${JSON.stringify(uid)}};}catch(e){window.qaAuthProbe={error:String(e.message||e)};}
const login=await signInWithEmailAndPassword(auth,${JSON.stringify(email)},${JSON.stringify(password)}),uid=login.user.uid;if(uid!==${JSON.stringify(uid)})throw Error('Auth emulator identity mismatch');
window.BSWACloud={getUser:()=>uid,getAuth:()=>auth,getDatabase:()=>db,getAccount:()=>({uid,role:'admin'}),maintenanceReady:()=>true,maintenance:()=>({allLocked:false})};const C=await import('/v38-library-cloud.mjs'),R=await import('/v38-reader-cloud.mjs');
window.qa={C,R};window.BSWA37Library={scope:()=>uid,signedIn:()=>true,isManager:()=>true,update(){},openQuick(){},openPersonalSettings(){},readCatalogue:R.readCatalogue,readText:R.readFullText,readMedia:R.readMedia,mountManagement:async root=>{const m=await import('/v38-library-admin-ui.mjs');await m.mountManagement(root,{valid:()=>true,onChanged:()=>document.querySelector('iframe').contentWindow.BSWA37LibraryFrame.refreshCatalogue()});}};
window.qaReady=true;}catch(e){window.qaError=e.message;}
</script></body></html>`;
browser=await chromium.launch({headless:true,args:['--proxy-bypass-list=127.0.0.1;localhost']});const context=await browser.newContext({viewport:{width:1200,height:950},serviceWorkers:'block'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
// Use a genuine HTTP response from demo Hosting, not a fulfilled network
// interception. The latter has no socket address and can cause Chromium
// to regard the document as public instead of loopback. No browser
// permission overrides or web-security bypasses are necessary.
// Keep diagnostics free of credentials, tokens and query strings.
const address=raw=>{const u=new URL(raw);return u.origin+u.pathname;};
const note=line=>{if(network.length<150)network.push(line);};
const local=u=>u.protocol==='http:'&&u.hostname==='127.0.0.1'&&['5000','8080','9099'].includes(u.port);
page.on('requestfailed',r=>note('FAILED '+r.method()+' '+address(r.url())+' '+r.failure()?.errorText));
page.on('response',r=>{const u=new URL(r.url());if(local(u)&&u.port!=='5000')note('HTTP '+r.status()+' '+r.request().method()+' '+address(r.url()));});
page.on('console',m=>{if(m.type()==='error'&&/CORS|net::ERR_|NetworkError|blocked/i.test(m.text()))note('BROWSER '+m.text().replace(/\?[^\s'"]+/g,'?[redacted]').slice(0,600));});
await page.route('**/*',route=>{const u=new URL(route.request().url());if(local(u)||(u.protocol==='https:'&&u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/13.4.0/'))||u.protocol==='data:'||u.protocol==='blob:')return route.continue();note('BLOCKED '+route.request().method()+' '+address(u.href));return route.abort();});
// Publish the synthetic harness to the LOCAL emulator directory only while
// navigating. Never overwrite an existing file. Delete even on failure.
writeFileSync(harnessPath,harness,{encoding:'utf8',flag:'wx'});harnessCreated=true;
try{
 const response=await page.goto(origin+'/'+harnessName,{waitUntil:'domcontentloaded',timeout:60000});
 assert.equal(response?.status(),200,'Real Hosting harness HTTP response required');
 assert.equal(response.url(),origin+'/'+harnessName,'Unexpected harness origin');
 const remote=await response.serverAddr();
 console.log('Real demo Hosting document address:',JSON.stringify(remote));
 assert(remote&&['127.0.0.1','::ffff:127.0.0.1'].includes(remote.ipAddress)&&remote.port===5000,'Expected actual loopback HTTP response');
}finally{if(harnessCreated){unlinkSync(harnessPath);harnessCreated=false;}}
assert.equal(await page.evaluate(()=>document.characterSet),'UTF-8');try{await page.waitForFunction(()=>window.qaReady||window.qaError,undefined,{timeout:60000});const init=await page.evaluate(()=>({error:window.qaError,probe:window.qaAuthProbe,ready:window.qaReady,permission:window.qaNetworkPermission}));console.log('Chromium demo-origin permissions:',JSON.stringify(init.permission??null));console.log('Chromium local Auth probe:',JSON.stringify(init.probe??null));assert.equal(init.error,undefined);assert.equal(init.ready,true);console.log('PASS real Chromium Firebase SDK sign-in to exact demo identity');}catch(e){console.error('AUTH INITIALIZATION DIAGNOSTICS:\n'+network.join('\n'));throw e;}
await page.evaluate(async()=>{const {C,R}=window.qa;const details={language:'bn',keywords:['bangla','বাংলা'],sourceIncomplete:false};const entry={id:'qa-book',kind:'book',title:'QA নমুনা',author:'QA',category:'literature',details,legacyRev:0,assetId:'',order:1,expected:0,pubExpected:0};const d=await C.saveDraft(entry,{text:'# QA heading\n\nবাংলা العربية text.\n\n## QA subheading\n\nEnd.',cover:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jX1sAAAAASUVORK5CYII='});await C.publish(entry.id,0,d.revision,true);const e={id:'qa-syllabus',kind:'syllabus',title:'QA syllabus',author:'',category:'other',details:{sections:[{id:'s1',name:'QA section',items:[{id:'i1',title:'QA নমুনা',bookId:'qa-book',requirement:'whole',url:''},{id:'i2',title:'Manual review',bookId:'qa-book',requirement:'Review and discuss',url:''}]}]},legacyRev:0,assetId:'',order:1,expected:0,pubExpected:0};const sd=await C.saveDraft(e);await C.publish(e.id,0,sd.revision,true);const f=document.createElement('iframe');f.id='frame';f.style.cssText='width:100%;height:900px;border:0';f.src='/v37-library.html';document.body.append(f);});
const frame=page.frameLocator('#frame');await frame.locator('[data-read="qa-book"]').waitFor({timeout:30000});await frame.locator('[data-read="qa-book"]').click();await frame.locator('#reading-content').waitFor({timeout:30000});assert.match(await frame.locator('#reading-content').innerText(),/বাংলা العربية text/);const f=page.frames().find(x=>x.url().includes('v37-library.html'));await f.evaluate(()=>window.BSWA37LibraryFrame.go('syllabus'));await frame.locator('[data-syl="qa-syllabus"]').waitFor();await frame.locator('[data-syl-read="qa-book"][data-syl-item="i1"]').waitFor();await frame.locator('.syl-row:has([data-syl-done="qa-syllabus|i1"]) [role="progressbar"]').waitFor();const manual=frame.locator('[data-syl-done="qa-syllabus|i2"]');await manual.waitFor();await manual.click();assert.equal((await f.evaluate(()=>window.BSWA37LibraryFrame.exportPersonal())).syllabusDone['qa-syllabus|i2'],true);await manual.click();assert.equal((await f.evaluate(()=>window.BSWA37LibraryFrame.exportPersonal())).syllabusDone['qa-syllabus|i2'],false);await f.evaluate(()=>window.BSWA37LibraryFrame.go('admin'));await frame.getByRole('button',{name:'New book',exact:true}).waitFor({timeout:30000});
await page.evaluate(async()=>{await window.qa.C.lifecycle('qa-book',1,'hide');const rows=await window.qa.R.readCatalogue();if(rows.books.some(x=>x.id==='qa-book'))throw Error('Hidden book still listed');let denied=false;try{await window.qa.R.readFullText('qa-book',1)}catch{denied=true}if(!denied)throw Error('Hidden text exposed');await window.qa.C.lifecycle('qa-book',2,'show');const text=await window.qa.R.readFullText('qa-book',3);if(!text.includes('QA heading'))throw Error('Metadata change lost immutable text');});
assert.deepEqual(errors,[]);console.log('PASS real browser + demo Auth/Firestore/Hosting, cloud draft and publication, immutable text and hide/show, reader and syllabus DOM, management mount');
}catch(e){console.error('DEMO BROWSER QA FAILED. Recent network diagnostics:\n'+network.slice(-60).join('\n'));throw e;}finally{try{if(harnessCreated){unlinkSync(harnessPath);harnessCreated=false;}}finally{try{await browser?.close();}finally{await env.cleanup();exact();}}}
