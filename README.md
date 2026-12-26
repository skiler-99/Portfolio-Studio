# Portfolio Studio

Build a personal website and a printable résumé in a single Windows app. Start with a demo profile, preview your changes on desktop and mobile, and publish from your own GitHub account or export a static website.

## [Download Portfolio Studio v1.2.1 for Windows x64](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.2.1/Portfolio-Studio-v1.2.1-Windows-x64.exe)

**Windows 10 or 11 x64** · Portable EXE · No separate Node.js installation or terminal

The EXE is unsigned. [Verify the checksum](docs/USER-MANUAL.md#windows-protected-your-pc) before opening it. [SHA256SUMS.txt](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.2.1/SHA256SUMS.txt) · [Release notes](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.2.1) · [User manual](docs/USER-MANUAL.md) · [Upgrade guide](docs/USER-MANUAL.md#upgrade-an-existing-installation)

[![Windows launch help](docs/windows-launch-help.svg)](#troubleshooting)

![Eight steps from the demo portfolio to layouts, mobile preview, résumé pages, sharing review and GitHub sign-in](docs/portfolio-studio.gif)

## What’s new in v1.2.1

All 15 templates now have individual light and dark palettes. Choose from six matching accents or set your own colors. **Save changes** remembers your edits for each template and mode. **Reset colors** affects only the current combination.

[![Appearance and templates in the desktop editor](docs/appearance.png)](docs/USER-MANUAL.md#choose-a-layout)

## Explore the editor

| Feature | What to try |
| --- | --- |
| [15 layouts](docs/USER-MANUAL.md#choose-a-layout) | Select a design beside Live preview. Try [Orbit](docs/orbit.png), switch to [dark mode](docs/orbit-dark.png) and check [Mobile](docs/mobile.png). |
| [Six résumé templates](docs/USER-MANUAL.md#create-a-pdf) | Edit text and links directly on the page. Watch the [next page](docs/pages.png) appear as you type. Save a PDF privately or attach a copy. |
| [Faster editing](docs/editor.png) | Use **Ctrl+K** to find a project, section or action. Open an entry by name and drag the handle to reorder it. |
| [Sharing review](docs/sharing.png) | See which details and attachments would be public. New exports and publishes exclude hidden sections. |
| Project galleries | Drag cards, use the mouse wheel or press the arrow keys. Project links can display GitHub stars and [track releases](docs/DOWNLOADS.md). |
| Contact | Visitors can copy your email address or draft a message to send from their own email app. |

## Start editing

1. Verify the EXE and open it. Keep [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/) up to date. A fresh workspace opens with Alex Morgan’s sample content.
2. Choose **Introduction** to change the profile, title and photo. Under **Appearance & templates**, choose your fonts and palette. Drag section handles or use the arrows. Click a switch to hide a section.
3. Press **Ctrl+S** to save locally. Choose **Backups → Create backup** before larger changes. Use **Sharing review** and inspect attachments before publishing.

![Windows editor and live portfolio preview](docs/desktop.png)

## Build your résumé

Choose **Create PDF résumé** to open the writing tools. Select Essential, Executive, Modern, Atlas, Folio or Slate. Edit the page directly, set margins and spacing, and choose A4 or Letter. **Save PDF** writes a separate copy. **Attach to portfolio** makes a copy available through the introduction after you save and publish.

![Résumé builder with six template choices and rich-text controls](docs/resume.png)

## Choose a destination

| Goal | Action |
| --- | --- |
| Host on GitHub Pages | Choose **Connect GitHub**, sign in as the website owner, and check write access. Choose the repository and branch, then review files under **Publish to GitHub**. Confirm only after checking the destination. |
| Update a Studio website | Use **Open existing site** to import it or **Reconnect local draft** to keep local edits. Older sites need a [template update](docs/USER-MANUAL.md#upgrade-an-older-hosted-website) for new layouts and interactions. |
| Use another host | Choose **Export files**. Upload the contents of the new website folder. Keep the editor workspace private. |
| Recover a draft | Open **Backups** and choose a dated copy. Restore makes a return copy and disconnects GitHub. |

[Publish on GitHub Pages](docs/USER-MANUAL.md#publish-on-github-pages) · [Sign in and switch accounts](docs/USER-MANUAL.md#sign-in-and-switch-accounts) · [Back up and restore a draft](docs/USER-MANUAL.md#back-up-and-restore-a-draft)

## Privacy and data integrity

- The Windows app stores files under `%LOCALAPPDATA%\Portfolio Studio Desktop\Workspace`. These local files are not encrypted by Studio. Anyone with access to that Windows profile can read them. Close the app before copying the full workspace to private storage.
- Your name stays on the site. Hidden sections and uploads used only by those sections are omitted from new public copies. Older uploads, Git history, third-party links and details inside attached documents may still be available. A public export omits hidden work, so keep a full private backup.
- Studio checks for conflicting saves before updating the profile or résumé. Drafts, credentials, connection settings and backups stay out of website exports. Sign-in uses Git Credential Manager and the selected account is checked before publishing.
- Local editing and PDF generation work offline. Remote images, public GitHub stars, releases, sign-in, credential lookups and publishing make network requests. The first GitHub sign-in downloads a verified portable Git package.
- Certificate links from Credly and NetCredential can suggest details. On Windows, you can also scan a PDF or image locally. Check all suggestions and document contents before sharing.

## Project structure

| Location | Contents |
| --- | --- |
| [desktop/](desktop/) | Windows host, runtime packaging and desktop checks |
| [editor/](editor/) | Portfolio editing, live preview, résumé formatting and file controls |
| [site/](site/) | Public portfolio layouts, widgets and project downloads |
| [server/](server/) and [server.cjs](server.cjs) | Local API, imports, backups, GitHub access and publishing |
| [shared/](shared/) and [data/](data/) | Profile format and starter content |
| [tests/](tests/) and [docs/](docs/) | Regression tests, guides and screenshots |

## Development

Use Node.js LTS and Git. Run `npm test` for the local suite. Run `node server.cjs` and open [the local editor](http://127.0.0.1:4180/editor.html) for development. Keep it on loopback. Browser PDF output uses the print dialog. For native PDF saving and attachment, follow the [Windows build instructions](desktop/README.md).

The Windows release contains the EXE and its checksum. GitHub’s source archives contain the code. The [previous browser editor ZIP](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.1.0/Portfolio-Studio-v1.1.0.zip) remains available for v1.1.0 users. That edition keeps hidden content in exported files.

The project uses [Plus Jakarta Sans](assets/jakarta-LICENSE.txt), [Simple Icons](editor/vendor/simple-icons-LICENSE.md) and custom artwork. Brand names belong to their respective owners.

## Troubleshooting

### GitHub account or access error

Check the username in Studio, your browser and any Git terminal you use. Verify the owner, repository and branch, then choose **Check write access**. Sign out or switch accounts if needed. The developer of Portfolio Studio does not need access to your site. [More troubleshooting](docs/USER-MANUAL.md#troubleshooting).

### Windows protected your PC

Keep SmartScreen enabled. Use **More info** to inspect the file and choose **Don’t run** while checking it. Compare its SHA-256 with the published checksum and scan the file. The checksum identifies matching file contents. It cannot verify the publisher. If the source is uncertain, the checksum differs or your device blocks the app, leave it closed.

![Windows file verification guide for Portfolio Studio v1.2.1](docs/windows-guide.png)

[Step-by-step Windows instructions](docs/USER-MANUAL.md#windows-protected-your-pc) · [Mobile guide](docs/windows-guide-mobile.png)
