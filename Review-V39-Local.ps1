# Windows PowerShell 5.1: this opens only isolated demo services.
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
node tools/v39-check.cjs --exact-only
if ($LASTEXITCODE -ne 0) { throw 'Source validation failed.' }
Write-Host 'Demo URL (not live): http://127.0.0.1:5000/?emulator=1#app=library'
Write-Host 'Emulator UI: http://127.0.0.1:4000/'
Write-Host 'Use only synthetic accounts and records. No backup import. Ctrl+C stops the emulators.'
firebase.cmd emulators:start --config firebase.local.json --project demo-bswa-v33 --only auth,firestore,hosting
if ($LASTEXITCODE -ne 0) { throw 'Local emulator startup failed.' }
