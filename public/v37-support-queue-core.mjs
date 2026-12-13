import {SUPPORT_TYPES,SUPPORT_STATES} from './v37-help-core.mjs';
// Filters already-authorized administrative results, never fetches other records.
export function filterSupportQueue(rows,{status='all',type='all',query=''}={}){
 if(!Array.isArray(rows)||!['all',...SUPPORT_STATES].includes(status)||!['all',...SUPPORT_TYPES].includes(type)||typeof query!=='string')throw Error('Invalid queue filters.');
 const q=query.trim().normalize('NFKC').toLowerCase();
 return rows.filter(r=>r&&SUPPORT_STATES.includes(r.status)&&SUPPORT_TYPES.includes(r.type)&&typeof r.subject==='string'&&(status==='all'||r.status===status)&&(type==='all'||r.type===type)&&(!q||r.subject.normalize('NFKC').toLowerCase().includes(q)));
}
