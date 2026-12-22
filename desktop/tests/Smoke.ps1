# Test build uses build\TestData, not the normal Windows account's workspace.
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$previous=$env:Path
$env:Path="$env:SystemRoot\system32;$env:SystemRoot"
try {
 foreach($attempt in 1,2){
  $p=Start-Process -FilePath (Resolve-Path build/AppTest.exe) -WindowStyle Hidden -PassThru
  if(!$p.WaitForExit(30000)){throw 'Application did not close'}
  if($p.ExitCode -ne 0){Get-Content build/TestData/failure.txt -Tail 4;throw 'Test application reported a failure'}
  $lines=Get-Content build/TestData/checks.txt -Tail 3
  $lines
  if($attempt -eq 2 -and $lines[1] -notmatch 'editing Test Profile'){throw 'Saved draft did not persist'}
  if($lines[2] -notmatch 'passed'){throw 'Functional checks failed'}
  $url=[uri]($lines[0].Substring(8))
  $client=New-Object System.Net.Sockets.TcpClient
  try{$client.Connect('127.0.0.1',$url.Port);throw 'Editor still listening after exit'}catch [System.Net.Sockets.SocketException]{}finally{$client.Dispose()}
  $dir=Get-ChildItem build/TestData -Directory -Filter 'portfolio-site-*' | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if(!(Test-Path "$($dir.FullName)/index.html") -or (Test-Path "$($dir.FullName)/editor.html")){throw 'Unexpected export'}
  Write-Output 'Export and shutdown verified'
 }
}finally{$env:Path=$previous}
