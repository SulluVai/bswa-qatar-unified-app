import {receiptKey,receiptSnapshot} from './v37-receipt-core.mjs';
// Only finance rows already visible to the current signed-in account; no broad queries.
export function receiptCandidates(rows,session,max=60){
 if(!session?.uid||!session.personId)return {items:[],omitted:0};
 const map=new Map();for(const t of rows||[]){try{const s=receiptSnapshot(t);if(s.epoch!==session.epoch)continue;const receiver=t.requesterUid===session.uid,contributor=s.personId===session.personId;if(!receiver&&!contributor)continue;const key=receiptKey(t.id,t.lastEventId);map.set(key,{key,receiver,contributor,date:s.date,revision:s.revision});}catch{}}
 const list=[...map.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date))||a.key.localeCompare(b.key));return {items:list.slice(0,max),omitted:Math.max(0,list.length-max)};
}
export function receiptNotice(candidate,record,uid,seen,lang='bn'){
 const en=lang==='en';let kind='';if(!record&&candidate.receiver)kind='receiver';else if(record?.receiver&&candidate.contributor&&!record.contributor)kind='contributor';else if(record?.receiver?.actorUid===uid&&candidate.receiver&&record.contributor)kind='completed';if(!kind)return null;
 const id=`receipt:${kind}:${candidate.key}`;const labels={receiver:['রসিদ নিশ্চিতকরণ বাকি','Receipt confirmation pending'],contributor:['এয়ানত নিশ্চিত করুন','Confirm your contribution'],completed:['রসিদ নিশ্চিতকরণ সম্পন্ন','Receipt confirmation completed']};return {id,source:'v37-receipt',receiptKey:candidate.key,receiptReceiver:kind==='receiver',title:labels[kind][en?1:0],detail:en?'Open the current receipt to review.':'বর্তমান রসিদ খুলে যাচাই করুন।',date:candidate.date,read:seen.has(id)};
}
