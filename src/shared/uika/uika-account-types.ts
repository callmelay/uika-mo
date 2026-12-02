/** Uika account: browser sign-in to the uika site, then the gateway key drives the agents. */

/** Main → renderer: the account status changed (e.g. a new balance after a reply or a recharge). */
export const UIKA_ACCOUNT_STATUS_CHANGED_CHANNEL = 'uikaAccount:statusChanged'

export type UikaBalance = {
  /** Formatted amount, e.g. "12.34"; null when the token has unlimited quota. */
  amount: string | null
  /** ISO currency code (CNY / USD), or null for token counts and custom currencies. */
  currency: string | null
  /** Display text with symbol, e.g. "¥12.34". */
  display: string
}

export type UikaAccountStatus = {
  signedIn: boolean
  /** Account label the site sent back (user name / email), if any. */
  account: string | null
  /** Text models first, then media models, exactly as the gateway lists them. */
  models: string[]
  mediaModels: string[]
  modelsFetchedAt: number | null
  balance: UikaBalance | null
  /** A browser sign-in is waiting for the user to approve on the site. */
  signingIn: boolean
  /** Last sign-in / refresh problem, in user-facing words. */
  error: string | null
  gatewayOrigin: string
  siteOrigin: string
}

export type UikaSignInResult = {
  status: UikaAccountStatus
  /** The URL that was opened, so the UI can offer "copy link" when no browser opens. */
  authUrl: string | null
}
