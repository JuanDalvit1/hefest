# Hefest — one-command setup (Windows PowerShell):  ./setup.ps1
$ErrorActionPreference = 'Stop'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Error 'Node.js 20+ is required: https://nodejs.org'; exit 1 }
Push-Location "$PSScriptRoot/engine"
try { npm run setup } finally { Pop-Location }
Write-Host "`nReady. Preview:  cd engine; npm run studio`nForge the demo: cd engine; npm run forge"
