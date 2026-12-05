import type { TuiAgent } from '../agent-launch/catalog/tui-agent'
import {
  quoteStartupArg,
  resolveStartupShell,
  type AgentStartupShell
} from '../agent-launch/startup/tui-agent-startup-shell'

// Uika fork: Claude ranks a folder's .claude/settings*.json above CLAUDE_CONFIG_DIR's settings, so a
// chat opened in ~ (CC Switch writes ~/.claude/settings.json) or a repo with its own provider env
// went to that provider. --settings outranks both, keeping Uika launches on the gateway.

// ~/.orca/uika/claude when packaged, ~/.orca/uika-claude in dev (uikaDataPath('claude')).
const UIKA_CLAUDE_CONFIG_DIR = /[\\/]\.orca[\\/]uika[\\/-]claude[\\/]?$/

/** The settings file to pass with --settings when Uika pinned Claude to its own config dir. */
export function uikaClaudeFlagSettingsPath(
  env: Readonly<Record<string, string>> | null | undefined
): string | null {
  const dir = env?.CLAUDE_CONFIG_DIR
  if (!dir || !UIKA_CLAUDE_CONFIG_DIR.test(dir)) {
    return null
  }
  const trimmed = dir.replace(/[\\/]$/, '')
  return `${trimmed}${trimmed.includes('\\') ? '\\' : '/'}settings.json`
}

function hasSettingsFlag(args: readonly string[]): boolean {
  return args.some((arg) => arg === '--settings' || arg.startsWith('--settings='))
}

/** Configured argv for a structured Claude launch, with Uika's settings flag in front. */
export function withUikaClaudeSettingsTokens(
  agent: string,
  tokens: string[],
  env: Readonly<Record<string, string>> | null | undefined
): string[] {
  const path = agent === 'claude' ? uikaClaudeFlagSettingsPath(env) : null
  return path && !hasSettingsFlag(tokens) ? ['--settings', path, ...tokens] : tokens
}

/** Terminal launch inputs with Uika's settings flag in front of the configured Arguments. */
export function withUikaClaudeSettingsArgs<
  T extends {
    agent: TuiAgent
    platform: NodeJS.Platform
    shell?: AgentStartupShell
    agentArgs?: string | null
    agentEnv?: Record<string, string> | null
  }
>(args: T): T {
  const path = args.agent === 'claude' ? uikaClaudeFlagSettingsPath(args.agentEnv) : null
  const existing = args.agentArgs?.trim() ?? ''
  if (!path || /(^|\s)--settings(=|\s|$)/.test(existing)) {
    return args
  }
  const shell = resolveStartupShell(args.platform, args.shell)
  const flag = `--settings ${quoteStartupArg(path, shell)}`
  return { ...args, agentArgs: existing ? `${flag} ${existing}` : flag }
}
