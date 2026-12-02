import { z } from 'zod'
import { lazyZodSchema } from '../schema/lazy-zod-schema'
import type { UikaBalance } from './uika-account-types'
import type { UikaUsageReport } from './uika-usage-types'

/** Uika fork: a paired phone reads the desktop's uika account through it; the sk- key never leaves the desktop. */
export const UIKA_USAGE_READ_METHOD = 'uika.usage.read'

/** Newest calls one reply carries, so the encrypted frame stays small. */
export const UIKA_MOBILE_USAGE_CALLS = 50

export const UikaUsageReadParams = lazyZodSchema(() =>
  z.object({
    /** Re-read the gateway now; the desktop still rate-limits how often a phone may. */
    force: z.boolean().optional()
  })
)

export type UikaMobileUsage = {
  /** False on a host with no uika key: signed out, or a server that never holds one. */
  signedIn: boolean
  account: string | null
  balance: UikaBalance | null
  usage: UikaUsageReport | null
  /** Why usage is missing, in the desktop's words. */
  error: string | null
}

export const UIKA_MOBILE_USAGE_SIGNED_OUT: UikaMobileUsage = {
  signedIn: false,
  account: null,
  balance: null,
  usage: null,
  error: null
}
