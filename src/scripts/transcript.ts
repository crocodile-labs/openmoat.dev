// The terminal stories (src/components/Transcript.astro): each plays once, line by line,
// when it scrolls into view. With reduced motion, or without JavaScript, every line shows.
// Used on the site pages (through src/scripts/site.ts) and in the docs (through the
// component's own script); a figure already set up is left alone.
import { reduced } from './lifecycle';

export function transcripts(): (() => void) | void {
  if (reduced() || !('IntersectionObserver' in window)) return;
  const figs = Array.from(document.querySelectorAll<HTMLElement>('[data-tx]:not([data-tx-ready])'));
  if (!figs.length) return;
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('play');
      seen.unobserve(e.target);
    }
  }, { threshold: 0.35 });
  for (const fig of figs) {
    fig.dataset.txReady = '';
    // Hidden until it plays; the animation then shows each line in turn (an animation's
    // values win over these inline ones).
    fig.querySelectorAll<HTMLElement>('.tx-l').forEach((l) => (l.style.opacity = '0'));
    seen.observe(fig);
  }
  return () => seen.disconnect();
}
