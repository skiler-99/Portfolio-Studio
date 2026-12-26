# Windows desktop build

[Get the v1.2.1 desktop app](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.2.1/Portfolio-Studio-v1.2.1-Windows-x64.exe) · [User guide](../docs/USER-MANUAL.md#start-the-editor)

## Windows v1.2.1

Choose a layout under **Appearance & templates**. Each layout saves separate light and dark colors. [See the palette controls](../docs/USER-MANUAL.md#choose-a-layout). [Build a PDF](../docs/USER-MANUAL.md#create-a-pdf) without a network connection. Star counts use the GitHub public API.

Use **Ctrl+S** to save. [Backups](../docs/USER-MANUAL.md#back-up-and-restore-a-draft) lists copies in the desktop workspace, including older import backups. Restore locally, then choose **Reconnect local draft** to link your site.

This Windows release includes native PDF creation, 15 portfolio layouts, six résumé templates and [project download controls](../docs/DOWNLOADS.md). The packaged browser ZIP remains on v1.1.0. This release is unsigned. Read the [SmartScreen and checksum guide](../docs/USER-MANUAL.md#windows-protected-your-pc) before opening the EXE. Keep Windows security protections enabled.

[GitHub account setup](../docs/USER-MANUAL.md#sign-in-and-switch-accounts) uses the bundled Git Credential Manager. The editor starts signed out. The browser handles authorization. No list of saved accounts is requested. The selected login is checked against GitHub before connecting, reviewing and pushing.

## Build locally

On Windows x64 with a .NET Framework compiler, PowerShell and curl, open PowerShell in this directory and run `./Build.ps1 -Check`. The script downloads the pinned SDK and runtime from their publishers, checks the archive digests, stages the allowed editor files and builds `out/Portfolio Studio.exe`. The build embeds SHA-256 digests for the runtime files. On launch, Studio checks them and can restore a damaged cache from the embedded payload. This check is separate from publisher authentication. The release build is unsigned. Only the EXE is needed to run the app.

- `src/Studio.cs` owns the Windows Forms and WebView2 windows. It unpacks the runtime into the current account’s local app data and manages the background process with a Windows job object.
- `src/desktop.cjs` starts a loopback-only server on a free port and checks a per-launch session header. The user workspace is separate from the runtime.
- `src/prepare.cjs` takes editor files from the main distribution list. Keep browser-only setup instructions in the original sources. Desktop packaging adapts the affected labels and Git calls.
- `src/portable-git.cjs` downloads [MinGit 2.56.1.2](https://github.com/git-for-windows/git/releases/tag/v2.56.1.windows.2) at first GitHub sign-in, verifies SHA-256 before extraction and keeps the tool in the private Tools folder. Users need network access to GitHub for this step. The EXE does not redistribute MinGit.
- The EXE embeds [Node.js 24.24.0](https://nodejs.org/dist/v24.24.0/) and the [WebView2 SDK 1.0.3405.78](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.3405.78) components and notices. Installed WebView2 supplies the browser engine.

## Verify a build

Run each script from this directory. The smoke test launches the test application twice in a private test workspace. The Git test uses a temporary local repository. The window test uses a separate Windows app instance and its own temporary workspace.

```powershell
./tests/Smoke.ps1
$runtime = Get-ChildItem build/TestData/Runtime -Directory | Sort-Object LastWriteTime -Descending | Select-Object -First 1
& (Join-Path $runtime.FullName 'node.exe') tests/Git.cjs
./tests/Window.ps1
```

Keep build, vendor and out directories out of version control. Never distribute a personal workspace as the editor.
