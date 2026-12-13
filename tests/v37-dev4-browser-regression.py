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
 assert page.locator('#v32HomeType').count()==1
 page.locator('#v37GlobalSearch').click();page.locator('#v37SearchInput').fill('help');assert page.locator('#v37SearchResults button').count()==1;page.locator('#v37SearchResults button').click();assert page.locator('#v36HelpCenter').is_visible();page.locator('#v36HelpCenter [data-close]').click();print('PASS navigation search opens help from guest session')
 # The public projection is synthetic, but uses the V31 data shape and V32 optional fields.
 page.evaluate('''()=>{const d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-15';localStorage.setItem('BSWA_V11_PUBLIC_PROGRAMS',JSON.stringify([{id:'test-legacy',unitId:'main',date,title:'Legacy meeting',audience:'all',status:'planned'},{id:'test-announcement',unitId:'main',date,title:'Sample announcement',audience:'all',entryType:'announcement',allDay:true,status:'planned'},{id:'test-private',unitId:'doha',date,title:'Private test',audience:'unit'}]));window.dispatchEvent(new Event('bswa-unit-programs-changed'))}''')
 page.locator('[data-v33-view="agenda"]').click();assert 'Sample announcement' in page.locator('#portalCalendarGrid').inner_text();assert 'Private test' not in page.locator('#portalCalendarGrid').inner_text()
 page.select_option('#v32HomeType','announcement');assert 'Legacy meeting' not in page.locator('#portalCalendarGrid').inner_text()
 page.select_option('#v32HomeType','program');assert 'Legacy meeting' in page.locator('#portalCalendarGrid').inner_text()
 page.select_option('#v32HomeType','all');page.locator('[data-v33-view="week"]').click();page.locator('[data-v33-view="year"]').click();page.locator('[data-v33-view="month"]').click()
 ics=page.evaluate('''()=>BSWAHub.calendarICS({id:'x',unitId:'main',date:'2026-12-10',endDate:'2026-12-12',allDay:true,title:'Test; reminder',attendees:[{name:'PRIVATE SENTINEL'}]})''');assert 'DTSTART;VALUE=DATE:20261210' in ics and 'DTEND;VALUE=DATE:20261213' in ics and 'PRIVATE SENTINEL' not in ics
 ics2=page.evaluate('''()=>BSWAHub.calendarICS({id:'y',unitId:'main',date:'2026-12-10',startTime:'19:00',endTime:'20:30',title:'Meeting'})''');assert 'DTSTART:20261210T160000Z' in ics2 and 'DTEND:20261210T173000Z' in ics2
 print('PASS Home views, type filter, legacy entry fallback, private filtering, all-day and Qatar-time ICS')
 assert page.evaluate("BSWA33Holidays.base(2027).find(x=>x.holidayKey==='qa-sports').date")=='2027-02-09'
 assert page.evaluate("BSWA33Holidays.base(2027).filter(x=>x.holidayCategory==='bangladesh').length")==7
 assert page.evaluate("BSWA33Holidays.base(2027).length===9 && BSWA33Holidays.base(2027).every(x=>!x.tentative&&x.holidayCategory!=='islamic')")
 page.evaluate("""()=>{window.BSWACloud={holidayOverrides:()=>({'qa-national|2027':{deleted:true},'bd-victory|all':{titleBn:'পরীক্ষা',titleEn:'Test Victory Day',month:12,day:17},'qa-sports|2027':{date:'2027-02-10'}})}}""")
 assert page.evaluate("BSWA33Holidays.rows(2027,'en').every(x=>x.holidayKey!=='qa-national')")
 assert page.evaluate("BSWA33Holidays.rows(2028,'en').some(x=>x.holidayKey==='qa-national')")
 assert page.evaluate("BSWA33Holidays.rows(2028,'en').find(x=>x.holidayKey==='bd-victory').date")=='2028-12-17'
 assert page.evaluate("BSWA33Holidays.rows(2027,'en').find(x=>x.holidayKey==='qa-sports').date")=='2027-02-10'
 assert page.evaluate("BSWA33Holidays.rows(2028,'en').find(x=>x.holidayKey==='qa-sports').date")=='2028-02-08'
 page.evaluate("delete window.BSWACloud")
 print('PASS recurring holiday single-year deletion, whole-series edit and per-year sports override (mock cloud configuration)')
 page.evaluate("()=>{const e=document.getElementById('calendarPeriodPicker');e.value='2026-12';e.dispatchEvent(new Event('change'))}")
 page.locator('[data-v33-view="agenda"]').click();page.select_option('#v32HomeType','holiday');page.select_option('#v33HolidayFilter','qatar');assert 'কাতার জাতীয় দিবস' in page.locator('#portalCalendarGrid').inner_text();assert 'বিজয় দিবস' not in page.locator('#portalCalendarGrid').inner_text()
 page.select_option('#v33HolidayFilter','bangladesh');assert 'বিজয় দিবস' in page.locator('#portalCalendarGrid').inner_text();assert 'কাতার জাতীয় দিবস' not in page.locator('#portalCalendarGrid').inner_text();page.locator('#v33ResetCalendar').click()
 assert page.locator('#v33GlobalSocial').is_hidden() and page.locator('#v33FooterSocial a').count()==2
 assert page.locator('#hubNotificationsButton').is_hidden()
 print('PASS V33 nine fixed holidays only, Qatar sports day recurrence, filters, default social links, guest notification visibility')
 # Maintenance changes injected through the existing remote-content event, not a database.
 def mode(m):page.evaluate('''m=>window.dispatchEvent(new CustomEvent('bswa-remote-site-content',{detail:JSON.stringify({schemaVersion:1,maintenance:{mode:m,bn:'পরীক্ষা',en:'Test maintenance'}})}))''',m)
 mode('notice');assert page.locator('#v32MaintenanceNotice').is_visible()
 mode('maintenance');assert page.locator('#v32MaintenanceOverlay').evaluate('(d)=>d.open');page.locator('#v32MaintLogin').click();assert page.locator('#portalAuthDialog').evaluate('(d)=>d.open');page.locator('#portalAuthDialog').evaluate('(d)=>d.close()');assert page.locator('#v32MaintenanceOverlay').evaluate('(d)=>d.open')
 admin={'uid':'TEST_ADMIN','username':'test','role':'admin','access':{'monthly':'edit','unit':'edit','units':['*']},'details':{}}
 page.evaluate('(a)=>BSWAHub._setIdentity(a)',admin);assert not page.locator('#v32MaintenanceOverlay').evaluate('(d)=>d.open');mode('live');assert page.locator('#v32MaintenanceNotice').is_hidden()
 print('PASS maintenance notice, visitor modal, trusted administrator sign-in route, admin bypass, live reopening (simulated)')
 assert page.locator('#hubNotificationsButton').is_visible()
 page.evaluate("BSWAHub.addNotice('Test notice','Synthetic notice','test','v33-notice')")
 page.locator('#hubNotificationsButton').click();assert 'Test notice' in page.locator('#hubV5NoticesList').inner_text();page.locator('#hubV5MarkRead').click();assert page.locator('#hubNotificationCount').is_hidden();page.locator('#hubV5NoticesDialog').evaluate('(e)=>e.close()')
 page.locator('#hubV4MenuBtn').click();assert page.locator('#hubV4Drawer .v33-menu-services button').count()==2;assert page.locator('#hubPortalToggle').is_hidden();page.locator('#hubV4Close').click()
 print('PASS V33 notification access and local mark-read, services-first drawer')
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
 assert frame.locator('html').evaluate("e=>e.classList.contains('v37-native-personal')")
 assert frame.locator('.hero-emblem').is_hidden() and frame.locator('.sidebar .brand').is_hidden()
 assert frame.locator('#monthSelect').is_visible() and frame.locator('#yearSelect').is_visible()
 assert frame.locator('.sidebar .nav button[data-tab=planning]').is_visible()
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(150)
 assert frame.locator('.mobile-nav').is_visible()
 assert frame.locator('.mobile-nav button[data-tab=planning]').is_visible()
 assert frame.locator('.hero').evaluate("e=>e.scrollWidth<=e.clientWidth+2")
 page.set_viewport_size({'width':1280,'height':900});page.wait_for_timeout(150)
 print('PASS Dev4 native personal header, period controls, desktop sidebar and mobile nav')
 print('PASS personal calendar navigation, entry updates, existing progress and planning')
 page.evaluate('location.hash="#app=unit"');page.wait_for_timeout(750);frame=next(f for f in page.frames if f.parent_frame);frame.locator('[data-nav="programs"]').first.evaluate('(e)=>e.click()');assert frame.locator('.program-calendar .calendar-weekday').first.inner_text() in ['শনি','Sat']
 for view in ['week','year','agenda','month']:
  frame.locator(f'[data-v33-unit-view="{view}"]').click()
  if view=='year':assert frame.locator('.v32-year-grid button').count()==12
 frame.locator('#newProgram').click();frame.locator('#v32EntryType').select_option('announcement');frame.locator('#programTitleInput').fill('Synthetic announcement');assert frame.locator('[name=expected]').is_hidden() and frame.locator('[name=allDay]').is_checked();frame.locator('#programForm button[type=submit]').click();page.wait_for_timeout(150);assert 'Synthetic announcement' in frame.locator('#programList').inner_text();assert frame.locator('#programList [data-manage-attendance]').count()==0;assert frame.locator('#programs .module-kpis .kpi').first.locator('strong').inner_text()=='0'
 frame.locator('#v32CalType').select_option('program');assert 'Synthetic announcement' not in frame.locator('.program-calendar').inner_text();frame.locator('#v32CalType').select_option('announcement');assert 'Synthetic announcement' in frame.locator('.program-calendar').inner_text()
 frame.evaluate('__v33Test.seed()')
 rows=frame.evaluate('__v33Test.rows()');assert next(x for x in rows if x['key']=='generalMeeting')['attendance']==45;assert next(x for x in rows if x['key']=='generalMeeting')['count']==2;assert next(x for x in rows if x['key']=='quranClass')['missing']==1
 assert frame.locator('#r-organization .subhead').all_text_contents().count('বৈঠকাদি')==0
 assert frame.locator('#v21PeriodMode option[value=quarter]').count()==0
 frame.locator('[data-v33-manual="new"]').click();frame.locator('#v33ManualForm [name=key]').select_option('teaCircle');frame.locator('#v33ManualForm [name=count]').fill('2');frame.locator('#v33ManualForm [name=attendance]').fill('18');frame.locator('#v33ManualForm button[type=submit]').click();assert next(x for x in frame.evaluate('__v33Test.rows()') if x['key']=='teaCircle')['attendance']==18
 frame.locator('[data-v33-report-period="custom"]').click();assert frame.locator('#v22MonthPicker').is_visible();frame.locator('[data-v33-report-period="year"]').click();assert frame.locator('#v21PeriodSummary').is_visible();frame.locator('[data-v33-report-period="monthly"]').click()
 frame.evaluate("__v33Test.legacy('generalMeeting',{count:3,attendance:40})");old=next(x for x in frame.evaluate('__v33Test.rows()') if x['key']=='generalMeeting');assert old['count']==3 and old['excluded']==2
 page.once('dialog',lambda d:d.accept());frame.locator('[data-v33-reconcile="generalMeeting"]').click();new=next(x for x in frame.evaluate('__v33Test.rows()') if x['key']=='generalMeeting');assert new['count']==2 and new['attendance']==45;assert frame.evaluate("__v33Test.old()")==3
 assert 'সাধারণ সভা' in frame.evaluate('__v33Test.print()')
 frame.locator('[data-nav="plan"]').first.evaluate('(e)=>e.click()');assert frame.locator('#plan [data-field^="gradeTargets."]').count()==0;assert 'মাসশেষে সাংগঠনিক মানভিত্তিক মোট টার্গেট (জন)' not in frame.locator('#plan').inner_text();assert 'মানোন্নয়নের পরিকল্পনা' in frame.locator('#plan').inner_text()
 # V37 Dev4 actual plan fields retained on resize, and programme actions remain usable.
 table=frame.locator('#plan .v37-plan-program-table');assert table.count()==1
 cells=table.locator('tbody tr').first.locator('td');assert cells.count()==7
 assert cells.nth(1).locator('input').get_attribute('aria-label')
 count_input=cells.nth(1).locator('input');initial=count_input.input_value();count_input.fill('7');count_input.dispatch_event('change')
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(150)
 assert table.locator('tbody tr').first.evaluate("e=>getComputedStyle(e).display")=='grid'
 assert table.locator('tbody tr').first.evaluate("e=>e.scrollWidth<=e.clientWidth+2")
 assert count_input.input_value()=='7'
 assert cells.nth(1).get_attribute('data-v37-label')
 count_input.fill(initial);count_input.dispatch_event('change')
 page.set_viewport_size({'width':1280,'height':900});page.wait_for_timeout(150)
 assert table.locator('tbody tr').first.evaluate("e=>getComputedStyle(e).display")=='table-row'
 print('PASS Dev4 plan responsive cards, accessible labels, unchanged editable data path across resize')
 print('PASS V33 programme aggregation, missing attendance, manual addition, custom/annual periods, historical reconciliation, print source and planning cleanup')
 frame.locator('[data-nav="programs"]').first.evaluate('(e)=>e.click()');frame.locator('#v32CalType').select_option('all');markup=frame.evaluate("__v37Test.printProgram('calendar')");assert 'v37-cp-grid' in markup and 'v37-cp-detail' not in markup
 unitstyles=''.join(t.decode() for t in BeautifulSoup(unit,'html.parser').find_all('style'));doc=browser.new_page(viewport={'width':1120,'height':790});doc.route('**/*',lambda r:r.abort());doc.set_content('<html><head><meta charset="utf-8">'+unitstyles+'<style>@page{size:A4 landscape;margin:10mm}</style></head><body class="v20-menu-print-mode v37-report-print"><section id="print-area" style="display:block">'+markup+'</section></body></html>');assert len(doc.locator('.v37-cp-grid').evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ')"))==7;pdf=doc.pdf(prefer_css_page_size=True);doc.close();f=fitz.open(stream=pdf,filetype='pdf');assert len(f)>=1 and all(x.rect.width>x.rect.height for x in f);f.close();details=frame.evaluate("__v37Test.printProgram('list')");assert 'v37-cp-grid' not in details and '—' in details and '<table>' in details;assert frame.evaluate("__v37Test.printProgram('calendar',{range:['2026-01-01','2026-12-31']}).match(/class=\"v37-cp-grid\"/g).length")==12;assert '2026-12-01' in frame.evaluate("__v37Test.printProgram('list',{range:['2026-12-01','2026-12-02']})");print('PASS V37 programme calendar seven columns and A4 landscape render; list-only missing attendance')

 frame.locator('[data-nav="programs"]').first.evaluate('(e)=>e.click()');page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert frame.locator('.program-calendar').is_visible();print('PASS unit Saturday-first, four views, announcement save, attendance exclusion, programme count exclusion, entry filter, mobile-width render')
 page.evaluate('location.hash="#about-us"');page.wait_for_timeout(250);assert page.locator('#v34AboutPage').is_visible();assert page.locator('#main').is_hidden();assert page.locator('#v34AboutPage .v34-pillars article').count()==4;assert '২০১৩' in page.locator('#v34AboutPage').inner_text()
 page.evaluate('location.hash="#home"');page.wait_for_timeout(150);assert page.locator('#main').is_visible() and page.locator('#v34AboutPage').is_hidden()
 page.locator('#portalLoginBtn').evaluate('(e)=>e.click()');page.evaluate("document.getElementById('portalAuthDialog').showModal()") if not page.locator('#portalAuthDialog').evaluate('(d)=>d.open') else None
 assert page.locator('#v34AccountWebsite').is_visible();page.locator('#v34AccountWebsite').click();assert page.locator('#v32MaintenanceDialog').is_visible();page.locator('#v34MaintModeCards [data-mode=notice]').click();assert page.locator('#v34MaintPreview').is_visible();page.locator('#v32MaintCancel').click()
 page.evaluate("()=>{window.__v34Submitted=null;window.BSWAFinance={state:()=>({active:true,ready:true,councilReady:true,activatedMonth:'2026-12'}),council:()=>({TEST_ADMIN:'Test Approver'}),actor:()=>({council:true,canSubmit:true}),ledger:()=>[],rows:()=>[],notices:()=>[],submit:async p=>{window.__v34Submitted=p;return {id:'mock'}}};window.BSWAFinanceUI={openRecord:()=>{}};}")
 page.evaluate('location.hash="#app=unit"');page.wait_for_timeout(550);frame=next(f for f in page.frames if f.parent_frame);frame.evaluate("__v34Test.go('main')")
 assert frame.locator('#financeForm').is_visible();assert frame.locator('#ledgerCategory').input_value()=='অন্যান্য';assert frame.locator('.v34-approval').is_hidden();assert frame.locator('input[name=reference]').get_attribute('type')=='hidden';assert frame.locator('.quick-person-picker').is_hidden()
 frame.locator('[data-v34-type=expense]').click();assert frame.locator('#ledgerCategory').input_value()=='অন্যান্য ব্যয়';assert frame.locator('.v34-approval').is_visible();frame.locator('#financeForm [name=description]').fill('Test expense');frame.locator('#financeForm [name=amount]').fill('12');frame.locator('[data-v34-all]').check();frame.locator('#financeForm [type=submit]').click();page.wait_for_timeout(200);assert page.evaluate('__v34Submitted.type')=='expense';assert page.evaluate('__v34Submitted.requestedApprovers')==['TEST_ADMIN']
 frame.evaluate('__v34Test.people()');assert frame.locator('#peopleListPanel a[href^="tel:"]').count()==2;assert frame.locator('#peopleListPanel a[href="tel:+97455512345"]').count()==1;frame.locator('[data-edit-person=test34]').click();assert frame.locator('.v34-profile-section').count()==4;assert frame.locator('#personForm [name=phone]').count()==1;assert frame.locator('#personForm [name=fullName]').input_value()=='Test Member';frame.locator('#cancelPerson').click()
 print('PASS V34 public About route, admin maintenance shortcut, expense form submission, default categories, mobile membership cards and grouped editor (mock)')
 # V35 approval exemption at form level (no manual selection).
 frame.evaluate("__v34Test.go('main')");frame.locator('[data-v34-type=expense]').click();frame.locator('#ledgerCategory').select_option('ঊর্ধ্বতন এয়ানত');assert frame.locator('.v34-approval fieldset').is_hidden();frame.locator('#financeForm [name=description]').fill('Synthetic exempt');frame.locator('#financeForm [name=amount]').fill('18');frame.locator('#financeForm [type=submit]').click();page.wait_for_timeout(200);assert page.evaluate('__v34Submitted.requestedApprovers')==[]
 frame.evaluate('__v34Test.people()');frame.locator('#people .v34-tools').first.evaluate('(d)=>d.open=true');frame.locator('[data-v35-directory-pdf]').click();assert frame.locator('#v35DirectoryDialog').is_visible();assert not frame.locator('.v35-dir-fields input[value=phone]').is_checked();frame.add_script_tag(content=(root/'public/vendor/bswa-native-pdf.js').read_text());frame.locator('#v35DirPrepare').click();frame.locator('#v35DirDownload').wait_for();page.wait_for_timeout(600);assert frame.locator('#v35DirDownload').is_enabled(),frame.locator('#v35DirStatus').inner_text();frame.locator('#v35DirClose').click();print('PASS V35 exempt transaction controls and actual directory PDF generation with private fields excluded by default');ap=frame.evaluate('__v35Test.approval()');assert ap['before'] and not ap['after'] and ap['bytes']<180000,ap;print('PASS V35 exact report snapshot approval invalidation on report edit (mock approval)')
 page.evaluate('location.hash="#app=monthly"');page.wait_for_timeout(600);frame=next(f for f in page.frames if f.parent_frame);frame.locator('[data-tab="daily"]').first.evaluate('(e)=>e.click()');assert frame.locator('.v35-week-day').count()==7;assert frame.locator('.v35-week-day').nth(3).evaluate("e=>e.classList.contains('active')");assert frame.locator('#daily-fields input[type=number][placeholder]').count()==0;assert frame.locator('#v36WeekHeader .v37-date-pick svg').count()==1;assert frame.locator('.v35-week-day.v35-friday').count()==1;inp=frame.locator('#daily-fields .v35-stepper input').first;before=float(inp.input_value() or 0);frame.locator('#daily-fields .v35-stepper .v35-step').nth(1).click();assert float(inp.input_value())>before
 frame.locator('[data-tab="planning"]').first.evaluate('(e)=>e.click()');assert frame.locator('#plan-fields .v35-stepper').count()>0;frame.locator('[data-tab="monthly"]').first.evaluate('(e)=>e.click()');assert frame.locator('#v35Identity').get_attribute('open') is None;assert 4<=frame.locator('.editable-month-table tr.v35-friday').count()<=5;assert frame.locator('#monthlyPrintBtn').is_hidden();frame.locator('#monthlySharePdfBtn').evaluate('(e)=>e.click()');assert frame.locator('#v35ShareMenu').is_visible();assert frame.locator('#v35ShareMenu [data-a=print]').count()==1;frame.locator('#v35ShareMenu [data-v35-close]').click();print('PASS V37 daily steppers, centered date strip, plan controls, collapsed registered identity, Friday shading and unified share menu')
 page.evaluate("location.hash='#home'");page.wait_for_timeout(200);page.evaluate("window.BSWACloud={loadActivityHistory:async()=>[{actorUid:'TEST_ADMIN',actorName:'Sample Admin',action:'edit',key:'ROSTER',space:'unit',scope:'main',affectedIds:['sample'],beforeRevision:1,afterRevision:2,createdAt:{seconds:1796800000}}]}");page.evaluate("document.getElementById('portalAuthDialog').showModal()");assert page.locator('#v22HistoryButton').count()==0;page.locator('#v35AccountHistory').click();page.wait_for_timeout(100);assert 'Sample Admin' in page.locator('#v35HistRows').inner_text();page.locator('#v35HistoryClose').click();print('PASS V35 history relocated to account and readable names')
 page.set_viewport_size({'width':1280,'height':900});page.locator('#hubSettingsButton').click();assert page.locator('#v36Quick').is_visible();assert page.locator('[data-hub-module-settings=monthly]').is_hidden();page.locator('#hubV5SettingsDialog [data-hub-v5-close]').click()
 page.locator('#hubV4MenuBtn').click();page.locator('#v33DrawerSettings').click();assert page.locator('#v36MasterSettings').is_visible();assert page.locator('#v36MasterSettings .v36-cat').count()==10;page.locator('#v36MasterSettings [data-close]').click()
 page.locator('#hubV4MenuBtn').click();page.locator('#v36DrawerHelp').click();assert page.locator('#v36HelpCenter').is_visible();page.locator('#v36HelpCenter input').fill('Daily Entry');assert page.locator('#v36HelpCenter details').count()>0;page.locator('#v36HelpCenter [data-close]').click()
 page.evaluate('location.hash="#app=monthly"');page.wait_for_timeout(600);frame=next(f for f in page.frames if f.parent_frame);frame.locator('[data-tab=daily]').first.evaluate('(e)=>e.click()');assert frame.locator('#dayLabel').is_hidden();assert frame.locator('#v36WeekHeader').is_visible();assert frame.locator('#v35Week').is_visible();assert frame.locator('#daily-fields').evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length")>=2
 page.locator('#hubSettingsButton').click();assert page.locator('#v36Quick [data-version=student]').is_visible();page.locator('#v36Quick [data-version=general]').click();assert frame.evaluate('BSWA36Personal.version()')=='general';page.locator('#v36Quick [data-quick=share]').click();assert frame.locator('#v35ShareMenu').is_visible();frame.locator('#v35ShareMenu [data-v35-close]').click()
 page.set_viewport_size({'width':360,'height':780});page.wait_for_timeout(250);assert page.locator('#hubSettingsButton').is_visible() and page.locator('#hubLanguageButton').is_hidden() and page.locator('#hubThemeButton').is_hidden();assert page.locator('#hubTopbar').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
 page.evaluate('location.hash="#app=unit"');page.wait_for_timeout(600);frame=next(f for f in page.frames if f.parent_frame);page.locator('#hubSettingsButton').click();assert page.locator('#v36DefaultUnit').is_visible();page.locator('#v36DefaultUnit').select_option('wakra-a');assert frame.evaluate('BSWA36Unit.defaultUnit()')=='wakra-a';page.locator('#hubV5SettingsDialog [data-hub-v5-close]').click()
 print('PASS V36 master, help search, desktop calendar, mobile header, report preferences, share, unit preference (mocked cloud)')
 frame.evaluate('__v37Test.seedFinance()');finance=frame.evaluate("__v37Test.printFinance('collection')");assert all('Synthetic '+str(i) in finance for i in range(35)), 'Print did not include full synthetic roster';assert '120' in finance and '20' in finance;due=frame.evaluate("__v37Test.printFinance('outstanding')");assert 'Synthetic 0</td>' not in due and 'Synthetic 34</td>' in due;print('PASS V37 finance collection markup covers 35 synthetic members, excess value')
 assert page.evaluate("BSWA37Search.match('আব্দুর রহমান','abdur rahman') && BSWA37Search.match('ঈমানের হাকীকত','eeman') && BSWA37Search.match('১২৩','123') && !BSWA37Search.match('মাসিক বৈঠক','xyzzy')");print('PASS shared search bilingual aliases, numerals, negative match')
 assert not errors,errors
 print('PASS no uncaught browser errors during scenario; external requests blocked')
 browser.close()
