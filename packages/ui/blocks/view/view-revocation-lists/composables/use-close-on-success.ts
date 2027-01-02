import { type Ref, watch } from 'vue'

export function useCloseOnSuccess(
  open: Ref<boolean>,
  busy: () => boolean,
  failure: () => string,
  onSuccess: () => void = () => {}
): void {
  watch(busy, (now, before) => {
    if (!before || now || failure()) return
    open.value = false
    onSuccess()
  })
}
