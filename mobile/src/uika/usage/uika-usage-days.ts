import type { UikaUsageDay } from '../../../../src/shared/uika/uika-usage-types'

const DAY_MS = 24 * 60 * 60 * 1000

const pad = (value: number): string => String(value).padStart(2, '0')

/** 'YYYY-MM-DD' in the phone's own calendar, the key the desktop files a day under. */
export function localDayKey(at: Date): string {
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`
}

function shiftDay(day: string, days: number): string {
  const [year, month, date] = day.split('-').map(Number)
  // UTC arithmetic: a daylight-saving change never skips or repeats a key.
  return new Date(Date.UTC(year, month - 1, date) + days * DAY_MS).toISOString().slice(0, 10)
}

/** The `count` days ending at today (or the desktop's later today), oldest first; a quiet day reads zero. */
export function uikaUsageDays(
  daily: readonly UikaUsageDay[],
  today: string,
  count: number
): UikaUsageDay[] {
  const byDay = new Map(daily.map((row) => [row.day, row]))
  const newest = daily.at(-1)?.day
  const last = newest && newest > today ? newest : today
  return Array.from({ length: count }, (_, index) => {
    const day = shiftDay(last, index - count + 1)
    return (
      byDay.get(day) ?? {
        day,
        requests: 0,
        inputTokens: 0,
        outputTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0
      }
    )
  })
}

/** A day key as the phone's locale writes a short date, e.g. "12/3" or "3 Dec". */
export function formatUikaUsageDay(day: string, intlLocale: string): string {
  const [year, month, date] = day.split('-').map(Number)
  return new Intl.DateTimeFormat(intlLocale, { month: 'numeric', day: 'numeric' }).format(
    new Date(year, month - 1, date, 12)
  )
}
