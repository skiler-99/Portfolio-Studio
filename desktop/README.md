# Windows desktop build

[Get the v1.0.3 desktop app](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.0.3/Portfolio-Studio-v1.0.3-Windows-x64.exe) · [User guide](../docs/USER-MANUAL.md#start-the-editor)

## Current source

The desktop host packages the same release controls and shared website renderer as the browser editor. A build from main includes [Windows and ZIP project downloads](../docs/DOWNLOADS.md). The original v1.0.3 download remains unchanged.

## Build locally

On Windows x64 with a .NET Framework compiler, PowerShell and curl, open PowerShell in this directory and run `./Build.ps1 -Check`. The script downloads the pinned SDK and runtime from their publishers, checks the archive digests, stages the allowed editor files and builds `out/Portfolio Studio.exe`. The release build is unsigned. Only the EXE is needed to run the app.

- `src/Studio.cs` owns the Windows Forms and WebView2 windows. It unpacks the runtime into the current account’s local app data and manages the background process with a Windows job object.
- `src/desktop.cjs` starts a loopback-only server on a free port and checks a per-launch session header. The user workspace is separate from the runtime.
- `src/prepare.cjs` takes editor files from the main distribution list. Keep browser-only setup instructions in the original sources. Desktop packaging adapts the affected labels and Git calls.
- `src/portable-git.cjs` downloads [MinGit 2.56.1.2](https://github.com/git-for-windows/git/releases/tag/v2.56.1.windows.2) on first connection, verifies SHA-256 before extraction and keeps the tool in the private Tools folder. Users need network access to GitHub for this step. The EXE does not redistribute MinGit.
- The EXE embeds [Node.js 24.24.0](https://nodejs.org/dist/v24.24.0/) and the [WebView2 SDK 1.0.3405.78](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.3405.78) components and notices. Installed WebView2 supplies the browser engine.

## Verify a build

Run each script from this directory. The smoke test launches the test application twice in a private test workspace. The Git test uses a temporary local repository. Close the production app before the window test.

```powershell
./tests/Smoke.ps1
$runtime = Get-ChildItem build/TestData/Runtime -Directory | Sort-Object LastWriteTime -Descending | Select-Object -First 1
& (Join-Path $runtime.FullName 'node.exe') tests/Git.cjs
./tests/Window.ps1
```

Keep build, vendor and out directories out of version control. Never distribute a personal workspace as the editor.
