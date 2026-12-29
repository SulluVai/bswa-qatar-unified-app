/* BSWA V13 Spark: Admin-operated operational Firestore backup and safe merge restore.
   Not a Firebase Auth export. No Cloud Functions or billing required. */
import {collection,doc,getDocsFromServer,getDoc,getDocFromServer,query,limit,startAfter,orderBy,documentId,runTransaction,setDoc,updateDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {V37_ADMIN_EXPORT_COLLECTIONS,v37ExportOnly,privateLibraryBrowserKey,currentReceiptExportPath,v37ExtendedBackupEnabled} from './v37-backup-core.mjs';
import {restorePreflight} from './v37-restore-preflight.mjs';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const stamp=()=>new Date().toISOString().slice(0,10);
const PROJECT=window.BSWA_FIREBASE_CONFIG?.projectId||'';
const safe=path=>/^(accounts\/[^/]+|configuration\/[^/]+|personalData\/[^/]+\/items\/[^/]+|unitData\/[^/]+\/items\/[^/]+|siteData\/default\/items\/[^/]+|publicCalendar\/[^/]+|memberProfiles\/[^/]+|notifications\/[^/]+\/items\/[^/]+|conflicts\/[^/]+|syncIssues\/[^/]+|usernameClaims\/[^/]+|activityHistory\/[^/]+)$/.test(path);
const financeExportOnly=path=>/^financeV33(?:Transactions\/[^/]+|Counters\/[^/]+|NotificationReads\/[^/]+\/items\/[^/]+)$/.test(path);
const maintenanceExportOnly=path=>/^v34(?:MaintenanceLog|FinanceRecoveryLog)\/[^/]+$/.test(path)||path==='configuration/v34Maintenance';
const v35ExportOnly=path=>/^(memberApprovalIdentities\/[^/]+|unitReportApprovals\/[^/]+|reportShares\/[^/]+(?:\/comments\/[^/]+)?)$/.test(path);
const validBackupPath=path=>safe(path)||financeExportOnly(path)||maintenanceExportOnly(path)||v35ExportOnly(path)||v37ExportOnly(path);
const H=window.BSWAHub;
function cloud(){const c=window.BSWACloud;if(!c?.ready||!c.getDatabase?.())throw Error('Firebase is not connected');if(H.current()?.role!=='admin')throw Error('Administrator access required');if(!navigator.onLine)throw Error('Connect to the internet first');return {db:c.getDatabase(),uid:c.getUser()};}
let busy=false,fileData=null;
function message(s){$('v13BackupStatus').textContent=s;}
function download(name,data){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);}
async function readCollection(db,path){const result=[],size=150;let cursor=null;
 for(let page=0;page<1000;page++){
  const c=collection(db,...path.split('/')),q=cursor?query(c,orderBy(documentId()),startAfter(cursor),limit(size)):query(c,orderBy(documentId()),limit(size));
  const snap=await getDocsFromServer(q);
  for(const d of snap.docs)result.push({path:path+'/'+d.id,data:JSON.parse(JSON.stringify(d.data()))});
  message(`Reading ${esc(path)} — ${result.length} documents`);
  if(snap.docs.length<size)break;
  cursor=snap.docs[snap.docs.length-1];
  if(page===999)throw Error('Collection too large to export completely. Use an administrator workstation backup.');
 }
 return result;
}
function getBrowser(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^(BSWA_|bswa-)/i.test(k)&&!privateLibraryBrowserKey(k)){const value=localStorage.getItem(k);if(value!==null)o[k]=value}}return o}
async function backup(){const {db,uid}=cloud();if(busy)return;busy=true;
 try{
  const accounts=await readCollection(db,'accounts');
  const scopes=new Set(['main',...H.unitRegistry().map(x=>x.id)]);
  for(const x of accounts){for(const id of x.data.access?.units||[])if(id!=='*')scopes.add(id);for(const id of Object.keys(x.data.access?.unitPermissions||{}))scopes.add(id)}
  const extended=v37ExtendedBackupEnabled(window.location,window.BSWA_USE_EMULATORS,PROJECT);
  const paths=['configuration','usernameClaims','siteData/default/items','memberProfiles','publicCalendar','conflicts','syncIssues','activityHistory','v34MaintenanceLog','v34FinanceRecoveryLog','unitReportApprovals','memberApprovalIdentities','reportShares',...(extended?V37_ADMIN_EXPORT_COLLECTIONS:[])];const activated=await getDocFromServer(doc(db,'configuration','financeV33'));const hasFinance=activated.exists()&&activated.data().active===true;if(hasFinance)paths.push('financeV33Transactions','financeV33Counters');
  for(const s of scopes)paths.push('unitData/'+s+'/items');
  for(const a of accounts){const u=a.data.uid||a.path.split('/')[1];paths.push('personalData/'+u+'/items','notifications/'+u+'/items');if(hasFinance)paths.push('financeV33NotificationReads/'+u+'/items')}
  const docs=[...accounts];for(const p of paths){docs.push(...await readCollection(db,p))}
  for(const a of docs.filter(x=>/^reportShares\/[^/]+$/.test(x.path)))docs.push(...await readCollection(db,a.path+'/comments'));
  if(extended)for(const a of docs.filter(x=>/^(v39HelpArticles|v37HelpArticles|v37SupportTickets)\/[^/]+$/.test(x.path)))docs.push(...await readCollection(db,a.path+'/versions'));
  if(extended)for(const a of docs.filter(x=>/^v37SupportTickets\/[^/]+$/.test(x.path)))docs.push(...await readCollection(db,a.path+'/attachments'));
  // Current confirmations only; never broaden receipt list or personal-library permissions.
  const epoch=docs.find(x=>x.path==='configuration/v34Maintenance')?.data?.financeEpoch||'';
  if(extended)for(const row of docs.filter(x=>x.path.startsWith('financeV33Transactions/'))){const path=currentReceiptExportPath(row,epoch);if(!path)continue;const r=await getDocFromServer(doc(db,...path.split('/')));if(r.exists())docs.push({path,data:JSON.parse(JSON.stringify(r.data()))});}
  if(cloud().uid!==uid)throw Error('Account changed during backup. No file exported.');
  const result={format:'BSWA-SPARK-V13-OPERATIONAL-BACKUP',schema:1,backupKind:'complete',projectId:PROJECT,createdAt:new Date().toISOString(),createdBy:uid,personalReportSummary:v30CountPersonal(docs),
   scope:extended?'Operational collections, recorded Help Center revisions and screenshots, contributor receipt index, and current accessible receipt confirmations. Private book editions and notice read markers, private library reading states, historical receipt confirmations, Auth credentials and undeclared historical unit IDs are NOT included.':'V36-compatible operational collections. V37-only cloud collections and confirmations, private library state, Auth credentials and undeclared historical unit IDs are excluded.',
   unitScopes:[...scopes].sort(),collectionsScanned:paths.length+1,documents:docs,browser: $('v13IncludeBrowser').checked?getBrowser():null,
   limitations:['Firebase Authentication credentials are not exported','Audit conflict and sync issue records are exported but not restored by the browser tool','Unknown historical unit IDs outside the current unit registry cannot be discovered automatically','Username claims are exported as reference but not automatically restored: restore requires validating account-to-claim consistency','V33 structured finance, counter, and approval read-history documents are exported when activated; immutable financial/audit records and finance activation/approver configuration are not replayed by browser restore. Trusted recovery requires a separately validated administrative process.', extended?'V37 manager grants, drafts, published metadata and study requirements, help articles, support tickets and recorded revisions, contributor receipt indexes and current receipt confirmations are export-only. Browser restore cannot replay these records. Historical receipt versions and owner-only library state are excluded. Use personal library backup for your own reading data.':'V37 cloud collections and receipt confirmations are not enabled for this limited release and are excluded from this export.', 'This is a manually downloaded, non-atomic snapshot; it is not an automated disaster-recovery solution']};
  download('BSWA_V13_Operational_Backup_'+PROJECT+'_'+stamp()+'.json',result);
  message(`Backup created: ${docs.length} Firestore documents. Save the JSON securely and make another copy. ${result.unitScopes.length} units scanned.`);
 }catch(e){message('Backup could not complete: '+e.message);console.error(e)}finally{busy=false}}

/* V30: independent, same-format Personal Report backup. Accounts are not modified by its restore. */
async function v30BackupPersonal(){const {db,uid}=cloud();if(busy)return;busy=true;
 try{const accounts=await readCollection(db,'accounts'),docs=[];
  for(const account of accounts){const u=String(account.data.uid||account.path.split('/')[1]);docs.push(...await readCollection(db,'personalData/'+u+'/items'));}
  const result={format:'BSWA-SPARK-V13-OPERATIONAL-BACKUP',schema:1,backupKind:'personal-only',projectId:PROJECT,createdAt:new Date().toISOString(),createdBy:uid,
    scope:'Only Personal Report Firestore records for discovered accounts. No Authentication passwords; Guest reports on other devices are not included.',
    unitScopes:[],collectionsScanned:accounts.length+1,documents:docs,browser:null,
    personalReportSummary:v30CountPersonal(docs),limitations:['Keep this JSON private','Original Firebase user accounts must exist before restore','Does not include member/unit/finance data or guest reports on other devices']};
  download('BSWA_V30_Personal_Reports_'+PROJECT+'_'+stamp()+'.json',result);
  message('Personal Report backup downloaded for '+result.personalReportSummary.users+' accounts. Check the filename and keep an encrypted/offline copy.');
 }catch(e){message('Personal backup failed: '+e.message)}finally{busy=false}}
async function v34ScopedBackup(){let c;try{c=cloud()}catch(e){message(e.message);return}if(busy)return;busy=true;try{const kind=$('v34BackupScope').value,scopes=new Set(['main',...H.unitRegistry().map(x=>x.id)]),accounts=await readCollection(c.db,'accounts'),docs=[];for(const a of accounts){for(const u of a.data.access?.units||[])if(u!=='*')scopes.add(u);for(const u of Object.keys(a.data.access?.unitPermissions||{}))scopes.add(u)}const selected=$('v34BackupUnit').value;if(kind==='selected-unit'&&!scopes.has(selected))throw Error('Select a valid unit');const units=kind==='selected-unit'?[selected]:[...scopes];const conf=await readCollection(c.db,'configuration');docs.push(...conf.filter(x=>x.path==='configuration/v34Maintenance'||kind==='finance-only'&&['configuration/financeV33','configuration/financeCouncil'].includes(x.path)));if(kind==='finance-only'){for(const k of ['financeV33Transactions','financeV33Counters','v34MaintenanceLog','v34FinanceRecoveryLog'])docs.push(...await readCollection(c.db,k));for(const a of accounts)docs.push(...await readCollection(c.db,'financeV33NotificationReads/'+a.path.split('/')[1]+'/items'));for(const u of units)docs.push(...(await readCollection(c.db,'unitData/'+u+'/items')).filter(x=>/::(?:FINANCE|RECEIPT_COUNTERS)$/.test(String(x.data.key||''))));}else{for(const u of units){docs.push(...(await readCollection(c.db,'unitData/'+u+'/items')).filter(x=>!/::(?:FINANCE|RECEIPT_COUNTERS)$/.test(String(x.data.key||''))));const cal=await getDoc(doc(c.db,'publicCalendar',u));if(cal.exists())docs.push({path:cal.ref.path,data:JSON.parse(JSON.stringify(cal.data()))});}docs.push(...(await readCollection(c.db,'memberProfiles')).filter(x=>units.includes(x.data.unitId)));docs.push(...(await readCollection(c.db,'unitReportApprovals')).filter(x=>units.includes(x.data.unitId)));if(kind==='unit-only')docs.push(...(await readCollection(c.db,'siteData/default/items')).filter(x=>['BSWA_UNIT_V2::org-units','BSWA_UNIT_V2::committee-role-catalog','BSWA_UNIT_V2::list-positions','BSWA_UNIT_V2::nav-layout','BSWA_UNIT_V2::v23-page-layout'].includes(x.data.key)));}const out={format:'BSWA-SPARK-V13-OPERATIONAL-BACKUP',schema:1,backupKind:kind,projectId:PROJECT,createdAt:new Date().toISOString(),createdBy:c.uid,unitScopes:units,documents:docs,browser:null,scope:kind,limitations:['Scoped export, not a full operational backup.','Structured finance and maintenance history cannot be restored through browser restore.','Original Auth users are not included.']};download('BSWA_V34_'+kind+'_'+PROJECT+'_'+stamp()+'.json',out);message(`Backup downloaded: ${docs.length} documents (${kind}).`);}catch(e){message('Scoped backup failed: '+e.message)}finally{busy=false}}
const restores={accounts:0,configuration:0,records:0,calendar:0,memberProfiles:0,notifications:0,alreadyExists:0,protected:0,skipped:0,failed:0};
function type(path){return path.split('/')[0]}
async function restoreRecord(db,row,uid){const ref=doc(db,...row.path.split('/')),saved=row.data;
 if(typeof saved.key!=='string'||typeof saved.payload!=='string'||saved.payload.length>330000)throw Error('Invalid or oversized record');
 await runTransaction(db,async tx=>{
  const current=await tx.get(ref),rev=current.exists()?(current.data().revision||0):0;let epoch='';if(row.path.startsWith('unitData/')&&saved.key.endsWith('::ROSTER')){const state=await tx.get(doc(db,'configuration','v34Maintenance')),m=state.exists()?state.data():{};epoch=m.rosterEpoch||'';if(epoch){const old=fileData.documents.find(x=>x.path==='configuration/v34Maintenance')?.data;if(!m.allLocked||old?.rosterEpoch!==epoch)throw Error('Protected roster: restore requires system write lock and a backup from the current roster generation.');}}
  if(current.exists()&&rev>Number(saved.revision||0)&&!$('v30OverwriteNewer').checked)throw Error('Server revision is newer than backup; skipped to protect current record');
  tx.set(ref,{key:saved.key,payload:saved.deleted?'':saved.payload,deleted:saved.deleted===true,revision:rev+1,updatedBy:uid,updatedAt:serverTimestamp(),...(epoch?{rosterEpoch:epoch}:{})});
 });
}
async function restoreMember(db,row,uid){const ref=doc(db,...row.path.split('/'));const m=row.data;if(!m||!m.personId||!m.unitId||!m.fields||!Object.hasOwn(m,'ownerUid'))throw Error('Invalid linked member record');
 await runTransaction(db,async tx=>{const curr=await tx.get(ref),rev=curr.exists()?curr.data().revision||0:0;
  if(curr.exists()&&rev>Number(m.revision||0)&&!$('v30OverwriteNewer').checked)throw Error('Server member profile is newer than backup; skipped');
  tx.set(ref,{personId:m.personId,ownerUid:m.ownerUid,unitId:m.unitId,fields:m.fields,revision:rev+1,updatedBy:uid,updatedAt:serverTimestamp()});
 });
}
async function restoreAccount(db,row,uid){const id=row.path.split('/')[1],ref=doc(db,'accounts',id),snap=await getDoc(ref);
 if(!snap.exists())throw Error('Firebase Auth account no longer exists; register the user first');const source=row.data;
 // An Admin cannot demote the currently signed-in Admin during restoration.
 const patch={updatedAt:serverTimestamp()};
 if(source.details&&typeof source.details==='object'){patch.details=source.details;patch.detailsRev=(snap.data().detailsRev||0)+1}
 if(id!==uid){if(['admin','editor','viewer'].includes(source.role))patch.role=source.role;if(source.access)patch.access=source.access;}
 if(typeof source.personId==='string')patch.personId=source.personId;
 await updateDoc(ref,patch);
}

// V30: legacy seed collections and markers remain in the archived JSON, never in the restored active database.
function v30LegacyRow(row){if(v37ExportOnly(row?.path||''))return true;if(v35ExportOnly(row?.path||''))return true;if((['configuration/financeV33','configuration/financeCouncil','configuration/v34Maintenance'].includes(row?.path)||maintenanceExportOnly(row?.path||''))||window.BSWAFinance?.state().active===true&&/::(?:FINANCE|RECEIPT_COUNTERS)$/.test(String(row?.data?.key||'')))return true;const key=String(row?.data?.key||'');return /^BSWA_UNIT_V1::(ROSTER|COMMITTEE|COMMITTEE_ROSTER_V8)(?:$|::)/.test(key)||/::COMMITTEE_ROSTER_V8$/.test(key)}
function v30LegacyBrowserKey(key){return privateLibraryBrowserKey(key)||/^BSWA_V12_OFFLINE_QUEUE::/.test(key)||/::(?:FINANCE|RECEIPT_COUNTERS)$/.test(key)||/^BSWA_UNIT_V1::(?:ROSTER|COMMITTEE|COMMITTEE_ROSTER_V8)(?:$|::)/.test(key)||/::COMMITTEE_ROSTER_V8$/.test(key)||/^BSWA_UNIT_V2::guest-[^:]+::(?:ROSTER|COMMITTEE)$/.test(key)}
function v30RestoreSection(row){const t=type(row.path);if(t==='personalData')return 'personal';if(t==='unitData'||t==='memberProfiles'||t==='publicCalendar')return 'unit';return 'shared';}
function v30CountPersonal(documents){const items=documents.filter(x=>x.path?.startsWith('personalData/'));let periods=0,nonempty=0;const users=new Set();for(const r of items){users.add(r.path.split('/')[1]);try{const v=JSON.parse(r.data.payload||'{}');const vsets=Object.values(v.versions||{});const has=(v.reports&&Object.keys(v.reports).length)||(v.comments&&Object.keys(v.comments).length)||vsets.some(x=>x&&typeof x==='object'&&Object.keys(x.reports||{}).length);if(has)nonempty++;periods+=Object.keys(v.reports||{}).length+Object.keys(v.comments||{}).length;}catch{}}return {records:items.length,users:users.size,withData:nonempty,reportCommentMonthKeys:periods};}
function v30RestoreEnabled(row){const part=v30RestoreSection(row);return (part==='personal'&&$('v30RestorePersonal').checked)||(part==='unit'&&$('v30RestoreUnit').checked)||(part==='shared'&&$('v30RestoreShared').checked);}
function preflight(data){return restorePreflight(data.documents,{validPath:validBackupPath,protectedRow:r=>!safe(r.path)||v30LegacyRow(r)||['conflicts','syncIssues','usernameClaims','activityHistory'].includes(type(r.path)),section:v30RestoreSection,enabled:v30RestoreEnabled});}
function showPreflight(){const out=$('v37RestorePreflight');if(!out)return;out.textContent='';if(!fileData)return;try{const x=preflight(fileData);out.textContent=`Read-only preflight / পুনরুদ্ধার পূর্বপরীক্ষা: ${x.eligible} selected eligible (${x.personal} personal, ${x.unit} unit, ${x.shared} shared); ${x.protected} protected; ${x.unselected} not selected; ${x.total} total. Eligibility only — current revisions, accounts and server permissions are checked during restore. No writes made.`;}catch(e){out.textContent=e.message;}}
async function restore(){if(busy||!fileData)return;let ctx;try{ctx=cloud()}catch(e){message(e.message);return}
 try{preflight(fileData);}catch(e){message(e.message);return;}
 const docs=fileData.documents||[];if(new Set(docs.map(d=>d.path)).size!==docs.length){message('Restore blocked: duplicate document paths in backup');return;}
 if($('v13ConfirmRestore').value.trim()!==`RESTORE ${PROJECT}`){message('Type RESTORE '+PROJECT+' to confirm');return}
 const eligible=docs.filter(r=>safe(r.path)&&!v30LegacyRow(r)&&!['conflicts','syncIssues','usernameClaims','activityHistory'].includes(type(r.path))&&v30RestoreEnabled(r));
 if(!eligible.length){message('No eligible records selected.');return}
 if(!confirm(`Restore ${eligible.length} selected records to ${PROJECT}? Matching Firestore documents can be overwritten. Other documents will NOT be deleted. Continue only after saving a fresh backup.`))return;
 busy=true;const stats={...restores},failed=[];
 try{
  // Permission-critical account documents are restored after operational data; current Admin role preserved.
  const order=['siteData','unitData','personalData','memberProfiles','configuration','publicCalendar','notifications','accounts','usernameClaims','conflicts','syncIssues','activityHistory'];
  const sorted=[...docs].sort((a,b)=>order.indexOf(type(a.path))-order.indexOf(type(b.path)));
  for(const row of sorted){if(!safe(row.path)||v30LegacyRow(row)||!v30RestoreEnabled(row)){stats.skipped++;continue}
   const t=type(row.path);try{
    if(['conflicts','syncIssues','activityHistory'].includes(t)){stats.skipped++;continue}
    if(t==='unitData'||t==='siteData'||t==='personalData'){
      if(t==='personalData'){const owner=row.path.split('/')[1],ownerDoc=await getDoc(doc(ctx.db,'accounts',owner));if(!ownerDoc.exists())throw Error('Personal Report skipped: original Firebase user account is missing');}
      await restoreRecord(ctx.db,row,ctx.uid);stats.records++}
    else if(t==='memberProfiles'){await restoreMember(ctx.db,row,ctx.uid);stats.memberProfiles++}
    else if(t==='accounts'){await restoreAccount(ctx.db,row,ctx.uid);stats.accounts++}
    else if(t==='usernameClaims'){stats.skipped++;continue}
    else if(t==='configuration'){const cfg=row.path==='configuration/calendarHolidayOverrides'?{overrides:row.data.overrides||{},updatedBy:ctx.uid,updatedAt:serverTimestamp()}:{...row.data,updatedAt:serverTimestamp()};await setDoc(doc(ctx.db,...row.path.split('/')),cfg,{merge:true});stats.configuration++}
    else if(t==='publicCalendar'){await setDoc(doc(ctx.db,...row.path.split('/')),{programs:Array.isArray(row.data?.programs)?row.data.programs:[],updatedBy:ctx.uid,updatedAt:serverTimestamp()});stats.calendar++}
    else if(t==='notifications'){const ref=doc(ctx.db,...row.path.split('/'));const existing=await getDoc(ref);if(existing.exists()){stats.alreadyExists++;continue;}const n=row.data;await setDoc(ref,{title:String(n.title||'').slice(0,140),message:String(n.message||'').slice(0,350),createdAt:serverTimestamp(),read:!!n.read});stats.notifications++}
    message(`Restoring operational records — ${Object.values(stats).reduce((a,b)=>a+b,0)} / ${docs.length}`);
   }catch(e){if(/newer than backup|newer than/i.test(String(e?.message||e))){stats.protected++;continue}stats.failed++;failed.push(row.path+': '+e.message);console.warn('Restore failed',row.path,e)}
  }
  if($('v13RestoreBrowser').checked&&fileData.browser&&typeof fileData.browser==='object'){
   for(const [k,v] of Object.entries(fileData.browser))if(/^(BSWA_|bswa-)/i.test(k)&&typeof v==='string'&&!v30LegacyBrowserKey(k)&&!(/::ROSTER$/.test(k)&&window.BSWACloud?.maintenance?.()?.rosterEpoch))localStorage.setItem(k,v);
  }
  const summary={createdAt:new Date().toISOString(),projectId:PROJECT,summary:stats,failures:failed,
   notes:['Firestore documents were upserted; no existing documents were deleted','Auth accounts/passwords were not restored','Conflict/sync issue historical records were not recreated','Username claims and activity history were not rewritten; reconcile manually against Firebase Authentication and current accounts','V1 seed data, legacy committee import markers, finance browser caches and offline write queues were excluded','A per-user Personal Report was restored only if its original account exists']};
  download('BSWA_V13_Restore_Log_'+stamp()+'.json',summary);
  message(`Restore complete: ${stats.records+stats.accounts+stats.configuration+stats.calendar+stats.memberProfiles+stats.notifications} restored; ${stats.alreadyExists} already exists; ${stats.protected} protected newer records; ${stats.skipped} excluded; ${stats.failed} failed. Review the restore log and verify member counts and Personal Reports.`);
 }finally{busy=false}
}
function init(){const button=document.createElement('button');button.type='button';button.id='v13BackupLauncher';button.className='mini-btn';button.textContent='Backup & Restore / ব্যাকআপ';
 button.style.cssText='margin-top:10px;padding:10px;width:100%;';button.hidden=true;
 const auth=$('portalAuthDialog');auth?.querySelector('.portal-dialog-inner')?.append(button);
 const dlg=document.createElement('dialog');dlg.id='v13BackupDialog';dlg.style.cssText='width:min(800px,calc(100vw - 20px));max-height:85vh;overflow:auto;border:1px solid var(--line);border-radius:15px;padding:24px;background:var(--surface);color:var(--ink)';
 dlg.innerHTML=`<div style="display:flex;justify-content:space-between;gap:12px"><h2 style="margin:0">Firebase Backup & Restore / ব্যাকআপ</h2><button id="v13BackupClose" type="button">✕ Close</button></div>
 <p style="font-size:13px">Admin only. Export accessible Firestore application records and local BSWA data into a JSON file. This does <b>not</b> back up Firebase Authentication passwords or automatically scheduled backups. Store the file securely: it contains member, financial and support information. V37 administrative records and current receipt confirmations are export-only; private reading data and historical receipt confirmations are excluded.</p>
 <label style="display:block;margin:12px 0"><input type="checkbox" id="v13IncludeBrowser"> Include BSWA local browser data (Guest drafts and sync queues; excludes private library state but may contain other private data)</label>
 <button class="mini-btn" id="v13BackupNow" type="button" style="padding:11px">Download complete operational backup</button>
 <button class="mini-btn" id="v30PersonalBackupNow" type="button" style="padding:11px;margin-left:8px">Download Personal Reports only</button>
 <p style="font-size:12px">For full recovery, keep the complete operational backup. The Personal Reports-only file is an additional independent export, not a replacement.</p>
 <hr style="margin:20px 0;border:0;border-top:1px solid var(--line)">
 <h3>Restore operational records / পুনরুদ্ধার</h3><p style="font-size:13px">Use only after saving a current backup. This restore <b>upserts</b> records: it cannot delete records absent from the file. Existing Firebase Auth accounts must remain registered; historical conflict and sync-issue logs will not be rewritten. Other devices should be closed while restoring.</p>
 <p style="font-size:13px"><b>V31 safe restore:</b> choose categories, then pick your own backup JSON. No automatic restore, no embedded private backup, no legacy V1 roster/committee records, and no automatic committee-to-member import.</p>
 <label style="display:block;margin:7px 0"><input id="v30RestorePersonal" type="checkbox" checked> Personal Report records (daily, monthly plans and comments by original user ID)</label>
 <label style="display:block;margin:7px 0"><input id="v30RestoreUnit" type="checkbox" checked> Unit Management (members, committee, programmes, finance, public calendar)</label>
 <label style="display:block;margin:7px 0"><input id="v30RestoreShared" type="checkbox" checked> Shared configuration, notifications and existing account metadata</label>
 <input id="v13RestoreFile" type="file" accept=".json,application/json" style="max-width:100%;margin:9px 0">
 <div id="v13RestoreSummary" role="status" style="font-size:13px"></div>
 <label style="display:block;margin:12px 0"><input type="checkbox" id="v30OverwriteNewer"> Allow overwriting newer Firestore record revisions (dangerous; use only if intentionally rolling back)</label>
 <label style="display:block;margin:12px 0"><input type="checkbox" id="v13RestoreBrowser"> Also restore local browser entries on this device (overwrites matching local keys)</label>
 <label style="display:block;margin:12px 0">To proceed type <code>RESTORE ${esc(PROJECT)}</code><input id="v13ConfirmRestore" placeholder="RESTORE ${esc(PROJECT)}" autocomplete="off" style="display:block;width:100%;padding:10px;margin:5px 0"></label>
 <button class="mini-btn" id="v13RestoreNow" type="button" style="padding:11px">Restore selected backup</button>
 <p class="mini-note">Username reservations, Firebase Authentication passwords, conflict history and audit history are not restored. Original user IDs must exist for personal reports to be restored.</p>
 <p id="v13BackupStatus" role="status" style="font-size:12px;white-space:pre-wrap"></p>`;
 const children=[...dlg.children],header=children.shift(),status=children.pop(),divider=children.findIndex(e=>e.tagName==='HR');const tabs=document.createElement('div');tabs.className='v34-backup-tabs';tabs.innerHTML='<button type="button" aria-pressed="true">ব্যাকআপ / Backup</button><button type="button" aria-pressed="false">পুনরুদ্ধার / Restore</button>';const backupPane=document.createElement('section'),restorePane=document.createElement('section');backupPane.className=restorePane.className='v34-backup-pane';children.slice(0,divider).forEach(e=>backupPane.append(e));children.slice(divider+1).forEach(e=>restorePane.append(e));children[divider].remove();const advanced=document.createElement('details');advanced.innerHTML='<summary>উন্নত সেটিংস / Advanced settings</summary>';const overwrite=restorePane.querySelector('#v30OverwriteNewer').closest('label'),browser=restorePane.querySelector('#v13RestoreBrowser').closest('label');overwrite.before(advanced);advanced.append(overwrite,browser);dlg.replaceChildren(header,tabs,backupPane,restorePane,status);restorePane.hidden=true;tabs.children[0].onclick=()=>{if(busy)return;backupPane.hidden=false;restorePane.hidden=true;tabs.children[0].setAttribute('aria-pressed','true');tabs.children[1].setAttribute('aria-pressed','false')};tabs.children[1].onclick=()=>{if(busy)return;backupPane.hidden=true;restorePane.hidden=false;tabs.children[0].setAttribute('aria-pressed','false');tabs.children[1].setAttribute('aria-pressed','true')};const scope=document.createElement('section');scope.className='v34-scoped-backup';scope.innerHTML='<h3>Selected backup / নির্বাচিত ব্যাকআপ</h3><label>Scope<select id="v34BackupScope"><option value="finance-only">Finance only / আর্থিক তথ্য</option><option value="unit-only">Unit Management / ইউনিট ব্যবস্থাপনা</option><option value="selected-unit">Selected unit / নির্দিষ্ট ইউনিট</option></select></label><label id="v34BackupUnitLabel" hidden>Unit<select id="v34BackupUnit"></select></label><button type="button" class="mini-btn" id="v34ScopedBackup">Download selected backup</button>';backupPane.append(scope);const warning=document.createElement('p');warning.textContent='Structured V33 finance records are exported but cannot be recovered using this browser restore. Use the controlled recovery procedure.';restorePane.prepend(warning);document.body.append(dlg);
 $('v13BackupClose').onclick=()=>{if(!busy)dlg.close()};dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});const scopedOpen=()=>{const units=[{id:'main',name:'General / জেনারেল'},...(H.unitRegistry?.()||[])];$('v34BackupUnit').innerHTML=units.map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('');dlg.showModal()};button.onclick=scopedOpen;$('v34BackupScope').onchange=()=>{$('v34BackupUnitLabel').hidden=$('v34BackupScope').value!=='selected-unit'};$('v34ScopedBackup').onclick=v34ScopedBackup;
 function v30MountSettingsRestore(){const section=$('hubV6AdminSettings');if(!section||section.querySelector('#v30SettingsRestore'))return;const b=document.createElement('button');b.id='v30SettingsRestore';b.type='button';b.textContent='Operational Backup & Restore / ব্যাকআপ';b.style.cssText='padding:10px;margin-top:10px;border-radius:10px;cursor:pointer;';b.onclick=()=>{document.getElementById('hubV5SettingsDialog')?.close();scopedOpen()};section.append(b)}v30MountSettingsRestore();
 $('v13BackupNow').onclick=backup;$('v30PersonalBackupNow').onclick=v30BackupPersonal;$('v13RestoreNow').onclick=restore;
 const pf=document.createElement('p');pf.id='v37RestorePreflight';pf.setAttribute('role','status');$('v13RestoreSummary').after(pf);for(const id of ['v30RestorePersonal','v30RestoreUnit','v30RestoreShared'])$(id).addEventListener('change',showPreflight);
 $('v13RestoreFile').onchange=async()=>{if(busy)return;fileData=null;showPreflight();$('v13RestoreSummary').textContent='';const f=$('v13RestoreFile').files[0];if(!f)return;
  try{if(f.size>100*1024*1024)throw Error('File over 100MB: use a dedicated workstation tool');const data=JSON.parse(await f.text());if($('v13RestoreFile').files[0]!==f||busy)return;
   if(new Set(data.documents?.map(x=>x.path)||[]).size!==(data.documents?.length||0))throw Error('Duplicate document paths in backup');if(data.format!=='BSWA-SPARK-V13-OPERATIONAL-BACKUP'||data.projectId!==PROJECT||!Array.isArray(data.documents)||data.documents.some(x=>!x||typeof x.path!=='string'||!validBackupPath(x.path)))throw Error('Invalid format, wrong Firebase project, or unsafe document paths');
   preflight(data);fileData=data;if(['finance-only','unit-only','selected-unit'].includes(data.backupKind)){$('v30RestorePersonal').checked=false;$('v30RestoreUnit').checked=data.backupKind!=='finance-only';$('v30RestoreShared').checked=false;}if(data.backupKind==='personal-only'){$('v30RestoreUnit').checked=false;$('v30RestoreShared').checked=false;$('v30RestorePersonal').checked=true;}const pc=v30CountPersonal(data.documents);const v1=data.documents.filter(v30LegacyRow).length;const financeOnly=data.documents.filter(x=>financeExportOnly(x.path)).length;const v37Count=data.documents.filter(x=>v37ExportOnly(x.path)).length;
   $('v13RestoreSummary').textContent=`${data.documents.length} Firestore documents; ${pc.records} Personal Report records for ${pc.users} accounts (${pc.withData} with report/comment content; ${pc.reportCommentMonthKeys} report/comment month keys); ${data.unitScopes?.length||0} unit scopes. ${v1} legacy/protected records and ${financeOnly} structured finance records will be excluded from browser restore. ${v37Count} V37 export-only records are included in the protected count and will not be restored. Backup ${data.createdAt} (${Math.ceil(f.size/1024)} KB). Firebase Authentication is not included.`;showPreflight();
  }catch(e){$('v13RestoreSummary').textContent='Invalid backup: '+e.message}
 };
 function update(){const isAdmin=H.current()?.role==='admin';button.hidden=!isAdmin;const b=$('v30SettingsRestore');if(b)b.hidden=!isAdmin;v30OfferRestore(isAdmin)}
 function v30OfferRestore(isAdmin){if(!isAdmin||!window.BSWACloud?.ready||localStorage.getItem('BSWA_V30_RESTORE_OFFER_SHOWN')==='yes')return;
  localStorage.setItem('BSWA_V30_RESTORE_OFFER_SHOWN','yes');
  const offer=document.createElement('dialog');offer.id='v30LaunchRestoreOffer';offer.style.cssText=dlg.style.cssText;offer.innerHTML='<h2>V30 data restore / ডেটা পুনরুদ্ধার</h2><p>V30 will not insert demo members or committee records. To restore your existing data, first verify you have a fresh backup; then select the local backup JSON in the Admin restore wizard. No data is restored automatically.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button id="v30OpenRestore" type="button">Choose backup & restore</button><button id="v30RestoreLater" type="button">Later / পরে</button></div>';
  document.body.append(offer);offer.querySelector('#v30OpenRestore').onclick=()=>{offer.close();dlg.showModal()};offer.querySelector('#v30RestoreLater').onclick=()=>offer.close();offer.showModal();
 }
 window.addEventListener('bswa-hub-auth-changed',update);window.addEventListener('bswa-cloud-status',update);update();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
