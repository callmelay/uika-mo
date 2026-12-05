// Uika fork: the uika gateway's own refusals (new-api), read from an agent's error text and said
// the way a Uika user can act on. Wording follows the gateway's en / zh-CN / zh-TW catalogs; the
// gateway answers in the user's site language, else the request's Accept-Language, else its default.

export const UIKA_SUPPORT_WECHAT = 'lay00411'

export type UikaGatewayErrorKind =
  | 'banned'
  | 'insufficientBalance'
  | 'invalidKey'
  | 'modelForbidden'
  | 'modelUnavailable'
  | 'rateLimited'
  | 'contentBlocked'
  | 'upstreamFailed'

export type UikaGatewayErrorAction = 'contactSupport' | 'recharge' | 'signIn'

export type UikaGatewayError = {
  kind: UikaGatewayErrorKind
  /** What the user reads instead of the gateway's own words. */
  message: string
  action: UikaGatewayErrorAction | null
}

type Rule = {
  kind: UikaGatewayErrorKind
  pattern: RegExp
  message: string
  action?: UikaGatewayErrorAction
}

// First match wins: an account problem outranks what the request asked for.
const RULES: readonly Rule[] = [
  {
    kind: 'banned',
    pattern: /user has been banned|用户已被封禁|使用者已被封禁/i,
    message: `你的 Uika 账号已被停用，请添加客服微信 ${UIKA_SUPPORT_WECHAT} 处理`,
    action: 'contactSupport'
  },
  {
    kind: 'insufficientBalance',
    pattern:
      /insufficient_user_quota|pre_consume_token_quota_failed|insufficient user quota|not enough quota to pre-consume|subscription quota is insufficient|用户额度不足|预扣费额度失败|订阅额度不足|使用者額度不足|預扣費額度失敗|訂閱額度不足/i,
    message: 'Uika 余额不足，充值后即可继续使用',
    action: 'recharge'
  },
  {
    // Expired, used-up, disabled and deleted keys all answer `Invalid token`.
    kind: 'invalidKey',
    pattern:
      /invalid token \(request id|token not provided|token status is unavailable|无效的令牌|無效的令牌|未提供令牌|令牌状态不可用|令牌狀態不可用/i,
    message: 'Uika 登录已失效，请重新登录 Uika 账户',
    action: 'signIn'
  },
  {
    kind: 'modelForbidden',
    pattern:
      /has no access to (?:model|any models)|no permission to access (?:group|this group)|无权访问(?:模型|任何模型|该分组)|无权访问 .{1,40} 分组|無權存取(?:模型|任何模型|該分組)/i,
    message: '你的 Uika 账户不能使用这个模型，请换一个模型'
  },
  {
    // The second phrase is what the gateway says in place of an upstream's own billing text.
    kind: 'modelUnavailable',
    pattern:
      /no available channel for model|model is temporarily unavailable\. please try again later or switch to another model|has not been priced by the administrator|group \S+ has been deprecated|无可用渠道|無可用管道|价格尚未由管理员配置|價格尚未由管理員設定|分组 \S+ 已被弃用|分組 \S+ 已被棄用/i,
    message: '这个模型暂时不可用，请稍后再试或换一个模型'
  },
  {
    kind: 'rateLimited',
    pattern:
      /you have reached the (?:total )?request limit|您已达到(?:总)?请求数限制|您已達到(?:總)?請求數限制/i,
    message: '请求太频繁，请稍等片刻再发送'
  },
  {
    kind: 'contentBlocked',
    // Claude Code reports this 403 as "Failed to authenticate", so it must win over that.
    pattern:
      /sensitive words detected|sensitive_words_detected|blocked by content moderation|content_moderation_blocked|未通过内容审核|未通過內容審核|触发了内容安全策略|觸發了內容安全策略/i,
    message: '这条消息触发了内容安全拦截，请修改后再发送'
  },
  {
    kind: 'upstreamFailed',
    pattern:
      /upstream error: do request failed|group is at capacity|upstream of the current group is at capacity|failed to get token info|负载已饱和|負載已飽和|获取令牌信息失败|獲取令牌資訊失敗/i,
    message: 'Uika 服务暂时繁忙，请稍后重试'
  }
]

/** The gateway refusal named in these texts (an agent's error, its retry cause), or null. */
export function classifyUikaGatewayError(
  ...texts: readonly (string | null | undefined)[]
): UikaGatewayError | null {
  const text = texts.filter(Boolean).join('\n')
  if (!text) {
    return null
  }
  const rule = RULES.find((candidate) => candidate.pattern.test(text))
  return rule ? { kind: rule.kind, message: rule.message, action: rule.action ?? null } : null
}

/** A chat failure row's gateway refusal; an Orca stop row keeps its own words. */
export function classifyUikaGatewayFailure(
  failure: { detail?: { text?: string }; retry?: { cause?: string } } | null | undefined,
  orcaStopped: boolean
): UikaGatewayError | null {
  return failure && !orcaStopped
    ? classifyUikaGatewayError(failure.detail?.text, failure.retry?.cause)
    : null
}
