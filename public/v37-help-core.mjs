export const SUPPORT_TYPES=['support','problem','suggestion','book_request'];
export const SUPPORT_STATES=['open','in_review','resolved','closed'];
export const HELP_CATEGORIES=['getting-started','personal','unit','library','account','backup','troubleshooting'];
export const HELP_STATES=['draft','published','archived'];
function text(v,max,required=false){if(typeof v!=='string')throw Error('Text required.');const s=v.trim();if(s.length>max||(required&&!s))throw Error(`Text length must be ${required?'1':'0'}–${max}.`);return s;}
function choice(v,allowed){if(!allowed.includes(v))throw Error('Invalid option.');return v;}
function keys(d,expected){if(!d||typeof d!=='object'||Object.keys(d).length!==expected.length||expected.some(k=>!Object.hasOwn(d,k)))throw Error('Invalid fields.');}
export function cleanTicket(d){keys(d,['type','subject','body']);return {type:choice(d.type,SUPPORT_TYPES),subject:text(d.subject,160,true),body:text(d.body,4000,true)};}
export function cleanResponse(d){keys(d,['status','reply']);return {status:choice(d.status,SUPPORT_STATES),reply:text(d.reply,4000,d.status==='resolved'||d.status==='closed')};}
export function cleanArticle(d){keys(d,['category','titleBn','titleEn','bodyBn','bodyEn','status']);return {category:choice(d.category,HELP_CATEGORIES),titleBn:text(d.titleBn,180,true),titleEn:text(d.titleEn,180,true),bodyBn:text(d.bodyBn,8000,true),bodyEn:text(d.bodyEn,8000,true),status:choice(d.status,HELP_STATES)};}
export function nextRevision(expected,current){if(!Number.isSafeInteger(expected)||expected<0||!Number.isSafeInteger(current)||current!==expected)throw Error('Record changed. Reload before saving.');return current+1;}
