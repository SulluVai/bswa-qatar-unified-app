import {cleanPersonalLibrary} from './v37-library-sync-core.mjs';
export const V37_ADMIN_EXPORT_COLLECTIONS=['v37LibraryManagers','v37LibraryDrafts','v37LibraryPublished','v37SupportTickets','v37HelpArticles','v37ReceiptInboxEntries'];
// V37-only cloud collections are not part of the limited production release.
export function v37ExtendedBackupEnabled(location,emulator,project){
 return emulator===true&&project==='demo-bswa-v33'&&['localhost','127.0.0.1','::1','[::1]'].includes(location?.hostname)&&new URLSearchParams(location?.search||'').get('emulator')==='1';
}
export const v37ExportOnly=path=>/^v37SupportTickets\/[^/]+\/attachments\/[^/]+$/.test(path)||/^(v37HelpArticles|v37SupportTickets)\/[^/]+\/versions\/[^/]+$/.test(path)||/^(v37LibraryManagers|v37LibraryDrafts|v37LibraryPublished|v37SupportTickets|v37HelpArticles|v37ReceiptInboxEntries)\/[^/]+$/.test(path)||/^v37ReceiptConfirmations\/[^/]+\/versions\/[^/]+$/.test(path);
export const privateLibraryBrowserKey=key=>/^bswa_v37_dev2_library_/i.test(key);
const FORMAT='BSWA-V37-PERSONAL-LIBRARY-BACKUP';
const validOwner=owner=>typeof owner==='string'&&owner.length>0&&owner.length<=128&&owner!=='guest';
export function createLibraryBackup(owner,data){if(!validOwner(owner))throw Error('Registered account required.');return {format:FORMAT,schema:1,owner,createdAt:new Date().toISOString(),data:cleanPersonalLibrary(data)};}
export function readLibraryBackup(raw,owner){if(!validOwner(owner)||typeof raw!=='string'||new TextEncoder().encode(raw).length>150000)throw Error('Invalid or oversized personal backup.');const x=JSON.parse(raw);if(!x||x.format!==FORMAT||x.schema!==1||x.owner!==owner||Object.keys(x).length!==5||typeof x.createdAt!=='string'||!Number.isFinite(Date.parse(x.createdAt)))throw Error('Wrong account or unsupported personal library backup.');return cleanPersonalLibrary(x.data);}
export function currentReceiptExportPath(row,epoch){const t=row?.data,d=t?.details;if(!/^financeV33Transactions\/[A-Za-z0-9_-]{1,100}$/.test(row?.path||'')||t.type!=='income'||t.status!=='posted'||d?.paid!==true||!['জনশক্তি এয়ানত','শুভাকাঙ্খী এয়ানত'].includes(d.category)||(t.epoch||'')!==epoch||!/^[a-f0-9]{32}$/.test(t.lastEventId||''))return null;return `v37ReceiptConfirmations/${row.path.split('/')[1]}/versions/${t.lastEventId}`;}
