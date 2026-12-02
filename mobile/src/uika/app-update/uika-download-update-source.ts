import Constants from 'expo-constants'
import * as z from 'zod'
import {
  UIKA_MOBILE_APP_ID,
  UIKA_MOBILE_DOWNLOAD_PAGE_URL,
  UIKA_MOBILE_LATEST_MANIFEST_URL
} from '../../../../src/shared/uika/uika-mobile-download'
import type { AppUpdateCheckResult, AppUpdateSource } from '../../app-update/app-update-source'
import { isNewerReleaseVersion } from '../../app-update/app-update-source'

/** Built with the Uika identity (app.config.js), not the upstream Orca one. */
export const isUikaMobileBuild =
  Constants.expoConfig?.android?.package === UIKA_MOBILE_APP_ID ||
  Constants.expoConfig?.ios?.bundleIdentifier === UIKA_MOBILE_APP_ID

const latestManifestSchema = z.looseObject({ version: z.string() })

/** Asks the RainS3 manifest the release script publishes; the update link opens the download page. */
export function createUikaDownloadUpdateSource(fetchImpl: typeof fetch): AppUpdateSource {
  return {
    async check(installedVersion, signal): Promise<AppUpdateCheckResult> {
      // The bucket's CDN may hold an old copy; a per-check query string asks for the current one.
      const reply = await fetchImpl(`${UIKA_MOBILE_LATEST_MANIFEST_URL}?t=${Date.now()}`, {
        signal
      })
      if (!reply.ok) {
        throw new Error(`latest.json HTTP ${reply.status}`)
      }
      const { version } = latestManifestSchema.parse(await reply.json())
      return isNewerReleaseVersion(version, installedVersion)
        ? { kind: 'available', version, url: UIKA_MOBILE_DOWNLOAD_PAGE_URL }
        : { kind: 'current' }
    }
  }
}
