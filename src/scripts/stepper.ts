// Get started's stepper: the step in view is marked current, the ones before it done, and
// the progress line fills to it (a transform on the line, `--p` from 0 to 1). Without
// IntersectionObserver or JavaScript the stepper stays a list of links.
export function stepper(): (() => void) | void {
  const nav = document.querySelector<HTMLElement>('[data-stepper]');
  if (!nav || !('IntersectionObserver' in window)) return;
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[data-step]'));
  if (!links.length) return;
  const mark = (id: string) => {
    const n = Math.max(0, links.findIndex((a) => a.dataset.step === id));
    links.forEach((a, i) => {
      if (i === n) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
      a.classList.toggle('done', i < n);
    });
    nav.style.setProperty('--p', String(links.length > 1 ? n / (links.length - 1) : 1));
    nav.style.setProperty('--q', String((n + 1) / links.length));
  };
  const seen = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible[0]) mark(visible[0].target.id);
  }, { rootMargin: '-35% 0px -55% 0px' });
  links.forEach((a) => { const s = document.getElementById(a.dataset.step ?? ''); if (s) seen.observe(s); });
  mark(links[0].dataset.step ?? '');
  return () => seen.disconnect();
}
