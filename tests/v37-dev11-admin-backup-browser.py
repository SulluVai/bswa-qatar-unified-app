"""Synthetic browser test of admin export: no Firebase or live records."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]/'public'
core=(root/'v37-library-sync-core.mjs').read_text().replace('export function ','function ')
bc=re.sub(r'^import .*?;\n','',(root/'v37-backup-core.mjs').read_text(),flags=re.M).replace('export function ','function ').replace('export const ','const ')
admin=re.sub(r'^import .*?;\n','',(root/'admin-backup.mjs').read_text(),flags=re.M)
mock='''const event='a'.repeat(32),rows={accounts:[{id:'admin',data:{uid:'admin'}}],configuration:[{id:'financeV33',data:{active:true}},{id:'v34Maintenance',data:{financeEpoch:'e'}}],financeV33Transactions:[{id:'tx',data:{type:'income',status:'posted',epoch:'e',lastEventId:event,details:{paid:true,category:'জনশক্তি এয়ানত'}}}],v37SupportTickets:[{id:'ticket',data:{ownerUid:'reader'}}],v37HelpArticles:[{id:'article',data:{status:'draft'}}],v37LibraryManagers:[{id:'manager',data:{active:true}}],v37LibraryDrafts:[{id:'draft',data:{title:'Synthetic title'}}],v37LibraryPublished:[{id:'published',data:{status:'published'}}],v37LibraryPersonal:[{id:'other-owner',data:{payload:'private'}}]};
const collection=(db,...p)=>p.join('/'),doc=(db,...p)=>p.join('/'),query=(c,...args)=>c,orderBy=()=>null,documentId=()=>null,limit=()=>null,startAfter=()=>null;
const getDocsFromServer=async p=>({docs:(rows[p]||[]).map(x=>({id:x.id,data:()=>x.data}))});
const getDocFromServer=async p=>{if(p==='configuration/financeV33')return {exists:()=>true,data:()=>({active:true})};if(p==='v37ReceiptConfirmations/tx/versions/'+event)return {exists:()=>true,data:()=>({snapshot:{revision:1}})};throw Error('unexpected document read '+p);};
window.BSWA_FIREBASE_CONFIG={projectId:'demo-bswa-v33'};window.BSWAHub={current:()=>({role:'admin'}),unitRegistry:()=>[]};window.BSWACloud={ready:true,getDatabase:()=>({}),getUser:()=> 'admin'};window.BSWAFinance={state:()=>({active:true})};
const mem=new Map([['bswa_v37_dev2_library_other-owner','private history'],['BSWA_TEST','ordinary setting']]);Object.defineProperty(window,'localStorage',{value:{getItem:k=>mem.get(k)||null,key:i=>[...mem.keys()][i],get length(){return mem.size}}});'''
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page();p.goto('about:blank');p.set_content('<dialog id="portalAuthDialog"><div class="portal-dialog-inner"></div></dialog><div id="hubV6AdminSettings"></div>');p.add_script_tag(content=mock+'\n'+core+'\n'+bc+'\n'+admin);p.evaluate("document.getElementById('v13BackupDialog').showModal();document.getElementById('v13IncludeBrowser').checked=true;")
 with p.expect_download(timeout=10000) as dl:p.locator('#v13BackupNow').click()
 data=json.loads(Path(dl.value.path()).read_bytes());paths={x['path'] for x in data['documents']};assert 'v37SupportTickets/ticket' in paths and 'v37ReceiptConfirmations/tx/versions/'+'a'*32 in paths;assert all(any(p.startswith(c+'/') for p in paths) for c in ['v37LibraryManagers','v37LibraryDrafts','v37LibraryPublished','v37SupportTickets','v37HelpArticles']);assert not any(p.startswith('v37LibraryPersonal/') for p in paths);assert data['browser']=={'BSWA_TEST':'ordinary setting'};assert any('Historical receipt versions' in x for x in data['limitations']);b.close()
 print('PASS synthetic operational backup export of five V37 administrative collections and current receipts; private reading state excluded')
