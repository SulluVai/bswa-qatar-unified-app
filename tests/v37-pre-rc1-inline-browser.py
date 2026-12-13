from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser')
for tag in list(soup.find_all('script')):
 src=tag.get('src')
 if src:
  if src in ['./hub-cloud-bridge.js','./v35-history.js','./v37-search.js','./v37-global-search.js','./v37-library-preview.js']:
   del tag['src'];tag.string=(root/src.removeprefix('./')).read_text()
  else:tag.decompose()
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':1280,'height':900},service_workers='block');p.set_default_timeout(3500);errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.route('**/*',lambda r:r.abort());p.goto('about:blank');p.evaluate('''()=>{const mem=new Map();const store={getItem:k=>mem.has(String(k))?mem.get(String(k)):null,setItem:(k,v)=>mem.set(String(k),String(v)),removeItem:k=>mem.delete(String(k)),clear:()=>mem.clear(),key:i=>Array.from(mem.keys())[i],get length(){return mem.size}};Object.defineProperty(window,'localStorage',{value:store});}''');p.set_content(str(soup),wait_until='domcontentloaded',timeout=8000);p.wait_for_timeout(300)
 print('home errors',errs,flush=True)
 p.evaluate('a=>BSWAHub._setIdentity(a)',{'uid':'TEST_ADMIN','username':'test','role':'admin','access':{'monthly':'edit','unit':'edit','units':['*']},'details':{}})
 for module in ['monthly','unit']:
  p.evaluate('(m)=>location.hash="#app="+m',module);p.wait_for_timeout(300)
  f=p.frame_locator('#hubModuleFrame');f.locator('#bswa16ModuleToggle').wait_for(state='attached');assert f.locator('html').evaluate('()=>typeof window.BSWAShared.current === "function"')
  print('PASS inline browser module '+module,flush=True)
 assert not errs,errs
 b.close()
