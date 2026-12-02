import { useSyncExternalStore } from 'react'
import { Platform } from 'react-native'
import * as LegacyFileSystem from 'expo-file-system/legacy'
import * as z from 'zod'
import { UikaApkInstaller } from '../../../modules/uika-apk-installer/src'
import { UIKA_MOBILE_LATEST_MANIFEST_URL } from '../../../../src/shared/uika/uika-mobile-download'
import { isUikaMobileBuild } from './uika-download-update-source'

export type UikaInAppUpdateState =
  | { readonly phase: 'idle' }
  | {
      readonly phase: 'downloading'
      readonly version: string
      readonly received: number
      readonly total: number
    }
  | { readonly phase: 'installing'; readonly version: string }
  | { readonly phase: 'failed'; readonly version: string | null; readonly message: string }

/** Uika Android builds download the APK themselves and hand it to the system installer. */
export const canUpdateUikaInApp =
  isUikaMobileBuild && Platform.OS === 'android' && UikaApkInstaller !== null

const manifestSchema = z.looseObject({
  version: z.string(),
  apk: z.string().url(),
  size: z.number().int().positive().optional()
})

let state: UikaInAppUpdateState = { phase: 'idle' }
let lastContentUri: string | null = null
const listeners = new Set<() => void>()

function setState(next: UikaInAppUpdateState): void {
  state = next
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useUikaInAppUpdate(): UikaInAppUpdateState {
  return useSyncExternalStore(subscribe, () => state)
}

export function dismissUikaInAppUpdate(): void {
  if (state.phase !== 'downloading') {
    setState({ phase: 'idle' })
  }
}

/** Reopens the installer for the APK already downloaded (the user backed out, or first had to allow installs). */
export function reopenUikaInstaller(): void {
  if (lastContentUri && UikaApkInstaller) {
    UikaApkInstaller.installApk(lastContentUri)
  }
}

/** Downloads the newest APK named by latest.json and opens the system installer; progress goes to the store. */
export async function startUikaInAppUpdate(): Promise<void> {
  if (state.phase === 'downloading' || !UikaApkInstaller || !LegacyFileSystem.cacheDirectory) {
    return
  }
  let version: string | null = null
  try {
    const reply = await fetch(`${UIKA_MOBILE_LATEST_MANIFEST_URL}?t=${Date.now()}`)
    if (!reply.ok) {
      throw new Error(`latest.json HTTP ${reply.status}`)
    }
    const manifest = manifestSchema.parse(await reply.json())
    version = manifest.version
    setState({ phase: 'downloading', version, received: 0, total: manifest.size ?? 0 })

    // One APK at a time: clear older downloads so the cache never holds several 50 MB files.
    const folder = `${LegacyFileSystem.cacheDirectory}uika-update/`
    await LegacyFileSystem.deleteAsync(folder, { idempotent: true })
    await LegacyFileSystem.makeDirectoryAsync(folder, { intermediates: true })
    const target = `${folder}uika-mobile-${manifest.version}.apk`
    const download = LegacyFileSystem.createDownloadResumable(
      manifest.apk,
      target,
      {},
      ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
        setState({
          phase: 'downloading',
          version: manifest.version,
          received: totalBytesWritten,
          total: totalBytesExpectedToWrite > 0 ? totalBytesExpectedToWrite : (manifest.size ?? 0)
        })
      }
    )
    const result = await download.downloadAsync()
    if (!result || result.status !== 200) {
      throw new Error(`download HTTP ${result?.status ?? 'aborted'}`)
    }
    // A cut-off download would make the installer report a corrupt package; catch it here instead.
    const info = await LegacyFileSystem.getInfoAsync(target)
    if (!info.exists || (manifest.size !== undefined && info.size !== manifest.size)) {
      throw new Error('incomplete download')
    }
    lastContentUri = await LegacyFileSystem.getContentUriAsync(target)
    setState({ phase: 'installing', version: manifest.version })
    UikaApkInstaller.installApk(lastContentUri)
  } catch (error) {
    setState({
      phase: 'failed',
      version,
      message: error instanceof Error ? error.message : String(error)
    })
  }
}
