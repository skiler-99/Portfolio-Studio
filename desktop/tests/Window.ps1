# Verify a real GUI executable in its own workspace and no console dependencies.
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class InspectStudio {
 public delegate bool Callback(IntPtr h,IntPtr v);
 [DllImport("user32")] public static extern bool EnumWindows(Callback f,IntPtr l);
 [DllImport("user32",CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h,StringBuilder title,int size);
 [DllImport("user32",CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h,StringBuilder text,int size);
 [DllImport("user32")] public static extern int GetWindowThreadProcessId(IntPtr hwnd,out int pid);
 [DllImport("user32")] public static extern bool PostMessage(IntPtr h, uint msg,IntPtr w,IntPtr l);
 public static IntPtr Get(int id) {
  var result=IntPtr.Zero;
  EnumWindows(delegate(IntPtr h,IntPtr v) {
   int p;GetWindowThreadProcessId(h,out p);if(p!=id)return true;
   var t=new StringBuilder(180);var cl=new StringBuilder(90);GetWindowText(h,t,180);GetClassName(h,cl,90);
   Console.WriteLine(h+" "+cl+" "+t);
   if(cl.ToString().Contains("WindowsForms") && t.ToString()=="Portfolio Studio")result=h;
   return true;
  },IntPtr.Zero);
  return result;
 }
}
"@
$exe=(Resolve-Path 'out/Portfolio Studio.exe').Path
$prior=Get-Process -Name 'Portfolio Studio' -ErrorAction SilentlyContinue
if($prior){throw 'Close the running instance before this test.'}
$previous=$env:Path
$env:Path="$env:SystemRoot\system32;$env:SystemRoot"
try{
 $p=Start-Process -FilePath $exe -PassThru -WindowStyle Hidden
 for($i=0;$i -lt 60;$i++){
   Start-Sleep -Milliseconds 400
   if($p.HasExited){throw "Unexpected exit $($p.ExitCode)"}
   $handle=[InspectStudio]::Get($p.Id)
   if($handle -ne [IntPtr]::Zero){break}
 }
 if($handle -eq [IntPtr]::Zero){throw 'Test window not found'}
 Start-Sleep -Seconds 4
 $ps=Get-CimInstance Win32_Process -Filter "ParentProcessId = $($p.Id)"
 $backend=$ps | Where-Object Name -eq 'node.exe'
 if(!$backend){throw 'Local backend not running'}
 $child=Get-Process -Id $backend.ProcessId
 $nodepath=$child.Path
 if($nodepath -notlike '*\Portfolio Studio Desktop\Runtime\*\node.exe'){throw 'Not the internal runtime'}
 $ps|Select-Object Name,ProcessId
 if($child.MainWindowHandle.ToInt64() -ne 0){throw 'Unexpected console'}
 $second=Start-Process -FilePath $exe -PassThru -WindowStyle Hidden
 if(!$second.WaitForExit(3000)){throw 'Duplicate instance'}
 Write-Output 'Second launch reused the app'
 if(![InspectStudio]::PostMessage($handle,0x10,[IntPtr]::Zero,[IntPtr]::Zero)){throw 'Window close failed'}
 if(!$p.WaitForExit(9000)){throw 'App did not exit'}
 if(!$child.WaitForExit(3000)){throw 'Child process remained'}
 Write-Output "Normal window close stopped app and bundled backend. Exit $($p.ExitCode)"
}finally{$env:Path=$previous}
