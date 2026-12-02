// Uika fork: in-app top-up through the gateway's desktop routes (/api/usage/token/opcpay/*),
// authenticated by the Uika key. Alipay (一人付): pick a plan → pay by scanning the QR code →
// the paid points are redeemed into the account balance (1 point = ¥1).

export type UikaRechargePlan = {
  sku_id: string
  name: string
  price: string
  currency: string
  /** Points the plan adds; redeemed 1:1 into the balance. */
  points: number
  credits: number
}

export type UikaRechargeState = {
  available: boolean
  unavailable_reason: string
  features: {
    purchase: boolean
    entitlement: boolean
    redeem: boolean
    transaction_status: boolean
  }
  plans: UikaRechargePlan[]
  /** Paid points not yet moved into the balance. */
  points: { remaining: number; total: number; used: number; as_of_time?: string } | null
  pending_redeems: number
}

export type UikaRechargePurchase = {
  id: string
  name: string
  price: string
  points: number
  purchase_url: string
  purchase_qr_code: string
  expire_time?: string
}

export type UikaRechargePaymentStatus = 'PAID' | 'PENDING' | 'REFUNDED' | 'UNKNOWN'

/** A gateway answer: the data on success, or what went wrong (HTTP status and the server's code). */
export type UikaRechargeResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number | null; code: string | null; message: string }
