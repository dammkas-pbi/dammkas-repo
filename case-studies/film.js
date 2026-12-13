(() => {
  const section = document.querySelector('.film');
  if (!section) return;
  const panels = Array.from(section.querySelectorAll('[data-film]'));
  const options = section.querySelectorAll('.film-options a');
  function initPlayer(panel) {
    const movie = panel.querySelector('video');
    const subtitles = panel.querySelector('.captions');
    const tracks = Array.from(movie.textTracks).filter(track => track.kind === 'subtitles');
    if (tracks.length) {
      // Keep native tracks for fullscreen, with a larger caption below narrow inline players.
      const inlineCaption = panel.querySelector('.film-caption');
      function paintCaption() {
        const active = tracks.find(track => track.mode === 'showing');
        const inline = active && !document.fullscreenElement && !movie.webkitDisplayingFullscreen
          && document.pictureInPictureElement !== movie;
        movie.classList.toggle('inline-caption', Boolean(inline));
        inlineCaption.lang = active?.language || 'en';
        inlineCaption.textContent = Array.from(active?.activeCues || [], cue => cue.text).join(' ');
      }
      tracks.forEach(track => track.addEventListener('cuechange', paintCaption));
      document.addEventListener('fullscreenchange', paintCaption);
      for (const event of ['webkitbeginfullscreen','webkitendfullscreen','enterpictureinpicture','leavepictureinpicture']) {
        movie.addEventListener(event, paintCaption);
      }
      function syncSubtitles() {
        const active = tracks.find(track => track.mode === 'showing');
        paintCaption();
        for (const button of subtitles.querySelectorAll('button')) {
          button.setAttribute('aria-pressed', String(button.dataset.lang === (active?.language || '')));
        }
      }
      subtitles.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        for (const track of tracks) {
          track.mode = track.language === button.dataset.lang ? 'showing' : 'disabled';
        }
        syncSubtitles();
      });
      movie.textTracks.addEventListener('change', syncSubtitles);
      syncSubtitles();
      subtitles.hidden = false;
    }

    panel.querySelector('.film-note a').addEventListener('click', () => movie.pause());
  }
  panels.forEach(initPlayer);
  if (!options.length) return;
  function showFilm() {
    const id = location.hash.slice(1);
    const selected = panels.find(p => p.dataset.film === id);
    if (!selected && id !== 'film' && panels.some(p => p.hidden)) return;
    const next = selected || panels[0];
    const prev = panels.find(p => !p.hidden);
    const lang = prev?.querySelector('[data-lang][aria-pressed=true]')?.dataset.lang;
    for (const panel of panels) {
      panel.hidden = panel !== next;
      if (panel.hidden) panel.querySelector('video').pause();
    }
    for (const option of options) {
      option.setAttribute('aria-current', String(option.hash === '#' + next.dataset.film));
    }
    if (prev !== next && lang !== undefined) {
      next.querySelector('[data-lang="' + lang + '"]')?.click();
    }
  }
  window.addEventListener('hashchange', showFilm);
  showFilm();
})();

// Keep the embedded version visible while the full-resolution image loads.
(() => {
  const pl = document.documentElement.lang === 'pl';
  const dialog = document.createElement('dialog');
  dialog.className = 'report-zoom';
  dialog.innerHTML = '<header><button type="button"></button><button type="button" autofocus></button></header><div tabindex="0"></div>';
  const [toggle, close] = dialog.querySelectorAll('button');
  const view = dialog.querySelector('div');
  const img = new Image();
  const label = pl ? 'Powiększ' : 'Zoom in';
  close.textContent = pl ? 'Zamknij' : 'Close';
  function zoom(active) {
    view.classList.toggle('magnified', active);
    toggle.textContent = active ? (pl ? 'Dopasuj' : 'Fit to window') : label;
    if (!active) view.scrollTo(0,0);
  }
  toggle.onclick = img.onclick = () => zoom(!view.classList.contains('magnified'));
  close.onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  let full;
  dialog.onclose = () => { full = null; img.remove(); img.removeAttribute('src'); };
  document.body.append(dialog);
  for (const link of document.querySelectorAll('figure a[href]')) {
    const preview = link.closest('figure').querySelector('img');
    if (!preview || !/\.(png|jpe?g)$/i.test(link.pathname)) continue;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      view.append(img);
      img.src = preview.src;
      img.alt = preview.alt;
      dialog.setAttribute('aria-label', preview.alt);
      zoom(false);
      dialog.showModal();
      const request = full = new Image();
      request.onload = () => { if (request === full && dialog.open) img.src = request.src; };
      request.src = link.href;
    });
  }
})();
