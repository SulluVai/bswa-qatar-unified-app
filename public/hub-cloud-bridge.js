/* BSWA V12 Spark bridge: one Firebase Auth identity, Firestore data, Guest local only. */
(()=>{'use strict';
const local=window.localStorage;
const SHARED='BSWA_UNIT_V2::user-bswa-organization-v10::';
const GUEST='BSWA_UNIT_V2::guest-v11::';
const REGISTRY='BSWA_UNIT_V2::org-units';
const MODES=['none','view','edit'];
const get=(key,def)=>{try{const x=JSON.parse(local.getItem(key)||'null');return x===null?def:x}catch{return def}};
const rawGet=key=>local.getItem(key);
const arr=key=>{const a=get(key,[]);return Array.isArray(a)?a:[]};
const clone=x=>JSON.parse(JSON.stringify(x));
const normalize=a=>({monthly:MODES.includes(a?.monthly)?a.monthly:'edit',unit:MODES.includes(a?.unit)?a.unit:'none',units:Array.isArray(a?.units)?a.units:[],
  ...(a?.unitPermissions&&typeof a.unitPermissions==='object'&&!Array.isArray(a.unitPermissions)?{unitPermissions:Object.fromEntries(Object.entries(a.unitPermissions).filter(([id,mode])=>/^[a-z0-9-]{2,60}$/.test(id)&&MODES.includes(mode)).slice(0,100))}:{})});
let identity=null, users=[], guestAccess={monthly:'edit',unit:'edit',units:['*']}, viewAs=null;
const call=(method,...args)=>{if(!window.BSWACloud||!window.BSWACloud.ready)throw Error('Firebase is not configured or is loading. Check internet connection and firebase-config.js.');return window.BSWACloud[method](...args)};
const canAdmin=()=>identity?.role==='admin';
function current(){if(!identity)return null;const a=clone(identity);a.monthlyId=viewAs||identity.uid;a.unitId=identity.uid;a.id=identity.uid;a.access=canAdmin()?{monthly:'edit',unit:'edit',units:['*']}:normalize(a.access);if(viewAs&&canAdmin())a.viewingAs=users.find(x=>x.uid===viewAs)?.username||viewAs;return a}
function infoChange(){window.dispatchEvent(new CustomEvent('bswa-hub-auth-changed',{detail:current()}));window.dispatchEvent(new Event('bswa-identity-changed'))}
function setIdentity(p){identity=p?clone(p):null;viewAs=null;infoChange()}
function setUsers(list){users=(list||[]).map(clone);window.dispatchEvent(new Event('bswa-cloud-users'));window.dispatchEvent(new Event('bswa-identity-changed'))}
function accessFor(){return canAdmin()?{monthly:'edit',unit:'edit',units:['*']}:identity?normalize(identity.access):guestAccess}
function canOpen(module){return module==='unit'?allowedUnits().length>0:module==='monthly'?accessFor().monthly!=='none':true}
function canEdit(module){if(canAdmin())return true;if(identity?.role==='viewer')return false;return module==='unit'?['main',...unitRegistry().map(x=>x.id)].some(canEditUnit):accessFor()[module]==='edit'}
function unitRegistry(){const data=arr(REGISTRY);return (data.length?data:[{id:'wakra-a',name:'ওয়াকরা এ উপশাখা'},{id:'wakra-b',name:'ওয়াকরা বি উপশাখা'},{id:'doha',name:'দোহা উপশাখা'},{id:'helal',name:'হেলাল উপশাখা'},{id:'murra',name:'মুররা উপশাখা'},{id:'rayyan-online',name:'রাইয়ান অনলাইন উপশাখা'},{id:'madina-khalifa',name:'মদিনা খলিফা দা. ইউনিট'}]).map(x=>({id:String(x.id),name:String(x.name),active:x.active!==false}))}
// V24: unitPermissions takes precedence; legacy unit+units remains readable.
function v24UnitMode(id){
 if(canAdmin())return 'edit';
 const a=accessFor(),unit=String(id);
 if(a.unitPermissions)return a.unitPermissions[unit]||'none';
 return (a.units.includes('*')||a.units.includes(unit))?a.unit:'none';
}
function allowedUnits(){return ['main',...unitRegistry().map(x=>x.id)].filter(x=>v24UnitMode(x)!=='none')}
function canUnit(id){return v24UnitMode(id)!=='none'}
function canEditUnit(id){return identity?.role!=='viewer'&&v24UnitMode(id)==='edit'}
function listAccounts(){if(!canAdmin())return [];return [{id:'guest',username:'Guest / অতিথি',role:'guest',access:guestAccess,personId:''},...users.map(a=>({id:a.uid,username:a.username,email:a.email||'',details:a.details||{},role:a.role||'editor',access:normalize(a.access),personId:a.personId||''}))]}
function allowedRecord(kind,row){const id=kind==='ROSTER'?String(row?.unitId||row?.branch||'main'):String(row?.unitId||'main');return canUnit(id)}
const dataKind=k=>{if(!k.startsWith(SHARED))return '';const suffix=k.slice(SHARED.length);if(['ROSTER','PROGRAMS','FINANCE','COMMITTEE'].includes(suffix))return suffix;if(/^UNIT::([a-z0-9-]+)::\d{4}-\d{2}$/.test(suffix))return suffix.split('::')[1];if(/^\d{4}-\d{2}$/.test(suffix))return 'main';if(suffix==='RECEIPT_COUNTERS')return 'RECEIPT_COUNTERS';return ''};
function mapKey(k){return !identity&&k.startsWith(SHARED)?GUEST+k.slice(SHARED.length):k}
function isLocalPreferenceKey(k){return k==='BSWA_UNIT_V2::language'||(k===SHARED+'META'||k===SHARED+'COMMITTEE_ROSTER_V8')||/^BSWA_V15_PREF::/.test(k)}
function storeUnit(k,value){const key=mapKey(k), kind=dataKind(k);
 if(identity&&['FINANCE','RECEIPT_COUNTERS'].includes(kind))throw Error('Legacy finance is read-only in V33; use the new finance system.');
 if(!canEdit('unit')&&(kind||k.startsWith('BSWA_UNIT_V2::org-')))throw Error('Unit Management is read-only.');
 if(!kind){if([REGISTRY,'BSWA_UNIT_V2::committee-role-catalog','BSWA_UNIT_V2::v23-page-layout','BSWA_UNIT_V2::nav-layout','BSWA_UNIT_V2::list-positions'].includes(k)&&!canAdmin()&&identity)throw Error('Admin only');local.setItem(key,value);if(identity&&!isLocalPreferenceKey(key))window.BSWACloud?.recordOther?.(key,value);return;}
 if(['main',...unitRegistry().map(x=>x.id)].includes(kind)&&!canEditUnit(kind))throw Error('Edit access denied for this unit.');
 const old=kind==='RECEIPT_COUNTERS'?get(key,{}):arr(key);let next;
 if(kind==='RECEIPT_COUNTERS'){
   const incoming=JSON.parse(value);
   if(!incoming||typeof incoming!=='object'||Array.isArray(incoming))throw Error('Invalid receipt counter object');
   for(const [code,count] of Object.entries(incoming)){
    if(!/^\d{4}\|[a-z0-9-]{2,40}$/.test(code)||!Number.isSafeInteger(count)||count<0)throw Error('Invalid receipt counter value');
    if(!canEditUnit(code.split('|')[1]))throw Error('Receipt counter cannot be edited for this unit');
   }
   // Unit editors only receive their permitted units; keep other unit counters untouched.
   next={...(old&&typeof old==='object'&&!Array.isArray(old)?old:{}),...incoming};
   // Opening or printing an unchanged receipt must never queue a Firebase write.
   if(Object.keys(next).length===Object.keys(old).length&&Object.entries(next).every(([k,v])=>v===old[k]))return;
  }
 else if(['main',...unitRegistry().map(x=>x.id)].includes(kind)){next=JSON.parse(value)}
 else {
  next=JSON.parse(value);if(!Array.isArray(next))throw Error('Invalid Unit data');
  if(next.some(x=>!allowedRecord(kind,x)))throw Error('Cannot edit another unit');
  const priorByUnit=new Map(),nextByUnit=new Map();
  for(const x of old){const scope=String(x.unitId||'main');if(!priorByUnit.has(scope))priorByUnit.set(scope,[]);priorByUnit.get(scope).push(x)}
  for(const x of next){const scope=String(x.unitId||'main');if(!nextByUnit.has(scope))nextByUnit.set(scope,[]);nextByUnit.get(scope).push(x)}
  for(const scope of new Set([...priorByUnit.keys(),...nextByUnit.keys()])){
    if(JSON.stringify(priorByUnit.get(scope)||[])!==JSON.stringify(nextByUnit.get(scope)||[])&&!canEditUnit(scope))throw Error('View-only: cannot change records in '+scope);
  }
  if(identity){const hidden=old.filter(x=>!allowedRecord(kind,x));next=[...hidden,...next];}
 }
 if(identity)window.BSWACloud?.recordUnit?.(key,old,next,kind);
 local.setItem(key,JSON.stringify(next));
 if(k.endsWith('::PROGRAMS')||k==='BSWA_UNIT_V2::org-units')window.dispatchEvent(new Event('bswa-unit-programs-changed'));
}
function storageFor(module){const accountKey=module==='unit'?'BSWA_UNIT_V2::accounts':'bswa-local-accounts-v1';
 return Object.freeze({
  getItem(k){k=String(k);if(k===accountKey)return identity?JSON.stringify([{id:module==='unit'?identity.uid:(viewAs||identity.uid),username:identity.username,role:identity.role,personId:identity.personId||'',permissions:canAdmin()?['dashboard','report','plan','programs','finance','committee','people','settings','admin']:undefined,details:identity.details||{},salt:'0'.repeat(32),hash:'managed-by-firebase',rounds:160000}]):'[]';
   const key=module==='unit'?mapKey(k):k,v=rawGet(key);if(module!=='unit'||v===null)return v;
   const kind=dataKind(k);if(!kind)return v;
   if(kind==='RECEIPT_COUNTERS')return JSON.stringify(Object.fromEntries(Object.entries(get(key,{})).filter(([id])=>canUnit(id.split('|')[1]))));
   if(['main',...unitRegistry().map(x=>x.id)].includes(kind))return canUnit(kind)?v:null;
   return JSON.stringify(arr(key).filter(x=>allowedRecord(kind,x)));
  },
  setItem(k,v){k=String(k);v=String(v);if(k===accountKey)return;
   if(module==='unit')storeUnit(k,v);
   else{if(!canEdit('monthly')&&/^(bswa-local-account-data-v1:|bswa-local-guest-data-v1|bswa-global-presentation-layout-v13)/.test(k))throw Error('Personal Report is read-only');local.setItem(k,v);if(identity)window.BSWACloud?.recordPersonal?.(k,v);}
  },
  removeItem(k){k=String(k);if(k===accountKey)return;if(module==='unit'&&dataKind(k))throw Error('Delete records using the app UI');local.removeItem(mapKey(k));if(identity&&!isLocalPreferenceKey(mapKey(k)))window.BSWACloud?.recordOther?.(mapKey(k),'',true)},
  key:i=>local.key(i),get length(){return local.length},clear(){throw Error('Clearing all app data is disabled.');}
 });
}
const noticesKey=()=>`BSWA_V11_NOTICES::${identity?.uid||'guest'}`;
function notices(){return arr(noticesKey())}
function addNotice(title,detail,source='hub',id=''){const rows=notices(),item={id:id||'notice-'+Date.now()+'-'+Math.random().toString(36).slice(2),title:String(title).slice(0,140),detail:String(detail).slice(0,280),source,date:new Date().toISOString(),read:false};if(!rows.some(x=>x.id===item.id)){rows.unshift(item);local.setItem(noticesKey(),JSON.stringify(rows.slice(0,160)));window.dispatchEvent(new Event('bswa-global-notices-changed'))}return item}
function markNoticeRead(id){const rows=notices(),item=rows.find(x=>x.id===id);if(!item||item.read)return;if(item.source==='cloud'){window.BSWACloud?.markNotificationRead?.(id.slice(7)).catch(e=>alert('Unable to sync read status: '+e.message));return}item.read=true;local.setItem(noticesKey(),JSON.stringify(rows));window.dispatchEvent(new Event('bswa-global-notices-changed'))}
function markNoticesRead(){for(const item of notices())markNoticeRead(item.id)}
function syncCloudNotices(items){const rows=notices().filter(n=>n.source!=='cloud');for(const n of items)rows.push({id:'notice-'+n.id,title:String(n.title||'Notice'),detail:String(n.message||''),source:'cloud',date:n.createdAt?.toDate?.().toISOString()||'',read:!!n.read});rows.sort((a,b)=>String(b.date).localeCompare(String(a.date)));local.setItem(noticesKey(),JSON.stringify(rows.slice(0,160)));window.dispatchEvent(new Event('bswa-global-notices-changed'))}
function allUnitPrograms(){const keys=new Set([mapKey(SHARED+'PROGRAMS')]);
 const publicShared=get('BSWA_V11_PUBLIC_PROGRAMS',[]),byId=new Map();
 for(const p of [...publicShared.filter(p=>p?.audience==='all'),...arr([...keys][0]).filter(p=>canUnit(String(p.unitId||'main')))]){if(!p||!/\d{4}-\d{2}-\d{2}/.test(p.date||''))continue;if(p.audience!=='all'&&!canUnit(String(p.unitId||'main')))continue;const id=String(p.id||p.title+'|'+p.date);byId.set(id,{id,date:p.date,unitId:p.unitId||'main',title:String(p.title||p.category||'').slice(0,150),category:p.category||'',status:p.status||'planned',startTime:p.startTime||'',endTime:p.endTime||'',place:p.place||'',entryType:p.entryType==='special'?'holiday':p.entryType==='deadline'?'announcement':['program','announcement','holiday','reminder'].includes(p.entryType)?p.entryType:'program',holidayCategory:['qatar','bangladesh','islamic','other'].includes(p.holidayCategory)?p.holidayCategory:'other',holidayKey:String(p.holidayKey||'').slice(0,80),holidayOccurrence:String(p.holidayOccurrence||'').slice(0,10),tentative:!!p.tentative,titleEn:String(p.titleEn||'').slice(0,160),endDate:p.endDate||'',allDay:!!p.allDay,calendarUrl:/^https?:\/\//i.test(p.calendarUrl||'')?p.calendarUrl:'',countdown:!!p.countdown,audience:p.audience||'unit'})}return [...byId.values()]}
function listDirectory(){if(!canAdmin())return [];return arr(SHARED+'ROSTER').filter(x=>x?.id).map(x=>({...x,fullName:x.fullName||x.englishName||'',unitId:x.unitId||'main',category:x.category||'',bloodGroup:x.bloodGroup||''}))}
async function remoteAccess(id,patch){if(id==='guest'){const v=await call('updateGuestAccess',normalize(patch));guestAccess=v;infoChange();return v}await call('manageAccount',id,{access:normalize(patch)});return true}
async function remoteRole(id,role){return call('manageAccount',id,{role})}
async function assignMember(id,personId){return call('manageAccount',id,{personId})}
async function createLinkedMember(id,unit){return call('createLinkedMember',id,unit)}
function updateProfile(details){return call('updateProfile',details)}
function setAdminView(uid){if(!canAdmin())throw Error('Admin only');viewAs=uid||null;if(uid)window.BSWACloud?.viewPersonal?.(uid);infoChange();return current()}
function showAuth(mode){const d=document.getElementById('portalAuthDialog');if(d&&!d.open)document.getElementById('portalLoginBtn')?.click();document.getElementById(mode==='register'?'portalSignupTab':'portalLoginTab')?.click()}

function calendarText(p){const safe=String(p.title||p.category||'Calendar entry');return [safe,p.unitName||'',p.date+(p.endDate&&p.endDate!==p.date?' – '+p.endDate:''),p.allDay||!p.startTime?'All day / time not set':[p.startTime,p.endTime].filter(Boolean).join(' – ')+' (Qatar time)',p.place||'',/^https?:\/\//i.test(p.calendarUrl||'')?p.calendarUrl:''].filter(Boolean).join('\n')}
async function shareCalendar(p){const text=calendarText(p);try{if(navigator.share){await navigator.share({title:String(p.title||'BSWA Calendar'),text});return}if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);alert('Calendar details copied. Paste into WhatsApp or another app.');return}}catch(e){if(e?.name==='AbortError')return}prompt('Copy calendar details',text)}
function calendarICS(p){const isDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x||'')&&Number.isFinite(Date.parse(x+'T00:00:00Z')),isTime=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x||'');if(!isDate(p.date))throw Error('Invalid calendar date');const end=isDate(p.endDate)&&p.endDate>=p.date?p.endDate:p.date;const clean=x=>String(x??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/\r/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');const day=d=>d.replace(/-/g,'');const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BSWA Qatar//Calendar V33//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+clean(String(p.unitId||'main')+'-'+String(p.id||p.date)+'@bswa-a739f.web.app'),'DTSTAMP:'+stamp(new Date())];if(p.allDay||!isTime(p.startTime)){const next=new Date(Date.parse(end+'T00:00:00Z')+86400000).toISOString().slice(0,10);lines.push('DTSTART;VALUE=DATE:'+day(p.date),'DTEND;VALUE=DATE:'+day(next))}else{const start=new Date(p.date+'T'+p.startTime+':00+03:00');lines.push('DTSTART:'+stamp(start));if(isTime(p.endTime)){const finish=new Date(end+'T'+p.endTime+':00+03:00');if(finish>start)lines.push('DTEND:'+stamp(finish))}}lines.push('SUMMARY:'+clean(p.title||p.category||'BSWA Calendar'),'LOCATION:'+clean(p.place||''),'DESCRIPTION:'+clean(calendarText(p)));if(p.status==='cancelled')lines.push('STATUS:CANCELLED');lines.push('END:VEVENT','END:VCALENDAR');const enc=new TextEncoder();return lines.map(line=>{let out='',part='',size=0;for(const ch of line){const bytes=enc.encode(ch).length;if(size+bytes>75){out+=part+'\r\n';part=' ';size=1}part+=ch;size+=bytes}return out+part}).join('\r\n')+'\r\n'}
function downloadCalendar(p){try{const url=URL.createObjectURL(new Blob([calendarICS(p)],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='BSWA-calendar-'+p.date+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}catch(e){alert(e.message)}}

const api={
 register:(username,password,confirm)=>{if(password!==confirm)return Promise.reject(Error('Passwords do not match'));return call('register',username,password)},
 login:(username,password)=>call('login',username,password),
 logout:()=>call('logout'),changePassword:(old,n,confirm)=>{if(n!==confirm)return Promise.reject(Error('Passwords do not match'));return call('changePassword',old,n)},
 current,accessFor,canOpen,canEdit,canUnit,canEditUnit,allowedUnits,storageFor,unitRegistry,allUnitPrograms,shareCalendar,calendarICS,downloadCalendar,
 updateProfile,changeUsername:(name)=>call('changeUsername',name),changeRole:remoteRole,updateAccess:remoteAccess,listAccounts,listDirectory,assignMember,createLinkedMember,
 setAdminView,getAdminView:()=>viewAs,notices,addNotice,markNoticesRead,markNoticeRead,syncCloudNotices,
 openAuth:showAuth,ensureAdmin:async()=>{},childError:(mod,error)=>console.warn('BSWA',mod,error),
 _setIdentity:setIdentity,_setUsers:setUsers,_setGuestAccess:a=>{guestAccess=normalize(a);infoChange()},_notify:infoChange,
 _sharedPrefix:SHARED,_guestPrefix:GUEST,_get:(k,d)=>get(k,d)
};
Object.defineProperty(window,'BSWAHub',{value:api});Object.defineProperty(window,'BSWAShared',{value:api});
})();
