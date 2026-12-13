// Complete bounded reads; never silently return the first page as a complete collection.
export async function collectPages(fetchPage,{pageSize=100,maxRecords=2000,check=()=>{}}={}){
 if(!Number.isSafeInteger(pageSize)||pageSize<1||!Number.isSafeInteger(maxRecords)||maxRecords<pageSize)throw Error('Invalid page limits.');
 const rows=[],ids=new Set();let cursor=null;
 while(true){check();const docs=await fetchPage(cursor,pageSize);check();if(!Array.isArray(docs)||docs.length>pageSize)throw Error('Invalid collection page.');
 for(const d of docs){if(!d?.id||ids.has(d.id))throw Error('Collection changed while loading. Reload.');ids.add(d.id);rows.push(d);if(rows.length>maxRecords)throw Error('Collection exceeds safe display limit. Refine the scope; no partial list shown.');}
 if(docs.length<pageSize)return rows;cursor=docs.at(-1);
 }
}
