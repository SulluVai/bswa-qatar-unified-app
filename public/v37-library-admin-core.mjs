// Development catalogue metadata only; never embed original book text or media.
const fields=['kind','title','author','category','details','status'];
const text=(x,n,required=false)=>{if(typeof x!=='string'||x.length>n||(required&&!x.trim()))throw Error('Invalid draft field.');return x.trim();};
export function cleanLibraryDraft(d){
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length!==fields.length||!fields.every(k=>Object.hasOwn(d,k))||!['book','syllabus'].includes(d.kind)||!['draft','archived'].includes(d.status))throw Error('Invalid library draft.');
 return {kind:d.kind,title:text(d.title,240,true),author:text(d.author,240),category:text(d.category,120),details:text(d.details,8000),status:d.status};
}
export function draftRevision(expected,actual){if(!Number.isSafeInteger(expected)||expected<0||expected!==actual)throw Error('Draft revision changed. Reload before saving.');return actual+1;}
