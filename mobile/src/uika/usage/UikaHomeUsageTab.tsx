import { useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { CircleArrowUp, Gauge, RefreshCw, UserRoundX } from 'lucide-react-native'
import { useCallback, useMemo, useState } from 'react'
import { Animated as ScrollAnimated, RefreshControl, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { MobileLoadErrorState, MobileStateView } from '../../components/feedback/MobileStateView'
import { MOTION_ROLES } from '../../components/motion/motion-roles'
import { NavBarButton } from '../../components/nav-bar/NavBarButton'
import type { HostProfile } from '../../host-catalog/host-profile'
import { hostPickerOptions } from '../../host-catalog/selection/use-connected-host-picker'
import { useHostDisplay } from '../../host-descriptors/use-host-display'
import { HOST_LIST_TARGET, NO_HOST_LIST_INPUT } from '../../host-screen/catalog/host-list-queries'
import { MobileHomeStats } from '../../home/MobileHomeStats'
import { useHomeTabComputer, useHomeTabHost } from '../../home/tabs/MobileHomeTabComputer'
import {
  MobileHomeTabHeader,
  MobileHomeTabTitle,
  useMobileHomeTabTitle
} from '../../home/tabs/MobileHomeTabHeader'
import { RefreshSpinner, useShownAfter } from '../../home/tabs/MobileHomeUsageTab'
import { mobileHomeUsageStylesSheet } from '../../home/tabs/mobile-home-usage-styles'
import { useNow } from '../../hooks/use-now'
import { useMobileTranslation } from '../../i18n/use-mobile-translation'
import { useResponsiveLayout } from '../../layout/responsive-layout'
import { useReduceMotion } from '../../platform/accessibility/use-reduced-motion'
import { readHostQueryLive, useHostQuery } from '../../query/host-query'
import type { HomeStatsSummary } from '../../stats/home-stats-total'
import { spacing } from '../../theme/mobile-theme'
import { useThemedStyles } from '../../theme/themed-styles'
import { useMobileColors } from '../../theme/use-mobile-color-scheme'
import type { ConnectionState } from '../../transport/connection/connection-state'
import { useHostClient } from '../../transport/connection/host-client-hooks'
import { UikaUsageReportView } from './UikaUsageReportView'
import { uikaUsageQuery } from './uika-usage-query'
import type { UikaUsageState } from './uika-usage-read'

/** Uika fork: Usage shows one desktop's uika account (what its key spent), after agent totals across desktops. */
export function UikaHomeUsageTab(props: {
  active?: boolean
  hosts: readonly HostProfile[]
  connectedHosts: readonly HostProfile[]
  hostStates: Record<string, ConnectionState>
  stats: HomeStatsSummary | null
  bottomInset: number
}) {
  const styles = useThemedStyles(mobileHomeUsageStylesSheet)
  const colors = useMobileColors()
  const t = useMobileTranslation()
  const queryClient = useQueryClient()
  const { isWideLayout, contentMaxWidth } = useResponsiveLayout()
  const { host, pick } = useHomeTabHost(props.hosts, props.connectedHosts)
  const { client } = useHostClient(host?.id)
  const active = props.active !== false
  const connected = host != null && props.hostStates[host.id] === 'connected'
  const query = useHostQuery(
    uikaUsageQuery,
    { hostId: host?.id ?? '', client: connected ? client : null },
    HOST_LIST_TARGET,
    NO_HOST_LIST_INPUT,
    { enabled: connected, subscribed: active }
  )
  const [refreshingHostId, setRefreshingHostId] = useState<string | null>(null)
  const refreshing = host != null && refreshingHostId === host.id

  const refresh = useCallback(async () => {
    if (!client || !host || !connected || refreshing) {
      return
    }
    setRefreshingHostId(host.id)
    try {
      await readHostQueryLive(
        queryClient,
        uikaUsageQuery,
        { hostId: host.id, client },
        HOST_LIST_TARGET,
        NO_HOST_LIST_INPUT,
        { replace: true }
      )
    } catch {
      // A failed refresh leaves the last answer on screen.
    } finally {
      setRefreshingHostId((current) => (current === host.id ? null : current))
    }
  }, [client, host, connected, refreshing, queryClient])

  const tabTitle = useMobileHomeTabTitle()
  const title = t('home.tabs.usage', 'Usage')
  const hostTitle = useHostDisplay(host).title
  const computerOptions = useMemo(() => hostPickerOptions([...props.hosts]), [props.hosts])
  const { computer, picker } = useHomeTabComputer({
    label: hostTitle,
    state: host ? (props.hostStates[host.id] ?? 'disconnected') : null,
    pickerTitle: t('home.usage.showUsageFor', 'Show usage for'),
    options: computerOptions,
    selected: host?.id ?? '',
    onPick: pick,
    chooseLabel: t('home.tabs.chooseComputer', '{{desktop}}, choose another computer', {
      desktop: hostTitle
    })
  })
  // A wait shorter than the spinner delay shows nothing, so a quick refresh never flashes.
  const showSpinner = useShownAfter(refreshing, MOTION_ROLES.contentSwap.spinnerDelayMs)

  return (
    <View style={styles.screen}>
      <MobileHomeTabHeader
        title={title}
        tabTitle={tabTitle}
        computer={host ? computer : null}
        trailing={
          host ? (
            <NavBarButton
              icon={showSpinner ? RefreshSpinner : RefreshCw}
              busy={refreshing}
              disabled={!connected || !client}
              accessibilityLabel={t('home.usage.refresh', 'Refresh usage')}
              onPress={() => void refresh()}
            />
          ) : undefined
        }
      />
      <ScrollAnimated.ScrollView
        {...tabTitle.scrollProps}
        contentContainerStyle={[
          { paddingBottom: spacing.xl + props.bottomInset },
          isWideLayout && { maxWidth: contentMaxWidth, width: '100%', alignSelf: 'center' }
        ]}
        refreshControl={
          connected ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void refresh()}
              tintColor={colors.textSecondary}
              colors={[colors.textSecondary]}
            />
          ) : undefined
        }
      >
        <MobileHomeTabTitle title={title} tabTitle={tabTitle} computer={host ? computer : null} />
        <View style={styles.content}>
          {props.stats ? <MobileHomeStats stats={props.stats} first /> : null}
          {host ? (
            <HostUikaUsage
              active={active}
              host={host}
              connected={connected}
              query={query}
              first={!props.stats}
              onRetry={() => void query.refetch()}
            />
          ) : (
            <UsageEmpty
              message={t('uika.usage.pairComputer', 'Pair a computer to see your uika account.')}
            />
          )}
        </View>
      </ScrollAnimated.ScrollView>
      {picker}
    </View>
  )
}

function HostUikaUsage(props: {
  active: boolean
  host: HostProfile
  connected: boolean
  query: UseQueryResult<UikaUsageState>
  first: boolean
  onRetry: () => void
}) {
  const t = useMobileTranslation()
  const reducedMotion = useReduceMotion()
  const desktop = useHostDisplay(props.host).title
  // Why: the "Updated" note and call times only change on minute boundaries; pause while hidden.
  const now = useNow(60_000, props.connected && props.active)
  // The tab's first desktop appears in place; only a switch to another one fades in.
  const [initialHostId] = useState(props.host.id)
  const state = props.query.data

  if (!props.connected) {
    return (
      <UsageEmpty
        message={t('uika.usage.connectDesktop', 'Connect {{desktop}} to see its uika account.', {
          desktop
        })}
      />
    )
  }
  if (!state) {
    return props.query.isError ? (
      <MobileLoadErrorState error={props.query.error} onRetry={props.onRetry} />
    ) : (
      <MobileStateView loading title={t('uika.usage.loading', 'Loading uika usage…')} />
    )
  }
  if (state.kind === 'unsupported') {
    // Calm, with no action: the phone can't update this desktop's Uika for it.
    return (
      <MobileStateView
        icon={CircleArrowUp}
        title={t('uika.usage.updateTitle', 'Update Uika on {{desktop}}', { desktop })}
        message={t(
          'uika.usage.updateMessage',
          'This version of Uika can’t show its uika account on your phone yet.'
        )}
      />
    )
  }
  if (!state.usage.signedIn) {
    return (
      <MobileStateView
        icon={UserRoundX}
        title={t('uika.usage.signedOutTitle', 'Not signed in to uika on this computer')}
        message={t(
          'uika.usage.signedOutMessage',
          'Sign in on {{desktop}} under Settings › Uika account.',
          { desktop }
        )}
      />
    )
  }
  return (
    <Animated.View
      key={props.host.id}
      entering={reducedMotion || props.host.id === initialHostId ? undefined : FadeIn.duration(180)}
    >
      <UikaUsageReportView usage={state.usage} first={props.first} now={now} />
    </Animated.View>
  )
}

function UsageEmpty(props: { message: string }) {
  const t = useMobileTranslation()
  return (
    <MobileStateView
      icon={Gauge}
      title={t('home.usage.emptyTitle', 'No usage yet')}
      message={props.message}
    />
  )
}
