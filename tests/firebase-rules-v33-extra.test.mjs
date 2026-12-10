/* Run only with a demo project emulator. Complements the original suite. */
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,collection,query,where,writeBatch,serverTimestamp,updateDoc} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
import {createFinance,transitionFinance} from '../public/finance-v33-core.mjs';
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Run inside Firestore emulator only.');
const env=await initializeTestEnvironment({projectId:'demo-bswa-v33',firestore:{rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const people={r:{uid:'r',name:'Requester',canSubmit:true,council:false,admin:false},c:{uid:'c',name:'Council',canSubmit:true,council:true,admin:false},a:{uid:'a',name:'Admin',canSubmit:true,council:false,admin:true},z:{uid:'z',name:'Other',canSubmit:false,council:false,admin:false}};
const members={c:'Council'};const at=()=>serverTimestamp();let i=0;const hex=()=>String(++i).padStart(32,'0');
const db=u=>env.authenticatedContext(u).firestore();const ref=(d,id)=>doc(d,'financeV33Transactions',id);const counter=(d,key)=>doc(d,'financeV33Counters',key);
const details={date:'2026-12-07',amount:25,category:'বিবিধ আয়',description:'Income test'};
async function create(u,opts,keys,expected=true){const d=db(u),id=hex();const data=createFinance({unit:'main',type:'income',details,requestedApprovers:[],receiptYear:'2026',receiptSequence:1,actor:people[u],council:members,at:at(),eventId:hex(),...opts});const batch=writeBatch(d);batch.set(ref(d,id),data);for(const [key,seq] of keys)batch.set(counter(d,key),{seq,lastId:id,updatedAt:at()});await (expected?assertSucceeds(batch.commit()):assertFails(batch.commit()));return id;}
try{
 await env.clearFirestore();await env.withSecurityRulesDisabled(async ctx=>{const d=ctx.firestore();for(const x of Object.values(people))await setDoc(doc(d,'accounts',x.uid),{username:x.name,role:x.admin?'admin':'editor',access:{unit:x.canSubmit?'edit':'none',units:['main','wakra-a'],monthly:'edit'}});await setDoc(doc(d,'configuration','financeCouncil'),{members,updatedBy:'a',updatedAt:at()});await setDoc(doc(d,'configuration','financeV33'),{active:true,floors:{'2026|main':8,'2026|wakra-a':2},startedBy:'a',startedAt:at()});});
 console.log('TEST income without approval and existing receipt floor');
 const id=await create('r',{receiptSequence:9},[['2026|main',9]]);await assertSucceeds(getDoc(ref(db('r'),id)));await assertFails(getDoc(ref(db('z'),id)));
 console.log('TEST counter cannot advance without matching new transaction');
 await assertFails(setDoc(counter(db('r'),'2026|main'),{seq:10,lastId:hex(),updatedAt:at()}));
 console.log('TEST transfer with two counters');
 const tid=await create('r',{type:'expense',unit:'wakra-a',details:{...details,category:'ঊর্ধ্বতন এয়ানত',paid:false},requestedApprovers:['c'],receiptSequence:3,mirrorSequence:10},[['2026|wakra-a',3],['2026|main',10]]);
 console.log('TEST scoped read queries used by the application');
 await assertSucceeds(getDocs(collection(db('a'),'financeV33Transactions')));
 await assertSucceeds(getDocs(query(collection(db('r'),'financeV33Transactions'),where('unitId','==','main'))));
 await assertSucceeds(getDocs(query(collection(db('c'),'financeV33Transactions'),where('type','==','expense'))));
 await assertSucceeds(getDocs(query(collection(db('r'),'financeV33Transactions'),where('notifyUids','array-contains','r'))));
 await assertSucceeds(getDocs(query(collection(db('r'),'financeV33Transactions'),where('isUpstream','==',true))));
 await assertFails(getDocs(collection(db('z'),'financeV33Transactions')));
 console.log('TEST audit cannot be changed by unauthorized user, receipt immutable');
 const snap=await getDoc(ref(db('c'),tid));if(snap.data().status!=='approved'||snap.data().lastAction!=='exempt'||snap.data().approvedBy!=='')throw Error('V35 transfer should be exempt');const next=transitionFinance(snap.data(),{action:'markPaid'},people.r,members,at(),hex());await assertFails(setDoc(ref(db('r'),tid),{...next,receiptSequence:4}));await assertSucceeds(setDoc(ref(db('r'),tid),next));
 await assertFails(updateDoc(ref(db('r'),tid),{approvedBy:'r'}));
 console.log('TEST atomic creation: primary counter and shape validation cannot be bypassed');
 const dd=db('r');
 const make=()=>createFinance({unit:'main',type:'income',details,requestedApprovers:[],receiptYear:'2026',receiptSequence:11,actor:people.r,council:members,at:at(),eventId:hex()});
 await assertFails(setDoc(ref(dd,hex()),make()));
 async function bad(mutator){const id=hex(),row=make();mutator(row);const batch=writeBatch(dd);batch.set(ref(dd,id),row);batch.set(counter(dd,'2026|main'),{seq:11,lastId:id,updatedAt:at()});await assertFails(batch.commit());}
 await bad(row=>{row.details.amountMinor=-1;row.history[row.lastEventId].afterDetails.amountMinor=-1;});
 await bad(row=>{row.unexpected=true;});
 await bad(row=>{row.history[row.lastEventId].actorUid='z';});
 await bad(row=>{row.approvedBy='r';});
 await create('r',{receiptSequence:11},[['2026|main',11]]);
 console.log('PASS extra income, counters, transfer, query and approval tests');
}finally{await env.cleanup();}
