'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=__dirname+'/../public/';
// Integration-style tests of the actual browser bridge, without Firebase calls.
class LocalStore{constructor(){this.d=new Map()}getItem(k){return this.d.has(k)?this.d.get(k):null}setItem(k,v){this.d.set(String(k),String(v))}removeItem(k){this.d.delete(k)}key(i){return [...this.d.keys()][i]??null}get length(){return this.d.size}}
const store=new LocalStore(), events=[],uploads=[];
const window={localStorage:store, dispatchEvent:e=>events.push(e.type), BSWACloud:{ready:true,recordUnit:(...args)=>uploads.push(args),recordOther(){} }};
const ctx=vm.createContext({window,localStorage:store,CustomEvent:class{constructor(t,ops){this.type=t;this.detail=ops?.detail}},Event:class{constructor(t){this.type=t}},console,JSON,Date,Error,Object,Array,String,Math});
vm.runInContext(fs.readFileSync(root+'hub-cloud-bridge.js','utf8'),ctx);
const H=window.BSWAHub, prefix=H._sharedPrefix;
assert(H);
const admin={uid:'test-admin',username:'test-admin',role:'admin',access:{monthly:'edit',unit:'none',units:[]}};
H._setIdentity(admin);
for(const kind of ['ROSTER','PROGRAMS','FINANCE','COMMITTEE']){
 const key=prefix+kind,unit=kind==='ROSTER'?'doha':'wakra-a';
 let row={id:'test-'+kind,unitId:unit}; if(kind==='PROGRAMS'){row.title='Demo';row.date='2026-11-21';row.audience='all'}
 H.storageFor('unit').setItem(key,JSON.stringify([row]));
 assert.equal(JSON.parse(store.getItem(key))[0].id,row.id,'Saved '+kind);
 assert(uploads.some(x=>x[0]===key&&x[3]===kind),'Queued '+kind);
}
const key=prefix+'ROSTER';
store.setItem(key,JSON.stringify([{id:'visible',unitId:'doha'},{id:'hidden',unitId:'wakra-b'}]));
H._setIdentity({uid:'test-user',username:'test-user',role:'editor',access:{monthly:'edit',unit:'edit',units:['doha']}});
// Authorized edit should preserve rows belonging to inaccessible units.
H.storageFor('unit').setItem(key,JSON.stringify([{id:'visible',unitId:'doha',fullName:'Updated'}]));
let all=JSON.parse(store.getItem(key));
assert.equal(all.length,2);assert.equal(all.find(x=>x.id==='hidden').unitId,'wakra-b');assert.equal(all.find(x=>x.id==='visible').fullName,'Updated');
assert.throws(()=>H.storageFor('unit').setItem(key,JSON.stringify([{id:'outside',unitId:'wakra-b'}])),/Cannot edit another unit/);
H._setIdentity(null); H._setGuestAccess({monthly:'edit',unit:'edit',units:['*']});
H.storageFor('unit').setItem(prefix+'PROGRAMS',JSON.stringify([{id:'guestprog',unitId:'main',audience:'all',date:'2026-11-21'}]));
assert(store.getItem(H._guestPrefix+'PROGRAMS'),'Guest data stays local');
assert(!JSON.parse(store.getItem(prefix+'PROGRAMS')||'[]').some(x=>x.id==='guestprog'),'Guest data not copied into shared cloud cache');
console.log('PASS: four Unit Management save types; scoped safe preservation; denied cross-unit save; local Guest save');

// Exercise the *actual* resolveConflict() function in isolation using mocked Firestore transactions.
const source=fs.readFileSync(root+'cloud-runtime.mjs','utf8');
const start=source.indexOf('async function resolveConflict('),end=source.indexOf('\nfunction paint()',start);
assert(start>0&&end>start);const src=source.slice(start,end);
const sample={space:'profile',key:'details',ownerUid:'test-user',actorUid:'test-user',serverRevision:3,proposedPayload:JSON.stringify({fullName:'New',bloodGroup:'O+'}),status:'open'};
async function run(c,choice,merge,rev){
 const changes=[],rows={'conflicts/c1':{...c},'accounts/test-user':{details:{fullName:'Old'},detailsRev:rev??3}};
 const doc=(db,...parts)=>parts.join('/');
 const db={};const tx={get:async path=>({exists:()=>!!rows[path],data:()=>rows[path]}),update:(path,patch)=>{changes.push({op:'update',path,patch});rows[path]={...rows[path],...patch}},set:(path,value)=>{changes.push({op:'set',path,value});rows[path]=value}};
 const mocks={doc,db,uid:'test-user',account:{role:'editor'},online:true,
  runTransaction:async (database,f)=>f(tx),dataDoc:async(space,scope,key,owner)=>space==='profile'?'accounts/'+owner:'other',
  cleanDetails:(v)=>v,parse:(v,d)=>{try{return JSON.parse(v)}catch{return d}},serverTimestamp:()=>({server:true}),
  TextEncoder,Error,status:s=>{},msg:x=>String(x),publicSummaries:()=>[]};
 vm.createContext(mocks);vm.runInContext(src+'\nthis.fixResolver=resolveConflict;',mocks);
 const result=await mocks.fixResolver('c1',choice,merge||'');return {result,changes,rows};
}
(async()=>{
 let a=await run(sample,'mine');assert.equal(a.result.status,'resolved');assert(a.changes.some(x=>x.path==='accounts/test-user'&&x.patch.detailsRev===4));assert.equal(a.rows['accounts/test-user'].details.fullName,'New');
 a=await run(sample,'merge',JSON.stringify({fullName:'Merged',bloodGroup:'A+'}));assert.equal(a.rows['accounts/test-user'].details.fullName,'Merged');
 a=await run(sample,'server');assert(!a.changes.some(x=>x.path==='accounts/test-user'));
 a=await run(sample,'mine','',7);assert.equal(a.result.status,'stale');assert(a.changes.some(x=>x.path==='conflicts/c1'&&x.patch.serverRevision===7));
 console.log('PASS: profile conflict — use edit, manual merge, keep server, stale revision');
})().catch(e=>{console.error(e);process.exitCode=1});
