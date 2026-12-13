const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const index=read('public/index.html');const defaults=JSON.parse(index.match(/^const defaults=(.*);$/m)[1]);assert.deepEqual(JSON.parse(read('public/site-content.json')),defaults,'default content parity');
for(const [file,module] of [['Personal_Report','monthly'],['Unit','unit']]){
 const html=read(`developer/BSWA_${file}_Module_Source_V33.html`);assert(!html.includes('bswa-shared-auth.js'));
 const source=html.slice(html.indexOf('/* BSWA Hub V3:'),html.indexOf('</script>',html.indexOf('/* BSWA Hub V3:')));
 const hooks={},calls=[];let identity={uid:'synthetic-A'};const storage={test:true};
 const context={parent:{BSWAHub:{storageFor:m=>{calls.push(['storage',m]);return storage},current:()=>identity,logout:()=>calls.push(['logout']),openAuth:mode=>calls.push(['auth',mode]),childError:(...a)=>calls.push(['error',...a])}},window:{addEventListener:(n,f)=>hooks[n]=f},document:{addEventListener:(n,f,capture)=>{assert(capture);hooks[n]=f}}};
 vm.createContext(context);vm.runInContext(source,context);assert.equal(vm.runInContext('localStorage',context),storage);assert.deepEqual(calls,[['storage',module]]);assert.equal(context.window.BSWAShared.current(),identity);identity={uid:'synthetic-B'};assert.equal(context.window.BSWAShared.current(),identity);
 let prevented=0,stopped=0;const event=target=>({target,preventDefault:()=>prevented++,stopImmediatePropagation:()=>stopped++});
 hooks.submit(event({id:'authForm'}));hooks.submit(event({id:'accountSignupForm'}));hooks.submit(event({id:'ordinaryForm'}));
 hooks.click(event({closest:q=>q.includes('#logoutBtn')?{}:null}));context.window.BSWAShared.logout();hooks.error({message:'synthetic error'});
 assert.deepEqual(calls.slice(1),[['auth','login'],['auth','register'],['logout'],['logout'],['error',module,'synthetic error']]);assert.equal(prevented,3);assert.equal(stopped,3);
}
assert(/bswa-qatar-v37-dev16-shell-[34567]/.test(read('public/sw.js')));
const deploy=spawnSync(process.execPath,[path.join(root,'tools/block-v37-development-deploy.cjs')],{encoding:'utf8'});assert.equal(deploy.status,1);assert(deploy.stderr.includes('Production deployment blocked'));
console.log('PASS pre-RC1 default content parity, parent authentication adapter mocks, cache version and deployment rejection');
