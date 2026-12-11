/* BSWA Qatar Spark V15: Firebase Auth + Firestore, no Cloud Functions.
   Offline queue is persisted per Firebase user and replayed through transactions.
   Guest is strictly local. Security is enforced by firestore.rules, not this file. */
import {installFinance} from './finance-v33-runtime.mjs';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,setPersistence,browserLocalPersistence,EmailAuthProvider,reauthenticateWithCredential,updatePassword,sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,onSnapshot,query,where,getDoc,getDocFromServer,getDocs,getDocsFromServer,runTransaction,setDoc,updateDoc,serverTimestamp,Timestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
const H=window.BSWAHub,C=window.BSWA_FIREBASE_CONFIG,L=localStorage;
const $=id=>document.getElementById(id),SHARED=H._sharedPrefix,PUBLIC='BSWA_QATAR_PORTAL_V1_CONTENT';
const parse=(s,d)=>{try{let v=JSON.parse(s);return v===null?d:v}catch{return d}};
const stable=(x)=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,stable(v)])):x;
const put=(k,v)=>{try{L.setItem(k,v);return true}catch(e){status('Local storage unavailable or full. Export your data.');return false}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg=e=>String(e?.message||e||'Unknown error').slice(0,350);
const uuid=()=>crypto.randomUUID?.().replace(/-/g,'')||Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
const KEYS=['fullName','englishName','firstName','lastName','fatherName','childName','phone','email','address','bloodGroup','occupation','institution','classLevel','department','studyLevel','organization','designation','workDepartment','workLocation','notes','category','unitId'];
const BG=['','A+','A-','B+','B-','AB+','AB-','O+','O-','unknown'];
const cleanDetails=obj=>{const out={};for(const k of KEYS)out[k]=String(obj?.[k]??'').trim().slice(0,240);if(!BG.includes(out.bloodGroup))throw Error('Choose a valid blood group.');return out};
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
let app,auth,db,uid='',account=null,users=[],queues=[],revisions={},conflicts=[],issues=[],registeredNotices=[];
let online=navigator.onLine,processing=false,connected=false,unsubs=[],publicSub=null,configSubs=[],adminView='',guestOffer=false,activeUnitScopes='';
let memberSubs=[],memberDocs=new Map(),activeMemberPerson='',memberChanges=0;
let v18UsernameSeedStarted=false;
let v34Maintenance={},v34MaintenanceReady=false,v34RosterReady=new Set(),v34MaintUnsub=null;const isRoster=(space,key)=>space==='unit'&&key.endsWith('::ROSTER');
let v32PersonalReady=false,v32PersonalError=false,v32ConflictReady=false,v32IssueReady=false;
function personalSyncStatus(){if(!uid)return H.current()?"connecting":"guest";const owner=adminView||uid;const q=queues.filter(x=>x.space==="personal"&&x.owner===owner);if(v32PersonalError||q.some(x=>x.state==="blocked"||x.error)||conflicts.some(x=>x.space==="personal"&&(x.ownerUid===owner||x.actorUid===uid))||issues.some(x=>(x.space==="personal"||x.key==='bswa-local-account-data-v1:'+owner||x.key==='bswa-global-presentation-layout-v13')&&(x.ownerUid===owner||x.actorUid===uid)))return "error";if(!online)return "offline";if(q.length)return "pending";return v32PersonalReady&&v32ConflictReady&&v32IssueReady?"synced":"connecting";}
const v18UsernameKey=name=>String(name||'').trim().toLowerCase();
const v18ValidateUsername=name=>{const n=v18UsernameKey(name);if(!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(n))throw Error('Use 3–32 English letters, numbers, dots, dashes or underscores; start with a letter or number.');return n;};
const queueKey=()=>`BSWA_V12_OFFLINE_QUEUE::${uid}`;
const revKey=()=>`BSWA_V12_REVISIONS::${uid}`;
const itemKey=(space,scope,key,owner)=>[space,scope||'',owner||'',key].join('|');
const loadQueue=()=>parse(L.getItem(queueKey()),[]).map(x=>({...x,state:x.state==='sending'?'pending':x.state}));
const saveQueue=()=>{put(queueKey(),JSON.stringify(queues));paint()};
const saveRev=()=>put(revKey(),JSON.stringify(revisions));
const granted=(space,scope,owner='')=>{const a=H.current();if(!a)return false;if(a.role==='admin')return true;if(space==='profile')return !owner||owner===uid;if(space==='member')return (account?.personId&&account.personId===owner)||H.canEditUnit(scope);if(space==='personal')return a.access?.monthly==='edit'&&(!owner||owner===uid);if(space==='unit')return H.canEditUnit(scope);return false};
const dataDoc=async(space,scope,key,owner='')=>{
 if(space==='profile')return doc(db,'accounts',owner||uid);
 if(space==='member')return doc(db,'memberProfiles',key);
 const id=await hash(key);if(space==='personal')return doc(db,'personalData',owner||uid,'items',id);
 if(space==='unit')return doc(db,'unitData',scope,'items',id);
 if(space==='site')return doc(db,'siteData','default','items',id);
 throw Error('Unknown storage space');
};
// V13: a linked member has one canonical Firestore profile, separate from the
// organizational responsibility and the Admin-assigned actual unit ID.
const MIRROR_FIELDS=KEYS.filter(k=>k!=='unitId');
const pendingMember=id=>queues.some(q=>q.space==='member'&&q.key===id&&q.state!=='resolved');
const linkedId=()=>String(account?.personId||'');
function latestLinkedFields(){
 const pid=linkedId();if(!pid)return null;
 const q=queues.find(x=>x.space==='member'&&x.key===pid&&['pending','sending','blocked'].includes(x.state));
 return q?parse(q.payload,{}):memberDocs.get(pid)?.fields||null;
}
function profileForDisplay(base=account){
 if(!base)return null;
 const fields=latestLinkedFields();if(!fields)return base;
 return {...base,details:{...(base.details||{}),...fields,unitId:fields.unitId||base.details?.unitId||''}};
}
function projectMemberToRoster(personId,fields){
 if(!fields)return;
 const key=SHARED+'ROSTER',rows=parse(L.getItem(key),[]);if(!Array.isArray(rows)||pendingMember(personId))return;
 let touched=false;
 const next=rows.map(p=>{
  if(String(p?.id||'')!==personId)return p;
  const updated={...p};if(fields.unitId&&updated.unitId!==fields.unitId){updated.unitId=fields.unitId;touched=true}for(const k of MIRROR_FIELDS)if(fields[k]!==undefined&&String(updated[k]??'')!==String(fields[k])){updated[k]=String(fields[k]??'');touched=true}
  return updated;
 });
 if(touched){put(key,JSON.stringify(next));window.dispatchEvent(new CustomEvent('bswa-cloud-data-changed',{detail:{module:'unit',key,scope:'member-profile'}}));}
}
function projectAllMembers(){for(const [id,m] of memberDocs)if(!pendingMember(id))projectMemberToRoster(id,m.fields)}
function observeMemberRecord(s){
 if(!s.exists())return;const m=s.data(),personId=String(m.personId||s.id);
 if(!m.fields)return;memberDocs.set(personId,m);
 const id=itemKey('member',m.unitId,personId,personId);
 if(!pendingMember(personId)){
  revisions[id]=m.revision||0;saveRev();projectMemberToRoster(personId,m.fields);
 }
 if(personId===linkedId()&&account){H._setIdentity(profileForDisplay());}
}
function watchMembers(){
 for(const u of memberSubs.splice(0))try{u()}catch{}
 memberDocs.clear();if(!uid||!account)return;
 const error=e=>status('Linked profiles: '+msg(e));
 const pid=linkedId();if(pid)memberSubs.push(onSnapshot(doc(db,'memberProfiles',pid),observeMemberRecord,error));
 if(account.role==='admin')memberSubs.push(onSnapshot(collection(db,'memberProfiles'),s=>s.docs.forEach(observeMemberRecord),error));
 else for(const unit of H.allowedUnits())memberSubs.push(onSnapshot(query(collection(db,'memberProfiles'),where('unitId','==',unit)),s=>s.docs.forEach(observeMemberRecord),error));
}
function queueMemberFromRoster(before,after,kind){
 if(kind!=='ROSTER'||!uid||!Array.isArray(after))return;
 const previous=new Map((Array.isArray(before)?before:[]).map(p=>[String(p.id||''),p]));
 const changes=[];
 for(const p of after){
  const personId=String(p?.id||'');if(!personId)continue;
  const m=memberDocs.get(personId);
  const linked=personId===linkedId()||users.some(a=>String(a.personId||'')===personId);
  if(linked&&!m)throw Error('Linked member profile is still loading. Wait for synchronization and try again.');
  if(!m)continue;
  const old=previous.get(personId);if(!old)continue;
  const moved=String(old.unitId||'main')!==String(p.unitId||'main');
  if(moved&&account?.role!=='admin')throw Error('Only Admin can reassign a linked member to another unit.');
  const changed=moved||MIRROR_FIELDS.some(k=>String(old[k]??'')!==String(p[k]??''));if(!changed)continue;
  const merged=cleanDetails({...m.fields,...Object.fromEntries(MIRROR_FIELDS.map(k=>[k,p[k]===undefined?m.fields?.[k]:p[k]])),unitId:moved?p.unitId:m.unitId});
  changes.push({personId,m,merged});
 }
 for(const {personId,m,merged} of changes){
  if(queue('member',m.unitId,personId,JSON.stringify(merged),false,personId)!==true)
   throw Error('Linked member change could not be queued for synchronization.');
  memberDocs.set(personId,{...m,fields:merged,unitId:merged.unitId});
 }
 if(changes.some(x=>x.personId===linkedId()))H._setIdentity(profileForDisplay());
}
function status(s){const e=$('bswaSyncStatus');if(e)e.textContent=s;}
function queue(space,scope,key,payload,deleted=false,owner=''){
 if(!uid)return false;
 if(isRoster(space,key)&&(!v34MaintenanceReady||!H.allowedUnits().every(u=>v34RosterReady.has(u))))throw Error('Wait for maintenance settings to synchronize.');if(v34Maintenance.allLocked&&account?.role!=='admin')throw Error('Maintenance is active.');const value=String(payload??'');if(new TextEncoder().encode(value).length>330000){H.addNotice('Upload too large','Save or split the record; maximum 330 KB per document.','sync');return false}
 if(space!=='site'&&!granted(space,scope,owner)){H.addNotice('No edit access','Change cannot sync: '+scope+' '+key,'sync');return false}
 if(space==='site'&&account?.role!=='admin')return false;
 const id=itemKey(space,scope,key,owner);
 const queueBefore=JSON.stringify(queues);
 const current=queues.find(x=>x.id===id&&['pending','blocked'].includes(x.state));
 if(current&&isRoster(space,key)&&String(current.rosterEpoch||'')!==String(v34Maintenance.rosterEpoch||''))throw Error('Old roster edit is blocked after maintenance. Export your draft and discard the blocked queue item.');
 if(current){current.payload=value;current.deleted=deleted;current.state='pending';current.operationId=uuid();}
 else queues.push({id,space,scope,key,payload:value,deleted,owner,baseRevision:revisions[id]||0,...(isRoster(space,key)?{rosterEpoch:v34Maintenance.rosterEpoch||''}:{}),state:'pending',operationId:uuid(),attempts:0});
 if(!put(queueKey(),JSON.stringify(queues))){queues=parse(queueBefore,[]);paint();throw Error('Offline queue cannot be stored. Check browser storage and keep a backup before editing.')}
 paint();if(online)flush();return true;
}
function recordPersonal(key,value){if(!/^bswa-local-account-data-v1:/.test(key)&&key!=='bswa-global-presentation-layout-v13')return;
 const owner=key.startsWith('bswa-local-account-data-v1:')?key.slice('bswa-local-account-data-v1:'.length):uid;
 if(!queue('personal','',key,value,false,owner)){v32PersonalError=true;throw Error('Personal report could not be queued for sync')} 
}
const unitScope=(kind,row)=>kind==='ROSTER'?String(row?.unitId||row?.branch||'main'):String(row?.unitId||'main');
function queueUnitOrThrow(...args){if(queue(...args)!==true)throw Error('Could not queue the change for Firebase synchronization. Verify permissions and record size.')}
function recordUnit(key,old,next,kind){
 if(!uid)return;
 if(kind==='RECEIPT_COUNTERS'){
  const scopes=new Set([...Object.keys(old||{}),...Object.keys(next||{})].map(k=>k.split('|')[1]).filter(Boolean));
  for(const scope of scopes){const select=x=>Object.fromEntries(Object.entries(x||{}).filter(([k])=>k.split('|')[1]===scope));const before=JSON.stringify(select(old)),after=JSON.stringify(select(next));if(before!==after)queueUnitOrThrow('unit',scope,key,after)}return;
 }
 if(Array.isArray(next)){
  queueMemberFromRoster(old,next,kind);
  const scopes=new Set([...(Array.isArray(old)?old:[]),...next].filter(Boolean).map(x=>unitScope(kind,x)));
  for(const scope of scopes){const select=a=>JSON.stringify((Array.isArray(a)?a:[]).filter(x=>unitScope(kind,x)===scope));const before=select(old),after=select(next);if(before!==after)queueUnitOrThrow('unit',scope,key,after)}return;
 }
 const match=key.match(/::UNIT::([a-z0-9-]+)::/),scope=match?.[1]||kind||'main';
 if(JSON.stringify(old)!==JSON.stringify(next))queueUnitOrThrow('unit',scope,key,JSON.stringify(next));
}
function isPreferenceKey(k){return k==='BSWA_UNIT_V2::language'||(k===SHARED+'META'||k===SHARED+'COMMITTEE_ROSTER_V8')||k==='BSWA_UNIT_V2::v24-sync-outbox';}
function recordOther(key,value,deleted=false){if(uid&&account?.role==='admin'&&!isPreferenceKey(key))queue('site','default',key,value,deleted)}
const pending=(space,scope,key,owner='')=>queues.some(q=>q.id===itemKey(space,scope,key,owner)&&q.state!=='resolved');
function mergeUnit(scope,key,payload,deleted){
 const kind=key.slice(SHARED.length).split('::')[0];const incoming=parse(payload,null);const old=parse(L.getItem(key),null);
 if(Array.isArray(incoming)){
  const remaining=(Array.isArray(old)?old:[]).filter(x=>unitScope(kind,x)!==scope);
  put(key,JSON.stringify([...remaining,...(deleted?[]:incoming)]));
 }else if(key.endsWith('RECEIPT_COUNTERS'))put(key,JSON.stringify({...old,...(incoming||{})}));
 else if(deleted)L.removeItem(key);else put(key,payload);
 if(key.endsWith('::ROSTER'))projectAllMembers();
 if(key.endsWith('::PROGRAMS')||key.endsWith('::ROSTER'))window.dispatchEvent(new Event('bswa-unit-programs-changed'));
}
function receive(space,scope,owner,snap){const r=snap.data();if(!r||!r.key)return;const id=itemKey(space,scope,r.key,owner||'');
 if(pending(space,scope,r.key,owner||''))return;
 if(space==='unit')mergeUnit(scope,r.key,r.payload,r.deleted);
 else if(r.deleted)L.removeItem(r.key);else put(r.key,r.payload);
 revisions[id]=r.revision||0;saveRev();
 window.dispatchEvent(new CustomEvent('bswa-cloud-data-changed',{detail:{module:space==='unit'?'unit':'monthly',key:r.key,scope}}));
}
function stop(){v32PersonalReady=false;v32PersonalError=false;v32ConflictReady=false;v32IssueReady=false;for(const u of unsubs.splice(0))try{u()}catch{};for(const u of memberSubs.splice(0))try{u()}catch{};memberDocs.clear();activeMemberPerson='';activeUnitScopes='';conflicts=[];issues=[];registeredNotices=[]}
function clearPrivateCache(restorePending=false){
 const drafts=restorePending?queues.filter(q=>q.space==='unit'&&['pending','sending','blocked'].includes(q.state)&&H.canUnit(q.scope)):[];
 for(let i=L.length-1;i>=0;i--){const k=L.key(i);if(k?.startsWith(SHARED))L.removeItem(k)}
 // Never discard unsent edits while reconstructing permitted unit scopes from Firestore.
 for(const d of drafts)mergeUnit(d.scope,d.key,d.payload,d.deleted);
}
function readOwnProfile(s){if(!s.exists())return;const server=s.data();
 const qp=queues.find(q=>q.space==='profile'&&q.state==='pending');
 const localDetails=qp?parse(qp.payload,{}):null;
 const identity=localDetails?{...server,details:localDetails}:server;
 const changed=JSON.stringify(account?.access)!==JSON.stringify(server.access)||account?.role!==server.role;
 account=identity;H._setIdentity(profileForDisplay());if(!qp)revisions[itemKey('profile','','details',uid)]=server.detailsRev||0;
 saveRev(); if(changed)setTimeout(()=>{watchUnits();watchMembers()},0);
 else if(String(server.personId||'')!==activeMemberPerson){activeMemberPerson=String(server.personId||'');setTimeout(watchMembers,0);}
}
function watch(){stop();if(!uid||!db)return;
 unsubs.push(onSnapshot(doc(db,'accounts',uid),readOwnProfile,e=>status('Account: '+msg(e))));
 const owner=adminView||uid;
 unsubs.push(onSnapshot(collection(db,'personalData',owner,'items'),{includeMetadataChanges:true},s=>{v32PersonalReady=!s.metadata.fromCache&&!s.metadata.hasPendingWrites;v32PersonalError=false;s.docs.forEach(d=>receive('personal','',owner,d))},e=>{v32PersonalError=true;status('Personal data: '+msg(e))}));
 watchUnits();watchMembers();
 if(account?.role==='admin')unsubs.push(onSnapshot(collection(db,'accounts'),s=>{users=s.docs.map(d=>d.data());H._setUsers(users);if(!v18UsernameSeedStarted){v18UsernameSeedStarted=true;reserveExistingUsernames().catch(e=>{v18UsernameSeedStarted=false;status('Username migration: '+msg(e));console.warn('Username claims setup requires Admin review:',e.message)})}},e=>status('Account list: '+msg(e))));
 unsubs.push(onSnapshot(account?.role==='admin'?collection(db,'conflicts'):query(collection(db,'conflicts'),where('actorUid','==',uid)),{includeMetadataChanges:true},s=>{v32ConflictReady=!s.metadata.fromCache;conflicts=s.docs.map(d=>({id:d.id,...d.data()})).filter(v=>v.status==='open');for(const c of conflicts)if(!isPreferenceKey(c.key)&&!c.key.endsWith('COMMITTEE_ROSTER_V8'))H.addNotice('Sync conflict','Review '+c.key,'cloud','conflict-'+c.id);paint()},e=>status('Conflicts: '+msg(e))));
 unsubs.push(onSnapshot(account?.role==='admin'?collection(db,'syncIssues'):query(collection(db,'syncIssues'),where('actorUid','==',uid)),{includeMetadataChanges:true},s=>{v32IssueReady=!s.metadata.fromCache;issues=s.docs.map(d=>({id:d.id,...d.data()})).filter(v=>v.status==='open');for(const c of issues)H.addNotice('Sync issue',c.message,'cloud','issue-'+c.id);paint()},e=>status('Sync issues: '+msg(e))));
 unsubs.push(onSnapshot(collection(db,'notifications',uid,'items'),s=>{registeredNotices=s.docs.map(d=>({id:d.id,...d.data()}));H.syncCloudNotices(registeredNotices);paint()},e=>status('Account notifications: '+msg(e))));
}
let unitSubs=[];
function watchUnits(){v34RosterReady.clear();for(const u of unitSubs.splice(0))try{u()}catch{};
 if(!uid||!account)return;
 const scopes=H.allowedUnits();activeUnitScopes=scopes.join('|');clearPrivateCache(true);
 for(const scope of scopes){unitSubs.push(onSnapshot(collection(db,'unitData',scope,'items'),{includeMetadataChanges:true},s=>{s.docs.forEach(d=>receive('unit',scope,'',d));if(!s.metadata.fromCache&&!s.metadata.hasPendingWrites)v34RosterReady.add(scope)},e=>status('Unit '+scope+': '+msg(e))));}
}
function publicSummaries(scope,payload,deleted){if(deleted)return [];
 const list=parse(payload,[]);return(Array.isArray(list)?list:[]).filter(p=>p?.audience==='all'&&/^\d{4}-\d\d-\d\d$/.test(p.date||'')).slice(0,300).map(p=>({id:String(p.id||'').slice(0,120),date:String(p.date),unitId:scope,title:String(p.title||p.category||'').slice(0,150),category:String(p.category||'').slice(0,90),status:String(p.status||'planned').slice(0,40),startTime:String(p.startTime||'').slice(0,20),endTime:String(p.endTime||'').slice(0,20),place:String(p.place||'').slice(0,180),entryType:p.entryType==='special'?'holiday':p.entryType==='deadline'?'announcement':['program','announcement','holiday','reminder'].includes(p.entryType)?p.entryType:'program',holidayCategory:['qatar','bangladesh','islamic','other'].includes(p.holidayCategory)?p.holidayCategory:'other',holidayKey:String(p.holidayKey||'').slice(0,80),holidayOccurrence:String(p.holidayOccurrence||'').slice(0,10),tentative:!!p.tentative,titleEn:String(p.titleEn||'').slice(0,160),endDate:/^\d{4}-\d{2}-\d{2}$/.test(p.endDate||'')?p.endDate:'',allDay:!!p.allDay,calendarUrl:/^https?:\/\//i.test(p.calendarUrl||'')?String(p.calendarUrl).slice(0,500):'',countdown:!!p.countdown,audience:'all'}));
}
function auditIds(before,after){try{const a=JSON.parse(before||'[]'),b=JSON.parse(after||'[]');if(!Array.isArray(a)||!Array.isArray(b))return [];const old=new Map(a.filter(v=>v&&v.id!=null).map(v=>[String(v.id),JSON.stringify(v)]));const now=new Map(b.filter(v=>v&&v.id!=null).map(v=>[String(v.id),JSON.stringify(v)]));return [...new Set([...old.keys(),...now.keys()])].filter(k=>old.get(k)!==now.get(k)).slice(0,30)}catch{return []}}
function addAudit(tx,x,rev,oldValue,newValue){const affectedIds=auditIds(oldValue,newValue);const removed=(()=>{try{const a=JSON.parse(oldValue||'[]'),b=JSON.parse(newValue||'[]');return Array.isArray(a)&&Array.isArray(b)&&a.some(v=>v?.id&&!b.some(z=>z?.id===v.id))}catch{return false}})();const action=x.deleted||removed?'delete':rev===0?'create':'edit';tx.set(doc(db,'activityHistory',uuid()),{actorUid:uid,actorName:account?.username||'',action,space:x.space,scope:x.space==='personal'?x.owner||uid:x.scope||'',key:x.key,beforeRevision:rev,afterRevision:rev+1,affectedIds,createdAt:serverTimestamp()})}
async function submit(x){const ref=await dataDoc(x.space,x.scope,x.key,x.owner);let conflict=null;
 if(x.space==='member'){
  await runTransaction(db,async tx=>{
   const snap=await tx.get(ref),server=snap.exists()?snap.data():{};
   const rev=server.revision||0;
   if(rev!==x.baseRevision){conflict={serverPayload:JSON.stringify(server.fields||{}),serverRevision:rev};return;}
   const fields=cleanDetails(parse(x.payload,{}));
   const personId=x.key,ownerUid=server.ownerUid||((account?.personId===personId)?uid:'');
   if(!snap.exists()&&!ownerUid)throw Error('Member is not linked; ask Admin to link directory record first.');
   if(snap.exists())tx.update(ref,{fields,unitId:account?.role==='admin'?String(fields.unitId||server.unitId):server.unitId,revision:rev+1,updatedBy:uid,updatedAt:serverTimestamp()});
   else tx.set(ref,{personId,ownerUid,unitId:x.scope,fields:{...fields,unitId:x.scope},revision:1,updatedBy:uid,updatedAt:serverTimestamp()});
   addAudit(tx,x,rev,JSON.stringify(server.fields||{}),x.payload);
   x.newRevision=rev+1;
  });
 }else if(x.space==='profile'){
  await runTransaction(db,async tx=>{const snap=await tx.get(ref);if(!snap.exists())throw Error('Account missing');const server=snap.data();const rev=server.detailsRev||0;
   if(rev!==x.baseRevision){conflict={serverPayload:JSON.stringify(server.details||{}),serverRevision:rev};return;}
   tx.update(ref,{details:parse(x.payload,{}),detailsRev:rev+1,updatedAt:serverTimestamp()});
   addAudit(tx,x,rev,JSON.stringify(server.details||{}),x.payload);
   x.newRevision=rev+1;
  });
 }else{
  await runTransaction(db,async tx=>{const snap=await tx.get(ref),server=snap.exists()?snap.data():{},rev=server.revision||0;let rosterEpoch='';if(isRoster(x.space,x.key)){const ms=await tx.get(doc(db,'configuration','v34Maintenance'));rosterEpoch=ms.exists()?ms.data().rosterEpoch||'':'';if(String(x.rosterEpoch||'')!==rosterEpoch){const e=Error('Roster changed by administrative maintenance; discard stale draft after exporting it.');e.code='permission-denied';throw e;}}
   if(rev!==x.baseRevision){conflict={serverPayload:server.payload||'',serverRevision:rev};return;}
   tx.set(ref,{key:x.key,payload:x.deleted?'':x.payload,deleted:!!x.deleted,revision:rev+1,updatedBy:uid,updatedAt:serverTimestamp(),...(isRoster(x.space,x.key)&&rosterEpoch?{rosterEpoch}:{})});
   if(x.space==='unit'&&x.key.endsWith('::PROGRAMS'))tx.set(doc(db,'publicCalendar',x.scope),{programs:publicSummaries(x.scope,x.payload,x.deleted),updatedBy:uid,updatedAt:serverTimestamp()});
   addAudit(tx,x,rev,server.payload||'',x.deleted?'':x.payload);
   x.newRevision=rev+1;
  });
 }
 if(conflict){
  if(x.space!=='member'&&x.space!=='profile'&&(conflict.serverPayload===x.payload||isPreferenceKey(x.key)))return {status:'synced',revision:conflict.serverRevision};
  if(x.space==='member'||x.space==='profile'){try{if(JSON.stringify(stable(parse(conflict.serverPayload,{})))===JSON.stringify(stable(parse(x.payload,{}))))return {status:'synced',revision:conflict.serverRevision}}catch{}}
  if(conflicts.some(c=>c.actorUid===uid&&c.space===x.space&&c.scope===(x.scope||'')&&c.key===x.key&&c.serverRevision===conflict.serverRevision))return {status:'conflict'};
  const id=uuid(),c={actorUid:uid,ownerUid:x.owner||uid,space:x.space,scope:x.scope||'',key:x.key,proposedPayload:x.payload,proposedDeleted:!!x.deleted,serverPayload:conflict.serverPayload,serverRevision:conflict.serverRevision,baseRevision:x.baseRevision,status:'open',createdAt:serverTimestamp()};
  await setDoc(doc(db,'conflicts',id),c);H.addNotice('Conflict detected','Open Sync Center to review differences.','sync','conflict-'+id);return {status:'conflict'};
 }
 return {status:'synced',revision:x.newRevision};
}
async function reportIssue(x,e){try{await setDoc(doc(db,'syncIssues',uuid()),{actorUid:uid,key:x.key,message:msg(e),status:'open',createdAt:serverTimestamp()})}catch(err){console.warn('Sync issue not reported remotely',err)}}
async function flush(){if(processing||!online||!uid||!connected)return;processing=true;paint();
 try{for(const x of [...queues]){if(!online||!uid)break;if(x.state!=='pending')continue;
  if(x.space!=='site'&&!granted(x.space,x.scope,x.owner)){x.state='blocked';x.error='No access. Ask Admin for permission';saveQueue();await reportIssue(x,x.error);continue;}
  x.state='sending';saveQueue();try{const result=await submit(x);const pos=queues.indexOf(x);if(pos>=0)queues.splice(pos,1);
    if(result.status==='synced'){revisions[x.id]=result.revision;for(const later of queues)if(later.id===x.id)later.baseRevision=result.revision;saveRev();}
    saveQueue();
   }catch(e){x.state='pending';x.error=msg(e);x.attempts=(x.attempts||0)+1;
    if(e.code==='permission-denied'||e.code==='invalid-argument'){x.state='blocked';await reportIssue(x,e);H.addNotice('Sync requires attention',x.error,'sync','block-'+x.id)}
    saveQueue();if(x.state==='pending')break;
   }
 }}finally{processing=false;paint()}
}
async function updateProfile(fields){if(!uid)throw Error('Please sign in first');const details=cleanDetails({...account?.details,...(latestLinkedFields()||{}),...fields});
 if(linkedId()){
  const personId=linkedId(),m=memberDocs.get(personId);
  // Organizational unit assignment is Admin-managed even if a user requests a different unit.
  const actualUnit=String(m?.unitId||account?.details?.unitId||details.unitId||'main');
  details.unitId=actualUnit;
  memberDocs.set(personId,{...m,personId,ownerUid:uid,unitId:actualUnit,fields:details});
  account={...account,details};H._setIdentity(profileForDisplay());projectMemberToRoster(personId,details);
  queue('member',actualUnit,personId,JSON.stringify(details),false,personId);
 }else{
  account={...account,details};H._setIdentity(account);queue('profile','','details',JSON.stringify(details),false,uid);
 }
 return account;
}

// V18: One-time backwards-compatible claim reservation by Admin. It never edits
// member data, password, role, unit access or account email.
async function reserveExistingUsernames(){
 if(account?.role!=='admin'||!uid)return false;
 const accountDocs=await getDocs(collection(db,'accounts'));
 const names=accountDocs.docs.map(d=>({uid:d.id,name:v18ValidateUsername(d.data().username||'')}));
 for(const row of names){
  const ref=doc(db,'usernameClaims',row.name);
  await runTransaction(db,async tx=>{
   const prior=await tx.get(ref);
   if(prior.exists()){if(prior.data().uid!==row.uid)throw Error('Username already assigned to another account: '+row.name);return;}
   tx.set(ref,{uid:row.uid,username:row.name,createdAt:serverTimestamp()});
  });
 }
 await setDoc(doc(db,'configuration','usernameRegistry'),{ready:true,version:1,updatedAt:serverTimestamp()},{merge:true});
 return true;
}
async function changeUsername(input){
 if(!uid||!account)throw Error('Please sign in.');
 const desired=v18ValidateUsername(input);
 const marker=await getDoc(doc(db,'configuration','usernameRegistry'));
 if(!marker.exists()||marker.data()?.ready!==true)throw Error('Admin must initialize existing username reservations first.');
 const accountRef=doc(db,'accounts',uid),nextClaim=doc(db,'usernameClaims',desired);
 await runTransaction(db,async tx=>{
  const cur=await tx.get(accountRef);
  if(!cur.exists())throw Error('Account not found.');
  const old=v18UsernameKey(cur.data().username);
  if(old===desired)return;
  const previousClaim=old?doc(db,'usernameClaims',old):null;
  const a=await tx.get(nextClaim);
  const b=previousClaim?await tx.get(previousClaim):null;
  if(a.exists()&&a.data().uid!==uid)throw Error('Username is already taken. Try another.');
  if(!a.exists())tx.set(nextClaim,{uid,username:desired,createdAt:serverTimestamp()});
  tx.update(accountRef,{username:desired,updatedAt:serverTimestamp()});
  if(b?.exists()&&b.data().uid===uid)tx.delete(previousClaim);
 });
 return desired;
}
async function authenticate(email,password,signup){if(!online||!auth)throw Error('Connect to the internet and configure Firebase first.');
 email=String(email||'').trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Enter a valid email address to use Firebase Spark login.');
 const cred=signup?await createUserWithEmailAndPassword(auth,email,password):await signInWithEmailAndPassword(auth,email,password);
 uid=cred.user.uid;connected=true;v18UsernameSeedStarted=false;
 if(signup){
  const extracted=v18UsernameKey(email.split('@')[0].replace(/[^a-z0-9._-]/gi,'').slice(0,25));
  const validBase=/^[a-z0-9][a-z0-9._-]{2,31}$/.test(extracted);
  const base=validBase?extracted:'member-'+uid.slice(0,6).toLowerCase();
  const candidates=[base,validBase?`${base.slice(0,24)}-${uid.slice(0,6).toLowerCase()}`:'member-'+uid.slice(0,12).toLowerCase()].map(v18ValidateUsername);
  let claimed=false;
  for(const choice of candidates){
   try{await runTransaction(db,async tx=>{
    const ref=doc(db,'usernameClaims',choice),claim=await tx.get(ref);
    if(claim.exists())throw Error('USERNAME_TAKEN');
    const record={uid,username:choice,email,role:'editor',access:{monthly:'edit',unit:'none',units:[]},personId:'',details:{},detailsRev:0,createdAt:serverTimestamp(),updatedAt:serverTimestamp()};
    tx.set(doc(db,'accounts',uid),record);
    tx.set(ref,{uid,username:choice,createdAt:serverTimestamp()});
   });claimed=true;break;}catch(e){if(!String(e.message||'').includes('USERNAME_TAKEN'))throw e;}
  }
  if(!claimed)throw Error('Cannot reserve an available username. Please contact Admin.');
 }
 const snap=await getDoc(doc(db,'accounts',uid));if(!snap.exists())throw Error('Profile not initialized. Contact Admin.');
 account=snap.data();queues=loadQueue();revisions=parse(L.getItem(revKey()),{});H._setIdentity(account);watch();if(signup)await offerGuestImport();flush();return H.current();
}
async function offerGuestImport(){if(!uid)return;const key='bswa-local-guest-data-v1',raw=L.getItem(key);let names=[];for(let i=0;i<L.length;i++){const k=L.key(i);if(k?.startsWith(H._guestPrefix))names.push(k)}
 if(!raw&&!names.length)return; if(!confirm('Import Guest data to this account? Originals stay on this device. Unit drafts need Admin-granted access.'))return;
 if(raw){const dest='bswa-local-account-data-v1:'+uid;if(!L.getItem(dest)){put(dest,raw);recordPersonal(dest,raw)}}
 for(const k of names){const dest=SHARED+k.slice(H._guestPrefix.length),data=L.getItem(k),kind=dest.slice(SHARED.length).split('::')[0];if(!data)continue;
  if(H.canEdit('unit')&&['ROSTER','PROGRAMS','FINANCE','COMMITTEE'].includes(kind)){recordUnit(dest,[],parse(data,[]),kind)}
  else H.addNotice('Guest draft preserved','Unit draft remains on this device until permission is granted: '+kind,'sync');
 }
 H.addNotice('Guest migration','Eligible Guest records were queued. Check Sync Center.','sync');
}
async function logout(){if(queues.some(x=>x.state==='pending')&&!confirm('Unsent changes remain on this device. Sign out anyway?'))return;
 stop();for(const u of unitSubs.splice(0))try{u()}catch{};
 clearPrivateCache();uid='';account=null;queues=[];revisions={};adminView='';v18UsernameSeedStarted=false;await signOut(auth);H._setIdentity(null);paint();
}
async function manageAccount(id,fields){
 if(account?.role!=='admin')throw Error('Admin only');
 const patch={updatedAt:serverTimestamp()};
 if(Object.hasOwn(fields,'role')){if(id===uid&&fields.role!=='admin')throw Error('Cannot demote your own Admin account');patch.role=fields.role;}
 if(Object.hasOwn(fields,'access'))patch.access=fields.access;
 if(Object.hasOwn(fields,'personId')){
  const pid=String(fields.personId||'');const roster=parse(L.getItem(SHARED+'ROSTER'),[]);
  const p=pid?roster.find(x=>String(x.id)===pid):null;
  if(pid&&!p)throw Error('The selected member was not found. Open Membership Directory first.');
  const ref=doc(db,'accounts',id),linkedRef=pid?doc(db,'memberProfiles',pid):null;
  const previous=await getDoc(ref),oldPid=String(previous.data()?.personId||'');
  const oldRef=oldPid&&oldPid!==pid?doc(db,'memberProfiles',oldPid):null;
  await runTransaction(db,async tx=>{
   const snap=await tx.get(ref);if(!snap.exists())throw Error('Account missing');
   const stored=snap.data();
   const ls=linkedRef?await tx.get(linkedRef):null;
   const os=oldRef?await tx.get(oldRef):null;
   const changes={...patch,personId:pid};
   if(pid){
    if(ls?.exists()&&ls.data().ownerUid&&ls.data().ownerUid!==id)throw Error('This member is already linked to another user. Unlink that user first.');
    const source=ls?.exists()?ls.data().fields:p;
    const details=cleanDetails({...stored.details,...source,unitId:p.unitId||source.unitId||'main'});
    changes.details=details;changes.detailsRev=(stored.detailsRev||0)+1;changes.linkedAt=serverTimestamp();
    const r=ls?.data()?.revision||0;
    tx.set(linkedRef,{personId:pid,ownerUid:id,unitId:p.unitId||'main',fields:details,revision:r+1,updatedBy:uid,updatedAt:serverTimestamp()});
   }
   tx.update(ref,changes);
   if(os?.exists())tx.update(oldRef,{ownerUid:'',revision:(os.data().revision||0)+1,updatedBy:uid,updatedAt:serverTimestamp()});
  });
  if(pid)await setDoc(doc(db,'notifications',id,'items',uuid()),{title:'Membership profile linked',message:'Your Membership Directory record is linked. Profile and Directory changes will now share the same member details.',createdAt:serverTimestamp(),read:false});
  return true;
 }
 await updateDoc(doc(db,'accounts',id),patch);return true;
}
async function createLinkedMember(id,unitId){if(account?.role!=='admin')throw Error('Admin only');const a=users.find(x=>x.uid===id);if(!a)throw Error('Account not loaded');if(!H.canUnit(unitId))throw Error('Unit access required');
 const p={id:'member-'+uuid(),fullName:a.details?.fullName||a.details?.englishName||a.username,englishName:a.details?.englishName||'',unitId,branch:unitId,category:a.details?.category||'unassigned',responsibility:'',...cleanDetails(a.details||{}),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
 // Preserve valid unitId selected by Admin and never derive responsibility from profile.
 p.unitId=unitId;p.responsibility='';const old=parse(L.getItem(SHARED+'ROSTER'),[]),next=[...old,p];H.storageFor('unit').setItem(SHARED+'ROSTER',JSON.stringify(next));
 await manageAccount(id,{personId:p.id});return p;
}
async function migrateLegacyLinks(){
 if(account?.role!=='admin')throw Error('Admin only');if(!navigator.onLine)throw Error('Reconnect first');
 const accounts=(await getDocs(collection(db,'accounts'))).docs.map(x=>x.data());
 const roster=parse(L.getItem(SHARED+'ROSTER'),[]);
 const report={created:0,existing:0,missingDirectory:[],errors:[]};
 for(const a of accounts){const pid=String(a.personId||'');if(!pid)continue;
  try{
   const p=Array.isArray(roster)?roster.find(x=>String(x?.id||'')===pid):null;
   if(!p){report.missingDirectory.push({account:a.email||a.uid,personId:pid});continue;}
   const ref=doc(db,'memberProfiles',pid);
   const result=await runTransaction(db,async tx=>{
    const snap=await tx.get(ref);if(snap.exists())return 'existing';
    const fields=cleanDetails({...a.details,...p,unitId:p.unitId||'main'});
    tx.set(ref,{personId:pid,ownerUid:a.uid,unitId:p.unitId||'main',fields,revision:1,updatedBy:uid,updatedAt:serverTimestamp()});
    return 'created';
   });report[result]++;
  }catch(e){report.errors.push({personId:pid,error:msg(e)})}
 }
 return report;
}
async function manageGuest(access){if(account?.role!=='admin')throw Error('Admin only');await setDoc(doc(db,'configuration','guest'),{access,updatedAt:serverTimestamp()});H._setGuestAccess(access);return access}
function accountView(id){adminView=id||'';watch();return H.current()}
// V15: one-time, read-only monthly report snapshot with 24-hour, unguessable link.
// Never publish the full account profile or other months via this API.
const SHARE_MS=24*60*60*1000;
function cleanSharedSnapshot(raw){
 const o=raw&&typeof raw==='object'?raw:{};
 const num=(v,min,max)=>Number.isInteger(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
 const year=num(o.year,2020,2100),month=num(o.month,1,12);
 if(year===null||month===null||!['student','general'].includes(o.version))throw Error('Invalid monthly report selection');
 const fields=Array.isArray(o.fields)?o.fields:[];
 if(fields.length>60)throw Error('Too many report fields');
 const cleanFields=fields.map(f=>({key:String(f.key||'').slice(0,70),title:String(f.title||'').slice(0,130),unit:String(f.unit||'').slice(0,40),type:f.type==='check'?'check':'number'}));
 const records={};for(const [k,r] of Object.entries(o.rows||{})){
  if(!/^(?:[1-9]|[12][0-9]|3[01])$/.test(k)||!r||typeof r!=='object')continue;
  const row={};for(const f of cleanFields){const v=r[f.key];if(f.type==='check'){if(v===true)row[f.key]=true}else if(typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=99999)row[f.key]=v}records[k]=row;
 }
 const plan={};for(const f of cleanFields){const v=o.plan?.[f.key];if(typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=99999)plan[f.key]=v}
 const comments=(Array.isArray(o.comments)?o.comments:[]).slice(0,100).map(c=>({author:String(c.author||'').slice(0,120),date:String(c.date||'').slice(0,10),text:String(c.text||'').slice(0,1500)}));
 return {year,month,version:o.version,memberName:String(o.memberName||'').slice(0,120),institution:String(o.institution||'').slice(0,180),branch:String(o.branch||'').slice(0,120),fields:cleanFields,rows:records,plan,comments};
}
async function createReportShare(raw,options={}){
 if(!uid||!account)throw Error('Sign in to create a report link; Guest reports may be shared by PDF.');if(adminView)throw Error('Switch back to your own report before creating a public sharing link.');
 if(!online)throw Error('Connect to the internet first.');
 const snapshot=cleanSharedSnapshot(raw),serialized=JSON.stringify(snapshot);
 if(new TextEncoder().encode(serialized).length>100000)throw Error('Report exceeds 100 KB. Share a PDF instead.');
 const token=uuid()+uuid(),created=Date.now(),hours=[1,12,24,48,168].includes(Number(options.hours))?Number(options.hours):24;
 await setDoc(doc(db,'reportShares',token),{ownerUid:uid,createdAt:serverTimestamp(),expiresAt:Timestamp.fromMillis(created+hours*3600000),active:true,commentsEnabled:options.commentsEnabled!==false,reportId:`${snapshot.version}-${snapshot.year}-${String(snapshot.month).padStart(2,'0')}`,snapshot:serialized});
 return new URL('./shared-report.html'+(window.BSWA_USE_EMULATORS?'?emulator=1':'')+'#'+token,location.href).href;
}
// V16: Automatic, read-only updates for the report owner's own shared feedback.
// Owner can read after expiry; viewers cannot. The subscription never publishes new data.
function subscribeSharedComments(version,year,month,callback){
 if(!uid||!account)return ()=>{};
 const owner=uid,reportId=`${version}-${year}-${String(month).padStart(2,'0')}`;
 let closed=false;const childSubs=new Map(),sets=new Map();
 const publish=()=>{if(closed||uid!==owner)return;const out=[...sets.values()].flat();callback(out)};
 const outer=onSnapshot(query(collection(db,'reportShares'),where('ownerUid','==',owner)),snapshot=>{
  if(closed)return;
  const wanted=new Set(snapshot.docs.filter(d=>d.data().reportId===reportId).map(d=>d.id));
  for(const [id,unsubscribe] of [...childSubs])if(!wanted.has(id)){unsubscribe();childSubs.delete(id);sets.delete(id)}
  for(const id of wanted){if(childSubs.has(id))continue;
   childSubs.set(id,onSnapshot(collection(db,'reportShares',id,'comments'),snap=>{
     sets.set(id,snap.docs.map(d=>({id:'share-'+id+'-'+d.id,author:String(d.data().author||'').slice(0,120),date:(d.data().createdAt?.toDate?.()||new Date()).toISOString().slice(0,10),text:String(d.data().text||'').slice(0,1500)})));
     publish();
   },e=>status('Shared feedback sync: '+msg(e))));
  }
  publish();
 },e=>status('Shared links sync: '+msg(e)));
 return ()=>{closed=true;outer();for(const unsub of childSubs.values())unsub();childSubs.clear();sets.clear()};
}
async function listReportShares(version,year,month){if(!uid||!account)throw Error('Sign in required');const id=`${version}-${year}-${String(month).padStart(2,'0')}`,snap=await getDocs(query(collection(db,'reportShares'),where('ownerUid','==',uid)));return snap.docs.filter(x=>x.data().reportId===id).map(x=>({token:x.id,active:x.data().active,expires:x.data().expiresAt.toMillis(),commentsEnabled:x.data().commentsEnabled!==false}));}
async function revokeReportShare(token){if(!uid||!account)throw Error('Sign in required');await updateDoc(doc(db,'reportShares',token),{active:false});}
async function listUnitApprovals(unit,period){if(!uid||!H.canUnit(unit))throw Error('Unit access required');const snap=await getDocsFromServer(query(collection(db,'unitReportApprovals'),where('unitId','==',unit)));return snap.docs.map(x=>({id:x.id,...x.data()})).filter(x=>x.period===period);}
function watchUnitApprovals(unit,period,callback,error){if(!uid||!H.canUnit(unit))throw Error('Unit access required');const owner=uid;return onSnapshot(query(collection(db,'unitReportApprovals'),where('unitId','==',unit)),{includeMetadataChanges:true},snap=>{if(uid!==owner)return;if(snap.metadata.fromCache||snap.metadata.hasPendingWrites){callback(null);return}callback(snap.docs.map(x=>({id:x.id,...x.data()})).filter(x=>x.period===period))},error);}
async function verifyApprovalMember(accountId){
 if(!uid||account?.role!=='admin'||!online)throw Error('Online administrator required.');
 if(queues.length)throw Error('Wait for pending synchronization before verification.');
 const a=(await getDocFromServer(doc(db,'accounts',accountId))).data(),pid=String(a?.personId||'');
 if(!pid)throw Error('Link this account to a directory member first.');
 const m=(await getDocFromServer(doc(db,'memberProfiles',pid))).data();
 if(!m||m.ownerUid!==accountId)throw Error('Canonical membership link does not match.');
 const r=(await getDocFromServer(await dataDoc('unit',m.unitId,SHARED+'ROSTER'))).data();
 const rows=parse(r?.payload,[]),p=Array.isArray(rows)?rows.find(x=>x.id===pid):null;
 if(!p||r.deleted||p.archivedAt||p.active===false||p.status==='inactive'||p.category==='wellwisher')throw Error('Active linked member not found in the server directory.');
 const fullName=String(m.fields?.fullName||'').trim(),category=String(m.fields?.category||'');
 if(!fullName||fullName!==String(p.fullName||'').trim()||category!==String(p.category||'')||String(p.unitId||'main')!==m.unitId)throw Error('Directory and canonical profile differ. Resolve the membership record before verification.');
 const unitName=m.unitId==='main'?'ছাত্রবিভাগ':H.unitRegistry().find(x=>x.id===m.unitId)?.name;
 if(!unitName)throw Error('Unknown unit.');
 const identity={personId:pid,fullName,unitId:m.unitId,unitName,responsibility:String(p.responsibility||'').trim().slice(0,240),category,memberRevision:m.revision,rosterRevision:r.revision};
 if(!confirm('Verify this member identity for report approvals?\n'+[fullName,unitName,identity.responsibility||'No recorded responsibility',category].join(' · ')))return false;
 await setDoc(doc(db,'memberApprovalIdentities',pid),{identity,verifiedBy:uid,verifiedAt:serverTimestamp()});return true;
}
async function approveUnitReport(unit,period,digest,snapshot,comment){if(!uid||!H.canEditUnit(unit)||!online)throw Error('Online unit edit access required');if(queues.length)throw Error('Wait for pending synchronization before approval.');const pid=linkedId();if(!pid)throw Error('Link your account to an active directory member first.');const verified=(await getDocFromServer(doc(db,'memberApprovalIdentities',pid))).data()?.identity;if(!verified)throw Error('Ask Admin to verify your member identity in Access Manager before approval.');try{await setDoc(doc(db,'unitReportApprovals',uuid()),{unitId:unit,period,digest,snapshot,actorUid:uid,actorName:verified.fullName,memberIdentity:verified,createdAt:serverTimestamp(),comment:String(comment||'').slice(0,500),active:true});}catch(e){if(e.code==='permission-denied')throw Error('Approval denied. Check edit access, maintenance and whether Admin must reverify the member identity after a directory change.');throw e}}
async function revokeUnitApproval(id){if(!uid||!online)throw Error('Online sign-in required');await updateDoc(doc(db,'unitReportApprovals',id),{active:false,revokedAt:serverTimestamp(),revokedBy:uid});}
async function importSharedComments(version,year,month){
 if(!uid||!account)throw Error('Sign in to import comments');
 const reportId=`${version}-${year}-${String(month).padStart(2,'0')}`;
 const found=await getDocs(query(collection(db,'reportShares'),where('ownerUid','==',uid)));
 const rows=[];
 for(const entry of found.docs){if(entry.data().reportId!==reportId)continue;
  const notes=await getDocs(collection(db,'reportShares',entry.id,'comments'));
  for(const d of notes.docs){const c=d.data();rows.push({id:'share-'+entry.id+'-'+d.id,author:String(c.author||'').slice(0,120),date:(c.createdAt?.toDate?.()||new Date()).toISOString().slice(0,10),text:String(c.text||'').slice(0,1500)});}
 }
 return rows;
}
async function resolveConflict(id,choice,merge=''){
 if(!online)throw Error('Reconnect to resolve conflicts');const ref=doc(db,'conflicts',id);
 const result=await runTransaction(db,async tx=>{
  const cs=await tx.get(ref);if(!cs.exists()||cs.data().status!=='open')return {status:'already-resolved'};const c=cs.data();
  if(account?.role!=='admin'&&c.actorUid!==uid)throw Error('Not your conflict');
  const owner=c.ownerUid||uid,dr=await dataDoc(c.space,c.scope,c.key,owner),ds=await tx.get(dr);
  const revision=c.space==='profile'?(ds.data()?.detailsRev||0):(ds.data()?.revision||0);
  if(revision!==c.serverRevision){tx.update(ref,{serverRevision:revision,serverPayload:c.space==='profile'?JSON.stringify(ds.data()?.details||{}):c.space==='member'?JSON.stringify(ds.data()?.fields||{}):ds.data()?.payload||'',serverDeleted:ds.data()?.deleted===true,updatedAt:serverTimestamp()});return {status:'stale'};}
  if(choice!=='server'){
   if(isRoster(c.space,c.key)){const ms=await tx.get(doc(db,'configuration','v34Maintenance'));if(ms.exists()&&ms.data().rosterEpoch)throw Error('Roster conflicts after administrative maintenance must keep the server version. Export the draft and re-enter valid changes manually.');}
   const value=choice==='merge'?merge:c.proposedPayload;
   if(new TextEncoder().encode(value).length>330000)throw Error('Merged data too large');
   if(c.space==='profile'){tx.update(dr,{details:cleanDetails(parse(value,{})),detailsRev:revision+1,updatedAt:serverTimestamp()})}
   else if(c.space==='member'){tx.update(dr,{fields:cleanDetails(parse(value,{})),revision:revision+1,updatedBy:uid,updatedAt:serverTimestamp()})}
   else{tx.set(dr,{key:c.key,payload:c.proposedDeleted&&choice==='mine'?'':value,deleted:choice==='mine'&&c.proposedDeleted===true,revision:revision+1,updatedBy:uid,updatedAt:serverTimestamp()});
    if(c.space==='unit'&&c.key.endsWith('::PROGRAMS'))tx.set(doc(db,'publicCalendar',c.scope),{programs:publicSummaries(c.scope,value,c.proposedDeleted&&choice==='mine'),updatedBy:uid,updatedAt:serverTimestamp()});
   }
  }
  tx.update(ref,{status:'resolved',resolution:choice,resolvedBy:uid,resolvedAt:serverTimestamp(),updatedAt:serverTimestamp()});
  return {status:'resolved'};
 });
 if(result.status==='stale')status('Server changed again. Reopen the conflict and compare.');else status('Conflict resolution saved.');return result;
}
function paint(){const b=$('bswaSyncButton');if(!b)return;const n=queues.filter(x=>['pending','sending'].includes(x.state)).length;
 const important=conflicts.filter(c=>!isPreferenceKey(c.key)),prefs=conflicts.filter(c=>isPreferenceKey(c.key));
 b.textContent=uid?`☁ Sync${n?' · '+n+' queued':''}${important.length?' · '+important.length+' data conflicts':''}`:'◌ Guest · Local';
 b.hidden=account?.role!=='admin';
 b.dataset.state=important.length?'warning':n?'pending':online?'ready':'offline';
 $('bswaSyncState').textContent=uid?`${account?.email||uid} · ${online?'Online':'Offline'} · ${n} pending · ${important.length} data conflicts · ${prefs.length} old setting conflicts · ${issues.length} issues`:'Guest mode — private data stays in this browser.';
 $('bswaSyncQueue').innerHTML=queues.map(x=>`<article class="sync-row"><b>${esc(x.space)}</b> · ${esc(x.scope)} <small>${esc(x.state)} · ${esc(x.key)}</small><small>${esc(x.error||'')}</small></article>`).join('')||'No queued changes.';
 $('bswaSyncConflicts').innerHTML=important.map(c=>`<article class="sync-row" data-conflict="${esc(c.id)}"><b>${esc(c.space)} / ${esc(c.scope)}</b> <small>${esc(c.key)}</small><div class="sync-compare"><label>My offline edit<textarea readonly rows="4">${esc(c.proposedPayload||'')}</textarea></label><label>Server version<textarea readonly rows="4">${esc(c.serverPayload||'')}</textarea></label></div><label>Manual merge<textarea data-merge rows="4">${esc(c.proposedPayload||'')}</textarea></label><div class="sync-actions"><button data-resolution="server">Keep server</button><button data-resolution="mine">Use my edit</button><button data-resolution="merge">Save merged version</button><button data-resolution="download">Download copies</button></div></article>`).join('')||'No important data conflicts.';
 $('bswaSyncOldPreferences').innerHTML=prefs.map(c=>`<article class="sync-row" data-conflict="${esc(c.id)}"><b>${esc(c.key)}</b> <small>Previous preference or committee-import summary marker</small><div class="sync-actions"><button data-resolution="server">Keep server</button><button data-resolution="download">Download copies</button></div></article>`).join('')||'No old preference conflicts.';
 $('bswaSyncIssues').innerHTML=issues.map(c=>`<article class="sync-row" data-issue="${esc(c.id)}"><b>${esc(c.key)}</b><p>${esc(c.message)}</p><button data-done>Mark resolved</button></article>`).join('')||'No reported issues.';
}
function initUI(){const host=document.createElement('div');host.innerHTML=`<style>
#bswaSyncButton{position:fixed;right:14px;bottom:15px;z-index:2500;border:1px solid #0c8293;border-radius:24px;padding:11px 16px;background:#084c66;color:#fff;font:700 12px system-ui;box-shadow:0 8px 26px #0003;cursor:pointer}#bswaSyncButton[data-state="warning"]{background:#8b420c}#bswaSyncButton[data-state="pending"]{background:#59527b}#bswaSyncDialog{max-width:980px;width:calc(100vw - 24px);max-height:90vh;overflow:auto;border:1px solid #6894a7;border-radius:14px;background:var(--surface,#fff);color:var(--ink,#132e40);padding:22px;z-index:3000}#bswaSyncDialog::backdrop{background:#001a28b8}.sync-row{padding:13px;border:1px solid #7295a36b;border-radius:12px;margin:9px 0;overflow-wrap:anywhere}.sync-row small{display:block;opacity:.72}.sync-compare{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sync-compare label,.sync-row label{font-size:12px;font-weight:700}.sync-row textarea{width:100%;box-sizing:border-box;margin:5px 0;padding:8px;border:1px solid #8ab3bd;border-radius:6px;background:var(--surface,#fff);color:var(--ink,#132e40);font:12px monospace}.sync-actions{display:flex;gap:8px;flex-wrap:wrap}#bswaSyncDialog button{cursor:pointer;padding:9px 11px;border:1px solid #6ba0ac;border-radius:7px;background:var(--surface,#fff);color:inherit}@media(max-width:700px){.sync-compare{grid-template-columns:1fr}}
</style><button id="bswaSyncButton" type="button">Guest · Local</button><dialog id="bswaSyncDialog"><div style="display:flex;justify-content:space-between;align-items:center;gap:14px"><h2>Sync Center / সিঙ্ক কেন্দ্র</h2><button id="bswaSyncClose" type="button">Close</button></div><p id="bswaSyncState"></p><p id="bswaSyncStatus" role="status"></p><button id="bswaSyncRetry" type="button">Retry</button> <button id="bswaImportGuest" type="button">Import Guest data</button><h3>Offline queue</h3><div id="bswaSyncQueue"></div><h3>Sync issues</h3><div id="bswaSyncIssues"></div><h3>Important data conflicts — User + Admin</h3><div id="bswaSyncConflicts"></div><details><summary>Old settings / import-summary conflicts (low impact)</summary><p><button id="bswaResolvePreferences" type="button">Keep server for all old preference conflicts</button><small>Does not edit the actual Membership Directory, Committee, or Finance records.</small></p><div id="bswaSyncOldPreferences"></div></details><small>Keep your backups. Client-side conflict resolution is verified by Firestore transactions and Security Rules.</small></dialog>`;
 document.body.append(...host.childNodes);
 // Non-admin users use Settings instead of a floating Sync Center button.
 const settingsSync=document.createElement('button');settingsSync.id='bswaV19SettingsSync';settingsSync.type='button';settingsSync.className='mini-btn';settingsSync.textContent='☁ Sync status / সিঙ্ক অবস্থা';settingsSync.style.cssText='display:block;width:100%;margin-top:10px;padding:10px';
 const settingsHost=document.querySelector('#hubV5SettingsDialog .hub-v5-dialog-body');settingsHost?.appendChild(settingsSync);
 settingsSync.onclick=()=>{document.getElementById('hubV5SettingsDialog')?.close();$('bswaSyncDialog').showModal()};
 const refreshSettingsEntry=()=>{settingsSync.hidden=account?.role==='admin'};window.addEventListener('bswa-hub-auth-changed',refreshSettingsEntry);refreshSettingsEntry();
 $('bswaSyncButton').onclick=()=>$('bswaSyncDialog').showModal();$('bswaSyncClose').onclick=()=>$('bswaSyncDialog').close();
 $('bswaImportGuest').onclick=()=>uid?offerGuestImport():H.openAuth('register');
 $('bswaResolvePreferences').onclick=async()=>{const safe=conflicts.filter(c=>isPreferenceKey(c.key));if(!safe.length)return status('No old preference conflicts.');if(!confirm('Keep server for '+safe.length+' old preference and import-summary conflicts? The actual member and committee records will not be changed.'))return;for(const c of safe){try{await resolveConflict(c.id,'server')}catch(e){status('Could not resolve '+c.key+': '+msg(e));return}}status('Preference conflicts processed.');};
 $('bswaSyncRetry').onclick=()=>{for(const q of queues)if(q.state==='blocked'&&granted(q.space,q.scope,q.owner))q.state='pending';saveQueue();flush()};
 $('bswaSyncDialog').addEventListener('click',async e=>{let row=e.target.closest('[data-conflict]');const action=e.target.closest('[data-resolution]');if(row&&action){const id=row.dataset.conflict,v=action.dataset.resolution;
  if(v==='download'){const conflict=conflicts.find(c=>c.id===id);const blob=new Blob([JSON.stringify(conflict,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='BSWA-conflict-'+id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),800);return}
  if(!confirm('Resolve this conflict with: '+v+'?'))return;action.disabled=true;try{await resolveConflict(id,v,row.querySelector('[data-merge]').value)}catch(ex){status(msg(ex))}finally{action.disabled=false}return;
 }
 row=e.target.closest('[data-issue]');if(row&&e.target.closest('[data-done]')){try{await updateDoc(doc(db,'syncIssues',row.dataset.issue),{status:'resolved',resolvedBy:uid,resolvedAt:serverTimestamp()})}catch(ex){status(msg(ex))}}
 });paint();
}
window.addEventListener('online',()=>{online=true;status('Back online; checking queue.');flush()});window.addEventListener('offline',()=>{online=false;status('Offline: editing queue retained on this device.')});
window.addEventListener('bswa-hub-auth-changed',paint);
window.addEventListener('focus',flush);document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});setInterval(()=>{if(queues.some(q=>q.state==='pending'))flush()},45000);
window.addEventListener('bswa-identity-changed',()=>{if(uid&&account&&H.allowedUnits().join('|')!==activeUnitScopes){watchUnits();watchMembers()}});
initUI();
if(!C||!C.apiKey||C.apiKey==='PASTE_API_KEY'||C.projectId==='YOUR_PROJECT_ID'){
 status('Firebase is not configured. Guest mode works locally. Edit firebase-config.js and use Firebase Hosting.');
}else try{
 app=initializeApp(C);auth=getAuth(app);await setPersistence(auth,browserLocalPersistence);
 db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
 if(window.BSWA_USE_EMULATORS){const {connectAuthEmulator}=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js');const {connectFirestoreEmulator}=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js');connectAuthEmulator(auth,'http://127.0.0.1:9099');connectFirestoreEmulator(db,'127.0.0.1',8080)}
 connected=true;
 if('serviceWorker' in navigator&&!window.BSWA_USE_EMULATORS)navigator.serviceWorker.register('./sw.js').catch(console.warn);
 publicSub=onSnapshot(collection(db,'publicCalendar'),s=>{const rows=s.docs.flatMap(d=>Array.isArray(d.data().programs)?d.data().programs:[]);put('BSWA_V11_PUBLIC_PROGRAMS',JSON.stringify(rows));window.dispatchEvent(new Event('bswa-unit-programs-changed'))},e=>status('Public events: '+msg(e)));
 for(const key of ['BSWA_UNIT_V2::org-units','BSWA_UNIT_V2::committee-role-catalog','BSWA_UNIT_V2::v23-page-layout','BSWA_UNIT_V2::nav-layout','BSWA_UNIT_V2::list-positions',PUBLIC]){const ref=await dataDoc('site','default',key);configSubs.push(onSnapshot(ref,s=>{if(!s.exists()||pending('site','default',key))return;const data=s.data();if(data?.key!==key)return;put(key,data.payload);revisions[itemKey('site','default',key,'')]=data.revision||0;saveRev();if(key===PUBLIC)window.dispatchEvent(new CustomEvent('bswa-remote-site-content',{detail:data.payload}));if(key==='BSWA_UNIT_V2::list-positions')window.dispatchEvent(new CustomEvent('bswa-cloud-data-changed',{detail:{module:'unit',key}}));if(key.includes('org-units'))window.dispatchEvent(new Event('bswa-identity-changed'))},()=>{}))}
 onSnapshot(doc(db,'configuration','guest'),s=>{if(s.exists())H._setGuestAccess(s.data().access)},()=>{});
 let holidayOverrides={};
 onSnapshot(doc(db,'configuration','calendarHolidayOverrides'),snap=>{holidayOverrides=snap.exists()&&snap.data().overrides||{};window.dispatchEvent(new Event('bswa-unit-programs-changed'));window.dispatchEvent(new CustomEvent('bswa-cloud-data-changed',{detail:{module:'unit',key:'calendarHolidayOverrides'}}))},e=>status('Holiday settings: '+msg(e)));
 async function saveHolidayOverride(key,data){if(account?.role!=='admin'||!uid||!navigator.onLine)throw Error('Online Admin sign-in required');if(!/^(bd-language|bd-independence|bd-newyear|bd-may|bd-july|bd-revolution|bd-victory|qa-national|qa-sports)\|(all|20[0-9]{2}|2100)$/.test(key))throw Error('Invalid holiday key');const ref=doc(db,'configuration','calendarHolidayOverrides');await runTransaction(db,async tx=>{const snap=await tx.get(ref),before=snap.exists()?snap.data().overrides||{}:{};const value={...(data.deleted?{}:before[key]||{}),...data};const overrides={...before,[key]:value};tx.set(ref,{overrides,updatedBy:uid,updatedAt:serverTimestamp()})});}
 window.BSWACloud={ready:true,maintenance:()=>({...v34Maintenance}),maintenanceReady:()=>v34MaintenanceReady,hasAnyPending:()=>queues.length>0,reauthenticate:async password=>{if(!auth.currentUser||account?.role!=='admin')throw Error('Admin sign-in required');await reauthenticateWithCredential(auth.currentUser,EmailAuthProvider.credential(auth.currentUser.email,password));},holidayOverrides:()=>holidayOverrides,saveHolidayOverride,loadActivityHistory:async()=>{if(account?.role!=='admin')throw Error('Admin only');const snaps=await getDocs(collection(db,'activityHistory'));return snaps.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0)).slice(0,500)},recordPersonal,recordUnit,recordOther,queue,flush,personalSyncStatus,markNotificationRead:async id=>{if(!uid)throw Error('Sign in');await updateDoc(doc(db,'notifications',uid,'items',id),{read:true})},
  getDatabase:()=>db,getUser:()=>uid,getAccount:()=>account,getAuth:()=>auth,getPendingCount:()=>queues.filter(x=>x.state!=='blocked').length,
  register:(email,p)=>authenticate(email,p,true),login:(email,p)=>authenticate(email,p,false),logout,changeUsername,
  changePassword:async(old,next)=>{if(!auth.currentUser)throw Error('Sign in');await reauthenticateWithCredential(auth.currentUser,EmailAuthProvider.credential(auth.currentUser.email,old));await updatePassword(auth.currentUser,next);return true},
  resetPassword:email=>sendPasswordResetEmail(auth,email),updateProfile,manageAccount,createReportShare,listReportShares,revokeReportShare,listUnitApprovals,watchUnitApprovals,approveUnitReport,verifyApprovalMember,revokeUnitApproval,importSharedComments,subscribeSharedComments,
  updateGuestAccess:manageGuest,migrateLegacyLinks,viewPersonal:owner=>{adminView=owner||'';watch()},open:()=>$('bswaSyncDialog').showModal()};
 onAuthStateChanged(auth,user=>{v34MaintUnsub?.();v34Maintenance={};v34MaintenanceReady=false;v34RosterReady.clear();if(!user)return;v34MaintUnsub=onSnapshot(doc(db,'configuration','v34Maintenance'),{includeMetadataChanges:true},snap=>{if(auth.currentUser?.uid!==user.uid||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;const next=snap.exists()?snap.data():{},changed=v34MaintenanceReady&&String(next.rosterEpoch||'')!==String(v34Maintenance.rosterEpoch||'');v34Maintenance=next;v34MaintenanceReady=true;if(changed){for(const q of queues)if(isRoster(q.space,q.key)&&String(q.rosterEpoch||'')!==String(next.rosterEpoch||'')){q.state='blocked';q.error='Administrative roster reset: export draft and discard this stale change.';}saveQueue();if(uid&&account)watchUnits();}window.dispatchEvent(new Event('bswa-maintenance-changed'));},e=>status('Maintenance settings: '+msg(e)));});
 installFinance({db,H,getAccount:()=>account,getUser:()=>uid,dataDoc,getPendingCount:()=>queues.length,status});
 onAuthStateChanged(auth,async user=>{
  if(!user){if(uid){stop();for(const u of unitSubs.splice(0))try{u()}catch{};uid='';account=null;clearPrivateCache();H._setIdentity(null)}paint();return;}
  if(uid===user.uid&&account)return;
  uid=user.uid;queues=loadQueue();revisions=parse(L.getItem(revKey()),{});
  try{const snap=await getDoc(doc(db,'accounts',uid));if(snap.exists()){account=snap.data();H._setIdentity(account);watch();flush()}else status('New account initialization pending. Please reload in a moment.');}catch(e){status('Session restore failed: '+msg(e))}
 });
 status('Firebase Spark connected. Guest data is local; registered data syncs to Firestore.');
}catch(e){status('Firebase startup error: '+msg(e));console.error(e)}
