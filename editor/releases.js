window.portfolioReleaseClient=portfolioReleases;
function setupProjectRelease(row, item) {
  row.releaseSnapshot=item.releaseSnapshot || '';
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
  const stars=create('small','Public GitHub repository links show star counts automatically, even with release tracking off.');
  stars.style.gridColumn='1 / -1';
  box.append(stars);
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
      hint.textContent = 'Show a version badge, ZIP and available Windows EXE from the latest stable release.';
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
      const files=[];
      if(release){
        if(release.windows)files.push([release.x64?'Windows EXE (x64)':'Windows EXE',portfolioReleases.formatSize(release.exeBytes)].filter(Boolean).join(' '));
        files.push(release.source?'Source ZIP':'ZIP '+portfolioReleases.formatSize(release.zipBytes));
      }
      const summary=release?[release.tag,...files].join(' · '):'';
      let message='Open this project in the preview to test the downloads.';
      if(!error && release){
        const next=portfolioReleases.snapshot(slug);
        if(next && next!==row.releaseSnapshot){
          row.releaseSnapshot=next;
          if(force)changed();
          message='Save changes to keep these links as a fallback.';
        }
      }
      hint.textContent=error?error+(summary?' Last known version: '+summary:''):summary+' · '+message;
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
