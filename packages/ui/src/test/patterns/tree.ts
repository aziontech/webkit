import { accessibleName, active, definePattern, describeElement, isVisible } from './harness'

export interface TreePatternOptions {
  typeahead?: boolean
}

export const describeTreePattern = definePattern<TreePatternOptions>(
  'tree',
  '[role="tree"]',
  async (tree, ctx, options) => {
    if (
      !accessibleName(tree) ||
      !(tree.hasAttribute('aria-label') || tree.hasAttribute('aria-labelledby'))
    )
      ctx.fail('tree-name', 'the tree has no aria-label or aria-labelledby')
    const visible = () =>
      Array.from(tree.querySelectorAll<HTMLElement>('[role="treeitem"]')).filter(isVisible)
    const items = visible()
    if (items.length < 2) return ctx.fail('tree-count', `found ${items.length} visible tree items`)
    for (const item of items) {
      if (!accessibleName(item)) ctx.fail('treeitem-name', `${describeElement(item)} has no name`)
      if (
        !item.hasAttribute('aria-level') &&
        !item.parentElement?.closest('[role="group"]') &&
        item.closest('[role="tree"]') !== tree
      )
        ctx.fail('treeitem-level', `${describeElement(item)} has no level`)
    }
    const stops = items.filter((i) => i.tabIndex >= 0)
    if (stops.length !== 1)
      ctx.fail('tree-roving', `${stops.length} tree items are in the tab sequence, expected 1`)

    const current = () =>
      (active() as HTMLElement | null)?.closest<HTMLElement>('[role="treeitem"]') ?? null
    ;(stops[0] ?? items[0]!).focus()
    await ctx.press('{Home}')
    if (current() !== visible()[0])
      ctx.fail('tree-home', `Home focused ${describeElement(active())}`)
    await ctx.press('{ArrowDown}')
    if (current() !== visible()[1])
      ctx.fail('tree-down', `ArrowDown focused ${describeElement(active())}`)
    await ctx.press('{ArrowUp}')
    if (current() !== visible()[0])
      ctx.fail('tree-up', `ArrowUp focused ${describeElement(active())}`)
    await ctx.press('{End}')
    if (current() !== visible().at(-1))
      ctx.fail('tree-end', `End focused ${describeElement(active())}`)

    const parent = visible().find((i) => i.getAttribute('aria-expanded') === 'false')
    if (parent) {
      parent.focus()
      await ctx.press(`{${ctx.inlineNext}}`)
      if (parent.getAttribute('aria-expanded') !== 'true')
        ctx.fail('tree-expand', `${ctx.inlineNext} did not expand ${describeElement(parent)}`)
      else if (current() !== parent)
        ctx.fail(
          'tree-expand',
          `${ctx.inlineNext} on a closed parent moved focus to ${describeElement(active())}`
        )
      await ctx.press(`{${ctx.inlineNext}}`)
      const child = current()
      if (
        !child ||
        child === parent ||
        (!parent.contains(child) &&
          child.getAttribute('aria-level') !==
            String(Number(parent.getAttribute('aria-level')) + 1))
      )
        ctx.fail(
          'tree-first-child',
          `${ctx.inlineNext} on an open parent focused ${describeElement(active())}`
        )
      else {
        await ctx.press(`{${ctx.inlinePrevious}}`)
        if (current() !== parent)
          ctx.fail(
            'tree-parent',
            `${ctx.inlinePrevious} on a child focused ${describeElement(active())}`
          )
      }
      parent.focus()
      await ctx.press(`{${ctx.inlinePrevious}}`)
      if (parent.getAttribute('aria-expanded') !== 'false')
        ctx.fail(
          'tree-collapse',
          `${ctx.inlinePrevious} did not collapse ${describeElement(parent)}`
        )
    }

    if (options.typeahead === false) return
    const list = visible()
    const labels = list.map((i) => accessibleName(i).toLowerCase())
    const target = list.find((_item, i) => {
      const first = labels[i]!.charAt(0)
      return (
        i > 0 && /[a-z]/.test(first) && labels.filter((l) => l.charAt(0) === first).length === 1
      )
    })
    if (!target) return
    list[0]!.focus()
    await ctx.type(accessibleName(target).charAt(0).toLowerCase())
    if (current() !== target)
      ctx.fail(
        'tree-typeahead',
        `typing "${accessibleName(target).charAt(0)}" focused ${describeElement(active())}`
      )
  }
)
