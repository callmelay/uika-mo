/** Uika fork: real usage from the uika gateway (new-api /api/log/token/stat and /api/log/token). */

export type UikaUsageBucket = {
  requests: number
  /** Input not served from or written to the cache. */
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
}

export type UikaUsageDay = UikaUsageBucket & { day: string }
export type UikaUsageModel = UikaUsageBucket & { model: string }

/** One gateway request, as the gateway logged it. */
export type UikaUsageCall = {
  id: string
  /** Unix seconds. */
  at: number
  model: string
  effort: string | null
  endpoint: string | null
  stream: boolean
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
  /** Share of prompt tokens read from the cache, 0..1. */
  hitRate: number | null
  cost: number | null
  currency: string | null
  firstTokenMs: number | null
  totalSeconds: number | null
  tokensPerSecond: number | null
  failed: boolean
  error?: string
}

export type UikaUsageReport = {
  /** From the aggregate endpoint when the gateway has it, else summed from the recent log page. */
  source: 'stat' | 'logs'
  /** The aggregate only covers this many days back. */
  days: number
  allTime: UikaUsageBucket
  today: UikaUsageBucket
  daily: UikaUsageDay[]
  models: UikaUsageModel[]
  /** Newest first; the gateway returns at most its most recent 1000 rows for a key. */
  calls: UikaUsageCall[]
  /** The log page was full, so older calls exist that are not listed. */
  callsTruncated: boolean
  fetchedAt: number
  /** Set when a part could not be read (rate limit, network); the rest is still shown. */
  warning: string | null
}

export type UikaUsageResult =
  | { ok: true; report: UikaUsageReport }
  | { ok: false; reason: 'signedOut' | 'failed'; message: string }
