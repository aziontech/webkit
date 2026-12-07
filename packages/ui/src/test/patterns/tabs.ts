import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  idref,
  isDisabled,
  isVisible
} from './harness'

export interface TabsPatternOptions {
  activation?: 'automatic' | 'manual' | 'either'
}

export const describeTabsPattern = definePattern<TabsPatternOptions>(
  'tabs',
  '[role="tablist"]',
  async (root, ctx, options) => {
    const tabs = Array.from(root.querySelectorAll<HTMLElement>('[role="tab"]')).filter(isVisible)
    if (tabs.length < 2) return ctx.fail('tabs-count', `found ${tabs.length} visible tabs`)
    if (!accessibleName(root) && !root.closest('[aria-label],[aria-labelledby]'))
      ctx.fail('tablist-name', 'the tablist has no accessible name')
    for (const tab of tabs)
      if (!accessibleName(tab)) ctx.fail('tab-name', `${describeElement(tab)} has no name`)

    const selected = tabs.filter((t) => t.getAttribute('aria-selected') === 'true')
    if (selected.length !== 1)
      return ctx.fail('tab-selected', `${selected.length} tabs have aria-selected="true"`)
    for (const tab of tabs)
      if (tab !== selected[0] && tab.getAttribute('aria-selected') !== 'false')
        ctx.fail('tab-selected', `${describeElement(tab)} lacks aria-selected="false"`)

    const checkPanel = (tab: HTMLElement) => {
      const panel = idref(tab, 'aria-controls')
      if (!panel || panel.getAttribute('role') !== 'tabpanel')
        return ctx.fail('tab-controls', `${describeElement(tab)} does not control a tabpanel`)
      if (idref(panel, 'aria-labelledby') !== tab)
        ctx.fail(
          'tabpanel-labelledby',
          `the panel of ${describeElement(tab)} is not labelled by it`
        )
    }
    checkPanel(selected[0]!)

    for (const tab of tabs) {
      const expected = tab === selected[0] ? 0 : -1
      if (tab.tabIndex !== expected)
        ctx.fail(
          'tab-roving',
          `${describeElement(tab)} has tabIndex ${tab.tabIndex}, expected ${expected}`
        )
    }

    const vertical = root.getAttribute('aria-orientation') === 'vertical'
    const next = vertical ? '{ArrowDown}' : `{${ctx.inlineNext}}`
    const previous = vertical ? '{ArrowUp}' : `{${ctx.inlinePrevious}}`
    const enabled = tabs.filter((t) => !isDisabled(t))
    const at = (index: number) => enabled[(index + enabled.length) % enabled.length]!

    const start = enabled.indexOf(selected[0]!)
    selected[0]!.focus()
    await ctx.press(next)
    if (active() !== at(start + 1))
      ctx.fail(
        'tab-next',
        `${next} moved focus to ${describeElement(active())}, expected ${describeElement(at(start + 1))}`
      )
    await ctx.press(previous)
    if (active() !== at(start))
      ctx.fail(
        'tab-previous',
        `${previous} moved focus to ${describeElement(active())}, expected ${describeElement(at(start))}`
      )
    await ctx.press('{End}')
    if (active() !== at(-1)) ctx.fail('tab-end', `End moved focus to ${describeElement(active())}`)
    await ctx.press(next)
    if (active() !== at(0))
      ctx.fail('tab-wrap', `${next} on the last tab moved focus to ${describeElement(active())}`)
    await ctx.press('{End}')
    await ctx.press('{Home}')
    if (active() !== at(0)) ctx.fail('tab-home', `Home moved focus to ${describeElement(active())}`)

    const target = at(start + 1)
    if (target === selected[0]) return
    selected[0]!.focus()
    await ctx.press(next)
    const followed = target.getAttribute('aria-selected') === 'true'
    if (options.activation === 'automatic' && !followed)
      ctx.fail('tab-automatic', 'moving focus did not select the tab')
    if (options.activation === 'manual' && followed)
      ctx.fail('tab-manual', 'moving focus selected the tab in manual activation')
    if (!followed) {
      await ctx.press('{Enter}')
      if (target.getAttribute('aria-selected') !== 'true')
        return ctx.fail('tab-activate', `Enter did not select ${describeElement(target)}`)
    }
    if (target.tabIndex !== 0) ctx.fail('tab-roving', 'the newly selected tab is not the tab stop')
    checkPanel(target)

    target.focus()
    await ctx.press('{Tab}')
    if (root.contains(active()))
      ctx.fail('tab-out', `Tab kept focus in the tablist on ${describeElement(active())}`)
  }
)
