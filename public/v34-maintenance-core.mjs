export const ROSTER='BSWA_UNIT_V2::user-bswa-organization-v10::ROSTER';
export const DEFAULTS={allLocked:false,financeLocked:false,financeEpoch:'',financeResetAt:null,rosterEpoch:'',rosterResetAt:null};
export function nextMaintenance(prior,{action,allLocked,financeLocked,scope='',count=0},uid,id,at){
 const before={...DEFAULTS,...prior};const next={...DEFAULTS,allLocked:before.allLocked,financeLocked:before.financeLocked,financeEpoch:before.financeEpoch,financeResetAt:before.financeResetAt,rosterEpoch:before.rosterEpoch,rosterResetAt:before.rosterResetAt,updatedBy:uid,updatedAt:at,eventId:id,action,scope,count};
 if(action==='lock'){next.allLocked=!!allLocked;next.financeLocked=!!financeLocked;}
 else if(action==='finance-reset'){if(!before.financeLocked)throw Error('Enable finance maintenance first.');next.financeEpoch=id;next.financeResetAt=at;}
 else if(['roster-archive','roster-deactivate','roster-transfer'].includes(action)){if(!before.allLocked)throw Error('Enable system maintenance first.');next.rosterEpoch=id;next.rosterResetAt=at;}
 else throw Error('Unknown operation');return next;
}
export function bulkPlan({source,destination=[],sourceId,destId,action,includeSupporters=false,linkedIds=[],committeeIds=[],date,now}){
 if(!Array.isArray(source)||!Array.isArray(destination)||!sourceId||sourceId==='main')throw Error('Select a sub-unit.');
 if(!['roster-archive','roster-deactivate','roster-transfer'].includes(action))throw Error('Invalid bulk operation');
 if(source.some(p=>!p.id||p.unitId!==sourceId)||new Set(source.map(p=>p.id)).size!==source.length)throw Error('Source roster is inconsistent. Resolve it before maintenance.');
 const affected=source.filter(p=>!p.archivedAt&&(includeSupporters||p.category!=='wellwisher')&&(action!=='roster-deactivate'||p.active!==false&&p.status!=='inactive'));
 if(!affected.length)throw Error('No matching members.');const ids=new Set(affected.map(p=>p.id));
 if(action==='roster-transfer'){
  if(!destId||sourceId===destId||destination.some(p=>!p.id||p.unitId!==destId||ids.has(p.id)))throw Error('Invalid target or duplicate member IDs.');
  if(affected.some(p=>linkedIds.includes(p.id)||committeeIds.includes(p.id)||p.affiliations?.some(a=>!a.endDate||a.endDate>=date)))throw Error('Transfer blocked: linked accounts, committee assignments or active affiliations require individual reassignment first.');
  if(affected.some(p=>(p.movements||[]).some(m=>m.date>date)))throw Error('Future-dated membership movements exist. Review them first.');
  return {source:source.filter(p=>!ids.has(p.id)),destination:destination.concat(affected.map((p,i)=>({...p,unitId:destId,branch:'',responsibility:'',updatedAt:now,movements:[...(p.movements||[]),{date,seq:Date.parse(now)+i,fromUnit:sourceId,fromCategory:p.category,toUnit:destId,toCategory:p.category}]}))),count:affected.length};
 }
 if(action==='roster-archive'&&affected.some(p=>p.affiliations?.some(a=>!a.endDate||a.endDate>=date)))throw Error('Members with active affiliations in other units must be reassigned individually before archiving.');
 return {source:source.map(p=>ids.has(p.id)?{...p,active:false,updatedAt:now,...(action==='roster-archive'?{archivedAt:date}: {})}:p),destination,count:affected.length};
}
