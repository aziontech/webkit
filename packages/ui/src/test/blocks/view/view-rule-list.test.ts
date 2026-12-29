import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import { useRuleEditing } from '../../../../blocks/view/view-rule-list/composables/use-rule-editing'
import type { RuleSeed } from '../../../../blocks/view/view-rule-list/lib/rule-builder'
import { RULE_LIST_COPY } from '../../../../blocks/view/view-rule-list/lib/rule-list-copy'
import RuleBuilderDrawer from '../../../../blocks/view/view-rule-list/parts/rule-builder-drawer.vue'
import {
  sampleApplicationRules,
  sampleFirewallRules,
  sampleRuleCatalog,
  sampleRuleDetails
} from '../../../../blocks/view/view-rule-list/sample'
import EditRule from '../../../../blocks/view/view-rule-list/variants/edit-rule.vue'
import Firewall from '../../../../blocks/view/view-rule-list/variants/firewall.vue'
import Loading from '../../../../blocks/view/view-rule-list/variants/loading.vue'
import NoStatus from '../../../../blocks/view/view-rule-list/variants/no-status.vue'
import Readonly from '../../../../blocks/view/view-rule-list/variants/readonly.vue'
import RulesList from '../../../../blocks/view/view-rule-list/view-rule-list.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { announced } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

const viewRuleListProps = { rules: sampleApplicationRules }
const ruleBuilderDrawerProps = { catalog: sampleRuleCatalog }

const labelOf = (button: Element) => {
  const copy = button.cloneNode(true) as Element
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim() ?? ''
}

useToastRegion()

const namesIn = (root: HTMLElement, phase: string) =>
  Array.from(root.querySelectorAll(`[data-reorder-row^="${phase}"] [data-rule-name]`)).map((a) =>
    a.textContent?.trim()
  )

const requestNames = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('[data-rule-name]')).map((a) => a.textContent?.trim())

const renderEditRuleClosed = async () => {
  const view = render(EditRule)
  const drawer = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
  const close = drawer.querySelector<HTMLButtonElement>('[data-testid="drawer__close"]')!
  await fireEvent.click(close)
  await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), {
    timeout: 3000
  })
  return view
}

describe('view/view-rule-list block', () => {
  beforeEach(async () => {
    await page.viewport(1280, 900)
  })
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it('moves a rule with the arrow keys on its Table grip, announces it and keeps focus on the moved rule', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    const grip = view.getByRole('button', { name: 'Reorder Docs rewrite, position 5 of 5' })
    grip.focus()
    await fireEvent.keyDown(grip, { key: 'ArrowUp' })
    await waitFor(() =>
      expect(document.body.textContent).toContain('Moved Docs rewrite to position 4 of 5.')
    )
    expect(requestNames(view.container as HTMLElement).slice(0, 5)).toEqual([
      'Default rule',
      'Maintenance page',
      'Redirect www',
      'Docs rewrite',
      'API gateway'
    ])
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe(
        'Reorder Docs rewrite, position 4 of 5'
      )
    )
    expect(view.container.textContent).toMatch(/2\s+changes to the rules, not saved yet\./)
  })

  it('keeps the locked default rule first and disables its controls with the reason', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    const grip = view.getByRole('button', { name: 'Reorder Default rule, position 1 of 5' })
    expect(grip.hasAttribute('disabled')).toBe(true)
    await fireEvent.keyDown(view.getByRole('button', { name: /^Reorder Maintenance page/ }), {
      key: 'Home'
    })
    expect(requestNames(view.container as HTMLElement)[0]).toBe('Default rule')
    const up = view.getByRole('button', { name: 'Move Default rule down' })
    expect(up.getAttribute('aria-disabled')).toBe('true')
    expect(up.getAttribute('title')).toBe('The default rule runs first and stays first.')
    expect(
      view.getByRole('button', { name: 'Move Maintenance page up' }).hasAttribute('disabled')
    ).toBe(true)
    expect(view.getByRole('switch', { name: 'Run Default rule' }).hasAttribute('disabled')).toBe(
      true
    )
  })

  it('moves a rule one place with Move down, announces it in its phase and keeps focus', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    await fireEvent.click(view.getByRole('button', { name: 'Move Maintenance page down' }))
    expect(requestNames(view.container as HTMLElement).slice(0, 3)).toEqual([
      'Default rule',
      'Redirect www',
      'Maintenance page'
    ])
    await waitFor(() =>
      expect(announced()).toContain(
        'Maintenance page moved to position 3 of 5 in the Request phase.'
      )
    )
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Move Maintenance page down')
    )
  })

  it('raises the save bar after a change, and Discard restores the saved order', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    expect(view.queryByRole('button', { name: 'Review changes' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Move Compress assets up' }))
    await fireEvent.click(view.getByRole('switch', { name: 'Run Cache bypass' }))
    expect(view.container.textContent).toMatch(/3\s+changes to the rules, not saved yet\./)
    await fireEvent.click(view.getByRole('button', { name: 'Discard' }))
    expect(view.queryByRole('button', { name: 'Review changes' })).toBeNull()
    expect(namesIn(view.container as HTMLElement, 're-c')).toEqual([
      'Cache bypass',
      'Compress assets'
    ])
    await waitFor(() => expect(announced()).toContain('Changes discarded.'))
  })

  it('lists every moved and toggled rule per phase in the review dialog, emits save, then closes when saving ends', async () => {
    const view = render(RulesList, {
      props: {
        ...viewRuleListProps,
        defaultEdits: [
          { phase: 'request', id: 're-docs', to: 2 },
          { phase: 'request', id: 're-maintenance', active: true },
          { phase: 'response', id: 're-security-headers', to: 0 }
        ],
        defaultReviewOpen: true
      }
    })
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    const dialog = document.querySelector('[role="dialog"]') as HTMLElement
    expect(dialog.textContent).toContain('Request phase')
    expect(dialog.textContent).toContain('Response phase')
    expect(dialog.textContent).toMatch(/Docs rewrite\s*moves from position 5 to 3\./)
    expect(dialog.textContent).toMatch(/API gateway\s*moves from position 4 to 5\./)
    expect(dialog.textContent).toMatch(/Maintenance page\s*is turned on\./)
    expect(dialog.textContent).toMatch(/Security headers\s*moves from position 2 to 1\./)
    const save = Array.from(dialog.querySelectorAll('button')).find(
      (button) => labelOf(button) === 'Save'
    ) as HTMLButtonElement
    await fireEvent.click(save)
    const [event, rules] = view.emitted<unknown[]>('save')![0] as [
      MouseEvent,
      { id: string; active: boolean }[]
    ]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(rules.map((rule) => rule.id).slice(0, 5)).toEqual([
      're-default',
      're-maintenance',
      're-docs',
      're-www',
      're-gateway'
    ])
    expect(rules.find((rule) => rule.id === 're-maintenance')?.active).toBe(true)
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
    await view.rerender({ saving: true })
    await view.rerender({ saving: false })
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), {
      timeout: 3000
    })
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Rules by phase')
    )
  })

  it('asks the route guard before leaving an unsaved order, and Discard restores it', async () => {
    const hooks: LeaveGuardHook[] = []
    const uninstall = installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) })
    try {
      const view = render(RulesList, {
        props: { ...viewRuleListProps, defaultEdits: [{ phase: 'request', id: 're-docs', to: 2 }] }
      })
      const before = requestNames(view.container as HTMLElement)
      const leaving = hooks[0]!({ path: '/applications' }, { path: '/applications/1/rules' })
      const dialog = await waitFor(() => {
        const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
        expect(found?.textContent).toContain('Discard')
        return found!
      })
      const discard = Array.from(dialog.querySelectorAll('button')).find(
        (button) => labelOf(button) === 'Discard changes'
      )!
      await fireEvent.click(discard)
      expect(await leaving).toBe(true)
      await waitFor(() => expect(requestNames(view.container as HTMLElement)).not.toEqual(before))
    } finally {
      uninstall()
    }
  })

  it('keeps the review dialog open with Save again when the save fails', async () => {
    const view = render(RulesList, {
      props: {
        ...viewRuleListProps,
        defaultEdits: [{ phase: 'request', id: 're-docs', to: 2 }],
        defaultReviewOpen: true,
        saving: true
      }
    })
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    await view.rerender({ saving: false, saveError: "The new order wasn't saved." })
    const dialog = document.querySelector('[role="dialog"]') as HTMLElement
    await waitFor(() => expect(dialog.textContent).toContain("The new order wasn't saved."))
    expect(
      Array.from(dialog.querySelectorAll('button')).some(
        (button) => labelOf(button) === 'Save again'
      )
    ).toBe(true)
  })

  it('renders the rules it is given instead of the sample, and an empty phase for none', () => {
    const view = render(RulesList, {
      props: {
        rules: [
          {
            id: 'r-1',
            name: 'Block bots',
            description: 'Refuses known bots.',
            phase: 'request',
            author: 'Jane Doe',
            modified: '2026-11-10T09:00:00Z',
            active: true,
            locked: false
          }
        ]
      }
    })
    expect(requestNames(view.container as HTMLElement)).toEqual(['Block bots'])
    expect(view.queryByText('Docs rewrite')).toBeNull()
    expect(view.getByText('No response rules yet')).toBeTruthy()
  })

  it('emits create from Add rule in the heading and with the phase from an empty phase', async () => {
    const view = render(RulesList, { props: { subject: 'firewall', rules: [] } })
    const adds = view.getAllByRole('button', { name: 'Add rule' })
    await fireEvent.click(adds[0])
    await fireEvent.click(adds[1])
    const calls = view.emitted<unknown[]>('create') as [MouseEvent, string?][]
    expect(calls).toHaveLength(2)
    expect(calls[0][0]).toBeInstanceOf(MouseEvent)
    expect(calls[0][1]).toBeUndefined()
    expect(calls[1][1]).toBe('request')
    expect(view.getByText('No rules yet')).toBeTruthy()
  })

  it('lists the rules of a firewall in one table that never names a phase', async () => {
    const view = render(Firewall)
    expect(requestNames(view.container as HTMLElement)).toEqual(
      sampleFirewallRules.map((rule) => rule.name)
    )
    expect(view.getByRole('table', { name: 'Firewall rules, in the order they run' })).toBeTruthy()
    expect(view.queryByRole('heading', { level: 2 })).toBeNull()
    expect(view.container.innerHTML).not.toMatch(/phase/i)
    await expectNoA11yViolations(view.container)
  })

  it('moves a firewall rule, says so with no phase and reviews it', async () => {
    const view = render(Firewall)
    const field = view.getByRole('textbox', {
      name: 'Position of Check bots. Type a number from 1 to 5 to move it.'
    })
    await fireEvent.update(field, '1')
    await fireEvent.keyDown(field, { key: 'Enter' })
    expect(requestNames(view.container as HTMLElement)[0]).toBe('Check bots')
    await waitFor(() => expect(announced()).toContain('Check bots moved to position 1 of 5.'))
    await fireEvent.click(view.getByRole('button', { name: /^Review changes/ }))
    const dialog = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
    expect(dialog.textContent).toMatch(/Check bots\s*moves from position 3 to 1\./)
    expect(dialog.textContent).not.toMatch(/phase/i)
  })

  it('lets labels replace the firewall copy', () => {
    const view = render(RulesList, {
      props: { subject: 'firewall', rules: [], labels: { phaseEmptyTitle: () => 'Nenhuma regra' } }
    })
    expect(view.getByText('Nenhuma regra')).toBeTruthy()
  })

  it('moves a rule to the position typed in its Order cell and keeps focus in the field', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    const field = view.getByRole('textbox', {
      name: 'Position of Docs rewrite in the Request phase. Type a number from 2 to 5 to move it.'
    }) as HTMLInputElement
    expect(field.value).toBe('5')
    field.focus()
    await fireEvent.update(field, '2')
    await fireEvent.keyDown(field, { key: 'Enter' })
    expect(requestNames(view.container as HTMLElement).slice(0, 3)).toEqual([
      'Default rule',
      'Docs rewrite',
      'Maintenance page'
    ])
    await waitFor(() =>
      expect(announced()).toContain('Docs rewrite moved to position 2 of 5 in the Request phase.')
    )
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('data-control')).toBe('position')
    )
    expect((document.activeElement as HTMLInputElement).value).toBe('2')
  })

  it('keeps a rule in place when the typed position is cancelled or not a number', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    const name =
      'Position of Redirect www in the Request phase. Type a number from 2 to 5 to move it.'
    const field = view.getByRole('textbox', { name }) as HTMLInputElement
    await fireEvent.update(field, '5')
    await fireEvent.keyDown(field, { key: 'Escape' })
    await fireEvent.blur(field)
    expect(requestNames(view.container as HTMLElement)[2]).toBe('Redirect www')
    expect((view.getByRole('textbox', { name }) as HTMLInputElement).value).toBe('3')
    await fireEvent.update(view.getByRole('textbox', { name }), 'x')
    await fireEvent.blur(view.getByRole('textbox', { name }))
    expect(requestNames(view.container as HTMLElement)[2]).toBe('Redirect www')
  })

  it('shows the drag handle and the position field, and reveals Move up and down on hover or focus', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    await waitFor(() =>
      expect(view.container.querySelector('[data-reorder-handle]')).not.toBeNull()
    )
    const up = view.getByRole('button', { name: 'Move Docs rewrite up' })
    const pair = up.closest('[data-slot="step-buttons"]')!
    expect(pair.classList.contains('opacity-0')).toBe(true)
    expect(pair.classList.contains('focus-within:opacity-100')).toBe(true)
    expect(pair.classList.contains('[[data-reorder-row]:hover_&]:opacity-100')).toBe(true)
  })

  it('loads each phase with a few skeleton rows, not a full page of ten', async () => {
    const view = render(Loading)
    const tables = await waitFor(() => {
      const found = view.getAllByRole('table')
      expect(found.length).toBe(2)
      return found
    })
    for (const table of tables) {
      const skeleton = within(table).getByTestId('data-table-skeleton')
      expect(skeleton.querySelectorAll('[data-testid="table-row"]').length).toBe(3)
    }
  })

  it('shows a skeleton in place of each phase count while loading', async () => {
    const view = render(Loading)
    const count = await waitFor(() => view.getByTestId('rule-list__count-request'))
    expect(count.querySelector('[data-testid="skeleton"]')).not.toBeNull()
    expect(count.hasAttribute('data-loading')).toBe(true)
    const label = count.querySelector('.in-data-\\[loading\\]\\:sr-only')
    expect(label?.textContent?.trim()).toBe('Loading')
  })

  it('disables the position of the locked rule with its reason', () => {
    const view = render(RulesList, { props: viewRuleListProps })
    const field = view.getByRole('textbox', {
      name: 'Position 1 of Default rule in the Request phase. The default rule runs first and stays first.'
    }) as HTMLInputElement
    expect(field.disabled).toBe(true)
  })

  it('turns reordering off while a filter narrows the list', async () => {
    const view = render(RulesList, { props: { ...viewRuleListProps, defaultSearch: 'cache' } })
    expect(view.getByText(/Reordering is off while a filter narrows the list/)).toBeTruthy()
    const moves = view.getAllByRole('button', { name: /^Move .+ (up|down)$/ })
    expect(moves.length).toBeGreaterThan(0)
    for (const move of moves) {
      expect(move.getAttribute('title')).toMatch(
        /The default rule runs first|Clear the filters to change the order/
      )
    }
    const grips = Array.from(document.querySelectorAll('[data-reorder-handle]'))
    expect(grips.length).toBeGreaterThan(0)
    expect(grips.every((grip) => grip.hasAttribute('disabled'))).toBe(true)
    expect(view.getByTestId('rule-list__count-response').textContent?.trim()).toBe('1 of 3')
  })

  it('takes a saved order at once and sends no request of its own', () => {
    const { rules, commitOrder } = useRuleEditing(undefined, sampleFirewallRules)
    const reversed = [...rules.value].reverse()
    commitOrder(reversed)
    expect(rules.value.map((rule) => rule.id)).toEqual(reversed.map((rule) => rule.id))
  })

  it('edits the rules it is seeded with, such as the firewall rules, instead of the application sample', () => {
    const { rules, addRule, applyRule } = useRuleEditing(undefined, sampleFirewallRules)
    expect(rules.value.map((rule) => rule.id)).toEqual(sampleFirewallRules.map((rule) => rule.id))
    addRule('request')
    applyRule({
      name: 'Block bad bots',
      description: '',
      phase: 'request',
      criteria: [],
      behaviors: [],
      active: true
    })
    expect(rules.value.at(-1)?.name).toBe('Block bad bots')
  })

  it('opens a saved rule again with the criteria and behaviors it was saved with', () => {
    const { rules, editingRule, openRule, applyRule } = useRuleEditing(
      undefined,
      sampleFirewallRules
    )
    openRule(rules.value[1]!)
    applyRule({
      name: 'Block scanners',
      description: '',
      phase: 'request',
      criteria: [
        [
          { id: 1, join: null, variable: '${uri}', operator: 'starts-with', argument: '/admin' },
          {
            id: 2,
            join: 'or',
            variable: '${request_method}',
            operator: 'is-equal',
            argument: 'POST'
          }
        ]
      ],
      behaviors: [{ id: 3, type: 'deny' }],
      active: true
    })
    openRule(rules.value[1]!)
    expect(editingRule.value?.criteria).toEqual([
      {
        conditions: [
          { join: null, variable: '${uri}', operator: 'starts-with', argument: '/admin' },
          { join: 'or', variable: '${request_method}', operator: 'is-equal', argument: 'POST' }
        ]
      }
    ])
    expect(editingRule.value?.behaviors).toEqual([{ type: 'deny' }])
  })

  it('opens on the rule builder with a rule loaded (EditRule)', async () => {
    render(EditRule)
    const drawer = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
    expect(drawer.textContent).toContain('Edit rule')
    expect(drawer.querySelector<HTMLInputElement>('#rule-name')!.value).toBe('Docs rewrite')
  })

  it('ends the rule builder footer with Cancel then Save, and Cancel closes it (EditRule)', async () => {
    render(EditRule)
    const drawer = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
    const footer = drawer.querySelector('[data-testid="panel-footer"]') as HTMLElement
    const buttons = Array.from(footer.querySelectorAll('button'))
    expect(buttons.map((button) => labelOf(button))).toEqual(['Cancel', 'Save'])
    await fireEvent.click(buttons[0]!)
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull())
  })

  it('opens the rule builder as Edit rule from a name and as Add rule from the header (EditRule)', async () => {
    const view = await renderEditRuleClosed()
    await fireEvent.click(view.getByRole('button', { name: 'Docs rewrite' }))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    const drawer = document.querySelector('[role="dialog"]') as HTMLElement
    expect(drawer.textContent).toContain('Edit rule')
    const name = drawer.querySelector<HTMLInputElement>('#rule-name')!
    expect(name.value).toBe('Docs rewrite')
    await fireEvent.update(name, 'Docs rewrite v2')
    const save = Array.from(drawer.querySelectorAll('button')).find(
      (button) => labelOf(button) === 'Save'
    ) as HTMLButtonElement
    await fireEvent.click(save)
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), {
      timeout: 3000
    })
    expect(view.getByRole('button', { name: 'Docs rewrite v2' })).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Review changes' })).toBeNull()

    await fireEvent.click(view.getAllByRole('button', { name: 'Add rule' })[0])
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    const adding = document.querySelector('[role="dialog"]') as HTMLElement
    expect(adding.textContent).toContain('Add rule')
    expect(adding.querySelector<HTMLInputElement>('#rule-name')!.value).toBe('')
  })

  it('keeps an unsaved move when a rule is edited, and lands a new rule last in its phase (EditRule)', async () => {
    const view = await renderEditRuleClosed()
    await fireEvent.click(view.getByRole('button', { name: 'Move Maintenance page down' }))
    await fireEvent.click(view.getByRole('button', { name: 'Docs rewrite' }))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    const drawer = document.querySelector('[role="dialog"]') as HTMLElement
    expect(drawer.querySelector('[role="radiogroup"][aria-label="Phase"]')).toBeNull()
    expect(drawer.textContent).toContain('Request phase')
    expect(drawer.textContent).toContain('Choose when this rule runs and what it does.')
    await fireEvent.update(drawer.querySelector<HTMLInputElement>('#rule-name')!, 'Docs moved')
    const submit = (root: HTMLElement) =>
      Array.from(root.querySelectorAll('button')).find(
        (button) => labelOf(button) === 'Save'
      ) as HTMLButtonElement
    await fireEvent.click(submit(drawer))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), {
      timeout: 3000
    })
    expect(requestNames(view.container as HTMLElement).slice(0, 5)).toEqual([
      'Default rule',
      'Redirect www',
      'Maintenance page',
      'API gateway',
      'Docs moved'
    ])
    expect(view.container.textContent).toMatch(/2\s+changes to the rules, not saved yet\./)

    await fireEvent.click(view.getAllByRole('button', { name: 'Add rule' })[0])
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    const adding = document.querySelector('[role="dialog"]') as HTMLElement
    await fireEvent.update(adding.querySelector<HTMLInputElement>('#rule-name')!, 'Geo block')
    const variable = adding.querySelector<HTMLInputElement>('input[role="combobox"]')!
    await fireEvent.click(submit(adding))
    await waitFor(() => expect(document.activeElement).toBe(variable))
    await fireEvent.update(variable, '${uri}')
    await fireEvent.blur(variable)
    await fireEvent.click(submit(adding))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), {
      timeout: 3000
    })
    expect(requestNames(view.container as HTMLElement).slice(0, 6)).toEqual([
      'Default rule',
      'Redirect www',
      'Maintenance page',
      'API gateway',
      'Docs moved',
      'Geo block'
    ])
    expect(view.container.textContent).toMatch(/2\s+changes to the rules, not saved yet\./)
  })

  it('folds the position controls into a Move menu on a phone in EditRule too', async () => {
    await page.viewport(390, 844)
    const view = await renderEditRuleClosed()
    await waitFor(() =>
      expect(view.getByRole('button', { name: 'Move Docs rewrite, position 5 of 5' })).toBeTruthy()
    )
  })

  it('focuses Filter rules on / with nothing focused', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    const field = await waitFor(() => view.getByRole('combobox', { name: 'Filter rules' }))
    ;(document.activeElement as HTMLElement | null)?.blur()
    await fireEvent.keyDown(document.body, { key: '/' })
    await waitFor(() => expect(document.activeElement).toBe(field))
  })

  it('names each rule with a link button that emits edit with the event and the rule', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    await fireEvent.click(view.getByRole('button', { name: 'Docs rewrite' }))
    const [event, rule] = view.emitted<unknown[]>('edit')![0] as [MouseEvent, { name: string }]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(rule.name).toBe('Docs rewrite')
  })

  it('offers Clear filters in a phase the filter empties', async () => {
    const view = render(RulesList, { props: viewRuleListProps })
    await userEvent.type(view.getByRole('combobox', { name: 'Filter rules' }), 'kubernetes{Enter}')
    const clear = await waitFor(() => view.getAllByRole('button', { name: 'Clear filters' }))
    await fireEvent.click(clear[0]!)
    await waitFor(() =>
      expect(view.queryAllByRole('button', { name: 'Clear filters' })).toEqual([])
    )
  })

  it('replaces the phases with a danger alert whose Try again emits retry when the rules fail to load', async () => {
    const view = render(RulesList, {
      props: { error: 'Could not load the rules. Check your connection and retry.' }
    })
    expect(
      view.getByText('Could not load the rules. Check your connection and retry.')
    ).toBeTruthy()
    expect(view.queryByText('Docs rewrite')).toBeNull()
    expect(view.getByRole('button', { name: 'Add rule' }).hasAttribute('disabled')).toBe(true)
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')).toHaveLength(1)
  })

  it('folds the position controls into a Move menu on a phone and moves the rule from it', async () => {
    await page.viewport(390, 844)
    const view = render(RulesList, { props: viewRuleListProps })
    const trigger = await waitFor(() =>
      view.getByRole('button', { name: 'Move Docs rewrite, position 5 of 5' })
    )
    expect(view.queryByRole('textbox', { name: /^Position of Docs rewrite/ })).toBeNull()
    expect(view.container.querySelectorAll('[data-reorder-handle]')).toHaveLength(0)
    for (const table of view.getAllByRole('table')) {
      const headers = within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent?.trim())
      expect(headers).toEqual(['Name', 'Status', 'Move'])
    }
    await fireEvent.click(trigger)
    const up = await waitFor(() => {
      const item = Array.from(document.body.querySelectorAll('[role="menuitem"]')).find((node) =>
        node.textContent?.includes('Move up')
      )
      expect(item).toBeTruthy()
      return item as HTMLElement
    })
    await fireEvent.click(up)
    await waitFor(() =>
      expect(requestNames(view.container as HTMLElement).slice(0, 5)).toEqual([
        'Default rule',
        'Maintenance page',
        'Redirect www',
        'Docs rewrite',
        'API gateway'
      ])
    )
  })

  it('scrolls in its own ScrollArea when scrollable', () => {
    const view = render(RulesList, { props: { ...viewRuleListProps, scrollable: true } })
    expect(view.getByRole('region', { name: 'Rules' }).dataset['slot']).toBe('scroll-area')
  })

  it('blocks a guarded route change while the rule builder drawer is open and edited', async () => {
    const hooks: LeaveGuardHook[] = []
    const uninstall = installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) })
    try {
      const view = render(RuleBuilderDrawer, {
        props: {
          ...ruleBuilderDrawerProps,
          open: true,
          seed: {
            name: 'Block bots',
            description: '',
            phase: 'request' as const,
            status: 'Active',
            criteria: [
              {
                conditions: [
                  { join: null, variable: '${uri}', operator: 'is-equal', argument: '/' }
                ]
              }
            ],
            behaviors: [{ type: 'deliver' }]
          }
        }
      })
      const drawer = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
      const name = await waitFor(() => within(drawer).getByRole('textbox', { name: /^Name\b/ }))
      await fireEvent.update(name, 'Block crawlers')
      const leaving = hooks[0]!({ path: '/applications/1/rules' }, { path: '/applications' })
      const ask = await waitFor(() => {
        const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
        expect(found?.textContent).toContain('Discard')
        return found!
      })
      const keep = Array.from(ask.querySelectorAll('button')).find(
        (button) => labelOf(button) === 'Keep editing'
      )!
      await fireEvent.click(keep)
      expect(await leaving).toBe(false)
      expect((name as HTMLInputElement).value).toBe('Block crawlers')
      expect(view.emitted('update:open')).toBeUndefined()
    } finally {
      uninstall()
    }
  })

  it('renames its heading, filter and actions through labels', () => {
    const { container, getByRole, getByLabelText } = render(RulesList, {
      props: {
        ...viewRuleListProps,
        labels: { title: 'Regras', addRule: 'Adicionar regra', filterAriaLabel: 'Filtrar regras' }
      }
    })
    expect(getByRole('heading', { name: 'Regras' })).toBeTruthy()
    expect(getByLabelText('Filtrar regras')).toBeTruthy()
    const buttons = Array.from(container.querySelectorAll('button')).map(labelOf)
    expect(buttons).toContain('Adicionar regra')
    expect(container.textContent).toContain('Documentation')
  })

  it('shows a version that cannot change as read-only, with no way to reorder, switch, edit or add', async () => {
    const view = render(Readonly)
    expect(view.getByText('Read-only')).toBeTruthy()
    expect(view.getByText(/Version 4 serves production traffic/)).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Add rule' })).toBeNull()
    expect(view.queryByRole('switch')).toBeNull()
    expect(view.queryByRole('button', { name: /^Edit / })).toBeNull()
    expect(view.queryByRole('button', { name: /^Move / })).toBeNull()
    expect(view.container.querySelectorAll('[data-reorder-handle]')).toHaveLength(0)
    expect(requestNames(view.container as HTMLElement)).toContain('Docs rewrite')
    const [request] = view.getAllByRole('table')
    expect(
      within(request)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent?.trim())
    ).toEqual(['Position', 'Name', 'Description', 'Status', 'Last modified'])
    expect(within(request).getAllByText('Inactive').length).toBeGreaterThan(0)
    expect(view.container.textContent).not.toContain('Turn a rule off')
    await expectNoA11yViolations(view.container)
  })

  it('NoStatus: an API with no active field and no lock shows no Status column and moves every rule', async () => {
    const view = render(NoStatus)
    expect(view.queryByRole('switch')).toBeNull()
    expect(view.queryByText('Default')).toBeNull()
    expect(requestNames(view.container as HTMLElement)).not.toContain('Default rule')
    for (const table of view.getAllByRole('table')) {
      const headers = within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent?.trim())
      expect(headers).toContain('Name')
      expect(headers).not.toContain('Status')
    }
    expect(view.container.textContent).not.toContain('Turn a rule off')
    const [first] = requestNames(view.container as HTMLElement)
    const grip = view.getByRole('button', { name: new RegExp(`^Reorder ${first}, position 1 of`) })
    expect(grip.hasAttribute('disabled') || grip.getAttribute('aria-disabled') === 'true').toBe(
      false
    )
    await expectNoA11yViolations(view.container)
  })

  it('drops the status edits it opens with when the rules carry no status', () => {
    const view = render(RulesList, {
      props: {
        ...viewRuleListProps,
        showStatus: false,
        defaultEdits: [{ phase: 'request', id: 're-www', active: false }]
      }
    })
    expect(view.queryByRole('button', { name: 'Review changes' })).toBeNull()
  })

  it('ignores unsaved edits and keeps an empty phase without Add rule when read-only', () => {
    const edited = render(RulesList, {
      props: {
        ...viewRuleListProps,
        readonly: true,
        defaultEdits: [{ phase: 'request', id: 're-www', active: false }]
      }
    })
    expect(edited.queryByRole('button', { name: 'Review changes' })).toBeNull()
    expect(edited.getByText(/This version is read-only/)).toBeTruthy()
    edited.unmount()
    const empty = render(RulesList, { props: { readonly: true, subject: 'firewall', rules: [] } })
    expect(empty.getByText('No rules in this version')).toBeTruthy()
    expect(empty.queryByRole('button', { name: 'Add rule' })).toBeNull()
  })
})

describe('view/view-rule-list rule builder drawer contract (A8-B04-2, A8-B04-7)', () => {
  const seed: RuleSeed = {
    name: 'Docs rewrite',
    description: '',
    phase: 'request',
    criteria: [
      { conditions: [{ join: null, variable: '${uri}', operator: 'starts-with', argument: '/' }] }
    ],
    behaviors: [{ type: 'deliver' }],
    status: 'Active'
  }
  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
  const save = (root: HTMLElement) =>
    Array.from(root.querySelectorAll('button')).find(
      (button) => labelOf(button) === 'Save'
    ) as HTMLButtonElement

  it('emits apply with the event and the form at once, and closes when the app sets no saving', async () => {
    const view = render(RuleBuilderDrawer, {
      props: { ...ruleBuilderDrawerProps, open: true, seed }
    })
    const drawer = await waitFor(() => dialog()!)
    await fireEvent.click(save(drawer))
    const [[event, form]] = view.emitted<[Event, { name: string }]>('apply')!
    expect(event).toBeInstanceOf(Event)
    expect(form.name).toBe('Docs rewrite')
    expect(view.emitted<[boolean]>('update:open')?.at(-1)).toEqual([false])
  })

  it('drops the Status group and its switch when the rules carry no status', async () => {
    render(RuleBuilderDrawer, { props: { ...ruleBuilderDrawerProps, open: true, seed } })
    const drawer = await waitFor(() => dialog()!)
    expect(within(drawer).getByRole('switch', { name: 'Active' })).toBeTruthy()
    cleanup()
    render(RuleBuilderDrawer, {
      props: { ...ruleBuilderDrawerProps, open: true, seed, showStatus: false }
    })
    const reduced = await waitFor(() => dialog()!)
    expect(within(reduced).queryByRole('switch', { name: 'Active' })).toBeNull()
    expect(reduced.textContent).not.toContain('Status')
  })

  it('stays open while the app saves, shows the refusal, and closes when saving ends', async () => {
    const open = ref(true)
    const saving = ref(false)
    const saveError = ref('')
    render(
      defineComponent({
        setup: () => () =>
          h(RuleBuilderDrawer, {
            open: open.value,
            'onUpdate:open': (value: boolean) => (open.value = value),
            seed,
            saving: saving.value,
            saveError: saveError.value,
            onApply: () => {
              saving.value = true
            }
          })
      })
    )
    const drawer = await waitFor(() => dialog()!)
    await fireEvent.click(save(drawer))
    await nextTick()
    await nextTick()
    expect(open.value).toBe(true)
    expect(drawer.querySelector('fieldset')!.disabled).toBe(true)
    saveError.value = 'The rule name is taken.'
    saving.value = false
    await waitFor(() => expect(drawer.textContent).toContain('The rule name is taken.'))
    expect(open.value).toBe(true)
    saveError.value = ''
    await fireEvent.click(save(drawer))
    await nextTick()
    expect(saving.value).toBe(true)
    saving.value = false
    await waitFor(() => expect(open.value).toBe(false))
  })

  it('stays open on Escape, with no Close, while the app saves (A9-B07-3)', async () => {
    const view = render(RuleBuilderDrawer, {
      props: { ...ruleBuilderDrawerProps, open: true, seed, saving: true }
    })
    const drawer = await waitFor(() => dialog()!)
    await fireEvent.keyDown(drawer, { key: 'Escape' })
    expect(within(drawer).queryByRole('button', { name: 'Close' })).toBeNull()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(view.emitted('update:open')).toBeUndefined()
    await view.rerender({ saving: false, saveError: 'The rule name is taken.' })
    await waitFor(() => expect(drawer.textContent).toContain('The rule name is taken.'))
    await fireEvent.keyDown(drawer, { key: 'Escape' })
    await waitFor(() => expect(view.emitted('update:open')).toEqual([[false]]))
  })

  it('focuses the missing variable, not the filled name (A9-B07-6)', async () => {
    const condition = { join: null, variable: '', operator: 'starts-with', argument: '/' }
    render(RuleBuilderDrawer, {
      props: {
        ...ruleBuilderDrawerProps,
        open: true,
        seed: { ...seed, criteria: [{ conditions: [condition] }] }
      }
    })
    const drawer = await waitFor(() => dialog()!)
    await fireEvent.click(save(drawer))
    await waitFor(() => expect(document.activeElement?.getAttribute('aria-invalid')).toBe('true'))
    expect(document.activeElement?.id).not.toBe('rule-name')
    expect(drawer.contains(document.activeElement)).toBe(true)
  })

  it('reads the phases and operators from labels and the behaviors from the catalog', async () => {
    render(RuleBuilderDrawer, {
      props: {
        open: true,
        labels: {
          phaseRequest: 'Requisição',
          phaseTitle: (phase: string) => `Etapa de ${phase}`,
          operatorIsEqual: 'é igual a'
        },
        catalog: {
          ...sampleRuleCatalog,
          behaviors: [{ value: 'deliver', label: 'Entregar', phases: ['request'], argument: null }]
        }
      }
    })
    const drawer = await waitFor(() => dialog()!)
    expect(drawer.textContent).toContain('Etapa de Requisição')
    expect(drawer.textContent).toContain('é igual a')
    expect(drawer.textContent).toContain('Entregar')
    expect(drawer.textContent).not.toContain('Request phase')
  })
})

describe('view/view-rule-list rule behaviors (A9-B07-7, A9-B07-8)', () => {
  const seedWith = (phase: RuleSeed['phase'], ...types: string[]): RuleSeed => ({
    name: 'Docs rewrite',
    description: '',
    phase,
    criteria: [
      { conditions: [{ join: null, variable: '${uri}', operator: 'starts-with', argument: '/' }] }
    ],
    behaviors: types.map((type) => ({ type })),
    status: 'Active'
  })
  const behaviorsShown = () =>
    Array.from(document.querySelectorAll('[role="dialog"] [data-control="type"]')).map((trigger) =>
      trigger.textContent?.trim()
    )
  const controls = (name: string) =>
    Array.from(document.querySelectorAll<HTMLElement>(`[role="dialog"] [data-control="${name}"]`))
  const openBuilder = async (...types: string[]) => {
    render(RuleBuilderDrawer, {
      props: { ...ruleBuilderDrawerProps, open: true, seed: seedWith('request', ...types) }
    })
    await waitFor(() => expect(controls('type')).toHaveLength(types.length))
  }

  it('moves a behavior several steps with the arrow keys, keeps focus on its handle and announces it', async () => {
    await openBuilder('enable-gzip', 'bypass-cache', 'deliver')
    controls('handle')[2]!.focus()
    await userEvent.keyboard('{ArrowUp}')
    await waitFor(() => expect(document.activeElement).toBe(controls('handle')[1]))
    await waitFor(() => expect(announced()).toContain('Deliver moved to position 2 of 3.'))
    await userEvent.keyboard('{ArrowUp}')
    await waitFor(() => expect(document.activeElement).toBe(controls('handle')[0]))
    expect(behaviorsShown()[0]).toBe('Deliver')
    await userEvent.keyboard('{ArrowUp}')
    expect(behaviorsShown()[0]).toBe('Deliver')
    expect(document.activeElement).toBe(controls('handle')[0])
  })

  it('keeps focus on the moved behavior when its move button turns off, and on a neighbor after a removal', async () => {
    await openBuilder('bypass-cache', 'deliver')
    controls('up')[1]!.focus()
    await userEvent.keyboard('{Enter}')
    expect(behaviorsShown()).toEqual(['Deliver', 'Bypass Cache'])
    await waitFor(() => expect(document.activeElement).toBe(controls('handle')[0]))
    await fireEvent.click(
      within(document.body).getAllByRole('button', { name: 'Remove behavior' })[0]!
    )
    expect(behaviorsShown()).toEqual(['Bypass Cache'])
    await waitFor(() => expect(document.activeElement).toBe(controls('type')[0]))
  })

  it('keeps the behaviors of a response rule opened after a request rule, even one outside the catalog', async () => {
    const view = render(RuleBuilderDrawer, {
      props: { ...ruleBuilderDrawerProps, open: true, seed: seedWith('request', 'deliver') }
    })
    await waitFor(() => expect(behaviorsShown()).toEqual(['Deliver']))
    await view.rerender({ open: false })
    await view.rerender({ open: true, seed: seedWith('response', 'bypass-cache', 'custom-step') })
    await waitFor(() => expect(behaviorsShown()).toEqual(['Bypass Cache', 'custom-step']))
    await fireEvent.click(within(document.body).getByRole('button', { name: /^Save/ }))
    const [[, form]] = view.emitted<[Event, { behaviors: { type: string }[] }]>('apply')!
    expect(form.behaviors.map((behavior) => behavior.type)).toEqual(['bypass-cache', 'custom-step'])
  })

  it('joins the condition groups by and, and keeps the or of a condition', async () => {
    const view = render(RuleBuilderDrawer, {
      props: {
        ...ruleBuilderDrawerProps,
        open: true,
        seed: { ...seedWith('request', 'deliver'), ...sampleRuleDetails['re-docs'] }
      }
    })
    const drawer = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
    expect(within(drawer).getByTestId('attribute-editor__connector').textContent).toBe('and')
    expect(within(drawer).getByRole('button', { name: 'or, change combinator' })).toBeTruthy()
    expect(within(drawer).getByRole('button', { name: 'Add AND group' })).toBeTruthy()
    expect(RULE_LIST_COPY.criteriaHint).toContain('every group must match')
    await fireEvent.click(within(drawer).getByRole('button', { name: /^Save/ }))
    const [[, form]] = view.emitted<[Event, { criteria: { join: string | null }[][] }]>('apply')!
    expect(form.criteria.map((group) => group.map(({ join }) => join))).toEqual([
      [null, 'or'],
      [null]
    ])
  })

  it('drops the argument when the operator takes none', async () => {
    const view = render(RuleBuilderDrawer, {
      props: { ...ruleBuilderDrawerProps, open: true, seed: seedWith('request', 'deliver') }
    })
    await waitFor(() => expect(behaviorsShown()).toEqual(['Deliver']))
    const criteria = document.body.querySelector<HTMLElement>('[data-row] button[role="combobox"]')!
    await userEvent.click(criteria)
    await userEvent.click(await within(document.body).findByRole('option', { name: 'exists' }))
    await waitFor(() => expect(criteria.textContent).toContain('exists'))
    expect(criteria.isConnected).toBe(true)
    await fireEvent.click(within(document.body).getByRole('button', { name: /^Save/ }))
    const [[, form]] =
      view.emitted<[Event, { criteria: { operator: string; argument: string }[][] }]>('apply')!
    expect(form.criteria[0]?.[0]).toMatchObject({ operator: 'exists', argument: '' })
  })

  it('gives every sample rule only behaviors its phase offers', () => {
    const phases = Object.fromEntries(sampleApplicationRules.map((rule) => [rule.id, rule.phase]))
    for (const [id, details] of Object.entries(sampleRuleDetails)) {
      for (const { type } of details?.behaviors ?? []) {
        const definition = sampleRuleCatalog.behaviors.find((behavior) => behavior.value === type)
        if (phases[id]) expect(definition?.phases, `${id} ${type}`).toContain(phases[id])
      }
    }
  })
})

describe('view/view-rule-list with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(RulesList)
    await waitFor(() => expect(view.container.textContent).toContain('No request rules yet'))
    expect(view.container.textContent).not.toContain('Docs rewrite')
  })
})
