import { NO_HOST_LIST_INPUT } from '../../host-screen/catalog/host-list-queries'
import { defineHostQuery } from '../../query/host-query'
import { readUikaUsage, type UikaUsageState } from './uika-usage-read'

// Uika fork: memory only; a balance from an earlier launch would read as current.
export const uikaUsageQuery = defineHostQuery<typeof NO_HOST_LIST_INPUT, UikaUsageState>({
  family: 'uika.usage',
  // A live read (refresh, pull to refresh) asks the desktop to re-read the gateway.
  fetch: (client, _target, _input, _previous, read) => readUikaUsage(client, read.live),
  // The desktop caches for minutes, so coming back to the tab within one reuses this answer.
  staleTime: 60_000
})
