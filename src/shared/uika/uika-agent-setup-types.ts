// Uika fork: first-launch setup of the agent CLIs Uika installs for its users (Claude Code, Codex,
// Gemini CLI, and OpenCode for DeepSeek). The main process installs whatever is missing and pushes
// this state; the status bar shows it.

export const UIKA_AGENT_SETUP_CHANGED_CHANNEL = 'uikaAgentSetup:changed'

export type UikaAgentSetupId = 'claude' | 'codex' | 'gemini' | 'opencode'

export type UikaAgentSetupPhase =
  /** Looking at what's installed / the latest release. */
  | 'checking'
  /** Queued behind another download. */
  | 'waiting'
  | 'downloading'
  | 'extracting'
  | 'verifying'
  /** Uika's copy is installed and current. */
  | 'installed'
  /** The user's own install is used; Uika installs nothing. */
  | 'external'
  | 'failed'
  /** No build for this computer. */
  | 'unavailable'

export type UikaAgentSetupItem = {
  id: UikaAgentSetupId
  /** Product name, e.g. "Claude Code". */
  label: string
  /** Which models it serves, e.g. "Claude", "DeepSeek". */
  serves: string
  phase: UikaAgentSetupPhase
  /** Being installed by this launch (counts toward the overall progress). */
  queued: boolean
  version: string | null
  downloadedBytes: number
  totalBytes: number | null
  error?: string
}

export type UikaAgentSetupState = {
  /** Something is still being checked or installed. */
  running: boolean
  /** This launch downloaded something, so the bar shows the outcome once it's done. */
  installedThisSession: boolean
  items: UikaAgentSetupItem[]
}

export const UIKA_AGENT_SETUP_SETTLED_PHASES: readonly UikaAgentSetupPhase[] = [
  'installed',
  'external',
  'failed',
  'unavailable'
]
