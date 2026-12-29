import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,writeBatch,serverTimestamp,collection,query,where,getDocs} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
if(!/^(127\.0\.0\.1|localhost):8080$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Demo emulator only');
const env=await initializeTestEnvironment({projectId:'demo-bswa-v33',firestore:{rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const db=u=>u?env.authenticatedContext(u).firestore():env.unauthenticatedContext().firestore(),a=db('admin'),m=db('manager'),r=db('reader'),g=db();
const value={category:'library',status:'published',audience:'all',order:0,titleBn:'পরীক্ষা',titleEn:'Synthetic',bodyBn:'পরীক্ষা',bodyEn:'Test help',videos:['https://www.youtube.com/watch?v=abcdefghijk'],links:[],images:[],revision:1,updatedAt:serverTimestamp()};
function write(c,uid,id,data){const ref=doc(c,'v39HelpArticles',id),b=writeBatch(c);b.set(ref,data);b.set(doc(ref,'versions',String(data.revision)),{snapshot:data,actorUid:uid});return b.commit();}
try{await env.clearFirestore();await env.withSecurityRulesDisabled(async c=>{for(const [uid,role]of [['admin','admin'],['manager','viewer'],['reader','viewer']])await setDoc(doc(c.firestore(),'accounts',uid),{uid,role,access:{monthly:'none',unit:'none',units:[]}});await setDoc(doc(c.firestore(),'v37LibraryManagers','manager'),{active:true});});
 await assertFails(write(m,'manager','bad',value));await assertFails(setDoc(doc(a,'v39HelpArticles','nohistory'),value));
 for(const audience of ['all','member','manager','admin'])await assertSucceeds(write(a,'admin',audience,{...value,audience}));
 await assertSucceeds(getDoc(doc(g,'v39HelpArticles/all')));await assertFails(getDoc(doc(g,'v39HelpArticles/member')));await assertSucceeds(getDoc(doc(r,'v39HelpArticles/member')));await assertFails(getDoc(doc(r,'v39HelpArticles/manager')));await assertSucceeds(getDoc(doc(m,'v39HelpArticles/manager')));await assertFails(getDoc(doc(m,'v39HelpArticles/admin')));
 await assertSucceeds(getDocs(query(collection(g,'v39HelpArticles'),where('status','==','published'),where('audience','==','all'))));await assertFails(getDocs(collection(g,'v39HelpArticles')));
 await assertSucceeds(write(a,'admin','all',{...value,revision:2,status:'archived'}));await assertFails(getDoc(doc(g,'v39HelpArticles/all')));
 await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),'configuration/v34Maintenance'),{allLocked:true}));await assertFails(write(a,'admin','locked',value));console.log('PASS V39 help role visibility, revision history, maintenance deny');
}finally{await env.cleanup();}
