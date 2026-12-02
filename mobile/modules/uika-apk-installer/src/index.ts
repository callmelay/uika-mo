import { requireOptionalNativeModule } from 'expo-modules-core'

export type UikaApkInstallerModule = {
  /** Opens the system installer for a downloaded APK given as a content:// URI. */
  installApk(contentUri: string): void
}

/** Null off Android and in a binary built before the module existed. */
export const UikaApkInstaller =
  requireOptionalNativeModule<UikaApkInstallerModule>('UikaApkInstaller')
