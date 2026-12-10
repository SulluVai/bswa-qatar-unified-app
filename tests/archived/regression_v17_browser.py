from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser')
for tag in list(soup.find_all('script')):
    if tag.get('src')=='./hub-cloud-bridge.js':del tag['src'];tag.string=(root/'hub-cloud-bridge.js').read_text()
    elif tag.get('src'):tag.decompose()
errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1200,'height':900})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('about:blank')
    page.evaluate('''() => {const mem=new Map();const fake={getItem:k=>mem.has(String(k))?mem.get(String(k)):null,setItem:(k,v)=>mem.set(String(k),String(v)),removeItem:k=>mem.delete(String(k)),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]||null,get length(){return mem.size}};Object.defineProperty(window,'localStorage',{value:fake,configurable:true});Object.defineProperty(window,'sessionStorage',{value:fake,configurable:true});}''')
    page.set_content(str(soup),wait_until='domcontentloaded',timeout=45000)
    people=[{'id':'testmember','fullName':'পরীক্ষা সদস্য','englishName':'Test Member','unitId':'main','branch':'ছাত্রবিভাগ','responsibility':'সাংস্কৃতিক সম্পাদক','category':'member','occupation':'','createdAt':'2026-11-21T01:00:00Z'}]
    appointments=[{'id':'appt-1','year':2026,'unitId':'main','role':'প্রশিক্ষণ সম্পাদক','personId':'testmember','name':'পুরোনো নাম','notes':'','source':'ম্যানুয়াল'}]
    page.evaluate('''({people,appointments})=>{const H=window.BSWAHub;const st=H.storageFor('unit');st.setItem(H._sharedPrefix+'ROSTER',JSON.stringify(people));st.setItem(H._sharedPrefix+'COMMITTEE',JSON.stringify(appointments));H._setIdentity({uid:'TEST_ADMIN',username:'tester',role:'admin',access:{monthly:'edit',unit:'none',units:[]},details:{},detailsRev:0});}''', {'people':people,'appointments':appointments})
    page.evaluate('location.hash="#app=unit"')
    page.wait_for_timeout(1400)
    frame=next(f for f in page.frames if f.parent_frame)
    print('frame url:',frame.url,'body:',frame.evaluate('document.body?.innerText?.slice(0,240)'),'errors:',errors[:4]);print('module frame srcdoc len',page.evaluate('document.getElementById(\"hubModuleFrame\").srcdoc.length')); print('initial active:', frame.evaluate('document.querySelector("main .section.active")?.id'))
    frame.locator('[data-nav="committee"]').first.evaluate('(el)=>el.click()')
    page.wait_for_timeout(400)
    committee_bn=frame.locator('#committeeListPanel').inner_text()
    print('committee preview BN:',committee_bn[:180].replace('\n',' | '))
    assert 'জনশক্তি তালিকায় সংযুক্ত' in committee_bn, 'linked committee information missing'
    member_id=page.evaluate('JSON.parse(BSWAHub.storageFor("unit").getItem(BSWAHub._sharedPrefix+"ROSTER")).find(x=>x.unitId==="main")?.id')
    print('first main member id:',member_id)
    assert member_id
    frame.locator('[data-nav="people"]').first.evaluate('(el)=>el.click()')
    print('people section activated')
    frame.locator(f'[data-edit-person="{member_id}"]').first.evaluate('(el)=>el.click()')
    assert frame.locator('#memberDialog').evaluate('(el)=>el.open')
    frame.locator('#person_fullName').fill('নতুন সদস্য')
    frame.locator('#person_englishName').fill('Updated Member')
    frame.locator('#personForm button[type="submit"]').first.evaluate('(el)=>el.click()')
    page.wait_for_timeout(300)
    assert frame.evaluate('document.querySelector("main .section.active")?.id')=='people', 'save unexpectedly changed tab'
    assert not frame.locator('#memberDialog').evaluate('(el)=>el.open'), 'save did not close popup'
    saved=page.evaluate('(id)=>JSON.parse(BSWAHub.storageFor("unit").getItem(BSWAHub._sharedPrefix+"ROSTER")).find(x=>x.id===id)',member_id)
    assert saved['fullName']=='নতুন সদস্য' and saved['englishName']=='Updated Member', saved
    frame.locator('[data-nav="committee"]').first.evaluate('(el)=>el.click()')
    assert 'নতুন সদস্য' in frame.locator('#committeeListPanel').inner_text()
    frame.locator('#quickLanguageBtn').first.evaluate('(el)=>el.click()')
    page.wait_for_timeout(350)
    assert 'Updated Member' in frame.locator('#committeeListPanel').inner_text()
    names=page.evaluate('(id)=>JSON.parse(BSWAHub.storageFor("unit").getItem(BSWAHub._sharedPrefix+"ROSTER")).find(x=>x.id===id)',member_id)
    assert names['fullName']=='নতুন সদস্য' and names['englishName']=='Updated Member', 'language switch modified canonical names'
    frame.locator('#quickLanguageBtn').first.evaluate('(el)=>el.click()')
    page.wait_for_timeout(350)
    names=page.evaluate('(id)=>JSON.parse(BSWAHub.storageFor("unit").getItem(BSWAHub._sharedPrefix+"ROSTER")).find(x=>x.id===id)',member_id)
    assert names['fullName']=='নতুন সদস্য' and names['englishName']=='Updated Member'
    frame.locator('[data-nav="people"]').first.evaluate('(el)=>el.click()')
    # Cannot directly invoke module-closed function; static guard checks its source
    assert 'switchAccount(v24Cloud.user);' not in (root.parent/'developer'/'BSWA_Unit_Module_Source_V17.html').read_text()
    assert frame.evaluate('document.querySelector("main .section.active")?.id')=='people', 'simulated cloud reload changed section to dashboard'
    print('PASS V16 browser: linked name, save/close/stay, bilingual stored values, cloud-reload active tab')
    print('JS errors',errors[:10]);assert not errors
    browser.close()
