import {cleanAttachment} from './v37-attachment-core.mjs';
import {doc,collection,query,where,limit,getDocFromServer,getDocsFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {readPaged} from './v37-paged-read.mjs';
import {cleanTicket,cleanResponse,cleanArticle,nextRevision} from './v37-help-core.mjs';
function local(){if(!['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)||!window.BSWA_USE_EMULATORS||new URLSearchParams(location.search).get('emulator')!=='1'||!navigator.onLine)throw Error('Online local emulator required.');const c=window.BSWACloud,db=c?.getDatabase?.();if(!db)throw Error('Cloud not ready.');return {c,db};}
function session(write=false){const {c,db}=local(),uid=c.getUser?.();if(!uid||c.getAuth()?.currentUser?.uid!==uid||c.getAccount?.()?.uid!==uid)throw Error('Registered emulator account required.');if(write&&(!c.maintenanceReady?.()||c.maintenance?.().allLocked))throw Error('Maintenance status not ready or locked.');return {uid,db};}
function same(s,write=false){if(session(write).uid!==s.uid)throw Error('Account changed. Reopen page.');}
async function requireAdmin(s){const a=await getDocFromServer(doc(s.db,'accounts',s.uid));same(s);if(!a.exists()||a.data().role!=='admin')throw Error('Administrator permission required.');}
const records=s=>s.docs.map(x=>({id:x.id,...x.data()}));
function setVersion(tx,s,ref,data){tx.set(ref,data);tx.set(doc(ref,'versions',String(data.revision)),{snapshot:data,actorUid:s.uid});}
export async function createTicket(value,attachment=null){const s=session(true),d=cleanTicket(value),file=attachment?cleanAttachment(attachment):null,ref=doc(collection(s.db,'v37SupportTickets'));await runTransaction(s.db,async tx=>{same(s,true);setVersion(tx,s,ref,{...d,ownerUid:s.uid,status:'open',reply:'',reviewedBy:'',revision:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});if(file)tx.set(doc(ref,'attachments','original'),{...file,ownerUid:s.uid,createdAt:serverTimestamp()});});same(s);window.dispatchEvent(new Event('bswa-v37-support-changed'));return ref.id;}
export async function listTickets(all=false){const s=session();if(all)await requireAdmin(s);const c=collection(s.db,'v37SupportTickets');const result=await readPaged(c,all?[]:[where('ownerUid','==',s.uid)],()=>same(s));same(s);return result.sort((a,b)=>(b.updatedAt?.seconds||0)-(a.updatedAt?.seconds||0));}
export async function respondTicket(id,value,expected){const s=session(true),d=cleanResponse(value);await requireAdmin(s);const ref=doc(s.db,'v37SupportTickets',id);const revision=await runTransaction(s.db,async tx=>{same(s,true);const old=await tx.get(ref);if(!old.exists())throw Error('Request no longer exists.');const rev=nextRevision(expected,old.data().revision);setVersion(tx,s,ref,{...old.data(),...d,reviewedBy:s.uid,revision:rev,updatedAt:serverTimestamp()});return rev;});same(s);window.dispatchEvent(new Event('bswa-v37-support-changed'));return revision;}
export async function listPublishedArticles(){const {db}=local();return readPaged(collection(db,'v37HelpArticles'),[where('status','==','published')]);}
export async function listArticles(){const s=session();await requireAdmin(s);return readPaged(collection(s.db,'v37HelpArticles'),[],()=>same(s));}
export async function saveArticle(id,value,expected){const s=session(true),d=cleanArticle(value);await requireAdmin(s);const ref=id?doc(s.db,'v37HelpArticles',id):doc(collection(s.db,'v37HelpArticles'));const revision=await runTransaction(s.db,async tx=>{same(s,true);const old=await tx.get(ref);const rev=nextRevision(expected,old.exists()?old.data().revision:0);setVersion(tx,s,ref,{...d,revision:rev,updatedAt:serverTimestamp()});return rev;});same(s);return {id:ref.id,revision};}

async function listHistory(name,id,adminOnly){
 const s=session();if(!id||typeof id!=='string'||id.includes('/'))throw Error('Select a saved record.');if(adminOnly)await requireAdmin(s);
 const ref=doc(s.db,name,id),parent=await getDocFromServer(ref);same(s);if(!parent.exists())throw Error('Record unavailable.');
 const rows=await readPaged(collection(ref,'versions'),[],()=>same(s));same(s);
 return rows.map(x=>({revision:x.snapshot?.revision,snapshot:x.snapshot})).filter(x=>Number.isSafeInteger(x.revision)&&x.revision>0).sort((a,b)=>b.revision-a.revision);
}
export const listTicketHistory=id=>listHistory('v37SupportTickets',id,false);
export const listArticleHistory=id=>listHistory('v37HelpArticles',id,true);

export async function getTicketAttachment(id){const s=session();if(typeof id!=='string'||!id||id.includes('/'))throw Error('Select a request.');const r=await getDocFromServer(doc(s.db,'v37SupportTickets',id,'attachments','original'));same(s);if(!r.exists())return null;const {name,mime,base64}=r.data();return cleanAttachment({name,mime,base64});}
