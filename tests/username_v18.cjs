const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');const src=fs.readFileSync(path.join(root,'public/cloud-runtime.mjs'),'utf8');
const match=src.match(/async function changeUsername\(input\)\{[\s\S]*?\}\nasync function authenticate\(/);
assert(match,'changeUsername function exists');
const claims = new Map([['my-old',{uid:'u1'}],['taken',{uid:'u2'}]]);
const user={username:'my-old'};let registryReady=true,updates=0,deletes=0;
const ctx={uid:'u1',account:{username:'my-old'},db:{},console,
 v18UsernameKey:s=>String(s||'').trim().toLowerCase(),
 v18ValidateUsername:s=>{const n=String(s||'').trim().toLowerCase();if(!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(n))throw Error('Invalid username');return n},
 doc:(db,collection,id)=>({collection,id}),
 getDoc:async ref=>({exists:()=>registryReady,data:()=>({ready:registryReady})}),
 serverTimestamp:()=>"timestamp",
 runTransaction:async (db,cb)=>{
  const tx={get:async ref=>{const data=ref.collection==='accounts'?user:claims.get(ref.id);return {exists:()=>!!data,data:()=>data}},
   set:(ref,val)=>{assert.equal(ref.collection,'usernameClaims');claims.set(ref.id,val)},
   update:(ref,val)=>{assert.equal(ref.collection,'accounts');Object.assign(user,val);updates++},
   delete:ref=>{claims.delete(ref.id);deletes++}};
  return cb(tx);
 }};
vm.createContext(ctx);
vm.runInContext(match[0].replace(/\nasync function authenticate\($/,''),ctx);
(async()=>{
 const value=await ctx.changeUsername(' NEW.Name ');
 assert.equal(value,'new.name');assert.equal(user.username,'new.name');assert.equal(claims.get('new.name').uid,'u1');
 assert.equal(claims.has('my-old'),false);assert.equal(updates,1);assert.equal(deletes,1);
 await assert.rejects(ctx.changeUsername('taken'),/already taken/);
 assert.equal(user.username,'new.name');assert.equal(updates,1);
 await assert.rejects(ctx.changeUsername('ab'),/Invalid username/);
 registryReady=false;await assert.rejects(ctx.changeUsername('available'),/Admin must initialize/);
 assert.equal(claims.has('available'),false);
 console.log('PASS V18 username: unique claim, old-claim release, collisions denied, validation, registry readiness.');
})().catch(e=>{console.error(e);process.exitCode=1});
