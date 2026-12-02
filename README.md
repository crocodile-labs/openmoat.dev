# openmoat.dev

The website for [OpenMoat](https://github.com/crocodile-labs/openmoat), by Crocodile Labs:
the home page and the docs, built with [Astro](https://astro.build) and
[Starlight](https://starlight.astro.build), served by GitHub Pages from the
`deploy` workflow. No tracking, no cookies, no external fonts or scripts: the fonts
(Geist) are bundled, and search (Pagefind) runs in the browser.

| Path | What |
|---|---|
| `src/styles/tokens.css` | the one set of design tokens (colours, type, spacing, radius, shadows; light and dark) that every page and the docs use |
| `src/pages/index.astro`, `src/components/mock/` | the home page, visual-first: each feature shown as product UI built in HTML; its facts and numbers are `src/data/landing.ts` (each with its source), its terminal stories `src/data/transcripts.ts` |
| `src/pages/get-started.astro`, `src/pages/where-to-use-it.astro` | Get started (install by OS, `openmoat init`) and Where to use it (its situations and marks: `src/data/situations.ts`) |
| `src/content/blog/*.md` | blog posts (front matter: title, description, summary, date, author, tag, minutes, optional notice); listed at `/blog/`, each at `/blog/<file name>/`, feed at `/blog/rss.xml` |
| `src/layouts/Page.astro`, `src/components/site/`, `src/styles/site.css`, `src/data/nav.ts`, `src/components/ThemeSelect.astro` | the layout, header, footer, install box, shared parts and theme button of every page outside the docs (the header links and the theme button are shared with the docs) |
| `src/components/docs/Header.astro`, `src/components/ThemeProvider.astro` | the docs' header (Starlight override: the site's brand and links around Starlight's search) and theme script |
| `src/content/docs/docs/*.mdx` | the docs, served at `/docs/…`; the sidebar groups are in `astro.config.mjs` |
| `src/components/FeatureTop.astro` | the block at the top of every feature page: what it does, when you need it, try it (real output), change it, limits, related |
| `src/data/features.ts`, `src/components/SupportedFeatures.astro` | the Supported features page's tables, each cell with its source |
| `src/components/Impact.astro` | the "what this opens / stays protected / think about" box |
| `src/styles/docs.css`, `src/styles/sidebar.css` | the docs theme: Starlight's variables mapped onto the tokens, tables, code, asides, contents and the folded menu with its icons |
| `public/` | copied as is: the logo, `CNAME`, and a forward from the old post address (`/blog/introducing-openmoat.html`) |

```bash
npm ci
ASTRO_TELEMETRY_DISABLED=1 npm run build   # writes dist/
npx astro preview                          # http://localhost:4321/
python3 -I tools/check_links.py            # every internal link and anchor in dist/
```

Every claim on the site comes from the OpenMoat README and docs (`docs/USAGE.md`,
`docs/INSTALL.md`, `docs/SANDBOX.md`, `docs/THREAT_MODEL.md`, `docs/EVIDENCE.md`). When
they change, update the site to match, and check example verdicts against the
policy before publishing.
