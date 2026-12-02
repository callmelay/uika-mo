import { Modal, Pressable, Text, View } from 'react-native'
import { UIKA_MOBILE_DOWNLOAD_PAGE_URL } from '../../../../src/shared/uika/uika-mobile-download'
import { useMobileTranslation } from '../../i18n/use-mobile-translation'
import { openExternalLink } from '../../platform/external-links/external-link'
import { pressedStyle, radii, spacing, type } from '../../theme/mobile-theme'
import { themedStyleSheet, useThemedStyles } from '../../theme/themed-styles'
import {
  dismissUikaInAppUpdate,
  reopenUikaInstaller,
  startUikaInAppUpdate,
  useUikaInAppUpdate
} from './uika-in-app-update'

function megabytes(bytes: number): string {
  return (bytes / 1048576).toFixed(1)
}

/** Progress and follow-up for an in-app APK update; mounted once at the app root. */
export function UikaInAppUpdateSheet(): React.JSX.Element | null {
  const t = useMobileTranslation()
  const styles = useThemedStyles(stylesSheet)
  const update = useUikaInAppUpdate()
  if (update.phase === 'idle') {
    return null
  }

  const percent =
    update.phase === 'downloading' && update.total > 0
      ? Math.min(100, Math.round((update.received / update.total) * 100))
      : null

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      <View style={styles.scrim}>
        <View style={styles.card}>
          {update.phase === 'downloading' ? (
            <>
              <Text style={styles.title}>
                {t('uika.inAppUpdate.downloading', 'Downloading Uika {{version}}', {
                  version: update.version
                })}
              </Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${percent ?? 0}%` }]} />
              </View>
              <Text style={styles.meta}>
                {update.total > 0
                  ? `${percent}% · ${megabytes(update.received)} / ${megabytes(update.total)} MB`
                  : `${megabytes(update.received)} MB`}
              </Text>
              <Text style={styles.body}>
                {t(
                  'uika.inAppUpdate.downloadingHint',
                  'Keep Uika open. The installer opens when the download finishes.'
                )}
              </Text>
            </>
          ) : null}

          {update.phase === 'installing' ? (
            <>
              <Text style={styles.title}>
                {t('uika.inAppUpdate.readyTitle', 'Uika {{version}} is ready to install', {
                  version: update.version
                })}
              </Text>
              <Text style={styles.body}>
                {t(
                  'uika.inAppUpdate.readyBody',
                  'Confirm in the system installer. The first time, Android asks you to allow Uika to install apps; allow it, then tap Install again.'
                )}
              </Text>
              <Pressable
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                onPress={reopenUikaInstaller}
              >
                <Text style={styles.primaryButtonText}>
                  {t('uika.inAppUpdate.install', 'Install')}
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                onPress={dismissUikaInAppUpdate}
              >
                <Text style={styles.secondaryButtonText}>
                  {t('uika.inAppUpdate.later', 'Later')}
                </Text>
              </Pressable>
            </>
          ) : null}

          {update.phase === 'failed' ? (
            <>
              <Text style={styles.title}>
                {t('uika.inAppUpdate.failedTitle', 'Update download failed')}
              </Text>
              <Text style={styles.body}>{update.message}</Text>
              <Pressable
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                onPress={() => void startUikaInAppUpdate()}
              >
                <Text style={styles.primaryButtonText}>
                  {t('uika.inAppUpdate.retry', 'Try again')}
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                onPress={() => {
                  dismissUikaInAppUpdate()
                  openExternalLink(UIKA_MOBILE_DOWNLOAD_PAGE_URL)
                }}
              >
                <Text style={styles.secondaryButtonText}>
                  {t('uika.inAppUpdate.openPage', 'Download in browser')}
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                onPress={dismissUikaInAppUpdate}
              >
                <Text style={styles.secondaryButtonText}>
                  {t('uika.inAppUpdate.close', 'Close')}
                </Text>
              </Pressable>
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  )
}

const stylesSheet = themedStyleSheet((colors) => ({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg
  },
  card: {
    backgroundColor: colors.bgPanel,
    borderRadius: radii.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.lg,
    gap: spacing.md
  },
  title: {
    ...type.detailTitle,
    color: colors.textPrimary
  },
  body: {
    ...type.body,
    color: colors.textSecondary
  },
  meta: {
    ...type.meta,
    color: colors.textSecondary
  },
  track: {
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.bgRaised,
    overflow: 'hidden'
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.accentBlue
  },
  primaryButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radii.control,
    backgroundColor: colors.textPrimary
  },
  primaryButtonText: {
    ...type.button,
    color: colors.bgBase
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radii.control,
    backgroundColor: colors.bgRaised
  },
  secondaryButtonText: {
    ...type.button,
    color: colors.textPrimary
  },
  pressed: pressedStyle
}))
