// Uika fork: Orca's own sites, repository and social accounts are not Uika's. Any link that still
// points there (docs "learn more", plugin/theme catalogs, release notes, issue trackers…) opens
// Uika's site instead, so a leftover link can never send a Uika user to Orca.

export const UIKA_SITE_LANDING_URL = 'https://uika.exgravity.ai/uika-agent'

const ORCA_HOSTS = ['orca.dev', 'onorca.dev']
const ORCA_PATH_PREFIXES: readonly { host: string; path: string }[] = [
  { host: 'github.com', path: '/stablyai/' },
  { host: 'x.com', path: '/orca_build' },
  { host: 'twitter.com', path: '/orca_build' },
  { host: 'discord.gg', path: '/fzjDKHxv8Q' }
]

export function isOrcaDestination(url: string): boolean {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return false
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
  if (ORCA_HOSTS.some((orca) => host === orca || host.endsWith(`.${orca}`))) {
    return true
  }
  const path = parsed.pathname.toLowerCase()
  return ORCA_PATH_PREFIXES.some(
    (prefix) => host === prefix.host && path.startsWith(prefix.path.toLowerCase())
  )
}

/** `url`, or Uika's site when it points at one of Orca's. */
export function uikaLinkTarget(url: string): string {
  return isOrcaDestination(url) ? UIKA_SITE_LANDING_URL : url
}
