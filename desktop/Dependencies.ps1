$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
Set-Location -LiteralPath $PSScriptRoot
New-Item -ItemType Directory -Force -Path vendor | Out-Null
function Get-VerifiedPackage($url,$file,$sha){
 if(!(Test-Path -LiteralPath $file)){
   curl.exe -fLsS --retry 2 -o $file $url
   if($LASTEXITCODE){throw "Download failed: $url"}
 }
 if((Get-FileHash -LiteralPath $file).Hash -ne $sha){throw "Unexpected checksum: $file"}
}
Get-VerifiedPackage 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.3405.78/microsoft.web.webview2.1.0.3405.78.nupkg' 'vendor/webview.zip' 'D035807B2AABA871E8C014759626F566E96934E6CE6F0587056EE81D5228C373'
if(!(Test-Path vendor/webview/lib/net462/Microsoft.Web.WebView2.Core.dll)){Expand-Archive vendor/webview.zip vendor/webview -Force}
Get-VerifiedPackage 'https://nodejs.org/dist/v24.24.0/node-v24.24.0-win-x64.zip' 'vendor/node.zip' '97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path vendor/node.zip).Path)
try{
 foreach($file in @('node.exe','LICENSE')){
  [IO.Compression.ZipFileExtensions]::ExtractToFile($zip.GetEntry("node-v24.24.0-win-x64/$file"),(Join-Path $PSScriptRoot "vendor/$file"),$true)
 }
}finally{$zip.Dispose()}
