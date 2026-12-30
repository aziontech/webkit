import { computed, type ComputedRef, type Ref, ref, type WritableComputedRef } from 'vue'

import { defaultPeriod } from './view-events-explorer.event-log'
import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
import type { EventsExplorerFilters } from './view-events-explorer.vue'

/** One investigation tab: its own filters and search. */
export interface InvestigationSession {
  /** Stable key of the tab. */
  id: string
  /** Name on the tab. */
  name: string
  /** Applied filters of the tab. */
  filters: EventsExplorerFilters
  /** Search text of the tab. */
  search: string
}

/** The open investigations and what can be done with them. */
export interface UseInvestigationSessionsReturn {
  /** The open investigations, in order. */
  sessions: ComputedRef<InvestigationSession[]>
  /** Id of the active investigation. */
  activeSession: WritableComputedRef<string>
  /** The active investigation. */
  currentSession: ComputedRef<InvestigationSession>
  /** Filters of the active investigation. */
  filters: WritableComputedRef<EventsExplorerFilters>
  /** Search of the active investigation. */
  search: WritableComputedRef<string>
  /** Why the last action did nothing, read out to the user. */
  notice: ComputedRef<string>
  /** Opens a new investigation. */
  create: () => void
  /** Copies an investigation next to itself. */
  duplicate: (event: Event, id: string) => void
  /** Closes an investigation, never the last one. */
  close: (event: Event, id: string) => void
  /** Renames an investigation. */
  rename: (id: string, name: string) => void
}

const sessionLimit = 5

const blankSession: InvestigationSession = {
  id: '',
  name: '',
  filters: { period: [defaultPeriod] },
  search: ''
}

/** The investigations the tabs open with. */
export interface InvestigationSessionsSeed {
  /** The investigations, in order; at least one. */
  sessions: readonly InvestigationSession[]
  /** Id of the one that starts active; the first when left out. */
  active?: string
}

interface SessionState {
  sessions: Ref<InvestigationSession[]>
  active: Ref<string>
  notice: Ref<string>
  copy: () => EventsExplorerCopy
}

const sessionActions = ({ sessions, active, notice, copy }: SessionState) => {
  let sessionSeed = sessions.value.length

  const nextId = () => {
    sessionSeed += 1
    return sessionSeed
  }

  const full = () => {
    if (sessions.value.length < sessionLimit) return false
    notice.value = copy().sessionLimit(sessionLimit)
    return true
  }

  const insertAfter = (index: number, session: InvestigationSession) => {
    if (full()) return
    sessions.value = [
      ...sessions.value.slice(0, index + 1),
      session,
      ...sessions.value.slice(index + 1)
    ]
    active.value = session.id
    notice.value = ''
  }

  const create = () => {
    if (full()) return
    const seed = nextId()
    const session = {
      id: `s${seed}`,
      name: copy().newSessionName(seed),
      filters: { period: [defaultPeriod] },
      search: ''
    }
    insertAfter(sessions.value.length - 1, session)
  }

  const duplicate = (_event: Event, id: string) => {
    const source = sessions.value.find((session) => session.id === id)
    if (!source || full()) return
    const twin = { ...source, id: `s${nextId()}`, name: copy().sessionCopyName(source.name) }
    insertAfter(
      sessions.value.findIndex((session) => session.id === id),
      twin
    )
  }

  const close = (_event: Event, id: string) => {
    if (sessions.value.length === 1) return
    const index = sessions.value.findIndex((session) => session.id === id)
    const remaining = sessions.value.filter((session) => session.id !== id)
    sessions.value = remaining
    const next = remaining[Math.max(0, index - 1)]
    if (active.value === id && next) active.value = next.id
    notice.value = ''
  }

  return { create, duplicate, close }
}

export function useInvestigationSessions(
  seed: InvestigationSessionsSeed,
  copy: () => EventsExplorerCopy = () => EVENTS_EXPLORER_COPY
): UseInvestigationSessionsReturn {
  const sessions = ref<InvestigationSession[]>(seed.sessions.map((session) => ({ ...session })))
  const active = ref(seed.active ?? seed.sessions[0]?.id ?? '')
  const notice = ref('')
  const { create, duplicate, close } = sessionActions({
    sessions,
    active,
    notice,
    copy
  })

  const currentSession = computed(
    () =>
      sessions.value.find((session) => session.id === active.value) ??
      sessions.value[0] ??
      blankSession
  )

  const updateSession = (id: string, patch: Partial<InvestigationSession>) => {
    sessions.value = sessions.value.map((session) =>
      session.id === id ? { ...session, ...patch } : session
    )
  }

  return {
    sessions: computed(() => sessions.value),
    activeSession: computed({
      get: () => active.value,
      set: (id) => {
        active.value = id
      }
    }),
    currentSession,
    filters: computed({
      get: () => currentSession.value.filters,
      set: (next) => updateSession(currentSession.value.id, { filters: next })
    }),
    search: computed({
      get: () => currentSession.value.search,
      set: (next) => updateSession(currentSession.value.id, { search: next })
    }),
    notice: computed(() => notice.value),
    create,
    duplicate,
    close,
    rename: (id: string, name: string) => updateSession(id, { name })
  }
}
