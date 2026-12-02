/** Uika fork: per-chat token statistics shown in the status bar. */

export type UikaTokenCounts = {
  /** Input tokens that were neither read from nor written to the prompt cache. */
  input: number
  cacheRead: number
  /** Tokens written to the prompt cache; null when the provider doesn't report it (OpenAI). */
  cacheCreation: number | null
  output: number
}

export type UikaSessionTokenStats = {
  sessionId: string
  agent: 'claude' | 'codex'
  /** Sum over every response in this chat since the app started watching it. */
  total: UikaTokenCounts
  /** The latest turn (Claude) or request (Codex). */
  last: UikaTokenCounts & {
    /** Output tokens per second of model time; null when unknown. */
    tokensPerSecond: number | null
    /** True when the speed is estimated from wall-clock intervals rather than API time. */
    speedEstimated: boolean
  }
  turns: number
  updatedAt: number
}

/** Share of prompt tokens served from the cache, 0..1; null before any input. */
export function uikaCacheHitRate(counts: UikaTokenCounts): number | null {
  const prompt = counts.input + counts.cacheRead + (counts.cacheCreation ?? 0)
  return prompt > 0 ? counts.cacheRead / prompt : null
}

export const UIKA_SESSION_STATS_CHANGED_CHANNEL = 'uikaSessionStats:changed'
