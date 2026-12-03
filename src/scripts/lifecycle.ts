// Run a page's script on every page view. The site pages navigate with Astro's view
// transitions (ClientRouter in src/layouts/Page.astro): a module script runs once, while
// the page under it changes. So every site script lives in one module (src/scripts/site.ts),
// which runs `fn` when the first page is ready and again after each client-side swap
// (`astro:after-swap`, once the new page's DOM is in place). The docs (Starlight) load
// pages normally, so there it runs once. `fn` may return a cleanup, run before the next
// page replaces this one (to stop timers and observers).
type Cleanup = void | (() => void);

const cleanups: (() => void)[] = [];
let swapping = false;

export function onPage(fn: () => Cleanup): void {
  const run = () => {
    const done = fn();
    if (typeof done === 'function') cleanups.push(done);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
  else run();
  document.addEventListener('astro:after-swap', run);
  if (!swapping) {
    swapping = true;
    document.addEventListener('astro:before-swap', () => {
      while (cleanups.length) cleanups.pop()?.();
    });
  }
}

// Whether the visitor asked for less motion.
export const reduced = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
