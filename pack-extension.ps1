# Builds the extension packages for every browser.
#
# Everything in `extension` is source; nothing is compiled. The only thing this
# has to get right is leaving out what must not ship - notes, logs, a stray
# screenshot - because a store rejects an unexpected file faster than it
# rejects a bad idea.
#
#   powershell -ExecutionPolicy Bypass -File pack-extension.ps1
#
# Out of one source come:
#   subtitle-notes-extension-<v>.zip          Chrome Web Store, Microsoft Edge
#                                              Add-ons, Opera add-ons (and Brave,
#                                              Vivaldi, Yandex install from Chrome's)
#   subtitle-notes-extension-<v>-firefox.zip  addons.mozilla.org
#   subtitle-notes-extension-<v>-for-testing.zip  unpacked folder + INSTALL.md

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$source = Join-Path $root 'extension'
$manifest = Get-Content (Join-Path $source 'manifest.json') -Raw | ConvertFrom-Json
$version = $manifest.version
$out = Join-Path $root 'release_package'
$zip = Join-Path $out "subtitle-notes-extension-$version.zip"
$firefoxZip = Join-Path $out "subtitle-notes-extension-$version-firefox.zip"
$testerZip = Join-Path $out "subtitle-notes-extension-$version-for-testing.zip"

# Only the files the extension actually loads.
$keep = @(
  'manifest.json', 'compat.js', 'background.js', 'settings.js', 'capture.js', 'subtitles.js',
  'qr.js', 'options.html', 'options.js', 'popup.html', 'popup.js',
  'welcome.html', 'welcome.js', 'speech.js', 'offscreen.html', 'offscreen.js', 'field.js'
)
$folders = @('_locales', 'icons', 'fonts')

# Zips a folder with forward slashes in every entry name. Windows
# PowerShell's Compress-Archive writes backslashes, which Firefox's add-on
# site refuses outright and other tools read as one long file name.
function Write-Zip($folder, $target, $prefix = '') {
  if (Test-Path $target) { Remove-Item $target -Force }
  $archive = [System.IO.Compression.ZipFile]::Open($target, 'Create')
  try {
    $base = (Resolve-Path $folder).Path.TrimEnd('\') + '\'
    Get-ChildItem $folder -Recurse -File | ForEach-Object {
      $name = $prefix + $_.FullName.Substring($base.Length).Replace('\', '/')
      [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $name, 'Optimal')
    }
  } finally {
    $archive.Dispose()
  }
}

function New-Staging($name) {
  $path = Join-Path $env:TEMP $name
  if (Test-Path $path) { Remove-Item $path -Recurse -Force }
  New-Item -ItemType Directory -Path $path | Out-Null
  foreach ($file in $keep) { Copy-Item (Join-Path $source $file) (Join-Path $path $file) }
  foreach ($folder in $folders) { Copy-Item (Join-Path $source $folder) (Join-Path $path $folder) -Recurse }
  return $path
}

if (-not (Test-Path $out)) { New-Item -ItemType Directory -Path $out | Out-Null }

# Chromium browsers: one package.
$staging = New-Staging "subtitle-notes-store-$version"
Write-Zip $staging $zip

# Firefox: the same files under a manifest of its own.
$firefox = New-Staging "subtitle-notes-firefox-$version"
node (Join-Path $root 'firefox-manifest.mjs') (Join-Path $source 'manifest.json') (Join-Path $firefox 'manifest.json')
if ($LASTEXITCODE -ne 0) { throw 'Could not write the Firefox manifest.' }
Write-Zip $firefox $firefoxZip

# A person invited to test needs one more thing: a visible instruction before
# the browser asks them to choose a folder. Kept separate so the store
# packages remain deliberately minimal.
Copy-Item (Join-Path $source 'INSTALL.md') (Join-Path $staging 'INSTALL.md')
Write-Zip $staging $testerZip 'Subtitle Notes Extension/'
Remove-Item $staging, $firefox -Recurse -Force

foreach ($file in @($zip, $firefoxZip, $testerZip)) {
  $size = [math]::Round((Get-Item $file).Length / 1KB, 1)
  Write-Output "$file  ($size KB)"
}
Write-Output ''
Write-Output 'Chrome:  https://chrome.google.com/webstore/devconsole'
Write-Output 'Edge:    https://partner.microsoft.com/dashboard/microsoftedge/overview'
Write-Output 'Opera:   https://addons.opera.com/developer/'
Write-Output 'Firefox: https://addons.mozilla.org/developers/addon/submit/  (the -firefox.zip)'
