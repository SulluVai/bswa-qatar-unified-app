import {supportNotices} from './v37-support-notices-core.mjs';
// Local-emulator only. Owner-scoped cloud read markers; no background push service.
export function createSupportInbox({session,load,changed,readState=null,clock=Date.now}){
 let identity='',rows=[],seen=new Set(),generation=0,busy=false,last=0,error='';
 const key=s=>s?`${s.uid}:${s.admin?'admin':'member'}`:'';
 function reset(){const k=key(session());if(k!==identity){identity=k;rows=[];seen=new Set();generation++;busy=false;last=0;error='';return true;}return false;}
 function status(){reset();return error;}
 function notices(lang){reset();const s=session();return s?supportNotices(rows,s.uid,s.admin,seen,lang):[];}
 function mark(id){reset();const s=session(),g=generation;if(s&&notices('en').some(n=>n.id===id)){seen.add(id);changed();if(readState)return Promise.resolve().then(()=>readState.mark(s.uid,id)).catch(()=>{if(g===generation&&key(session())===identity){seen.delete(id);error='read-state-unavailable';changed();}});}}
 async function refresh(force=false){const switched=reset();if(switched)changed();const s=session();if(!s||busy||(!force&&last&&clock()-last<120000))return;const g=generation;busy=true;last=clock();error='';try{const next=await load(s.admin);if(g!==generation||key(session())!==identity)return;rows=next.map(({id,ownerUid,revision,reviewedBy,status,updatedAt,type})=>({id,ownerUid,revision,reviewedBy,status,updatedAt,type}));const active=new Set(supportNotices(rows,s.uid,s.admin,new Set(),'en').map(n=>n.id));seen=new Set([...seen].filter(x=>active.has(x)));if(readState){try{const saved=await readState.load(s.uid,[...active]);if(g!==generation||key(session())!==identity)return;for(const x of saved)if(active.has(x))seen.add(x);}catch{if(g===generation&&key(session())===identity)error='read-state-unavailable';}}}catch(e){if(g===generation&&key(session())===identity){rows=[];error='unavailable';}}finally{if(g===generation){busy=false;changed();}}}
 return {notices,mark,refresh,status};
}
if(typeof window!=='undefined'&&['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('emulator')==='1'){
 const session=()=>{const c=window.BSWACloud,u=c?.getUser?.(),a=c?.getAccount?.();return window.BSWA_USE_EMULATORS&&u&&a?.uid===u&&c.getAuth?.()?.currentUser?.uid===u?{uid:u,admin:a.role==='admin'}:null;};
 const inbox=createSupportInbox({session,load:async admin=>(await import('./v37-help-cloud.mjs')).listTickets(admin),readState:{load:async(...a)=>(await import('./v37-private-read-state.mjs')).load(...a),mark:async(...a)=>(await import('./v37-private-read-state.mjs')).mark(...a)},changed:()=>window.dispatchEvent(new Event('bswa-global-notices-changed'))});
 window.BSWA37SupportInbox=inbox;
 const refresh=()=>{if(!document.hidden)void inbox.refresh();};
 window.addEventListener('bswa-hub-auth-changed',()=>{inbox.notices('en');window.dispatchEvent(new Event('bswa-global-notices-changed'));refresh();});window.addEventListener('bswa-v37-support-changed',()=>void inbox.refresh(true));document.getElementById('hubNotificationsButton')?.addEventListener('click',()=>void inbox.refresh(true));document.addEventListener('visibilitychange',refresh);window.addEventListener('focus',refresh);setInterval(refresh,120000);refresh();
}
