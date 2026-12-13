// Structured, metadata-only syllabus drafts. Stored in the existing bounded draft details field.
// Legacy free-text drafts remain free text unless explicitly converted by a manager.
const PREFIX='BSWA_SYLLABUS_V1:';
const trim=(v,max)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max||/[\r\n]/.test(v))throw Error('Invalid syllabus title or item.');return v.trim();};
function validate(value){
 if(!Array.isArray(value)||!value.length||value.length>20)throw Error('Use 1–20 sections.');
 let count=0;const sections=value.map(s=>{
  if(!s||Object.keys(s).length!==2||!Object.hasOwn(s,'name')||!Array.isArray(s.items)||!s.items.length||s.items.length>50)throw Error('Each section needs 1–50 items.');
  count+=s.items.length;return {name:trim(s.name,160),items:s.items.map(i=>trim(i,300))};
 });if(count>150)throw Error('Maximum 150 items.');return sections;
}
export function parseSyllabusLines(text){
 if(typeof text!=='string'||text.length>8000)throw Error('Syllabus is too long.');
 const sections=[];for(const raw of text.split(/\r?\n/)){const line=raw.trim();if(!line)continue;if(line.startsWith('# ')){sections.push({name:line.slice(2),items:[]});}else if(line.startsWith('- ')&&sections.length){sections.at(-1).items.push(line.slice(2));}else throw Error('Start each section with # and each item with - .');}return validate(sections);
}
export function encodeSyllabus(sections){const encoded=PREFIX+JSON.stringify(validate(sections));if(encoded.length>8000)throw Error('Syllabus exceeds cloud draft limit.');return encoded;}
export function decodeSyllabus(details){if(typeof details!=='string'||!details.startsWith(PREFIX))return null;if(details.length>8000)throw Error('Syllabus exceeds cloud draft limit.');return validate(JSON.parse(details.slice(PREFIX.length)));}
export function syllabusLines(sections){return validate(sections).map(s=>['# '+s.name,...s.items.map(i=>'- '+i)].join('\n')).join('\n\n');}

// A publication is an explicitly approved snapshot, not a live view of private drafts.
export function syllabusPublicationDetails(draft){
 if(draft?.kind!=='syllabus'||draft.status!=='draft')throw Error('Select a saved active syllabus draft.');
 const parsed=decodeSyllabus(draft.details);
 if(!parsed)throw Error('Convert the syllabus to structured sections and save it before publication.');
 // The server compares this exact string with the saved source revision. Do not normalize it here.
 return draft.details;
}
