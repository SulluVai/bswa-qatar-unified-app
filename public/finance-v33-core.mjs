/* Pure V33 finance transition and projection helpers. No storage or network. */
export const FINANCE_KEY='BSWA_UNIT_V2::user-bswa-organization-v10::FINANCE';
export const COUNTER_KEY='BSWA_UNIT_V2::user-bswa-organization-v10::RECEIPT_COUNTERS';
export const financeCategories={income:['জনশক্তি এয়ানত','শুভাকাঙ্খী এয়ানত','ঊর্ধ্বতন এয়ানত (প্রদান)','বিবিধ আয়','অন্যান্য'],expense:['ঊর্ধ্বতন এয়ানত','প্রোগ্রাম ব্যয়','যাতায়াত','উপকরণ','অন্যান্য ব্যয়']};
const clean=(v,n)=>String(v??'').trim().slice(0,n);
const dateOK=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
export function normalizeDetails(input,type){
 const amountMinor=Number(input.amountMinor??Math.round(Number(input.amount)*100));
 const date=String(input.date||''),category=String(input.category||'');
 if(!dateOK(date))throw Error('Choose a valid date.');
 if(!Number.isSafeInteger(amountMinor)||amountMinor<1||amountMinor>99999999900)throw Error('Enter a positive amount in QAR (maximum two decimals).');
 if(!financeCategories[type]?.includes(category))throw Error('Choose a valid finance category.');
 const description=clean(input.description,180);if(description.length<2)throw Error('Enter a description.');
 const collectionMonth=clean(input.collectionMonth,7);if(collectionMonth&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(collectionMonth))throw Error('Choose a valid contribution month.');
 return {date,amountMinor,category,description,personId:type==='income'?clean(input.personId,180):'',party:clean(input.party,120),collectionMonth,method:['নগদ','ব্যাংক','অন্যান্য'].includes(input.method)?input.method:'অন্যান্য',reference:clean(input.reference,100),notes:clean(input.notes,1000),paid:type==='income'?true:input.paid===true};
}
export const exemptExpense=(type,details)=>type==='expense'&&details.category==='ঊর্ধ্বতন এয়ানত';
export const upstream=(type,unit,details)=>type==='expense'&&unit!=='main'&&details.category==='ঊর্ধ্বতন এয়ানত';
export const counterKey=(year,unit)=>`${year}|${unit}`;
export const receiptNo=(year,unit,seq)=>`${year}-${unit.toUpperCase()}-${String(seq).padStart(5,'0')}`;
export function receiptFloors(records,counters){
 const floors={};for(const row of counters){for(const [key,v] of Object.entries(row||{})){if(!/^\d{4}\|[a-z0-9-]{1,60}$/.test(key)||!Number.isSafeInteger(Number(v))||Number(v)<0||Number(v)>999999999)throw Error('Invalid historical receipt counter: '+key);floors[key]=Math.max(floors[key]||0,Number(v))}}
 const seen=new Set();for(const p of records){if(!p?.receiptNo)throw Error('Historical ledger has an unnumbered receipt. Resolve before activating.');const no=String(p.receiptNo).replace(/^BSWA-/i,'').toUpperCase(),m=/^(\d{4})-([A-Z0-9-]+)-(\d{5,})$/.exec(no);if(!m||seen.has(no)||m[2]!==String(p.unitId||'main').toUpperCase())throw Error('Historical receipt missing, duplicated or inconsistent: '+no);seen.add(no);const key=counterKey(m[1],String(p.unitId||'main'));floors[key]=Math.max(floors[key]||0,Number(m[3]));}return floors;
}
const union=(a,b)=>[...new Set([...a,...b])];
export function recipients(value,council,required=true){const ids=[...new Set(Array.isArray(value)?value:[])];if(ids.length>100||ids.some(x=>typeof x!=='string'||!Object.hasOwn(council,x))||required&&!ids.length)throw Error('Select at least one registered council member.');return ids}
function audit(before,after,actor,at){return {revision:after.revision,action:after.lastAction,actorUid:actor.uid,actorName:actor.name,at,reason:after.lastReason,fromStatus:before?.status||'',toStatus:after.status,beforeDetails:before?.details||{},afterDetails:after.details,beforeRecipients:before?.requestedApprovers||[],afterRecipients:after.requestedApprovers,beforeApproval:before?.approvedBy||'',afterApproval:after.approvedBy}}
export function createFinance({unit,type,details,requestedApprovers,selfApprove,receiptYear,receiptSequence,mirrorSequence=0,actor,council,at,eventId}){
 if(!['income','expense'].includes(type)||!actor.uid||!actor.canSubmit)throw Error('Finance edit permission required.');
 details=normalizeDetails(details,type);const isUpstream=upstream(type,unit,details);if(!Number.isSafeInteger(receiptSequence)||receiptSequence<1||isUpstream!==!!mirrorSequence)throw Error('Invalid receipt allocation.');
 const exempt=exemptExpense(type,details);if(type==='expense'&&!exempt&&selfApprove&&!actor.council)throw Error('Only a council member may self-approve.');
 const chosen=type==='expense'&&!exempt?recipients(requestedApprovers,council,!selfApprove):[],approved=type==='expense'&&!exempt&&selfApprove;
 const next={unitId:unit,type,requesterUid:actor.uid,requesterName:actor.name,createdAt:at,updatedAt:at,revision:1,receiptYear,receiptSequence,mirrorSequence,isUpstream,details,status:type==='income'?'posted':(approved||exempt)?'approved':'pending',requestedApprovers:chosen,notifyUids:type==='expense'?union([actor.uid],chosen):[actor.uid],approvedBy:approved?actor.uid:'',approvedName:approved?actor.name:'',approvedAt:approved?at:null,lastAction:type==='income'?'income':exempt?'exempt':approved?'selfApprove':'submit',lastReason:'',lastEventId:eventId,history:{}};
 next.history={[eventId]:audit(null,next,actor,at)};return next;
}
export function transitionFinance(before,{action,details,requestedApprovers,reason},actor,council,at,eventId){
 if(!before||before.status==='deleted')throw Error('This transaction is already deleted or does not exist.');
 if(Object.keys(before.history||{}).length>=80)throw Error('History limit reached. Contact Admin before making further changes.');
 const next={...before,revision:before.revision+1,updatedAt:at,lastAction:action,lastReason:clean(reason,500),lastEventId:eventId};
 const expense=before.type==='expense',requester=before.requesterUid===actor.uid,approver=actor.council===true;
 const edit=()=>{next.details=normalizeDetails(details,before.type);if(upstream(before.type,before.unitId,next.details)!==before.isUpstream)throw Error('An existing transfer cannot be changed into an ordinary transaction (or vice versa).')};
 const clearApproval=()=>{next.approvedBy='';next.approvedName='';next.approvedAt=null};
 if(action==='delete'){
  if(!(expense?actor.admin:actor.canSubmit)||!next.lastReason)throw Error('Authorized deletion and a reason are required.');next.status='deleted';
 }else if(!expense&&action==='editIncome'&&actor.canSubmit&&before.status==='posted'){edit()}
 else if(expense&&action==='edit'&&approver&&before.status==='pending'){edit()}
 else if(expense&&action==='approve'&&approver&&before.status==='pending'){next.status='approved';next.approvedBy=actor.uid;next.approvedName=actor.name;next.approvedAt=at}
 else if(expense&&action==='reject'&&approver&&before.status==='pending'){if(!next.lastReason)throw Error('A rejection reason is required.');next.status='rejected';clearApproval()}
 else if(expense&&action==='resubmit'&&before.status==='rejected'&&(approver||requester&&actor.canSubmit)){edit();next.requestedApprovers=recipients(requestedApprovers,council);next.notifyUids=union(before.notifyUids,next.requestedApprovers);next.status='pending';clearApproval()}
 else if(expense&&action==='markPaid'&&before.status==='approved'&&!before.details.paid&&(approver||requester&&actor.canSubmit)){next.details={...before.details,paid:true}}
 else if(expense&&action==='editApproved'&&(approver||requester&&actor.canSubmit&&exemptExpense(before.type,before.details)&&!before.approvedBy)&&before.status==='approved'){edit();const exempt=exemptExpense(before.type,next.details);next.requestedApprovers=exempt?[]:recipients(requestedApprovers,council);next.notifyUids=union(before.notifyUids,next.requestedApprovers);next.status=exempt?'approved':'pending';if(exempt)next.lastAction='editExempt';clearApproval()}
 else throw Error('This action is not allowed for your account or the current approval status.');
 if(!eventId||Object.hasOwn(before.history,eventId))throw Error('Invalid audit event ID.');next.history={...before.history,[eventId]:audit(before,next,actor,at)};return next;
}
const iso=x=>typeof x==='string'?x:x?.toDate?.().toISOString()||'';
export function projectFinance(rows,allowed,unitName){
 const out=[];for(const tx of rows){if(tx.status==='deleted')continue;const d=tx.details;const p={...d,id:'v33-'+tx.id,unitId:tx.unitId,type:tx.type,amount:d.amountMinor/100,receiptNo:receiptNo(tx.receiptYear,tx.unitId,tx.receiptSequence),createdAt:iso(tx.createdAt),updatedAt:iso(tx.updatedAt),approvalStatus:tx.status,approvedBy:tx.approvedBy,approvedName:tx.approvedName,approvedAt:iso(tx.approvedAt),requesterName:tx.requesterName,financeV33:true,paid:d.paid};delete p.amountMinor;
 // Cash ledger: only money actually received or spent. Unpaid requests are not cash movements.
 if(allowed(tx.unitId)&&(tx.type==='income'||d.paid))out.push(p);
 if(tx.isUpstream&&d.paid&&allowed('main'))out.push({...p,id:'upstream-'+p.id,unitId:'main',type:'income',internalTransfer:true,sourceTransactionId:p.id,receiptNo:receiptNo(tx.receiptYear,'main',tx.mirrorSequence),category:'ঊর্ধ্বতন এয়ানত (প্রদান)',description:'ঊর্ধ্বতন এয়ানত — '+unitName(tx.unitId),party:unitName(tx.unitId),personId:'',notes:'অভ্যন্তরীণ স্থানান্তর: '+p.id,collectionMonth:d.collectionMonth||d.date.slice(0,7)});
 }return out;
}
const titles={markPaid:['ব্যয় পরিশোধিত হয়েছে','Expense paid'],submit:['ব্যয় অনুমোদনের অনুরোধ','Expense approval requested'],resubmit:['ব্যয় পুনরায় দাখিল','Expense resubmitted'],editApproved:['পরিবর্তিত ব্যয়ের অনুমোদনের অনুরোধ','Reapproval requested'],edit:['ব্যয়ের তথ্য সংশোধন করা হয়েছে','Expense edited'],approve:['ব্যয় অনুমোদিত হয়েছে','Expense approved'],selfApprove:['ব্যয় অনুমোদিত হয়েছে','Expense approved'],reject:['ব্যয় প্রত্যাখ্যান করা হয়েছে','Expense rejected'],delete:['ব্যয় মুছে ফেলা হয়েছে','Expense deleted']};
export function financeNotices(rows,uid,readIds,language='bn'){
 const result=[];for(const tx of rows){if(tx.type!=='expense')continue;const h=Object.values(tx.history||{}).sort((a,b)=>a.revision-b.revision);for(let i=0;i<h.length;i++){const a=h[i],id=tx.id+'-'+(i+1),request=['submit','resubmit','editApproved'].includes(a.action),assigned=request&&a.afterRecipients.includes(uid),owner=tx.requesterUid===uid,deletedApprover=a.action==='delete'&&tx.approvedBy===uid;
  if(!(assigned||owner&&a.action!=='submit'||deletedApprover))continue;
  if(!titles[a.action])continue;const resolved=assigned&&(tx.status!=='pending'||h.slice(i+1).some(x=>['approve','selfApprove','reject','delete','resubmit','editApproved'].includes(x.action)));const text=titles[a.action][language==='en'?1:0];
  result.push({id:'finance-'+id,read:readIds.has(id)||resolved,title:text,detail:`${a.afterDetails.description} · QAR ${(a.afterDetails.amountMinor/100).toFixed(2)} · ${a.actorName}${a.reason?' · '+a.reason:''}${resolved?(language==='en'?' · Resolved':' · নিষ্পত্তি হয়েছে'):''}`,date:iso(a.at),source:'finance',financeId:tx.id});
 }}return result.sort((a,b)=>b.date.localeCompare(a.date));
}
