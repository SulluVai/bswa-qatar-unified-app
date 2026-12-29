const fs=require('fs'),assert=require('assert/strict'),path=require('path');process.chdir(path.resolve(__dirname,'..'));
let r=fs.readFileSync('reference/v37-published.rules','utf8');
function once(a,b){assert.equal(r.split(a).length,2,'rule anchor '+a);r=r.replace(a,()=>b);}
once("allow get,list: if admin() || resource.data.status=='published';","allow get,list: if v37Manager() || resource.data.status=='published';");
once("allow create: if admin() && v37LibraryUnlocked() && v37PublishedShape(request.resource.data)","allow create: if admin() && v37LibraryUnlocked() && v37PublishedShape(request.resource.data)");
once("allow update: if admin() && v37LibraryUnlocked() && v37PublishedShape(request.resource.data)","allow update: if admin() && v37LibraryUnlocked() && !('v38' in resource.data) && v37PublishedShape(request.resource.data)");
once("      allow delete: if false;\n    }\n\n    // V37 Package A: owner-only read markers;","      allow create: if admin() && v37LibraryUnlocked() && v38PublicShape(request.resource.data) && request.resource.data.revision==1 && v38PublishSource(id,request.resource.data) && v38Audit(id,request.resource.data,'publish');\n      allow update: if v37Manager() && v37LibraryUnlocked() && v38PublicShape(request.resource.data) && request.resource.data.revision==resource.data.revision+1 && v38Transition(id,resource.data,request.resource.data);\n      allow delete: if false;\n    }\n\n    // V37 Package A: owner-only read markers;");
once("string(p.revision)==rev;","string(p.get('v38',{'legacyRev':p.revision}).legacyRev)==rev;");
r=r.replaceAll("allow get: if v37SupportAccount() && v37BookCurrent(id,rev);","allow get: if v37Manager() || (v37SupportAccount() && v37BookCurrent(id,rev));");
once("allow create: if admin() && v37LibraryUnlocked() && v37BookCurrent(id,rev)\n        && request.resource.data.keys()", "allow create: if admin() && v37LibraryUnlocked() && v37BookCurrent(id,rev) && !('v38' in get(/databases/$(database)/documents/v37LibraryPublished/$(id)).data)\n        && request.resource.data.keys()");
once("allow create: if admin() && v37LibraryUnlocked() && v37BookCurrent(id,rev)\n          && !exists", "allow create: if admin() && v37LibraryUnlocked() && v37BookCurrent(id,rev) && !('v38' in get(/databases/$(database)/documents/v37LibraryPublished/$(id)).data)\n          && !exists");
once("    match /{document=**} { allow read, write: if false; }",fs.readFileSync('tools/v38-rules-fragment.txt','utf8')+"\n    match /{document=**} { allow read, write: if false; }");
if(process.argv.includes('--check'))assert.equal(fs.readFileSync('firestore.rules','utf8'),r);else fs.writeFileSync('firestore.rules',r);
console.log('PASS deterministic V37 baseline + V38 rule extension');
