import { Text, View } from 'react-native'
import { formatContextTokenCount } from '../../../../src/shared/native-chat/native-chat-context-usage-summary'
import type { UikaMobileUsage } from '../../../../src/shared/uika/uika-mobile-usage-contract'
import { uikaUsageHitRate, uikaUsageTokens } from '../../../../src/shared/uika/uika-usage-display'
import { homeListStylesSheet } from '../../home/home-list-styles'
import { MobileHomeSectionHeading } from '../../home/MobileHomeSectionHeading'
import { intlLocaleFor } from '../../i18n/ui-intl-locale'
import { useMobileTranslation, useMobileUiLocale } from '../../i18n/use-mobile-translation'
import { useThemedStyles } from '../../theme/themed-styles'
import { formatTimeAgo } from '../../worktree/agent-lineage/agent-row-display'
import { UikaUsageDailyChart } from './UikaUsageDailyChart'
import { formatUikaHitRate, UikaUsageCallList, UikaUsageModelList } from './UikaUsageLists'
import { localDayKey, uikaUsageDays } from './uika-usage-days'
import { uikaUsageStylesSheet } from './uika-usage-styles'

// Two weeks of columns fit a phone's width at a tappable size.
const DAYS_SHOWN = 14

/** The desktop's uika account as its Settings › Stats shows it: balance and today, the daily trend, models, calls. */
export function UikaUsageReportView(props: {
  usage: UikaMobileUsage
  first: boolean
  now: number
}) {
  const t = useMobileTranslation()
  const locale = intlLocaleFor(useMobileUiLocale())
  const styles = useThemedStyles(uikaUsageStylesSheet)
  const homeListStyles = useThemedStyles(homeListStylesSheet)
  const { usage, now } = props
  const report = usage.usage
  const balance = usage.balance?.display ?? '—'
  const updated = report
    ? now - report.fetchedAt < 60_000
      ? t('home.usage.updatedJustNow', 'Updated just now')
      : t('home.usage.updatedAgo', 'Updated {{time}} ago', {
          time: formatTimeAgo(report.fetchedAt, now, t)
        })
    : undefined
  const today = report
    ? [
        {
          key: 'tokens',
          value: formatContextTokenCount(uikaUsageTokens(report.today)),
          label: t('uika.usage.todayTokens', 'Tokens today')
        },
        {
          key: 'requests',
          value: report.today.requests.toLocaleString(locale),
          label: t('uika.usage.todayRequests', 'Requests today')
        },
        {
          key: 'hit',
          value: formatUikaHitRate(uikaUsageHitRate(report.today)),
          label: t('uika.usage.todayHitRate', 'Cache hit rate today')
        }
      ]
    : []
  const used = report !== null && (report.allTime.requests > 0 || report.calls.length > 0)
  return (
    <>
      <MobileHomeSectionHeading
        title={t('uika.usage.accountHeading', 'uika account')}
        first={props.first}
        {...(updated ? { aside: updated } : {})}
      />
      <View style={homeListStyles.group}>
        <View
          style={styles.balance}
          accessible
          accessibilityLabel={[t('uika.usage.balance', 'Balance'), balance, usage.account]
            .filter(Boolean)
            .join(', ')}
        >
          <Text style={styles.balanceLabel}>{t('uika.usage.balance', 'Balance')}</Text>
          <Text style={styles.balanceValue} numberOfLines={1} adjustsFontSizeToFit>
            {balance}
          </Text>
          {usage.account ? (
            <Text style={styles.balanceAccount} numberOfLines={1}>
              {usage.account}
            </Text>
          ) : null}
        </View>
        {today.length > 0 ? (
          <View style={styles.statRow}>
            {today.map((cell, index) => (
              <View
                key={cell.key}
                accessible
                accessibilityLabel={`${cell.label}, ${cell.value}`}
                style={[styles.statCell, index > 0 && styles.statDivided]}
              >
                <Text style={styles.statValue} numberOfLines={1}>
                  {cell.value}
                </Text>
                <Text style={styles.statLabel} numberOfLines={2}>
                  {cell.label}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      {/* The desktop's own words for what it couldn't read (rate limit, network). */}
      {usage.error || report?.warning ? (
        <Text style={[styles.note, styles.warning]}>{usage.error ?? report?.warning}</Text>
      ) : null}
      {report && !used ? (
        <Text style={styles.note}>
          {t('uika.usage.noUsage', 'No usage yet. Calls made with this account show up here.')}
        </Text>
      ) : null}
      {report && used ? (
        <>
          <MobileHomeSectionHeading
            title={t('uika.usage.dailyHeading', 'Daily trend')}
            first={false}
          />
          <View style={homeListStyles.group}>
            <UikaUsageDailyChart
              days={uikaUsageDays(report.daily, localDayKey(new Date(now)), DAYS_SHOWN)}
            />
          </View>
          {report.models.length > 0 ? (
            <>
              <MobileHomeSectionHeading
                title={t('uika.usage.modelsHeading', 'By model · last {{days}} days', {
                  days: report.days
                })}
                first={false}
              />
              <UikaUsageModelList models={report.models} />
            </>
          ) : null}
          <MobileHomeSectionHeading
            title={t('uika.usage.callsHeading', 'Recent calls')}
            first={false}
            {...(report.callsTruncated
              ? {
                  aside: t('uika.usage.callsNewest', 'Newest {{calls}}', {
                    calls: report.calls.length
                  })
                }
              : {})}
          />
          {report.calls.length > 0 ? (
            <UikaUsageCallList calls={report.calls} now={now} />
          ) : (
            <Text style={styles.note}>{t('uika.usage.noCalls', 'No calls yet')}</Text>
          )}
        </>
      ) : null}
    </>
  )
}
