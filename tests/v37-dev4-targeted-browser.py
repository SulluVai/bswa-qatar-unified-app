"""Isolated browser test; no external network, real Firebase, or production records."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import fitz, tempfile, json, re, base64
root=Path(__file__).resolve().parents[1]
if not (root/'public').exists():root=next(Path('/tmp/bswa32').glob('BSWA*'))
# Test-only hook for the IIFE-scoped unit state; never included in deployed sources.
unit=next((root/'developer').glob('*Unit*.html')).read_text()
anchor='syncUpstreamTransfer();ensureReceiptNumbers();\n})();'
assert anchor in unit
unit=unit.replace(anchor,"window.__v37Test={printProgram:v37ProgrammeMarkup,printFinance:v37FinanceMarkup,seedFinance:()=>{selectedScope='main';for(let i=0;i<35;i++){let id='v37-person-'+i;people.push({...personBlank(),id,fullName:'Synthetic '+i,unitId:'main',category:'member',active:true,monthlyPledges:{['main|'+selectedMonthKey()]:100}});if(i===0)financeEntries.push({...financeBlank(),id:'synthetic-tx',personId:id,unitId:'main',date:selectedMonthKey()+'-01',collectionMonth:selectedMonthKey(),amount:120,type:'income'})}financePeopleSearch='Synthetic';},scope:()=>selectedScope};window.__v35Test={snapshot:v35ApprovalSnapshot,valid:v35ValidApprovals,scope:()=>selectedScope,approval:()=>{selectedScope='main';setTab('report');const state=v35ApprovalState();const snap=v35ApprovalSnapshot();state.context=v35ApprovalContext();state.loaded=true;state.rows=[{active:true,snapshot:snap,actorName:'Synthetic editor',memberIdentity:{fullName:'Synthetic editor',unitId:'main',unitName:'Main',responsibility:'Reviewer',category:'member'},actorUid:'TEST_ADMIN',comment:'Reviewed'}];const before=printReport().includes('Synthetic editor');record.report.otherNotes='Changed synthetic notes';return {before,after:printReport().includes('Synthetic editor'),bytes:snap.length}}};window.__v34Test={go:(scope)=>{selectedScope=scope;rosterUnitFilter=scope;setTab('finance');editFinance('new')},people:()=>{selectedScope='main';rosterUnitFilter='main';people.push({...personBlank(),id:'test34',fullName:'Test Member',phone:'55512345, +974 55567890',unitId:'main',category:'member',active:true});setTab('people')}};window.__v33Test={rows:v33Rows,print:printReport,legacy:(k,data)=>{pathSet(record.report,'meetings.'+k,data);renderTab()},old:()=>record.report.meetings.generalMeeting.count,seed:()=>{const d=year+'-'+String(month+1).padStart(2,'0')+'-14';for(const [id,entryType,status,category,actual] of [['a','program','completed','সাধারণ সভা',20],['b','program','completed','সাধারণ সভা',25],['c','program','planned','সাধারণ সভা',50],['d','holiday','completed','সাধারণ সভা',90],['e','program','completed','কুরআন ক্লাস','']])programs.push({...programBlank(),id:'v33-'+id,date:d,entryType,status,category,actual,unitId:selectedScope});setTab('report')}};"+anchor,1)
html=(root/'public/index.html').read_text();html=re.sub(r"(const MODULES=\{monthly:'[^']*',unit:')[^']*('\};)",lambda m:m[1]+base64.b64encode(unit.encode()).decode()+m[2],html,count=1)
soup=BeautifulSoup(html,'html.parser')
for tag in list(soup.find_all('script')):
 if tag.get('src')=='./hub-cloud-bridge.js':del tag['src'];tag.string=(root/'public/hub-cloud-bridge.js').read_text()
 elif tag.get('src')=='./v35-history.js':del tag['src'];tag.string=(root/'public/v35-history.js').read_text()
 elif tag.get('src') in ['./v37-search.js','./v37-library-preview.js','./v37-global-search.js']:
  path=tag['src'];del tag['src'];tag.string=(root/'public'/path.removeprefix('./')).read_text()
 elif tag.get('src'):tag.decompose()
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':900},service_workers='block');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 page.goto('about:blank');page.evaluate('''()=>{const mem=new Map();const fake={getItem:k=>mem.has(String(k))?mem.get(String(k)):null,setItem:(k,v)=>mem.set(String(k),String(v)),removeItem:k=>mem.delete(String(k)),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]||null,get length(){return mem.size}};Object.defineProperty(window,'localStorage',{value:fake});localStorage.setItem('BSWA_UNIT_V2::org-units',JSON.stringify([{id:'wakra-a',name:'Wakra A'},{id:'doha',name:'Doha'}]));}''')
 page.set_content(str(soup),wait_until='domcontentloaded',timeout=8000);page.wait_for_timeout(400);print("Initial browser errors:",errors);page.set_default_timeout(12000)

 admin={'uid':'TEST_ADMIN','username':'test','role':'admin','access':{'monthly':'edit','unit':'edit','units':['*']},'details':{}}
 page.evaluate('(a)=>BSWAHub._setIdentity(a)',admin)
 page.evaluate('location.hash="#app=monthly"');page.wait_for_timeout(450);frame=page.frame_locator('#hubModuleFrame')
 frame.locator('html.v37-native-personal').wait_for(state='attached')
 assert frame.locator('.hero-emblem').is_hidden()
 page.locator('#hubSettingsButton').click();page.locator('#hubV5SettingsDialog [data-hub-theme=dark]').click();page.locator('#hubV5SettingsDialog [data-hub-v5-close]').click();frame.locator('html[data-theme=dark]').wait_for(state='attached')
 contrast=frame.locator('#todayBtn').evaluate("""e=>{const rgb=s=>s.match(/[0-9.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4),l=s=>rgb(s).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0),c=getComputedStyle(e),a=l(c.color),b=l(c.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}""")
 assert contrast>=4.5,contrast
 print('PASS Dev4 dark period toolbar contrast',round(contrast,2))
 page.locator('#hubSettingsButton').click();page.locator('#hubV5SettingsDialog [data-hub-theme=light]').click();page.locator('#hubV5SettingsDialog [data-hub-v5-close]').click()
 page.evaluate('location.hash="#app=unit"');page.wait_for_timeout(450);f=next(x for x in page.frames if x.parent_frame);f.locator('[data-nav=plan]').first.evaluate('(e)=>e.click()');assert f.locator('#plan .v37-plan-program-table').count()==1
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(100)
 assert f.locator('#plan .v37-plan-program-table tbody tr').first.evaluate("e=>getComputedStyle(e).display")=='grid'
 print('PASS mobile plan cards')
 page.evaluate("BSWA36.help('unit')");page.locator('#v36HelpCenter input').fill('Unit Monthly Plan');assert page.locator('#v36HelpCenter details').count()>0
 page.locator('#v36HelpCenter [data-close]').click();page.evaluate("BSWA36.help('')");page.locator('#v36HelpCenter input').fill('Smart Search');assert page.locator('#v36HelpCenter details').count()>0
 print('PASS Dev4 new bilingual guide search (English query)')
 assert not errors, errors
 browser.close()
