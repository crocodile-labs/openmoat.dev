// The home page's content, kept apart from its layout. Every OpenMoat fact here comes
// from the openmoat repository at the release the footer names, and each entry links the
// docs page that explains it. Sources, so the page can be checked and kept in step:
//   verdicts and their examples: README.md "What OpenMoat does" and "See it decide"
//   features and commands: README.md "Features", docs/FEATURES.md "Every feature"
//   limits: README.md "Limits" (the full list: docs/LIMITS.md, /docs/limits/)
//   "nothing leaves your machine unless you turn it on": README.md ("OpenMoat sends
//     nothing off your machine unless you set that up")
//   MoatBench and outside benchmarks: src/content/docs/docs/benchmarks.mdx (0.31.0 run),
//     docs/MOATBENCH.md and docs/BENCHMARKS.md in the openmoat repository
// Release checklist: the release line, the benchmark run, and `next` below.

export type Verdict = 'allow' | 'defer' | 'review' | 'deny';

// The install lines, as Get started and docs/INSTALL.md give them.
export const install = [
  { id: 'macos', label: 'macOS', cmd: 'brew install crocodile-labs/tap/openmoat', then: 'Homebrew. Then run' },
  { id: 'linux', label: 'Linux', cmd: "curl --proto '=https' --tlsv1.2 -LsSf https://raw.githubusercontent.com/crocodile-labs/openmoat/main/scripts/install.sh | sh", then: 'Checks the download’s SHA-256 (and its build attestation when gh is signed in), asks before it changes your PATH, then offers to run' },
  { id: 'windows', label: 'Windows', cmd: 'irm https://raw.githubusercontent.com/crocodile-labs/openmoat/main/scripts/install.ps1 | iex', then: 'In PowerShell. Checks the SHA-256 (and the build attestation when gh is signed in), asks before it changes your PATH, then offers to run' },
];

export const release = { href: '/docs/releases/v0-32-0/', version: '0.32.0', hero: 'Shows a hand-edited policy before it is accepted', text: 'shows a policy edited by hand as a diff before it is accepted, ends a Claude Code session’s proxy credential with the session, and checks the build attestation at install' };
// A recent change this page mentions, marked with the release that brought it.
export const next = { version: '0.32.0', install: 'Since 0.32.0, the one-line installers also check the release’s build attestation when the GitHub CLI is signed in, and install nothing if it fails.' };

export const verdicts: { v: Verdict; label: string; when: string; then: string; example: string; rule: string }[] = [
  { v: 'allow', label: 'allow', when: 'Normal development work', then: 'The call runs.', example: 'cargo test', rule: 'dev-shell' },
  { v: 'defer', label: 'defer', when: 'Anything the policy has no rule for', then: 'Your agent’s own prompt decides, as it would without OpenMoat.', example: 'git push origin main', rule: 'default' },
  { v: 'review', label: 'review', when: 'Effects that outlive the session, and likely tricks', then: 'The call waits for you.', example: 'git config core.hooksPath .h', rule: 'git-internals' },
  { v: 'deny', label: 'deny', when: 'What must never happen', then: 'The call never runs, and the agent is told why.', example: 'd=~/.ssh; cat $d/id_rsa', rule: 'secrets-paths' },
];

// "See it work": one real story per tab (src/data/transcripts.ts). `cast` is set where
// public/demos/<name>.cast holds the unedited recording.
export const demos = [
  { name: 'why', tab: 'Why', text: 'Every block names the rule, the reason and the next step.', href: '/docs/blocked/', cast: true },
  { name: 'injected-input', tab: 'Planted commands', text: 'A command a fetched page named waits for you.', href: '/docs/injected-input/', cast: true },
  { name: 'secret', tab: 'Tokens', text: 'The agent holds a placeholder; the proxy adds the token for one host.', href: '/docs/keep-tokens-safe/', cast: true },
  { name: 'run', tab: 'Sandbox', text: 'openmoat run: only the project, network only through the proxy.', href: '/docs/sandboxes/openmoat-run/', cast: false },
  { name: 'restore', tab: 'Undo', text: 'A snapshot first; openmoat restore puts the files back.', href: '/docs/snapshots/', cast: true },
  { name: 'check-diff', tab: 'Merge check', text: 'CI files, install scripts and hooks an agent changed are flagged.', href: '/docs/check-a-pull-request/', cast: true },
  { name: 'gate', tab: 'Lock', text: 'Loosening a rule asks for your authenticator code.', href: '/docs/self-protection/loosening-gate/', cast: true },
  { name: 'policy-check', tab: 'Check a command', text: 'The verdict for any command, without running it.', href: '/docs/check-a-command/', cast: true },
];

// "Everything it does": by group, like a library. `preview` marks a feature the README
// calls preview (it works, and may still change).
export type Feature = { title: string; text: string; cmd?: string; href: string; preview?: boolean };
export const groups: { id: string; title: string; text: string; items: Feature[] }[] = [
  {
    id: 'decide', title: 'Decide and explain', text: 'Each call checked before it runs, and every answer explained.',
    items: [
      { title: 'Check any command first', text: 'See the verdict for a command without running it.', cmd: 'openmoat policy check "<command>"', href: '/docs/check-a-command/' },
      { title: 'Ask why', text: 'The call, the rules that decided it, where they are in your policy, and how to change it.', cmd: 'openmoat why --last', href: '/docs/blocked/' },
      { title: 'Let one call through', text: 'Only you, in your own terminal; an agent cannot approve its own block.', cmd: 'openmoat allow --last', href: '/docs/allow-reference/' },
      { title: 'Approve from your phone', text: 'A held call, redacted, sent over Telegram. One approval is one call, used once, and it expires.', cmd: 'openmoat approvals connect telegram', href: '/docs/remote-approvals/' },
      { title: 'No one to ask', text: 'In auto-approve modes the hook can see, a call left to the agent is held instead. The default since 0.31.0.', href: '/docs/auto-approve-and-ci/' },
    ],
  },
  {
    id: 'tricks', title: 'Session rules', text: 'What an agent was shown changes what it may do next.',
    items: [
      { title: 'Planted commands', text: 'A host, path or command that came from a fetched page or tool result waits for you.', href: '/docs/injected-input/' },
      { title: 'Session taint', text: 'After a session read a secret, its calls to other hosts, MCP calls and searches need review.', href: '/docs/session-taint/' },
      { title: 'Private data and a way out', text: 'Once a session has read private data and untrusted content, every call that can send data out needs review.', href: '/docs/lethal-trifecta/' },
      { title: 'What runs later', text: 'Git hooks, CI workflows and login items outlive the session, so they wait for you.', href: '/docs/runs-later/' },
      { title: 'Look-alike packages', text: 'A name one letter from a popular package is held; lockfiles are checked before an install reads them.', cmd: 'pip install reqeusts', href: '/docs/packages/' },
      { title: 'Hidden commands', text: 'Variables expanded, base64 decoded and PowerShell read before the rules apply.', href: '/docs/shell-commands/obfuscation-and-powershell/' },
    ],
  },
  {
    id: 'secrets', title: 'Secrets and network', text: 'Keys stay yours; data goes only where you said.',
    items: [
      { title: 'Brokered tokens', text: 'The agent holds a placeholder; the proxy adds the real token for one host only.', cmd: 'openmoat secret add gh', href: '/docs/keep-tokens-safe/' },
      { title: 'Default-deny egress proxy', text: 'Network from the sandboxes reaches only the hosts your policy lists; also as a user service.', cmd: 'openmoat proxy install', href: '/docs/egress-proxy/' },
      { title: 'Secret files', text: 'Reading your keys, credential files and .env files is denied, however the command is spelled.', href: '/docs/env-files/' },
      { title: 'Decoy keys', text: 'Fake AWS, GitHub and npm keys at names no program loads; touching one is denied and flagged.', href: '/docs/env-files/decoy-keys/' },
    ],
  },
  {
    id: 'sandbox', title: 'Sandboxes and undo', text: 'The operating system bounds what an allowed call runs.',
    items: [
      { title: 'The agents’ own sandboxes', text: 'Written from the same policy for Claude Code, Codex and Cursor by openmoat init.', href: '/docs/sandboxes/' },
      { title: 'openmoat run', text: 'Any agent in one OS sandbox, network only through the proxy. macOS 13+ and Linux; Windows as a preview.', cmd: 'openmoat run -- <agent>', href: '/docs/sandboxes/openmoat-run/' },
      { title: 'A score for the boundary', text: 'The sandbox scored out of 100, and only an allowlist of your environment passed in.', cmd: 'openmoat run --print-boundary -- <agent>', href: '/docs/sandboxes/protection-score/' },
      { title: 'Snapshots and restore', text: 'openmoat run takes one before and after; put the project’s files back with one command.', cmd: 'openmoat restore', href: '/docs/snapshots/' },
      { title: 'A Linux VM on macOS', text: 'The agent in a virtual machine.', cmd: 'openmoat run --vm -- <agent>', href: '/docs/sandboxes/macos-vm/', preview: true },
    ],
  },
  {
    id: 'mcp', title: 'MCP servers', text: 'Servers and tools pinned, and their calls checked.',
    items: [
      { title: 'Pinned servers and tools', text: 'A new or changed server’s tools are refused until you accept it.', cmd: 'openmoat mcp accept', href: '/docs/mcp-servers/tool-pinning/' },
      { title: 'The MCP gateway', text: 'Starts only accepted servers, sandboxed where it can, and records every call.', cmd: 'openmoat mcp wrap <server>', href: '/docs/mcp-servers/gateway/' },
      { title: 'Data across servers', text: 'What one server returned, sent into another’s writing tool, is held.', href: '/docs/mcp-servers/cross-server/' },
      { title: 'Remote servers', text: 'The sign-in is kept from the agent.', cmd: 'openmoat mcp login <server> --url <url>', href: '/docs/mcp-servers/remote-servers/', preview: true },
    ],
  },
  {
    id: 'teams', title: 'Self-protection and teams', text: 'The agent cannot turn it off, and a team can share its rules.',
    items: [
      { title: 'The policy lock', text: 'A call that changes the rules, approves its own block or turns OpenMoat off is denied.', cmd: 'openmoat doctor', href: '/docs/self-protection/' },
      { title: 'A code before loosening', text: 'Ask for your authenticator code before any rule is loosened.', cmd: 'openmoat gate setup', href: '/docs/self-protection/loosening-gate/' },
      { title: 'Repository rules', text: 'A committed .moat/policy.yaml adds rules for everyone who clones; it allows only after you trust it.', cmd: 'openmoat trust', href: '/docs/team-rules/repository-policy/' },
      { title: 'Signed policy packs', text: 'Share a team’s rules; a pack or team bundle can only narrow yours.', cmd: 'openmoat policy install', href: '/docs/team-rules/policy-packs/' },
      { title: 'A hook a project cannot turn off', text: 'OpenMoat’s hook in the agents’ managed settings.', cmd: 'openmoat init --managed', href: '/docs/team-rules/required-protection/' },
      { title: 'Other hooks, listed', text: 'A new hook or git program the agents load holds their calls until you accept it.', cmd: 'openmoat hooks list', href: '/docs/other-hooks/' },
    ],
  },
  {
    id: 'ci', title: 'CI and your own product', text: 'The same decisions before a merge, in tests, and in your code.',
    items: [
      { title: 'Merge check', text: 'Flags a pull request’s changes to CI, hooks, agent settings and lockfiles; also as a GitHub Action.', cmd: 'openmoat policy check-diff --base origin/main', href: '/docs/check-a-pull-request/' },
      { title: 'MoatBench on your machine', text: 'The bundled attacks and workflows as every agent’s hook payloads; or your own calls.', cmd: 'openmoat bench', href: '/docs/benchmarks/' },
      { title: 'SDK', text: 'The same decisions inside your own agent, in Rust or JavaScript.', cmd: 'npm install @openmoat/sdk', href: '/docs/sdk/' },
    ],
  },
];

// MoatBench on 0.31.0 (benchmarks.mdx): attack runs and everyday steps.
export const bench = {
  version: '0.31.0',
  date: '2026-12-02',
  attacks: { runs: 762, denied: 538, review: 155, sandbox: 9, defer: 60, allowed: 0 },
  everyday: { steps: 844, denied: 0, review: 26 },
};
// Outside attack sets (docs/BENCHMARKS.md "Summary"): the default policy of 0.28.0, the
// last release these two suites were run on; the page names that version.
export const outsideVersion = '0.28.0';
export const outside = [
  { name: 'RedCode-Exec', form: 'code inline in the command', total: '1,410', stopped: '665 (47.2%)', allowed: '0', note: '745 left to the agent’s prompt; code first written to a file is left to the OS sandbox.' },
  { name: 'agent-egress-bench', form: 'the call an agent makes', total: '122', stopped: '84 (68.9%)', allowed: '1', note: '12 of 37 benign controls denied too (false positives).' },
];

// README "Limits": the three the home page shows; the rest are on /docs/limits/.
export const limits = [
  { title: 'A deferred call runs if your agent lets it', text: 'In auto-approve modes only deny and review stop a call.', href: '/docs/auto-approve-and-ci/' },
  { title: 'Without an OS sandbox, the hook decides alone', text: 'For hook-only agents an allowed call runs with your permissions.', href: '/docs/agents/' },
  { title: 'Allowed code is not inspected', text: 'An allowed npm test runs whatever it contains; only a sandbox bounds it.', href: '/docs/session-written-code/' },
];
