import type { ComputedRef, InjectionKey, Ref } from 'vue'

import type { ConsoleMockupMotion } from './console-mockup.vue'

export interface ConsoleMockupContext {
  /** Whether the widget draws the named collaborator cursor that acts its beat. */
  cursor: ComputedRef<boolean>
  /** Test id of the root, which inner controls prefix with two underscores. */
  testId: ComputedRef<string>
  /** How the widget moves: plays on its own, follows the host's hover, or holds its last beat. */
  motion: ComputedRef<ConsoleMockupMotion>
}

export const ConsoleMockupInjectionKey: InjectionKey<ConsoleMockupContext> = Symbol('ConsoleMockup')

export interface ConsoleMockupShellContext {
  /** Whether the mockup's entrance has landed; parts travel in when it flips. */
  entered: Readonly<Ref<boolean>>
  /** Whether the parts play their entrance; false under reduced motion or when the shell is not animated. */
  animated: ComputedRef<boolean>
  /** Custom properties staggering a part on the given beat: --content-enter-delay. */
  beatStyle: (order: number) => Record<string, string>
}

export const ConsoleMockupShellInjectionKey: InjectionKey<ConsoleMockupShellContext> =
  Symbol('ConsoleMockupShell')
