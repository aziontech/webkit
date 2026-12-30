import { nextTick, type Ref, watch } from 'vue'

/** What the page scroll reads. */
export interface LogPageScroll {
  /** The whole explorer, the scroll area on a phone. */
  rootEl: Readonly<Ref<HTMLElement | null>>
  /** The log and its numbers. */
  explorerEl: Readonly<Ref<HTMLElement | null>>
  /** The explorer scrolls as one page. */
  isPage: Readonly<Ref<boolean>>
  /** The page of the log. */
  page: Readonly<Ref<number>>
}

export function useLogPageScroll({ rootEl, explorerEl, isPage, page }: LogPageScroll): void {
  watch(page, async () => {
    if (!isPage.value) return
    await nextTick()
    const root = rootEl.value
    const table = explorerEl.value?.querySelector<HTMLElement>('table')
    if (!root || !table) return
    const header = root.querySelector<HTMLElement>(':scope > header')
    const covered =
      header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0
    root.scrollTop += table.getBoundingClientRect().top - root.getBoundingClientRect().top - covered
  })
}
