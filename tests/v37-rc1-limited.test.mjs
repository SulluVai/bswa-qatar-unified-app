import assert from 'node:assert/strict';
import {v37ExtendedBackupEnabled} from '../public/v37-backup-core.mjs';
import {readFileSync} from 'node:fs';
const local={hostname:'localhost',search:'?emulator=1'};
assert(v37ExtendedBackupEnabled(local,true,'demo-bswa-v33'));
for(const [l,e,p] of [[{...local,hostname:'bswa-a739f.web.app'},true,'demo-bswa-v33'],[local,false,'demo-bswa-v33'],[local,true,'bswa-a739f'],[{...local,search:''},true,'demo-bswa-v33']])assert(!v37ExtendedBackupEnabled(l,e,p));
const backup=readFileSync(new URL('../public/admin-backup.mjs',import.meta.url),'utf8');assert(backup.includes('...(extended?V37_ADMIN_EXPORT_COLLECTIONS:[])'));assert(backup.includes('if(extended)for(const row'));assert(backup.includes('V36-compatible operational collections'));
console.log('PASS V36-compatible production backup scope; V37-only collection/confirmation reads gated (isolated + source checks)');
// Run actual backup() implementation against mock reads that deny all V37 cloud paths on production.
import vm from 'node:vm';
import {V37_ADMIN_EXPORT_COLLECTIONS,currentReceiptExportPath} from '../public/v37-backup-core.mjs';
const body=backup.slice(backup.indexOf('async function backup(){'),backup.indexOf('/* V30: independent'));
for(const demo of [false,true]){
 const reads=[],downloads=[],messages=[];const event='a'.repeat(32);const tx={path:'financeV33Transactions/tx',data:{type:'income',status:'posted',epoch:'e',lastEventId:event,details:{paid:true,category:'জনশক্তি এয়ানত'}}};
 const rows={accounts:[{path:'accounts/admin',data:{uid:'admin'}}],configuration:[{path:'configuration/v34Maintenance',data:{financeEpoch:'e'}}],financeV33Transactions:[tx]};
 const project=demo?'demo-bswa-v33':'bswa-a739f';const ctx={cloud:()=>({db:{},uid:'admin'}),busy:false,H:{unitRegistry:()=>[]},window:{location:{hostname:demo?'localhost':'bswa-a739f.web.app',search:demo?'?emulator=1':''},BSWA_USE_EMULATORS:demo},PROJECT:project,V37_ADMIN_EXPORT_COLLECTIONS,currentReceiptExportPath,v37ExtendedBackupEnabled,readCollection:async(db,p)=>{reads.push(p);if(!demo&&p.startsWith('v37'))throw Error('Production V36 rules deny '+p);return rows[p]||[];},doc:(db,...p)=>p.join('/'),getDocFromServer:async p=>{reads.push(p);if(p.startsWith('v37')&&!demo)throw Error('Production V36 rules deny '+p);return {exists:()=>true,data:()=>p==='configuration/financeV33'?{active:true}:{snapshot:{revision:1}}};},v30CountPersonal:()=>({}),stamp:()=> 'test',download:(name,x)=>downloads.push(x),message:x=>messages.push(x),$:()=>({checked:false}),console:{error:()=>{}},Date};
 vm.createContext(ctx);await vm.runInContext(body+'\nbackup()',ctx);assert.equal(downloads.length,1,messages.join(';'));assert.equal(reads.some(x=>x.startsWith('v37')),demo);assert.equal(downloads[0].documents.some(x=>x.path.startsWith('v37ReceiptConfirmations/')),demo);assert(downloads[0].documents.some(x=>x.path===tx.path));
}
console.log('PASS operational backup mock integration: V36 production denies V37 reads but export completes; emulator includes current confirmations');
