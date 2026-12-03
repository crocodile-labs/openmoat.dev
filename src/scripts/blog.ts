// The blog index's tag filter: show the posts that carry the chosen tag; "Latest" shows all.
export function blogFilter(): void {
  const chips = document.querySelectorAll<HTMLButtonElement>('[data-blog-filter] .chip');
  if (!chips.length) return;
  const items = document.querySelectorAll<HTMLElement>('.post-item');
  const empty = document.querySelector<HTMLElement>('[data-blog-empty]');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const tag = chip.dataset.tag ?? '';
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    let shown = 0;
    items.forEach((item) => {
      const show = !tag || (item.dataset.tags ?? '').split('|').includes(tag);
      item.hidden = !show;
      if (show) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  }));
}
