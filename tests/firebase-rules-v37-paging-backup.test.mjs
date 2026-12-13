import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,collection,query,where,orderBy,documentId,limit,startAfter,getDocs,getDoc,setDoc} from 'firebase/firestore';
import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
if(!/^(127\.0\.0\.1|localhost):\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Local demo emulator required.');
const env=await initializeTestEnvironment({projectId:'demo-bswa-v33',firestore:{rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const db=u=>u?env.authenticatedContext(u).firestore():env.unauthenticatedContext().firestore();
try{await env.clearFirestore();await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();for(const [uid,role] of [['admin','admin'],['reader','editor'],['other','viewer']])await setDoc(doc(d,'accounts',uid),{uid,role,access:{monthly:'none',unit:'none',units:[]}});for(const [id,ownerUid] of [['a','reader'],['b','other'],['c','reader'],['d','reader']])await setDoc(doc(d,'v37SupportTickets',id),{ownerUid});for(const name of ['v37HelpArticles','v37LibraryPublished'])for(const [id,status] of [['a','published'],['b','draft'],['c','published'],['d','published']])await setDoc(doc(d,name,id),{status});await setDoc(doc(d,'v37LibraryManagers','reader'),{active:true});await setDoc(doc(d,'v37LibraryDrafts','a'),{title:'private'});await setDoc(doc(d,'v37LibraryPersonal','reader'),{payload:'private'});});
const r=db('reader'),a=db('admin'),g=db();const page=(d,name,filters=[],cursor=null)=>query(collection(d,...name.split('/')),...filters,orderBy(documentId()),...(cursor?[startAfter(cursor)]:[]),limit(2));
async function verify(d,name,filters){const x=await assertSucceeds(getDocs(page(d,name,filters)));assert.deepEqual(x.docs.map(z=>z.id),['a','c']);const y=await assertSucceeds(getDocs(page(d,name,filters,x.docs.at(-1))));assert.deepEqual(y.docs.map(z=>z.id),['d']);}
await verify(r,'v37SupportTickets',[where('ownerUid','==','reader')]);await assertFails(getDocs(page(r,'v37SupportTickets')));await assertFails(getDocs(page(r,'v37SupportTickets',[where('ownerUid','==','other')])));
for(const name of ['v37HelpArticles','v37LibraryPublished']){await verify(g,name,[where('status','==','published')]);await assertFails(getDocs(page(g,name)));}
for(const name of ['v37LibraryManagers','v37LibraryDrafts','v37LibraryPublished','v37SupportTickets','v37HelpArticles'])await assertSucceeds(getDocs(page(a,name)));
await assertFails(getDoc(doc(a,'v37LibraryPersonal','reader')));await assertFails(getDocs(page(a,'v37LibraryPersonal')));
await assertFails(getDocs(page(a,'v37ReceiptConfirmations/tx/versions')));
console.log('PASS Dev11 paged scoped/public queries, administrator export collection access, private reading and receipt history isolation');
}finally{await env.cleanup();}
