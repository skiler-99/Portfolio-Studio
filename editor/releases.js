window.portfolioReleaseClient=portfolioReleases;
function setupProjectRelease(row, item) {
  const link = row.elements.namedItem('link');
  link.parentElement.classList.add('full');
  const box = create('div');
  box.className = 'project-release full';
  const label = create('label');
  label.className = 'check';
  const enabled = create('input');
  enabled.type = 'checkbox';
  enabled.name = 'autoRelease';
  enabled.checked = item.autoRelease === true;
  label.append(enabled,'Track latest GitHub release');
  const hint = create('small');
  hint.setAttribute('role','status');
  const button = create('button','Check now');
  button.type = 'button';
  box.append(label,button,hint);
  row.append(box);
  let timer, revision = 0;
  const guide = 'Enter a public repository URL above, such as https://github.com/owner/project.';
  function update(force=false) {
    clearTimeout(timer);
    const id = ++revision;
    const slug = portfolioReleases.repository(link.value);
    link.required = enabled.checked;
    link.setCustomValidity(enabled.checked && !slug ? guide : '');
    box.dataset.active = String(enabled.checked);
    button.hidden = !enabled.checked || !slug;
    button.disabled = false;
    if (!enabled.checked) {
      hint.textContent = 'Show a version badge and ZIP download for a public GitHub repository.';
      return;
    }
    if (!slug) { hint.textContent = guide; return; }
    hint.textContent = 'Checking ' + slug + '…';
    button.disabled = true;
    timer = setTimeout(async () => {
      if (!row.isConnected || revision !== id) return;
      const {release,error} = await portfolioReleases.refresh(slug,force);
      if (revision !== id) return;
      button.disabled = false;
      const summary = release ? release.tag + ' · ' + (release.source ? 'Source ZIP' : 'Release ZIP') : '';
      hint.textContent = error ? error + (summary ? ' Last known version: '+summary : '') : summary+' · Open this project in the preview to test it.';
      // A manual refresh should also update an already open preview.
      const frame = document.getElementById('portfolio-preview');
      frame?.contentWindow?.syncProjectRelease?.();
    },force ? 0 : 550);
  }
  enabled.addEventListener('input',()=>update());
  link.addEventListener('input',()=>update());
  button.onclick = () => update(true);
  row.refreshRelease = update;
  update();
}
