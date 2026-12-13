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
unit=unit.replace(anchor,"""window.__v37Dev8={printFinance:v37FinanceMarkup,printProgram:v37ProgrammeMarkup,single:v37SingleProgramme,menuFinance:v37FinancePrintMenu,menuProgram:v37ProgrammePrintMenu,seed:()=>{year=2026;month=11;selectedScope='main';uiLanguage='en';financePeopleSearch='';people=[];programs=[];financeEntries=[];for(let i=0;i<35;i++){people.push({...personBlank(),id:'p'+i,fullName:'Synthetic '+i,unitId:'main',category:'member',active:true,monthlyPledges:{'main|2026-12':100}})}const add=(id,extra)=>financeEntries.push({...financeBlank(),id,unitId:'main',date:'2026-12-12',collectionMonth:'2026-12',personId:'p0',category:'জনশক্তি এয়ানত',type:'income',amount:120,...extra});add('paid',{});add('other-month',{date:'2026-11-01',collectionMonth:'2026-12',amount:10});add('expense',{type:'expense',category:'Rent',financeV33:true,approvalStatus:'approved',paid:true,amount:30});add('pending',{type:'expense',category:'PENDING SENTINEL',financeV33:true,approvalStatus:'pending',paid:false,amount:999});add('mirror',{internalTransfer:true,personId:'',category:'ঊর্ধ্বতন এয়ানত (প্রদান)',amount:20});programs.push({...programBlank(),id:'prg',unitId:'main',date:'2026-12-12',title:'Synthetic meeting',status:'completed',expected:20,actual:0,guests:[{name:'Sample Guest'}],attendees:[{name:'Sample Attendee'}],notes:'Sample note'});programs.push({...programBlank(),id:'ann',unitId:'main',date:'2026-12-13',title:'Announcement sample',entryType:'announcement'});},all:()=>selectedScope=ALL_ID};"""+anchor)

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

 admin={'uid':'TEST_ADMIN','username':'test','role':'admin','access':{'monthly':'edit','unit':'edit','units':['*']},'details':{}}
 page.evaluate('(a)=>BSWAHub._setIdentity(a)',admin)
 page.evaluate('location.hash="#app=unit"');page.wait_for_timeout(750);f=next(x for x in page.frames if x.parent_frame);f.evaluate('__v37Dev8.seed()')
 call=lambda expr:f.evaluate('__v37Dev8.'+expr)
 annual=call("printFinance('annual')");assert '130.00' in annual and 'Historical assigned amounts' in annual and 'PENDING SENTINEL' not in annual,annual[:500]
 hist=call("printFinance('individual',{person:'p0',basis:'contribution',range:['2026-12-01','2026-12-31']})");assert '130.00' in hist and '2026-11-01' in hist
 cash=call("printFinance('individual',{person:'p0',basis:'transaction',range:['2026-12-01','2026-12-31']})");assert '130.00' not in cash and '120.00' in cash and '2026-11-01' not in cash
 monthly=call("printFinance('collection')");assert all('Synthetic '+str(i) in monthly for i in range(35));due=call("printFinance('outstanding')");assert 'Synthetic 0</td>' not in due
 f.evaluate('__v37Dev8.all()');ledger=call("printFinance('ledger')");assert 'PENDING SENTINEL' not in ledger and '120.00' in ledger and '30.00' in ledger and '<td>20.00</td>' not in ledger
 summary=call("printFinance('summary')");assert '90.00' in summary and 'Net movement for period' in summary and 'not an opening or closing' in summary
 upstream=call("printFinance('upstream')");assert '20.00' in upstream and 'do not add the two sides' in upstream
 f.evaluate('__v37Dev8.seed()');single=call("single('individual','prg')");assert 'Sample Guest' in single and 'Sample note' in single
 sheet=call("single('attendance','prg')");assert 'Sample Attendee' in sheet and 'absence is not inferred' in sheet and 'Sample Guest' not in sheet
 detail=call("printProgram('list',{guests:true})");assert 'Sample Guest' in detail and 'Completed' in detail;assert 'Sample Guest' not in call("printProgram('list')");assert 'Synthetic 0</td>' in call("printFinance('collection',{status:'paid'})") and 'Synthetic 1</td>' not in call("printFinance('collection',{status:'paid'})")
 call('menuFinance()');f.locator('#v37FinanceFormat').select_option('individual');assert f.locator('#v38FinancePerson').is_visible();f.get_by_text('Direct PDF unavailable. Use browser print.',exact=True).wait_for(timeout=5000);assert f.locator('#v37PrintOptions [data-print]').is_enabled();f.locator('#v37PrintOptions [data-cancel]').click();print('PASS invalid base URL falls back to browser print without an uncaught exception',flush=True)
 call('menuProgram()');f.locator('#v37ProgramFormat').select_option('attendance');assert f.locator('#v37ProgramOne').is_visible();f.locator('#v37PrintOptions [data-cancel]').click()
 print('PASS Dev8 actual module reports, 35-person monthly list, outstanding, contribution vs cash dates, annual totals, unpaid exclusion, consolidated transfer exclusion, programme detail and attendance options')
 styles=''.join(t.decode() for t in BeautifulSoup(unit,'html.parser').find_all('style'))
 for markup,landscape in [(annual,True),(monthly,False),(sheet,False),(detail,True)]:
  doc=browser.new_page();doc.route('**/*',lambda r:r.abort());doc.set_content('<html><head><meta charset="utf-8">'+styles+'<style>@page{size:A4 '+('landscape' if landscape else 'portrait')+';margin:10mm}</style></head><body class="v20-menu-print-mode v37-report-print"><section id="print-area" style="display:block">'+markup+'</section></body></html>');pdf=doc.pdf(prefer_css_page_size=True);doc.close();r=fitz.open(stream=pdf,filetype='pdf');assert len(r)>=1 and all((x.rect.width>x.rect.height)==landscape for x in r);assert sum(len(x.get_text()) for x in r)>100;r.close()
 assert not errors,errors
 print('PASS Dev8 four rendered PDF documents, page orientation and nonempty text; no uncaught errors')
 browser.close()
