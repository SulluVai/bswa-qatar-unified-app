"""Local UI test: synthetic data, no Firebase calls or production writes."""
from pathlib import Path
import json,re,tempfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
s=(root/'public/admin-backup.mjs').read_text()
s=re.sub(r'^import .*?;\n','',s,flags=re.M)
core=(root/'public/v37-library-sync-core.mjs').read_text()
backup=(root/'public/v37-backup-core.mjs').read_text()
s=core.replace('export function ','function ')+re.sub(r'^import .*?;\n','',backup,flags=re.M).replace('export const ','const ').replace('export function ','function ')+s
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/*',lambda r:r.abort());p.goto('about:blank');p.set_content('<dialog id="portalAuthDialog"><div class="portal-dialog-inner"></div></dialog><div id="hubV6AdminSettings"></div>')
 p.evaluate("window.BSWA_FIREBASE_CONFIG={projectId:'bswa-a739f'};window.BSWAHub={current:()=>({role:'admin'})};window.BSWAFinance={state:()=>({active:true})}")
 p.add_script_tag(content=s)
 p.evaluate("document.getElementById('v13BackupDialog').showModal()")
 assert p.locator('#v13BackupNow').is_visible();assert p.locator('#v13RestoreFile').is_hidden();assert not p.locator('#v13IncludeBrowser').is_checked()
 p.locator('.v34-backup-tabs button').nth(1).click();assert p.locator('#v13RestoreFile').is_visible();assert p.locator('#v13BackupNow').is_hidden()
 data={'format':'BSWA-SPARK-V13-OPERATIONAL-BACKUP','projectId':'bswa-a739f','createdAt':'2026-12-08','documents':[{'path':'financeV33Transactions/test','data':{}},{'path':'financeV33Counters/2026|main','data':{}},{'path':'financeV33NotificationReads/mock/items/read','data':{}},{'path':'unitData/main/items/test','data':{'key':'TEST','payload':'[]'}}]}
 p.locator('#v13RestoreFile').set_input_files({'name':'synthetic.json','mimeType':'application/json','buffer':json.dumps(data).encode()});p.wait_for_timeout(100)
 assert '3 structured finance records' in p.locator('#v13RestoreSummary').inner_text();assert 'Invalid backup' not in p.locator('#v13RestoreSummary').inner_text()
 data['documents'] += [{'path':'v37SupportTickets/synthetic','data':{}},{'path':'v37ReceiptConfirmations/tx/versions/event','data':{}}];p.locator('#v13RestoreFile').set_input_files({'name':'synthetic-v37.json','mimeType':'application/json','buffer':json.dumps(data).encode()});p.wait_for_timeout(100);assert '2 V37 export-only records' in p.locator('#v13RestoreSummary').inner_text();
 data['projectId']='wrong-project';p.locator('#v13RestoreFile').set_input_files({'name':'wrong.json','mimeType':'application/json','buffer':json.dumps(data).encode()});p.wait_for_timeout(100);assert 'Invalid backup' in p.locator('#v13RestoreSummary').inner_text()
 assert not errors,errors;b.close();print('PASS backup/restore tabs, finance export-only path recognition, wrong project rejection; no restore executed')
