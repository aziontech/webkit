import type { InjectionKey, Ref } from 'vue'

import type { UseItemRegistryReturn } from '../../../composables/use-item-registry'

/** Heading level of every step title. */
export type DocStepsHeadingLevel = 2 | 3 | 4 | 5 | 6

/** State the DocSteps root shares with its steps. */
export interface DocStepsContext extends UseItemRegistryReturn {
  /** Heading level the step titles render at. */
  headingLevel: Readonly<Ref<DocStepsHeadingLevel>>
}

export const DocStepsInjectionKey: InjectionKey<DocStepsContext> = Symbol('DocSteps')
