const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const s=read('developer/BSWA_Unit_Module_Source_V33.html');
for(const t of ['v37SingleProgramme','v37FinanceMonthlyMarkup','Annual contribution collections','Individual contribution history','Net movement for period','Upper-level contributions','Recorded attendee name','v38FinanceCategory','v38FinanceStatus','v37ProgramGuests','Record limit reached','Historical assigned amounts'])assert(s.includes(t),t);
assert(read('public/sw.js').includes('v37-dev8-shell-1'));assert(read('public/index.html').includes('V37 Dev 8'));
for(const f of ['firebase.json','firebase.local.json']){const c=JSON.parse(read(f));assert(c.hosting.predeploy.includes('node tools/block-v37-development-deploy.cjs'));assert(c.firestore.predeploy.includes('node tools/block-v37-development-deploy.cjs'));}
console.log('PASS Dev8 report source markers, version and deployment safeguards (not a functional test)');
