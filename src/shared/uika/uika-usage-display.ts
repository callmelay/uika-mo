import type { UikaUsageBucket, UikaUsageCall } from './uika-usage-types'

/** Uika fork: every token a bucket counts, input, output and both cache directions. */
export function uikaUsageTokens(bucket: UikaUsageBucket): number {
  return bucket.inputTokens + bucket.outputTokens + bucket.cacheReadTokens + bucket.cacheWriteTokens
}

/** Share of prompt tokens read from the cache, 0..1; null when nothing was prompted. */
export function uikaUsageHitRate(bucket: UikaUsageBucket): number | null {
  const prompt = bucket.inputTokens + bucket.cacheReadTokens + bucket.cacheWriteTokens
  return prompt > 0 ? bucket.cacheReadTokens / prompt : null
}

/** "¥0.0123" or "$1.20": a call often costs under a cent, so those keep four decimals. */
export function formatUikaCallCost(call: Pick<UikaUsageCall, 'cost' | 'currency'>): string | null {
  if (call.cost === null) {
    return null
  }
  const symbol = call.currency === 'USD' ? '$' : '¥'
  return `${symbol}${call.cost < 0.01 ? call.cost.toFixed(4) : call.cost.toFixed(2)}`
}
