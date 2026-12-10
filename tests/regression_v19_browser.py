from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'public/index.html').read_text(),'html.parser')
for tag in list(soup.find_all('script')):
 if tag.get('src')=='./hub-cloud-bridge.js':del tag['src'];tag.string=(root/'public/hub-cloud-bridge.js').read_text()
 elif tag.get('src'):tag.decompose()
errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1440,'height':1000})
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('about:blank')
 page.evaluate('''() => {const mem=new Map();const fake={getItem:k=>mem.has(String(k))?mem.get(String(k)):null,setItem:(k,v)=>mem.set(String(k),String(v)),removeItem:k=>mem.delete(String(k)),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]||null,get length(){return mem.size}};Object.defineProperty(window,'localStorage',{value:fake,configurable:true});Object.defineProperty(window,'sessionStorage',{value:fake,configurable:true});}''')
 page.set_content(str(soup),wait_until='domcontentloaded',timeout=45000)
 # V19: Home calendar month picker replaces duplicate arrows.
 assert page.locator('#calendarPrev').is_hidden() and page.locator('#calendarNext').is_hidden()
 assert page.locator('#calendarPeriodPicker').is_visible()
 page.locator('#calendarPeriodPicker').fill('2027-01')
 assert page.locator('#calendarPeriodPicker').input_value()=='2027-01'
 print('PASS Home calendar month/year picker')
 # V19: month arrows hidden in both modules and selectors retain functionality
 for mod in ['unit','monthly']:
  page.evaluate('(mod)=>location.hash="#app="+mod',mod)
  page.wait_for_timeout(400)
  frame=next(f for f in page.frames if f.parent_frame)
  ids=('prevMonth','nextMonth') if mod=='unit' else ('prevMonthBtn','nextMonthBtn')
  for id in ids:assert frame.locator('#'+id).is_hidden(),(mod,id)
  assert frame.locator('#monthSelect').is_visible(),mod
  print('PASS month UI',mod)
 # Searchable permission manager UI rendering with fake data
 page.evaluate('''() => {window.BSWAHub._setIdentity({uid:'DEV_ADMIN',username:'admin-test',role:'admin',access:{monthly:'edit',unit:'edit',units:['*']},details:{},detailsRev:0});}''')
 page.evaluate('document.getElementById("bswaAclLauncher").click()')
 assert page.locator('#bswaAclDialog').evaluate('(el)=>el.open')
 assert page.locator('#bswaAclSearch').count()==1
 assert page.locator('#bswaAclUsers [data-v19-acl-id]').count()>=1
 assert page.locator('#bswaAclRows [data-acl-account]').count()==1
 print('PASS searchable ACL list / one account panel')
 page.locator('#bswaAclClose').click()
 # Unit supporter field test via UI, seeded user with global admin access
 page.evaluate('location.hash="#app=unit"');page.wait_for_timeout(400)
 frame=next(f for f in page.frames if f.parent_frame)
 frame.locator('[data-nav="people"]').first.evaluate('(e)=>e.click()')
 # Determine controls: allow click first create button
 frame.locator('[data-roster-view="wellwisher"]').click()
 frame.locator('#addPerson').click()
 assert frame.locator('#person_monthlyPromisedAmount').count()==1,'Supporter pledge input missing'
 assert frame.locator('#personForm [name=responsibility]').count()==0,'Supporter role should be removed'
 frame.locator('#person_fullName').fill('পরীক্ষামূলক শুভাকাঙ্খী')
 frame.locator('#person_monthlyPromisedAmount').fill('125.50')
 frame.locator('#personForm button[type=submit]').first.evaluate('(e)=>e.click()')
 page.wait_for_timeout(250)
 records=page.evaluate('JSON.parse(BSWAHub.storageFor("unit").getItem(BSWAHub._sharedPrefix+"ROSTER")||"[]")')
 matching=[p for p in records if p.get('fullName')=='পরীক্ষামূলক শুভাকাঙ্খী']
 assert len(matching)==1,matching
 assert matching[0]['monthlyPromisedAmount']==125.5,matching[0]
 assert matching[0]['category']=='wellwisher' and not matching[0]['responsibility']
 print('PASS supporter create + monthly promise saved, no responsibility')
 assert not errors,errors
 print('PASS no JS console pageerrors')
 browser.close()
