import {collection,where} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {catalogueV38} from './v38-reader-core.mjs';
import {readPaged} from './v37-paged-read.mjs';
import {session,same} from './v38-library-session.mjs';
import {publicAsset} from './v38-library-cloud.mjs';
export async function readCatalogue(){const s=session();const rows=await readPaged(collection(s.db,'v37LibraryPublished'),[where('status','==','published')],()=>same(s));same(s);return catalogueV38(rows);}
export const readFullText=(id,revision)=>publicAsset(id,revision,'text').then(t=>{if(!t.trim())throw Error('No current approved text edition');return t;});
export const readMedia=(id,revision,kind)=>{if(!['cover','pdf','audio'].includes(kind))throw Error('Invalid media kind');return publicAsset(id,revision,kind);};
