import { onMounted, watch } from 'vue'

import { triggerControl } from '../../../../utils/trigger-control'
import { setDescribedBy } from '../lib/described-by'

export function useDescribedTrigger(
  trigger: () => globalThis.HTMLElement | null,
  panelId: () => string,
  open: () => boolean
): void {
  function describe() {
    const host = trigger()
    if (host) setDescribedBy(triggerControl(host), panelId(), open())
  }

  watch(open, describe, { flush: 'post' })
  onMounted(() => {
    if (open()) describe()
  })
}
