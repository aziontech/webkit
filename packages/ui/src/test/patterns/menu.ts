import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  idref,
  isDisabled,
  isVisible,
  type PatternContext,
  waitFor
} from './harness'

export interface MenuPatternOptions {
  trigger?: string
  typeahead?: boolean
  activate?: boolean
  openKey?: string
}

const ITEM = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'

function menus(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="menu"]')).filter(isVisible)
}

function isSubMenu(menu: HTMLElement): boolean {
  if (!menu.id) return false
  return Array.from(document.querySelectorAll<HTMLElement>(ITEM)).some(
    (item) =>
      item.hasAttribute('aria-haspopup') &&
      (item.getAttribute('aria-controls') ?? '').split(/\s+/).includes(menu.id)
  )
}

function itemsOf(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(ITEM)).filter(
    (item) => item.closest('[role="menu"]') === menu && isVisible(item)
  )
}

function menuOf(trigger: HTMLElement): HTMLElement | null {
  const controlled = idref(trigger, 'aria-controls')
  if (controlled && isVisible(controlled)) {
    return controlled.matches('[role="menu"]')
      ? controlled
      : controlled.querySelector<HTMLElement>('[role="menu"]')
  }
  return (
    menus()
      .filter((menu) => !isSubMenu(menu))
      .at(-1) ?? null
  )
}

async function checkItemKeys(ctx: PatternContext, menu: HTMLElement, typeahead: boolean) {
  const items = itemsOf(menu)
  const enabled = items.filter((i) => !isDisabled(i))
  if (enabled.length < 2) return
  for (const item of items)
    if (!accessibleName(item)) ctx.fail('menuitem-name', `${describeElement(item)} has no name`)
  if (active() !== enabled[0])
    ctx.fail(
      'menu-first',
      `opening focused ${describeElement(active())}, expected ${describeElement(enabled[0])}`
    )
  enabled[0]!.focus()
  await ctx.press('{ArrowDown}')
  if (active() !== enabled[1])
    ctx.fail('menu-down', `ArrowDown focused ${describeElement(active())}`)
  await ctx.press('{ArrowUp}')
  if (active() !== enabled[0]) ctx.fail('menu-up', `ArrowUp focused ${describeElement(active())}`)
  await ctx.press('{ArrowUp}')
  if (active() !== enabled.at(-1))
    ctx.fail('menu-wrap', `ArrowUp on the first item focused ${describeElement(active())}`)
  await ctx.press('{ArrowDown}')
  if (active() !== enabled[0])
    ctx.fail('menu-wrap', `ArrowDown on the last item focused ${describeElement(active())}`)
  await ctx.press('{End}')
  if (active() !== enabled.at(-1)) ctx.fail('menu-end', `End focused ${describeElement(active())}`)
  await ctx.press('{Home}')
  if (active() !== enabled[0]) ctx.fail('menu-home', `Home focused ${describeElement(active())}`)
  if (!typeahead) return
  const labels = enabled.map((i) => accessibleName(i).toLowerCase())
  const target = enabled.find((_item, i) => {
    const first = labels[i]!.charAt(0)
    return i > 0 && /[a-z]/.test(first) && labels.filter((l) => l.charAt(0) === first).length === 1
  })
  if (!target) return
  await ctx.type(accessibleName(target).charAt(0).toLowerCase())
  if (active() !== target)
    ctx.fail(
      'menu-typeahead',
      `typing "${accessibleName(target).charAt(0)}" focused ${describeElement(active())}`
    )
}

export const describeMenuPattern = definePattern<MenuPatternOptions>(
  'menu',
  ':container',
  async (root, ctx, options) => {
    const trigger = root.querySelector<HTMLElement>(
      options.trigger ?? '[aria-haspopup="menu"], [aria-haspopup="true"]'
    )
    if (!trigger) return ctx.fail('menu-trigger', 'no menu button found')
    const contextual = Boolean(options.openKey)
    const expanded = (value: string) =>
      contextual || trigger.getAttribute('aria-expanded') === value
    if (!contextual) {
      if (!accessibleName(trigger))
        ctx.fail('trigger-name', 'the menu button has no accessible name')
      if (!['menu', 'true'].includes(trigger.getAttribute('aria-haspopup') ?? ''))
        ctx.fail('trigger-haspopup', 'the menu button lacks aria-haspopup="menu"')
      if (trigger.getAttribute('aria-expanded') === 'true')
        ctx.fail('trigger-expanded', 'the closed menu button has aria-expanded="true"')
    }
    const openKeys = options.openKey ? [options.openKey] : ['{Enter}', ' ']

    for (const key of openKeys) {
      trigger.focus()
      await ctx.press(key)
      const menu = await waitFor(() => menuOf(trigger))
      if (!menu) {
        ctx.fail(
          'menu-open',
          `${key === ' ' ? 'Space' : key} on the menu button did not open a menu`
        )
        continue
      }
      if (!expanded('true'))
        ctx.fail('trigger-expanded', 'the open menu button lacks aria-expanded="true"')
      if (!accessibleName(menu)) ctx.fail('menu-name', 'the menu has no accessible name')
      await waitFor(() => menu.contains(active()))
      if (key === openKeys[0]) await checkItemKeys(ctx, menu, options.typeahead !== false)
      await ctx.press('{Escape}')
      if (!(await waitFor(() => !isVisible(menu))))
        ctx.fail('menu-escape', 'Escape did not close the menu')
      if (active() !== trigger)
        ctx.fail('menu-focus-return', `Escape moved focus to ${describeElement(active())}`)
      if (!expanded('false'))
        ctx.fail('trigger-expanded', 'the menu button kept aria-expanded="true" after Escape')
    }

    trigger.focus()
    await ctx.press(openKeys[0]!)
    const menu = await waitFor(() => menuOf(trigger))
    if (!menu) return
    await waitFor(() => menu.contains(active()))
    const parent = itemsOf(menu).find((i) => i.hasAttribute('aria-haspopup') && !isDisabled(i))
    if (parent) {
      parent.focus()
      await ctx.press(`{${ctx.inlineNext}}`)
      const sub = await waitFor(() => menus().find((m) => m !== menu && !m.contains(menu)))
      if (!sub)
        ctx.fail(
          'submenu-open',
          `${ctx.inlineNext} on ${describeElement(parent)} did not open its submenu`
        )
      else {
        await waitFor(() => sub.contains(active()))
        if (active() !== itemsOf(sub).find((i) => !isDisabled(i)))
          ctx.fail('submenu-first', `opening the submenu focused ${describeElement(active())}`)
        if (parent.getAttribute('aria-expanded') !== 'true')
          ctx.fail('submenu-expanded', 'the submenu parent lacks aria-expanded="true"')
        await ctx.press(`{${ctx.inlinePrevious}}`)
        if (!(await waitFor(() => !isVisible(sub))))
          ctx.fail('submenu-close', `${ctx.inlinePrevious} did not close the submenu`)
        if (active() !== parent)
          ctx.fail(
            'submenu-close',
            `${ctx.inlinePrevious} moved focus to ${describeElement(active())}`
          )
      }
    }

    const first = itemsOf(menu).find((i) => !isDisabled(i) && !i.hasAttribute('aria-haspopup'))
    first?.focus()
    await ctx.press('{Tab}')
    if (!(await waitFor(() => !isVisible(menu)))) ctx.fail('menu-tab', 'Tab did not close the menu')

    if (options.activate === false) return
    trigger.focus()
    await ctx.press(openKeys[0]!)
    const again = await waitFor(() => menuOf(trigger))
    if (!again) return
    await waitFor(() => again.contains(active()))
    const plain = itemsOf(again).find(
      (i) =>
        !isDisabled(i) && i.getAttribute('role') === 'menuitem' && !i.hasAttribute('aria-haspopup')
    )
    if (!plain) return
    plain.focus()
    await ctx.press('{Enter}')
    if (!(await waitFor(() => !isVisible(again))))
      ctx.fail('menu-activate', 'Enter on a menu item did not close the menu')
    else if (active() !== trigger)
      ctx.fail(
        'menu-focus-return',
        `activating an item moved focus to ${describeElement(active())}`
      )
  }
)
