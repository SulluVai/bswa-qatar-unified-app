'use strict';
// Limited Hosting-only release. Default firebase.json and local guards remain intact.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const manifest=require('./v37-rc1-release-manifest.json');
const stage=path.join(root,'v37-release-stage'), publicDir=path.join(stage,'public');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const fail=m=>{throw Error(m)};
function normalFile(base,name){
 if(!/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(name)||name.split('/').some(x=>x==='.'||x==='..'||x.startsWith('.')))fail('Unsafe manifest path: '+name);
 let p=base;for(const part of name.split('/')){p=path.join(p,part);if(fs.lstatSync(p).isSymbolicLink())fail('Symlink rejected: '+name);}
 if(!fs.lstatSync(p).isFile())fail('Not a file: '+name);return p;
}
function list(base){let out=[];function walk(p,prefix){for(const d of fs.readdirSync(p,{withFileTypes:true})){const n=prefix+d.name;if(d.isSymbolicLink())fail('Staging symlink rejected: '+n);if(d.isDirectory())walk(path.join(p,d.name),n+'/');else if(d.isFile())out.push(n);else fail('Unexpected file type: '+n);}}walk(base,'');return out.sort();}
function configCheck(){const c=JSON.parse(fs.readFileSync(path.join(root,'firebase.v37-rc1.json'),'utf8'));if(Object.keys(c).length!==1||c.hosting.public!=='v37-release-stage/public'||JSON.stringify(c.hosting.predeploy)!==JSON.stringify(['node tools/v37-rc1-stage.cjs --predeploy']))fail('Unexpected release config');const old=JSON.parse(fs.readFileSync(path.join(root,'firebase.json'),'utf8'));for(const area of ['hosting','firestore'])if(!old[area].predeploy.includes('node tools/block-v37-development-deploy.cjs'))fail('Default guard missing');}
function verify(){configCheck();if(fs.lstatSync(stage).isSymbolicLink()||fs.lstatSync(publicDir).isSymbolicLink())fail('Unsafe stage directory');const expected=Object.keys(manifest.staged).sort();if(JSON.stringify(list(publicDir))!==JSON.stringify(expected))fail('Unexpected or missing staged assets. Do not deploy.');for(const n of expected)if(sha(fs.readFileSync(normalFile(publicDir,n)))!==manifest.staged[n])fail('Staged hash mismatch: '+n);console.log(`PASS ${expected.length} exact public assets; no private files; Hosting-only config; default deploy guard retained`);}
function build(){configCheck();if(fs.existsSync(stage)){verify();return;}const src=path.join(root,'public');if(fs.lstatSync(src).isSymbolicLink())fail('Unsafe source public directory');const prepared=[];for(const [n,h] of Object.entries(manifest.source)){let b=fs.readFileSync(normalFile(src,n));if(sha(b)!==h)fail('Source hash mismatch: '+n+'; reinstall exact candidate.');for(const [a,z] of manifest.transforms[n]||[]){const text=b.toString('utf8');if(!text.includes(a))fail('Transform source not found');b=Buffer.from(text.split(a).join(z),'utf8');}if(sha(b)!==manifest.staged[n])fail('Prepared hash mismatch: '+n);prepared.push([n,b]);}fs.mkdirSync(stage);fs.mkdirSync(publicDir);for(const [n,b] of prepared){const p=path.join(publicDir,n);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b,{flag:'wx'});}verify();}
try{const mode=process.argv[2]||'--stage';if(mode==='--stage')build();else if(mode==='--check')verify();else if(mode==='--predeploy')fail('Limited release superseded by owner decision. Complete deferred scope before release.');else fail('Unknown command');}catch(e){console.error('V37 RC1 blocked: '+e.message);process.exitCode=1;}
