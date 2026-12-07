param([Parameter(Mandatory=$true)][string]$OwnerZip)
$ErrorActionPreference = 'Stop'
$archivePath = (Resolve-Path -LiteralPath $OwnerZip).Path
Set-Location (Join-Path $PSScriptRoot '..')
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead($archivePath)
try {
    $grant = $archive.GetEntry('AJF-Framework/owner-local/build-grant.json')
    if (-not $grant) { throw 'Choose the AJF Complete Owner ZIP.' }
    $dir = New-Item -ItemType Directory -Force owner-local
    [IO.Compression.ZipFileExtensions]::ExtractToFile($grant, (Join-Path $dir.FullName 'build-grant.json'), $true)
} finally { $archive.Dispose() }
docker compose up --build -d
exit $LASTEXITCODE
