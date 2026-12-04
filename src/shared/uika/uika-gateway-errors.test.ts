import { describe, expect, it } from 'vitest'
import { classifyUikaGatewayError } from './uika-gateway-errors'
import { agentSessionFailureSentence } from '../agent-session/failures/agent-session-failure-words'
import {
  agentSessionFailureFact,
  providerDiagnostic
} from '../agent-session/failures/agent-session-failure'

// Real gateway words (new-api i18n catalogs and handlers, en / zh-CN / zh-TW), as agents report them.
const CASES: [string, string][] = [
  [
    'unexpected status 403 Forbidden: User has been banned (request id: 2026120321384060487619682), url: https://code.exgravity.ai/v1/responses',
    'banned'
  ],
  [
    'API Error: 403 {"error":{"message":"用户已被封禁 (request id: x)","type":"new_api_error"}}',
    'banned'
  ],
  ['使用者已被封禁', 'banned'],
  ['Insufficient user quota, remaining quota: ¥0.12', 'insufficientBalance'],
  ['预扣费额度失败, 用户剩余额度: ¥0.01, 需要预扣费额度: ¥0.30', 'insufficientBalance'],
  ['使用者額度不足，剩餘額度：¥0', 'insufficientBalance'],
  [
    '{"error":{"message":"x","type":"new_api_error","code":"insufficient_user_quota"}}',
    'insufficientBalance'
  ],
  ['unexpected status 401 Unauthorized: Invalid token (request id: abc)', 'invalidKey'],
  ['无效的令牌 (request id: abc)', 'invalidKey'],
  ['This token has no access to model gpt-6.2-sol', 'modelForbidden'],
  ['无权访问 vip 分组', 'modelForbidden'],
  [
    'No available channel for model gpt-6.2-sol under group default (distributor)',
    'modelUnavailable'
  ],
  ['分组 default 下模型 gpt-6.2-sol 无可用渠道（distributor）', 'modelUnavailable'],
  [
    'The model is temporarily unavailable. Please try again later or switch to another model.',
    'modelUnavailable'
  ],
  ['You have reached the request limit: maximum 60 requests in 1 minutes', 'rateLimited'],
  ['您已达到总请求数限制：1分钟内最多请求60次，包括失败次数', 'rateLimited'],
  ['user sensitive words detected: x', 'contentBlocked'],
  [
    'Failed to authenticate. API Error: 403 This request was blocked by content moderation. Please revise your input and try again. (request id: 20261204121707111260410826)',
    'contentBlocked'
  ],
  ['该请求未通过内容审核，请修改输入后重试。', 'contentBlocked'],
  [
    'Failed to authenticate. API Error: 403 该请求触发了内容安全策略，当前分组没有可处理的线路（不计费）。请求 ID：0205f644，可在控制台「安全记录」查看。 (request id: 2026120316435673)',
    'contentBlocked'
  ],
  ['此請求未通過內容審核，請修改輸入後再試。', 'contentBlocked'],
  ['unexpected status 401 Unauthorized: This token status is unavailable', 'invalidKey'],
  ['该令牌状态不可用', 'invalidKey'],
  [
    'Model claude-x has not been priced by the administrator yet. Please contact the site administrator to enable this model.',
    'modelUnavailable'
  ],
  ['分组 old 已被弃用', 'modelUnavailable'],
  [
    'The current group is at capacity. Please try again later, or upgrade your account for better service.',
    'upstreamFailed'
  ],
  ['当前分组上游负载已饱和，请稍后再试', 'upstreamFailed'],
  ['upstream error: do request failed', 'upstreamFailed']
]

describe('uika gateway refusals', () => {
  it('are told apart from the gateway words agents report', () => {
    for (const [text, kind] of CASES) {
      expect([text, classifyUikaGatewayError(text)?.kind]).toEqual([text, kind])
    }
  })

  it('leave other errors to the agent', () => {
    for (const text of [
      'Reconnecting... 5/5',
      'SyntaxError: Unexpected token < in JSON at position 0',
      'invalid token in expression',
      'stream disconnected before completion: request timed out'
    ]) {
      expect(classifyUikaGatewayError(text)).toBeNull()
    }
  })

  it('reword a Codex retry whose cause is the refusal', () => {
    const fact = agentSessionFailureFact('providerRetrying', {
      detail: providerDiagnostic('Reconnecting... 5/5', 'person'),
      retry: {
        status: 403,
        cause: 'unexpected status 403 Forbidden: User has been banned (request id: x)'
      }
    })
    expect(agentSessionFailureSentence(fact, 'row', { agentName: 'Codex' })).toContain('lay00411')
  })
})
