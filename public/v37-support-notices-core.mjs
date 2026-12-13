// Derived notifications: no ticket body, reply, subject or personal identifiers in the inbox.
export function supportNotices(rows,uid,admin,seen,lang='bn'){
 if(!uid||!Array.isArray(rows))return [];
 const en=lang==='en',out=[];
 for(const r of rows){
  if(!r||typeof r.id!=='string'||!Number.isSafeInteger(r.revision)||r.revision<1)continue;
  const own=r.ownerUid===uid&&r.revision>1&&!!r.reviewedBy;
  const review=admin&&['open','in_review'].includes(r.status)&&r.ownerUid!==uid;
  if(!own&&!review)continue;
  const id=`support:${own?'owner':'admin'}:${r.id}:${r.revision}`;
  const date=r.updatedAt?.toDate?.()||new Date((r.updatedAt?.seconds||0)*1000);
  const states={open:['নতুন','Open'],in_review:['পর্যালোচনাধীন','In review'],resolved:['সমাধান হয়েছে','Resolved'],closed:['বন্ধ','Closed']};
  if(!states[r.status]||!Number.isFinite(date.getTime()))continue;
  out.push({id,source:'v37-support',title:r.type==='book_request'?(own?(en?'Book request updated':'বইয়ের অনুরোধ হালনাগাদ হয়েছে'):(en?'Book request awaiting review':'বইয়ের অনুরোধ পর্যালোচনার অপেক্ষায়')):own?(en?'Support request updated':'সহায়তা অনুরোধ হালনাগাদ হয়েছে'):(en?'Support request awaiting review':'সহায়তা অনুরোধ পর্যালোচনার অপেক্ষায়'),detail:states[r.status][en?1:0],date:date.toISOString(),read:seen.has(id),supportAdmin:!own});
 }
 return out.sort((a,b)=>b.date.localeCompare(a.date));
}
