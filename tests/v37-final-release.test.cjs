'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const r=require('../tools/v37-final-release.cjs');
const run=(mode,env={})=>spawnSync(process.execPath,[path.join(r.root,'tools/v37-final-release.cjs'),mode],{cwd:r.root,encoding:'utf8',env:{...process.env,...env}});
for(const mode of ['--prepare','--check']){const result=run(mode);assert.equal(result.status,0,result.stderr);}
const m=r.expected(),now=Date.now(),json=x=>Buffer.from(JSON.stringify(x)),prior=fs.readFileSync(path.join(r.root,'developer/v36-release-reference.rules'));
const doc=(path,data={a:1})=>({path,data}),p=doc('personalData/a/items/p');
const b=(kind,documents)=>({format:'BSWA-SPARK-V13-OPERATIONAL-BACKUP',schema:1,backupKind:kind,projectId:'bswa-a739f',createdAt:new Date(now).toISOString(),documents});
const approved={projectId:'bswa-a739f',approval:r.approval,priorHostingRelease:'synthetic-v36-release',...Object.fromEntries(r.keys.map(k=>[k,true]))};
const op=b('complete',[doc('accounts/a'),doc('configuration/v34Maintenance'),p]),pr=b('personal-only',[p]);
const files={'approval.json':json(approved),'prior-live.rules':prior,'operational.json':json(op),'personal.json':json(pr),'published-v37.rules':m.get('firestore.rules')};
const verify=(over={},phase='rules')=>r.evidenceCheck(n=>{if(!Object.hasOwn({...files,...over},n))throw Error('Missing evidence');return {...files,...over}[n];},now,phase,m.get('firestore.rules'));
assert.deepEqual(verify(),{operational:3,personal:1});assert.deepEqual(verify({},'hosting'),{operational:3,personal:1});
for(const k of r.keys)assert.throws(()=>verify({'approval.json':json({...approved,[k]:false})}),/checklist/);
assert.throws(()=>verify({'approval.json':json({...approved,approval:'no'})}),/checklist/);
assert.throws(()=>verify({'prior-live.rules':Buffer.from('changed')}),/prior rules/);
assert.throws(()=>verify({'operational.json':json({...op,projectId:'demo-bswa-v33'})}),/Invalid/);
assert.throws(()=>verify({'operational.json':json({...op,createdAt:new Date(now-86400001).toISOString()})}),/24 hours/);
assert.throws(()=>verify({'operational.json':json({...op,documents:[...op.documents,p]})}),/duplicate/);
assert.throws(()=>verify({'personal.json':json({...pr,documents:[doc('personalData/b/items/p')]})}),/paths differ/);
assert.throws(()=>verify({'published-v37.rules':prior},'hosting'),/Published/);
const env={GCLOUD_PROJECT:'bswa-a739f',PROJECT_DIR:r.root,RESOURCE_DIR:path.join(r.stage,'public'),BSWA_V37_RELEASE_PHASE:'hosting'};
assert.doesNotThrow(()=>r.checkEnv(env,'hosting'));for(const bad of [{GCLOUD_PROJECT:'demo-bswa-v33'},{PROJECT_DIR:'wrong'},{RESOURCE_DIR:'wrong'},{BSWA_V37_RELEASE_PHASE:'rules'},{FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080'}])assert.throws(()=>r.checkEnv({...env,...bad},'hosting'));
assert.notEqual(run('--predeploy-rules',{GCLOUD_PROJECT:'demo-bswa-v33'}).status,0);
const extra=path.join(r.stage,'public','synthetic-extra-test.txt');try{fs.writeFileSync(extra,'synthetic',{flag:'wx'});assert.notEqual(run('--check').status,0);}finally{fs.unlinkSync(extra);}
assert.equal(run('--check').status,0);console.log('PASS release stage, synthetic approval/backup/phase gates, stale/wrong-project/duplicate/mismatch rejection, exact prior and published rules, extra-asset denial; no Firebase contacted');
