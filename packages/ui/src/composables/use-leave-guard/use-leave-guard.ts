import { getCurrentScope, type MaybeRefOrGetter, onScopeDispose, toValue } from 'vue'

import {
  useUnsavedChanges,
  type UseUnsavedChangesOptions,
  type UseUnsavedChangesReturn
} from '../use-unsaved-changes'

/** A route as the leave guard reads it: its path, and the `tab` query for a draft scoped to a tab. */
export interface LeaveGuardRoute {
  /** The path without query or hash. */
  path: string
  /** The query; only its `tab` key is read, and only by a guard with `scope: 'tab'`. */
  query?: Record<string, unknown>
}

/** The navigation hook the leave guard installs: resolves false to cancel the navigation. */
export type LeaveGuardHook = (to: LeaveGuardRoute, from: LeaveGuardRoute) => Promise<boolean>

/** Any router with a `beforeEach` hook; vue-router's `Router` fits, and so does a hand-rolled one. */
export interface LeaveGuardRouter {
  /** Registers a hook that runs before every navigation; may return a function that removes it. */
  beforeEach(hook: LeaveGuardHook): unknown
}

/** Options of `useLeaveGuard`: the options of `useUnsavedChanges`, plus where the draft lives. */
export interface UseLeaveGuardOptions<T> extends UseUnsavedChangesOptions<T> {
  /** Where the draft lives. `page` (default) asks only when the path changes; `tab` also asks when only the `?tab=` query changes, for a draft inside one tab of the page. */
  scope?: 'page' | 'tab'
}

/** What `useLeaveGuard` returns: the `useUnsavedChanges` state, its leave dialog included. */
export type UseLeaveGuardReturn<T> = UseUnsavedChangesReturn<T>

type LeaveCheck = () => Promise<boolean>
type LeaveEntry = { active: () => boolean; tab: boolean }

const checks = new Map<LeaveCheck, LeaveEntry>()
const installed = new WeakSet<object>()
let bypassDepth = 0

async function allowLeave(tabOnly: boolean): Promise<boolean> {
  for (const [check, entry] of [...checks]) {
    if (tabOnly && !entry.tab) continue
    if (!(await check())) return false
  }
  return true
}

const tabOf = (route: LeaveGuardRoute) => route.query?.['tab'] ?? null

export function installLeaveGuard(router: LeaveGuardRouter): () => void {
  if (installed.has(router)) return () => undefined
  installed.add(router)
  const removed = router.beforeEach(async (to, from) => {
    if (bypassDepth > 0) return true
    if (to.path !== from.path) return allowLeave(false)
    return tabOf(to) === tabOf(from) || allowLeave(true)
  })
  return () => {
    installed.delete(router)
    if (typeof removed === 'function') removed()
  }
}

export async function leaveWithoutAsking<R>(navigate: () => R | Promise<R>): Promise<R> {
  bypassDepth += 1
  try {
    return await navigate()
  } finally {
    bypassDepth -= 1
  }
}

export function hasUnsavedChanges(): boolean {
  return [...checks.values()].some((entry) => entry.active())
}

export function useLeaveGuard<T>(
  source: MaybeRefOrGetter<T>,
  options: UseLeaveGuardOptions<T> = {}
): UseLeaveGuardReturn<T> {
  const guard = useUnsavedChanges(source, options)
  const active = () => (toValue(options.enabled) ?? true) && guard.isDirty.value
  const check: LeaveCheck = () => (active() ? guard.confirmLeave() : Promise.resolve(true))
  if (typeof window === 'undefined') return guard
  checks.set(check, { active, tab: options.scope === 'tab' })
  if (getCurrentScope()) {
    onScopeDispose(() => {
      checks.delete(check)
    })
  }
  return guard
}
