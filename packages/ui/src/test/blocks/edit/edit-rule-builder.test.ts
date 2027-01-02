import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import EditRuleBuilder, {
  type RuleBuilderRule
} from '../../../../blocks/edit/edit-rule-builder/edit-rule-builder.vue'
import { FIREWALL_RULE_SOURCES } from '../../../../blocks/edit/edit-rule-builder/lib/firewall-rules-copy'
import { RULE_BUILDER_COPY } from '../../../../blocks/edit/edit-rule-builder/lib/rule-builder-copy'
import {
  sampleFirewallRule,
  sampleRule,
  sampleRuleSources
} from '../../../../blocks/edit/edit-rule-builder/sample'
import RuleBuilderComposed from '../../../../blocks/edit/edit-rule-builder/variants/composed.vue'
import RuleBuilderReadonly from '../../../../blocks/edit/edit-rule-builder/variants/readonly.vue'
import RuleBuilderSaveError from '../../../../blocks/edit/edit-rule-builder/variants/save-error.vue'
import RuleBuilderSinglePhase from '../../../../blocks/edit/edit-rule-builder/variants/single-phase.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const wait = { timeout: 4000 }

const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null

const labelOf = (node: Node): string =>
  node.nodeType === Node.TEXT_NODE
    ? (node.textContent ?? '')
    : node instanceof Element && node.getAttribute('aria-hidden') === 'true'
      ? ''
      : Array.from(node.childNodes).map(labelOf).join('')

const buttonIn = (root: Document | HTMLElement, text: string) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => labelOf(button).trim() === text
  ) as HTMLButtonElement

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})

const openRuleDrawer = async (label: string) => {
  await userEvent.click(buttonIn(document, label))
  await waitFor(() => expect(dialog()).not.toBeNull())
  return dialog() as HTMLElement
}
describe('edit-rule-builder behaviors', () => {
  it('follows v-model:open and asks before a changed form closes', async () => {
    const view = render(EditRuleBuilder, { props: { open: true } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    const panel = dialog() as HTMLElement
    await userEvent.type(panel.querySelector('input') as HTMLInputElement, 'Cache images')
    await userEvent.click(buttonIn(panel, 'Cancel'))
    await waitFor(() => expect(buttonIn(document, 'Discard changes')).toBeDefined())
    expect(view.emitted('update:open')).toBeUndefined()
    await userEvent.click(buttonIn(document, 'Discard changes'))
    await waitFor(() => expect(view.emitted('update:open')).toEqual([[false]]), wait)
  })

  it('ends the drawer footer with Cancel then Save, and Cancel closes it', async () => {
    render(EditRuleBuilder)
    const panel = await openRuleDrawer('Add rule')
    const footer = panel.querySelector('[data-testid="panel-footer"]') as HTMLElement
    expect(
      Array.from(footer.querySelectorAll('button')).map((button) => labelOf(button).trim())
    ).toEqual(['Cancel', 'Save'])
    expect(buttonIn(footer, 'Save').getAttribute('aria-keyshortcuts')).toBe(
      'Meta+Enter Control+Enter'
    )
    await userEvent.click(buttonIn(footer, 'Cancel'))
    await waitFor(() => expect(dialog()).toBeNull(), wait)
  })

  it('waits on Add behavior while the last behavior ends the rule', async () => {
    render(EditRuleBuilder)
    const panel = await openRuleDrawer('Add rule')
    const behaviors = panel.querySelector('[aria-label="Behaviors"]') as HTMLElement
    expect(behaviors).not.toBeNull()
    expect(buttonIn(panel, 'Add behavior').disabled).toBe(true)
    expect(panel.textContent).toContain('Deliver ends the rule. Nothing after it runs.')
    expect(panel.querySelector('span[role="button"]')).toBeNull()
  })

  it('reorders behaviors through the AttributeEditor controls', async () => {
    render(RuleBuilderComposed)
    const panel = await openRuleDrawer('Edit rule')
    const behaviors = panel
      .querySelector('[aria-label="Behaviors"]')
      ?.closest('[data-mode]') as HTMLElement
    const placeholders = () =>
      Array.from(behaviors.querySelectorAll<HTMLInputElement>('input[aria-label="Path"]')).map(
        (input) => input.value
      )
    expect(placeholders()).toEqual(['/documentation${uri}'])
    const rows = () => Array.from(behaviors.querySelectorAll('[data-row]'))
    expect(rows()[0].textContent).toContain('Rewrite Request')
    await fireEvent.click(within(behaviors).getByRole('button', { name: 'Move item 2 up' }))
    await waitFor(() => expect(rows()[0].textContent).toContain('Set Cache Policy'))
  })

  it('shows the empty-name error as a Field.Error, the same look as the criteria errors', async () => {
    render(EditRuleBuilder)
    const panel = await openRuleDrawer('Add rule')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => {
      const nameField = (panel.querySelector('#rule-name') as HTMLElement).closest(
        '[data-slot="field"], [data-testid="field"]'
      ) as HTMLElement
      const error = nameField.querySelector('[data-slot="field-error"]')
      expect(error?.textContent).toContain('Name is required.')
      expect(error?.querySelector('.az-circle-alert')).not.toBeNull()
    }, wait)
  })

  it('keeps the drawer open with a danger alert when the save fails', async () => {
    render(EditRuleBuilder, {
      props: { rule: sampleRule, error: 'Rule not saved. You are offline.' }
    })
    const panel = await openRuleDrawer('Edit rule')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(
      () =>
        expect(
          panel.querySelector('[data-testid="rule-builder-save-error"]')?.textContent
        ).toContain('Rule not saved.'),
      wait
    )
    expect(dialog()).not.toBeNull()
  })
})

describe('edit-rule-builder data contract', () => {
  const given: RuleBuilderRule = {
    name: 'Block admin',
    description: '',
    phase: 'request',
    criteria: [[{ join: null, variable: '${uri}', operator: 'starts-with', argument: '/admin' }]],
    behaviors: [{ type: 'deny' }],
    active: false
  }

  it('opens on the rule it is given', async () => {
    render(EditRuleBuilder, { props: { rule: given, defaultOpen: true } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    const panel = dialog() as HTMLElement
    expect((panel.querySelector('#rule-name') as HTMLInputElement).value).toBe('Block admin')
    expect(panel.textContent).toContain('Edit rule')
  })

  it('states the locked phase as text, not as a disabled choice', async () => {
    render(EditRuleBuilder, { props: { rule: given, defaultOpen: true } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    const panel = dialog() as HTMLElement
    const phase = panel.querySelector('[data-testid="edit-rule-builder__phase"]')
    expect(phase?.textContent).toContain('Request phase')
    expect(phase?.getAttribute('data-variant')).toBe('inline')
    expect(panel.querySelector('[role="radiogroup"][aria-label="Phase"]')).toBeNull()
  })

  it('submits the drawer form on Command Enter, the same as Save', async () => {
    const { emitted } = render(EditRuleBuilder, { props: { rule: given } })
    const panel = await openRuleDrawer('Edit rule')
    panel.querySelector('input')?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        ...(/mac/i.test(navigator.platform || navigator.userAgent)
          ? { metaKey: true }
          : { ctrlKey: true })
      })
    )
    await waitFor(() => expect(emitted().submit).toHaveLength(1))
  })

  it('emits submit with the values and closes once loading ends', async () => {
    const { emitted, rerender } = render(EditRuleBuilder, {
      props: {
        rule: given,
        onSubmit: () => {
          void rerender({ rule: given, loading: true })
        }
      }
    })
    const panel = await openRuleDrawer('Edit rule')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(emitted().submit).toHaveLength(1))
    const [[event, values]] = emitted().submit as [[Event, RuleBuilderRule]]
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual(given)
    expect(dialog()).not.toBeNull()
    await rerender({ rule: given, loading: false })
    await waitFor(() => expect(dialog()).toBeNull(), wait)
  })

  it('rewords the drawer, its groups and behaviors through labels', async () => {
    render(EditRuleBuilder, {
      props: {
        labels: {
          addRule: 'Adicionar regra',
          behaviorsLabel: 'Comportamentos',
          behaviorDeliver: 'Entregar'
        }
      }
    })
    const panel = await openRuleDrawer('Adicionar regra')
    expect(panel.querySelector('[aria-label="Comportamentos"]')).not.toBeNull()
    expect(panel.textContent).toContain('Entregar')
    expect(panel.textContent).toContain('Criteria')
    await userEvent.click(buttonIn(panel, 'Cancel'))
    await waitFor(() => expect(dialog()).toBeNull(), wait)
  })

  it('locks a single phase it is given, picks network lists from sources and has no trigger when told', async () => {
    render(EditRuleBuilder, {
      props: {
        open: true,
        trigger: false,
        phases: [{ value: 'default', label: 'Firewall', description: 'Runs on every request.' }],
        sources: { networkLists: [{ value: 'nl-1', label: 'office-ips' }] }
      }
    })
    await waitFor(() => expect(dialog()).not.toBeNull())
    const panel = dialog() as HTMLElement
    expect(buttonIn(document.body, 'Add rule')).toBeUndefined()
    expect(panel.querySelector('[data-testid="edit-rule-builder__phase"]')?.textContent).toContain(
      'Firewall'
    )
    const operator = Array.from(
      panel.querySelectorAll<HTMLElement>('button, [role="combobox"]')
    ).find((node) => node.textContent?.trim() === 'is equal')!
    await userEvent.click(operator)
    await userEvent.click(
      await within(document.body).findByRole('option', { name: 'is in network list' })
    )
    await userEvent.click(await within(panel).findByRole('combobox', { name: 'Network list' }))
    expect(await within(document.body).findByRole('option', { name: 'office-ips' })).toBeTruthy()
  })

  it('shows a readonly rule with Close only, and emits delete from an editable one', async () => {
    const readonlyView = render(EditRuleBuilder, {
      props: { rule: given, open: true, readonly: true }
    })
    await waitFor(() => expect(dialog()).not.toBeNull())
    const footer = dialog()!.querySelector('[data-testid="panel-footer"]') as HTMLElement
    expect(
      Array.from(footer.querySelectorAll('button')).map((button) => labelOf(button).trim())
    ).toEqual(['Close'])
    expect(dialog()!.textContent).toContain('Rule')
    expect((dialog()!.querySelector('#rule-name') as HTMLInputElement).disabled).toBe(true)
    readonlyView.unmount()
    await waitFor(() => expect(dialog()).toBeNull(), wait)

    const view = render(EditRuleBuilder, { props: { rule: given, open: true } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    await userEvent.click(buttonIn(dialog()!, 'Delete rule'))
    const [[event, rule]] = view.emitted('delete') as [[Event, RuleBuilderRule]]
    expect(event).toBeInstanceOf(Event)
    expect(rule).toEqual(given)
  })
})

describe('edit-rule-builder opened from a list', () => {
  const ruleIn = (phase: string, ...types: string[]): RuleBuilderRule => ({
    ...sampleRule,
    phase,
    behaviors: types.map((type) => ({ type }))
  })
  const opened = async () => {
    await waitFor(() => expect(dialog()).not.toBeNull())
    return dialog() as HTMLElement
  }

  it('starts a new rule in the phase it is given, and in the first one when it is not offered', async () => {
    const view = render(EditRuleBuilder, { props: { open: true, defaultPhase: 'response' } })
    const chosen = (name: RegExp) =>
      waitFor(() => within(dialog()!).getByRole('radio', { name, checked: true }))
    await chosen(/Response phase/)
    view.unmount()
    render(EditRuleBuilder, { props: { open: true, defaultPhase: 'later' } })
    await chosen(/Request phase/)
  })

  it('drops the Status group when the rules carry no status', async () => {
    const view = render(EditRuleBuilder, { props: { rule: sampleRule, open: true } })
    const panel = await opened()
    expect(within(panel).getByRole('switch', { name: 'Active' })).toBeTruthy()
    await view.rerender({ showStatus: false })
    expect(within(panel).queryByRole('switch', { name: 'Active' })).toBeNull()
    expect(panel.textContent).not.toContain('Status')
  })

  it('stays open on Escape, with no Close, while the app saves', async () => {
    const view = render(EditRuleBuilder, {
      props: { rule: sampleRule, open: true, loading: true }
    })
    const panel = await opened()
    await fireEvent.keyDown(panel, { key: 'Escape' })
    expect(within(panel).queryByRole('button', { name: 'Close' })).toBeNull()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(view.emitted('update:open')).toBeUndefined()
    await view.rerender({ loading: false, error: 'The rule name is taken.' })
    await waitFor(() => expect(panel.textContent).toContain('The rule name is taken.'))
    await fireEvent.keyDown(panel, { key: 'Escape' })
    await waitFor(() => expect(view.emitted('update:open')).toEqual([[false]]))
  })

  it('keeps the behaviors of a response rule opened after a request rule, even one outside the catalog', async () => {
    const view = render(EditRuleBuilder, {
      props: { rule: ruleIn('request', 'deliver'), open: true }
    })
    await opened()
    await view.rerender({ open: false })
    await view.rerender({ open: true, rule: ruleIn('response', 'bypass-cache', 'custom-step') })
    await waitFor(() => expect(dialog()?.textContent).toContain('custom-step'))
    await fireEvent.click(buttonIn(dialog()!, 'Save'))
    const [[, values]] = view.emitted('submit') as [[Event, RuleBuilderRule]]
    expect(values.behaviors.map(({ type }) => type)).toEqual(['bypass-cache', 'custom-step'])
  })

  it('blocks a guarded route change while the drawer is open and edited', async () => {
    const hooks: LeaveGuardHook[] = []
    const uninstall = installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) })
    try {
      const view = render(EditRuleBuilder, { props: { rule: sampleRule, open: true } })
      const panel = await opened()
      const name = panel.querySelector('#rule-name') as HTMLInputElement
      await fireEvent.update(name, 'Block crawlers')
      const leaving = hooks[0]!({ path: '/applications/1/rules' }, { path: '/applications' })
      await waitFor(() => expect(buttonIn(document, 'Keep editing')).toBeDefined())
      await fireEvent.click(buttonIn(document, 'Keep editing'))
      expect(await leaving).toBe(false)
      expect(name.value).toBe('Block crawlers')
      expect(view.emitted('update:open')).toBeUndefined()
    } finally {
      uninstall()
    }
  })
})

describe('edit-rule-builder criteria checks', () => {
  const ruleWith = (variable: string, operator: string, argument: string): RuleBuilderRule => ({
    name: 'Docs rewrite',
    description: '',
    phase: 'request',
    criteria: [[{ join: null, variable, operator, argument }]],
    behaviors: [{ type: 'deny' }],
    active: true
  })

  const opened = async (rule: RuleBuilderRule) => {
    const view = render(EditRuleBuilder, { props: { rule, open: true } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    return { view, panel: dialog() as HTMLElement }
  }

  const pickOperator = async (panel: HTMLElement, from: string, to: string) => {
    const trigger = Array.from(panel.querySelectorAll<HTMLElement>('[role="combobox"]')).find(
      (node) => node.textContent?.trim() === from
    )!
    await userEvent.click(trigger)
    await userEvent.click(await within(document.body).findByRole('option', { name: to }))
  }

  it('focuses the variable in error, not the valid Name', async () => {
    const { view, panel } = await opened(ruleWith('', 'is-equal', 'x'))
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(document.activeElement?.getAttribute('aria-invalid')).toBe('true'))
    expect(document.activeElement?.id).not.toBe('rule-name')
    expect(panel.contains(document.activeElement)).toBe(true)
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('sends no argument for an operator that takes none', async () => {
    const { view, panel } = await opened(ruleWith('${uri}', 'matches', '^/docs/'))
    const row = panel.querySelector('[data-row]')
    expect(row).not.toBeNull()
    await pickOperator(panel, 'matches', 'exists')
    await waitFor(() => expect(row?.textContent).toContain('exists'))
    expect(panel.querySelector('[data-row]')).toBe(row)
    expect(row?.contains(document.activeElement)).toBe(true)
    await fireEvent.click(buttonIn(panel, 'Save'))
    const [[, values]] = view.emitted('submit') as [[Event, RuleBuilderRule]]
    expect(values.criteria[0]?.[0]).toMatchObject({ operator: 'exists', argument: '' })
  })

  it('keeps the argument between text operators', async () => {
    const { view, panel } = await opened(ruleWith('${uri}', 'matches', '^/docs/'))
    await pickOperator(panel, 'matches', 'does not match')
    await fireEvent.click(buttonIn(panel, 'Save'))
    const [[, values]] = view.emitted('submit') as [[Event, RuleBuilderRule]]
    expect(values.criteria[0]?.[0]?.argument).toBe('^/docs/')
  })

  it('asks for the network list instead of sending the old argument as its id', async () => {
    const { view, panel } = await opened(ruleWith('${remote_addr}', 'matches', '^10'))
    await pickOperator(panel, 'matches', 'is in network list')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() =>
      expect(panel.textContent).toContain('Select the network list to compare with.')
    )
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Network list')
    )
    expect(view.emitted('submit')).toBeUndefined()
  })
})

describe('edit-rule-builder condition groups', () => {
  it('joins the groups by and, keeps the joins of each condition and says every group must match', async () => {
    const view = render(EditRuleBuilder, { props: { rule: sampleRule, open: true } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    const panel = dialog() as HTMLElement
    const criteria = within(panel).getByRole('list', { name: 'Criteria' })
    expect(within(criteria).getByTestId('attribute-editor__connector').textContent).toBe('and')
    expect(within(criteria).getByRole('button', { name: 'or, change combinator' })).toBeTruthy()
    expect(buttonIn(panel, 'Add AND group')).toBeTruthy()
    expect(RULE_BUILDER_COPY.criteriaHint).toContain('every group must match')
    await fireEvent.click(buttonIn(panel, 'Save'))
    const [[, values]] = view.emitted('submit') as [[Event, RuleBuilderRule]]
    expect(values.criteria.map((group) => group.map(({ join }) => join))).toEqual([
      [null, 'or'],
      [null]
    ])
  })
})

describe('edit-rule-builder account lists', () => {
  const cachePolicy = (panel: HTMLElement) =>
    within(panel).getByRole('combobox', { name: 'Cache policy' })
  const opened = async () => {
    await waitFor(() => expect(dialog()).not.toBeNull())
    return dialog() as HTMLElement
  }

  it('shows no sample option with no sources', async () => {
    render(EditRuleBuilder, { props: { rule: sampleRule, open: true } })
    const panel = await opened()
    expect(panel.textContent).not.toContain('Static Assets')
    await userEvent.click(cachePolicy(panel))
    expect(within(document.body).queryByRole('option', { name: 'Default Cache' })).toBeNull()
  })

  it('keeps the value of a response rule while its list has not arrived', async () => {
    const rule: RuleBuilderRule = {
      ...sampleRule,
      phase: 'response',
      behaviors: [{ type: 'apply-policy', policyId: '4021890' }]
    }
    const view = render(EditRuleBuilder, { props: { rule, open: true } })
    const panel = await opened()
    await view.rerender({ sources: sampleRuleSources })
    await waitFor(() => expect(panel.textContent).toContain('security-headers'))
    await fireEvent.click(buttonIn(panel, 'Save'))
    const [[, values]] = view.emitted('submit') as [[Event, RuleBuilderRule]]
    expect(values.behaviors).toEqual(rule.behaviors)
  })

  it('SaveError: opens on the reason with the form kept', async () => {
    render(RuleBuilderSaveError)
    const panel = await opened()
    expect(within(panel).getByTestId('rule-builder-save-error').textContent).toContain(
      'Rule not saved.'
    )
    expect((panel.querySelector('#rule-name') as HTMLInputElement).value).toBe(sampleRule.name)
  })

  it('Readonly: offers Close only', async () => {
    render(RuleBuilderReadonly)
    const panel = await opened()
    expect(buttonIn(panel, 'Save')).toBeUndefined()
    expect(buttonIn(panel, 'Delete rule')).toBeUndefined()
    expect(panel.textContent).toContain('Static Assets')
  })

  it('SinglePhase: a firewall has no phase and names the network list', async () => {
    render(RuleBuilderSinglePhase)
    const panel = await opened()
    expect(within(panel).queryByTestId('edit-rule-builder__phase')).toBeNull()
    expect(panel.textContent).not.toContain('Phase')
    expect(panel.textContent).toContain('blocked-countries')
  })

  it('offers a firewall its own behaviors, variables and comparisons', async () => {
    render(EditRuleBuilder, { props: { open: true, phases: [], sources: FIREWALL_RULE_SOURCES } })
    const panel = await opened()
    await userEvent.click(within(panel).getByRole('combobox', { name: 'Behavior' }))
    const offered = within(document.body)
      .getAllByRole('option')
      .map((option) => option.textContent?.trim())
    expect(offered).toEqual([
      'Deny (403 Forbidden)',
      'Drop (Close Without Response)',
      'Set Rate Limit',
      'Set WAF',
      'Run Function',
      'Set Custom Response'
    ])
    await userEvent.keyboard('{Escape}')
    await userEvent.click(within(panel).getByRole('combobox', { name: 'Variable' }))
    await userEvent.click(await within(document.body).findByRole('option', { name: '${network}' }))
    await waitFor(() => expect(panel.textContent).toContain('is in network list'))
    expect(within(document.body).queryByRole('option', { name: '${uri}' })).toBeNull()
  })

  it('sends a rate limit per minute with no burst size, and checks its numbers', async () => {
    const rule: RuleBuilderRule = {
      ...sampleFirewallRule,
      behaviors: [
        {
          type: 'set-rate-limit',
          period: 'minute',
          limitBy: 'client_ip',
          averageRateLimit: 'many',
          maximumBurstSize: '10'
        }
      ]
    }
    const view = render(EditRuleBuilder, {
      props: { rule, open: true, phases: [], sources: FIREWALL_RULE_SOURCES }
    })
    const panel = await opened()
    expect(within(panel).queryByLabelText(/Maximum burst size/)).toBeNull()
    await fireEvent.click(buttonIn(panel, 'Save'))
    expect(view.emitted('submit')).toBeUndefined()
    const rate = panel.querySelector<HTMLInputElement>('input[aria-label="Average rate limit"]')!
    await fireEvent.update(rate, '30')
    await fireEvent.click(buttonIn(panel, 'Save'))
    const [[, values]] = view.emitted('submit') as [[Event, RuleBuilderRule]]
    expect(values.behaviors).toEqual([
      { type: 'set-rate-limit', period: 'minute', limitBy: 'client_ip', averageRateLimit: '30' }
    ])
  })
})
