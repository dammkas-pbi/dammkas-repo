// Locale navigation should restore the reading position, never a stale deep link.
(() => {
  const link = document.querySelector('.site-header a.lang');
  if (!link) return;
  const key = 'dk-language-v1';
  const blocks = () => [...document.querySelectorAll('main section, main article, main > header, footer.site-footer')];
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    const list = blocks();
    const anchor = list.filter(el => el.getClientRects().length && el.getBoundingClientRect().top <= 12).pop();
    try {
      sessionStorage.setItem(key, JSON.stringify({
        url: link.href, at: Date.now(), y: scrollY, i: list.indexOf(anchor),
        offset: anchor?.getBoundingClientRect().top,
        end: scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2,
        film: document.querySelector('[data-film]:not([hidden])')?.dataset.film,
        filter: document.querySelector('[data-filter][aria-pressed=true]')?.dataset.filter
      }));
    } catch { /* The other language still works without web storage. */ }
  });
  let state;
  try {
    state = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
  } catch { return; }
  if (!state || state.url !== location.href || Date.now() - state.at > 60000) return;
  if (state.filter) {
    const button = [...document.querySelectorAll('[data-filter]')].find(el => el.dataset.filter === state.filter);
    if (button?.getAttribute('aria-pressed') === 'false') button.click();
  }
  if (state.film) {
    const panels = [...document.querySelectorAll('[data-film]')];
    if (panels.some(panel => panel.dataset.film === state.film)) {
      panels.forEach(panel => panel.hidden = panel.dataset.film !== state.film);
      document.querySelectorAll('.film-options a').forEach(el =>
        el.setAttribute('aria-current', String(el.hash === '#' + state.film)));
    }
  }
  let moved = false;
  for (const type of ['wheel','touchstart','keydown','pointerdown']) {
    addEventListener(type, () => moved = true, {once:true, passive:true});
  }
  function restore() {
    if (moved) return;
    const anchor = blocks()[state.i];
    const y = state.end ? document.documentElement.scrollHeight :
      state.y > 0 && anchor?.getClientRects().length ?
      scrollY + anchor.getBoundingClientRect().top - state.offset : state.y;
    window.scrollTo({top: Math.max(0, y), behavior:'instant'});
  }
  restore();
  document.fonts?.ready.then(restore);
  addEventListener('pageshow', event => { if (!event.persisted) restore(); }, {once:true});
})();
