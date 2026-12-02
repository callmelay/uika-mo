// Uika fork: where the phone app is downloaded from (RainS3), shared by the desktop's download QR and the phone's updater.
export const UIKA_MOBILE_DOWNLOAD_BASE_URL = 'https://uika-agent.cn-nb1.rains3.com/uika-mobile'
/** Landing page: picks the APK on Android, explains iOS availability elsewhere. */
export const UIKA_MOBILE_DOWNLOAD_PAGE_URL = `${UIKA_MOBILE_DOWNLOAD_BASE_URL}/index.html`
/** Written by the release script: { version, versionCode, apk, sha256, size, publishedAt }. */
export const UIKA_MOBILE_LATEST_MANIFEST_URL = `${UIKA_MOBILE_DOWNLOAD_BASE_URL}/latest.json`
export const UIKA_MOBILE_APP_ID = 'ai.exgravity.uika'
