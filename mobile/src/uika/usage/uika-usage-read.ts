import * as z from 'zod'
import {
  UIKA_USAGE_READ_METHOD,
  type UikaMobileUsage
} from '../../../../src/shared/uika/uika-mobile-usage-contract'
import { salvagingArray } from '../../../../src/shared/validation/zod-salvage'
import { isMobileMethodUnavailableError } from '../../transport/rpc/mobile-method-unavailable'
import { bindDeferredRpcOperation, defineRpcOperation } from '../../transport/rpc/rpc-operation'
import { rpcResultVariant } from '../../transport/rpc/rpc-operation-result-reader'
import type { UnvalidatedRpcRequestPort } from '../../transport/rpc/unvalidated-rpc-request-port'
import type { RpcResponse } from '../../transport/rpc/rpc-wire-types'

// Uika fork: the desktop's uika account, read over the paired channel; the gateway key stays there.

const bucket = {
  requests: z.number(),
  inputTokens: z.number(),
  outputTokens: z.number(),
  cacheReadTokens: z.number(),
  cacheWriteTokens: z.number()
}

const callSchema = z.looseObject({
  id: z.string(),
  at: z.number(),
  model: z.string(),
  effort: z.string().nullable(),
  endpoint: z.string().nullable(),
  stream: z.boolean(),
  inputTokens: z.number(),
  outputTokens: z.number(),
  cacheReadTokens: z.number(),
  cacheWriteTokens: z.number(),
  hitRate: z.number().nullable(),
  cost: z.number().nullable(),
  currency: z.string().nullable(),
  firstTokenMs: z.number().nullable(),
  totalSeconds: z.number().nullable(),
  tokensPerSecond: z.number().nullable(),
  failed: z.boolean(),
  error: z.string().optional()
})

// One unreadable row drops alone, so the rest of the report still shows.
const reportSchema = z.looseObject({
  source: z.enum(['stat', 'logs']),
  days: z.number(),
  allTime: z.looseObject(bucket),
  today: z.looseObject(bucket),
  daily: salvagingArray(z.looseObject({ day: z.string(), ...bucket })),
  models: salvagingArray(z.looseObject({ model: z.string(), ...bucket })),
  calls: salvagingArray(callSchema),
  callsTruncated: z.boolean(),
  fetchedAt: z.number(),
  warning: z.string().nullable()
})

const uikaMobileUsageSchema = z.looseObject({
  signedIn: z.boolean(),
  account: z.string().nullable(),
  balance: z
    .looseObject({
      amount: z.string().nullable(),
      currency: z.string().nullable(),
      display: z.string()
    })
    .nullable(),
  usage: reportSchema.nullable(),
  error: z.string().nullable()
})

const uikaUsageRead = bindDeferredRpcOperation(
  defineRpcOperation({
    name: 'uika.usage.read',
    method: UIKA_USAGE_READ_METHOD,
    acceptance: 'require-result-or-throw',
    barrier: 'after-caller-barrier',
    read: rpcResultVariant('uika-usage', uikaMobileUsageSchema)
  })
)

/** A desktop from before this method is a state to show, not an error. */
export type UikaUsageState = { kind: 'unsupported' } | { kind: 'read'; usage: UikaMobileUsage }

export function interpretUikaUsageReply(reply: RpcResponse): UikaUsageState {
  if (!reply.ok && isMobileMethodUnavailableError(reply.error.code, reply.error.message)) {
    return { kind: 'unsupported' }
  }
  return { kind: 'read', usage: uikaUsageRead.interpret(reply) }
}

/** `force` asks the desktop to re-read the gateway; it still decides how often it does. */
export async function readUikaUsage(
  client: UnvalidatedRpcRequestPort,
  force: boolean
): Promise<UikaUsageState> {
  return interpretUikaUsageReply(await uikaUsageRead.request(client, force ? { force } : {}))
}
