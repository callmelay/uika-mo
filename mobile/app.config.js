// Bare expo-notifications defaults to sandbox entitlements while non-dev push-token.ts reports production, silently losing TestFlight/App Store pushes.
// Derive APNs mode from release workflow env; Expo still supplies app.json, including Fastlane version/buildNumber rewrites, for everything else.
const APS_ENVIRONMENT =
  process.env.ORCA_IOS_APS_ENVIRONMENT === 'production' ? 'production' : 'development'

// Uika builds set these so app.json stays identical to upstream; Orca's Firebase file only matches Orca packages.
const UIKA_ANDROID_PACKAGE = process.env.UIKA_ANDROID_PACKAGE?.trim()
const UIKA_IOS_BUNDLE_ID = process.env.UIKA_IOS_BUNDLE_ID?.trim()
const UIKA_APP_NAME = process.env.UIKA_APP_NAME?.trim()

module.exports = ({ config }) => ({
  ...config,
  name: UIKA_APP_NAME || config.name,
  android: UIKA_ANDROID_PACKAGE
    ? { ...config.android, package: UIKA_ANDROID_PACKAGE, googleServicesFile: undefined }
    : config.android,
  // `expo run` installs a dev-client build cached for the current native fingerprint instead of
  // rebuilding; scripts/native-client.mjs populates the cache.
  buildCacheProvider: { plugin: './scripts/native-build-cache.cjs' },
  ios: {
    ...config.ios,
    ...(UIKA_IOS_BUNDLE_ID
      ? { bundleIdentifier: UIKA_IOS_BUNDLE_ID, googleServicesFile: undefined }
      : {}),
    entitlements: { ...config.ios?.entitlements, 'aps-environment': APS_ENVIRONMENT }
  },
  plugins: (config.plugins ?? []).map((plugin) =>
    plugin === 'expo-notifications'
      ? [
          'expo-notifications',
          {
            enableBackgroundRemoteNotifications: true,
            mode: APS_ENVIRONMENT,
            icon: './assets/notification-icon.png'
          }
        ]
      : plugin
  )
})
