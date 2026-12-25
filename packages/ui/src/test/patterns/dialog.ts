import {
  accessibleDescription,
  accessibleName,
  active,
  definePattern,
  describeElement,
  isVisible,
  tabbables,
  waitFor
} from './harness'

export interface DialogPatternOptions {
  trigger?: string
  role?: 'dialog' | 'alertdialog'
}

export const describeDialogPattern = definePattern<DialogPatternOptions>(
  'dialog',
  ':container',
  async (root, ctx, options) => {
    const role = options.role ?? 'dialog'
    const trigger = root.querySelector<HTMLElement>(options.trigger ?? 'button')
    if (!trigger) return ctx.fail('dialog-trigger', 'no trigger found')
    const find = () =>
      Array.from(document.querySelectorAll<HTMLElement>(`[role="${role}"]`)).find(isVisible) ?? null

    trigger.focus()
    await ctx.press('{Enter}')
    const dialog = await waitFor(find)
    if (!dialog) return ctx.fail('dialog-open', `Enter on the trigger did not open a ${role}`)
    if (dialog.getAttribute('aria-modal') !== 'true')
      ctx.fail('dialog-modal', 'the dialog lacks aria-modal="true"')
    if (
      !accessibleName(dialog) ||
      (!dialog.hasAttribute('aria-labelledby') && !dialog.hasAttribute('aria-label'))
    )
      ctx.fail('dialog-name', 'the dialog is not labelled by aria-labelledby or aria-label')
    if (role === 'alertdialog' && !accessibleDescription(dialog))
      ctx.fail('alertdialog-description', 'the alert dialog has no aria-describedby message')
    if (!(await waitFor(() => dialog.contains(active()))))
      ctx.fail(
        'dialog-focus',
        `focus stayed on ${describeElement(active())} instead of moving into the dialog`
      )

    const stops = tabbables(dialog)
    for (let i = 0; i <= stops.length; i++) {
      await ctx.press('{Tab}')
      if (!dialog.contains(active())) {
        ctx.fail('dialog-trap', `Tab moved focus out of the dialog to ${describeElement(active())}`)
        break
      }
    }
    for (let i = 0; i <= stops.length; i++) {
      await ctx.press('{Shift>}{Tab}{/Shift}')
      if (!dialog.contains(active())) {
        ctx.fail(
          'dialog-trap',
          `Shift+Tab moved focus out of the dialog to ${describeElement(active())}`
        )
        break
      }
    }

    await ctx.press('{Escape}')
    if (!(await waitFor(() => !find())))
      return ctx.fail('dialog-escape', 'Escape did not close the dialog')
    if (!(await waitFor(() => active() === trigger)))
      ctx.fail(
        'dialog-focus-return',
        `closing returned focus to ${describeElement(active())}, not the trigger`
      )
  }
)
