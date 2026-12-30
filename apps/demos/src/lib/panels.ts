import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
import { leavingLink } from '@aziontech/ui/utils/leave-link'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { LocationQueryRaw, Router } from 'vue-router'

import type { EventsExplorerFilters } from '../blocks/view-events-explorer.vue'
import type { EventsPanelDock } from '../blocks/view-events-explorer-events-panel.vue'
import { eventFilters, eventsAddress, eventsQuery, filteredEventsQuery } from './observe'
import { readSetting, writeSetting } from './settings'

export type ConsolePanel = 'assistant' | 'events'

interface PanelState {
  open: boolean
  dock: EventsPanelDock
}

export const EVENTS_PATH = '/console/real-time-events'

const objectOf = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}

const lengthOf = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined

function stored(name: string): Record<string, unknown> {
  try {
    return objectOf(JSON.parse(readSetting(name) ?? '{}'))
  } catch {
    return {}
  }
}

function restored(name: ConsolePanel): PanelState {
  const { open, dock: held } = stored(`panel-${name}`)
  const { pinned, side, sizes, chartHeight } = objectOf(held)
  const { end, bottom } = objectOf(sizes)
  const dock: EventsPanelDock = {
    pinned: pinned === true,
    ...(side === 'end' || side === 'bottom' ? { side } : {}),
    sizes: { end: lengthOf(end), bottom: lengthOf(bottom) },
    ...(name === 'events' ? { chartHeight: lengthOf(chartHeight) } : {})
  }
  return { open: open === true && dock.pinned === true, dock }
}

export const panels = reactive<Record<ConsolePanel, PanelState>>({
  assistant: restored('assistant'),
  events: restored('events')
})

export const eventsView = reactive({
  filters: eventFilters(
    Object.fromEntries(
      Object.entries(stored('panel-events-filters')).map(([key, value]) => [key, String(value)])
    )
  ),
  exclusions: {} as EventsExplorerFilters,
  search: '',
  selectedKey: ''
})

export const eventsHref = computed(() => `${EVENTS_PATH}?${eventsAddress(eventsView.filters)}`)

export type EventsPlace = 'page' | 'panel'

const chartOf = (value: unknown) => (typeof value === 'boolean' ? value : undefined)

export const eventsChart = reactive<Record<EventsPlace, boolean | undefined>>({
  page: chartOf(stored('events-chart').page),
  panel: chartOf(stored('events-chart').panel)
})

for (const name of ['assistant', 'events'] as const)
  watch(
    () => ({ open: panels[name].open && panels[name].dock.pinned === true, ...panels[name].dock }),
    ({ open, ...dock }) => writeSetting(`panel-${name}`, JSON.stringify({ open, dock }))
  )
watch(
  () => eventsQuery(eventsView.filters),
  (query) => writeSetting('panel-events-filters', JSON.stringify(query))
)

watch(eventsChart, (chart) => writeSetting('events-chart', JSON.stringify(chart)))

const asked: Record<ConsolePanel, boolean> = { assistant: false, events: false }

export function setPanel(name: ConsolePanel, open: boolean) {
  asked[name] = open
  panels[name].open = open
}

export function usePanelOpen(name: ConsolePanel) {
  const settled = ref(!asked[name])
  onMounted(async () => {
    await nextTick()
    settled.value = true
  })
  onBeforeUnmount(() => {
    asked[name] = false
  })
  return computed({
    get: () => settled.value && panels[name].open,
    set: (open) => {
      if (settled.value) setPanel(name, open)
    }
  })
}

export const panelChat = reactive({
  messages: [] as AiChatMessage[],
  savedId: '',
  model: 'auto',
  tools: [] as string[],
  context: ''
})

export const eventsDocked = ref(false)

function openEvents(query: LocationQueryRaw) {
  Object.assign(eventsView, {
    filters: eventFilters(query),
    exclusions: {},
    search: '',
    selectedKey: ''
  })
  setPanel('events', true)
}

export function viewEvents(router: Router, query: LocationQueryRaw) {
  if (eventsDocked.value) openEvents(query)
  else void router.push({ path: EVENTS_PATH, query })
}

const inEventsPanel = (link: Element) => Boolean(link.closest('[data-testid="events-panel"]'))

export function useEventsLinks() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const take = (event: MouseEvent) => {
    const link = eventsDocked.value ? leavingLink(event) : null
    const href = link?.getAttribute('href') ?? ''
    if (!link || inEventsPanel(link) || !href.startsWith('/')) return
    const { pathname, searchParams } = new URL(href, 'https://example.com')
    const path = (pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : pathname).replace(
      /^\/console/,
      ''
    )
    const query = Object.fromEntries(searchParams)
    if (path !== '/real-time-events') return
    if (!filteredEventsQuery(query)) return
    event.preventDefault()
    openEvents(query)
  }
  onMounted(() => document.addEventListener('click', take, true))
  onBeforeUnmount(() => document.removeEventListener('click', take, true))
}
