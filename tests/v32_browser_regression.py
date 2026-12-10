"""Isolated browser test; no external network, real Firebase, or production records."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import fitz, tempfile, json
root=Path(__file__).resolve().parents[1]
if not (root/'public').exists():root=next(Path('/tmp/bswa32').glob('BSWA*'))
soup=BeautifulSoup((root/'public/index.html').read_text(),'html.parser')
for tag in list(soup.find_all('script')):
 if tag.get('src')=='./hub-cloud-bridge.js':del tag['src'];tag.string=(root/'public/hub-cloud-bridge.js').read_text()
 elif tag.get('src'):tag.decompose()
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':900},service_workers='block');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 page.goto('about:blank');page.evaluate('''()=>{const mem=new Map();const fake={getItem:k=>mem.has(String(k))?mem.get(String(k)):null,setItem:(k,v)=>mem.set(String(k),String(v)),removeItem:k=>mem.delete(String(k)),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]||null,get length(){return mem.size}};Object.defineProperty(window,'localStorage',{value:fake});localStorage.setItem('BSWA_UNIT_V2::org-units',JSON.stringify([{id:'wakra-a',name:'Wakra A'},{id:'doha',name:'Doha'}]));}''')
 page.set_content(str(soup),wait_until='domcontentloaded');page.wait_for_timeout(400)
 assert page.locator('#v32HomeType').count()==1
 # The public projection is synthetic, but uses the V31 data shape and V32 optional fields.
 page.evaluate('''()=>{const d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-15';localStorage.setItem('BSWA_V11_PUBLIC_PROGRAMS',JSON.stringify([{id:'test-legacy',unitId:'main',date,title:'Legacy meeting',audience:'all',status:'planned'},{id:'test-announcement',unitId:'main',date,title:'Sample announcement',audience:'all',entryType:'announcement',allDay:true,status:'planned'},{id:'test-private',unitId:'doha',date,title:'Private test',audience:'unit'}]));window.dispatchEvent(new Event('bswa-unit-programs-changed'))}''')
 page.select_option('#v22CalendarView','agenda');assert 'Sample announcement' in page.locator('#portalCalendarGrid').inner_text();assert 'Private test' not in page.locator('#portalCalendarGrid').inner_text()
 page.select_option('#v32HomeType','announcement');assert 'Legacy meeting' not in page.locator('#portalCalendarGrid').inner_text()
 page.select_option('#v32HomeType','program');assert 'Legacy meeting' in page.locator('#portalCalendarGrid').inner_text()
 page.select_option('#v32HomeType','all');page.select_option('#v22CalendarView','week');page.select_option('#v22CalendarView','year');page.select_option('#v22CalendarView','month')
 ics=page.evaluate('''()=>BSWAHub.calendarICS({id:'x',unitId:'main',date:'2026-12-10',endDate:'2026-12-12',allDay:true,title:'Test; reminder',attendees:[{name:'PRIVATE SENTINEL'}]})''');assert 'DTSTART;VALUE=DATE:20261210' in ics and 'DTEND;VALUE=DATE:20261213' in ics and 'PRIVATE SENTINEL' not in ics
 ics2=page.evaluate('''()=>BSWAHub.calendarICS({id:'y',unitId:'main',date:'2026-12-10',startTime:'19:00',endTime:'20:30',title:'Meeting'})''');assert 'DTSTART:20261210T160000Z' in ics2 and 'DTEND:20261210T173000Z' in ics2
 print('PASS Home views, type filter, legacy entry fallback, private filtering, all-day and Qatar-time ICS')
 # Maintenance changes injected through the existing remote-content event, not a database.
 def mode(m):page.evaluate('''m=>window.dispatchEvent(new CustomEvent('bswa-remote-site-content',{detail:JSON.stringify({schemaVersion:1,maintenance:{mode:m,bn:'পরীক্ষা',en:'Test maintenance'}})}))''',m)
 mode('notice');assert page.locator('#v32MaintenanceNotice').is_visible()
 mode('maintenance');assert page.locator('#v32MaintenanceOverlay').evaluate('(d)=>d.open');page.locator('#v32MaintLogin').click();assert page.locator('#portalAuthDialog').evaluate('(d)=>d.open');page.locator('#portalAuthDialog').evaluate('(d)=>d.close()');assert page.locator('#v32MaintenanceOverlay').evaluate('(d)=>d.open')
 admin={'uid':'TEST_ADMIN','username':'test','role':'admin','access':{'monthly':'edit','unit':'edit','units':['*']},'details':{}}
 page.evaluate('(a)=>BSWAHub._setIdentity(a)',admin);assert not page.locator('#v32MaintenanceOverlay').evaluate('(d)=>d.open');mode('live');assert page.locator('#v32MaintenanceNotice').is_hidden()
 print('PASS maintenance notice, visitor modal, trusted administrator sign-in route, admin bypass, live reopening (simulated)')
 page.evaluate('location.hash="#app=monthly"');page.wait_for_timeout(750);frame=next(f for f in page.frames if f.parent_frame)
 assert frame.locator('#v32ReportingCalendar .v32-pr-day').count()>=28
 frame.locator('[data-v32-report-day="3"]').click();assert frame.locator('#view-daily').is_visible();assert frame.locator('#dailyDatePicker').input_value().endswith('-03')
 frame.locator('#daily-fields input[type=number]').first.fill('7');frame.locator('#daily-fields input[type=number]').first.dispatch_event('change');frame.locator('[data-tab="dashboard"]').first.evaluate('(e)=>e.click()');assert frame.locator('[data-v32-report-day="3"]').get_attribute('data-state')=='recorded'
 # Existing progress bars are not duplicated, planning remains editable.
 assert frame.locator('#plan-comparison').count()==1
 frame.locator('[data-tab="planning"]').first.evaluate('(e)=>e.click()');assert frame.locator('#plan-fields .planning-field').count()>0
 # Print DOM produced by actual V31-derived UI, render isolated using its unchanged CSS.
 styles=''.join(t.decode() for t in BeautifulSoup(next((root/'developer').glob('*Personal*.html')).read_text(),'html.parser').find_all('style'))
 for version in ['student','general']:
  frame.locator(f'input[name=reportVersion][value={version}]').evaluate('(e)=>{e.checked=true;e.dispatchEvent(new Event("change",{bubbles:true}))}')
  frame.evaluate('window.print=()=>{}');frame.locator('#printBtn').evaluate('(e)=>e.click()');markup=frame.locator('#print-area').inner_html();assert markup.count('শাখা:')>=2 and 'জামায়াত অঙ্গীকার:</strong>' not in markup
  doc=browser.new_page();doc.route('**/*',lambda r:r.abort());doc.set_content('<html><head><meta charset="utf-8">'+styles+'</head><body><section id="print-area">'+markup+'</section></body></html>');pdf=doc.pdf(format='A4',prefer_css_page_size=True);doc.close();f=fitz.open(stream=pdf,filetype='pdf');assert len(f)==2,(version,len(f));assert all(abs(x.rect.width-595.3)<3 and abs(x.rect.height-841.9)<3 for x in f);f.close()
  print('PASS',version,'Classic Print DOM, two A4 pages')
 print('PASS personal calendar navigation, entry updates, existing progress and planning')
 page.evaluate('location.hash="#app=unit"');page.wait_for_timeout(750);frame=next(f for f in page.frames if f.parent_frame);frame.locator('[data-nav="programs"]').first.evaluate('(e)=>e.click()');assert frame.locator('.program-calendar .calendar-weekday').first.inner_text() in ['শনি','Sat']
 for view in ['week','year','agenda','month']:
  frame.locator('#v32CalMode').select_option(view)
  if view=='year':assert frame.locator('.v32-year-grid button').count()==12
 frame.locator('#newProgram').click();frame.locator('#v32EntryType').select_option('announcement');frame.locator('#programTitleInput').fill('Synthetic announcement');assert frame.locator('[name=expected]').is_hidden() and frame.locator('[name=allDay]').is_checked();frame.locator('#programForm button[type=submit]').click();page.wait_for_timeout(150);assert 'Synthetic announcement' in frame.locator('#programList').inner_text();assert frame.locator('#programList [data-manage-attendance]').count()==0;assert frame.locator('#programs .module-kpis .kpi').first.locator('strong').inner_text()=='0'
 frame.locator('#v32CalType').select_option('program');assert 'Synthetic announcement' not in frame.locator('.program-calendar').inner_text();frame.locator('#v32CalType').select_option('announcement');assert 'Synthetic announcement' in frame.locator('.program-calendar').inner_text()
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert frame.locator('.program-calendar').is_visible();print('PASS unit Saturday-first, four views, announcement save, attendance exclusion, programme count exclusion, entry filter, mobile-width render')
 assert not errors,errors
 print('PASS no uncaught browser errors during scenario; external requests blocked')
 browser.close()
