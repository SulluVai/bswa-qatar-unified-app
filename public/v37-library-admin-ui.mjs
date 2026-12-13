import * as cloud from './v37-library-admin.mjs';
// Uses textContent and native form fields for all remote data. No remote HTML.
export async function mountCentralLibrary(panel,{T,valid}){
 const root=document.createElement('section');root.className='v36-section';panel.append(root);
 const el=(tag,text,parent=root)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e;};
 const btn=(text,fn,parent=root)=>{const b=el('button',text,parent);b.type='button';b.className='v36-action';b.onclick=()=>run(fn);return b;};
 const onAuth=()=>{if(!valid())root.remove();};window.addEventListener('bswa-hub-auth-changed',onAuth);const observer=new MutationObserver(()=>{if(!root.isConnected||!valid()){root.remove();observer.disconnect();window.removeEventListener('bswa-hub-auth-changed',onAuth);}});observer.observe(document.getElementById('v36MasterSettings')||panel,{attributes:true,attributeFilter:['open'],childList:true,subtree:true});
 const status=el('p',T('অনুমতি পরীক্ষা চলছে…','Checking permissions…'));status.setAttribute('role','status');
 let busy=false,selected=null,records=[];const controls=[];
 function check(){if(!root.isConnected||!valid())throw Error('Settings or account changed. Reopen settings.');}
 async function run(fn){if(busy)return;busy=true;controls.forEach(c=>c.disabled=true);try{check();await fn();check();}catch(e){if(root.isConnected)status.textContent=e.message||String(e);}finally{busy=false;controls.forEach(c=>c.disabled=false);kind.disabled=!!selected;}}
 let p;try{p=await cloud.libraryPermissions();check();}catch(e){status.textContent=T('ক্লাউড ব্যবস্থাপনা সংযোগ নেই।','Cloud management unavailable.');return;}
 if(!p.manager){root.remove();return;}
 el('h3',T('কেন্দ্রীয় লাইব্রেরি ব্যবস্থাপনা (খসড়া)','Central Library Management (drafts)'));
 el('p',T('শুধু পরীক্ষামূলক মেটাডেটা ও পাঠ্যসূচির খসড়া। বইয়ের মূল লেখা বা ছবি দেবেন না। প্রকাশের জন্য পৃথক প্রশাসক অনুমোদন প্রয়োজন।','Emulator-only metadata and syllabus drafts. Do not enter full book text or images. Metadata publication requires separate administrator approval.'));
 const label=(name,input)=>{const l=el('label',name);l.className='v37-pref-slider';input.setAttribute('aria-label',name);l.append(input);controls.push(input);return input;};
 const selector=label(T('সংরক্ষিত খসড়া','Saved draft'),document.createElement('select'));
 const kind=label(T('ধরন','Type'),document.createElement('select'));kind.add(new Option(T('বই','Book'),'book'));kind.add(new Option(T('পাঠ্যসূচি','Syllabus'),'syllabus'));
 const title=label(T('মূল শিরোনাম','Original title'),document.createElement('input'));title.maxLength=240;
 const author=label(T('লেখক','Author'),document.createElement('input'));author.maxLength=240;
 const category=label(T('বিভাগ','Category'),document.createElement('input'));category.maxLength=120;
 const details=label(T('বিবরণ / পাঠ্যসূচির প্রয়োজনীয়তা','Description / study requirements'),document.createElement('textarea'));details.maxLength=8000;details.rows=5;
 const state=label(T('অবস্থা','Status'),document.createElement('select'));state.add(new Option(T('খসড়া','Draft'),'draft'));state.add(new Option(T('আর্কাইভ','Archived'),'archived'));
 function fill(d){selected=d||null;kind.value=d?.kind||'book';kind.disabled=!!d;title.value=d?.title||'';author.value=d?.author||'';category.value=d?.category||'';details.value=d?.details||'';state.value=d?.status||'draft';selector.value=d?.id||'';}
 selector.onchange=()=>fill(records.find(r=>r.id===selector.value));
 async function refresh(id){records=await cloud.listLibraryDrafts();check();selector.replaceChildren(new Option(T('নতুন খসড়া','New draft'),''));records.forEach(r=>selector.add(new Option(r.title+' · '+r.status,r.id)));fill(records.find(r=>r.id===id));status.textContent=T('খসড়া: ','Drafts loaded: ')+records.length;}
 controls.push(btn(T('খসড়া পুনরায় লোড','Reload drafts'),async()=>{if(confirm(T('অসংরক্ষিত পরিবর্তন বাদ দেবেন?','Discard unsaved changes?')))await refresh(selected?.id);}));
 controls.push(btn(T('খসড়া সংরক্ষণ','Save draft'),async()=>{const d={kind:kind.value,title:title.value,author:author.value,category:category.value,details:details.value,status:state.value};const saved=await cloud.saveLibraryDraft(selected?.id,d,selected?.revision||0);check();await refresh(saved.id);status.textContent=T('সংরক্ষিত সংস্করণ: ','Saved revision: ')+saved.revision;}));
 if(p.admin){el('h3',T('লাইব্রেরি ম্যানেজার অনুমতি','Library Manager permission'));el('p',T('এই অনুমতি শুধু লাইব্রেরির খসড়ার জন্য; ফাইন্যান্স বা ইউনিট অনুমতি পরিবর্তন করে না।','This permission applies to library drafts only, not finance or unit permissions.'));const accounts=label(T('অ্যাকাউন্ট','Account'),document.createElement('select'));accounts.add(new Option(T('অ্যাকাউন্ট লোড করুন','Load accounts'),''));controls.push(btn(T('অ্যাকাউন্ট তালিকা','Load accounts'),async()=>{const rows=await cloud.listLibraryAccounts();check();accounts.replaceChildren(new Option(T('নির্বাচন করুন','Select account'),''));rows.forEach(a=>accounts.add(new Option(a.name,a.uid)));status.textContent=T('অ্যাকাউন্ট লোড হয়েছে: ','Accounts loaded: ')+rows.length;}));controls.push(btn(T('বর্তমান অনুমতি','Check permission'),async()=>{if(!accounts.value)throw Error('Select account.');const yes=await cloud.getLibraryManager(accounts.value);check();status.textContent=yes?T('অনুমতি সক্রিয়','Manager active'):T('অনুমতি নেই','Manager inactive');}));for(const [on,bn,en] of [[true,'অনুমতি দিন','Grant permission'],[false,'অনুমতি প্রত্যাহার','Revoke permission']])controls.push(btn(T(bn,en),async()=>{if(!accounts.value)throw Error('Select account.');const uid=accounts.value;if(!confirm(T('নির্বাচিত অ্যাকাউন্টের অনুমতি পরিবর্তন করবেন?','Change permission for selected account?')))return;await cloud.setLibraryManager(uid,on);check();status.textContent=T('অনুমতি হালনাগাদ হয়েছে','Permission updated');}));}
 if(p.admin){
 el('h3',T('মেটাডেটা প্রকাশ (পরীক্ষামূলক)','Metadata publication (test)'));
 el('p',T('শুধু শিরোনাম, লেখক ও বিভাগ প্রকাশিত হবে। খসড়ার বিবরণ, মূল বই বা ছবি নয়।','Only title, author, category and type are published. No draft details, book text or covers.'));
 const pub=label(T('প্রকাশিত রেকর্ড','Publication record'),document.createElement('select'));pub.add(new Option(T('নির্বাচন করুন','Select record'),''));let published=[];
 const rights=label(T('প্রকাশের অনুমতি যাচাই করা হয়েছে','Publication rights verified'),document.createElement('input'));rights.type='checkbox';rights.checked=false;
 const refreshPub=async()=>{const m=await import('./v37-library-publication.mjs');published=await m.listPublicationAdmin();check();pub.replaceChildren(new Option(T('নির্বাচন করুন','Select record'),''));published.forEach(r=>pub.add(new Option(r.title+' · '+r.status,r.id)));};
 controls.push(btn(T('প্রকাশিত তালিকা লোড','Load publications'),async()=>{await refreshPub();status.textContent=T('প্রকাশিত তালিকা লোড হয়েছে','Publication list loaded');}));
 controls.push(btn(T('সংরক্ষিত খসড়ার মেটাডেটা প্রকাশ','Publish saved draft metadata'),async()=>{if(!selected||selected.status!=='draft'||!rights.checked)throw Error('Select a saved draft and explicitly verify publication rights.');const d=selected;const m=await import('./v37-library-publication.mjs');await refreshPub();const old=published.find(x=>x.id===d.id);if(!confirm(T('শুধু সংরক্ষিত মেটাডেটা প্রকাশ করবেন?','Publish only the saved metadata?')))return;await m.publishLibraryMetadata(d.id,d.revision,old?.revision||0);check();rights.checked=false;await refreshPub();status.textContent=T('মেটাডেটা প্রকাশিত হয়েছে','Metadata published');}));
 controls.push(btn(T('প্রকাশনা প্রত্যাহার','Unpublish metadata'),async()=>{const row=published.find(x=>x.id===pub.value);if(!row||row.status!=='published')throw Error('Select a published record.');if(!confirm(T('প্রকাশনা প্রত্যাহার করবেন?','Unpublish this metadata?')))return;const m=await import('./v37-library-publication.mjs');await m.archiveLibraryMetadata(row.id,row.revision);check();await refreshPub();status.textContent=T('প্রকাশনা প্রত্যাহার করা হয়েছে','Publication withdrawn');}));
 }
 await run(()=>refresh());
}
