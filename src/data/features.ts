// What each agent gets, for the docs' Supported features page. Every cell comes from a
// source named here; a fact no source states is left out (null), not guessed.
//   protection, answer (what a review becomes), hookProven: data/agents.ts
//   hooks (the entries `openmoat init` writes): the openmoat repo's docs/INSTALL.md,
//     "Non-default config directories", the table generated from each agent's HostSpec
//   injected (reports what a call returned, so injected input works): the docs' Injected
//     input page, "Which agents" and its limits ("Other agents report none yet")
//   written (running code the session wrote needs review): docs/USAGE.md, the list of
//     agents without an OS sandbox from OpenMoat; Codex, Claude Code and Cursor get an
//     OS sandbox from OpenMoat (data/agents.ts), where the rule does not apply
//   liveness (since 0.25.0; says when the agent stops running the hook): ADR-104's
//     table of session places and docs/USAGE.md "Does the agent still run OpenMoat's
//     hook?"; for the plugin agents, USAGE.md "Did the agent load OpenMoat's plugin?"
//   start (since 0.25.0; a sandboxed-start shim at `openmoat init`): ADR-106 §4, which
//     offers one to agents whose spec has `RunFacts::Known`; the others' `RunFacts::Unknown`
//     reasons are from their host specs. Qwen Code and Crush: `RunFacts::Known` since
//     0.26.0 (ADR-108 §5, docs/SANDBOX.md "Agents OpenMoat writes no sandbox for")
//     OpenClaw: since 0.27.0 its Gateway alone, on Linux with a network namespace
//     (docs/SANDBOX.md "OpenClaw under `openmoat run`", ADR-108 §7)
// The rows of byFeature from Protection score on came with 0.26.0, from its ADRs (108 to 115)
// and docs/USAGE.md, POLICY.md, SANDBOX.md and INSTALL.md "From 0.25.0 to 0.26.0". The rows
// from Hidden commands on came with 0.27.0, from ADR-116 to ADR-121, docs/USAGE.md,
// POLICY.md §2.2.1, TEAM.md, SANDBOX.md, LIMITS.md and INSTALL.md "From 0.26.0 to 0.27.0".
// The rows from Windows agent account on came with 0.28.0, from ADR-122 to ADR-129,
// docs/USAGE.md ("Run the agent as its own Windows account", "Remote MCP servers"),
// POLICY.md §4.7 and §6, MERGE_CHECK.md "Supply chain", SANDBOX.md, LIMITS.md and
// INSTALL.md "From 0.27.0 to 0.28.0". The row Time per guard phase came with 0.29.0,
// from ADR-130, docs/USAGE.md ("audit stats: time per guard phase"), DISTURBANCE.md and
// INSTALL.md "From 0.28.0 to 0.29.0". With 0.31.0, `start` for Antigravity CLI, Cline and
// OpenCode became "no" (ADR-147, docs/SANDBOX.md "Three agents get no command"). The 0.32.0
// notes in byFeature are from CHANGELOG 0.32.0 and INSTALL.md "From 0.31.0 to 0.32.0", the
// 0.33.0 notes from CHANGELOG 0.33.0 and INSTALL.md "From 0.32.0 to 0.33.0".
import { agents } from './agents';

type Extra = { hooks: string; injected: string | null; written: string | null; liveness: string | null; start: string | null };

const sessions = 'warns when it ran sessions and no call came';
const unknown = 'a note only: OpenMoat does not know where it writes a session';
const shim = 'yes, for <code>openmoat run</code>';
const ownSandbox = 'no: OpenMoat sets up its own OS sandbox';
const noRun = 'no, since 0.31.0: a Bun build that stopped at start under <code>openmoat run</code> in the weekly job';

const extra: Record<string, Extra> = {
  'claude-code': { hooks: 'PreToolUse, ConfigChange, SessionStart, PostToolUse', injected: 'yes, since 0.16.0 (PostToolUse)', written: 'only on native Windows or with its sandbox not in place', liveness: sessions, start: ownSandbox },
  codex: { hooks: 'PreToolUse, PostToolUse', injected: 'yes, since 0.21.0 (PostToolUse)', written: 'no: OpenMoat sets up its sandbox', liveness: `${sessions}; <code>config.toml</code> changing counts`, start: ownSandbox },
  cursor: { hooks: 'beforeShellExecution, beforeMCPExecution, beforeReadFile, preToolUse, beforeTabFileRead', injected: 'not yet', written: 'only on native Windows or with its sandbox not in place', liveness: `${sessions} (the Cursor CLI; the editor's chats are not seen)`, start: ownSandbox },
  openclaw: { hooks: 'before_tool_call', injected: 'not yet', written: 'yes', liveness: 'the plugin reports loading; a note only, its sessions are in a database', start: 'Linux with a network namespace only, since 0.27.0: the shim confines <code>openclaw gateway</code> with <code>openmoat run --listen</code>; refused on macOS and Windows' },
  'copilot-cli': { hooks: 'preToolUse, postToolUse', injected: 'yes, since 0.21.0 (postToolUse)', written: 'yes', liveness: sessions, start: shim },
  pi: { hooks: 'tool_call', injected: 'not yet', written: 'yes', liveness: 'the plugin reports loading; warns when it ran without', start: shim },
  'gemini-cli': { hooks: 'BeforeTool, AfterTool', injected: 'yes, since 0.21.0 (AfterTool)', written: 'yes', liveness: sessions, start: shim },
  opencode: { hooks: 'tool.execute.before (OpenCode 1), execute.before (OpenCode 2)', injected: 'not yet', written: 'yes', liveness: 'the plugin reports loading; a note only, its sessions are in a database', start: noRun },
  hermes: { hooks: 'pre_tool_call', injected: 'not yet', written: 'yes', liveness: unknown, start: shim },
  cline: { hooks: 'PreToolUse, PostToolUse', injected: 'yes, since 0.17.0 (PostToolUse)', written: 'yes', liveness: sessions, start: noRun },
  goose: { hooks: 'PreToolUse', injected: 'not yet', written: 'yes', liveness: unknown, start: shim },
  'antigravity-cli': { hooks: 'PreToolUse', injected: 'not yet', written: 'yes', liveness: unknown, start: 'no, since 0.31.0: it listens on a port of its own choosing, which <code>openmoat run</code> refuses' },
  'qwen-code': { hooks: 'PreToolUse', injected: 'not yet', written: null, liveness: sessions, start: `${shim} (since 0.26.0)` },
  crush: { hooks: 'PreToolUse', injected: 'not yet', written: null, liveness: unknown, start: `${shim} (since 0.26.0)` },
};

export const rows = agents.map((a) => {
  const e = extra[a.host];
  if (!e) throw new Error(`features: no row for ${a.host}; add it from docs/INSTALL.md`);
  return { ...a, ...e };
});
if (Object.keys(extra).length !== agents.length) throw new Error('features: an agent in extra is not in data/agents.ts');

// The features and where each one works, from the feature pages' own text.
export const byFeature: { name: string; href: string; where: string }[] = [
  { name: 'Policy check of each call the hook reports', href: '/docs/how-it-decides/', where: `Every agent above (${agents.length}).` },
  { name: 'OS sandbox for what an allowed call runs', href: '/docs/sandboxes/', where: 'The agent’s own sandbox for Claude Code (macOS, Linux, WSL2), Codex, and Cursor (macOS, Linux); <code>openmoat run</code> for any agent, on macOS 13 or later and Linux; on native Windows a preview that holds writes and the process tree (since 0.26.0), and reads and the network after <code>openmoat agent-account setup</code> (since 0.28.0); on macOS a Linux guest with <code>openmoat run --vm</code> or <code>--isolate</code> (preview, since 0.31.0).' },
  { name: 'Egress proxy', href: '/docs/egress-proxy/', where: 'Under <code>openmoat run</code>; for the agents’ own sandboxes with <code>sandbox.proxy_port</code>. The standalone proxy gives a session credential to Claude Code’s sessions only, and since 0.32.0 refuses it once the session ends (<code>SessionEnd</code> hook, after <code>openmoat init</code>).' },
  { name: 'Token broker over HTTPS', href: '/docs/keep-tokens-safe/', where: 'Through Claude Code’s own sandbox broker, and inside <code>openmoat run</code> for a <code>tls: terminate</code> secret; since 0.31.0 also Claude Code sessions under the standalone <code>openmoat proxy</code> with <code>sandbox.proxy_tls_sessions: true</code> (off unless set). Elsewhere a request over HTTPS keeps the placeholder.' },
  { name: 'Injected input', href: '/docs/injected-input/', where: 'Claude Code, Codex, Gemini CLI, GitHub Copilot CLI, the Cline CLI, and wrapped MCP servers (for every agent).' },
  { name: 'Review of code the session wrote', href: '/docs/session-written-code/', where: 'Agents without an OS sandbox from OpenMoat, and Claude Code and Cursor on native Windows or with their sandbox not in place.' },
  { name: 'MCP gateway (tool pinning, cross-server check)', href: '/docs/mcp-servers/gateway/', where: 'A stdio server you wrap with <code>openmoat mcp wrap</code>, or every one with <code>openmoat init --mcp-proxy</code>; a remote server you name with <code>openmoat mcp login</code> (preview, since 0.28.0), put in place by <code>openmoat init</code> and <code>openmoat mcp wrap</code> since 0.31.0.' },
  { name: 'Merge check', href: '/docs/check-a-pull-request/', where: 'Any pull request, whoever wrote it: <code>openmoat policy check-diff</code> and the GitHub Action; since 0.33.0 a whole working tree with <code>openmoat policy check-repo</code> (the Action’s <code>mode: repo</code>).' },
  { name: 'Is my agent still protected?', href: '/docs/hook-liveness/', where: 'A warning in <code>status</code>, <code>doctor</code> and <code>watch</code> for Claude Code, Codex, the Cursor CLI, GitHub Copilot CLI, Gemini CLI, Qwen Code and the Cline CLI; a note only for goose, Hermes Agent, Antigravity CLI and Crush.' },
  { name: 'Scrubbed environment', href: '/docs/sandboxes/scrubbed-environment/', where: 'Every agent started with <code>openmoat run</code>, with <code>sandbox.env: scrubbed</code> or <code>--scrub-env</code>; off by default. Not the agents’ own sandboxes.' },
  { name: 'Decoy keys', href: '/docs/env-files/decoy-keys/', where: 'Every agent, with <code>openmoat init --decoys</code> (at your yes in <code>openmoat init</code> before 0.33.0); a decoy’s value is also refused at <code>openmoat proxy</code>.' },
  { name: 'Start agents sandboxed', href: '/docs/sandboxes/sandboxed-start/', where: 'Gemini CLI, Hermes Agent, pi, goose and GitHub Copilot CLI, with <code>openmoat init --sandboxed-start</code> (at your yes in <code>openmoat init</code> before 0.33.0), on macOS 13 or later and Linux; Qwen Code and Crush too since 0.26.0. Since 0.31.0 the default answer is yes for goose and GitHub Copilot CLI on Linux and macOS and for Gemini CLI on Linux, and Antigravity CLI, OpenCode and the Cline CLI are not offered.' },
  { name: 'Protection score and strict mode', href: '/docs/sandboxes/protection-score/', where: 'Every <code>openmoat run</code> tier in <code>openmoat doctor</code> and the boundary record; <code>sandbox.strict: true</code> in your own policy refuses a run below 100, and since 0.32.0 denies every call of an agent whose hook fails open outside <code>openmoat run</code> (<code>hook-fails-open</code>). Landlock UDP rules on Linux 7.2 or later.' },
  { name: 'openmoat run on Windows (preview)', href: '/docs/sandboxes/windows/', where: 'Native Windows: a write-restricted token in a job object. Writes outside the project and the process tree are held; reads and the network are not. Scores at most 55 of 100; see the agent account below for more.' },
  { name: 'Other hooks the agents run', href: '/docs/other-hooks/', where: 'The hook files, helper commands, plugin hooks and project hook files of the agents OpenMoat reads, and every repository’s <code>.git/config</code> programs; since 0.31.0 also the plugin and extension folders of Gemini CLI, Qwen Code, GitHub Copilot CLI, Codex, OpenClaw, Hermes Agent, pi and OpenCode, your own and the system’s git configuration, and a new one holds the calls until accepted (<code>hooks.foreign: hold</code>); <code>openmoat hooks list</code> and <code>accept</code>. Fail-safe hook commands for Codex, Gemini CLI, Qwen Code and Crush.' },
  { name: 'Signed audit checkpoints', href: '/docs/see-what-happened/signed-checkpoints/', where: 'Every agent’s audit log: <code>openmoat audit checkpoint</code>, checked anywhere with <code>audit verify --checkpoint --pubkey</code>; cosigned by a witness with <code>--witness</code> (since 0.31.0), or by the enrolled OpenMoat Cloud with <code>--witness cloud</code> (since 0.33.0). What ran after a review: Claude Code only.' },
  { name: 'Does a change widen?', href: '/docs/policy-file/never-widen/', where: '<code>openmoat policy diff --widen</code>, <code>policy upgrade</code> (<code>--accept-widening</code>), <code>trust</code>, <code>policy install</code> and the merge check’s <code>diff-widens</code>; since 0.31.0 shell and <code>requests:</code> rules are proved over every command and request, not sampled; since 0.32.0 also <code>doctor --accept</code> and <code>init</code> over a policy edited by hand.' },
  { name: 'Private data, untrusted content and a way out', href: '/docs/lethal-trifecta/', where: 'Every agent’s sessions, by default (<code>lethal-trifecta</code>), and <code>staging-egress</code> after <code>openmoat policy upgrade</code> (since 0.31.0 also a send after 25 files or 2 folders read outside the project). Not inside <code>openmoat run</code>’s proxy.' },
  { name: 'Argument conditions (when:)', href: '/docs/policy-file/argument-conditions/', where: 'Deny and review rules of a policy; the hook and the MCP gateway read the arguments, OS sandboxes do not.' },
  { name: 'MCP 2026-07-28, sampling and package releases', href: '/docs/mcp-servers/protocol-2026-07-28/', where: 'Stdio servers through <code>openmoat mcp proxy</code>; package release pins for wrapped and unwrapped servers started with <code>npx</code>, <code>uvx</code> or <code>docker run</code>.' },
  { name: 'Default rules from outside benchmarks', href: '/docs/benchmarks/#what-the-measurement-changed', where: 'Every agent, after <code>openmoat policy upgrade</code>: <code>system-files</code>, <code>stops-system</code>, <code>credential-egress</code> and more in <code>secrets-paths</code>, <code>persistence</code> and <code>token-egress</code>.' },
  { name: 'Hidden commands and PowerShell (PowerShell in preview)', href: '/docs/shell-commands/obfuscation-and-powershell/', where: 'Every agent’s shell calls: <code>obfuscated</code> after <code>openmoat policy upgrade</code>. PowerShell lines from Claude Code’s <code>PowerShell</code> tool and the agents’ shell tools on Windows, and <code>pwsh</code> or <code>powershell</code> inside a POSIX line (since 0.27.0). Since 0.31.0 a line read in full is decided as the POSIX line it reads as, and a command run through a literal call in inline Python or Node code is decided too.' },
  { name: 'A slow check is denied', href: '/docs/hook-deadline/', where: 'Every agent, at 30 s (25 s for Hermes Agent); it matters most for Codex, GitHub Copilot CLI, Gemini CLI, Qwen Code, Crush, the Cline CLI and the Antigravity CLI, which run a call whose hook timed out (since 0.27.0).' },
  { name: 'A code before anything is loosened', href: '/docs/self-protection/loosening-gate/', where: 'Optional, after <code>openmoat gate setup</code>: every command that loosens the protection, for every agent. The <code>policy-changes</code> record is on for everyone (since 0.27.0).' },
  { name: 'Minted credentials (preview)', href: '/docs/keep-tokens-safe/minted-credentials/', where: 'Inside <code>openmoat run</code> (and <code>openmoat proxy</code>): GitHub App tokens, AWS STS credentials, Google Cloud tokens; <code>helper:</code> for git and the AWS tools inside <code>openmoat run</code>, and since 0.31.0 for Claude Code sessions <code>openmoat proxy</code> serves; a helper is handed only a minted value since 0.31.0. Not from a <code>gh</code> login (since 0.27.0).' },
  { name: 'Team mode', href: '/docs/team-rules/team-mode/', where: 'Every machine that runs <code>openmoat team join</code>; <code>openmoat inventory</code> as JSON or OCSF 1.3.0, <code>--check</code> for a scheduled job, <code>--deliver</code> to sinks with <code>inventory: true</code> (since 0.27.0); a bundle fetched over HTTPS with <code>team join --from</code> (since 0.33.0).' },
  { name: 'Confine agents by default', href: '/docs/sandboxes/confine/', where: 'Each hook-only agent <code>openmoat run</code> can confine on this machine, with <code>openmoat init --sandboxed-start</code> or <code>openmoat confine</code>; OpenClaw’s Gateway with <code>--listen</code> on Linux with a network namespace only (since 0.27.0).' },
  { name: 'Session taint across a policy change', href: '/docs/session-taint/#across-a-policy-change', where: 'Every agent’s sessions; Claude Code catches up to the new policy in the background, other agents keep the carried taint for the session (since 0.27.0).' },
  { name: 'Windows agent account (preview)', href: '/docs/sandboxes/windows/#run-the-agent-as-its-own-account-preview', where: 'Native Windows, after <code>openmoat agent-account setup</code> once from an administrator terminal: every <code>openmoat run</code> starts the agent as its own local account, so Windows refuses its reads of the places the policy denies in your profile and every connection but the one to the run’s proxy. Name lookups still leave the machine (a <code>dns</code> downgrade). Scores 95 of 100 since 0.31.0, the missing 5 being <code>windows_dns</code> (since 0.28.0).' },
  { name: 'Secrets hidden by an encoding, data in host names', href: '/docs/keep-tokens-safe/encoded-secrets/', where: 'Every agent’s fetch, network, web search and MCP calls and commands that connect, after <code>openmoat policy upgrade</code>: <code>encoded-secret-egress</code> and <code>hostname-data</code>, both reviews (since 0.28.0).' },
  { name: 'Data labels by source (preview)', href: '/docs/session-taint/data-labels/', where: 'Every agent’s sessions; only where a deny or review rule names the flow. The default <code>data-flow</code> review, after <code>openmoat policy upgrade</code>, names an MCP tool that acts after another server’s result (since 0.28.0), and <code>data-egress</code> a send with a body or a publish after a secret, a private file or someone else’s content was read (since 0.31.0).' },
  { name: 'Remote MCP servers (preview)', href: '/docs/mcp-servers/remote-servers/', where: 'Streamable HTTP servers, and since 0.31.0 the older HTTP+SSE transport, behind <code>openmoat mcp remote</code>: since 0.31.0 <code>openmoat init</code> and <code>openmoat mcp wrap</code> put it in place in Claude Code, Codex, Cursor, Gemini CLI, Qwen Code, GitHub Copilot CLI, Antigravity CLI, Cline, Crush, OpenClaw, OpenCode and pi (goose and Hermes Agent by hand), and <code>openmoat mcp login</code> signs in with OAuth in your browser. Not a remote server the agent reaches directly (since 0.28.0).' },
  { name: 'Lockfile check at install', href: '/docs/packages/#lockfiles-checked-before-an-install', where: 'Every agent’s install commands (<code>npm ci</code>, <code>pip install -r</code>, <code>cargo build</code>, <code>uv sync</code> and their kind): <code>lockfile-install</code> (since 0.31.0).' },
  { name: 'Held when no one is asked', href: '/docs/auto-approve-and-ci/#when-no-one-is-asked-unattended-review', where: 'The modes an agent’s hook reports: Claude Code, Codex, Qwen Code, GitHub Copilot CLI (<code>COPILOT_ALLOW_ALL</code>), goose (<code>GOOSE_MODE=auto</code>), pi, Hermes Agent and Antigravity CLI; <code>unattended: review</code> in the default policy since 0.31.0. Since 0.32.0 Claude Code’s <code>auto</code> mode is not held.' },
  { name: 'Lockfiles in the merge check', href: '/docs/check-a-pull-request/lockfiles/', where: '<code>openmoat policy check-diff</code> and the GitHub Action: <code>package-lock.json</code>, <code>pnpm-lock.yaml</code>, <code>yarn.lock</code>, <code>Cargo.lock</code>, <code>poetry.lock</code>, <code>uv.lock</code> and <code>go.sum</code> (since 0.28.0).' },
  { name: 'Time per guard phase', href: '/docs/see-what-happened/guard-time/', where: 'Every agent’s calls recorded in the audit log: <code>openmoat audit stats</code> prints p50, p95 and p99 per phase, and <code>openmoat bench</code> each phase’s p50 and p95 for its ordinary work. Calls recorded before the upgrade have none (since 0.29.0).' },
  { name: 'Local console', href: '/docs/see-what-happened/web-console/', where: 'Every agent’s decisions on this machine: <code>openmoat serve</code> opens the console on 127.0.0.1, metadata only unless <code>--full-text</code> (since 0.33.0).' },
  { name: 'Required level: openmoat run', href: '/docs/team-rules/required-protection/#only-openmoat-run-the-openmoat-run-level-from-0330', where: 'Every agent <code>openmoat run</code> can start: <code>openmoat-run</code> under <code>require:</code> denies every call made outside <code>openmoat run</code> (since 0.33.0).' },
  { name: 'An administrator’s policy for every account', href: '/docs/team-rules/team-mode/#rules-for-every-account-from-0330', where: 'macOS and Linux: <code>openmoat managed install</code>, run as root; <code>--hooks</code> also installs the hook for every account in Claude Code and GitHub Copilot CLI (since 0.33.0).' },
];
