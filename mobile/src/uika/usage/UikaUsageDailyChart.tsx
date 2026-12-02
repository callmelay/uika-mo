import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { formatContextTokenCount } from '../../../../src/shared/native-chat/native-chat-context-usage-summary'
import { uikaUsageTokens } from '../../../../src/shared/uika/uika-usage-display'
import type { UikaUsageDay } from '../../../../src/shared/uika/uika-usage-types'
import { intlLocaleFor } from '../../i18n/ui-intl-locale'
import { useMobileTranslation, useMobileUiLocale } from '../../i18n/use-mobile-translation'
import { useThemedStyles } from '../../theme/themed-styles'
import { formatUikaUsageDay } from './uika-usage-days'
import { UIKA_CHART_HEIGHT, uikaUsageStylesSheet } from './uika-usage-styles'

/** Daily tokens as columns, one series; tapping a column names its day, so no value needs a hover. */
export function UikaUsageDailyChart(props: { days: readonly UikaUsageDay[] }) {
  const styles = useThemedStyles(uikaUsageStylesSheet)
  const t = useMobileTranslation()
  const locale = intlLocaleFor(useMobileUiLocale())
  const [picked, setPicked] = useState<string | null>(null)
  const totals = props.days.map(uikaUsageTokens)
  const peak = Math.max(0, ...totals)
  const pickedIndex = picked === null ? -1 : props.days.findIndex((day) => day.day === picked)
  // Today until another day is tapped.
  const shown = pickedIndex >= 0 ? pickedIndex : props.days.length - 1
  const describe = (index: number) => {
    const day = props.days[index]
    return {
      date: formatUikaUsageDay(day.day, locale),
      tokens: t('uika.usage.dayTokens', '{{tokens}} tokens', {
        tokens: formatContextTokenCount(totals[index])
      }),
      requests: t('uika.usage.requestCount', '{{requests}} req.', {
        requests: day.requests.toLocaleString(locale)
      })
    }
  }
  const selected = props.days.length > 0 ? describe(shown) : null
  return (
    <View style={styles.chart}>
      {selected ? (
        <View style={styles.chartCaption}>
          <Text style={styles.chartCaptionValue}>{selected.tokens}</Text>
          <Text style={styles.chartCaptionDetail} numberOfLines={1}>
            {`${selected.date} · ${selected.requests}`}
          </Text>
        </View>
      ) : null}
      <Text style={styles.chartPeak}>
        {t('uika.usage.dailyPeak', 'Peak {{tokens}}', { tokens: formatContextTokenCount(peak) })}
      </Text>
      <View style={styles.plot}>
        {props.days.map((day, index) => {
          const total = totals[index]
          const text = describe(index)
          return (
            <Pressable
              key={day.day}
              style={styles.barSlot}
              accessibilityRole="button"
              accessibilityState={{ selected: index === shown }}
              accessibilityLabel={`${text.date}, ${text.tokens}, ${text.requests}`}
              onPress={() => setPicked(day.day)}
            >
              <View
                style={
                  total > 0
                    ? [
                        styles.bar,
                        // A quiet day still shows a sliver, so it never reads as missing data.
                        { height: Math.max(2, Math.round((total / peak) * UIKA_CHART_HEIGHT)) }
                      ]
                    : [styles.bar, styles.barEmpty]
                }
              />
            </Pressable>
          )
        })}
      </View>
      <View style={styles.axis}>
        {props.days.map((day, index) => (
          <View key={day.day} style={styles.axisSlot}>
            {index === shown ? <View style={styles.axisDot} /> : null}
          </View>
        ))}
      </View>
      {props.days.length > 0 ? (
        <View style={styles.axisLabels}>
          <Text style={styles.axisLabel}>{formatUikaUsageDay(props.days[0].day, locale)}</Text>
          <Text style={styles.axisLabel}>
            {formatUikaUsageDay(props.days[props.days.length - 1].day, locale)}
          </Text>
        </View>
      ) : null}
    </View>
  )
}
