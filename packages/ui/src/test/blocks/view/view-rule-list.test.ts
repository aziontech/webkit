import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, ref } from 'vue'

import EditRuleBuilder, {
  type RuleBuilderRule
} from '../../../../blocks/edit/edit-rule-builder/edit-rule-builder.vue'
import { FIREWALL_RULE_SOURCES } from '../../../../blocks/edit/edit-rule-builder/lib/firewall-rules-copy'
import {
  sampleFirewallRule,
  sampleFirewallSources,
  sampleRule,
  sampleRuleSources
} from '../../../../blocks/edit/edit-rule-builder/sample'
import {
  sampleApplicationRules,
  sampleFirewallRules
} from '../../../../blocks/view/view-rule-list/sample'
import Firewall from '../../../../blocks/view/view-rule-list/variants/firewall.vue'
import Loading from '../../../../blocks/view/view-rule-list/variants/loading.vue'
import NoStatus from '../../../../blocks/view/view-rule-list/variants/no-status.vue'
import Readonly from '../../../../blocks/view/view-rule-list/variants/readonly.vue'
import RulesList, {
  type RuleListRule,
  type RuleListSubject
} from '../../../../blocks/view/view-rule-list/view-rule-list.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { announced } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

const viewRuleListProps = { rules: sampleApplicationRules }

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

describe('view/view-rule-list with edit/edit-rule-builder', () => {
  const drawer = () => document.querySelector<HTMLElement>('[role="dialog"]')
  const buttonIn = (root: HTMLElement, name: string) =>
    Array.from(root.querySelectorAll('button')).find((button) => labelOf(button) === name)!
  const saveRule = async () => {
    await fireEvent.click(buttonIn(drawer()!, 'Save'))
    await waitFor(() => expect(drawer()).toBeNull(), { timeout: 3000 })
  }

  const RulesPage = defineComponent({
    props: { subject: { type: String as () => RuleListSubject, default: 'application' } },
    setup(props) {
      const firewall = props.subject === 'firewall'
      const rules = ref(firewall ? sampleFirewallRules : sampleApplicationRules)
      const open = ref(false)
      const editing = ref<RuleListRule | null>(null)
      const phase = ref<string>()
      const openOn = (row: RuleListRule | null, startIn?: string) => {
        editing.value = row
        phase.value = startIn
        open.value = true
      }
      const submit = (_event: Event, { name, description, active, phase }: RuleBuilderRule) => {
        const row = editing.value
        const facts = { name, description, active }
        rules.value = row
          ? rules.value.map((rule) => (rule.id === row.id ? { ...rule, ...facts } : rule))
          : [
              ...rules.value,
              {
                ...sampleApplicationRules[1]!,
                ...facts,
                id: 'new-rule',
                phase: phase === 'response' ? 'response' : 'request'
              }
            ]
      }
      return () => [
        h(RulesList, {
          subject: props.subject,
          rules: rules.value,
          onEdit: (_event: MouseEvent, row: RuleListRule) => openOn(row),
          onCreate: (_event: MouseEvent, startIn?: string) => openOn(null, startIn)
        }),
        h(EditRuleBuilder, {
          open: open.value,
          'onUpdate:open': (value: boolean) => (open.value = value),
          rule: editing.value && {
            ...(firewall ? sampleFirewallRule : sampleRule),
            name: editing.value.name
          },
          defaultPhase: phase.value,
          phases: firewall ? [] : undefined,
          sources: firewall
            ? { ...FIREWALL_RULE_SOURCES, ...sampleFirewallSources }
            : sampleRuleSources,
          trigger: false,
          onSubmit: submit
        })
      ]
    }
  })

  it('opens one drawer to edit and to add, and keeps an unsaved move through both', async () => {
    await page.viewport(1280, 900)
    const view = render(RulesPage)
    await fireEvent.click(view.getByRole('button', { name: 'Move Maintenance page down' }))
    await fireEvent.click(view.getByRole('button', { name: 'Docs rewrite' }))
    await waitFor(() => expect(drawer()?.textContent).toContain('Edit rule'))
    const name = () => drawer()!.querySelector<HTMLInputElement>('#rule-name')!
    expect(name().value).toBe('Docs rewrite')
    await fireEvent.update(name(), 'Docs moved')
    await saveRule()
    await fireEvent.click(view.getAllByRole('button', { name: 'Add rule' })[0]!)
    await waitFor(() => expect(drawer()?.textContent).toContain('Add rule'))
    expect(name().value).toBe('')
    await fireEvent.update(name(), 'Geo block')
    const variable = drawer()!.querySelector<HTMLInputElement>('input[role="combobox"]')!
    await fireEvent.update(variable, '${uri}')
    await fireEvent.blur(variable)
    await saveRule()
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

  it('edits a firewall rule in the same drawer, with no phase', async () => {
    const view = render(RulesPage, { props: { subject: 'firewall' } })
    await fireEvent.click(view.getByRole('button', { name: 'Protect login' }))
    await waitFor(() => expect(drawer()?.textContent).toContain('Set WAF'))
    expect(drawer()!.querySelector('[data-testid="edit-rule-builder__phase"]')).toBeNull()
    await fireEvent.update(
      drawer()!.querySelector<HTMLInputElement>('#rule-name')!,
      'Protect sign-in'
    )
    await saveRule()
    expect(view.getByRole('button', { name: 'Protect sign-in' })).toBeTruthy()
  })
})

describe('view/view-rule-list with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(RulesList)
    await waitFor(() => expect(view.container.textContent).toContain('No request rules yet'))
    expect(view.container.textContent).not.toContain('Docs rewrite')
  })
})
