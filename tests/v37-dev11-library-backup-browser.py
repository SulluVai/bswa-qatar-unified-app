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
    code=code.replace("await import('./v37-library-sync.mjs')",'window.__testCloud').replace("await import('./v37-library-sync-core.mjs')",'window.__testSyncCore').replace("await import('./v37-library-auto-core.mjs')",'window.__testAutoCore').replace("a.timer=setInterval(tick,60000)","window.__autoTick=tick;a.timer=setInterval(()=>{},60000)").replace("await import('./v37-library-publication.mjs')",'window.__testPublication').replace("await import('./v37-backup-core.mjs')",'window.__testBackup')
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
 print('PASS 3 home cards, 7 catalogue covers, original library reader route')
 f.locator('#catalog-search').fill('iman');assert 0<f.locator('.book-card').count()<7;assert 'ঈমানের হাকীকত' in f.locator('.book-grid').inner_text();f.locator('#catalog-search').fill('');
 page.locator('#hubSettingsButton').click();assert not page.locator('[data-hub-theme=light]').is_visible();assert 'ই-লাইব্রেরি' in page.locator('#hubV5SettingsDialog').inner_text()
 page.locator('[data-lib-theme=night]').click();assert f.locator('html').get_attribute('data-library-theme')=='night'
 page.locator('[data-lib-theme=cream]').click();assert f.locator('html').get_attribute('data-library-theme')=='cream'
 page.locator('#hubV5SettingsDialog [data-hub-lang=en]').click();f.locator('html[lang=en]').wait_for(state='attached');assert f.locator('.book-name').first.inner_text();assert 'ই-লাইব্রেরি' not in page.locator('#hubCurrentModuleName').inner_text()
 page.locator('#hubV5SettingsDialog [data-hub-v5-close]').click();
 # language original title/content remains unchanged when toggled mid-reader
 f.locator('[data-read=charitra]').click();f.locator('#reading-content').wait_for();before=f.locator('#reading-content').inner_text();assert len(before)>1000
 page.locator('#hubLanguageButton').click();f.locator('html[lang=bn]').wait_for(state='attached');assert f.locator('#reading-content').inner_text()==before
 f.locator('#reader-mark').click();page.locator('#hubV4MenuBtn').click();page.locator('#v37LibSubnav [data-library-page=mylib]').click();f.locator('.bookmark-row').first.wait_for();
 print('PASS Banglish search, separate theme, bilingual interface, unchanged book text, bookmark')
 page.locator('#hubV4MenuBtn').click();page.locator('#v37LibSubnav [data-library-page=requests]').click();f.locator('#libSignIn').wait_for();
 page.locator('#hubSettingsButton').click();page.locator('.v37-lib-advanced').click();assert page.locator('#v36MasterSettings').is_visible();assert page.locator('#v36MasterSettings').get_by_text('লাইব্রেরি ব্যবস্থাপনা (স্থানীয় পরীক্ষা)').count()==0
 page.locator('#v36MasterSettings [data-close]').click();
 print('PASS context sidebar request, guest cannot see management, native advanced settings')
 # desktop/mobile width and persisted theme
 page.locator('#hubV4MenuBtn').click();page.locator('#v37LibSubnav [data-library-page=catalog]').click();page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(300);assert f.locator('#bottom-nav').is_visible();assert f.locator('.book-grid').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length')==2
 assert f.locator('html').evaluate('(e)=>e.scrollWidth <= innerWidth+2')
 page.screenshot(path='/tmp/bswa_dev2_mobile.png');page.set_viewport_size({'width':1280,'height':900});page.wait_for_timeout(200);page.screenshot(path='/tmp/bswa_dev2_desktop.png')
 # simulate admin only in offline test; production permission must be enforced by future rules.
 page.evaluate("()=>{BSWAHub.current=()=>({uid:'test-admin',id:'test-admin',role:'admin',username:'demo'});window.dispatchEvent(new Event('bswa-hub-auth-changed'))}");f.locator('.book-card').first.wait_for()
 page.locator('#hubSettingsButton').click();page.locator('.v37-lib-advanced').click();page.locator('#v36MasterSettings').get_by_role('button',name='বই ও পাঠ্যসূচি ব্যবস্থাপনা').click();f.locator('#adminTabs').wait_for();f.locator('#adminTabs').get_by_text('পাঠ্যসূচি ব্যবস্থাপনা').click();f.get_by_role('button',name='নতুন পাঠ্যসূচি').click();f.locator('#adminEditor input').first.fill('Synthetic syllabus');f.get_by_role('button',name='বিভাগ যোগ করুন').click();f.locator('#adminEditor .panel input').first.fill('Synthetic section');f.get_by_role('button',name='নিজস্ব পাঠ যোগ করুন').click();f.locator('#adminEditor .local-study-item input').first.fill('Synthetic study item');f.locator('#adminEditor select').first.select_option('published');f.get_by_role('button',name='স্থানীয়ভাবে সংরক্ষণ').click();page.locator('#hubV4MenuBtn').click();page.locator('#v37LibSubnav [data-library-page=syllabus]').click();f.get_by_role('button',name='Synthetic syllabus').click();f.locator('[data-syl-done]').click();assert '100%' in f.locator('#syllabus-body').inner_text()
 print('PASS mobile two-column layout, admin local syllabus creation, completion')
 # Use actual schema validation and a fake revisioned cloud transport. Never use live data.
 core=(root/'v37-library-sync-core.mjs').read_text().replace('export function ','function ')
 auto=(root/'v37-library-auto-core.mjs').read_text().replace('export function ','function ')
 backup=(root/'v37-backup-core.mjs').read_text().split('\n',1)[1].replace('export function ','function ').replace('export const ','const ')
 page.evaluate('()=>{'+core+';'+auto+';'+backup+';window.__testBackup={createLibraryBackup,readLibraryBackup};window.__testAutoCore={syncDecision};window.__testPublication={listPublishedLibrary:async()=>[{title:"Synthetic published metadata",author:"Author",category:"Test",kind:"book"}]};window.__testSyncCore={cleanPersonalLibrary,encodePersonalLibrary,decodePersonalLibrary};let remote={revision:0,data:null};window.__getRemote=()=>structuredClone(remote);window.__changeRemote=font=>{remote={revision:remote.revision+1,data:{...remote.data,fontSize:font}}};window.__testCloud={readLibraryCloud:async()=>structuredClone(remote),writeLibraryCloud:async(data,rev)=>{if(rev!==remote.revision)throw Error("Cloud revision changed");remote={revision:rev+1,data:structuredClone(data)};return remote.revision}};window.confirm=()=>true;}')
 page.locator('#hubSettingsButton').click();page.locator('.v37-lib-advanced').click();d=page.locator('#v36MasterSettings');d.get_by_role('button',name='ক্লাউড অবস্থা পরীক্ষা').click();d.get_by_text('ক্লাউড সংস্করণ: 0',exact=False).wait_for();d.get_by_role('button',name='এই ডিভাইস থেকে ক্লাউডে সংরক্ষণ').click();d.get_by_text('ক্লাউড সংস্করণ: 1',exact=False).wait_for();
 page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.setPrefs({font:30})")
 assert page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.getPrefs().font")==30
 d.get_by_role('button',name='ক্লাউড থেকে এই ডিভাইসে আনুন').click();page.wait_for_timeout(200)
 assert page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.getPrefs().font")==21
 d.get_by_role('button',name='স্বয়ংক্রিয় সিঙ্ক চালু করুন').click();d.get_by_text('Enabled · checks every 60 seconds',exact=False).wait_for()
 page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.setPrefs({font:23})");page.evaluate('window.__autoTick()');assert page.evaluate('__getRemote().data.fontSize')==23
 page.evaluate('__changeRemote(25)');page.evaluate('window.__autoTick()');assert page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.getPrefs().font")==25
 page.evaluate("()=>{__changeRemote(29);document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.setPrefs({font:27})}");page.evaluate('window.__autoTick()');d.get_by_text('Stopped: Both devices changed.',exact=False).wait_for();assert page.evaluate('__getRemote().data.fontSize')==29;assert page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.getPrefs().font")==27
 # Owner-bound backup: download, modify preference, restore, reject wrong owner without cloud mutation.
 with page.expect_download() as event:
  d.get_by_role('button',name='ব্যক্তিগত পাঠের ব্যাকআপ').click()
 backup_data=Path(event.value.path()).read_bytes();assert json.loads(backup_data)['owner']=='test-admin'
 page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.setPrefs({font:31})")
 d.locator('input[type=file]').set_input_files({'name':'personal.json','mimeType':'application/json','buffer':backup_data});d.get_by_text('স্থানীয় পুনরুদ্ধার হয়েছে; ক্লাউড অপরিবর্তিত',exact=False).wait_for();assert page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.getPrefs().font")==27;assert page.evaluate('__getRemote().data.fontSize')==29
 wrong=json.loads(backup_data);wrong['owner']='other-account';d.locator('input[type=file]').set_input_files({'name':'wrong.json','mimeType':'application/json','buffer':json.dumps(wrong).encode()});d.get_by_text('Wrong account or unsupported personal library backup',exact=False).wait_for();assert page.evaluate("()=>document.getElementById('v37LibraryFrame').contentWindow.BSWA37LibraryFrame.getPrefs().font")==27
 print('PASS owner-bound library backup download/restore, other-account rejection and cloud unchanged')
 d.locator('[data-close]').click()
 page.locator('#hubV4MenuBtn').click();page.locator('#v37LibSubnav [data-library-page=catalog]').click();f.get_by_role('button',name='প্রকাশিত তালিকা লোড করুন').click();f.get_by_text('Synthetic published metadata',exact=False).wait_for()
 print('PASS Dev10 opt-in sync push, pull, divergent conflict stop and published metadata display with mocked transports')
 print('PASS Dev5 manual upload/restore UI with mocked cloud transport and actual state validator')

 assert not errors,errors
 browser.close()
