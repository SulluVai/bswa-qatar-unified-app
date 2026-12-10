"""Print/Share same-source smoke test. Does not test native browser share or CDN renderer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parents[1]
s=(root/'developer/BSWA_Personal_Report_Module_Source_V26.html').read_text(encoding='utf-8')
# Keep this harness self-contained by using a minimal fixture.
css=re.search(r'<style id="v25-report-styles">(.*?)</style>',s,re.S).group(1)
v25=re.search(r'/\* V25: legible A4 report.*?(?=// V25: Load the two PDF renderer)',s,re.S).group(0)
v26=re.search(r'/\* V26: Share captures.*?(?=function v24DownloadPdf\(file\))',s,re.S).group(0)
stub="""
const reportVersion='student',year=2026,month=11,months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fields=Array.from({length:16},(_,i)=>({key:'k'+i,title:'পরীক্ষামূলক কার্যক্রম '+(i+1),unit:'দিন',type:i%3===0?'check':'number'}));
const days=()=>31, reportMemberName=()=> 'নমুনা শিক্ষার্থী',reportInstitution=()=> 'নমুনা শিক্ষা প্রতিষ্ঠান',reportBranch=()=> 'দোহা',showCommentDate=x=>x;
function rowOf(d){const v={};for(let i=0;i<16;i++)v['k'+i]=i%3===0?d%2===0:d%5;return v}
function total(f){let x=0;for(let d=1;d<=31;d++){const v=rowOf(d)[f.key];x+=(typeof v==='boolean'?Number(v):v)}return x}
const planValue=f=>100,formattedFieldValue=(f,v)=>String(v),prayerMonthlyGoal=()=>155,comments=()=>[{author:'Comment',date:'2026-12-04',text:'নমুনা মাসিক মন্তব্য'}];
const esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
function printReport(options={}){v25BuildPrintDocument();if(options.autoPrint!==false)window.print()}
const pdfFrames=[];
window.jspdf={jsPDF:class {addPage(){pdfFrames.push('new-page')} addImage(image,type,x,y,w,h){pdfFrames.push({imageType:type,x,y,w,h})} output(type){return new Blob([new Uint8Array(512)],{type:'application/pdf'})}}};
window.html2canvas=async ()=>{const canvas=document.createElement('canvas');canvas.width=100;canvas.height=140;return canvas};
const v24GetPdfLibrary=async()=>true;
"""
html=f'''<!doctype html><html lang="bn"><head><meta charset="utf-8"><style>
@page{{size:A4 portrait;margin:10mm}}body{{margin:0;background:#fff;font-family:sans-serif}}
#print-area.v25-report-active{{display:block;width:190mm}}
{css}</style></head><body><div id="print-area"></div><script>{stub}\n{v25}\n{v26}</script></body></html>'''
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1200,'height':1100})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(html,wait_until='domcontentloaded')
    page.evaluate('printReport({autoPrint:false})')
    before=page.locator('#print-area').inner_html()
    print('Printed pages:',page.locator('#print-area .v25-report-page').count())
    result=page.evaluate('''async()=>{const pdf=await v24CreatePdfFile();return {fileName:pdf.name,size:pdf.size,frames:pdfFrames}}''')
    after=page.locator('#print-area').inner_html()
    assert before==after,'share altered the print layout'
    count=page.locator('#print-area .v25-report-page').count()
    images=[x for x in result['frames'] if isinstance(x,dict)]
    assert len(images)==count,(len(images),count)
    assert all(x['imageType']=='PNG' and x['w']==190 and x['h']==277 for x in images),images
    assert result['size']>100,result
    assert not page.locator('.v26-share-print-capture').count(),'capture should be removed after PDF creation'
    assert not errors,errors
    print('PASS: Print and Share use identical HTML; PNG pages:',len(images),'; output file:',result['fileName'])
    b.close()
