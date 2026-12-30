import { onScopeDispose, readonly, type Ref, ref, watch } from 'vue'

const rowsInSight = 2

/** The height the log asks of the panel. */
export interface UseEventsPanelRowsReturn {
  /** Height of the panel that shows two whole rows under its controls, in pixels; 0 until a low panel has rows to measure. */
  rowsHeight: Readonly<Ref<number>>
}

const measured = (content: HTMLElement): number => {
  const panel = content.closest<HTMLElement>('[data-slot="docked-panel"]')
  const head = content.querySelector<HTMLElement>('[data-log] thead')
  const rows = [
    ...content.querySelectorAll<HTMLElement>('[data-log] tbody tr:not([inert], [hidden])')
  ].slice(0, rowsInSight)
  if (!panel || !head || rows.length < rowsInSight || !content.querySelector('[data-short]'))
    return 0
  const controls = head.getBoundingClientRect().bottom - panel.getBoundingClientRect().top
  return Math.ceil(rows.reduce((sum, row) => sum + row.getBoundingClientRect().height, controls))
}

export function useEventsPanelRows(
  contentEl: Readonly<Ref<HTMLElement | null>>
): UseEventsPanelRowsReturn {
  const rowsHeight = ref(0)
  let release = () => {}

  const follow = (content: HTMLElement) => {
    const seen = new WeakSet<Element>()
    const sizes = new ResizeObserver(() => {
      if (content.offsetHeight) rowsHeight.value = measured(content)
    })
    const observe = () => {
      const parts = content.querySelectorAll(
        '[data-contained] > header, [data-log], [data-log] tbody tr:nth-child(-n + 2)'
      )
      for (const part of [content, ...parts]) {
        if (seen.has(part)) continue
        seen.add(part)
        sizes.observe(part)
      }
    }
    const changes = new MutationObserver(observe)
    changes.observe(content, { childList: true, subtree: true })
    observe()
    return () => {
      sizes.disconnect()
      changes.disconnect()
    }
  }

  watch(
    contentEl,
    (content) => {
      release()
      release = content ? follow(content) : () => {}
    },
    { flush: 'post' }
  )
  onScopeDispose(() => release())

  return { rowsHeight: readonly(rowsHeight) }
}
