// openmoat.dev: the home page (src/pages/index.astro) and the docs (Starlight, /docs/).
// Static output for GitHub Pages; no analytics, no external fonts or scripts.
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { satteri } from '@astrojs/markdown-satteri';
import omTables from './src/plugins/om-tables.mjs';
import { agents as logos } from './src/data/logos.ts';

// Code blocks: the site's dark terminal windows, in the light and the dark theme. These
// are --term, --term-2 and --term-fg of src/styles/tokens.css; keep the two in step.
const term = { bg: '#0f1419', bar: '#0a0e12', line: '#232a31', fg: '#e5e9ee', dim: '#9aa4af' };
const expressiveCode = {
  themes: ['github-dark-default'],
  useStarlightUiThemeColors: false,
  defaultProps: {
    frame: 'terminal',
    // files keep an editor frame; command lines and output get the terminal's dots
    overridesByLang: { 'yaml,yml,json,jsonc,toml,js,ts,rust,markdown,md,diff,html,css': { frame: 'code' } },
  },
  styleOverrides: {
    borderRadius: '16px',
    borderColor: term.line,
    codeBackground: term.bg,
    codeFontFamily: "'Geist Mono', ui-monospace, monospace",
    codeFontSize: '0.84rem',
    codeLineHeight: '1.65',
    uiFontFamily: "'Geist Sans', system-ui, sans-serif",
    frames: {
      shadowColor: 'rgba(16, 24, 40, 0.14)',
      terminalBackground: term.bg,
      terminalTitlebarBackground: term.bar,
      terminalTitlebarBorderBottomColor: term.line,
      terminalTitlebarForeground: term.dim,
      terminalTitlebarDotsForeground: '#5b6570',
      terminalTitlebarDotsOpacity: '1',
      editorBackground: term.bg,
      editorTabBarBackground: term.bar,
      editorTabBarBorderBottomColor: term.line,
      editorActiveTabBackground: term.bg,
      editorActiveTabForeground: term.fg,
      editorActiveTabIndicatorTopColor: '#5fd39a',
      editorActiveTabBorderColor: term.line,
      inlineButtonForeground: term.fg,
      inlineButtonBorder: term.dim,
    },
  },
};

// An entry is a slug, or a sub-group made with sub(): its overview page first, then its parts.
// A [label, slug] pair gives the entry a menu label of its own; a slug that starts with /
// is a page outside the docs (Get started, Where to use it).
const slug = (s) => (s === 'index' ? 'docs' : `docs/${s}`);
const item = (entry) => {
  if (typeof entry === 'string') return slug(entry);
  if (Array.isArray(entry)) {
    const [label, to] = entry;
    return to.startsWith('/') ? { label, link: to } : { label, slug: slug(to) };
  }
  return entry;
};
const group = (label, entries) => ({ label, items: entries.map(item) });
const section = (label, entries) => ({ label, collapsed: true, items: entries.map(item) });
const sub = (label, overview, parts) => ({
  label,
  collapsed: true,
  items: [{ label: 'Overview', slug: `docs/${overview}` }, ...parts.map((p) => `docs/${overview}/${p}`)],
});

export default defineConfig({
  site: 'https://openmoat.dev',
  trailingSlash: 'ignore',
  markdown: { processor: satteri({ hastPlugins: [omTables({ logos })] }) },
  // Pages that were removed: old links land on the docs instead of a 404.
  redirects: {
    '/openmoat-bar': '/docs/',
    '/docs/openmoat-bar': '/docs/',
  },
  integrations: [
    starlight({
      title: 'OpenMoat',
      // the site's own 404 page (src/pages/404.astro) serves every missing page
      disable404Route: true,
      expressiveCode,
      description: 'The security layer between your AI coding agents and your machine: checks every tool call before it runs, keeps secrets and network out of reach, confines the code that does run, and records every decision.',
      // Moat's round mark, as in the site header (src/components/MoatMark.astro).
      logo: { src: './public/assets/mark.svg', alt: 'OpenMoat' },
      favicon: '/assets/mark.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/crocodile-labs/openmoat' },
        { icon: 'reddit', label: 'r/openmoat', href: 'https://www.reddit.com/r/openmoat/' },
      ],
      editLink: { baseUrl: 'https://github.com/crocodile-labs/openmoat.dev/edit/main/' },
      lastUpdated: true,
      // The site's header, theme script and theme button (src/components/), so the docs
      // share the home page's brand, links and one theme key.
      components: {
        Header: './src/components/docs/Header.astro',
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      // tokens.css first: docs.css maps Starlight's variables onto it.
      customCss: [
        '@fontsource/geist-sans/400.css',
        '@fontsource/geist-sans/500.css',
        '@fontsource/geist-sans/600.css',
        '@fontsource/geist-sans/700.css',
        '@fontsource/geist-mono/400.css',
        '@fontsource/geist-mono/600.css',
        './src/styles/tokens.css',
        './src/styles/docs.css',
        './src/styles/sidebar.css',
      ],
      // The docs menu: three quick links, then one folded section per topic, each with
      // an icon (src/styles/sidebar.css gives the icons by this order: keep the two in
      // step). The section holding the open page unfolds by itself. Every page keeps
      // its URL; a [label, slug] pair renames an entry in the menu only.
      sidebar: [
        { label: 'Website', link: '/' },
        { label: 'Get started', link: '/get-started/' },
        { label: 'Demos', slug: 'docs/demos' },
        section('Getting started', [['Documentation home', 'index'], 'quickstart', 'your-projects', ['All features, by group', 'features'],
          sub('Upgrade', 'upgrade', ['ask-to-review'])]),
        section('How it decides', [['Policy engine', 'how-it-decides'], sub('Shell commands', 'shell-commands', ['obfuscation-and-powershell']),
          ['Check a command', 'check-a-command'], ['Why it was blocked', 'blocked'], ['Allow it', 'allow-reference'], ['Change the rules', 'change-the-rules'],
          ['Approve from your phone', 'remote-approvals'], sub('Self-protection', 'self-protection', ['loosening-gate'])]),
        section('Sandboxes', [sub('OS sandboxes and run', 'sandboxes', ['openmoat-run', 'linux-tiers', 'boundary-record', 'project-files', 'scrubbed-environment', 'sandboxed-start', 'confine', 'protection-score', 'windows', 'macos-vm']),
          ['Snapshots and restore', 'snapshots']]),
        section('Secrets and network', [sub('Egress proxy', 'egress-proxy', ['sessions']), ['Network allowlist', 'allow-a-site'],
          sub('Token broker', 'keep-tokens-safe', ['token-egress', 'encoded-secrets', 'another-service', 'where-it-works', 'https-injection', 'short-lived-tokens', 'minted-credentials']),
          sub('Secrets and .env files', 'env-files', ['agent-credentials', 'protected-contents', 'card-numbers', 'decoy-keys'])]),
        section('Session rules', [sub('Session taint', 'session-taint', ['data-labels']), 'injected-input', ['Private data and a way out', 'lethal-trifecta'],
          sub('Code the agent wrote', 'session-written-code', ['opaque-code']), 'runs-later', ['Look-alike packages', 'packages']]),
        section('MCP', [sub('MCP servers', 'mcp-servers', ['tool-pinning', 'gateway', 'remote-servers', 'cross-server', 'browser-pages', 'protocol-2026-07-28'])]),
        section('See what happened', [['Audit log', 'see-what-happened'], ['Watch and why', 'see-what-happened/watch-and-why'], ['Local console', 'see-what-happened/web-console'],
          ['Provenance', 'see-what-happened/provenance'], ['Time per check', 'see-what-happened/guard-time'], ['Signed checkpoints', 'see-what-happened/signed-checkpoints'],
          ['Live delivery to a SIEM', 'see-what-happened/siem-delivery'], 'compliance-evidence']),
        section('Teams and CI', [sub('Team rules and packs', 'team-rules', ['repository-policy', 'policy-packs', 'team-mode', 'required-protection']),
          'other-hooks', ['Is my agent still protected?', 'hook-liveness'], ['A slow check is denied', 'hook-deadline'],
          sub('Merge check', 'check-a-pull-request', ['lockfiles']), 'auto-approve-and-ci']),
        section('Use cases', [{ label: 'Overview', slug: 'docs/solutions' }, ['Where to use it: all at once', '/where-to-use-it/'],
          ...['on-a-laptop', 'unattended-agents', 'mcp-servers', 'team-policy', 'ci-and-pull-requests', 'audit-evidence', 'agent-products']
            .map((p) => `solutions/${p}`)]),
        section('Agents', [sub('Supported agents', 'agents', ['protection', 'plugin-loading', 'openclaw', 'opencode', 'cline', 'goose']),
          'supported-features', 'editors']),
        section('Reference', [sub('Commands', 'commands', ['setup', 'allow', 'policy', 'sandboxes', 'mcp-and-secrets', 'audit-and-diagnostics']),
          sub('The policy file', 'policy-file', ['verdicts', 'patterns', 'other-keys', 'repositories', 'argument-conditions', 'never-widen']),
          'glossary', 'limits', 'sdk', ['MoatBench and bench', 'benchmarks'], 'break-openmoat']),
        section('Troubleshooting', [sub('Troubleshooting', 'troubleshooting', ['agent-messages', 'openmoat-messages', 'hooks-and-lock', 'policies-and-network']),
          'work-across-repos', 'the-project', 'github', 'local-services', 'cloud-clis', ['Turn it off for a project', 'turn-off']]),
        {
          label: 'Releases',
          collapsed: true,
          items: ['docs/releases', ...['v0-33-0', 'v0-32-0', 'v0-31-0', 'v0-30-0','v0-29-0', 'v0-28-0', 'v0-27-0', 'v0-26-0', 'v0-25-0', 'v0-24-0', 'v0-23-1', 'v0-23-0', 'v0-22-1', 'v0-22-0', 'v0-21-0', 'v0-20-0', 'v0-19-0', 'v0-18-0', 'v0-17-0', 'v0-16-0', 'v0-15-0', 'v0-14-0', 'v0-13-0', 'v0-12-1', 'v0-12-0', 'v0-11-0', 'v0-10-1','v0-10-0', 'v0-9-0', 'v0-8-0', 'v0-7-0', 'v0-6-0', 'v0-5', 'v0-1-to-0-4']
            .map((v) => `docs/releases/${v}`)],
        },
      ],
    }),
  ],
});
