import { nextTick, onScopeDispose, type Ref, watch } from 'vue'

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

const headerOf = (root: HTMLElement) => root.querySelector<HTMLElement>(':scope > header')

const pinnedHeight = (header: HTMLElement | null) =>
  header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0

export function useLogPageScroll({ rootEl, explorerEl, isPage, page }: LogPageScroll): void {
  let observer: ResizeObserver | null = null

  const release = (): void => {
    observer?.disconnect()
    observer = null
  }

  watch(
    [rootEl, isPage],
    ([root, scrolls]) => {
      release()
      if (!root) return
      root.style.scrollPaddingTop = ''
      const header = headerOf(root)
      if (!scrolls || !header) return
      observer = new ResizeObserver(() => {
        root.style.scrollPaddingTop = `${pinnedHeight(header)}px`
      })
      observer.observe(header)
      observer.observe(root)
    },
    { immediate: true, flush: 'post' }
  )
  onScopeDispose(release)

  watch(page, async () => {
    if (!isPage.value) return
    await nextTick()
    const root = rootEl.value
    const table = explorerEl.value?.querySelector<HTMLElement>('table')
    if (!root || !table) return
    root.scrollTop +=
      table.getBoundingClientRect().top -
      root.getBoundingClientRect().top -
      pinnedHeight(headerOf(root))
  })
}
