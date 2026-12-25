import { toast } from '@aziontech/ui/toast'
import { onBeforeUnmount, onMounted } from 'vue'

const TOAST_ID = 'resource-save'

/** The words of the toast a failed save raises. */
export interface SaveFailureText {
  /** What was not saved. */
  title: string
  /** The label of the button that saves again. */
  retry: string
}

export interface UseSaveFailureOptions {
  /** The words of the toast; left out, the page reports the failure itself. */
  text: (() => SaveFailureText) | undefined
  /** Why the last save failed; a page that opens with one reports it at once. */
  error: () => string
  /** Saves again. */
  retry: (event: Event) => void
}

export interface UseSaveFailureReturn {
  /** Raises the toast with the reason and Try again. */
  show: (reason: string) => void
  /** Takes the toast away, as a new save, a discard, a new record or leaving the page does. */
  dismiss: () => void
}

export function useSaveFailure({
  text,
  error,
  retry
}: UseSaveFailureOptions): UseSaveFailureReturn {
  const show = (reason: string) => {
    if (!text) return
    const { title, retry: label } = text()
    toast.error(title, {
      id: TOAST_ID,
      description: reason,
      action: { label, onClick: (event: MouseEvent) => retry(event) }
    })
  }
  const dismiss = () => {
    if (text) toast.dismiss(TOAST_ID)
  }

  onMounted(() => {
    const reason = error()
    if (reason) show(reason)
  })
  onBeforeUnmount(dismiss)

  return { show, dismiss }
}
