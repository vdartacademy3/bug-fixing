<#
.SYNOPSIS
Builds the production cloud-connected VCamp Windows x64 Setup Installer:
  1) React + Vite Desktop Bundle (desktop/dist) configured for https://vdart-comp.onrender.com/api
     with all 3D GLB characters (sheru_bhai, Athletic_man, Athletic_women)
  2) Electron Windows x64 NSIS Installer (release/VCamp-Setup.exe + release/SHA256SUMS.txt)
Does NOT bundle a local Python/FastAPI backend or duplicate PostgreSQL/SQLite database.
#>
param(
    [string]$ApiBaseUrl = "",
    [string]$ReleaseTag = ""
)

if (-not $ApiBaseUrl) {
    $ApiBaseUrl = ($env:VITE_API_BASE_URL, $env:VCAMP_API_BASE_URL, "https://vdart-comp.onrender.com/api" | Where-Object { $_ } | Select-Object -First 1)
}

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$DesktopDir = Join-Path $RepoRoot "desktop"
$ReleaseDir = Join-Path $RepoRoot "release"
$TempDir = Join-Path $DesktopDir "dist-electron\tmp"

$AppVersion = (@"
const fs = require('fs');
const path = require('path');
const dir = process.argv[2] || path.join(process.cwd(), 'desktop');
const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(dir, 'package-lock.json'), 'utf8'));
const v = String(pkg.version || '').trim();
if (!v) { console.error('Missing version in desktop/package.json'); process.exit(1); }
const lv = String(lock.version || '').trim();
const lrv = String((lock.packages && lock.packages[''] && lock.packages[''].version) || '').trim();
if (lv !== v || (lrv && lrv !== v)) {
  console.error('Version mismatch: package.json (' + v + ') != package-lock.json (' + lv + ' / ' + lrv + ')');
  process.exit(1);
}
process.stdout.write(v);
"@ | node - $DesktopDir)
if ($LASTEXITCODE -ne 0 -or -not $AppVersion) {
    throw "Failed to validate desktop package version consistency"
}
if (-not $ReleaseTag) {
    $ReleaseTag = "v$AppVersion"
}

$env:VITE_API_BASE_URL = $ApiBaseUrl
$env:VITE_BACKEND_URL = $ApiBaseUrl
$env:VCAMP_API_BASE_URL = $ApiBaseUrl

Write-Host "[1/3] Building VCamp v$AppVersion React + Vite desktop production bundle (API=$ApiBaseUrl)..."
New-Item -ItemType Directory -Force -Path $TempDir | Out-Null
$env:TEMP = $TempDir
$env:TMP = $TempDir
$env:ELECTRON_BUILDER_CACHE = (Join-Path $DesktopDir "dist-electron\eb-cache")

$SetupSrc = Join-Path $DesktopDir "dist-electron\VCamp-Setup.exe"
if (Test-Path $SetupSrc) { Remove-Item $SetupSrc -Force -ErrorAction SilentlyContinue }

Push-Location $DesktopDir
try {
    if (-not (Test-Path (Join-Path $DesktopDir "node_modules"))) {
        npm ci
        if ($LASTEXITCODE -ne 0) { throw "npm ci failed with exit code $LASTEXITCODE" }
    }

    node ..\scripts\node-mem-safe.mjs dist:win
    if ($LASTEXITCODE -ne 0) { throw "Desktop Electron build/packaging failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
    Remove-Item -Recurse -Force $TempDir -ErrorAction SilentlyContinue
}

Write-Host "[2/3] Verifying unpacked win-unpacked resources & asset integrity..."
$UnpackedResources = Join-Path $DesktopDir "dist-electron\win-unpacked\resources"
if (-not (Test-Path (Join-Path $UnpackedResources "app.asar"))) {
    throw "Packaged app.asar missing in win-unpacked!"
}
if (Test-Path (Join-Path $UnpackedResources "backend")) {
    throw "Unexpected bundled backend folder found in win-unpacked resources!"
}

Write-Host "[3/3] Publishing release/VCamp-Setup.exe, SHA256SUMS.txt & latest.json..."
New-Item -ItemType Directory -Force -Path $ReleaseDir | Out-Null
Get-ChildItem (Join-Path $ReleaseDir "*") -Include "*.exe","*.msi","checksums.txt","latest.json" -File -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue

if (-not (Test-Path $SetupSrc)) {
    throw "Expected installer not found at $SetupSrc"
}
$SetupDest = Join-Path $ReleaseDir "VCamp-Setup.exe"
Copy-Item $SetupSrc $SetupDest -Force

$hash = (Get-FileHash $SetupDest -Algorithm SHA256).Hash.ToLowerInvariant()
if ($hash -notmatch '^[a-f0-9]{64}$') {
    throw "Invalid computed SHA-256 hash: $hash"
}
"$hash  VCamp-Setup.exe" | Set-Content (Join-Path $ReleaseDir "SHA256SUMS.txt") -Encoding UTF8

$manifestObj = [ordered]@{
    version      = $AppVersion
    url          = "https://github.com/vdartacademy3/Vdart-comp/releases/download/$ReleaseTag/VCamp-Setup.exe"
    sha256       = $hash
    releaseNotes = "VCamp v$AppVersion production update"
}
$manifestJson = $manifestObj | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText((Join-Path $ReleaseDir "latest.json"), "$manifestJson`n", (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Release build complete! Installer: $SetupDest (Version: $AppVersion, Tag: $ReleaseTag, SHA256: $hash)"
