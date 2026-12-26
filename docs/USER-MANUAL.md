# Portfolio Studio user manual

**Portfolio Studio v1.2.1** · [Overview](../README.md) · [Changelog](../CHANGELOG.md) · [Release files](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.2.1)

Download the **[Windows EXE](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.2.1/Portfolio-Studio-v1.2.1-Windows-x64.exe)** for v1.2.1. You can edit, create PDFs and export websites offline. GitHub publishing requires your own account. This guide describes the desktop release.

[Start](#start-the-editor) · [Upgrade](#upgrade-an-existing-installation) · [Edit](#edit-your-portfolio) · [Track releases](#track-github-releases) · [Check your work](#check-your-work) · [Export](#export-a-website) · [GitHub sign-in](#sign-in-and-switch-accounts) · [Publish](#publish-on-github-pages) · [Troubleshooting](#troubleshooting)

## Start the editor

### Windows desktop app

1. Save **[Portfolio-Studio-v1.2.1-Windows-x64.exe](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.2.1/Portfolio-Studio-v1.2.1-Windows-x64.exe)** on a Windows 10 or 11 x64 PC. [Verify the download](#windows-protected-your-pc) before opening it. Only continue if you trust the source and your device allows it.
2. Double-click the EXE. Allow a few seconds on first launch. The app opens its own editor window and starts a private local server. No separate Node.js installation, terminal or fixed port is needed.
3. On a fresh account, replace Alex Morgan’s sample details or [import your existing work](#upgrade-an-existing-installation). Choose **Save changes**. Select **View saved** to open a separate preview window.
4. Close the main window with **X** or **Alt+F4**. Choose **Yes** to save pending edits, **No** to discard them or **Cancel** to keep editing. Let any active operation finish. Closing the main window stops the server.

![Windows desktop editor with the starter profile, section controls and live preview](desktop.png)

**Where your files live.** Paste `%LOCALAPPDATA%\Portfolio Studio Desktop\Workspace` into File Explorer. This folder holds the saved profile, uploads, private connection settings and local backups. All copies of the EXE under one account share it. Close the app before copying this folder for a private backup. Use **Export files** for hosting.

### Browser editor from the ZIP

The [legacy browser ZIP](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.1.0/Portfolio-Studio-v1.1.0.zip) remains at v1.1.0. [Read its manual](https://github.com/skiler-99/Portfolio-Studio/blob/v1.1.0/docs/USER-MANUAL.md) for setup. That version includes hidden data in public copies. Inspect the export carefully. GitHub’s source archives are for development.

## Upgrade an existing installation

**Updating the EXE on the same account?** Use Backups and copy the full workspace to private storage with Studio closed. Launch the new EXE. It reuses the saved desktop workspace. You can move the executable without moving your draft.

**Switching between the ZIP and EXE, upgrading an older ZIP or moving computers?** Your draft does not transfer automatically. Use an export to move the public site. Starting with v1.2.0, exports omit hidden content. Back up the full workspace to keep private drafts. The experimental Preview workspace is separate from the released desktop workspace.

1. In the old editor, save your work and choose **Export files**. Keep the resulting `portfolio-site-…` folder outside both installations.
2. Close the old editor. Open the desktop EXE, or extract the new ZIP into a fresh folder and start the browser editor. Keep the old installation until you have checked the new one.
3. Click **Open folder**, select the exported folder that contains `portfolio.js` and `assets/`, and choose **Open portfolio**.
4. Check your photo, résumé, project galleries and certificates. The new editor uses a local copy. The original export stays unchanged.
5. If the latest version is already on GitHub, use **Connect GitHub → Open existing site** in a fresh copy to resume from that version. Opening a remote site replaces the active draft. Keep your export and reapply any unpublished edits before publishing.

## Edit your portfolio

### Navigate the editor

Press **Ctrl+K** or click **Quick find**. Search by section, entry name, or action. Use the arrow keys and Enter to open a result, or Esc to close. Select a section name to edit it. Click an entry title to fold it or open its fields. Use the handle or the up and down arrows to reorder entries under skills, projects, experience, education and certifications. **Undo removal** restores a recently removed entry while the notice is visible.

![Editing an individual project entry with the public preview alongside](editor.png)

### Profile and contact

Open **Profile & contact**. Replace the sample name, title, introduction and email. Clear optional links you do not use. Paste complete URLs starting with `https://`.

The contact panel lets visitors copy your address or draft a message. **Open email app** prepares a message in their own mail client. They still review and send it. The preview only demonstrates the action. Studio does not provide a mail server or collect incoming messages.

- **Photo** — select **Choose file**. Under **Crop & position**, zoom in and drag the image until your face is centered. Check both preview sizes. **Reset crop** restores the original framing.
- **Résumé** — attach a PDF or DOCX. Open it from the saved website to verify it is the right file. The editor does not rewrite the document when you edit your profile.

### Choose a layout

Open **Appearance & templates** or use the dropdown beside **Live preview**. The thumbnails show each design’s colors for the selected mode.

1. Choose a template and select **Light** or **Dark**. The sun or moon beside the preview switches the same setting.
2. Pick one of six suggested accents, or enter a six-digit hex value for **Accent**, **Background** or **Text**. A check marks the selected suggestion. If lettering needs more contrast, Studio adjusts the rendered text and keeps your original values.
3. Try another template or mode. Return to see your previous choices. **Reset colors** restores only the current template and mode. **Reset fonts** restores the shared heading and body fonts across templates.
4. Check [Desktop](orbit.png) and [Mobile](mobile.png), then click **Save changes**. All edited palettes travel with the portfolio. Visitors see the template and mode you saved.

![Appearance and templates with per-template swatches, hex fields and live preview](appearance.png)

**Upgrading an older portfolio** — Earlier versions shared a single pair of palettes. Studio assigns your custom fields to the active template and supplies defaults for the others. Fields equal to the old Classic defaults are treated as unchanged. Back up your workspace before opening saved work in a different version.

If an older published page needs the new palette support, review the proposed template update before publishing. It can replace customized site code. For other hosting, export the whole site again, including the updated styles and scripts.

| Layout | Starting point |
| --- | --- |
| Classic · [Editorial](editorial.png) · [Spotlight](spotlight.png) | Split introduction, wide case studies or a centered gallery |
| Console · Blueprint · Forma | Software, engineering or architecture |
| Prism · Shutter · Gazette | Design, photography or writing |
| Pulse · Ledger · Notebook | Healthcare, finance or education |
| Launch · [Orbit](orbit-dark.png) · Atelier | Marketing, research or culinary work |

Any layout can be used for any profession. Under **Profile picture → Floating widgets**, leave **Auto** selected for title-based illustrations, choose a profession, match the layout or hide the widgets. Your portrait starts in full color. Shutter includes an optional monochrome control for visitors.

### Create a PDF

1. Fill out your profile, skills, work history, education, certificates and projects. **Create PDF résumé** opens a writing panel in place of the portfolio controls. The first draft uses portfolio details, including your name and title. Later visits reopen the local draft for the same name and email.
2. Pick **Essential**, **Executive**, **Modern**, **Atlas**, **Folio** or **Slate**. Select text on the page before using the font, size, emphasis, color, highlighting, alignment, indentation or list buttons. Choose **Ctrl+K** to insert or edit a link. Use **Ctrl+F** for find and replace, **Ctrl+Z** to undo and **Ctrl+Y** to redo.
3. Add, reorder or remove sections in the left panel. **Rebuild from portfolio** replaces the text with a fresh draft. You can undo the rebuild. Changing the public portfolio alone leaves your résumé edits intact.
4. Choose A4 or Letter, margins, spacing and optional page numbers. The editor adds and removes pages as text changes. Move between sheets with the arrows, use **Fit page**, or press **Ctrl+Enter** to start a new page at the cursor. Toggle the page break icon in the section list to remove a manual break. If you see **Continuous**, update WebView2 and use Print to check pagination.
5. Use **Save draft** to save now. Click **Back to portfolio** to return to the editor. If a newer copy exists, save a PDF or copy the text before leaving. **Copy as text** is useful for application forms. A name or email change starts a separate draft. Switch back to the earlier values to reopen it.
6. **Save PDF** opens a Windows file picker for a private copy. Use **Attach to portfolio** to add a PDF to your introduction, then choose **Save changes**. Check the file before publishing. Replacing a document cannot recall copies already shared.

![Six templates and formatting controls in the Windows résumé builder](resume.png)

[See the page break and page numbers](pages.png)

Editable drafts stay under `.studio/resumes/` and are separate from portfolio backups. They are not encrypted. A previously saved draft or attached PDF may contain details from a section you later hide. Check the actual document. The PDF uses selectable text. No template guarantees an applicant tracking system score.

### Skills, projects and experience

1. In **Skills & tools**, add a skill and describe how you used it. Check the automatic icon or select one from **Skill icon**.
2. In **Projects**, add a name, comma-separated tools and a short summary. Match skill names exactly so filters and related projects work together. For example, use `SQL, Python, Power BI`.
3. Describe your approach and findings. For an unfinished project, enable **In progress** and describe your next steps. Paste the repository or demo link in **Project URL or GitHub repository**.
4. Click **Add screenshots** and select one or more images. The first image is the cover. Use **Set cover** to change it. Open the project in the preview to check its gallery.
5. In **Experience** and **Education**, enter a title, organization, dates and a description. Remove unused sample entries.

When projects overflow one row, visitors can drag, scroll the mouse wheel over the gallery, swipe, or use the navigation arrows. Selecting a project opens its details.

Start typing a tool or framework, such as React, C++, Figma, Kubernetes or PostgreSQL. The icon picker recognizes common aliases. Use the menu to override the automatic icon. Some skills use letter badges.

### GitHub star counts

Paste a complete repository link such as `https://github.com/example/project`. Star counts work independently of release tracking. The preview and website request public counts from GitHub without a token. Counts can include zero. Browsers reuse a count for 15 minutes and can keep the previous value if a request fails. A badge stays hidden when no count is available. Ordinary website links work without a badge.

Older hosted sites need the updated site scripts and styles. Back up custom changes before selecting **Also update the site template** or uploading a fresh export. A profile-only update cannot install the new renderer.

### Track GitHub releases

Both editions support separate Windows and ZIP downloads, file sizes and release notes. See [file naming and examples](DOWNLOADS.md).

Use this option for software, datasets and other projects that publish versions through GitHub. It starts **off** for every project. The project repository supplies the download. **Connect GitHub** separately controls where your portfolio is published.

1. In **Projects**, open the entry you want to update. In **Project URL or GitHub repository**, paste a public repository URL such as `https://github.com/YOUR-NAME/my-tool`. Use the repository address without a branch, release page, query string or credentials.
2. Enable **Track latest GitHub release**. Wait for the tag and available download formats. Use **Check now** to retry or to refresh immediately after publishing a release.
3. Click that project in the live preview. Confirm the tag, repository and download links. Save after the check succeeds to keep a fallback for first-time visitors. Each project can follow a different repository.
4. Choose **Save changes**. Publish the portfolio or export and upload it once. For an older website, follow the template instructions below. Future stable releases on the project repository need no portfolio edits.
5. To stop tracking, uncheck the option, save and publish or export again. The normal project link remains.

![Project details with an example release badge, release notes and separate EXE and ZIP buttons](downloads.png)

The screenshot illustrates a sample release. Open your project to see the current sizes from GitHub.

#### What visitors receive

| Result | What appears in project details |
| --- | --- |
| Matching Windows EXE | **Download EXE** and the file size alongside the ZIP |
| No matching EXE | No Windows button for that version |
| One uploaded ZIP, or a matching package among several | The version and **Download ZIP** |
| No uploaded ZIP, or several without a clear match | The version and **Download source ZIP** for that tag |
| No accessible stable release yet | The GitHub link. The version and download appear after a successful lookup. |
| Temporary network or API error | The last successful result in that browser, if available. A saved fallback can also supply links. Otherwise the GitHub link stays usable. |

For a repository named `my-tool` and tag `v1.2.0`, attach **my-tool-v1.2.0.zip** to the release. With multiple ZIPs the editor looks for that name, then `my-tool-1.2.0.zip`, then `my-tool.zip`. A source archive contains the tagged repository files and may require a separate build. Test the download before sharing it.

The editor and website read [GitHub’s latest stable release](https://docs.github.com/en/rest/releases/releases#get-the-latest-release). Publishing a tag alone, a draft or a prerelease does not count. On the published site, opening the project triggers the check. The page rechecks about every five minutes while the details stay open and visible. A visitor can reload and reopen to check sooner. GitHub may limit frequent requests.

#### Upgrade an older hosted website

**Static host** — Export the site again and upload the full contents, including `releases.js`, `site.js`, `styles.css` and `index.html`. Uploading only the saved profile cannot add the new controls.

**Existing GitHub site** — Open the site using **Open existing site**. If you are keeping its existing template, the publisher checks for release support when a project uses tracking. When prompted, select **Review template update**. Inspect the changed files before confirming. The update may replace custom scripts and styles. Back up custom work first or close the review to leave the branch untouched. After this one-time review, a content-only connection continues to preserve the template.

### Certificates

Choose **Certifications → Add certificate**. Paste a public Credly badge or NetCredential verification link. Wait for suggestions or click **Detect**. Compare the title, issuer, issue date and badge with the original. Choose **Use detected details** if offered and the values are correct.

You can also upload a PDF or image. On Windows, text recognition reads an image or the first page of a PDF. Fill missing fields manually. If the suggested badge shows a full document, inspect it for private details or select **Use issuer icon instead**.

| Upload | Supported files |
| --- | --- |
| Portrait and project images | JPG, JPEG, PNG, WebP |
| Résumé | PDF, DOCX |
| Certificate | PDF, JPG, JPEG, PNG, WebP |

Keep each file at or below 10 MiB and each save at or below 30 MiB of new uploads. Save smaller batches if needed.

### Layout and appearance

- Under **Portfolio sections**, drag a handle or use the up and down arrows. Use each switch to show or hide a section. Empty sections do not appear. **Reset layout** restores the default order and visibility.
- In [Appearance & templates](#choose-a-layout), use **Reset colors** for the selected template and mode, or **Reset fonts** for site-wide typography.

## Check your work

1. Review **Desktop** and **Mobile**. On a narrow screen, choose **Preview** first. Check the photo crop, long project titles and navigation.
2. Save and open **View saved**. Open a project with a unique title and copy its address to share that project directly. Test the résumé, contact links, project filters and certificate links.
3. Remove sample data and private details before sharing. Use **Sharing review** to inspect the sections, contact fields and media included in new copies. Your name remains visible. Hiding Introduction excludes the portrait, title, introduction, availability and résumé. Hiding Contact excludes email, phone, location and social profiles. Hiding a list excludes its entries. Studio leaves those details in your local profile and backups. A previous upload, existing Git history, shared file, link or attached document might still expose older details. Check these separately.

![Sharing review showing the sample-data warning, sections and linked media](sharing.png)

| Action | Result |
| --- | --- |
| **Save changes** | Writes the draft and new uploads on this computer. |
| **Export files** | Creates a separate website folder with the public content for hosting. |
| **Publish to GitHub** | Shows the destination and changed files for review. Confirm to update the branch. |

## Back up and restore a draft

1. Save with **Ctrl+S** (Windows or Linux), **Cmd+S** (macOS) or **Save changes**. Opening **Backups** also saves valid pending edits. Finish any required fields first.
2. Choose **Backups → Create backup** before making major changes. The list shows the portfolio name and local time, newest first. Ordinary saves update the working draft without creating a new backup each time.
3. To roll back, choose **Restore…** beside a copy, check the name and date, then choose **Confirm restore**. **Cancel** keeps the current version. Studio checks the selected profile and its local media and saves your current draft as another backup before switching.
4. The editor reopens signed out and disconnected. Check your restored portfolio in the preview. To undo the restore, open **Backups** and select the copy made just before the switch.
5. To publish to an existing Studio site, sign in, check the repository and branch, and select **Reconnect local draft**. Studio verifies the remote portfolio and keeps your local version. Compare the live site first. A confirmed publish replaces the remote profile and can overwrite newer content. **Open existing site** imports the remote version instead.

![Dated copies in the Backups panel with sample names](backups.png)

Backups include the saved profile, referenced local media and site files. External links stay links. Anyone using the same workspace can see these copies, including older personal details. Studio keeps them in `.studio/backups/` until you remove them. A copy on the same drive cannot protect against loss of the device. With Studio closed, copy the full workspace to private storage for a complete backup, including the separate résumé drafts. Keep these copies off public hosting.

## Export a website

Exports contain the visible website and required media. Use a private backup if you need to recover hidden entries.

1. Choose **Export files**. On Windows, use **Browse** or paste an existing local folder path. On macOS or Linux, paste the full path.
2. Choose **Export website**. Open the new `portfolio-site-…` folder and test `index.html`.
3. Upload the **contents** of that folder to your static host. Keep `index.html` at the hosting root with the scripts, stylesheet, `portfolio.js` and `assets/`.
4. To edit an export later, use **Open folder**. Importing backs up the saved draft and disconnects the previous GitHub destination. Export again to create an updated copy.

## Publish on GitHub Pages

**Windows EXE.** Signing in for the first time downloads and verifies portable Git with Git Credential Manager (about 53 MB). No separate Git installation or terminal sign-in is required.

**Browser ZIP.** For publishing, install [Git](https://git-scm.com/install/) and [Git Credential Manager](https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/install.md). Git for Windows normally includes it. Use a secure credential store supported by your operating system. You can edit and export offline without signing in.

### Sign in and switch accounts

**Use the same GitHub username in your browser, Portfolio Studio and any Git terminal you use to push to your portfolio.** For example, the owner of `alex-data.github.io` would select **@alex-data** for `https://github.com/alex-data/alex-data.github.io`. The developer of Portfolio Studio needs no access to your repository.

1. Sign into the website owner’s GitHub account in your default browser. In Portfolio Studio choose **Connect GitHub** or **Manage GitHub**.
2. Enter your GitHub username and choose **Sign in with GitHub**. Authorize Git Credential Manager in your browser. Studio never asks for a password, personal access token or one-time code.
3. Verify the displayed **@username**. Confirm the repository URL and branch, then choose **Check write access**. Public read access alone does not allow publishing. Studio verifies the account and write permission again when connecting, reviewing and publishing.
4. Choose **Switch account** to end the current Studio session and cancel pending publish reviews. Sign into your other account in your default browser and enter its username in Studio. Check the destination again before publishing.
5. If you already have a connection, choose **Verify & keep draft** after signing in. Use **Open existing site** only to load the remote version. After an import reloads the editor, sign in again to publish.

![A signed-out editor with an empty username field](github-signin.png)

### Git in a terminal

If you also work in a terminal, check the saved GitHub usernames with `git credential-manager github list`. If your username is missing, run `git credential-manager github login --username YOUR-NAME --browser` with your own username. Select that same account if Git asks which login to use. For a separate Git client such as GitHub CLI, check its active account too if you publish with it.

Your browser, Git and GitHub CLI can have different sessions. A separate terminal login is optional when publishing through Studio. Git’s `user.name` and `user.email` describe commit authorship and do not grant permission. Studio requests the selected account for its temporary Git repository without changing your global settings. See [Git Credential Manager’s multiple-account guide](https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/multiple-users.md).

### Privacy on shared computers

- Opening Studio or its GitHub dialog does not request a list of saved accounts. Only the user who has signed in appears in that editor. The username example is fictional.
- Choose **Sign out of Studio** when finished. A new tab starts signed out. Reloading the editor also starts a new session. Access expires after 30 minutes without GitHub activity. Switching accounts cancels the previous review.
- Your saved draft, media and local backups remain in your workspace. A connection stores its destination, branch and revision in the private workspace. A shared repository can also store the connecting account’s numeric ID locally. **Disconnect** clears the destination. The editor ignores legacy account preferences.
- Studio sign-out leaves your browser and Git Credential Manager logins intact. Use separate OS accounts on shared devices. Anyone using your Windows account may have access to your files and Git credentials.
- GitHub may show the publishing account in commit history. Studio uses the account’s GitHub noreply email for its commits. Check the public profile, hidden sections, uploaded files and document metadata before publishing.
- Distribute only the official release or a fresh source bundle. Never send your working folder to someone else.

![Simulated write check for a fictional GitHub account and Pages repository](github.png)

### Choose the right connection

1. Click **Connect GitHub** or **Manage GitHub**. Paste a repository URL such as `https://github.com/YOUR-NAME/YOUR-NAME.github.io`. You can also paste a standard GitHub Pages address. For a custom domain, use the repository URL.
2. Enter the branch name, usually `main`. The editor works at the root of the selected branch.
3. Choose the option that matches your site.

| Situation | Choice |
| --- | --- |
| You created an empty website repository or one with just a README. | **Connect this draft → Connect repository** keeps your local work. |
| The repository already contains a compatible Portfolio Studio website. | **Open existing site → Open & connect** loads the remote profile and media. Export any local work first. |
| Your site uses a different template or framework. | Start with a separate empty repository. The editor cannot automatically convert arbitrary websites. |

For an existing site, leave **Also update the site template on the next publish** off to preserve its code. The preview uses the bundled template and may differ from custom code on your host.

If you enable tracking on an older site, see [the one-time upgrade review](#upgrade-an-older-hosted-website) before publishing.

### Review and publish

1. Confirm the owner, repository and branch shown beside **Connected**. Check the publishing username matches your intended account. Never paste a password or token into the repository field.
2. Click **Publish to GitHub**, inspect the file list and confirm **Publish to main** or the equivalent for your branch. A review expires after ten minutes.
3. For a new site, go to your website repository’s **Settings → Pages**. Choose **Deploy from a branch**, select your branch and **/(root)**, then save. See [GitHub’s Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Check **Actions** for the deployment. Open the public address in a private browser window and test your links again.

For later updates, reopen the desktop app or the same ZIP folder, check the connected destination, save and publish. **Manage GitHub → Disconnect** keeps your local files. Removing a link from the editor does not delete old uploads or Git history.

## Troubleshooting

If a résumé save conflicts with another copy, keep a PDF or copy the text before leaving the editor. Reopen the latest draft and reapply your changes. If the app reports a runtime verification error, close it, verify the EXE checksum, check disk space and restart. Keep the Workspace folder intact.

| Symptom | What to do |
| --- | --- |
| A public repository opens but I cannot publish. | [Check the account](#sign-in-and-switch-accounts). Confirm the repository owner, switch to the correct GitHub account and choose **Check write access**. Branch rules and organization restrictions can still block direct pushes. |
| GitHub used a different browser account. | Choose the correct account on GitHub in your default browser, then choose **Switch account** and sign in again. |
| I upgraded and have unpublished changes. | Use **Connect GitHub**, sign in and choose **Verify & keep draft**. The saved connection and draft remain local. |
| No saved usernames appear. | This is intentional. Enter your username and sign in. First use on desktop needs internet access to prepare Git. For the ZIP, check Git Credential Manager is installed and available to Git. **Export files** remains available. |
| Windows shows **Windows protected your PC**. | [View the SmartScreen guide and verify the EXE](#windows-protected-your-pc) before opening it. |
| **More info** does not show **Run anyway**. | Choose **Don’t run**. Keep SmartScreen enabled. If your device is managed, ask your administrator. |
| The desktop window does not open. | Check that you are on Windows x64, have free space and have the [Microsoft Edge WebView2 Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). If your PC blocks unsigned apps, ask your administrator or use the ZIP. |
| The app shows the sample instead of your old profile. | Import your previous website export with **Open folder**. The desktop app and each ZIP folder save independently. |
| The portable Git download fails. | Check that you can reach GitHub and have free space, then retry. You can still save and export locally. |
| The ZIP editor’s local page will not open. | Check that the server is running. Use the address printed in the terminal. Close an older server using the same port. |
| Export or GitHub controls are unavailable in the ZIP. | Start the server and open the editor through the local address. Opening the HTML file directly limits these features. |
| A save is rejected. | Check required fields, file types and sizes. If another tab saved first, copy your unsaved text before reloading. |
| My published site shows different colors. | Check the selected template and mode, save and publish again. If Studio offers a template update, back up custom code and review the changed files first. For manual hosting, upload the full export. |
| The Windows download is missing. | Update the site template with v1.2.1, upload a matching Windows EXE to the latest stable release and review the [file naming guide](DOWNLOADS.md). |
| The project has no download. | Confirm tracking is enabled, the repository is public and the project has a stable GitHub release. Choose **Check now**. On an older site, install the updated template. |
| A certificate badge is missing. | Confirm the link opens without signing in. Try **Detect** again or enter the details manually. |
| The branch changed or the review expired. | For an expired review, start a new review. For a changed branch, export your draft, reopen the latest site and reconcile your edits before publishing. |
| The live site still looks old. | Check the selected branch, Pages source and deployment status. Reload the public site after deployment completes. |
| You imported the wrong site. | Choose **Backups**, restore the earlier copy and use **Reconnect local draft** to link it to an existing Studio site. |

Keep a private copy of the full workspace before replacing or deleting an editor installation. To share the editing tool with someone else, send the [public release](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.2.1) so they start with a clean profile.

### Windows protected your PC

#### SmartScreen troubleshooting guide

Portfolio Studio runs without administrator access. Keep SmartScreen enabled.

![Windows SmartScreen for Portfolio Studio v1.2.1. Select More info to check the file name and publisher before deciding whether to run the EXE.](windows-guide.png)

[View the mobile guide](windows-guide-mobile.png)

#### Verify the EXE before opening it

Microsoft Defender SmartScreen can show **Windows protected your PC** when an app is unfamiliar. Portfolio Studio v1.2.1 is unsigned, so Windows cannot confirm its publisher. [Microsoft’s SmartScreen overview](https://learn.microsoft.com/en-us/windows/security/operating-system-security/virus-and-threat-protection/microsoft-defender-smartscreen/).

1. Select **More info** to review the file name and publisher. Choose **Don’t run** to close the prompt while you check the download. Leave SmartScreen enabled.
2. Visit the [official v1.2.1 release](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.2.1). Confirm you are on the official Portfolio Studio release page. Open [SHA256SUMS.txt](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.2.1/SHA256SUMS.txt) and find the line for the Windows EXE.
3. In File Explorer, open the folder containing the EXE. Type `powershell` in the address bar and press Enter. Run this read-only check.

```powershell
Get-FileHash -LiteralPath '.\Portfolio-Studio-v1.2.1-Windows-x64.exe' -Algorithm SHA256 | Format-List Hash
```

4. Compare all 64 characters with the EXE entry. Letter case does not matter. A match confirms the file matches the release. It cannot verify the publisher or guarantee safety. Scan the file with Microsoft Defender.
5. If the hash differs, the source is unclear or you see a malware alert, **do not run the file**. If your device blocks unsigned software, contact your administrator. The [older v1.1.0 browser editor ZIP](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.1.0/Portfolio-Studio-v1.1.0.zip) requires Node.js. Verify the ZIP against its own checksum before extracting it.

6. Only if you trust the source, the hash matches, the scan is clear and your device allows it, reopen the EXE. Choose **More info** and confirm the name is `Portfolio-Studio-v1.2.1-Windows-x64.exe`. This unsigned build shows **Unknown publisher**. Choose **Run anyway** to open the editor. If that option is missing or you’re unsure, select **Don’t run**.
