// The site's motion, small and progressive. Nothing here hides content: the hidden start
// states in CSS apply only under `html.motion`, which the layout's head script sets when
// JavaScript runs and the visitor has not asked for reduced motion. Transform and opacity
// only; observers fire once and then stop watching.
//   [data-reveal]  fades up 16px as it enters the viewport; a batch entering together is
//                  staggered 70 ms apart
//   [data-play]    gets `.play` when it is well in view, which starts its own CSS (a
//                  panel's rows, pills, bars)
//   [data-countup] counts from 0 to the number it holds, once, when in view; its text is
//                  hidden from screen readers, which read a copy of the final number
//   [data-reveal-in] the code blocks and tables inside it reveal like [data-reveal]
//   .seg tab lists get an indicator that slides to the selected tab
import { reduced } from './lifecycle';

const STAGGER = 70;

declare global { interface Window { __omMotion?: boolean } }

export function motion(): (() => void) | void {
  if (reduced() || !('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('motion');
    return;
  }
  window.__omMotion = true;
  const observers: IntersectionObserver[] = [];

  // Written content (a blog post) cannot carry attributes: its code blocks and tables below
  // the fold reveal too. Ones already in view are left as they are, so nothing flickers.
  document.querySelectorAll<HTMLElement>('[data-reveal-in] :is(pre, table)').forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight) el.setAttribute('data-reveal', '');
  });

  // reveal
  const reveal = new IntersectionObserver((entries) => {
    const batch = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    batch.forEach((el, i) => {
      el.style.setProperty('--d', `${Math.min(i, 6) * STAGGER}ms`);
      el.classList.add('in');
      reveal.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll<HTMLElement>('[data-reveal]:not(.in)').forEach((el) => reveal.observe(el));
  observers.push(reveal);

  // play
  const play = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('play');
      play.unobserve(e.target);
      e.target.querySelectorAll<HTMLElement>('[data-countup]').forEach(countUp);
    }
  }, { threshold: 0.35 });
  document.querySelectorAll<HTMLElement>('[data-play]:not(.play)').forEach((el) => play.observe(el));
  observers.push(play);

  // Keyboard focus inside something not yet shown shows it at once.
  const onFocus = (e: FocusEvent) => {
    const t = e.target as HTMLElement | null;
    t?.closest<HTMLElement>('[data-reveal]:not(.in)')?.classList.add('in');
    const p = t?.closest<HTMLElement>('[data-play]:not(.play)');
    if (p) { p.classList.add('play'); p.querySelectorAll<HTMLElement>('[data-countup]').forEach(countUp); }
  };
  document.addEventListener('focusin', onFocus);

  const unSeg = segIndicators();
  return () => {
    observers.forEach((o) => o.disconnect());
    document.removeEventListener('focusin', onFocus);
    unSeg();
  };
}

// Count an element's number up from 0, keeping its format (thousands separators).
function countUp(el: HTMLElement): void {
  if (el.dataset.counted) return;
  el.dataset.counted = '';
  const text = el.textContent ?? '';
  const end = Number(text.replace(/[^0-9]/g, ''));
  if (!end) return;
  const comma = text.includes(',');
  const show = (n: number) => { el.textContent = comma ? n.toLocaleString('en-US') : String(n); };
  const start = performance.now();
  const dur = 900;
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    show(Math.round(end * (1 - Math.pow(1 - t, 3))));
    if (t < 1) requestAnimationFrame(frame);
  };
  show(0);
  requestAnimationFrame(frame);
}

// A pill that slides under the selected tab of each segmented tab list.
function segIndicators(): () => void {
  const resizers: (() => void)[] = [];
  for (const list of document.querySelectorAll<HTMLElement>('.seg[role="tablist"]')) {
    if (list.querySelector(':scope > .seg-ind')) continue;
    const ind = document.createElement('span');
    ind.className = 'seg-ind';
    ind.setAttribute('aria-hidden', 'true');
    list.prepend(ind);
    list.classList.add('has-ind');
    const place = () => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (!tab) return;
      ind.style.width = `${tab.offsetWidth}px`;
      ind.style.height = `${tab.offsetHeight}px`;
      ind.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
    };
    place();
    requestAnimationFrame(() => ind.classList.add('ready'));
    list.addEventListener('om:tab', place);
    window.addEventListener('resize', place, { passive: true });
    resizers.push(place);
  }
  return () => resizers.forEach((place) => window.removeEventListener('resize', place));
}
