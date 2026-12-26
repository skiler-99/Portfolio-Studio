# Portfolio Studio changelog

## [v1.2.1](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.2.1)

- Give all 15 layouts their own light and dark palettes and six matching accent suggestions per mode.
- Save custom colors per layout and mode. Show the current palette in template thumbnails, and reset colors separately from shared fonts.
- Keep hero backgrounds, text, buttons and portrait decorations in sync with the palette. Clear temporary Prism colors when the preview changes.
- Center close icons and make **Back to portfolio** easier to find in the résumé builder.
- Preserve older custom colors on the active layout. Offer a one-time template review when an older site cannot render the saved palettes.

## [v1.2.0](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.2.0)

- Add Quick find, direct section links, collapsible and reorderable entries, and a theme switch beside Live preview.
- Keep Classic, Editorial and Spotlight and add 12 profession layouts, role-based portrait illustrations, mouse-driven galleries and a contact composer.
- Add a six-template résumé workspace with rich text, links, automatic pagination, page numbers, separate draft storage and native PDF saving and attachment.
- Add Sharing review. New exports and publishes omit hidden sections and their unreferenced media. Existing files and Git history remain untouched.
- Reject conflicting résumé saves and malformed local profile assignments. Verify the extracted runtime against the embedded manifest and retry temporary Windows file locks. Disable WebView2 password saving and form autofill in Studio.
- Refresh the Windows documentation, screenshots and walkthrough. This release provides a Windows x64 EXE and SHA-256 checksum. The last packaged browser editor is v1.1.0.

## [v1.1.0](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.1.0)

- Show cached public GitHub star counts on project covers independently of release downloads.
- Add Editorial and Spotlight alongside Classic, with live preview and saved layout selection.
- [Create a PDF](docs/USER-MANUAL.md#create-a-pdf) locally from visible portfolio sections. Download privately or attach a copy for visitors.
- Expand the offline icon catalogue to 283 choices and match common aliases across professional roles.
- Test generated PDFs, offline star lookups, hidden sections and template compatibility.

## [v1.0.7](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.7)

- Create and restore [dated local backups](docs/USER-MANUAL.md#back-up-and-restore-a-draft) from the editor, including copies saved before older imports.
- Verify local media before restoring, keep a return copy of the current draft, and disconnect GitHub before replacing the draft.
- Reconnect a local draft to a compatible GitHub site without importing over it. Publishing still requires a separate file review and confirmation.
- Save locally with **Ctrl+S** or **Cmd+S**.

## [v1.0.6](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.6)

- Start signed out. The editor no longer lists locally saved accounts, restores old username selections or shows a previous destination before sign-in.
- Sign in through GitHub, switch accounts or end the Studio session. Signing out cancels pending reviews and clears account information from the interface.
- Restrict account access to the signed-in editor session. Add inactivity expiry and privacy checks for local requests.
- Use sample identities for illustrations and an offline guide in the ZIP. [Read about sign-out on shared devices](docs/USER-MANUAL.md#privacy-on-shared-computers).

## [v1.0.5](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.5)

- Sign in through GitHub in your browser or switch saved accounts from the editor. See the selected account on the draft and publish review.
- Check repository write access before connecting or importing, and again before reviewing and pushing. Switching clears old reviews without replacing your work.
- [Match your browser, editor and terminal accounts](docs/USER-MANUAL.md#sign-in-and-switch-accounts). On an existing connection, choose **Verify & keep draft** after selecting the correct account.
- The Windows build prepares portable Git automatically. The ZIP requires Git and Git Credential Manager for publishing. Export and local editing remain available without signing in.

## [v1.0.4](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.4)

![Windows editor and live preview](docs/cover.png)

- [Get the Windows app](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.0.4/Portfolio-Studio-v1.0.4-Windows-x64.exe) or [download the browser ZIP](https://github.com/skiler-99/Portfolio-Studio/releases/download/v1.0.4/Portfolio-Studio-v1.0.4.zip). Both include the same project updates.
- Refresh the walkthrough and add [SmartScreen and file verification instructions](docs/USER-MANUAL.md#windows-protected-your-pc).

- Show separate Windows EXE and ZIP buttons with sizes and release notes. Both links follow the same stable GitHub release.
- Keep a saved fallback for visitors when the first lookup fails. Open **Projects** and choose **Check now** to refresh the saved metadata.
- Share a project directly using its title in the address. Review [the new download guide](docs/DOWNLOADS.md) before upgrading an existing template.

## [v1.0.3](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.3)

- Open Portfolio Studio in a Windows x64 desktop window. The EXE includes Node.js and stops its private server on exit.
- Save drafts per Windows account and confirm unsaved changes before closing. GitHub connections prepare a verified portable Git download on first use.
- Keep using the original ZIP editor on Windows, macOS and Linux. Both editions can open a compatible website export.
- See the [illustrated setup and migration guide](docs/USER-MANUAL.md#start-the-editor).

## [v1.0.2](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.2)

### Project releases

- Enable **Track latest GitHub release** for any project with a public GitHub repository. **Check now** refreshes the editor’s result. Visitors see the version and download in project details.
- Each repository has its own cached result. Downloads use an uploaded release ZIP when one can be identified, or a labeled source ZIP for the release tag.
- Existing profiles keep ordinary links until tracking is enabled. Older hosted sites can review a one-time template update before publishing. The previous content-only publishing preference remains in place.

### Upgrade

Export your previous draft and keep a backup before installing. See the [upgrade instructions](docs/USER-MANUAL.md#upgrade-an-existing-installation) and [tracking guide](docs/USER-MANUAL.md#track-github-releases).

## [v1.0.1](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.1)

- Separated the editor, site, server, sample data, shared files and tests.
- Kept static export paths compatible and added an illustrated user manual.

## [v1.0.0](https://github.com/skiler-99/Portfolio-Studio/releases/tag/v1.0.0)

- Released the local editor with live previews, media uploads, certificate import, static export and GitHub Pages publishing.
