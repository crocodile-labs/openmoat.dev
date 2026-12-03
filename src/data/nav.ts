// The site's main links: one list for the site header (src/components/site/Header.astro)
// and the docs header (src/components/docs/Header.astro), so the two never differ.
export const nav = [
  { href: '/#how', label: 'How it works', match: '' },
  { href: '/#features', label: 'Features', match: '' },
  { href: '/#proof', label: 'Proof', match: '' },
  { href: '/where-to-use-it/', label: 'Where to use it', match: '/where-to-use-it' },
  { href: '/docs/', label: 'Docs', match: '/docs' },
  { href: '/blog/', label: 'Blog', match: '/blog' },
];
export const github = 'https://github.com/crocodile-labs/openmoat';
// The link a page's path marks as current, if any.
export const current = (path: string, match: string) => match !== '' && path.startsWith(match);
