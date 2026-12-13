"""Actual hub notification rendering, synthetic tickets and mocked transport. No Firebase or production data."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser')
for t in list(soup.find_all('script')):
 src=t.get('src')
 if src in ['./hub-cloud-bridge.js','./v35-history.js','./v37-search.js','./v37-global-search.js']:
  del t['src'];t.string=(root/src[2:]).read_text()
 elif src:t.decompose()
core=(root/'v37-support-notices-core.mjs').read_text().replace('export function ','function ')
logic=(root/'v37-support-notices.mjs').read_text().split("if(typeof window!==")[0].split('\n',1)[1].replace('export function ','function ')
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':390,'height':844},service_workers='block');p.route('**/*',lambda r:r.abort());p.goto('about:blank');p.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size}}});}''');p.set_content(str(soup),wait_until='domcontentloaded',timeout=10000)
 p.evaluate("BSWAHub._setIdentity({uid:'owner',username:'synthetic',role:'editor',access:{monthly:'edit',unit:'none',units:[]},details:{}})")
 p.add_script_tag(content=core+'\n'+logic+'''\nwindow.syntheticSession={uid:'owner',admin:false};window.syntheticRows=[{id:'ticket1',ownerUid:'owner',revision:2,reviewedBy:'admin',status:'resolved',updatedAt:{seconds:100},body:'PRIVATE SECRET'},{id:'ticket2',ownerUid:'other',revision:1,status:'open',updatedAt:{seconds:200}}];window.BSWA37SupportInbox=createSupportInbox({session:()=>syntheticSession,load:async()=>syntheticRows,changed:()=>window.dispatchEvent(new Event('bswa-global-notices-changed'))});''')
 p.evaluate('BSWA37SupportInbox.refresh(true)');p.locator('#hubNotificationCount').wait_for(state='visible');assert p.locator('#hubNotificationCount').inner_text()=='1';p.locator('#hubNotificationsButton').click();p.locator('#hubV5NoticesList article').wait_for();assert 'PRIVATE SECRET' not in p.locator('#hubV5NoticesList').inner_text();assert p.locator('#hubV5NoticesList article').count()==1
 p.locator('#hubV5NoticesList article button').last.click();assert p.locator('#hubNotificationCount').is_hidden();p.evaluate('syntheticRows[0].revision=3;BSWA37SupportInbox.refresh(true)');p.locator('#hubNotificationCount').wait_for(state='visible');p.locator('#hubV5NoticesList article button').first.click();assert p.locator('#v36HelpCenter').evaluate('e=>e.open');p.locator('#v36HelpCenter [data-close]').click()
 p.evaluate("syntheticSession={uid:'other',admin:false};window.dispatchEvent(new Event('bswa-global-notices-changed'))");assert p.locator('#hubNotificationCount').is_hidden();p.locator('#hubNotificationsButton').click();assert p.locator('#hubV5NoticesList article').count()==0;b.close()
print('PASS Dev12 actual hub badge, private text exclusion, mark read, new revision, Help Center navigation and account isolation (mock transport)')
