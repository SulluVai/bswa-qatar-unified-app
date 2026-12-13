const assert=require('node:assert/strict');const s=require('../public/v37-search.js');
for(const [a,b] of [['ঈমানের হাকীকত','eeman'],['সালিম','salim'],['মাহমুদ','mahmud'],['আব্দুর রহমান','rahman abdur'],['Rahman','rahamn'],['১২৩','123'],['মাসিক বৈঠক','monthly meeting']])assert(s.match(a,b),`${a} / ${b}`);
assert(!s.match('আব্দুর রহমান','999'));assert(!s.match('মাসিক বৈঠক','xyzzy'));assert.deepEqual(s.rank(['Rahmn','Rahman','Rahman Ali'],'rahman'),['Rahman','Rahman Ali','Rahmn']);console.log('PASS V37 approximate transliteration, aliases, ranking, transposed typo, digit normalization');
