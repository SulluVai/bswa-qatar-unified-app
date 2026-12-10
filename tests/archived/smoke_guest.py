from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).parents[1]/'public';soup=BeautifulSoup((root/'index.html').read_text(),'html.parser')
for tag in list(soup.find_all('script')):
 if tag.get('src')=='./hub-cloud-bridge.js':del tag['src'];tag.string=(root/'hub-cloud-bridge.js').read_text()
 elif tag.get('src'):tag.decompose()
html=str(soup)
errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':850})
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('about:blank')
 page.evaluate('''() => {const mem=new Map();const fake={getItem:k=>mem.has(String(k))?mem.get(String(k)):null,setItem:(k,v)=>mem.set(String(k),String(v)),removeItem:k=>mem.delete(String(k)),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]||null,get length(){return mem.size}};Object.defineProperty(window,'localStorage',{value:fake,configurable:true});Object.defineProperty(window,'sessionStorage',{value:fake,configurable:true});}''')
 page.set_content(html,wait_until='domcontentloaded',timeout=45000)
 page.wait_for_timeout(450)
 assert page.evaluate('typeof BSWAHub')=='object'
 assert page.evaluate('BSWAHub.current()') is None
 assert page.locator('#portalAuthForm input[type="email"]').count()==1
 assert page.locator('#portalAuthForm input[name="confirm"]').count()==1
 page.evaluate('location.hash="#app=monthly"')
 page.wait_for_timeout(750)
 assert 'রিপোর্ট' in page.evaluate("document.querySelector('#hubModuleFrame')?.contentDocument?.body?.innerText?.slice(0,1500)")
 page.evaluate('location.hash="#app=unit"')
 page.wait_for_timeout(750)
 body=page.evaluate("document.querySelector('#hubModuleFrame')?.contentDocument?.body?.innerText?.slice(0,1500)")
 print('UNIT text',body[:130].replace('\n',' '))
 # verify directory code in live iframe
 assert page.evaluate("document.querySelector('#hubModuleFrame').contentDocument.documentElement.outerHTML.includes('bloodGroup')")
 page.evaluate("BSWAHub._setIdentity({uid:'TESTUSER',username:'testmember',email:'x@sample.org',role:'editor',access:{monthly:'edit',unit:'none',units:[]},details:{},detailsRev:0})")
 page.wait_for_timeout(500)
 fields=page.locator('#hubProfileForm [name]')
 print('profile fields',fields.count(),fields.evaluate_all('(els)=>els.map(x=>x.name)'))
 assert fields.count()==20
 assert page.locator('#hubProfileForm [name="firstName"]').count()==0
 assert page.locator('#hubProfileForm [name="lastName"]').count()==0
 assert page.locator('#hubProfileForm [name="bloodGroup"]').count()==1
 assert page.locator('#hubProfileForm [name="responsibility"]').count()==0
 assert page.locator('#hubProfileForm [name="unitId"]').count()==1
 page.screenshot(path=str(root.parents[0]/'tests/v12-profile-test.png'),full_page=False)
 print('page errors',errors[:7]);assert not errors
 browser.close()
