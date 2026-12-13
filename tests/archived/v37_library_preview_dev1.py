"""Offline browser test: only synthetic data, no Firebase or network access."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'public/index.html').read_text(),'html.parser')
for tag in soup.find_all('script'):
    src=tag.get('src')
    if not src: continue
    if src in ['./hub-cloud-bridge.js','./v35-history.js','./v37-search.js','./v37-library-preview.js']:
        del tag['src']; code=(root/'public'/src.removeprefix('./')).read_text()
        if src=='./v37-library-preview.js':
            # Browser policy blocks all navigations except about:blank; simulate local preview gate in test only.
            code=code.replace("if(!['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)||new URLSearchParams(location.search).get('emulator')!=='1')return;", "if(!window.__testLocalPreview)return;")
            code=code.replace('crypto.randomUUID()', "'synthetic-'+Math.random().toString(36).slice(2)")
        tag.string=code
    else: tag.decompose()
html=str(soup)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':900},service_workers='block');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.abort())
    page.goto('about:blank');page.evaluate('''()=>{window.__testLocalPreview=true;const mem=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]||null,get length(){return mem.size}}})}''');page.set_content(html,wait_until='domcontentloaded');page.set_default_timeout(4000)
    page.locator('#v37LibCard button').click();page.locator('#v37LibraryContent input[type=search]').fill('iman');assert 'ঈমানের হাকীকত' in page.locator('#v37LibraryContent').inner_text() and page.locator('#v37LibraryContent .v37-lib-card').count()<7
    page.locator('#v37LibraryContent input[type=search]').fill('');assert page.locator('#v37LibraryContent .v37-lib-card').count()==7
    page.locator('#v37LibraryPreview [data-view=prefs]').click();page.locator('#v37LibraryContent button',has_text='Sepia').click();assert page.locator('#v37LibraryPreview').get_attribute('data-library-theme')=='sepia'
    page.locator('#v37LibraryPreview [data-view=manage]').click();page.locator('#v37LibraryContent button',has_text='নতুন সিলেবাস').click();page.locator('#v37LibraryContent input').first.fill('Synthetic syllabus');page.locator('#v37LibraryContent button',has_text='Add section').click();page.locator('#v37LibraryContent .v37-lib-card input').first.fill('Synthetic section');page.locator('#v37LibraryContent button',has_text='Add custom study item').click();page.locator('#v37LibraryContent .v37-lib-card input').nth(1).fill('Synthetic study item');page.locator('#v37LibraryContent button',has_text='Save demo').click();page.locator('#v37LibraryPreview [data-view=syllabus]').click();page.locator('#v37LibraryContent .v37-lib-check input').check();assert '100%' in page.locator('#v37LibraryContent').inner_text()
    assert not errors,errors
    print('PASS local-only preview catalogue, Banglish search, Sepia theme, new syllabus/section/item, completion, (simulated local gate)')
    browser.close()
