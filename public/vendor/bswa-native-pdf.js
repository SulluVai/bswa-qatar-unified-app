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
   const landscape=width>height, pageW=landscape?841.89:595.28,pageH=landscape?595.28:841.89,margin=13*72/25.4;
   const ptW=Math.min(pageW-2*margin,(pageH-2*margin)*width/height),ptH=ptW*height/width;
   const x=(pageW-ptW)/2,y=pageH-margin-ptH;
   obj(p,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${img} 0 R >> >> /Contents ${content} 0 R >>`);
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
 const SCALE=2;let directoryLogo=null;
 function makePage(landscape=false){const width=landscape?994:700,height=landscape?700:994,canvas=document.createElement('canvas');canvas.width=width*SCALE;canvas.height=height*SCALE;const ctx=canvas.getContext('2d',{alpha:false});ctx.scale(SCALE,SCALE);ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);return {canvas,ctx,y:0,width,height,landscape}}
 function font(ctx,size=12,bold=false){ctx.font=(bold?'700 ':'400 ')+size+'px "Noto Sans Bengali","Hind Siliguri","SolaimanLipi",Arial,sans-serif'}
 function text(node){if(!node)return '';const read=n=>n.nodeType===3?n.textContent:n.nodeName==='BR'?'\n':Array.from(n.childNodes||[],read).join('');return read(node).replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim()}
 const graphemes=s=>typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s),x=>x.segment):Array.from(s);
 function wrap(ctx,s,maxWidth){const lines=[];for(const para of String(s||'').split(/\n/)){if(!para.trim()){lines.push('');continue}let line='';const tokens=para.match(/\S+\s*/gu)||[para];for(let token of tokens){if(ctx.measureText(line+token).width<=maxWidth){line+=token;continue}if(line)lines.push(line.trimEnd());line='';for(const character of graphemes(token)){if(ctx.measureText(line+character).width>maxWidth&&line){lines.push(line);line=''}line+=character}}if(line)lines.push(line.trimEnd())}return lines.length?lines:['']}
 function lineText(page,t,x,y,maxWidth,size=11,bold=false,color='#233943',lineHeight=size*1.35){const {ctx}=page;font(ctx,size,bold);ctx.fillStyle=color;for(const l of wrap(ctx,t,maxWidth)){ctx.fillText(l,x,y);y+=lineHeight}return y}
 function header(page,section){const {ctx,width}=page;ctx.textAlign='center';ctx.direction='rtl';ctx.font='400 19px "Noto Naskh Arabic",Amiri,Arial,sans-serif';ctx.fillStyle='#143d4e';ctx.fillText('بسم الله الرحمن الرحيم',width/2,23);ctx.direction='ltr';if(directoryLogo)ctx.drawImage(directoryLogo,30,28,44,51);font(ctx,17,true);ctx.fillStyle='#0c4566';ctx.fillText('বাংলাদেশ স্টুডেন্ট ওয়েলফেয়ার এসোসিয়েশন',width/2,55,width-160);ctx.textAlign='left';page.y=81;const sub=section.querySelector('.print-sub');if(sub)page.y=lineText(page,text(sub),30,page.y,width-60,11,false,'#476074',15)+3;const title=section.querySelector('h2');if(title&&section.classList.contains('v35-directory-page'))page.y=lineText(page,text(title),30,page.y+5,width-60,13,true,'#0b5364',17)+2;ctx.strokeStyle='#b9d6df';ctx.beginPath();ctx.moveTo(28,page.y);ctx.lineTo(width-28,page.y);ctx.stroke();page.y+=11}
 function findTable(pageNode){return pageNode.querySelector('.student-print-table,.student-print-summary-table,table')}
 function renderOne(node,output){const directory=node.classList.contains('v35-directory-page'),landscape=node.dataset.orientation==='landscape';let page=makePage(landscape);const start=()=>header(page,node);const finish=()=>output.push({canvas:page.canvas,directory});const next=()=>{finish();page=makePage(landscape);start()};start();
 const title=node.querySelector('h2');if(title&&!directory&&!node.classList.contains('v29-share-daily'))page.y=lineText(page,text(title),30,page.y,page.width-60,13,true,'#0b5364',18)+5;
 const table=findTable(node);if(table){const rows=Array.from(table.querySelectorAll('tr')),cols=Math.max(0,...rows.map(row=>row.children.length));if(cols>=2){const x0=23,w=page.width-46;let widths;if(directory){const serial=30,name=cols===2?w-serial:Math.min(w*.37,190);widths=[serial,name,...Array.from({length:Math.max(0,cols-2)},()=> (w-serial-name)/Math.max(1,cols-2))]}else widths=cols===5?[.43,.145,.145,.135,.145].map(r=>w*r):Array.from({length:cols},(_,i)=>i===0?31:(w-31)/(cols-1));const crowded=!directory&&cols>9,size=crowded?(cols>22?7.3:8.6):(directory&&cols>7?10:11),lineH=crowded?9.3:13;
 const measure=(row,isHead)=>{const cells=Array.from(row.children);let height=crowded?(isHead?61:17):(isHead?31:29);const contents=widths.map((cw,i)=>{font(page.ctx,size,isHead||cells[i]?.tagName==='TH');const lines=wrap(page.ctx,text(cells[i]),cw-7);height=Math.max(height,lines.length*lineH+7);return {lines,bold:isHead||cells[i]?.tagName==='TH'}});return {row,height,contents,isHead}};
 const draw=(item,ri)=>{let x=x0;for(let ci=0;ci<cols;ci++){const cw=widths[ci],c=page.ctx;c.fillStyle=item.isHead?'#e9f4f7':item.row.classList.contains('v35-friday')?'#eaf5ed':ri%2?'#fff':'#f8fcfd';c.fillRect(x,page.y,cw,item.height);c.strokeStyle='#b9cbd2';c.lineWidth=.65;c.strokeRect(x+.3,page.y+.3,cw,item.height);font(c,size,item.contents[ci].bold);c.fillStyle='#263b45';let yy=page.y+lineH+2;for(const l of item.contents[ci].lines){c.fillText(l,x+3.5,yy,Math.max(5,cw-7));yy+=lineH}x+=cw}page.y+=item.height};
 let head=null;for(let ri=0;ri<rows.length;ri++){const row=rows[ri],item=measure(row,ri===0);if(ri===0)head=item;if(page.y+item.height>page.height-48){next();if(ri>0&&head)draw(head,0);if(page.y+item.height>page.height-48)throw Error('A table row is too long for one PDF page; reduce selected directory fields or shorten the entry.')}draw(item,ri)}page.y+=8;}}
 const notes=node.querySelectorAll('.student-print-note p');if(notes.length){if(page.y+28>page.height-40)next();page.y=lineText(page,'পরামর্শ',30,page.y+12,page.width-60,13,true,'#0b5364')+5;for(const item of notes){font(page.ctx,11);for(const l of wrap(page.ctx,text(item),page.width-64)){if(page.y+15>page.height-40)next();page.y=lineText(page,l,32,page.y+3,page.width-64,11,false,'#394f5c',15)}}}
 for(const note of node.querySelectorAll(':scope > .print-note')){font(page.ctx,9);const lines=wrap(page.ctx,text(note),page.width-62);for(const l of lines){if(page.y+13>page.height-35)next();page.y=lineText(page,l,31,page.y+4,page.width-62,9,false,'#778792',12)}}finish();}
 function canvasToJpeg(canvas){const uri=canvas.toDataURL('image/jpeg',0.87),raw=atob(uri.split(',')[1]||'');if(!raw)throw Error('Unable to create PDF image');const jpeg=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)jpeg[i]=raw.charCodeAt(i);return {jpeg,width:canvas.width,height:canvas.height}}
 async function create(pages){if(!Array.isArray(pages)||!pages.length)throw Error('No report pages were supplied');if(document.fonts?.ready)await document.fonts.ready;
 if(!directoryLogo){try{const svg=document.querySelector('.brand-emblem .bswa-logo,.brand-emblem svg,#hubLogoMark svg')?.cloneNode(true);const im=new Image();if(svg){svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','100');svg.setAttribute('height','115');svg.setAttribute('color','#0c4566');svg.querySelectorAll('path').forEach(p=>p.setAttribute('fill','#0c4566'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))}else im.src='/icons/bswa-192.png';await im.decode();directoryLogo=im}catch{}}
 const output=[];for(const node of pages)renderOne(node,output);for(let i=0;i<output.length;i++){const item=output[i],c=item.canvas.getContext('2d'),w=item.canvas.width/SCALE,h=item.canvas.height/SCALE;c.save();c.setTransform(SCALE,0,0,SCALE,0,0);font(c,9);c.fillStyle='#657984';c.textAlign='right';c.fillText('Page '+(i+1)+' / '+output.length,w-25,h-12);if(item.directory){c.textAlign='left';c.fillText('BSWA Qatar · Internal use only',25,h-12)}c.restore()}
 const result=buildPdf(output.map(x=>canvasToJpeg(x.canvas)));if(result.size<500)throw Error('PDF renderer returned an empty document');return result;}

 root.BSWANativePDF={create};
})(window);
