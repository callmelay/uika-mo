// Uika fork: what each release changed, shown once after the app updates (newest first).
// Every published version needs an entry: config/scripts/uika/bump-version.mjs refuses to publish
// a version that has none.

/** Where a spotlight's button takes the user; the popup maps each to a navigation. */
export type UikaReleaseSpotlightTarget = 'douyin-settings'

/** A new feature the popup shows first, with a button that takes the user straight to it. */
export type UikaReleaseSpotlight = {
  title: string
  body: string
  action: { label: string; target: UikaReleaseSpotlightTarget }
}

export type UikaReleaseNote = {
  version: string
  date: string
  spotlight?: UikaReleaseSpotlight
  improved?: readonly string[]
  fixed?: readonly string[]
}

export type UikaWhatsNew = {
  version: string
  notes: readonly UikaReleaseNote[]
}

export const UIKA_RELEASE_NOTES: readonly UikaReleaseNote[] = [
  {
    version: '1.5.18',
    date: '2026-12-05',
    improved: [
      '侧边栏「自定义你的卡片」提示和卡片显示选项改为中文',
      '抖音集成的说明更新：复盘作品数据、读评论、提取口播文案、管理 AI 分身'
    ]
  },
  {
    version: '1.5.17',
    date: '2026-12-05',
    improved: [
      '同步上游 Orca 最新版（近 900 项更新）',
      '排队的消息可以「全部发送」；点发送后，转圈旁会显示正在等哪个智能体',
      '排队消息可以各自指定智能体和设置，切换智能体不再暂停整个队列',
      '推理强度改为滑块调节',
      '用量限制恢复后，智能体继续使用原来的模型',
      'Claude 的模型列表在网关模型变化后自动刷新',
      '机器人「需要你」的事项全部出现在未读里，回复里的事项链接可以直接打开',
      '手机端：在列表上直接回答「需要你」，App 图标角标计入待处理数量，回到 App 和重连更快',
      '补全大量简体中文界面翻译；Git 对比能正确显示 GBK 等旧编码文件里的中文',
      '应用更新下载更稳，网速慢也能下完；文件浏览器可同时按文件名和内容搜索',
      '后台的 git 和历史记录处理更少，整体更流畅'
    ],
    fixed: [
      'Windows 上保留运行的对话在重启或更新后重新连接更可靠，不会再起第二个智能体',
      'Windows 上一处可能导致 Uika 闪退的问题',
      'Windows 终端：重新连接后 Ctrl+Enter 失效、带引号的 cmd 启动命令执行不对、识别不到 Scoop 安装的 Git Bash',
      '切换标签页后聊天图片消失；复制消息时带出多余空行'
    ]
  },
  {
    version: '1.5.16',
    date: '2026-12-04',
    spotlight: {
      title: '新功能：让智能体帮你运营抖音',
      body: '一键安装抖音官方开放 CLI，扫码登录后，Claude、Codex、Gemini 就能帮你复盘作品数据、读评论、提取口播文案，还能管理 AI 分身。',
      action: { label: '去设置抖音', target: 'douyin-settings' }
    },
    improved: ['更新提示里新增功能引导，一键直达新功能的设置']
  },
  {
    version: '1.5.15',
    date: '2026-12-04',
    improved: [
      '新增抖音集成：在 设置 → 集成 → 内容平台 一键安装抖音官方开放 CLI 并扫码登录，让智能体帮你复盘作品、读评论、管理 AI 分身',
      'Gemini 也能使用你自己安装的技能（skills）'
    ],
    fixed: ['新对话自动命名失败、提示「Claude could not be started」的问题']
  },
  {
    version: '1.5.14',
    date: '2026-12-04',
    fixed: [
      '消息被内容审核拦截时，错误显示成「Claude 尚未登录」的问题，现在会直接提示修改后再发送',
      '令牌不可用、模型未开放、线路繁忙等情况也会说清楚原因和怎么办'
    ]
  },
  {
    version: '1.5.13',
    date: '2026-12-04',
    improved: ['Gemini 对话切换权限模式（询问 / 自动编辑 / 完全访问）更可靠'],
    fixed: ["电脑重启或 Uika 异常退出后，原来的对话发消息提示「couldn't restart」、无法继续的问题"]
  },
  {
    version: '1.5.12',
    date: '2026-12-04',
    improved: [
      '对话出错时说清楚原因和怎么办：账号停用、余额不足、登录失效、模型不可用、请求太频繁等，并提供「充值」「重新登录」「复制客服微信」按钮',
      'Codex 模型列表直接列出全部模型，不再把旧版本折叠进「更多模型」',
      '新安装的 Uika 默认使用深色主题，可在 设置 → 外观 中切换',
      '移除 ego lite 网页助手及其 ego-browser 技能'
    ]
  },
  {
    version: '1.5.11',
    date: '2026-12-04',
    improved: [
      '侧边栏工作区卡片全新设计，信息一眼看清',
      '聊天的模型按钮更简洁：只显示智能体图标、模型和推理强度',
      '模型选择列表只显示模型名，同名模型会标出来源',
      '对话内查找覆盖整段历史，长对话也能找到',
      '输入建议旁新增 Tab 徽标，点一下即可采纳',
      '智能体回复中途发消息时，按钮明确显示「中断并发送」',
      '转交的命令输出默认折叠，多文件改动的文件名显示为标题',
      '生成 PR 时用骨架屏代替转圈，Claude 用量说明收进 ⓘ 图标',
      '批量删除工作区更快',
      '仓库较多时后台 git 扫描更少，CPU 占用更低',
      '机器人和多智能体协作不再因数据库查询卡顿，Codex 历史导入更快'
    ],
    fixed: [
      "停止或闲置回收智能体后再发消息，提示「Uika can't reach this chat's agent」、对话无法继续的问题",
      '切换标签页时，已显示的回复不再重播渐显动画',
      '机器人对话的标签页切到后台或前台后，侧边栏会及时刷新',
      '「已置顶」的折叠箭头挪到标题旁，空的项目分组留在所属主机下'
    ]
  },
  {
    version: '1.5.10',
    date: '2026-12-04',
    fixed: ['升级后自动恢复的 Codex 对话提示「尚未登录」、发消息一直超时重连的问题']
  }
]

function parseVersion(version: string): number[] | null {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version.trim())
  return match ? match.slice(1).map(Number) : null
}

export function compareUikaVersions(a: string, b: string): number {
  const va = parseVersion(a) ?? [0, 0, 0]
  const vb = parseVersion(b) ?? [0, 0, 0]
  return va[0] - vb[0] || va[1] - vb[1] || va[2] - vb[2]
}

/** Notes newer than `seen` up to `current`; every note up to `current` when nothing was seen yet. */
export function uikaReleaseNotesSince(seen: string | null, current: string): UikaReleaseNote[] {
  return UIKA_RELEASE_NOTES.filter(
    (note) =>
      compareUikaVersions(note.version, current) <= 0 &&
      (seen === null || compareUikaVersions(note.version, seen) > 0)
  )
}
