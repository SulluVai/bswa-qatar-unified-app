from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'public/index.html').read_text(),'html.parser')
for tag in list(soup.find_all('script')):
    if tag.get('src')=='./hub-cloud-bridge.js':
        del tag['src'];tag.string=(root/'public/hub-cloud-bridge.js').read_text()
    elif tag.get('src'): tag.decompose()
errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':1000})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('about:blank')
    page.evaluate('''() => {const mem=new Map();const fake={getItem:k=>mem.has(String(k))?mem.get(String(k)):null,setItem:(k,v)=>mem.set(String(k),String(v)),removeItem:k=>mem.delete(String(k)),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]||null,get length(){return mem.size}};Object.defineProperty(window,'localStorage',{value:fake,configurable:true});Object.defineProperty(window,'sessionStorage',{value:fake,configurable:true});}''')
    page.set_content(str(soup),wait_until='domcontentloaded',timeout=45000)
    members=[]
    for i in range(26):
        grade='sathi' if i<2 else 'kormi' if i<14 else 'supporter' if i<20 else 'friend'
        members.append({'id':f'member{i}','fullName':f'পরীক্ষা সদস্য {i+1}','englishName':f'Test Member {i+1}','unitId':'wakra-a','branch':'ওয়াকরা এ উপশাখা','category':grade,'occupation':'','createdAt':'2026-11-20T10:00:00Z','updatedAt':'2026-11-20T10:00:00Z'})
    finance=[{'id':'tx1','date':'2026-11-23','createdAt':'2026-11-23T08:00:00Z','unitId':'wakra-a','type':'income','receiptNo':'BSWA-2026-WAKRA-A-00001','amount':20,'category':'এয়ানত','description':'Test contribution','party':'TEST PAYER','personId':'member0','method':'নগদ','collectionMonth':'2026-11'}]
    page.evaluate('''({members,finance})=>{const H=window.BSWAHub;H._setIdentity({uid:'TEST_ADMIN',username:'tester',role:'admin',access:{monthly:'edit',unit:'edit',units:['*']},details:{},detailsRev:0});H.storageFor('unit').setItem(H._sharedPrefix+'ROSTER',JSON.stringify(members));H.storageFor('unit').setItem(H._sharedPrefix+'FINANCE',JSON.stringify(finance));H.storageFor('unit').setItem(H._sharedPrefix+'RECEIPT_COUNTERS',JSON.stringify({'2026|wakra-a':1}));H.storageFor('unit').setItem(H._sharedPrefix+'META',JSON.stringify({scope:'wakra-a',year:2026,month:10,theme:'light'}));}''',{'members':members,'finance':finance})
    page.evaluate('location.hash="#app=unit"')
    page.wait_for_timeout(1050)
    frame=next(f for f in page.frames if f.parent_frame)
    assert frame.evaluate('document.querySelector("main .section.active")?.id')=='dashboard'
    text=frame.locator('#dashboard').inner_text()
    assert '26' in text, ('Expected 26 listed',text[:500])
    assert '20' in text, ('Expected 20 grade-count',text[:500])
    print('PASS dashboard Wakra-A: 26 listed vs 20 organizational strength')
    frame.locator('[data-nav="people"]').first.evaluate('(el)=>el.click()')
    frame.locator('[data-edit-person="member0"]').first.evaluate('(el)=>el.click()')
    assert frame.locator('#memberDialog').evaluate('(el)=>el.open')
    frame.locator('#personActive').select_option('false')
    frame.locator('#personForm button[type="submit"]').first.evaluate('(el)=>el.click()')
    page.wait_for_timeout(250)
    assert not frame.locator('#memberDialog').evaluate('(el)=>el.open')
    assert frame.evaluate('document.querySelector("main .section.active")?.id')=='people'
    member=page.evaluate('JSON.parse(BSWAHub.storageFor("unit").getItem(BSWAHub._sharedPrefix+"ROSTER"))[0]')
    assert member.get('active') is False,member
    frame.locator('#peopleActivityFilter').select_option('inactive')
    assert 'Test Member 1' in frame.locator('#peopleListPanel').inner_text()
    assert 'Test Member 2' not in frame.locator('#peopleListPanel').inner_text()
    print('PASS Active/Inactive saving, list filter, and no tab reset')
    frame.locator('#quickLanguageBtn').first.evaluate('(el)=>el.click()')
    page.wait_for_timeout(200)
    member=page.evaluate('JSON.parse(BSWAHub.storageFor("unit").getItem(BSWAHub._sharedPrefix+"ROSTER"))[0]')
    assert member['fullName']=='পরীক্ষা সদস্য 1' and member['englishName']=='Test Member 1',member
    print('PASS independent Bangla and English names')
    frame.locator('[data-nav="finance"]').first.evaluate('(el)=>el.click()')
    frame.locator('[data-view-receipt="tx1"]').first.evaluate('(el)=>el.click()')
    assert frame.locator('#receiptDialog').evaluate('(el)=>el.open')
    rec=frame.locator('#receiptPreview').inner_text()
    assert '2026-WAKRA-A-00001' in rec and 'BSWA-2026-WAKRA-A-00001' not in rec,rec[:600]
    assert 'Receipt No.' in rec,rec[:600]
    # Two independent remote-update triggers must keep the iframe and dialog.
    page.evaluate('''() => {let a=BSWAHub.current();BSWAHub._setIdentity({...a,username:'modified-name'});window.dispatchEvent(new CustomEvent('bswa-cloud-data-changed',{detail:{module:'unit',key:'synthetic-change'}}));}''')
    page.wait_for_timeout(1000)
    assert frame.locator('#receiptDialog').evaluate('(el)=>el.open'), 'Receipt dialog vanished after account/cloud update'
    assert frame.evaluate('document.querySelector("main .section.active")?.id')=='finance'
    print('PASS receipt preview, English Receipt No., prefix-free display, cloud refresh preserves open receipt')
    assert not errors,errors
    print('PASS V18 browser regression; page JS errors:',len(errors))
    browser.close()
