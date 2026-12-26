# Project downloads and sharing

[User manual](USER-MANUAL.md#track-github-releases)

[Download Portfolio Studio v1.2.0](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.2.0) · [Verify the Windows app](USER-MANUAL.md#windows-protected-your-pc)

Portfolio Studio can add these download buttons to your own projects. The screenshot illustrates an example release with both assets. Portfolio Studio v1.2.0 itself ships an EXE and checksum. GitHub supplies the tagged source archive. They track GitHub releases for visitors. Updating the installed editor is a [separate step](USER-MANUAL.md#upgrade-an-existing-installation).

Public release tracking works without authentication. [Sign in](USER-MANUAL.md#sign-in-and-switch-accounts) to publish the portfolio itself to a repository you can write to.

## Set up a project

1. Paste a public GitHub repository address into **Projects → Project URL or GitHub repository**.
2. Enable **Track latest GitHub release**. Select **Check now** and wait for the tag, formats and file sizes.
3. Open the project in the preview. Check the release notes and downloads, then choose **Save changes**. The saved profile includes a fallback copy of the selected release metadata.
4. Publish your site or export and upload it. If prompted to review a template change, back up any custom code before continuing.

![Portfolio Studio example with the Windows x64 executable, ZIP and release notes](downloads.png)

## Name your release files

For a repository named `my-tool` and a stable tag named `v1.2.0`, upload these files before publishing the GitHub release.

| File | Visitor action |
| --- | --- |
| `my-tool-v1.2.0-Windows-x64.exe` | Download EXE, labeled Windows x64 |
| `my-tool-v1.2.0.zip` | Download ZIP |
| `SHA256SUMS.txt` (optional) | Open Release notes to check the published hashes |

The resolver uses the latest public stable release. It ignores drafts, prereleases, empty files and incomplete uploads. It selects each format separately. It first looks for names based on the repository plus tag, then the version without a leading v, then the repository alone. For EXEs it tries the suffixes `-Windows-x64`, `-win-x64`, `-x64`, `-Windows` and finally no suffix. One unambiguous file of a given type also works. Names are matched without regard to case. Stick to letters, digits, dots, hyphens, underscores and plus signs in filenames.

- If Windows builds are ambiguous or absent, the EXE button stays hidden. The site never pairs an older executable with a newer ZIP.
- If the release ZIP is absent or ambiguous, the **Source ZIP** comes from the same tag. It can require a build.
- File sizes come from GitHub. A release link must point back to that repository and tag. These checks identify the download location, not the safety of the files. Verify the publisher and checksums before running software.

## Refresh and recovery

Project details check GitHub when opened. The site rechecks while the panel is open and visible, with a five-minute interval shared by requests for the same repository. A new release updates the badge, notes and links together. The project description, cover and screenshots stay as you saved them.

If GitHub is unavailable, the visitor can still use the last successful browser result or the saved fallback. With neither available, the project still links to GitHub. Use **Check now**, save and republish to update the fallback. Changing the repository prevents using another project's saved downloads.

## Share a specific project

On the published site, open a project and copy the address from the browser. A unique title such as **Portfolio Studio** gives a link ending in `#project/portfolio-studio`. Use distinct titles. If two titles produce the same address, rename one before sharing. Changing a title may change the address. Closing the shared panel returns to the projects section.
