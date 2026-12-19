import { duration } from '@aziontech/theme/animations'
import { computed, type ComputedRef, type MaybeRefOrGetter } from 'vue'

import { useMediaQuery } from '../../../../composables/use-media-query'
import { useTranslate } from '../../../../composables/use-translate'
import { consoleMockup } from '../../../../locales/console-mockup/en'
import { type WorkloadTopology, workloadTopology } from '../lib/workload-topology-data'
import { useMockupFrames } from './use-mockup-frames'

export interface UseWorkloadTopologyOptions {
  active: MaybeRefOrGetter<boolean>
  hovered: MaybeRefOrGetter<boolean | undefined>
}

export interface UseWorkloadTopologyReturn {
  topology: ComputedRef<WorkloadTopology>
  lit: ComputedRef<string[]>
}

const FORWARD = Number.parseFloat(duration['slow-02'])
const BACK = Number.parseFloat(duration['moderate-02'])

export function useWorkloadTopology(
  domains: string[],
  options: UseWorkloadTopologyOptions
): UseWorkloadTopologyReturn {
  const { t } = useTranslate({ consoleMockup })
  const wide = useMediaQuery('(min-width: 768px)', true)
  const topology = computed(() => workloadTopology(t, domains, !wide.value))
  const unlit: string[] = []
  const frames = [
    { lit: unlit, forward: 0, back: 0 },
    ...topology.value.steps.map((lit) => ({ lit, forward: FORWARD, back: BACK }))
  ]
  const { frame } = useMockupFrames(frames, options)
  return { topology, lit: computed(() => frame.value.lit) }
}
