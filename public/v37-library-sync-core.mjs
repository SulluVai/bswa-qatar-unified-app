/* V37 Dev5: personal library data only. Never send full book text, covers, requests,
   credentials, or administrative catalogue/syllabus definitions. Bookmark labels may contain short excerpts. */
const fields=['readingTheme','fontSize','lineHeight','readingWidth','favorites','bookmarks','readProgress','syllabusDone'];
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v)&&!['__proto__','constructor','prototype'].includes(v);
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const fail=()=>{throw Error('Invalid personal library state. Local data has not been changed.');};
function map(value,max,keyOK,convert){if(!plain(value)||Object.keys(value).length>max)fail();return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>{if(!keyOK(k))fail();return [k,convert(v)];}));}
export function cleanPersonalLibrary(value){
 if(!plain(value)||Object.keys(value).length!==fields.length||!fields.every(k=>Object.hasOwn(value,k)))fail();
 const {readingTheme,fontSize,lineHeight,readingWidth,favorites,bookmarks,readProgress,syllabusDone}=value;
 if(!['white','cream','night'].includes(readingTheme)||!finite(fontSize,16,32)||!finite(lineHeight,1.2,2.6)||!finite(readingWidth,620,900)||!Array.isArray(favorites)||favorites.length>500||!favorites.every(id))fail();
 const b=map(bookmarks,500,id,arr=>{if(!Array.isArray(arr)||arr.length>500)fail();return arr.map(x=>{if(!plain(x)||!id(x.id)||!id(x.anchor)||!finite(x.position,0,1)||!finite(x.date,0,8640000000000000)||typeof x.label!=='string'||x.label.length>200)fail();return {id:x.id,anchor:x.anchor,position:x.position,date:x.date,label:x.label};});});
 const r=map(readProgress,500,id,x=>{if(!plain(x)||!finite(x.percent,0,1)||!finite(x.updated,0,8640000000000000))fail();return {percent:x.percent,updated:x.updated};});
 const s=map(syllabusDone,2000,k=>{const a=k.split('|');return a.length===2&&a.every(id);},v=>{if(typeof v!=='boolean')fail();return v;});
 const data={readingTheme,fontSize,lineHeight,readingWidth,favorites:[...new Set(favorites)].sort(),bookmarks:b,readProgress:r,syllabusDone:s};
 if(new TextEncoder().encode(JSON.stringify(data)).length>120000)throw Error('Personal library sync exceeds the development size limit. Local data has not been changed.');
 return data;
}
export function encodePersonalLibrary(value){return JSON.stringify(cleanPersonalLibrary(value));}
export function decodePersonalLibrary(payload){if(typeof payload!=='string'||payload.length>120000)fail();return cleanPersonalLibrary(JSON.parse(payload));}
export function nextLibraryRevision(expected,actual){if(!Number.isSafeInteger(expected)||expected<0||expected!==actual)throw Error('Cloud revision changed. Reload cloud status before trying again.');return actual+1;}
