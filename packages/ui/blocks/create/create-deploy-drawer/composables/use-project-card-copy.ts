import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from '../lib/deploy-drawer-copy'
import type { DeployDrawerProjectMode } from '../types'

export interface UseProjectCardCopyReturn {
  copy: ComputedRef<DeployDrawerCopy>
  projectModes: ComputedRef<{ value: DeployDrawerProjectMode; label: string }[]>
}

export function useProjectCardCopy(
  labels: MaybeRefOrGetter<Partial<DeployDrawerCopy> | undefined>
): UseProjectCardCopyReturn {
  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...toValue(labels) }))
  const projectModes = computed(() => [
    { value: 'existing' as const, label: copy.value.useExisting },
    { value: 'new' as const, label: copy.value.createNew }
  ])
  return { copy, projectModes }
}
