import { getCurrentScope, type MaybeRefOrGetter, onScopeDispose, toValue } from 'vue'

import {
  useUnsavedChanges,
  type UseUnsavedChangesOptions,
  type UseUnsavedChangesReturn
} from '../use-unsaved-changes'

/** A route as the leave guard reads it: only its path (a query or hash change never asks). */
export interface LeaveGuardRoute {
  /** The path without query or hash. */
  path: string
}

/** The navigation hook the leave guard installs: resolves false to cancel the navigation. */
export type LeaveGuardHook = (to: LeaveGuardRoute, from: LeaveGuardRoute) => Promise<boolean>

/** Any router with a `beforeEach` hook; vue-router's `Router` fits, and so does a hand-rolled one. */
export interface LeaveGuardRouter {
  /** Registers a hook that runs before every navigation; may return a function that removes it. */
  beforeEach(hook: LeaveGuardHook): unknown
}

/** Options of `useLeaveGuard`: the options of `useUnsavedChanges`. */
export type UseLeaveGuardOptions<T> = UseUnsavedChangesOptions<T>

/** What `useLeaveGuard` returns: the `useUnsavedChanges` state, its leave dialog included. */
export type UseLeaveGuardReturn<T> = UseUnsavedChangesReturn<T>

type LeaveCheck = () => Promise<boolean>

const checks = new Map<LeaveCheck, () => boolean>()
const installed = new WeakSet<object>()
let bypassDepth = 0

async function allowLeave(): Promise<boolean> {
  for (const check of [...checks.keys()]) {
    if (!(await check())) return false
  }
  return true
}

export function installLeaveGuard(router: LeaveGuardRouter): () => void {
  if (installed.has(router)) return () => undefined
  installed.add(router)
  const removed = router.beforeEach(async (to, from) => {
    if (bypassDepth > 0 || to.path === from.path) return true
    return allowLeave()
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
  return [...checks.values()].some((dirty) => dirty())
}

export function useLeaveGuard<T>(
  source: MaybeRefOrGetter<T>,
  options: UseLeaveGuardOptions<T> = {}
): UseLeaveGuardReturn<T> {
  const guard = useUnsavedChanges(source, options)
  const active = () => (toValue(options.enabled) ?? true) && guard.isDirty.value
  const check: LeaveCheck = () => (active() ? guard.confirmLeave() : Promise.resolve(true))
  checks.set(check, active)
  if (getCurrentScope()) {
    onScopeDispose(() => {
      checks.delete(check)
    })
  }
  return guard
}
