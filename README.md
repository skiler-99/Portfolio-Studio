**Windows download notice** · The EXE is unsigned. Editing runs locally. Signing in, publishing and other online features contact external services. Verify the download before opening it.

[![Windows launch help — jump to troubleshooting](docs/windows-launch-help.svg)](#troubleshooting)

# Portfolio Studio

Build a portfolio on your computer, preview it on desktop and mobile, then publish to GitHub Pages or export a site for any static host.

## [Download Portfolio Studio v1.1.0 for Windows x64 (.exe)](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.1.0/Portfolio-Studio-v1.1.0-Windows-x64.exe)

Windows 10 or 11 · No installer, separate Node.js setup or terminal · Your drafts stay on your computer.

### Other downloads and resources

[Browser editor ZIP](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.1.0/Portfolio-Studio-v1.1.0.zip) for Windows, macOS or Linux with Node.js · [Release notes](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.1.0) · [SHA256SUMS.txt](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.1.0/SHA256SUMS.txt)

[User manual](docs/USER-MANUAL.md) · [Upgrade an existing installation](docs/USER-MANUAL.md#upgrade-an-existing-installation)

![Portfolio Studio v1.1.0 tour with the Windows editor, mobile preview, private sign-in and GitHub access check](docs/portfolio-studio.gif)

### New in v1.1.0

- Switch between **Classic**, [Editorial](docs/editorial.png) and [Spotlight](docs/spotlight.png) in **Appearance & templates**.
- [Build a résumé](docs/USER-MANUAL.md#create-a-pdf) from your profile. Download a private PDF or attach a copy for visitors.
- Show GitHub stars on project cards just by entering a public repository link.
- Find tools, languages, frameworks and professional skills in the expanded offline icon picker.

[Preview the résumé builder](docs/resume.png) · [Back up a draft](docs/USER-MANUAL.md#back-up-and-restore-a-draft)

[Windows desktop screenshot](docs/desktop.png) · [Browser editor screenshot](docs/editor.png)

## Start editing

### Windows desktop app

1. [Verify the EXE](docs/USER-MANUAL.md#windows-protected-your-pc), then double-click it if you trust the download. The first launch unpacks the built-in runtime.
2. Replace the sample profile or use **Open folder** to import an exported website. Choose **Save changes** to keep your draft on this computer.
3. Close the window to stop the local editor. Reopen the EXE to resume. All copies of the desktop app under the same Windows account share one workspace.

The window uses [Microsoft Edge WebView2](https://developer.microsoft.com/microsoft-edge/webview2/), normally present on modern Windows. Signing in for the first time downloads and verifies portable Git automatically. Local editing and export work offline.

### Browser editor ZIP

1. [Download Portfolio Studio (ZIP)](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.1.0/Portfolio-Studio-v1.1.0.zip), extract it and open the folder containing `server.cjs`. Keep it in a writable location.
2. Install [Node.js LTS](https://nodejs.org/en/download) if needed. There are no packages to install.
3. On Windows, double-click **Start Editor.cmd**. On macOS or Linux, run `node server.cjs` from the extracted folder. Open [the local editor](http://127.0.0.1:4180/editor.html) and keep the terminal open.
4. Replace Alex Morgan's sample details, projects and photo. Use **Save changes** to save on this computer. Open [the saved site](http://127.0.0.1:4180/) or check the live preview. Stop the editor with Ctrl+C.

For illustrated instructions, see [editing your portfolio](docs/USER-MANUAL.md#edit-your-portfolio), [checking your work](docs/USER-MANUAL.md#check-your-work) and [troubleshooting](docs/USER-MANUAL.md#troubleshooting).

The first launch creates `portfolio.js` from `data/starter.json`. The editor works locally. Visitors only need a browser with JavaScript enabled.

## Track project releases

Both editions show a project's latest stable version, release notes and separate EXE and ZIP downloads when available. Visitors can copy the project address to share it. [Configure your own buttons](docs/DOWNLOADS.md).

Under **Projects**, paste a public repository URL in **Project URL or GitHub repository**, then enable **Track latest GitHub release**. Use your own public repository, for example `https://github.com/YOUR-NAME/my-tool`. Choose **Check now** to refresh the result.

Open the project in the preview to check its version badge and downloads. Save and publish or export the website once. Future stable releases update the project details automatically. Each project can use a different repository. Ordinary project links keep working with tracking off.

[View the example download panel](docs/downloads.png) · [How saved downloads work when GitHub is unavailable](docs/DOWNLOADS.md#refresh-and-recovery)

For a predictable download, attach a ZIP named after the repository and tag, such as `my-tool-v1.2.0.zip`. Without a clear ZIP match, the button offers the source archive. See [release selection and troubleshooting](docs/USER-MANUAL.md#track-github-releases) and [upgrading an older hosted site](docs/USER-MANUAL.md#upgrade-an-older-hosted-website).

## Choose a destination

| Goal | Action |
| --- | --- |
| Get the files for a hosting service | **Export files** |
| Continue from a previous export | **Open folder** |
| Recover an earlier draft | **Backups → Restore…** |
| Link a restored draft to an existing Studio site | **Connect GitHub → Reconnect local draft** |
| Publish a new site to your own account | **Connect GitHub → Connect this draft** |
| Edit a compatible GitHub Pages site | **Connect GitHub → Open existing site** |

### Export to any static host

Select **Export files**. On Windows use **Browse** or paste an existing folder address. On macOS and Linux paste an absolute path. A new `portfolio-site-…` subfolder contains `index.html`, the styles, scripts, saved data and referenced media. Upload its **contents** so `index.html` is at the hosting root. No editor or Git files are needed on the host. Each export creates a new folder, leaving previous exports intact.

**Open folder** reads the exported folder containing `portfolio.js` and `assets/`. The editor backs up the current saved draft, imports a local copy and disconnects the old GitHub destination. Changes stay in the editor until you export again. The original folder is left alone.

### Publish on GitHub Pages

The Windows app downloads and verifies portable Git with Git Credential Manager on first use (about 53 MB). For the browser ZIP, install [Git](https://git-scm.com/install/) and [Git Credential Manager](https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/install.md) to publish. Editing and exporting work without either.

**Use the same GitHub account in your browser, in Portfolio Studio and in Git if you also push from a terminal.** For `YOUR-NAME.github.io`, choose the account that owns that repository. You never need to add Portfolio Studio’s developer as a collaborator.

1. Create your website repository on GitHub, or use one you own. Keep it separate from the editor source.
2. Open **Connect GitHub** or **Manage GitHub**. Enter your GitHub username, choose **Sign in with GitHub** and authorize Git Credential Manager in your browser. Studio starts signed out and does not list accounts stored on your computer.
3. Confirm the displayed **@username**, paste `https://github.com/YOUR-NAME/YOUR-NAME.github.io` or your Pages address, and select the branch. Choose **Check write access**. If the account is wrong, use **Switch account**.
4. For a new site choose **Connect this draft**. For an already connected draft use **Verify & keep draft**. Use **Open existing site** only when you want to import the remote version. Opening a site replaces the draft after a backup.
5. Choose **Publish to GitHub**. Review the account, destination, branch and files before confirming. Studio checks access before connecting, at review and before pushing. Repository rules can still prevent a direct push.

[Switching accounts and terminal Git](docs/USER-MANUAL.md#sign-in-and-switch-accounts) · [Troubleshooting](docs/USER-MANUAL.md#troubleshooting)

**On shared computers**, use separate operating system accounts. Choose **Sign out of Studio** before leaving. An editor reload or 30 minutes without GitHub activity also ends access. [Learn how sessions work](docs/USER-MANUAL.md#privacy-on-shared-computers).

**Enable hosting.** In the website repository, open **Settings → Pages**. Select **Deploy from a branch**, the same branch and **/(root)**, then save. See [GitHub's publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Follow the deployment from **Actions**.

![Connecting a repository or reopening a site](docs/github.png)

### Reopen an existing site

Choose **Open existing site** to load a compatible profile and its media from the branch root. The default publishes changes to the profile and referenced assets while retaining the remote website code. Enable **Also update the site template** when you want this version of the design and scripts as well. The preview uses the bundled template, so custom changes made on the host may look different.

The editor expects the JSON data assignment in `portfolio.js` used by this template. It cannot convert arbitrary HTML, React, WordPress or other sites automatically. For custom domains use the repository URL. The site shortcut assumes a standard GitHub Pages URL.

**Manage GitHub** lets you disconnect, switch repositories or reopen the latest version. If the branch has changed elsewhere, export your draft first and reopen the repository to reconcile your changes. The editor never force-pushes. Existing files on the host, including old uploads, remain there until separately removed.

## Features

- Arrange and hide portfolio sections, change fonts and palettes, and preview desktop and mobile layouts.
- Upload and crop a profile photo, attach a résumé and showcase projects with screenshots and tool filters.
- Match skill and issuer icons automatically or select an alternative.
- Paste a public Credly or NetCredential link to suggest details and retrieve the badge. NetCredential may provide a full certificate. Check the image and dates before publishing.
- Upload a PDF or image for a certificate. On Windows, local text recognition reads the image or first PDF page. A descriptive filename can help on other systems.

## Privacy and distribution

PDF generation runs on your device. Each visible GitHub project card checks the public repository's star count without an account and caches it for 15 minutes. Release tracking is optional. The editor and visitors’ browsers contact GitHub’s public API for enabled repositories without sending a token. Each browser can store the last successful version and asset name per repository. GitHub access limits or outages can delay a refresh. [See the release lookup details](docs/USER-MANUAL.md#what-visitors-receive).

Each ZIP folder has its own draft. The Windows app saves under `%LOCALAPPDATA%\Portfolio Studio Desktop\Workspace`. Use separate Windows accounts for separate desktop users. Keep the editor on your own computer. Do not expose the local server to the internet. Public profiles include hidden section data and referenced files. Inspect documents and remove private information before sharing. Certificate lookups contact the selected provider. Git Credential Manager handles sign-in. Studio keeps your sign-in in memory for this editor session. **Sign out of Studio** clears it. The repository destination and draft stay local. Browser and OS Git sessions are separate.

The local draft, media uploads and `.studio/` settings and backups are ignored by Git. **Never share a working folder as a ZIP.** Run `node bundle.cjs` to create a new clean source folder inside `dist/` with sample data and no saved connections. Use that folder for distributing the editor. Use **Export files** for distributing the website. The tool and the published website belong in separate repositories.

Choose **Backups** to create a local copy or restore a dated one. Restoring first backs up your current work and disconnects GitHub. Choose **Reconnect local draft** to link an existing Studio site without downloading over your edits. Only a confirmed publish changes the live site. Use **Export files** to keep an independent copy before removing the app.

## Project structure

The editor and website share a profile format. Each has its own HTML entry point and folder for browser code.

```text
Portfolio-Studio/
├── assets/             Sample portrait, logo, font and font license
├── data/
│   └── starter.json    Sample profile for a new installation
├── desktop/            Windows host, build scripts and desktop tests
├── docs/               User manual, download guide and screenshots
├── editor/             Forms, release controls, uploads, preview and publishing
├── server/             Git, import, export and certificate recognition
├── shared/
│   └── profile-file.js Profile format and file validation
├── site/               Rendering, release lookup, themes, icons and charts
├── tests/              Editor, export and publishing tests
├── .gitignore          Excludes drafts, uploads and generated files
├── bundle.cjs          Creates a clean copy of the editor
├── editor.html         Editor entry point
├── index.html          Portfolio entry point
├── package.json        Node.js requirements and project commands
├── CHANGELOG.md        Version history and upgrade notes
├── README.md           Setup and publishing guide
├── server.cjs          Local server entry point
└── Start Editor.cmd    Browser editor launcher for Windows
```

### Where changes go

| When you… | Portfolio Studio… |
| --- | --- |
| Start a fresh copy | Creates `portfolio.js` from [the sample profile](data/starter.json). |
| Save changes | Updates `portfolio.js` and stores new uploads in `assets/`. |
| Connect GitHub, back up or import a site | Keeps connection settings and local copies in the private `.studio/` folder. |
| Export files | Creates a website folder in your chosen destination. Scripts and styles sit beside `index.html` so existing hosting paths keep working. |
| Run `node bundle.cjs` | Creates a clean editor copy in `dist/` with sample data. |

To change the portfolio design, start with [site/styles.css](site/styles.css) and [site/site.js](site/site.js). For the editing interface, see [editor/editor.js](editor/editor.js) and [editor/preview.js](editor/preview.js). The [publishing module](server/publish.cjs) controls which files reach the website.

## Included libraries

The local editor includes [pdfmake 0.3.16](editor/vendor/pdfmake-LICENSE.txt) and [Roboto](editor/vendor/Roboto-LICENSE.txt) for PDF creation. The icon catalogue includes [Simple Icons 16.41.0](editor/vendor/simple-icons-LICENSE.md) paths and custom monograms. Brand names belong to their respective owners.

## Development

[Build and test the Windows desktop app](desktop/README.md). The desktop build uses the same editor source as the ZIP.

[Changelog](CHANGELOG.md) · [Release lookup](site/releases.js) · [Project download rules](docs/DOWNLOADS.md) · [Project controls](editor/releases.js)

Run these commands from the folder containing `package.json`. Tests require Git and use temporary repositories.

| Command | Purpose |
| --- | --- |
| `node server.cjs` | Start the local server on port 4180. Set `PORTFOLIO_PORT` to choose another port. |
| `npm test` | Run the tests in [tests/](tests/) without running copies in `dist/`. |
| `node bundle.cjs` | Prepare a clean distribution using the file list in [bundle.cjs](bundle.cjs). |

When adding a source file, include it in the bundle list if the distributed editor needs it. Update the test command in [package.json](package.json) when adding a test file.

The sample profile and dashboards are illustrative. The sample portrait is AI-generated. Plus Jakarta Sans is distributed under the [SIL Open Font License](assets/jakarta-LICENSE.txt).

## Troubleshooting

### GitHub account or access error

Check the **@username** in **Manage GitHub**. Choose **Switch account** if needed and select **Check write access**. [Sign-in and terminal instructions](docs/USER-MANUAL.md#sign-in-and-switch-accounts).

### Windows protected your PC

This EXE is unsigned. [Verify the download](docs/USER-MANUAL.md#windows-protected-your-pc) before opening it. If you trust the source, the checksum matches and your device allows it, select **More info**, check the file name, then choose **Run anyway**.

![SmartScreen shows More info first. The expanded prompt shows the v1.1.0 EXE name, Unknown publisher and Run anyway.](docs/windows-guide.png)

[View the mobile guide](docs/windows-guide-mobile.png) · [Check the EXE’s SHA-256 hash](docs/USER-MANUAL.md#windows-protected-your-pc)

If **Run anyway** is missing or you’re unsure, choose **Don’t run**. Keep SmartScreen enabled. Portfolio Studio runs without administrator access.
