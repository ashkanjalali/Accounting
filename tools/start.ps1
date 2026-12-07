param([Parameter(Mandatory=$true)][string]$OwnerZip)
$ErrorActionPreference = 'Stop'
$archivePath = (Resolve-Path -LiteralPath $OwnerZip).Path
Set-Location (Join-Path $PSScriptRoot '..')
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead($archivePath)
try {
    foreach ($path in @('owner-local/build-grant.json', 'deploy/public/ajf-license.json')) {
        $entry = $archive.GetEntry("AJF-Framework/$path")
        if (-not $entry) { throw "Missing $path. Choose the AJF Complete Owner ZIP." }
        $target = Join-Path (Get-Location).Path $path
        [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target)) | Out-Null
        [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $target, $true)
    }
} finally { $archive.Dispose() }
docker compose up --build -d
exit $LASTEXITCODE
