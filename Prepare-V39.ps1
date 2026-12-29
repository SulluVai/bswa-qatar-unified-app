# Windows PowerShell 5.1. Run in the extracted V39 folder. No production writes.
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
function Check-Exit([string]$operation) { if ($LASTEXITCODE -ne 0) { throw "$operation failed. Stop; do not deploy." } }
Write-Host 'V39 preparation: static checks, isolated demo emulators, browser QA, and private backup evidence.'
Get-Command node.exe, npm.cmd, npx.cmd, firebase.cmd, java.exe -ErrorAction Stop | Out-Null
New-Item -ItemType Directory -Force -Path '.\private\v39-release' | Out-Null
Remove-Item '.\private\v39-release\qa-pass.json' -ErrorAction SilentlyContinue
node tools/v39-check.cjs
Check-Exit 'Source and regression checks'
node -e "for(const x of ['firebase/firestore','@firebase/rules-unit-testing','playwright'])require.resolve(x)"
if ($LASTEXITCODE -ne 0) {
  npm.cmd install --no-save --no-package-lock firebase @firebase/rules-unit-testing playwright
  Check-Exit 'Test dependency setup'
}
node -e "const fs=require('fs');process.exit(fs.existsSync(require('playwright').chromium.executablePath())?0:1)"
if ($LASTEXITCODE -ne 0) {
  npx.cmd playwright install chromium
  Check-Exit 'Chromium setup'
}
Write-Host 'Starting isolated demo tests. Do not run another Firebase emulator on these ports.'
firebase.cmd emulators:exec --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting "node tools/v39-emulator-qa.cjs"
Check-Exit 'Demo Auth/Firestore/Hosting and real-browser tests'
Write-Host 'PASS all automated tests. Review the actual local UI on desktop and mobile: book editor, search/marking, syllabus alternatives, navigation, help, themes and permissions. Do not confirm if anything fails.'
$env:BSWA_V39_VISUAL_APPROVAL = Read-Host 'Confirm completed local visual and functional review: type V39-UI-REVIEWED'
if ($env:BSWA_V39_VISUAL_APPROVAL -ne 'V39-UI-REVIEWED') { throw 'Local visual review pending. No deployment.' }
Write-Host 'Now prepare fresh private production evidence.'
Write-Host 'In the live V38 admin settings enable FULL maintenance (all + finance), leave it enabled, download Complete Operational and Personal-only backups. In Firebase Console > Firestore Database > Rules copy current published rules to a .rules file. Record current Hosting release version from Hosting history.'
$folder = Join-Path $PSScriptRoot 'private\v39-release'
function Copy-Evidence([string]$prompt,[string]$name) {
  $src = (Read-Host $prompt).Trim().Trim('"')
  if (-not (Test-Path -LiteralPath $src -PathType Leaf)) { throw "File not found: $src" }
  $dst = Join-Path $folder $name
  if ((Resolve-Path -LiteralPath $src).Path -ne $dst) { Copy-Item -LiteralPath $src -Destination $dst -Force }
}
Copy-Evidence 'Full path of freshly downloaded Complete Operational backup JSON' 'operational.json'
Copy-Evidence 'Full path of freshly downloaded Personal-only backup JSON' 'personal.json'
Copy-Evidence 'Full path of currently published V38 rules copied from Firebase Console' 'prior-live.rules'
$env:BSWA_V39_PRIOR_HOSTING_RELEASE = Read-Host 'Current V38 Hosting release version/reference (from Firebase Console)'
$env:BSWA_V39_APPROVAL = Read-Host 'Confirm maintenance stays on, backups are private, existing records preserved and no restore: type APPROVE-V39-PRESERVE-LIVE-DATA'
try {
  node tools/v39-release.cjs --approve
  Check-Exit 'Release evidence and production stage preparation'
} finally {
  Remove-Item Env:BSWA_V39_PRIOR_HOSTING_RELEASE, Env:BSWA_V39_APPROVAL, Env:BSWA_V39_VISUAL_APPROVAL -ErrorAction SilentlyContinue
}
Write-Host 'PASS V39 PREPARED. Do not unlock maintenance. Step 2: run Go-Live-V39.ps1 when you approve the release.'
