// The home page's live console (src/components/mock/Activity.astro): one row every few
// seconds. It is prepended above the window, the list slides down by one row, and the row
// that left the bottom is dropped; the matching counter ticks. Transform and opacity only.
// It pauses when the tab is hidden or the panel is off screen, and does nothing with
// reduced motion (the server-rendered panel is complete).
import { reduced } from './lifecycle';

type Row = { agent: string; call: string; v: string; rule: string };

export function hero(): (() => void) | void {
  const panel = document.querySelector<HTMLElement>('[data-activity]');
  const list = panel?.querySelector<HTMLElement>('[data-list]');
  if (!panel || !list || reduced()) return;
  const data = JSON.parse(panel.querySelector('[data-queue]')?.textContent ?? '{}') as { queue?: Row[]; start?: string };
  if (!data.queue?.length || !data.start) return;
  const queue = data.queue;
  const rowsShown = list.children.length;
  const calls = panel.querySelector<HTMLElement>('[data-calls]');

  // Astro scopes the component's styles to the elements it rendered (an `astro-…` class or
  // a `data-astro-cid-…` attribute). Rows built here get the same marks as a rendered row.
  const model = list.firstElementChild;
  const scopeClasses = model ? [...model.classList].filter((c) => c.startsWith('astro-')) : [];
  const scopeAttrs = model ? [...model.attributes].filter((a) => a.name.startsWith('data-astro-cid')) : [];
  const scoped = (el: Element) => {
    el.classList.add(...scopeClasses);
    for (const a of scopeAttrs) el.setAttribute(a.name, a.value);
  };

  let [h, m, s] = data.start.split(':').map(Number);
  const clock = () => {
    s += 7 + Math.floor(Math.random() * 9);
    m += Math.floor(s / 60); s %= 60; h += Math.floor(m / 60); m %= 60; h %= 24;
    const p = (n: number) => String(n).padStart(2, '0');
    return `${p(h)}:${p(m)}:${p(s)}`;
  };
  const el = (tag: string, cls: string, text?: string) => {
    const e = document.createElement(tag);
    e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const cell = (cls: string, text?: string) => { const c = el('span', cls, text); c.setAttribute('role', 'cell'); return c; };
  const build = (r: Row) => {
    const row = el('div', 'row enter');
    row.setAttribute('role', 'row');
    const call = cell('call');
    call.append(el('code', '', r.call));
    const vd = cell('vd');
    const pill = el('span', `pill ${r.v}`);
    const dot = el('span', 'dot');
    dot.setAttribute('aria-hidden', 'true');
    pill.append(dot, r.v);
    vd.append(pill, el('span', 'rule', r.rule));
    row.append(cell('time', clock()), cell('agent', r.agent), call, vd);
    for (const e of [row, ...row.querySelectorAll('*')]) scoped(e);
    return row;
  };
  const tick = (v: string) => {
    const b = panel.querySelector<HTMLElement>(`[data-count="${v}"]`);
    if (!b) return;
    b.textContent = String(Number(b.textContent) + 1);
    b.classList.remove('bump');
    void b.offsetWidth;
    b.classList.add('bump');
  };

  let next = 0, timer = 0, trim = 0, onScreen = false;
  const step = () => {
    const r = queue[next % queue.length];
    next += 1;
    const height = (list.firstElementChild as HTMLElement | null)?.offsetHeight ?? 52;
    list.style.transition = 'none';
    list.style.transform = `translateY(-${height}px)`;
    list.prepend(build(r));
    void list.offsetWidth;
    list.style.transition = '';
    list.style.transform = '';
    trim = window.setTimeout(() => { while (list.children.length > rowsShown) list.lastElementChild?.remove(); }, 700);
    tick(r.v);
    if (calls) calls.textContent = String(Number(calls.textContent) + 1);
  };
  const run = () => {
    window.clearInterval(timer);
    if (onScreen && !document.hidden) timer = window.setInterval(step, 2800);
  };
  const seen = new IntersectionObserver((e) => { onScreen = e.some((x) => x.isIntersecting); run(); }, { threshold: 0.2 });
  seen.observe(panel);
  document.addEventListener('visibilitychange', run);
  return () => {
    window.clearInterval(timer);
    window.clearTimeout(trim);
    seen.disconnect();
    document.removeEventListener('visibilitychange', run);
  };
}
