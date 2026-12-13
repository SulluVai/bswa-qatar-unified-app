import assert from 'node:assert/strict';
import {cleanLibraryDraft,draftRevision} from '../public/v37-library-admin-core.mjs';
const d={kind:'book',title:' পরীক্ষামূলক বই ',author:'লেখক',category:'আত্মগঠন',details:'Metadata only',status:'draft'};
assert.equal(cleanLibraryDraft(d).title,'পরীক্ষামূলক বই');assert.equal(cleanLibraryDraft({...d,kind:'syllabus',status:'archived'}).kind,'syllabus');assert.equal(draftRevision(0,0),1);assert.equal(draftRevision(1,1),2);assert.throws(()=>draftRevision(1,2));for(const bad of [{...d,status:'published'},{...d,title:''},{...d,details:'x'.repeat(8001)},{...d,content:'private book'},{...d,kind:'audio'},{...d,author:42}])assert.throws(()=>cleanLibraryDraft(bad));
console.log('PASS Dev6 draft allowlist, Bengali text, bounds, publication block and revision conflicts');
