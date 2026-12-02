import { useState } from 'react'
import { View } from 'react-native'
import { formatContextTokenCount } from '../../../../src/shared/native-chat/native-chat-context-usage-summary'
import {
  formatUikaCallCost,
  uikaUsageHitRate,
  uikaUsageTokens
} from '../../../../src/shared/uika/uika-usage-display'
import { uikaModelProvider } from '../../../../src/shared/uika/uika-model-providers'
import type { UikaUsageCall, UikaUsageModel } from '../../../../src/shared/uika/uika-usage-types'
import { ListGroup, ListRow } from '../../components/list/ListGroup'
import { mobileHomeUsageStylesSheet } from '../../home/tabs/mobile-home-usage-styles'
import { formatEventTime } from '../../i18n/event-time-format'
import { intlLocaleFor } from '../../i18n/ui-intl-locale'
import { useMobileTranslation, useMobileUiLocale } from '../../i18n/use-mobile-translation'
import { useThemedStyles } from '../../theme/themed-styles'
import { useMobileColors } from '../../theme/use-mobile-color-scheme'
import { uikaUsageStylesSheet } from './uika-usage-styles'

const MODELS_SHOWN = 8
const CALLS_PAGE = 10

export const formatUikaHitRate = (rate: number | null): string =>
  rate === null ? '—' : `${Math.round(rate * 100)}%`

/** Each model's tokens over the report's days, largest first, with its share of them all. */
export function UikaUsageModelList(props: { models: readonly UikaUsageModel[] }) {
  const t = useMobileTranslation()
  const locale = intlLocaleFor(useMobileUiLocale())
  const [expanded, setExpanded] = useState(false)
  const total = props.models.reduce((sum, model) => sum + uikaUsageTokens(model), 0)
  const shown = expanded ? props.models : props.models.slice(0, MODELS_SHOWN)
  const hidden = props.models.length - shown.length
  return (
    <ListGroup>
      {shown.map((model) => {
        const tokens = formatContextTokenCount(uikaUsageTokens(model))
        const share = total > 0 ? uikaUsageTokens(model) / total : 0
        const subtitle = t('uika.usage.modelDetail', '{{provider}} · {{requests}} · hit {{hit}}', {
          provider: uikaModelProvider(model.model).label,
          requests: t('uika.usage.requestCount', '{{requests}} req.', {
            requests: model.requests.toLocaleString(locale)
          }),
          hit: formatUikaHitRate(uikaUsageHitRate(model))
        })
        return (
          <ListRow
            key={model.model}
            title={model.model}
            titleEllipsis="middle"
            emphasis="content"
            subtitle={subtitle}
            subtitleLines={1}
            value={tokens}
            detail={<ShareBar share={share} />}
            accessible
            accessibilityLabel={[
              model.model,
              tokens,
              t('uika.usage.share', '{{share}}% of tokens', { share: Math.round(share * 100) }),
              subtitle
            ].join(', ')}
          />
        )
      })}
      {hidden > 0 ? (
        <ListRow
          key="more"
          title={t('uika.usage.showMore', 'Show {{hidden}} more', { hidden })}
          accent
          onPress={() => setExpanded(true)}
        />
      ) : null}
    </ListGroup>
  )
}

function ShareBar(props: { share: number }) {
  const meter = useThemedStyles(mobileHomeUsageStylesSheet)
  const styles = useThemedStyles(uikaUsageStylesSheet)
  const colors = useMobileColors()
  return (
    <View style={[meter.track, styles.share]}>
      <View
        style={[
          meter.fill,
          { width: `${Math.round(props.share * 100)}%`, backgroundColor: colors.accentBlue }
        ]}
      />
    </View>
  )
}

/** The gateway's newest calls, a page at a time; a failed one leads with the reason. */
export function UikaUsageCallList(props: { calls: readonly UikaUsageCall[]; now: number }) {
  const t = useMobileTranslation()
  const colors = useMobileColors()
  const locale = intlLocaleFor(useMobileUiLocale())
  const [limit, setLimit] = useState(CALLS_PAGE)
  const hidden = props.calls.length - Math.min(limit, props.calls.length)
  return (
    <ListGroup>
      {props.calls.slice(0, limit).map((call) => {
        const time = formatEventTime(call.at * 1000, locale, props.now)
        const tokens = t('uika.usage.callTokens', 'In {{input}} · Out {{output}} · Hit {{hit}}', {
          input: formatContextTokenCount(call.inputTokens),
          output: formatContextTokenCount(call.outputTokens),
          hit: formatUikaHitRate(call.hitRate)
        })
        const subtitle = `${time} · ${call.failed && call.error ? call.error : tokens}`
        const cost = formatUikaCallCost(call)
        const failed = t('uika.usage.failed', 'Failed')
        return (
          <ListRow
            key={call.id}
            title={call.effort ? `${call.model} · ${call.effort}` : call.model}
            emphasis="content"
            subtitle={subtitle}
            {...(call.failed ? { subtitleLead: { text: failed, color: colors.statusRed } } : {})}
            {...(cost ? { value: cost } : {})}
            accessible
            accessibilityLabel={[call.model, call.failed ? failed : null, subtitle, cost]
              .filter(Boolean)
              .join(', ')}
          />
        )
      })}
      {hidden > 0 ? (
        <ListRow
          key="more"
          title={t('uika.usage.showMore', 'Show {{hidden}} more', {
            hidden: Math.min(hidden, CALLS_PAGE)
          })}
          accent
          onPress={() => setLimit((current) => current + CALLS_PAGE)}
        />
      ) : null}
    </ListGroup>
  )
}
