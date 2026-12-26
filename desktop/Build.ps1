param([switch]$Check)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
& ./Dependencies.ps1
& ./vendor/node.exe ./src/prepare.cjs
if($LASTEXITCODE){throw 'Desktop staging failed'}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing
foreach($dir in @('build','out')){New-Item -ItemType Directory -Path $dir -Force | Out-Null}
$package=Join-Path $PSScriptRoot 'build\payload.zip'
$stream=[IO.File]::Open($package,[IO.FileMode]::Create)
$zip=[IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
function Add-PayloadFile($source,$name){
  $sourcePath=(Resolve-Path -LiteralPath $source).Path
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$sourcePath,$name,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
}
try{
 foreach($file in (Get-Content build\files.json -Raw | ConvertFrom-Json)){Add-PayloadFile "build/app/$file" $file}
 Add-PayloadFile src\desktop.cjs desktop.cjs
 Add-PayloadFile build\files.json files.json
 Add-PayloadFile src\portable-git.cjs server/portable-git.cjs
 Add-PayloadFile vendor\node.exe node.exe
 Add-PayloadFile vendor\LICENSE NODE-LICENSE.txt
 Add-PayloadFile vendor\webview\LICENSE.txt WEBVIEW-LICENSE.txt
 Add-PayloadFile vendor\webview\NOTICE.txt WEBVIEW-NOTICE.txt
 Add-PayloadFile vendor\webview\runtimes/win-x64/native/WebView2Loader.dll WebView2Loader.dll
 foreach($name in @('Core','WinForms')){
   $dll="Microsoft.Web.WebView2.$name.dll"
   Add-PayloadFile "vendor\webview\lib\net462\$dll" $dll
 }
}finally{$zip.Dispose();$stream.Dispose()}
$archive=[IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $package).Path)
try {
  $manifest=foreach($entry in $archive.Entries){
    $inputStream=$entry.Open()
    try { (Get-FileHash -Algorithm SHA256 -InputStream $inputStream).Hash+' '+$entry.FullName }
    finally { $inputStream.Dispose() }
  }
  $manifest | Set-Content -LiteralPath build/files.sha256 -Encoding ascii
} finally { $archive.Dispose() }
$tag=(Get-FileHash -LiteralPath $package).Hash.Substring(0,16)
(Get-Content -LiteralPath src\Studio.cs -Raw).Replace('BUILD_TAG',$tag) | Set-Content build\Generated.cs -Encoding utf8
$compiler="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$parameters=@('/nologo','/target:winexe','/platform:x64','/optimize+','/win32icon:src\Studio.ico','/win32manifest:src\app.manifest','/resource:build\payload.zip,package.zip','/resource:build\files.sha256,files.sha256','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/r:vendor\webview\lib\net462\Microsoft.Web.WebView2.Core.dll','/r:vendor\webview\lib\net462\Microsoft.Web.WebView2.WinForms.dll')
& $compiler $parameters '/out:out\Portfolio Studio.exe' 'build\Generated.cs'
if($LASTEXITCODE){throw 'Application compilation failed'}
if($Check){
  & $compiler $parameters '/define:WINDOWCHECK' '/out:build\WindowTest.exe' 'build\Generated.cs'
  if($LASTEXITCODE){throw 'Window test compilation failed'}
  & $compiler $parameters '/define:CHECK' '/r:System.Web.Extensions.dll' '/out:build\AppTest.exe' 'build\Generated.cs' 'tests\Exercise.cs'
  if($LASTEXITCODE){throw 'Test compilation failed'}
}
Get-Item 'out\Portfolio Studio.exe' | Select-Object FullName,Length
