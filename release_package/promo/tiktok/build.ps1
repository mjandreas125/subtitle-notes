# Full TikTok build for both languages: voice -> frames -> soundtrack -> MP4.
#   powershell -File build.ps1            (both)
#   powershell -File build.ps1 -Langs ru  (one)
param([string[]]$Langs = @('ru', 'en'), [switch]$SkipVoice)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
foreach ($lang in $Langs) {
  if (-not $SkipVoice) { python voice.py $lang; if ($LASTEXITCODE) { throw "voice $lang" } }
  if (Test-Path "build/$lang/frames") { Remove-Item -Recurse -Force "build/$lang/frames" }
  node render.mjs --lang $lang; if ($LASTEXITCODE) { throw "render $lang" }
  python mix.py $lang; if ($LASTEXITCODE) { throw "mix $lang" }
  python encode.py $lang; if ($LASTEXITCODE) { throw "encode $lang" }
}
Write-Output 'BUILD COMPLETE'
