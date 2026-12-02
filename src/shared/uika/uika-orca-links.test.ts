import { describe, expect, it } from 'vitest'
import { UIKA_SITE_LANDING_URL, isOrcaDestination, uikaLinkTarget } from './uika-orca-links'

describe('uikaLinkTarget', () => {
  it.each([
    'https://orca.dev/docs/terminal',
    'https://www.onorca.dev/privacy',
    'https://share.onorca.dev/abc',
    'https://github.com/stablyai/orca/releases/tag/v1.5.2',
    'https://GitHub.com/StablyAI/orca/issues',
    'https://x.com/orca_build',
    'https://discord.gg/fzjDKHxv8Q'
  ])('sends %s to Uika’s site', (url) => {
    expect(isOrcaDestination(url)).toBe(true)
    expect(uikaLinkTarget(url)).toBe(UIKA_SITE_LANDING_URL)
  })

  it.each([
    'https://uika.exgravity.ai/uika-agent',
    'https://github.com/openai/codex',
    'https://github.com/someone/stablyai-fan',
    'https://notorca.dev/page',
    'not a url'
  ])('leaves %s alone', (url) => {
    expect(isOrcaDestination(url)).toBe(false)
    expect(uikaLinkTarget(url)).toBe(url)
  })
})
