// Every script of the site pages (not the docs), in one module loaded by
// src/layouts/Page.astro and run on each page view, after a client-side navigation too
// (src/scripts/lifecycle.ts). Each part looks for its own elements and does nothing on a
// page without them. A guard keeps it to one set of listeners, however often the router
// evaluates this module.
import { onPage } from './lifecycle';
import { tabs, copy, header, docsLinks, oldAnchors } from './ui';
import { motion } from './motion';
import { hero } from './hero';
import { stepper } from './stepper';
import { blogFilter } from './blog';
import { transcripts } from './transcript';

declare global { interface Window { __omSite?: boolean } }

if (!window.__omSite) {
  window.__omSite = true;
  onPage(() => {
    oldAnchors();
    docsLinks();
    tabs();
    copy();
    blogFilter();
    const stops = [header(), motion(), hero(), stepper(), transcripts()];
    return () => stops.forEach((stop) => stop?.());
  });
}
