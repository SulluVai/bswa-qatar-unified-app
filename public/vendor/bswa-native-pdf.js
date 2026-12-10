/* BSWA V31: Small, dependency-free A4 PDF renderer using browser Canvas.
 * Keeps report data on-device; never sends report content to a PDF service.
 * Draws the same report data into a compact A4 layout; the online renderer
 * can be used when pixel-identical print styling is required.
 */
(function(root){'use strict';
 const enc=new TextEncoder();
 const bytes=s=>enc.encode(s);
 const join=items=>{const len=items.reduce((n,a)=>n+a.length,0),out=new Uint8Array(len);let off=0;for(const a of items){out.set(a,off);off+=a.length}return out};
 function buildPdf(images){
  const parts=[bytes('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')],offsets=[0];let length=parts[0].length;
  const push=b=>{parts.push(b);length+=b.length};
  const obj=(no,contents)=>{offsets[no]=length;push(bytes(no+' 0 obj\n'));push(contents instanceof Uint8Array?contents:bytes(contents));push(bytes('\nendobj\n'))};
  const kids=images.map((_,i)=>3+i*3+' 0 R').join(' ');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+kids+'] >>');
  for(let i=0;i<images.length;i++){
   const {jpeg,width,height}=images[i],p=3+i*3,img=4+i*3,content=5+i*3;
   const mmW=184, mmH=Math.min(271,mmW*height/width),ptW=mmW*72/25.4,ptH=mmH*72/25.4;
   const x=13*72/25.4,y=841.89-13*72/25.4-ptH;
   obj(p,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${img} 0 R >> >> /Contents ${content} 0 R >>`);
   obj(img,join([bytes(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),jpeg,bytes('\nendstream')]));
   const stream=`q\n${ptW.toFixed(3)} 0 0 ${ptH.toFixed(3)} ${x.toFixed(3)} ${y.toFixed(3)} cm\n/Im0 Do\nQ\n`;
   obj(content,`<< /Length ${bytes(stream).length} >>\nstream\n${stream}endstream`);
  }
  const xref=length,max=2+images.length*3;
  push(bytes(`xref\n0 ${max+1}\n0000000000 65535 f \n`));
  for(let i=1;i<=max;i++)push(bytes(String(offsets[i]).padStart(10,'0')+' 00000 n \n'));
  push(bytes(`trailer\n<< /Size ${max+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
  return new Blob(parts,{type:'application/pdf'});
 }
 const WIDTH=700,HEIGHT=994,SCALE=2;let directoryLogo=null;
 function makePage(){const canvas=document.createElement('canvas');canvas.width=WIDTH*SCALE;canvas.height=HEIGHT*SCALE;const ctx=canvas.getContext('2d',{alpha:false});ctx.scale(SCALE,SCALE);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,WIDTH,HEIGHT);return {canvas,ctx,y:0}}
 function font(ctx,size=12,bold=false){ctx.font=(bold?'700 ':'400 ')+size+'px "Noto Sans Bengali","Hind Siliguri","SolaimanLipi",Arial,sans-serif'}
 function text(node){return String(node?.innerText||node?.textContent||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim()}
 function wrap(ctx,s,maxWidth){const lines=[];for(const para of String(s||'').split(/\n/)){if(!para.trim()){lines.push('');continue}let line='';const tokens=para.match(/\S+\s*/gu)||[para];for(let token of tokens){if(ctx.measureText(line+token).width<=maxWidth){line+=token;continue}if(line)lines.push(line.trimEnd());line='';for(const character of Array.from(token)){if(ctx.measureText(line+character).width>maxWidth&&line){lines.push(line);line=''}line+=character}}if(line)lines.push(line.trimEnd())}return lines.length?lines:['']}
 function lineText(page,t,x,y,maxWidth,size=11,bold=false,color='#233943',lineHeight=size*1.35){const {ctx}=page;font(ctx,size,bold);ctx.fillStyle=color;const lines=wrap(ctx,t,maxWidth);for(const l of lines){ctx.fillText(l,x,y);y+=lineHeight}return y}
 function header(page,section){const {ctx}=page;ctx.fillStyle='#0c5777';ctx.fillRect(0,0,WIDTH,11);page.y=45;if(directoryLogo&&section.classList?.contains('v35-directory-page')){ctx.drawImage(directoryLogo,28,24,45,45);page.y=50;}
  ctx.textAlign='center';font(ctx,17,true);ctx.fillStyle='#0c4566';ctx.fillText('বাংলাদেশ স্টুডেন্ট ওয়েলফেয়ার এসোসিয়েশন',WIDTH/2,page.y);ctx.textAlign='left';page.y+=27;
  const subtitle=section.querySelector('.print-sub');if(subtitle){page.y=lineText(page,text(subtitle),36,page.y,628,11,false,'#476074',15)+13}else page.y+=15;
  ctx.strokeStyle='#b9d6df';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(32,page.y);ctx.lineTo(WIDTH-32,page.y);ctx.stroke();page.y+=16;
 }
 function findTable(pageNode){return pageNode.querySelector('.student-print-table,.student-print-summary-table,table')}
 function drawTable(page,table){if(!table)return;
  const rows=Array.from(table.querySelectorAll('tr'));if(!rows.length)return;
  const cols=Math.max(...rows.map(r=>r.children.length));if(cols<2)return;
  const x0=23,w=WIDTH-46;
  const widths=cols===5?[0.43,0.145,0.145,0.135,0.145].map(r=>w*r):Array.from({length:cols},(_,i)=>i===0?31:(w-31)/(cols-1));
  const crowded=cols>9,size=crowded?(cols>22?7.3:8.6):11;
  for(let ri=0;ri<rows.length;ri++){
   const row=rows[ri],cells=Array.from(row.children);let height=crowded?(ri===0?63:17):(ri===0?36:32),contents=[];
   for(let i=0;i<cols;i++){
    const txt=text(cells[i]),cw=widths[i]-7; font(page.ctx,ri===0?size:size,ri===0||cells[i]?.tagName==='TH');
    const lines=wrap(page.ctx,txt,cw),lineH=crowded?9.3:13;
    contents.push({lines,lineH});height=Math.max(height,lines.length*lineH+7);
   }
   if(page.y+height>HEIGHT-38){ // A4 continuation if extra user-written notes make the page longer
    page._newPage();header(page,table.closest('.v29-share-page')||table.parentElement);
   }
   let x=x0;for(let ci=0;ci<cols;ci++){
    const cw=widths[ci];page.ctx.fillStyle=ri===0?'#e9f4f7':row.classList.contains('v35-friday')?'#eaf5ed':ri%2?'#fff':'#f8fcfd';page.ctx.fillRect(x,page.y,cw,height);
    page.ctx.strokeStyle='#b9cbd2';page.ctx.lineWidth=.65;page.ctx.strokeRect(x+.3,page.y+.3,cw,height);
    font(page.ctx,size,ri===0||cells[ci]?.tagName==='TH');page.ctx.fillStyle='#263b45';
    const {lines,lineH}=contents[ci];let y=page.y+lineH+2;
    for(const l of lines){if(y>page.y+height-2)break;page.ctx.fillText(l,x+3.5,y,Math.max(5,cw-7));y+=lineH}x+=cw;
   }page.y+=height;
  }
  page.y+=13;
 }
 function renderOne(node,output){let page=makePage();page._newPage=()=>{output.push({canvas:page.canvas});page=makePage();page._newPage=()=>{output.push({canvas:page.canvas});page=makePage();};};
  header(page,node);
  const title=node.querySelector('h2');if(title){page.y=lineText(page,text(title),30,page.y,630,13,true,'#0b5364',18)+7;}
  drawTable(page,findTable(node));
  const notes=node.querySelectorAll('.student-print-note p');if(notes.length){page.y=lineText(page,'পরামর্শ',30,page.y+12,630,13,true,'#0b5364')+5;
   for(const item of notes){font(page.ctx,11);const lines=wrap(page.ctx,text(item),630);if(page.y+lines.length*15>HEIGHT-30){output.push({canvas:page.canvas});page=makePage();page._newPage=()=>{};header(page,node)}page.y=lineText(page,text(item),32,page.y+8,628,11,false,'#394f5c',15)+6;}}
  // Include neutral notes when present. Explanatory prayer-target line was removed in V31.
  for(const note of Array.from(node.querySelectorAll(':scope > .print-note'))){if(page.y>HEIGHT-75)break;page.y=lineText(page,text(note),31,page.y+8,630,9,false,'#778792',12)+4;}
  output.push({canvas:page.canvas});
 }
 function canvasToJpeg(canvas){const uri=canvas.toDataURL('image/jpeg',0.87),raw=atob(uri.split(',')[1]||'');if(!raw)throw Error('Unable to create PDF image');const jpeg=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)jpeg[i]=raw.charCodeAt(i);return {jpeg,width:canvas.width,height:canvas.height}}
 async function create(pages){if(!Array.isArray(pages)||!pages.length)throw Error('No report pages were supplied');if(document.fonts?.ready)await document.fonts.ready;if(pages.some(x=>x.classList.contains('v35-directory-page'))&&!directoryLogo){try{const im=new Image();im.src='/icons/bswa-192.png';await im.decode();directoryLogo=im}catch{}}
  const output=[];for(const node of pages)renderOne(node,output);
  const result=buildPdf(output.map(x=>canvasToJpeg(x.canvas)));
  if(result.size<500)throw Error('PDF renderer returned an empty document');return result;
 }

 root.BSWANativePDF={create};
})(window);
