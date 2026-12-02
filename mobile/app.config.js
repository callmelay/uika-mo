// Bare expo-notifications defaults to sandbox entitlements while non-dev push-token.ts reports production, silently losing TestFlight/App Store pushes.
// Derive APNs mode from release workflow env; Expo still supplies app.json, including Fastlane version/buildNumber rewrites, for everything else.
const APS_ENVIRONMENT =
  process.env.ORCA_IOS_APS_ENVIRONMENT === 'production' ? 'production' : 'development'

// Uika builds set these so app.json stays identical to upstream; Orca's Firebase file only matches Orca packages.
const UIKA_ANDROID_PACKAGE = process.env.UIKA_ANDROID_PACKAGE?.trim()
const UIKA_IOS_BUNDLE_ID = process.env.UIKA_IOS_BUNDLE_ID?.trim()
const UIKA_APP_NAME = process.env.UIKA_APP_NAME?.trim()
const UIKA_BUILD = Boolean(UIKA_ANDROID_PACKAGE || UIKA_IOS_BUNDLE_ID)
// Uika keeps its own version line (uika-app-version.json) so upstream bumps to app.json never move it.
const UIKA_VERSION = UIKA_BUILD ? require('./uika-app-version.json').expo : null
const UIKA_ICON_BACKGROUND = '#FFFDF7'
const NOTIFICATION_ICON = UIKA_BUILD
  ? './assets/uika/notification-icon.png'
  : './assets/notification-icon.png'

function uikaSplashPlugin(plugin) {
  if (!UIKA_BUILD || !Array.isArray(plugin) || plugin[0] !== 'expo-splash-screen') {
    return plugin
  }
  return ['expo-splash-screen', { ...plugin[1], image: './assets/uika/splash-icon.png' }]
}

// Release builds minify; local Expo modules are kept by name like the upstream ones in app.json.
function uikaBuildPropertiesPlugin(plugin) {
  if (!UIKA_BUILD || !Array.isArray(plugin) || plugin[0] !== 'expo-build-properties') {
    return plugin
  }
  const android = plugin[1]?.android ?? {}
  const keep = '-keep class expo.modules.uikaapkinstaller.** { *; }'
  return [
    'expo-build-properties',
    {
      ...plugin[1],
      android: {
        ...android,
        extraProguardRules: [android.extraProguardRules, keep].filter(Boolean).join('\n')
      }
    }
  ]
}

// Permission prompts and their translations name the product; Uika builds say Uika without editing upstream files.
function uikaCopy(value) {
  if (!UIKA_BUILD) {
    return value
  }
  if (typeof value === 'string') {
    return value.replace(/\bOrca\b/g, 'Uika')
  }
  if (Array.isArray(value)) {
    return value.map(uikaCopy)
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, uikaCopy(item)]))
  }
  return value
}

function uikaLocales(locales) {
  if (!UIKA_BUILD || !locales) {
    return locales
  }
  return Object.fromEntries(
    Object.entries(locales).map(([language, file]) => [
      language,
      uikaCopy(typeof file === 'string' ? require(file) : file)
    ])
  )
}

module.exports = ({ config }) => ({
  ...config,
  name: UIKA_APP_NAME || config.name,
  locales: uikaLocales(config.locales),
  ...(UIKA_BUILD
    ? {
        version: UIKA_VERSION.version,
        icon: './assets/uika/icon.png',
        splash: { ...config.splash, image: './assets/uika/splash-icon.png' },
        web: { ...config.web, favicon: './assets/uika/favicon.png' }
      }
    : {}),
  android: {
    ...config.android,
    ...(UIKA_ANDROID_PACKAGE
      ? { package: UIKA_ANDROID_PACKAGE, googleServicesFile: undefined }
      : {}),
    ...(UIKA_BUILD
      ? {
          versionCode: UIKA_VERSION.android.versionCode,
          adaptiveIcon: {
            ...config.android?.adaptiveIcon,
            foregroundImage: './assets/uika/adaptive-icon.png',
            backgroundColor: UIKA_ICON_BACKGROUND
          },
          // In-app updates hand the downloaded APK to the system installer (modules/uika-apk-installer).
          permissions: [
            ...(config.android?.permissions ?? []),
            'android.permission.REQUEST_INSTALL_PACKAGES'
          ]
        }
      : {})
  },
  // `expo run` installs a dev-client build cached for the current native fingerprint instead of
  // rebuilding; scripts/native-client.mjs populates the cache.
  buildCacheProvider: { plugin: './scripts/native-build-cache.cjs' },
  ios: {
    ...config.ios,
    ...(UIKA_IOS_BUNDLE_ID
      ? { bundleIdentifier: UIKA_IOS_BUNDLE_ID, googleServicesFile: undefined }
      : {}),
    ...(UIKA_BUILD
      ? {
          buildNumber: String(UIKA_VERSION.android.versionCode),
          icon: './assets/uika/icon.png',
          infoPlist: uikaCopy(config.ios?.infoPlist)
        }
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
            icon: NOTIFICATION_ICON
          }
        ]
      : uikaCopy(uikaBuildPropertiesPlugin(uikaSplashPlugin(plugin)))
  )
})
