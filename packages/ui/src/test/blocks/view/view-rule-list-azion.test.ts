import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import {
  type AzionRuleLists,
  toAzionRuleOrder,
  toRuleListRules
} from '../../../../blocks/view/view-rule-list/azion-rules'
import RulesList from '../../../../blocks/view/view-rule-list/view-rule-list.vue'

afterEach(() => cleanup())

const lists: AzionRuleLists = {
  request: [
    { id: 12, name: 'Redirect to HTTPS', order: 2, last_editor: 'jane.doe@example.com' },
    {
      id: 11,
      name: 'Default rule',
      order: 1,
      last_editor: 'john.smith@example.com',
      description: 'Sends every request to the origin.',
      active: false,
      last_modified: '2026-11-20T14:30:00Z'
    }
  ],
  response: [{ id: 30, name: 'Add security headers', order: 1, last_editor: 'sam.lee@example.com' }]
}

describe('view/view-rule-list azion-rules adapter', () => {
  it('merges the request and response lists into phases, each sorted by order', () => {
    const rules = toRuleListRules(lists)
    expect(rules.map((rule) => [rule.phase, rule.id, rule.name])).toEqual([
      ['request', '11', 'Default rule'],
      ['request', '12', 'Redirect to HTTPS'],
      ['response', '30', 'Add security headers']
    ])
  })

  it('maps last_editor to the author, keeps the optional fields, and locks nothing', () => {
    const [first, second] = toRuleListRules(lists)
    expect(first).toMatchObject({
      author: 'john.smith@example.com',
      description: 'Sends every request to the origin.',
      active: false,
      modified: '2026-11-20T14:30:00Z',
      locked: false
    })
    expect(second).toMatchObject({ description: '', active: true, modified: '', locked: false })
  })

  it('reads a firewall with only request rules', () => {
    expect(
      toRuleListRules({ request: lists.request }).every((rule) => rule.phase === 'request')
    ).toBe(true)
  })

  it('hands the saved order back per endpoint, in run order', () => {
    const rules = toRuleListRules(lists)
    expect(toAzionRuleOrder([rules[1], rules[0], rules[2]])).toEqual({
      request: ['12', '11'],
      response: ['30']
    })
  })

  it('renders the adapted rules with their authors', () => {
    const view = render(RulesList, { props: { rules: toRuleListRules(lists) } })
    const names = Array.from(view.container.querySelectorAll('[data-rule-name]')).map((node) =>
      node.textContent?.trim()
    )
    expect(names).toEqual(['Default rule', 'Redirect to HTTPS', 'Add security headers'])
  })
})
