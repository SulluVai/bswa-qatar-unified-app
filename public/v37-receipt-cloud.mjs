import {doc,collection,where,getDocFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {receiptKey,parseReceiptKey,receiptSnapshot} from './v37-receipt-core.mjs';
import {readPaged} from './v37-paged-read.mjs';
export function receiptSession(){const c=window.BSWACloud,uid=c?.getUser?.(),a=c?.getAccount?.();if(!['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)||!window.BSWA_USE_EMULATORS||new URLSearchParams(location.search).get('emulator')!=='1'||!uid||c.getAuth()?.currentUser?.uid!==uid||a?.uid!==uid||!navigator.onLine||!c.maintenanceReady?.()||c.maintenance?.().allLocked||c.maintenance?.().financeLocked)throw Error('Online registered emulator account and unlocked finance required.');return {uid,db:c.getDatabase(),personId:a.personId||''};}
const same=s=>{if(receiptSession().uid!==s.uid)throw Error('Account changed. Reopen receipt.');};
const ref=(s,id,event)=>doc(s.db,'v37ReceiptConfirmations',id,'versions',event);
const txref=(s,id)=>doc(s.db,'financeV33Transactions',id);
async function identity(s){const a=await getDocFromServer(doc(s.db,'accounts',s.uid));same(s);const pid=a.data()?.personId;if(!pid)throw Error('A verified member-linked account is required.');const i=await getDocFromServer(doc(s.db,'memberApprovalIdentities',pid));same(s);if(!i.exists())throw Error('Ask an administrator to verify your member identity in Access Manager.');const memberIdentity=i.data().identity;return {actorUid:s.uid,actorName:memberIdentity.fullName,memberIdentity,at:serverTimestamp()};}
export async function currentReceipt(id){const s=receiptSession();const t=await getDocFromServer(txref(s,id));same(s);if(!t.exists())throw Error('Transaction unavailable.');const tx=t.data(),snapshot=receiptSnapshot(tx),key=receiptKey(id,tx.lastEventId);return {key,snapshot,receiverEligible:tx.requesterUid===s.uid};}
export async function readReceipt(key){const s=receiptSession(),[id,event]=parseReceiptKey(key);const d=await getDocFromServer(ref(s,id,event));same(s);return d.exists()?d.data():null;}
export async function confirmReceiver(key){const s=receiptSession(),[id,event]=parseReceiptKey(key),receiver=await identity(s);await runTransaction(s.db,async tx=>{same(s);const t=await tx.get(txref(s,id)),old=await tx.get(ref(s,id,event));if(!t.exists()||t.data().lastEventId!==event||t.data().requesterUid!==s.uid)throw Error('Transaction changed or you are not its original receiver.');if(old.exists())throw Error('Receiver already confirmed. Reload.');const snapshot=receiptSnapshot(t.data());tx.set(ref(s,id,event),{snapshot,receiver,contributor:null});if(snapshot.personId)tx.set(doc(s.db,'v37ReceiptInboxEntries',id+'_'+event),{personId:snapshot.personId,txid:id,event,createdAt:serverTimestamp()});});same(s);return readReceipt(key);}
export async function confirmContributor(key){const s=receiptSession(),[id,event]=parseReceiptKey(key),contributor=await identity(s);await runTransaction(s.db,async tx=>{same(s);const r=await tx.get(ref(s,id,event));if(!r.exists()||r.data().contributor||r.data().snapshot.personId!==contributor.memberIdentity.personId)throw Error('Receipt unavailable, already confirmed, or belongs to another contributor.');tx.update(ref(s,id,event),{contributor});});same(s);return readReceipt(key);}

export async function listIncomingReceiptKeys(){
 const s=receiptSession();if(!s.personId)return {keys:[],omitted:0};
 const check=()=>{const now=receiptSession();if(now.uid!==s.uid||now.personId!==s.personId)throw Error('Account changed.');};
 const rows=await readPaged(collection(s.db,'v37ReceiptInboxEntries'),[where('personId','==',s.personId)],check);check();
 const items=rows.filter(x=>x.personId===s.personId).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0)||String(a.id).localeCompare(String(b.id)));
 return {keys:items.slice(0,60).map(x=>receiptKey(x.txid,x.event)),omitted:Math.max(0,items.length-60)};
}
