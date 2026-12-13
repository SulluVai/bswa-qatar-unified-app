const {spawnSync}=require('node:child_process');const path=require('node:path');const root=path.resolve(__dirname,'..');
for(const f of ['run-v37-pre-rc1-library-help-core-tests.cjs','v37-rc1-limited.test.mjs','v37-full-scope-checkpoint.test.mjs']){const r=spawnSync(process.execPath,[path.join(root,'tests',f)],{cwd:root,stdio:'inherit'});if(r.status!==0)process.exit(r.status||1);}
console.log('PASS full-scope checkpoint: 23 inherited grouped checks, production backup compatibility and new isolated/source checks');
