# Windows PowerShell 5.1. Explicitly deploy only to the existing production project.
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
function Check-Exit([string]$operation) { if ($LASTEXITCODE -ne 0) { throw "$operation failed. STOP and keep maintenance enabled." } }
node tools/v39-release.cjs --preflight
Check-Exit 'V39 preflight'
if ((Read-Host 'Deploy V39 rules then Hosting to bswa-a739f? Confirm by typing GO-LIVE-V39') -ne 'GO-LIVE-V39') { throw 'Cancelled. No deployment.' }
Remove-Item '.\private\v39-release\rules-success.json' -ErrorAction SilentlyContinue
try {
  $env:BSWA_V39_RELEASE_PHASE = 'rules'
  firebase.cmd deploy --config firebase.v39-final-rules.json --project bswa-a739f --only firestore:rules
  Check-Exit 'Firestore rules deploy'
  $env:BSWA_V39_RULES_CLI_EXIT = '0'
  node tools/v39-release.cjs --record-rules-success
  Check-Exit 'Rules deployment receipt'
  Remove-Item Env:BSWA_V39_RULES_CLI_EXIT -ErrorAction SilentlyContinue
  $env:BSWA_V39_RELEASE_PHASE = 'hosting'
  firebase.cmd deploy --config firebase.v39-final-hosting.json --project bswa-a739f --only hosting
  Check-Exit 'Hosting deploy'
} finally {
  Remove-Item Env:BSWA_V39_RELEASE_PHASE, Env:BSWA_V39_RULES_CLI_EXIT -ErrorAction SilentlyContinue
}
Write-Host 'V39 rules and Hosting deployed. Keep maintenance enabled until you check the live login, books, syllabus, member records and finance. Then unlock maintenance manually. If anything fails, do not restore or revert rules blindly.'
Write-Host 'https://bswa-a739f.web.app'
