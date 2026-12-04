// Uika fork: Douyin's official open CLI (douyin-open-cli). Uika installs it with Douyin's own
// installer, keeps it current, and signs in with a QR code scanned in the Douyin app; agents then use
// it through the skill that installer places in ~/.agents/skills.

export const UIKA_DOUYIN_CHANGED_CHANNEL = 'uikaDouyin:changed'

export type UikaDouyinAuth =
  /** Not read yet, or the CLI could not tell. */
  | { state: 'unknown' }
  | { state: 'signedOut' }
  /** Signed in before; Douyin wants a new scan (a sign-in lasts one day). */
  | { state: 'expired' }
  | { state: 'signedIn'; expiresAt: string | null }

/** A sign-in QR waiting to be scanned in the Douyin app. */
export type UikaDouyinLogin = {
  qrDataUrl: string
  /** The page the QR encodes; opened inside the Douyin app it signs in without scanning. */
  verificationUrl: string | null
  expiresAt: string | null
}

export type UikaDouyinBusy = 'installing' | 'updating' | 'signingOut'

export type UikaDouyinState = {
  /** Douyin ships a build for this computer. */
  supported: boolean
  installed: boolean
  version: string | null
  /** Newer than `version` when an update is waiting; null until checked. */
  latestVersion: string | null
  busy: UikaDouyinBusy | null
  auth: UikaDouyinAuth
  login: UikaDouyinLogin | null
  error: string | null
}
