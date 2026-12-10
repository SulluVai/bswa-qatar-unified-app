"""UI-only mock workflow; no Firebase network access."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/*',lambda r:r.abort());p.set_content('<html lang="en"><body></body></html>')
 p.evaluate('''()=>{window.__rows=[];window.__submitted=null;window.__admin=false;window.__uid='r';window.__council={c1:'Member One',c2:'Member Two'};window.BSWAHub={current:()=>({uid:__uid,role:__admin?'admin':'editor'}),unitRegistry:()=>[{id:'main',name:'General'}],listAccounts:()=>[{id:'c1',username:'c1'},{id:'c2',username:'c2'}],listDirectory:()=>[]};window.BSWAFinance={state:()=>({active:true,ready:true,councilReady:true}),council:()=>__council,actor:()=>({uid:__uid,canSubmit:true,council:__uid in __council,admin:__admin}),rows:()=>__rows,submit:async x=>{window.__submitted=x;const row={id:'test',type:'expense',unitId:'main',requesterUid:__uid,requesterName:'Requester',details:{...x,amountMinor:x.amount*100},status:x.selfApprove?'approved':'pending',requestedApprovers:x.requestedApprovers,revision:1,history:{},approvedBy:x.selfApprove?__uid:'',approvedName:x.selfApprove?__council[__uid]:''};__rows.push(row);return row},change:async(id,rev,x)=>{const r=__rows.find(y=>y.id===id);r.status=x.action==='approve'?'approved':r.status;r.approvedBy=__uid;r.approvedName=__council[__uid];r.revision++;return r}};window.confirm=()=>true}''')
 p.add_script_tag(content=(root/'public/finance-v33-ui.js').read_text());p.evaluate("BSWAFinanceUI.openNew({unitId:'main',date:'2026-12-07',category:'প্রোগ্রাম ব্যয়',description:'Test expense',amount:100,paid:false})")
 assert p.locator('[name=requestedApprovers]').count()==2
 p.locator('[data-approval-all]').check();assert p.locator('[name=requestedApprovers]:checked').count()==2
 assert p.locator('[name=selfApprove]').count()==0
 p.locator('#v33ExpenseForm button[type=submit]').click();p.wait_for_timeout(200)
 assert p.evaluate('__submitted.requestedApprovers')==['c1','c2'];assert p.locator('[data-finance-action="approve"]').count()==0
 p.evaluate("__uid='c2';BSWAFinanceUI.openRecord('test')");p.locator('[data-finance-action="approve"]').click();p.wait_for_timeout(150);assert 'Member Two' in p.locator('#v33ExpenseDialog').inner_text();assert p.locator('[data-finance-action="approve"]').count()==0
 assert p.locator('[data-finance-action="markPaid"]').count()==1;assert p.locator('[data-finance-action="delete"]').count()==0
 p.evaluate("__admin=true;BSWAFinanceUI.openRecord('test')");assert p.locator('[data-finance-action="delete"]').count()==1
 assert not errors,errors;b.close();print('PASS mocked expense form: select all, submission, council approval, approver display, mark-paid and admin deletion permissions (UI only)')
