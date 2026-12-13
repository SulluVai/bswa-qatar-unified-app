"""Isolated browser UI regression. Simulates localhost gate and storage on about:blank; no cloud auth or network tests."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]/'public'
source=(root/'v37-local-library.html').read_text()
source=source.replace("if(!['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)||new URLSearchParams(location.search).get('emulator')!=='1'||!parent.BSWA37Library)","if(!parent.__testLocalPreview||!parent.BSWA37Library)")
source=source.replace('localStorage.','parent.localStorage.')
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser')
for tag in soup.find_all('link',rel='stylesheet'):
 if tag.get('href')=='./v37-library.css':
  new=soup.new_tag('style');new.string=(root/'v37-library.css').read_text();tag.replace_with(new)
for tag in soup.find_all('script'):
 src=tag.get('src')
 if src:
  if src in ['./hub-cloud-bridge.js','./v35-history.js','./v37-search.js','./v37-library-preview.js']:
   del tag['src'];code=(root/src.removeprefix('./')).read_text()
   if src=='./v37-library-preview.js':
    code=code.replace("if(!['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)||new URLSearchParams(location.search).get('emulator')!=='1')return;","if(!window.__testLocalPreview)return;")
    code=code.replace("f.src='./v37-local-library.html?emulator=1'","f.srcdoc=window.__testLibrarySource")
   if src=='./v37-library-preview.js':
    code=code.replace("await import('./v37-library-sync.mjs')",'window.__testCloud').replace("await import('./v37-library-sync-core.mjs')",'window.__testSyncCore').replace("await import('./v37-library-auto-core.mjs')",'window.__testAutoCore').replace("a.timer=setInterval(tick,60000)","window.__autoTick=tick;a.timer=setInterval(()=>{},60000)").replace("await import('./v37-library-publication.mjs')",'window.__testPublication')
   tag.string=code
  else: tag.decompose()
 elif tag.string and 'const libAllowed=' in tag.string:
  code=tag.string.replace("const libAllowed=()=>['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('emulator')==='1';","const libAllowed=()=>window.__testLocalPreview;")
  code=code.replace("if(!libFrame.getAttribute('src'))libFrame.src='./v37-local-library.html?emulator=1';","if(!libFrame.getAttribute('srcdoc'))libFrame.srcdoc=window.__testLibrarySource;")
  code=code.replace("if(libFrame.getAttribute('src')){libFrame.src='about:blank';libFrame.removeAttribute('src');}","if(libFrame.getAttribute('srcdoc')){libFrame.removeAttribute('srcdoc');libFrame.src='about:blank';}")
  tag.string=code
html=str(soup)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':900},service_workers='block'); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 page.goto('about:blank');page.evaluate('''src=>{window.__testLibrarySource=src;window.__testLocalPreview=true;const mem=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]||null,get length(){return mem.size}}})}''',source);page.set_content(html,wait_until='domcontentloaded');page.set_default_timeout(5000)
 assert page.locator('#appsGrid .app-card').count()==3
 page.locator('#v37LibCard a').click();f=page.frame_locator('#v37LibraryFrame');f.locator('.book-card').first.wait_for();assert f.locator('.book-card').count()==7;assert not page.locator('#hubModuleFrame').is_visible();assert page.locator('#v37LibraryFrame').evaluate('(e)=>e.getBoundingClientRect().top<85 && e.getBoundingClientRect().height>750')
 assert f.locator('.book-card img').count()==7; assert f.locator('.book-card img').first.evaluate('(e)=>e.naturalWidth')>0
 assert f.locator('#sidebar').is_visible();assert f.locator('#sidebar .side-link').count()==4
 f.locator('#v37LibraryNavToggle').click();assert f.locator('#sidebar').is_hidden();f.locator('#v37LibraryNavToggle').click();assert f.locator('#sidebar').is_visible()
 f.locator('#sidebar [data-go=syllabus]').click();assert f.locator('#sidebar [data-go=syllabus]').get_attribute('aria-current')=='page';f.locator('#sidebar [data-go=catalog]').click()
 f.locator('[data-read=charitra]').click();f.locator('#reading-content').wait_for();assert f.locator('#sidebar').is_hidden();assert f.locator('#v37LibraryModuleBar').is_hidden()
 page.locator('#hubV4MenuBtn').click();page.locator('#v37LibSubnav [data-library-page=catalog]').click();assert f.locator('#sidebar').is_visible()
 page.set_viewport_size({'width':390,'height':844});assert f.locator('#sidebar').is_hidden();f.locator('#v37LibraryNavToggle').click();assert f.locator('#sidebar').is_visible();f.locator('#sidebar [data-go=mylib]').click();assert f.locator('#sidebar').is_hidden();assert f.locator('#bottom-nav').is_visible();assert not errors,errors
 browser.close();print('PASS Dev15 independent library sidebar, collapse, reader, global drawer, mobile drawer and navigation')
