import {doc,collection,where,getDocFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {session,same} from './v38-library-session.mjs';
import {readPaged} from './v37-paged-read.mjs';
import {libraryPermissions} from './v37-library-admin.mjs';
import {article} from './v39-help-core.mjs';
const col=s=>collection(s.db,'v39HelpArticles');
async function admin(write=false){const s=session(write,true),p=await libraryPermissions();same(s);if(!p.admin)throw Error('Administrator required');return s;}
export async function listForReader(){const s=session(),audiences=['all'];if(s.uid&&window.BSWACloud?.getAccount?.()?.uid===s.uid){audiences.push('member');const p=await libraryPermissions();same(s);if(p.manager)audiences.push('manager');if(p.admin)audiences.push('admin');}const rows=await Promise.all(audiences.map(a=>readPaged(col(s),[where('status','==','published'),where('audience','==',a)],()=>same(s))));same(s);return rows.flat().sort((a,b)=>a.order-b.order||a.titleEn.localeCompare(b.titleEn));}
export async function listAdmin(){const s=await admin();return readPaged(col(s),[],()=>same(s));}
export async function save(id,value,expected){const s=await admin(true),data=article(value),ref=id?doc(col(s),id):doc(col(s));return runTransaction(s.db,async tx=>{same(s);const old=await tx.get(ref);if((old.exists()?old.data().revision:0)!==expected)throw Error('Article changed; reload.');const revision=expected+1,next={...data,revision,updatedAt:serverTimestamp()};tx.set(ref,next);tx.set(doc(ref,'versions',String(revision)),{snapshot:next,actorUid:s.uid});return {id:ref.id,revision};});}
