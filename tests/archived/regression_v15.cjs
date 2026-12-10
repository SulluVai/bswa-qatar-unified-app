'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const root=__dirname+'/../public/';
class Store{constructor(){this.d=new Map()}getItem(k){return this.d.get(k)??null}setItem(k,v){this.d.set(String(k),String(v))}removeItem(k){this.d.delete(k)}key(i){return [...this.d.keys()][i]??null}get length(){return this.d.size}}
const storage=new Store(),events=[],uploads=[],other=[];
const browser={localStorage:storage,dispatchEvent:e=>events.push(e.type),BSWACloud:{ready:true,recordUnit:(...args)=>uploads.push(args),recordOther:(...args)=>other.push(args)}};
const ctx=vm.createContext({window:browser,localStorage:storage,CustomEvent:class{constructor(t,o){this.type=t;this.detail=o?.detail}},Event:class{constructor(t){this.type=t}},console,JSON,Date,Error,Object,Array,String,Math});
vm.runInContext(fs.readFileSync(root+'hub-cloud-bridge.js','utf8'),ctx);
const H=browser.BSWAHub;assert(H);H._setIdentity({uid:'admin-test',role:'admin',username:'Admin',access:{monthly:'edit',unit:'none',units:[]}});
const P=H._sharedPrefix;
for(const kind of ['ROSTER','PROGRAMS','FINANCE','COMMITTEE']){const k=P+kind;const row={id:'t-'+kind,unitId:'main',fullName:'বাংলা নাম',englishName:'English Name'};H.storageFor('unit').setItem(k,JSON.stringify([row]));assert.equal(JSON.parse(storage.getItem(k))[0].id,row.id);assert(uploads.some(r=>r[0]===k))}
// Preferences must remain local and must not cause site Firestore writes.
H.storageFor('unit').setItem('BSWA_UNIT_V2::language','en');H.storageFor('unit').setItem(P+'META',JSON.stringify({theme:'dark',year:2026,month:10}));H.storageFor('unit').setItem(P+'COMMITTEE_ROSTER_V8',JSON.stringify({added:25,linked:31}));assert.equal(other.length,0,'No cloud writes/notifications for UI preferences or import marker');
let k=P+'ROSTER';storage.setItem(k,JSON.stringify([{id:'a',unitId:'doha'},{id:'b',unitId:'wakra-b'}]));H._setIdentity({uid:'editor-test',username:'Editor',role:'editor',access:{monthly:'edit',unit:'edit',units:['doha']}});H.storageFor('unit').setItem(k,JSON.stringify([{id:'a',unitId:'doha',fullName:'Changed'}]));assert.equal(JSON.parse(storage.getItem(k)).length,2);assert.throws(()=>H.storageFor('unit').setItem(k,JSON.stringify([{id:'x',unitId:'main'}])),/Cannot edit/);
// A thrown queue validation must leave existing local roster unchanged.
const saved=storage.getItem(k);browser.BSWACloud.recordUnit=()=>{throw Error('Linked profile still loading')};assert.throws(()=>H.storageFor('unit').setItem(k,JSON.stringify([{id:'a',unitId:'doha',fullName:'Disallowed'}])),/Linked profile/);assert.equal(storage.getItem(k),saved,'Atomic local cache write');
// Public share payload sanitizer excludes any unrelated personal fields.
const source=fs.readFileSync(root+'cloud-runtime.mjs','utf8');const start=source.indexOf('const SHARE_MS='),stop=source.indexOf('async function resolveConflict(',start);assert(start>0&&stop>start);
const san=vm.createContext({TextEncoder,Error,String,JSON,Number,Array,Object,Date});vm.runInContext(source.slice(start,source.indexOf('async function createReportShare(',start))+'\nthis.sanitize=cleanSharedSnapshot',san);
const snap=san.sanitize({year:2026,month:11,version:'student',memberName:'Example',fields:[{key:'stu_quranAyat',title:'Quran',type:'number'}],rows:{'1':{stu_quranAyat:3}},plan:{stu_quranAyat:30},comments:[],bloodGroup:'A+',phone:'SECRET',otherMonth:'private'});
assert.equal(snap.rows['1'].stu_quranAyat,3);assert(!('bloodGroup' in snap));assert(!('phone' in snap));assert(!('otherMonth' in snap));
// Syntax and marker integration checks.
const html=fs.readFileSync(root+'index.html','utf8');assert(html.includes('monthlyShareLinkBtn')===false,'Encoded module remains encoded');assert(fs.existsSync(root+'shared-report.html'));
console.log('PASS V15: all four unit types, preference notifications, unit scoping, transactional local rollback, restricted report snapshot');
