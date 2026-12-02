/** Which company a uika gateway model id belongs to, for grouping model lists. */

export type UikaModelProvider = {
  id: string
  label: string
}

const PROVIDERS: { provider: UikaModelProvider; match: RegExp }[] = [
  {
    provider: { id: 'anthropic', label: 'Anthropic Claude' },
    // Claude CLI also lists bare aliases (opus, sonnet[1m], ...).
    match: /^((anthropic\/)?claude|(opus|sonnet|haiku|fable)(\[1m\])?$)/
  },
  {
    provider: { id: 'openai', label: 'OpenAI' },
    match: /^(openai\/)?(gpt|o[1-9](-|$)|chatgpt|codex|text-embedding|dall-e)/
  },
  {
    provider: { id: 'google', label: 'Google Gemini' },
    match: /^(google\/)?(gemini|gemma|imagen|veo|nano-banana)/
  },
  { provider: { id: 'deepseek', label: 'DeepSeek' }, match: /^(deepseek\/)?deepseek/ },
  { provider: { id: 'xai', label: 'xAI Grok' }, match: /^(x-ai\/|xai\/)?grok/ },
  { provider: { id: 'qwen', label: '阿里通义 Qwen' }, match: /^(qwen\/|alibaba\/)?(qwen|qwq|wan)/ },
  {
    provider: { id: 'zhipu', label: '智谱 GLM' },
    match: /^(zhipu\/|z-ai\/)?(glm|chatglm|cogview|cogvideo)/
  },
  {
    provider: { id: 'moonshot', label: 'Moonshot Kimi' },
    match: /^(moonshot(ai)?\/)?(kimi|moonshot)/
  },
  {
    provider: { id: 'bytedance', label: '字节 豆包 / Seed' },
    match: /^(bytedance\/|volcengine\/)?(doubao|seed|jimeng)/
  },
  { provider: { id: 'minimax', label: 'MiniMax' }, match: /^(minimax\/)?(minimax|abab|hailuo)/ },
  { provider: { id: 'kling', label: '可灵 Kling' }, match: /^(kuaishou\/)?kling/ },
  {
    provider: { id: 'mistral', label: 'Mistral' },
    match: /^(mistral(ai)?\/)?(mistral|codestral|devstral|magistral)/
  },
  { provider: { id: 'meta', label: 'Meta Llama' }, match: /^(meta(-llama)?\/)?llama/ },
  { provider: { id: 'midjourney', label: 'Midjourney' }, match: /^midjourney|^mj[-_]/ },
  { provider: { id: 'flux', label: 'Black Forest Flux' }, match: /^(black-forest-labs\/)?flux/ }
]

export const UIKA_OTHER_PROVIDER: UikaModelProvider = { id: 'other', label: '其他' }

export function uikaModelProvider(modelId: string): UikaModelProvider {
  const id = modelId.trim().toLowerCase()
  return PROVIDERS.find(({ match }) => match.test(id))?.provider ?? UIKA_OTHER_PROVIDER
}

/** Groups in a stable provider order (the order above), models keep their gateway order. */
export function groupUikaModelsByProvider(
  modelIds: readonly string[]
): { provider: UikaModelProvider; models: string[] }[] {
  const groups = new Map<string, { provider: UikaModelProvider; models: string[] }>()
  for (const modelId of modelIds) {
    const provider = uikaModelProvider(modelId)
    const group = groups.get(provider.id) ?? { provider, models: [] }
    group.models.push(modelId)
    groups.set(provider.id, group)
  }
  const order = [...PROVIDERS.map(({ provider }) => provider.id), UIKA_OTHER_PROVIDER.id]
  return [...groups.values()].sort(
    (a, b) => order.indexOf(a.provider.id) - order.indexOf(b.provider.id)
  )
}
