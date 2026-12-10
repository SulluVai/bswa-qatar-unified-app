from pathlib import Path
import base64,re,hashlib,subprocess,sys
root=Path(__file__).resolve().parents[1]
p=(root/'developer/BSWA_Personal_Report_Module_Source_V31.html').read_text();u=(root/'developer/BSWA_Unit_Module_Source_V31.html').read_text();hub=(root/'public/index.html').read_text()
m=re.search(r"const MODULES=\{monthly:'([^']+)',unit:'([^']+)'\};",hub);assert m
assert base64.b64decode(m.group(1)).decode()==p
assert base64.b64decode(m.group(2)).decode()==u
for s in [p,u,hub]:
 assert 'M7 3v4m10-4v4M3 10h18m6 4h3m3 0h3m-9 4h3' not in s
 assert 'M7 3v4M17 3v4M3 10h18' in s
assert '2026 preloaded committee' not in hub.lower()
assert 'জামায়াত অঙ্গীকার:</strong>' not in p[p.index('function printStudentReport(options={})'):]
assert 'মাসিক লক্ষ্য ${prayerMonthlyGoal()}' not in p[p.index('function printStudentReport(options={})'):]
assert 'শাখা: ${esc(reportBranch()||' in p[p.index('function printReport(options={})'):]
assert 'function v31PreparePdf' in p and 'navigator.share({title:v33ReportTitle(),files:[file]})' in p
assert "BSWA_UNIT_V2::list-positions" in (root/'public/hub-cloud-bridge.js').read_text()
assert "BSWA_UNIT_V2::list-positions" in (root/'public/cloud-runtime.mjs').read_text()
assert 'stats.alreadyExists++' in (root/'public/admin-backup.mjs').read_text()
assert 'stats.protected++' in (root/'public/admin-backup.mjs').read_text()
assert 'bswa-qatar-v31-shell-1' in (root/'public/sw.js').read_text()
assert 'BSWA-SPARK-V13-OPERATIONAL-BACKUP' not in str(list(root.glob('public/*.json')))
print('V31 source regression passed: embedding, print, icon, share, cloud, restore and cache')
