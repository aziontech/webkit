import { active, definePattern, describeElement, isVisible } from './harness'

export interface ToolbarPatternOptions {
  homeEnd?: boolean
}

const CONTROL =
  'button, input, select, textarea, a[href], [role="button"], [role="checkbox"], [role="radio"], [role="menuitem"]'

export const describeToolbarPattern = definePattern<ToolbarPatternOptions>(
  'toolbar',
  '[role="toolbar"]',
  async (root, ctx, options) => {
    const controls = Array.from(root.querySelectorAll<HTMLElement>(CONTROL)).filter(
      (c) =>
        isVisible(c) &&
        !(c as HTMLButtonElement).disabled &&
        !c.closest('[role="menu"],[role="listbox"]')
    )
    if (controls.length < 2) return ctx.fail('toolbar-count', `found ${controls.length} controls`)
    const stops = controls.filter((c) => c.tabIndex >= 0)
    if (stops.length !== 1)
      ctx.fail('toolbar-roving', `${stops.length} controls are in the tab sequence, expected 1`)
    const vertical = root.getAttribute('aria-orientation') === 'vertical'
    const next = vertical ? '{ArrowDown}' : `{${ctx.inlineNext}}`
    const previous = vertical ? '{ArrowUp}' : `{${ctx.inlinePrevious}}`
    controls[0]!.focus()
    await ctx.press(next)
    if (active() !== controls[1])
      ctx.fail('toolbar-next', `${next} focused ${describeElement(active())}`)
    await ctx.press(previous)
    if (active() !== controls[0])
      ctx.fail('toolbar-previous', `${previous} focused ${describeElement(active())}`)
    if (options.homeEnd !== false) {
      await ctx.press('{End}')
      if (active() !== controls.at(-1))
        ctx.fail('toolbar-end', `End focused ${describeElement(active())}`)
      await ctx.press('{Home}')
      if (active() !== controls[0])
        ctx.fail('toolbar-home', `Home focused ${describeElement(active())}`)
    }
    controls[1]!.focus()
    await ctx.press('{Tab}')
    if (root.contains(active()))
      ctx.fail('toolbar-tab-out', `Tab stayed in the toolbar on ${describeElement(active())}`)
  }
)
