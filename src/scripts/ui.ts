// The site pages' controls: tab groups, copy buttons, the header's shadow once the page
// scrolls, docs links that leave the client-side router, and old home-page anchors.

// Tabs: every [role=tablist]. Click, or arrow keys, Home and End. Each change fires
// `om:tab` on the list, so the sliding indicator (motion.ts) can follow.
export function tabs(): void {
  for (const list of document.querySelectorAll<HTMLElement>('[role="tablist"]')) {
    if (list.dataset.tabsReady) continue;
    list.dataset.tabsReady = '';
    const all = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
    const select = (i: number, focus: boolean) => {
      all.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
        if (panel) panel.hidden = !on;
      });
      if (focus) all[i].focus();
      list.dispatchEvent(new CustomEvent('om:tab'));
    };
    all.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false));
      t.addEventListener('keydown', (e) => {
        const vertical = list.getAttribute('aria-orientation') === 'vertical';
        const keys: Record<string, number> = { Home: 0, End: all.length - 1 };
        keys[vertical ? 'ArrowDown' : 'ArrowRight'] = i + 1;
        keys[vertical ? 'ArrowUp' : 'ArrowLeft'] = i - 1;
        if (!(e.key in keys)) return;
        e.preventDefault();
        select((keys[e.key] + all.length) % all.length, true);
      });
    });
    // The tab a link names (#linux), by its id, its data-hash or its panel's id; else,
    // where the list asks for it (data-guess-os), the visitor's own system.
    const hash = location.hash.slice(1);
    const byHash = hash ? all.findIndex((t) => t.id === hash || t.dataset.hash === hash || t.getAttribute('aria-controls') === hash) : -1;
    if (byHash >= 0) select(byHash, false);
    else if (list.hasAttribute('data-guess-os')) {
      const ua = navigator.userAgent;
      const os = /Windows/.test(ua) ? 'windows' : /Mac/.test(ua) ? 'macos' : /Linux|X11/.test(ua) ? 'linux' : '';
      const byOs = all.findIndex((t) => t.dataset.os === os);
      if (byOs >= 0) select(byOs, false);
    }
  }
}

// Copy buttons: data-copy holds the text; the label says "Copied" with a check for a moment.
export function copy(): void {
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    if (b.dataset.copyReady) continue;
    b.dataset.copyReady = '';
    const label = b.querySelector('.copy-text');
    let timer = 0;
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy ?? '');
        b.dataset.done = '';
        if (label) label.textContent = 'Copied';
        window.clearTimeout(timer);
        timer = window.setTimeout(() => { delete b.dataset.done; if (label) label.textContent = 'Copy'; }, 1800);
      } catch {
        if (label) label.textContent = 'Select and copy';
      }
    });
  }
}

// The header gains its blur and shadow once the page has scrolled.
export function header(): () => void {
  const bar = document.querySelector<HTMLElement>('[data-header]');
  if (!bar) return () => {};
  let ticking = false;
  const set = () => { ticking = false; bar.classList.toggle('scrolled', window.scrollY > 4); };
  const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(set); } };
  set();
  window.addEventListener('scroll', on, { passive: true });
  return () => window.removeEventListener('scroll', on);
}

// Links into the docs load normally: the docs are not part of the client-side router.
export function docsLinks(): void {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="/docs"]')) a.dataset.astroReload = '';
}

// Old links to sections of earlier home pages: send them on.
export function oldAnchors(): void {
  if (location.pathname !== '/') return;
  const moved: Record<string, string> = {
    stops: '#how', what: '#how', why: '#how', demo: '#see', break: '#see', architecture: '/docs/how-it-decides/',
    sandbox: '/docs/sandboxes/', supported: '/docs/supported-features/', audit: '#features', privacy: '#install',
    'where-it-fits': '/where-to-use-it/', 'your-way': '/where-to-use-it/', evidence: '#proof',
  };
  const hash = location.hash.slice(1);
  if (hash && moved[hash] && !document.getElementById(hash)) location.replace(moved[hash]);
}
