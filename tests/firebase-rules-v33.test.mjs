/* Emulator integration test. Never run against production. */
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,writeBatch,serverTimestamp,deleteDoc,updateDoc} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
import {createFinance,transitionFinance} from '../public/finance-v33-core.mjs';
const projectId='demo-bswa-v33';
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('FIRESTORE_EMULATOR_HOST is required. Use a demo-project emulator only.');
const env=await initializeTestEnvironment({projectId,firestore:{rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const users={r:{uid:'r',name:'Requester',canSubmit:true,council:false,admin:false},c1:{uid:'c1',name:'Council One',canSubmit:false,council:true,admin:false},c2:{uid:'c2',name:'Council Two',canSubmit:true,council:true,admin:false},a:{uid:'a',name:'Admin',canSubmit:true,council:false,admin:true},z:{uid:'z',name:'Other',canSubmit:false,council:false,admin:false}};
const members={c1:'Council One',c2:'Council Two'},at=()=>serverTimestamp();let seq=0;const hex=()=>String(++seq).padStart(32,'0');
const db=u=>env.authenticatedContext(u).firestore(),ref=(u,id)=>doc(db(u),'financeV33Transactions',id);
try{
 await env.clearFirestore();await env.withSecurityRulesDisabled(async ctx=>{const d=ctx.firestore();for(const x of Object.values(users))await setDoc(doc(d,'accounts',x.uid),{username:x.name,role:x.admin?'admin':'editor',access:{units:['main'],unit:x.canSubmit?'edit':'none',monthly:'edit'}});await setDoc(doc(d,'configuration','financeCouncil'),{members,updatedBy:'a',updatedAt:at()});await setDoc(doc(d,'configuration','financeV33'),{active:true,floors:{'2026|main':10},startedBy:'a',startedAt:at()});});
 const details={date:'2026-12-07',amount:100,category:'প্রোগ্রাম ব্যয়',description:'Test expense',paid:false};
 async function submit(u,n,extra={},expected=true){const d=db(u),id=hex(),data=createFinance({unit:'main',type:'expense',details,requestedApprovers:['c1','c2'],receiptYear:'2026',receiptSequence:n,actor:users[u],council:members,at:at(),eventId:hex(),...extra});const b=writeBatch(d);b.set(doc(d,'financeV33Transactions',id),data);b.set(doc(d,'financeV33Counters','2026|main'),{seq:n,lastId:id,updatedAt:at()});await (expected?assertSucceeds(b.commit()):assertFails(b.commit()));return id;}
 const id=await submit('r',11);await assertFails(getDoc(ref('z',id)));await assertSucceeds(getDoc(ref('c1',id)));await assertSucceeds(getDoc(ref('c2',id)));await assertFails(deleteDoc(ref('a',id)));await assertFails(updateDoc(ref('r',id),{status:'approved'}));await assertFails(setDoc(doc(db('z'),'configuration','financeCouncil'),{members:{z:'Other'},updatedBy:'z',updatedAt:at()}));
 async function change(u,action,extra={}){const snap=await getDoc(ref(u,id));const next=transitionFinance(snap.data(),{action,...extra},users[u],members,at(),hex());await assertSucceeds(setDoc(ref(u,id),next));}
 await change('c1','edit',{details:{...details,amount:120}});await change('c1','reject',{reason:'Correct amount'});await change('r','resubmit',{details,requestedApprovers:['c1','c2']});await change('c2','approve');await assertFails(updateDoc(ref('c1',id),{approvedBy:'c1'}));await change('r','markPaid');await assertFails(updateDoc(ref('r',id),{history:{}}));await change('a','delete',{reason:'Test reversal'});await assertSucceeds(getDoc(ref('a',id)));
 await submit('c2',12,{selfApprove:true,requestedApprovers:[]});await submit('r',12,{},false);
 await assertFails(setDoc(doc(db('r'),'configuration','calendarHolidayOverrides'),{overrides:{},updatedAt:at(),updatedBy:'r'}));await assertSucceeds(setDoc(doc(db('a'),'configuration','calendarHolidayOverrides'),{overrides:{},updatedAt:at(),updatedBy:'a'}));
 console.log('PASS emulator finance and holiday permission tests');
}finally{await env.cleanup()}
