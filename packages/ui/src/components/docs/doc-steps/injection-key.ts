import type { InjectionKey } from 'vue'

import type { UseItemRegistryReturn } from '../../../composables/use-item-registry'

export type DocStepsContext = UseItemRegistryReturn

export const DocStepsInjectionKey: InjectionKey<DocStepsContext> = Symbol('DocSteps')
