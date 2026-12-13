import {query,orderBy,documentId,limit,startAfter,getDocsFromServer} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {collectPages} from './v37-page-core.mjs';
export async function readPaged(ref,filters=[],check=()=>{}){
 const docs=await collectPages(async(cursor,n)=>(await getDocsFromServer(query(ref,...filters,orderBy(documentId()),...(cursor?[startAfter(cursor)]:[]),limit(n)))).docs,{check});
 return docs.map(x=>({...x.data(),id:x.id}));
}
