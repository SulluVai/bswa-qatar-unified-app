// Allowlisted projections only. No browser storage, account details, ticket bodies or private reading state.
const text=(v,n=160)=>typeof v==='string'?v.trim().slice(0,n):'';
const types={ROSTER:'member',PROGRAMS:'programme',COMMITTEE:'committee'};
export function unitSearchRecords(docs,scope){
 const rows=[];for(const d of docs){if(d.deleted||typeof d.key!=='string'||!d.key.startsWith('BSWA_UNIT_V2::user-bswa-organization-v10::'))continue;
 const kind=d.key.split('::').at(-1),type=types[kind];if(!type||typeof d.payload!=='string')continue;
 const a=JSON.parse(d.payload);if(!Array.isArray(a))throw Error('Invalid unit record');
 for(const r of a){if(!r||r.archivedAt||String(r.unitId||(kind==='ROSTER'?r.branch:'')||'main')!==scope)continue;
 const title=text(kind==='ROSTER'?r.fullName||r.englishName:kind==='PROGRAMS'?r.title||r.category:r.fullName||r.name||r.role);if(!title)continue;
 rows.push({type,title,extra:text(kind==='ROSTER'?r.englishName:kind==='PROGRAMS'?r.date:r.role),scope,keywords:text(kind==='PROGRAMS'?r.category:kind==='ROSTER'?r.englishName:r.role),page:kind==='ROSTER'?'people':kind==='PROGRAMS'?'programs':'committee'});
 }}return rows;
}
export function financeSearchRecords(docs,scope,epoch){return docs.filter(r=>r&&r.unitId===scope&&String(r.epoch||'')===epoch&&r.status!=='deleted'&&Number.isSafeInteger(r.receiptSequence)&&r.receiptSequence>0).map(r=>({type:'finance',title:`${r.receiptYear}-${scope.toUpperCase()}-${String(r.receiptSequence).padStart(5,'0')}`,extra:text(r.details?.date),scope,keywords:text(r.details?.category),page:'finance'}));}
export function publicSearchRecords(docs,type){if(!['book','help'].includes(type))throw Error('Invalid search source');return docs.filter(r=>r.status==='published').flatMap(r=>{const title=text(r.title||r.titleBn||r.titleEn);return title?[{type,title,extra:text(r.author||r.category),keywords:text(r.titleEn||r.category),scope:'',page:type==='book'?'library':'help'}]:[]});}
// Session guard evaluated before and after each awaited read. No stale async results.
export async function loadSearchSources({session,readUnits,readFinance,readBooks,readHelp,check=()=>{},max=10000}){
 const assert=()=>{check();if(!session())throw Error('Search authorization changed');};assert();const rows=[];const add=a=>{rows.push(...a);if(rows.length>max)throw Error('Record search exceeds safe limit; search within individual modules.');};
 const initial=session();for(const scope of initial.scopes){assert();const u=await readUnits(scope);assert();add(unitSearchRecords(u,scope));if(initial.finance){const f=await readFinance(scope);assert();add(financeSearchRecords(f,scope,initial.epoch));}}
 const b=await readBooks();assert();add(publicSearchRecords(b,'book'));const h=await readHelp();assert();add(publicSearchRecords(h,'help'));return rows;
}
