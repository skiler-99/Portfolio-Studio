# Portfolio Studio

**[Download v1.0.2 (ZIP)](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.0.2/Portfolio-Studio-v1.0.2.zip)** · [User manual](docs/USER-MANUAL.md) · [Release notes](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.2)

Build a responsive portfolio on your computer, preview it at desktop and phone sizes, then publish it to your own GitHub Pages repository or export a folder for any static host.

[Start editing](#start-editing) · [Track releases](#track-project-releases) · [Publish on GitHub Pages](#publish-on-github-pages) · [Project structure](#project-structure) · [Development](#development)

![Portfolio Studio demo showing a theme change, the mobile preview and a GitHub publishing review](docs/portfolio-studio.gif)

[View the still screenshot](docs/editor.png)

## Start editing

**Upgrading from v1.0.0 or v1.0.1?** [Back up your draft and install in a new folder](docs/USER-MANUAL.md#upgrade-an-existing-installation). Existing projects keep their links until you enable tracking.

1. [Download Portfolio Studio (ZIP)](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.0.2/Portfolio-Studio-v1.0.2.zip), extract it and open the folder containing `server.cjs`. Keep it in a writable location.
2. Install [Node.js LTS](https://nodejs.org/en/download) if needed. There are no packages to install.
3. On Windows, double-click **Start Editor.cmd**. On macOS or Linux, run `node server.cjs` from the extracted folder. Open [the local editor](http://127.0.0.1:4180/editor.html) and keep the terminal open.
4. Replace Alex Morgan's sample details, projects and photo. Use **Save changes** to save on this computer. Open [the saved site](http://127.0.0.1:4180/) or check the live preview. Stop the editor with Ctrl+C.

For illustrated instructions, see [editing your portfolio](docs/USER-MANUAL.md#edit-your-portfolio), [checking your work](docs/USER-MANUAL.md#check-your-work) and [troubleshooting](docs/USER-MANUAL.md#troubleshooting).

The first launch creates `portfolio.js` from `data/starter.json`. The editor works locally. Visitors only need a browser with JavaScript enabled.

## Track project releases

Under **Projects**, paste a public repository URL in **Project URL or GitHub repository**, then enable **Track latest GitHub release**. Try `https://github.com/skiler-99/Portfolio-Studio` or enter your own repository. Choose **Check now** to refresh the result.

Open the project in the preview to check its version badge and download. Save and publish or export the website once. Future stable releases update the project details automatically. Each project can use a different repository. Ordinary project links keep working with tracking off.

![Example showing the release option and the project download in the live preview](docs/releases.png)

For a predictable download, attach a ZIP named after the repository and tag, such as `my-tool-v1.2.0.zip`. Without a clear ZIP match, the button offers the source archive. See [release selection and troubleshooting](docs/USER-MANUAL.md#track-github-releases) and [upgrading an older hosted site](docs/USER-MANUAL.md#upgrade-an-older-hosted-website).

## Choose a destination

| Goal | Action |
| --- | --- |
| Get the files for a hosting service | **Export files** |
| Continue from a previous export | **Open folder** |
| Publish a new site to your own account | **Connect GitHub → Connect this draft** |
| Edit a compatible GitHub Pages site | **Connect GitHub → Open existing site** |

### Export to any static host

Select **Export files**. On Windows use **Browse** or paste an existing folder address. On macOS and Linux paste an absolute path. A new `portfolio-site-…` subfolder contains `index.html`, the styles, scripts, saved data and referenced media. Upload its **contents** so `index.html` is at the hosting root. No editor or Git files are needed on the host. Each export creates a new folder, leaving previous exports intact.

**Open folder** reads the exported folder containing `portfolio.js` and `assets/`. The editor backs up the current saved draft, imports a local copy and disconnects the old GitHub destination. Changes stay in the editor until you export again. The original folder is left alone.

### Publish on GitHub Pages

Install [Git](https://git-scm.com/install/) and configure your Git author name and email. Use your own GitHub account with write access. A Git sign-in prompt may appear. Never include passwords or tokens in the repository field.

1. Create a separate website repository on GitHub, for example `YOUR-NAME.github.io`. For a project site use a repository such as `my-portfolio`.
2. Select **Connect GitHub**. Paste the HTTPS repository URL, such as `https://github.com/YOUR-NAME/YOUR-NAME.github.io`, or its standard `https://YOUR-NAME.github.io/` Pages address. Project URLs like `https://YOUR-NAME.github.io/my-portfolio/` also work. Choose the branch. The default is `main`.
3. Choose **Connect this draft** for an empty repository or one with only supporting files such as a README. Connecting alone does not publish anything.
4. Click **Publish to GitHub**, check the repository, branch and filenames, then confirm. A review expires after ten minutes. A branch update during review will stop the push.
5. In the website repository, open **Settings → Pages**. Select **Deploy from a branch**, the same branch and **/(root)**, then save. See [GitHub's publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Follow the deployment from **Actions**.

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

Release tracking is optional. The editor and visitors’ browsers contact GitHub’s public API for enabled repositories without sending a token. Each browser can store the last successful version and asset name per repository. GitHub access limits or outages can delay a refresh. [See the release lookup details](docs/USER-MANUAL.md#what-visitors-receive).

Each extracted copy has one active draft. Use separate copies for separate people. Keep the editor on your own computer. Do not expose the local server to the internet. Public profiles include hidden section data and referenced files. Inspect documents and remove private information before sharing. Certificate lookups contact the selected provider. Git operations use the computer's Git settings.

The local draft, media uploads and `.studio/` settings and backups are ignored by Git. **Never share a working folder as a ZIP.** Run `node bundle.cjs` to create a new clean source folder inside `dist/` with sample data and no saved connections. Use that folder for distributing the editor. Use **Export files** for distributing the website. The tool and the published website belong in separate repositories.

To recover an earlier draft after importing another site, choose **Open folder** and select a snapshot under `.studio/backups/`. Reconnect GitHub separately. Use **Export files** to keep an independent copy before removing the app.

## Project structure

The editor and website share a profile format. Each has its own HTML entry point and folder for browser code.

```text
Portfolio-Studio/
├── assets/             Sample portrait, logo, font and font license
├── data/
│   └── starter.json    Sample profile for a new installation
├── docs/               User manual and screenshots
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
└── Start Editor.cmd    Windows launcher
```

### Where changes go

| When you… | Portfolio Studio… |
| --- | --- |
| Start a fresh copy | Creates `portfolio.js` from [the sample profile](data/starter.json). |
| Save changes | Updates `portfolio.js` and stores new uploads in `assets/`. |
| Connect GitHub or import a site | Keeps connection settings and import backups in the private `.studio/` folder. |
| Export files | Creates a website folder in your chosen destination. Scripts and styles sit beside `index.html` so existing hosting paths keep working. |
| Run `node bundle.cjs` | Creates a clean editor copy in `dist/` with sample data. |

To change the portfolio design, start with [site/styles.css](site/styles.css) and [site/site.js](site/site.js). For the editing interface, see [editor/editor.js](editor/editor.js) and [editor/preview.js](editor/preview.js). The [publishing module](server/publish.cjs) controls which files reach the website.

## Development

[Changelog](CHANGELOG.md) · [Release lookup](site/releases.js) · [Project controls](editor/releases.js)

[Download the development branch](https://github.com/skiler-99/Portfolio-Studio/archive/refs/heads/main.zip) for changes since the latest release. Run these commands from the folder containing `package.json`. Tests require Git and use temporary repositories.

| Command | Purpose |
| --- | --- |
| `node server.cjs` | Start the local server on port 4180. Set `PORTFOLIO_PORT` to choose another port. |
| `npm test` | Run the tests in [tests/](tests/) without running copies in `dist/`. |
| `node bundle.cjs` | Prepare a clean distribution using the file list in [bundle.cjs](bundle.cjs). |

When adding a source file, include it in the bundle list if the distributed editor needs it. Update the test command in [package.json](package.json) when adding a test file.

The sample profile and dashboards are illustrative. The sample portrait is AI-generated. Plus Jakarta Sans is distributed under the [SIL Open Font License](assets/jakarta-LICENSE.txt).
